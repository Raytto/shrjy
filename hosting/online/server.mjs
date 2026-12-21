import {maintenance} from './maintenance.mjs';
import {createServer} from 'node:http';
import {WebSocketServer} from 'ws';
import {openAccounts,full,fault,deviceSeconds} from './accounts.mjs';
import zone from './zone.mjs';
import life from './life.mjs';
import {cap,room} from './room.mjs';
import {arenaPool} from './arena-pool.mjs';
import {bindIceSource} from './ice-policy.mjs';
import {packageRendezvous} from './package-rendezvous.mjs';
import {pathToFileURL} from 'node:url';

export const officialOrigins=Object.freeze(['https://tfgta.com','https://shrjy.pangruitao.com']);
export function createSite({root,sms,origin,factories,options}){
 const accounts=openAccounts(root,sms,options?.clock);
 if(accounts.journal!=='wal')throw Error('WAL unavailable');
 const r=room(accounts,{zone,life,...factories},options);
 const sockets=new WebSocketServer({noServer:true,maxPayload:32768,perMessageDeflate:false,clientTracking:false});
 const packages=packageRendezvous(options?.packageDigest,options?.packageLog);
 // Hosted traffic arrives via the local reverse proxy. Match both headers
 // so that independent sites cannot act on one another's device cookies.
 const hosted=Array.isArray(origin);
 const onOrigin=req=>hosted ?
   origin.includes(req.headers.origin)&&req.headers.origin==='https://'+req.headers.host :
   req.headers.origin===origin;
 const trusted=req=>(hosted||officialOrigins.includes(origin))&&
   ['::1','127.0.0.1','::ffff:127.0.0.1'].includes(req.socket.remoteAddress) ? req.headers['x-real-ip'] : null;
 const arena=arenaPool(accounts,options);
 const service=maintenance(root,r,arena,options?.clock);
 const timer=setInterval(()=>{service.check();r.tick();arena.tick()},50);
 let openRequests=0,reporting=0;
 const http=createServer({maxHeaderSize:8192,headersTimeout:7000,requestTimeout:11000},async(req,res)=>{
   res.setHeader('Content-Type','application/json; charset=utf-8');
   res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');
   function response(n,body){res.writeHead(n);res.end(JSON.stringify(body))}
   if(req.method==='GET'&&req.url==='/online/status')return response(200,{players:r.players.size,cap,version:1,maintenance:service.status()});
   if(req.method!=='POST'||!onOrigin(req)||req.headers['content-type']?.split(';')[0]!=='application/json')return response(403,{error:'请从本站登录'});
   if(req.url==='/online/status?package=1'){
     if(reporting>=6)return response(429,{});
     reporting++;
     try{
       const parts=[];let size=0;
       for await(const s of req){size+=s.length;if(size>1536)return response(413,{});parts.push(s)}
       const ip=trusted(req)||req.socket.remoteAddress;
       const code=packages.metrics.accept(ip,JSON.parse(Buffer.concat(parts)));
       res.writeHead(code);res.end();return
     }catch{return response(400,{})}finally{reporting--}
   }
   const route=/^\/online\/(send|verify|register|recall|forget)$/.exec(req.url)?.[1];
   if(!route)return response(404,{error:'无效请求'});
   if(route!=='forget'&&service.status())return response(503,{error:'街区正在维护',maintenance:service.status()});
   if(openRequests>=15)return response(429,{error:'请求较多，请稍后再试'});
   openRequests++;
   try{
     const parts=[];let size=0;
     for await(const s of req){size+=s.length;if(size>2048)throw fault('输入内容过长',413);parts.push(s)}
     let m;try{m=JSON.parse(Buffer.concat(parts))}catch{throw fault('输入无效')}
     if(!m||typeof m!=='object'||Array.isArray(m))throw fault('输入无效');
     if(route!=='forget'&&service.status())return response(503,{error:'街区正在维护',maintenance:service.status()});
     const account=route==='recall'&&Object.hasOwn(m,'profile');
     if(route==='send'||route==='recall'&&!account){
       if(m.arena===1){
         if(!m.line||!arena.queue.open(m.line))return response(409,{error:'请重新进入吃鸡模式排队'})
       }else if(!r.queue.open(m.line))return response(409,{error:full})
     }
     const token=/(?:^|;\s*)__Host-shrjy_device=([a-zA-Z0-9_-]{43})(?:;|$)/.exec(req.headers.cookie||'')?.[1];
     const cookie=v=>res.setHeader('Set-Cookie','__Host-shrjy_device='+(v||'')+'; Path=/; Max-Age='+(v?deviceSeconds:0)+'; Secure; HttpOnly; SameSite=Strict');
     if(account)return response(200,accounts.profile(token,m,id=>r.players.has(id)||arena.players.has(id)));
     if(route==='forget'){
       const device=accounts.forget(token);cookie(null);response(200,{ok:true});r.forgetDevice(device);arena.forgetDevice(device);return
     }
     if(route==='recall'){
       const ticket=accounts.recall(token);
       if(ticket)cookie(token);else if(token)cookie(null);
       return response(200,ticket?{ticket}:{login:true})
     }
     const info=await accounts.auth(route,m,trusted(req)||req.socket.remoteAddress);
     if(route==='send')(m.arena===1?arena:r).queue.extend(m.line,info.valid);
     if(info.ticket){
       if(m.remember===false){accounts.forget(token);cookie(null)}
       else cookie(accounts.bind(info.ticket,token))
     }
     response(200,info);
   }catch(err){
     if(err.extra?.retry)res.setHeader('Retry-After',err.extra.retry);
     if(err.status&&err.extra)response(err.status,{error:err.message,...err.extra});
     else response(503,{error:'服务繁忙，请稍后再试'});
   }finally{openRequests--}
 });
 http.on('upgrade',(req,s,head)=>{
   const dest=req.url==='/online/ws'?r:req.url==='/online/ws?arena=1'?arena:req.url==='/online/ws?package=1'?packages:null;
   const forwarded=trusted(req);
   const ip=forwarded||req.socket.remoteAddress;
   if(!dest||!onOrigin(req)||dest.clients.size>=cap+175||dest===packages&&(service.status()||!packages.admit(ip))){
     if(dest===packages)packages.metrics.count('rejectedUpgrade');
     s.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n');return
   }
   sockets.handleUpgrade(req,s,head,w=>{
    if(service.status())return service.block(w);
    if(dest===r||dest===packages)bindIceSource(w,req.socket.remoteAddress,forwarded,req.headers.origin);
    if(dest===packages)return packages.socket(w,ip);
    dest.socket(w)
   });
 });
 http.on('clientError',(_,sock)=>sock.destroy());
 function close(){
   clearInterval(timer);http.close();http.closeAllConnections();arena.close();r.close();packages.close();sockets.close();
 }
 return {http,close,r,arena,service};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [{aliyunSMS},field,motor,activity,rubble,transit]=await Promise.all([import('./sms.mjs'),import('./field.mjs'),import('./motor.mjs'),import('./activity.mjs'),import('./rubble.mjs'),import('./transit.mjs')]);
 const site=createSite({root:process.env.STATE_DIRECTORY||'/var/lib/shrjy-online',sms:aliyunSMS(),origin:officialOrigins,
  options:{requireZones:true},factories:{field:field.default,motor:motor.default,activity:activity.default,rubble:rubble.default,transit:transit.default}});
 site.http.listen(37865,'127.0.0.1',()=>console.log('Single room ready, '+cap+' seats, WAL'));
 let quitting=false;
 function stop(){ if(quitting)return;quitting=true;site.close() }
 process.on('SIGTERM',stop);process.on('SIGINT',stop);
}
