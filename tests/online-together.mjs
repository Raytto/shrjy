// Two unmodified game tabs. The first sees the other's gestures and a short
// interruption to the position stream, then reconnects to its own session.
import {strict as assert} from 'node:assert';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
export default async function({srv,work,auth,launch,wait,snap,until,at,click,fill,key,sheet,faults,app,exit}){
 const states=[];
 let start=0,reader=false,held=false,hiccup=false,old=null,again=false;
 const find=id=>[...srv.r.players.values()].find(p=>p.name==='街坊'+id);
 const timer=setInterval(()=>{
   const watcher=find(1),second=find(2);
   if(!watcher||!second||!watcher.started||!second.started)return;
   if(!start){
     start=Date.now();
     srv.r.ctx.teleport(second,watcher.x+6,watcher.y,watcher.z,-1.58);
     second.nextSpawn=watcher.nextSpawn=start+60000;
     old=watcher.ws;
     const send=old.send.bind(old);
     old.send=(s,...args)=>{
       if(typeof s!=='string')return send(s,...args);
       const m=JSON.parse(s);
       if(m.t==='frame'){
          const pose=m.list.find(v=>v[0]===second.slot)?.[9];
          if(pose===8192)reader=true;
          if(pose&15)held=true;
          const t=Date.now()-start;
          if(t>=4170&&t<=4500){hiccup=true;return}
       }
       return send(s,...args)
     }
   }
   const ms=Date.now()-start;
   if(ms>6100&&watcher.ws===old)old.terminate();
   if(watcher.ws&&watcher.ws!==old)again=true;
   states.push([ms,second.x,second.z,!!watcher.ws,second.stance,second.reading])
 },50);
 const up=k=>'document.body.dispatchEvent(new KeyboardEvent("keyup",{code:"Key'+k+'",key:"'+k.toLowerCase()+'",bubbles:true,cancelable:true}))';
 const peerAt=until('document.querySelector("#onNames span:not([hidden])")');
 try{
  await Promise.all([
    launch('watcher',[...auth(1),peerAt,wait(780),snap('friend'),wait(2020),snap('handset'),wait(1650),snap('motion'),wait(3000),peerAt,snap('resumed'),key('P'),...app('friends'),click('#onHang'),...exit]),
    launch('second',[...auth(2),until(at('#onNames span')),wait(1700),key('P'),wait(2000),click('#onHang'),wait(220),key('D'),wait(960),up('D'),wait(420),key('A'),wait(920),up('A'),wait(5800),...exit])
  ]);
  writeFileSync(join(work,'sync.json'),JSON.stringify({reader,held,hiccup,again,states}));
  console.log('PEERS',JSON.stringify({reader,held,hiccup,again,count:states.length}));
  assert.ok(reader&&held&&hiccup&&again);
  assert.equal(srv.r.players.size,0)
 }finally{clearInterval(timer)}
}
