import {readFileSync} from 'node:fs';
import {join} from 'node:path';

const interval=300000,why='街区正在更新，请稍后再登录';

// A local switch survives process replacement. No write endpoint and no
// interval tied to the old release. Only remove the file after verification.
export function maintenance(root,street,arena,clock=Date.now){
 const file=join(root,'maintenance.json');
 let start=null,next=0,reported=false;
 function status(){
   if(start===null)return null;
   const now=clock(),until=start+(1+Math.floor(Math.max(0,now-start)/interval))*interval;
   return {startedAt:start,until,now}
 }
 function announce(ws){
   if(ws.readyState===1)ws.send(JSON.stringify({t:'maintenance',...status()}))
 }
 function block(ws){
   ws.on('error',()=>ws.terminate());
   announce(ws);
   if(ws.readyState===1){
     ws.send(JSON.stringify({t:'bye',why}));
     ws.close(1012,'Maintenance')
   }
 }
 function drain(){
   const rooms=[street,...arena.rooms];
   const clients=new Set([...arena.clients,...rooms.flatMap(r=>[...r.clients])]);
   for(const ws of clients)announce(ws);
   arena.queue.clear();street.queue.clear();
   // Release reservations and settle jobs through normal shutdown accounting.
   for(const room of rooms)for(const p of [...room.players.values()]){
     if(!p.bot)room.ctx.dismiss(p,why)
   }
   for(const ws of clients)if(ws.readyState===1){
     ws.send(JSON.stringify({t:'bye',why}));ws.close(1012,'Maintenance')
   }
 }
 function check(){
   const now=clock();
   if(now<next)return;
   next=now+750;
   let stamp;
   try{
     stamp=JSON.parse(readFileSync(file,'utf8')).startedAt;
     if(!Number.isSafeInteger(stamp)||stamp<0||stamp>now+5000)throw Error('invalid start')
   }catch(err){
     if(err.code==='ENOENT'){start=null;reported=false;return}
     if(!reported)console.error('Maintenance marker unreadable, keeping admission closed');
     reported=true;stamp=start??now
   }
   const opening=start===null;
   start=stamp;
   if(opening)drain()
 }
 check();
 return {check,status,block}
}
