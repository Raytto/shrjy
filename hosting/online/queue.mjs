import {secret} from './accounts.mjs';

// A queue entry is not a player. The only successful allocation is consuming
// the offer on its original socket inside room.connect. HTTP codes don't
// confer admission and reservations are never copied to disk.
export function waitingRoom({players,cap,clock,send,reject}){
 const line=new Map();
 let next=0,updating=false;
 function remove(row){
   if(row.ws)row.ws.line=null;
   line.delete(row.key);row.ws=null
 }
 function refresh(t=clock()){
   if(updating)return;
   updating=true;
   try{
     next=t+500;
     let vacancies=cap-players.size,waiting=0;
     for(const row of line.values()){
       const ws=row.ws;
       if(row.missing&&t>=row.missing||row.until&&t>=row.until||row.hidden&&t>=row.hidden+120000){
         remove(row);
         if(ws)reject(ws,row.hidden?'后台停留过久，已退出排队':'登录等待已超时，请重新进入');
         continue
       }
       if(!row.until&&vacancies>0)row.until=t+120000;
       if(row.until)vacancies--;
       else waiting++
     }
     // Count only people still waiting. A reservation belongs to sign-in now.
     // Don't repeat a ready offer when another person enters or leaves.
     let rank=0;
     for(const row of line.values()){
       const ready=!!row.until,position=ready?0:++rank;
       if(!row.ws||row.last===position&&(ready||row.total===waiting))continue;
       row.last=position;row.total=waiting;
       send(row,{t:'queue',key:row.key,ready,position,waiting,
         ahead:Math.max(0,position-1),cap,players:players.size})
     }
   }finally{updating=false}
 }
 function request(ws,m){
   if(ws.line)return;
   const t=clock();refresh(t);
   let row=typeof m.key==='string'&&line.get(m.key);
   if(row){
     // A stale close event from the old socket must not vacate the seat.
     if(row.ws){const prev=row.ws;prev.line=null;prev.terminate()}
     row.missing=0;row.ws=ws;row.last=null;
   }else{
     if(m.key)return reject(ws,'排队连接已过期，请重新进入');
     if(line.size>=cap+160)return reject(ws,'等候的人较多，请稍后再试');
     row={key:secret(),ws,until:0,last:null,missing:0,hidden:0};
     line.set(row.key,row)
   }
   ws.line=row;
   refresh(t)
 }
 function closed(ws,grace){
   const row=ws.line;if(!row||row.ws!==ws)return;
   if(!grace)remove(row);
   else{ws.line=null;row.ws=null;row.missing=clock()+16000}
   refresh()
 }
 function permit(key){
   // Offers can be used between ticks. An SMS extension never extends
   // the separate two-minute background limit.
   const row=line.get(key),t=clock();
   return row&&row.until>t&&(!row.hidden||t<row.hidden+120000)&&row.ws?.readyState===1?row:null
 }
 function open(key){
   if(key)return !!permit(key);
   // Direct API clients are admitted only when no one needs this space.
   return players.size+line.size<cap
 }
 function extend(key,seconds){
   const row=permit(key);
   if(row&&!row.extended){
     row.extended=true;
     row.until=Math.max(row.until,clock()+Math.min(360,Math.max(120,seconds+45))*1000)
   }
 }
 function take(ws,samePlayer){
   const row=ws.line;
   if(!samePlayer&&(players.size>=cap||!open(row?.key)))return false;
   if(row)remove(row);
   return true
 }
 function message(ws,m,t){
   if(m.t==='queue'){request(ws,m);return true}
   if(!ws.line)return false;
   if(m.t==='quit'){closed(ws,false);ws.close(1000);return true}
   if(m.t==='queue.pulse'){
     const row=ws.line;
     if(m.hidden){if(!row.hidden)row.hidden=t}
     else if(!row.hidden||t-row.hidden<120000)row.hidden=0;
     send(row,{t:'queue.alive'});return true
   }
   return false
 }
 function clear(){for(const row of line.values())remove(row)}
 return {message,closed,open,extend,take,clear,refresh,
   get count(){return line.size},
   tick(t){if(line.size&&t>=next)refresh(t)}}
}
