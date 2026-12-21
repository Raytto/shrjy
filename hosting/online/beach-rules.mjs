// Same fixed-court simulation in a solo street and in the room. Coordinates are metres
// in net space, +v at the entrance. Never use the city generator's PRNG here.
export function beachRules(){
 const ca=Math.cos(-.29887),sa=Math.sin(-.29887),speed=5.8,outer=1.43,inner=.56;
 const cap=(n,a,b)=>Math.min(b,Math.max(a,n)),sign=i=>i<2?1:-1,side=i=>i>>1;
 function world(c,u,v){
   const x=(Math.floor(c/2)-2)*18.5+u,z=(c%2?1:-1)*14.68+v;
   return {x:(610.87-510.02)*5.4987+x*ca+z*sa,z:(405.29-661.17)*5.4987-x*sa+z*ca}
 }
 function random(s){
   s.seed=(Math.imul(1664525,s.seed)+1013904223)>>>0;
   return s.seed/4294967296
 }
 function create(c,seed){
   const s={c,seed:seed>>>0,pts:[0,0],server:0,score:-1,win:-1,rally:0,seq:0,ball:null,phase:'serve',wait:1.95,
     team:[0,1,2,3].map(i=>({i,id:null,u:(i%2?1:-1)*1.96,v:sign(i)*(i?4.16:7.36),dx:0,dy:0,hit:0,dist:0,run:0}))};
   return s
 }
 function join(s,id){
   if(s.win>=0||id==null||s.team.some(a=>a.id===id))return -1;
   const i=[0,2,1,3].find(j=>s.team[j].id==null);
   if(i==null)return -1;
   Object.assign(s.team[i],{id,dx:0,dy:0});
   return i
 }
 function input(a,x,y){
   if(!Number.isFinite(x)||!Number.isFinite(y)||Math.abs(x)>1.01||Math.abs(y)>1.01)return false;
   const k=1/Math.max(1,Math.hypot(x,y));
   a.dx=x*k;a.dy=y*k;return true
 }
 function move(a,x,z,t){
   const u=cap(a.u+x,-4.1,4.1),v=sign(a.i)*cap(sign(a.i)*(a.v+z),.77,8.15);
   const d=Math.hypot(u-a.u,v-a.v);
   a.u=u;a.v=v;a.dist+=d;a.run=t>0?d/t:0;
 }
 function steer(a,t){
   move(a,a.dx*sign(a.i)*speed*t,-a.dy*sign(a.i)*speed*t,t)
 }
 function chase(a,u,v,t,pace){
   const x=u-a.u,z=v-a.v,k=Math.min(1,pace*t/Math.max(.0001,Math.hypot(x,z)));
   move(a,x*k,z*k,t)
 }
 function position(b,time=b.t){
   const q=cap(time/b.T,0,1);
   return {u:b.x+(b.u-b.x)*q,v:b.z+(b.v-b.z)*q,y:.135+(1-q)*(1.45+4*b.h*q)}
 }
 function visible(s,i,time=s.ball?.t){
   const b=s.ball;
   return !!b&&s.phase==='rally'&&side(i)===b.to&&time>=b.apex&&time<b.T
 }
 // For a good reception, running into the pass punches it deep. A lateral
 // approach steers it to that side of the far court. Soft digs buy time.
 function launch(s,a,quality,q){
   const human=a.id!=null,sg=sign(a.i),to=1-side(a.i),serve=s.phase==='serve';
   const x=q?.u??a.u,z=q?.v??a.v;
   const flank=random(s)<.5?-1:1;
   const across=human&&Math.abs(a.dx)>.18?sg*Math.sign(a.dx):flank;
   const deep=human&&Math.abs(a.dy)>.18?a.dy>0:random(s)>.38;
   const u=across*(1.34+1.43*quality+random(s)*.94),v=-sg*(deep?5.64+random(s)*1.91:2.12+random(s)*1.78);
   // Choose a height high enough even for a close-to-net return. Keep the
   // actual descent continuous at the next contact (hand height 1.585 m).
   const net=Math.abs(z/(v-z)),h=Math.max(2.95+random(s)*.7+(1-quality)*.8,
     (2.82-.135-1.45*(1-net))/(4*net*(1-net)));
   const T=Math.max(1.27,1.64+.23*(1-quality)+.09*(h-3.45)+(serve?.14:0)-Math.min(.33,s.rally*.025));
   s.ball={x,z,u,v,to,h,T,t:0,apex:T*(.5-1.45/(8*h)),contact:T*(1-1.45/(4*h)),tried:false,
     react:T*(.34+random(s)*.22+Math.min(.15,s.rally*.008)),
     error:(random(s)-.5)*(quality>.92?2.14:1.18),pace:2.97+random(s)*1.68};
   s.phase='rally';s.rally++;s.seq++;s.last=a.i;s.quality=quality;a.hit=.38;
 }
 function serve(s,i){
   if(s.phase!=='serve'||i!==s.server)return false;
   launch(s,s.team[i],.79);return true
 }
 function chance(d){
   return d<=inner?1:d>outer?0:.92-.74*(d-inner)/(outer-inner)
 }
 function dig(s){
   const b=s.ball;
   b.tried=true;
   let best=Infinity,a;
   for(const p of s.team)if(side(p.i)===b.to){
     const d=Math.hypot(p.u-b.u,p.v-b.v);
     if(d<best){best=d;a=p}
   }
   if(best<=outer&&random(s)<chance(best))launch(s,a,best<=inner?1:cap(1-best/outer,.12,.77),position(b,b.contact))
 }
 function point(s){
   const w=1-s.ball.to,n=++s.pts[w];
   s.score=w;s.seq++;s.phase='point';s.wait=1.37;
   if((n>=7&&n-s.pts[1-w]>=2)||n>=11){s.phase='finish';s.win=w;s.wait=3.15}
   if(side(s.server)!==w)s.server=w*2+(n%2)
 }
 function brain(s,a,t){
   const b=s.ball,sg=sign(a.i);
   if(s.phase==='rally'&&b.to===side(a.i)){
     if(b.t<b.react){a.run=0;return}
     const partner=s.team[a.i^1];
     const slot=(b.u<0?0:1)===a.i%2;
     // AI covers its lane. Fill both lanes if the human is far away, but
     // never magnetise the ball to a stationary player or teleport a defender.
     if(slot||partner.id!=null&&Math.hypot(partner.u-b.u,partner.v-b.v)>4.8){
       chase(a,b.u+b.error,b.v,t,b.pace);return
     }
   }
   const service=s.phase==='serve'&&s.server===a.i;
   chase(a,a.i%2?1.91:-1.91,sg*(service?7.3:4.16),t,service?4.65:2.58)
 }
 function step(s,t){
   for(const a of s.team){
     a.hit=Math.max(0,a.hit-t);
     if(a.id==null)brain(s,a,t);else steer(a,t)
   }
   if(s.phase==='rally'){
     const b=s.ball;b.t+=t;
     if(!b.tried&&b.t>=b.contact)dig(s);
     if(s.ball===b&&b.t>=b.T)point(s);
   }else{
     s.wait-=t;
     if(s.wait<=0){
       if(s.phase==='point'){s.ball=null;s.phase='serve';s.rally=0;s.wait=1.32;s.seq++}
       else if(s.phase==='serve')serve(s,s.server)
     }
   }
 }
 function tick(s,dt){
   for(let t=Math.min(.5,dt);t>1e-8;t-=1/60)step(s,Math.min(t,1/60))
 }
 return {create,world,join,sign,side,inner,outer,position,visible,chance,input,steer,serve,tick}
}
