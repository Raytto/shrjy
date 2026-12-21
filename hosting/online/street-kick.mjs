// Temporary football and can exchanges. The nearby player who touched
// the object last runs the city's collision solver. The room serialises
// possession changes. An earlier owner can never overwrite a new volley.
// No inventory, health, purchases or player position are written here.
const valid=/^(?:field\/[0-9]{1,2}|pitch\/[0-9]{1,2}\/[0-9]|park\/-?\d{1,5}\/-?\d{1,5}|city\/(?:curb-side-|curb-|lawn-|table-)-?\d{1,13}|(?:cafe|pavilion)\/\d{1,3})$/;
const football=id=>/^(?:field|pitch|park)\//.test(id);
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
const near=(p,a,r)=>Math.abs(p.x-a[0])<=r&&Math.abs(p.z-a[2])<=r&&Math.abs(p.y-a[1])<=r;
const live=p=>p.started&&p.hp>0&&!p.ride&&!p.activity&&!p.transit&&!p.disconnected;
function state(a,ball){
 if(!Array.isArray(a)||a.length!==11||!a.every(Number.isFinite))return false;
 const [x,y,z,vx,vy,vz,spin,angle,yaw,flat,rest]=a;
 return Math.abs(x)<45000&&Math.abs(z)<45000&&y>=-5&&y<6000&&Math.hypot(vx,vy,vz)<=(ball?53:32)&&
   Math.abs(spin)<700&&Math.abs(angle)<8&&Math.abs(yaw)<8&&(flat===0||flat===1&&!ball)&&
   (rest===0||rest===1&&!vx&&!vy&&!vz)
}
export default function streetKick(ctx){
 const {players,clock,send}=ctx,items=new Map(),users=new WeakMap();
 let seq=0,sweep=0;
 const pack=(r,t='kick.state')=>({t,id:r.id,rev:r.rev,owner:r.owner,body:r.body,fill:r.fill});
 function scatter(r,except,t){
   const m=pack(r,t);
   for(const p of players.values())if(p!==except&&p.started&&near(p,r.body,110))send(p,m)
 }
 function drop(r){items.delete(r.id);scatter(r,null,'kick.clear')}
 function watch(p){
   const rows=[];
   for(const r of items.values())if(near(p,r.body,100))rows.push(pack(r));
   send(p,{t:'kick.watch',rows})
 }
 function handle(p,m){
   if(!live(p))return;
   let u=users.get(p);
   if(!u)users.set(p,u={seen:-Infinity,hit:-Infinity,history:[]});
   const now=clock();
   if(m.t==='kick.watch'){
     if(now-u.seen>=1200){u.seen=now;watch(p)}
     return
   }
   if(typeof m.id!=='string'||m.id.length>45||!valid.test(m.id)||!Number.isSafeInteger(m.rev))return;
   const r=items.get(m.id),a=m.body,ball=football(m.id);
   if(m.t==='kick.release'){
     if(r&&r.owner===p.id&&m.rev===r.rev)drop(r);
     return
   }
   if(!state(a,ball))return;
   if(m.t==='kick.hit'){
     if(now-u.hit<112)return;
     u.hit=now;
     const reject=()=>send(p,r&&near(p,r.body,110)?pack(r,'kick.correct'):{t:'kick.clear',id:m.id,rev:m.rev});
     if(!near(p,a,3.65)||Math.hypot(a[0]-p.x,a[2]-p.z)>3.44||Math.abs(a[1]-p.y)>2.5||
        m.rev!==(r?.rev||0)||!Number.isInteger(m.fill)||m.fill<0||m.fill>4||
        r&&(dist(a,r.body)>Math.min(5.2,.91+(now-r.stamp)*.053)||r.body[9]&&!a[9]))return reject();
     if(!r){
       u.history=u.history.filter(t=>now-t<8000);
       if(u.history.length>=9)return reject();
       u.history.push(now);
       if(items.size>=64){
         const oldest=[...items.values()].filter(q=>q.body[10]).sort((a,b)=>a.stamp-b.stamp)[0];
         if(!oldest)return reject();
         drop(oldest)
       }
     }
     const next={id:m.id,rev:++seq,owner:p.id,body:a.slice(),stamp:now,
       fill:ball||a[9]?0:Math.min(m.fill,r?.fill??4)};
     items.set(m.id,next);scatter(next,null,'kick.start');return
   }
   if(m.t!=='kick.frame'||!r||r.owner!==p.id||r.rev!==m.rev||r.body[10]||r.body[9]&&!a[9])return;
   const ms=now-r.stamp;
   if((ms<65&&!a[10])||ms>2200||!near(p,a,120)||dist(a,r.body)>Math.min(15,.62+ms*.054))return;
   r.body=a.slice();r.stamp=now;
   if(a[9])r.fill=0;
   scatter(r,p)
 }
 function tick(){
   const now=clock();if(now<sweep)return;sweep=now+500;
   for(const r of items.values()){
     const owner=players.get(r.owner);
     if(r.body[10]?now-r.stamp>150000:now-r.stamp>2300||!owner||!live(owner))drop(r)
   }
 }
 return {handle,tick}
}
