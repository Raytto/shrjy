// A stall belongs to one connected vendor. The client can place the scenery,
// never move the player or choose a reward. Orders are deliberately transient.
// Money is booked by the same server wallet as other street jobs.
import {randomInt,randomUUID} from 'node:crypto';

export function cakeStall({earn},choose=randomInt){
 function view(s){
   const v=s.stall;
   if(!v)return null;
   return {id:v.id,flavour:v.flavour,guest:v.guest,step:v.step,at:v.at,count:v.count}
 }
 function handle(p,s,m,now,reply,free){
   let v=s.stall;
   const ok=()=>reply(p,'cake','',{cake:view(s)});
   const bad=text=>reply(p,'error',text,{cake:view(s)});
   if(m.cmd==='close'){
     if(v&&m.id===v.id)s.stall=null;
     return ok()
   }
   if(!free||s.call||!Number.isFinite(p.x+p.y+p.z)||Math.abs(p.y)>1.25){
     s.stall=null;
     return bad('请在街边下车，结束通话和订单再摆摊')
   }
   if(m.cmd==='start'){
     v=s.stall={stock:[],queue:[],count:0,at:now,x:p.x,y:p.y,z:p.z,step:'pack'}
   }else if(!v||typeof m.id!=='string'||m.id!==v.id){
     return bad('摊位已更新，请重新核对订单')
   }
   const elapsed=now-v.at;
   if(elapsed<0||elapsed>180000||Math.hypot(p.x-v.x,p.z-v.z)>2.6||Math.abs(p.y-v.y)>1.15){
     s.stall=null;return bad('已经离开摊位，请重新摆摊')
   }
   function draw(pool,n,last){
     if(!pool.length){
       for(let i=0;i<n;i++)pool.push(i);
       // At the start of a fresh bag, give the last guest a rest.
       if(last!=null)[pool[last],pool[n-1]]=[pool[n-1],pool[last]]
     }
     const count=pool.length;
     return pool.splice(choose(count===n&&last!=null?n-1:count),1)[0]
   }
   const to=step=>{v.at=now;v.step=step;return ok()};
   const denied=()=>bad('这一步还没做好');
   if(m.cmd==='start'||m.cmd==='next'&&v.step==='paid'){
     v.id=randomUUID();
     v.flavour=draw(v.stock,6,v.flavour);
     v.guest=draw(v.queue,24,v.guest);
     return to('queue')
   }
   if(m.cmd==='pour'&&v.step==='queue'){
     if(m.flavour!==v.flavour)return bad('客人点的不是这个味道');
     if(elapsed<2230)return denied();
     return to('pour')
   }
   if(m.cmd==='redo'&&(v.step==='pour'||v.step==='retry'))return to('retry');
   if(m.cmd==='pour'&&v.step==='retry'&&m.flavour===v.flavour)return to('pour');
   if(m.cmd==='fill'&&v.step==='pour'){
     if(elapsed<2200||elapsed>5850)return to('retry');
     if(m.flavour!==v.flavour)return bad('客人点的不是这个味道');
     return to('fill')
   }
   if(m.cmd==='fold'&&v.step==='fill'){
     if(elapsed<405)return denied();
     return to('fold')
   }
   if(m.cmd==='give'&&v.step==='fold'){
     if(elapsed<1000)return denied();
     if(!earn(p,5,'摆摊 · 蛋烘糕'))return bad('钱包已满');
     v.count++;
     return to('paid')
   }
   return denied()
 }
 return {handle,view}
}
