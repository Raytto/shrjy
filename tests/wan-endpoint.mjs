// A real, ephemeral browser endpoint for wan-run.mjs. Only signalling and
// anonymous metrics leave this test process. The page is loopback-only.
import {createServer} from 'node:http';
import {createRequire} from 'node:module';
import {mkdtempSync,readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {randomBytes} from 'node:crypto';
import {tmpdir} from 'node:os';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {createInterface} from 'node:readline';
import {wanBrowser} from './wan-browser.mjs';
const remote=process.argv[2]==='--firefox';
const {WebSocketServer}=createRequire(remote?resolve('current/service/online/package.json'):
 new URL('../hosting/online/package.json',import.meta.url))('ws');
export async function endpoint(slot,post,onExit){
 const scratch=mkdtempSync(join(remote?tmpdir():process.env.CWW_JOB_RUNTIME,'qa-ice-'));
 const profile=join(scratch,'profile');
 mkdirSync(profile,{mode:0o700});
 const path='/'+randomBytes(18).toString('hex');
 const pack=['peer-wire.js','mesh.js'].map(file=>readFileSync(new URL((remote?'':'../hosting/')+file,import.meta.url),'utf8')).join('\n');
 const doc='<!doctype html><meta charset=utf-8><title>Park transport test</title><script>\n'+pack+
  '\n;('+wanBrowser.toString()+')('+slot+');\n</script>';
 let origin,conn,stopped=false,child;
 const http=createServer((req,res)=>{
   if(req.method!=='GET'||req.url!==path||'http://'+req.headers.host!==origin){res.writeHead(404).end();return}
   res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Referrer-Policy':'no-referrer',
     'Content-Security-Policy':"default-src 'none';script-src 'unsafe-inline';connect-src ws://"+req.headers.host+";frame-ancestors 'none'"});
   res.end(doc)
 });
 const wss=new WebSocketServer({noServer:true,maxPayload:32768,perMessageDeflate:false});
 http.on('upgrade',(req,socket,head)=>{
   if(conn||req.url!=='/signal'||req.headers.origin!==origin||'http://'+req.headers.host!==origin)return socket.destroy();
   wss.handleUpgrade(req,socket,head,ws=>{
     conn=ws;
     ws.on('message',(buf,bin)=>{
       if(bin)return;
       let m;try{m=JSON.parse(buf.toString())}catch{return}
       if(m&&typeof m.t==='string'&&/^(?:zone|qa)\./.test(m.t))post(m)
     });
     ws.on('error',()=>{});ws.on('close',()=>{if(!stopped)onExit('socket-closed')})
   })
 });
 http.listen(0,'127.0.0.1');await once(http,'listening');
 origin='http://127.0.0.1:'+http.address().port;
 const stop=()=>{
   if(stopped)return;
   stopped=true;conn?.terminate();wss.close();http.close();http.closeAllConnections();
   if(child?.exitCode==null)child?.kill()
 };
 const env=remote?{PATH:'/usr/bin:/bin',LANG:'C.UTF-8',HOME:scratch,XDG_RUNTIME_DIR:scratch,MOZ_HEADLESS:'1',
  MOZ_CRASHREPORTER_DISABLE:'1',MOZ_NO_REMOTE:'1'}:process.env;
 if(remote){
   const prefs={'browser.shell.checkDefaultBrowser':false,'browser.startup.page':0,
    'datareporting.policy.dataSubmissionEnabled':false,'toolkit.telemetry.enabled':false,
    'browser.newtabpage.enabled':false,'network.captive-portal-service.enabled':false,
    'network.connectivity-service.enabled':false,'permissions.default.desktop-notification':2,
    'browser.startup.homepage_override.mstone':'ignore'};
   writeFileSync(join(profile,'user.js'),Object.entries(prefs).map(([k,v])=>'user_pref('+JSON.stringify(k)+','+JSON.stringify(v)+');').join('\n'))
 }
 const script=join(scratch,'qa.txt');
 if(!remote)writeFileSync(script,':wait 138000\ntrue\n');
 child=spawn(remote?'/usr/bin/firefox':resolve(process.env.CWW_JOB_RUNTIME,'host','qaHost.exe'),
   remote?['--headless','--no-remote','--new-instance','--profile',profile,origin+path]:
    [origin+path,script,'540','360',profile],{env,timeout:140000,windowsHide:true,stdio:'ignore'});
 child.on('error',()=>{if(!stopped)onExit('launch-error');stop()});
 child.on('close',n=>{if(!stopped)onExit('browser-exit-'+n);stop()});
 return {stop,send:m=>{if(conn?.readyState===1&&conn.bufferedAmount<65536)conn.send(JSON.stringify(m))}}
}
if(remote){
 const post=m=>process.stdout.write(JSON.stringify(m)+'\n');
 let closing=false;
 const close=()=>{if(closing)return;closing=true;app.stop();process.stdin.pause();process.exitCode=0};
 const app=await endpoint(1,post,reason=>{post({t:'qa.exit',reason});close()});
 const lines=createInterface({input:process.stdin,terminal:false});
 lines.on('line',s=>{
   if(s.length>32768)return;
   let m;try{m=JSON.parse(s)}catch{return}
   if(m.t==='qa.end'){lines.close();return}
   app.send(m)
 });
 lines.once('close',close);process.once('SIGTERM',close);
 setTimeout(()=>{lines.close();close()},138000).unref()
}
