
function beachRules(){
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
 function create(c,seed,open=false){
   const s={c,seed:seed>>>0,pts:[0,0],server:0,score:-1,win:-1,rally:0,seq:0,ball:null,phase:'serve',wait:1.95,
     team:[0,1,2,3].map(i=>({i,id:null,u:(i%2?1:-1)*1.96,v:sign(i)*(i?4.16:7.36),dx:0,dy:0,hit:0,dist:0,run:0}))};
   if(open){s.open=true;s.phase='waiting';s.wait=0}
   return s
 }
 // Empty positions have no player identity and no AI yet. A physical
 // position can be claimed once, even if two invitations cross in flight.
 const vacant=a=>!!a&&a.id==null&&!a.bot;
 function ready(s){
   if(!s.open||s.phase!=='waiting'||s.team.some(vacant))return;
   s.phase='serve';s.wait=1.95;s.seq++
 }
 function invite(s,i){
   if(!s.open||s.phase!=='waiting'||!Number.isInteger(i)||!vacant(s.team[i]))return false;
   s.team[i].bot=true;s.seq++;ready(s);return true
 }
 function release(s,a){
   a.id=null;input(a,0,0);
   if(!s.open)return;
   a.u=(a.i%2?1:-1)*1.96;a.v=sign(a.i)*(a.i?4.16:7.36);a.run=a.hit=0;
   s.phase='waiting';s.ball=null;s.wait=0;s.rally=0;s.score=-1;s.seq++;
   if(!s.team[s.server]?.id)s.server=s.team.find(t=>t.id!=null)?.i??0
 }
 function join(s,id){
   if(s.win>=0||id==null||s.team.some(a=>a.id===id))return -1;
   const i=[0,2,1,3].find(j=>vacant(s.team[j]));
   if(i==null)return -1;
   Object.assign(s.team[i],{id,dx:0,dy:0});
   ready(s);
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
   if(!s.open&&((n>=7&&n-s.pts[1-w]>=2)||n>=11)){s.phase='finish';s.win=w;s.wait=3.15}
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
   if(s.phase==='waiting')return;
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
 return {create,world,join,sign,side,inner,outer,position,visible,chance,input,steer,serve,tick,vacant,invite,release}
}
function racketRules(){
 const {abs,max,min,sin,cos,PI,sqrt,hypot,sign,exp,floor}=Math;
 const clamp=(x,a=0,b=1)=>max(a,min(b,x)),lerp=(x,y,t)=>x+(y-x)*t;
 const G=9.81,dt=1/240;
 const tennis={floor:0,r:.0335,net:.99,post:5.8,w:4.115,l:11.885,serve:6.4,base:12.43,z:11.63,
   pace:6.7,maxX:4.9,reach:1.12,rx:.259,ry:.306,wind:.145,sweep:.421,high:1.87,low:.37,e:.717,drag:.81};
 const ping={floor:.76,r:.02,net:.9125,post:.915,w:.7625,l:1.37,base:2.11,z:1.455,
   pace:2.9,maxX:1.07,reach:.635,rx:.093,ry:.101,wind:.108,sweep:.288,high:1.57,low:.823,e:.887,drag:.955};
 const dims=s=>s.table?ping:tennis;
 // Ten nets, then D4, Guixi East and street tables 1140..1153. The room
 // never accepts a client-supplied origin, rotation or interaction radius.
 const sites=[
   [-980.4,-1094.4,1],[-980.4,-1079.2,1],[-1404.232,-2460.944],[-1386.632,-2460.944],
   [-1417.432,-2404.144],[-1417.432,-2368.944],[-1490.232,-2372.944],[-1472.632,-2372.944],
   [-1455.032,-2372.944],[-227.832,-2404.144],[-127.85,184.25],[-220.208,-2454.544],[-214.656,-2454.544],
   [-179.4,145,1],[219,-44.7],[-1180.1,-1394.1,-2],[-1030,-234.6,2],
   [-1433,-5481.4,-1],[2921,-9623,2],[-2345.5,-11074,2],[584.3,-12876.2,1],
   [6369.6,-11040,-2],[-624.2,-13077.5,-1],[-436,-6769.9,1],[2742.2,-1784.2],
   [-169.3,2926.7,-1],[409.8,13562.8,-2]
 ].map(([x,z,rot=0],id)=>({id,x,z,a:rot*PI/2,table:id>=10}));
 // Append the six courtyard nets and eight track nets in the same order
 // as Wenmiao's collision surfaces. Older public court IDs stay unchanged.
 const addShuttle=(u,v,turn)=>{
   const a=.603,c=cos(a),s=sin(a);
   sites.push({id:sites.length,shuttle:true,table:false,a:-a-turn,
     x:-1644+u*c-v*s,z:-12325+u*s+v*c})
 };
 for(let i=-1;i<=1;i++)for(const b of [-1,1]){
   const u=i*7.41,v=b*7.08,c=cos(.051),s=sin(.051);
   addShuttle(-57.98+u*c-v*s,-59.96+v*c+u*s,.051)
 }
 for(const b of [-1,1])for(const x of [61.88,68.96,76.04,83.12])addShuttle(x,13.7+b*46.48,0);
 function inside(c,p,tol=0){
   if(!c||!(abs(p.y)<=.94+tol))return false;
   const dx=p.x-c.x,dz=p.z-c.z;
   if(c.shuttle)return abs(p.y)<.86+tol&&abs(dx*cos(c.a)-dz*sin(c.a))<3.5+tol&&abs(dx*sin(c.a)+dz*cos(c.a))<7.075+tol;
   if(c.table)return hypot(dx,dz)<=3.24+tol;
   return abs(dx*cos(c.a)-dz*sin(c.a))<=(c.id<2?7.58:7.98)+tol&&abs(dx*sin(c.a)+dz*cos(c.a))<=16.08+tol
 }
 function create(table,n=1,cpu=true){
   // Zero means keep the same court across games. Fixed-length games
   // remain available for clients that predate walk-on admission.
   const s={table:!!table,n:[0,1,2,3].includes(n)?n:1,cpu:!!cpu,clock:0,acc:0,seq:0,phase:'ready',
     round:1,games:[0,0],score:[0,0],serve:1,first:1,last:0,result:null,reason:'',best:0,hits:0,fault:0,
     p:[1,-1].map(side=>({side,dir:0,step:0,x:0,v:0,hand:side,fore:true,swing:0}))};
   prepare(s);
   return s
 }
 function prepare(s){
   const d=dims(s);
   s.phase='ready';s.delay=.88;s.b=null;s.hits=0;s.seq++;
   s.diag=(s.score[0]+s.score[1])%2?-1:1;
   for(const p of s.p){
     p.x=s.table?0:p.side*s.diag*(s.serve===p.side?1.06:1.52);
     p.swing=p.v=p.step=0;p.hand=p.side;p.fore=true;p.high=1.14;p.aim=s.table?.39:.7;p.spin=0;
     p.ready=p.side*(s.table?.385:.63);p.serving=false
   }
   s.target=s.p[1].x
 }
 function points(s){
   const [a,b]=s.score;
   if(s.table)return [a,b];
   if(a>=3&&b>=3)return a===b?[40,40]:a>b?['AD',40]:[40,'AD'];
   return s.score.map(i=>[0,15,30,40][i]??'G')
 }
 function point(s,who,why){
   const i=who===1?0:1;
   s.seq++;s.fault=0;s.phase='point';s.delay=1.43;s.b=null;s.reason=why;s.last=who;
   const v=++s.score[i],u=s.score[1-i],sum=u+v;
   if(v>=(s.table?11:4)&&v-u>=2){
     s.games[i]++;s.delay=2.18;s.phase=s.round===s.n?'over':'game';
     if(s.phase==='over')s.result=sign(s.games[0]-s.games[1])
   }else if(s.table)s.serve=s.first*((sum>=20?sum:floor(sum/2))%2?-1:1)
 }
 function replay(s,why){
   s.b=null;s.phase='point';s.delay=1.12;s.reason=why;s.last=0;s.seq++
 }
 function bad(s,why){
   if(!s.table&&s.b?.serve&&!s.b.bounces){
     if(!s.fault){s.fault=1;return replay(s,'fault')}
     return point(s,-s.serve,'double')
   }
   point(s,-s.b.last,why)
 }
 function input(p,dir){
   if(!Number.isFinite(dir)||abs(dir)>1)return false;
   p.dir=dir;return true
 }
 function move(s,p,h){
   const d=dims(s),old=p.x;
   p.v+=(p.dir*d.pace-p.v)*(1-exp(-23*h));
   let lo=-d.maxX,hi=d.maxX;
   if(!s.table&&s.phase==='ready'&&p.side===s.serve){
     if(s.diag*p.side>0){lo=.23;hi=d.w-.19}else{hi=-.23;lo=-d.w+.19}
   }
   if(s.phase!=='toss')p.x=clamp(p.x+p.v*h,lo,hi);
   p.step+=abs(p.x-old)*3.3;
   p.swing=max(0,p.swing-h);
   if(!p.swing){
     const q=cue(s,p),right=q?q.fore:true;
     p.fore=right;p.hand=p.side*(right?1:-1);
     p.ready+=(p.hand*(s.table?.385:.63)-p.ready)*(1-exp(-24*h))
   }
 }
 // Analytic time to the next plane, including rebound and its horizontal
 // velocity loss. Both the ring and the stroke read this same prediction.
 function cue(s,p){
   const d=dims(s),b=s.b;
   if(!b||s.phase!=='live'||b.last===p.side||b.vz*p.side<=0)return null;
   let t=(p.side*d.z-b.z)/b.vz,x=b.x+t*b.vx;
   const h=b.y-d.r-d.floor,v=b.vy;
   const f=(v+sqrt(max(0,v*v+2*G*h)))/G,rise=(G*f-v)*d.e;
   let y=b.y+(v-G*t*.5)*t;
   if(f>=0&&f<t&&!b.bounces){
     let after=(t-f)/d.drag,up=rise;
     t=f;
     if(s.table&&b.serve&&!b.own&&after>2*rise/G){
       t+=2*rise/G;after=(after-2*rise/G)/d.drag;up*=d.e
     }
     y=d.floor+d.r+(up-G*after*.5)*after;t+=after
   }
   const dx=x-p.x,range=abs(dx);
   return {t,x,y,z:d.z*p.side,fore:dx*p.side>=0,
     reachable:range<=d.reach+d.rx*.82&&y>=d.low-d.ry&&y<=d.high+d.ry,
     close:t>=(s.table?.046:.065)&&t<d.wind+(s.table?.04:.065)}
 }
 function swing(s,p,aim=0,lift=1){
   if(!p||p.swing>.025||!Number.isFinite(aim)||!Number.isFinite(lift)||abs(aim)>1||abs(lift)>1)return false;
   const serve=s.phase==='ready';
   if(serve?p.side!==s.serve:s.phase!=='live')return false;
   const d=dims(s),q=cue(s,p),t=clamp(q?.t||0,0,.23);
   const speed=p.dir*d.pace,lead=speed*t+(p.v-speed)*(1-exp(-23*t))/23;
   const dx=q?q.x-clamp(p.x+lead,-d.maxX,d.maxX):p.side*(s.table?.105:.285);
   p.hand=dx>=0?1:-1;p.fore=p.hand===p.side;p.aim=clamp(abs(dx),.025,d.reach);
   p.high=serve?(s.table?1.04:2.32):clamp(q?.y||1.14,d.low,d.high);
   p.swing=d.sweep;p.spin=aim*p.side;p.lift=lift;p.serving=serve;
   if(serve){s.phase='toss';s.delay=s.table?.376:.675}
   s.seq++;return true
 }
 function head(s,p){
   const d=dims(s),hold=s.table?.385:.63;
   const age=s.phase==='toss'&&p.side===s.serve?d.wind-s.delay:d.sweep-p.swing;
   const w=p.swing?clamp(age/d.wind):0,f=p.swing?clamp((age-d.wind)/(d.sweep*.39)):0;
   const r=p.swing?clamp((age-d.sweep*.71)/(.29*d.sweep)):0;
   const aim=p.swing?p.aim:hold,hit=p.serving&&!s.table?d.l+.1:d.z;
   const dx=lerp(lerp(p.ready,p.hand*aim,w)-p.hand*f*(aim+.17),p.ready,r);
   const h=lerp(lerp(1.1,p.high,w)+(p.serving&&!s.table?-.64:.29)*f,1.1,r);
   const z=lerp(lerp(d.base-.26,hit,w)+(s.table?.21:.46)*sin(PI*w)-f*(s.table?.13:.26),d.base-.26,r);
   return {x:p.x+dx,y:h,z:p.side*z,turn:(p.fore?-1:1)*(.32+.41*sin(PI*w)+.24*w-.72*f)*(1-r)}
 }
 const face=p=>-p.spin*p.side*.29;
 function toss(s,p){
   const t=s.table?.376:.675,h=p.high,y=s.table?1.005:1.29;
   const u=t-s.delay;
   return {x:p.x+p.hand*p.aim,y:y+u*((h-y)/t+G*(t-u)*.5),z:p.side*(s.table?ping.z:tennis.l+.1)}
 }
 // Set the outgoing impulse with the amount of topspin and lateral angle
 // chosen by the stroke. A mistimed edge, sideways swipe or chop can clear
 // the table, clip the tape or bury the ball on one's own side.
 function strike(s,p,serve=false,off=0){
   const d=dims(s),k=s.table,v=serve?toss(s,p):s.b,side=p.side;
   const pace=clamp(s.hits/(k?13:16)),aim=p.spin;
   const late=serve?0:abs(d.sweep-p.swing-d.wind)/d.wind;
   const poor=clamp((.66-p.lift)*.78+max(0,late-.4)*.63+max(0,abs(off)-.54)*.51,0,1.5);
   const cut=poor*(p.lift<0||late<.39?-1:1);
   let t=k?(serve?.211:.462-.115*pace):(serve?.976:1.243-.292*pace);
   let end=k?(serve?-.665:.885+.074*cos(s.clock*1.19)):(serve?5.51:7.41+.57*cos(s.clock*1.37));
   let x=(aim+off*.52+p.v/d.pace*.205)*(k?.695:3.8);
   if(serve&&!k)x-=side*s.diag*1.69;
   if(serve&&k)x=lerp(v.x,x,.345);
   let vx=(x-v.x)/t,vz=(-side*end-v.z)/t;
   const vy=(d.floor+d.r-v.y)/t+G*t*.5+cut*(k?2.39:6.27);
   if(!serve){
     // A controlled stroke supplies the nominal exit speed. The incoming
     // normal component adds elastic recoil. Bound this variation because
     // the wrist also yields to a fast return and braces against a lob.
     const a=face(p),nx=sin(a)*side,nz=cos(a)*side;
     const incoming=v.vx*nx+v.vz*nz,outgoing=-(vx*nx+vz*nz);
     const recoil=clamp((incoming-outgoing*d.drag)*(k?.72:.61),-.052*outgoing,.063*outgoing);
     vx-=recoil*nx;vz-=recoil*nz
   }
   s.b={x:v.x,y:v.y,z:v.z,vx,vy,vz,last:side,bounces:0,own:false,tape:false,serve};
   s.hits++;s.best=max(s.best,s.hits);s.seq++;s.phase='live';s.stroke=poor;
   s.reply=s.clock+(k?.103:.174)+pace*.119;
   s.target=s.p[1].x
 }
 function bounce(s,b){
   const d=dims(s),k=s.table,pad=k?0:d.r;
   const inside=abs(b.x)<=d.w+pad&&abs(b.z)<=d.l+pad,own=b.last*b.z>=0;
   if(b.bounces){
     point(s,b.last,inside?'twice':'miss');return
   }
   if(!inside)return bad(s,'out');
   if(k&&b.serve&&!b.own){
     if(!own)return bad(s,'short');
     b.own=true
   }else{
     if(own)return bad(s,'short');
     if(!k&&b.serve&&(abs(b.z)>d.serve+pad||b.x*s.diag*b.last>pad))return bad(s,'box');
     if(b.serve&&b.tape)return replay(s,'let');
     b.bounces++
   }
   b.y=2*(d.floor+d.r)-b.y;b.vy*=-d.e;b.vz*=d.drag;b.vx*=d.drag;s.seq++
 }
 function flight(s){
   const d=dims(s),b=s.b,p=s.p[b.last>0?1:0];
   const x=b.x,y=b.y,z=b.z;
   b.x+=b.vx*dt;b.z+=b.vz*dt;b.y+=(b.vy-.5*G*dt)*dt;b.vy-=G*dt;
   if(z*b.z<=0&&!b.tape&&abs(b.x)<d.post&&b.y-d.r<=d.net){
     if(b.y<d.net-d.r*.51)return bad(s,'net');
     b.tape=true;b.vy=max(.65,b.vy*.4);b.vz*=.84;b.y=d.net+d.r;s.seq++
   }
   if(b.y<=d.floor+d.r&&b.vy<0){
     bounce(s,b);
     if(!s.b)return
   }
   // Sweep the ball through the moving racket plane. The visible ellipse
   // sets the actual reach. Crossing a player's end line alone never hits.
   if(p.swing&&p.side*b.z>0){
     const age=d.sweep-p.swing;
     if(age>=d.wind*.34&&age<=d.wind*1.72){
       const h=head(s,p),prev=head(s,{...p,swing:p.swing+dt});
       const a=face(p),sa=sin(a),ca=cos(a);
       const before=p.side*((prev.z-z)*ca+(prev.x-x)*sa),after=p.side*((h.z-b.z)*ca+(h.x-b.x)*sa);
       if(before>=0&&after<=0){
         const t=before/max(.00001,before-after);
         const u=lerp(x,b.x,t)-lerp(prev.x,h.x,t),w=lerp(z,b.z,t)-lerp(prev.z,h.z,t);
         const dx=(u*ca-w*sa)/(d.rx+d.r);
         const dy=(lerp(y,b.y,t)-lerp(prev.y,h.y,t))/(d.ry+d.r);
         if(dx*dx+dy*dy<=1){
           if(!b.bounces&&(s.table||b.serve))return point(s,b.last,'volley');
           b.x=lerp(x,b.x,t);b.y=lerp(y,b.y,t);b.z=lerp(z,b.z,t);
           return strike(s,p,false,dx)
         }
       }
     }
   }
   if(abs(b.z)>d.base+(s.table?.19:.92)){
     if(b.bounces)point(s,b.last,'miss');else bad(s,'out')
   }
 }
 function bot(s){
   const p=s.p[1],q=cue(s,p),k=s.table,d=dims(s),target=k?.28:.61;
   if(q&&s.clock>=s.reply){
     const off=q.x-p.x;
     s.target=q.x-(off<0?-target:target)
   }else if(s.phase==='live'&&!q)s.target=0;
   const speed=clamp((k?.69:.64)-s.hits*.018,.31,.72);
   p.dir=clamp((s.target-p.x)*(k?4.27:1.46),-speed,speed);
   if(s.phase==='ready'&&s.serve===-1&&s.delay<=0)swing(s,p,.21*sin(s.clock*2.14));
   if(q&&q.t<=d.wind+.01&&!p.swing){
     const spread=.44+clamp(s.hits/12)*.43;
     const aim=clamp(sin(s.clock*1.61+s.hits*1.12)*spread-s.p[0].x/d.maxX*.31,-.87,.87);
     const fatigue=clamp((s.hits-4)/11),slip=sin(s.clock*11.3+s.hits*9.1);
     swing(s,p,-aim,1-fatigue*max(0,slip+.25))
   }
 }
 function frame(s){
   if(s.phase==='over')return;
   s.clock+=dt;s.delay-=dt;
   if(s.phase==='point'||s.phase==='game'){
     if(s.delay<=0){
       if(s.phase==='game'){
         s.round++;s.first=-s.first;s.serve=s.first;s.score=[0,0]
       }
       prepare(s)
     }
     return
   }
   if(s.cpu)bot(s);
   for(const p of s.p)move(s,p,dt);
   if(s.phase==='toss'){
     const p=s.p[s.serve>0?0:1];
     p.swing=dims(s).sweep-max(0,dims(s).wind-s.delay);
     if(s.delay<=0){s.delay=0;strike(s,p,true)}
   }else if(s.phase==='live')flight(s);
   else if(!s.cpu&&s.delay<-19)point(s,-s.serve,'delay')
 }
 function tick(s,t){
   if(!Number.isFinite(t)||t<=0)return;
   s.acc+=min(1,t);
   while(s.acc>=dt-1e-8){s.acc-=dt;frame(s)}
 }
 return {sites,inside,create,dims,points,input,swing,head,face,cue,toss,tick}
}
function saturdayRules(){
 const {hypot,min,max,abs,sin,cos,atan2,floor}=Math;
 const point=(x,z,y=0,a=0)=>({x,z,y,a});
 const at=p=>point(p.x,p.z,p.y,p.a);
 const gap=(p,q)=>hypot(p.x-q.x,p.z-q.z);
 const near=(p,q,d)=>gap(p,q)<=d&&abs(p.y-q.y)<3;
 const clamp=(x,l=0,h=1)=>max(l,min(x,h));
 const offset=(p,h,f)=>point(p.x+cos(p.a)*h+sin(p.a)*f,p.z+sin(p.a)*h-cos(p.a)*f,p.y,p.a);
 const steps=point(-61,-73.5),station=point(-539.3,-744.6),lunch=point(-61.2,-83.5);
 const van=point(-73.8,-68.5,0,Math.PI),snack=point(-524,-743),tower=point(-1043.5,-4538);
 const dragon=point(-41,54.2),noodles=point(-555,-742);
 const ramps=[point(-165.1,163.75,0,Math.PI/2),point(-149.9,233.92,0,Math.PI/2)];
 // The fishing stand is on the south bank next to the public kayak jetty.
 const angler=point(-76,397.8),landing=point(-76,391.5,-.69);
 const frames=[point(-1050,-4556),point(-1037,-4556)],box=point(-1043.5,-4548);
 // Width across the outside of the tyres and axle separation from the road
 // profiles (metres). A motorcycle, boat, mount or flyer has no four pads.
 const padDims=[
  [1.846,2.768],[1.848,2.78],[1.92,2.681],[1.91,3.071],[1.968,2.96],[1.954,2.713],[1.961,2.757],
  [1.951,2.984],[2.476,4.56],[2.655,3.21],[2.705,4.43],null,[1.882,2.911],[2.294,3.42],[2.668,4.25],
  null,null,null,null,null,null,null,[1.97,3.54],[1.312,1.13],[1.91,3.19],[1.982,3.51],[2.101,3.05],
  [1.837,2.88],[1.786,3],[1.974,2.657],[1.832,3.302],[1.918,3.39],[1.286,1.089],[1.265,1.07],null,[1.608,2.72]
 ];
 const car=p=>!!padDims[p.style]&&!p.transit&&!p.passenger&&abs(p.roll||0)<.42;
 const sights=[
  {id:'pot',title:'D5 西门 · 莫捡那个锅',tip:'点一下放下，按住瞄准，松手甩给桌子或红车。',...steps},
  {id:'bike',title:'天府三街 · 莫跟到我',tip:'借车、按铃、等队尾。朋友可以领走后半队。',...station},
  {id:'truck',title:'何师傅 · 追调休车',tip:'甩锅、领骑合影，或借抓手车稳住并排一秒。',...point(-171.2,72)},
  {id:'twins',title:'天府双塔 · 年会开奖',tip:'停进蓝框和橙框。倒出只重抽一侧，有日历才开得出放假。',...tower}
 ];
 // Surveyed by RouteLine between driver stops, in world metres. Intermediate
 // turns stay on the street, bypassing the two taxi drop-off cul-de-sacs.
 const route=[
  [-171.2,72,'D3 西门',40],[-171.2,-100],[-176,-103.2],[-199,-103.2],[-201,-108],
  [-200.8,-265.6],[-195.2,-381.6],[-200.8,-546.4],[-208.5,-750],[-212,-755],[-218,-759.8],
  [-340.8,-757.6],[-445.6,-756.8],[-539.5,-754.4,'天府三街',35],[-591,-753],[-599,-755],[-602.5,-762],
  [-605.6,-914.2],[-608.7,-1068],[-611.2,-1194.4],[-616.6,-1247.3],[-619.2,-1357.9],[-627.8,-1738.5,'世纪城',13],
  [-643,-2236.1],[-657.4,-2812.9,'环球中心',12],[-659.9,-2889.6],[-665.4,-3056.9],[-673.2,-3499],
  [-677,-3504],[-683,-3507],[-703.4,-3506.6],[-1031,-3498.4],[-1038,-3500],[-1042,-3506],
  [-1043,-3532.9],[-1051.8,-3656.1],[-1055,-3758.5],[-1058.1,-3829.8,'孵化园',15],
  [-1060.8,-3893.7],[-1071,-4253.8],[-1073,-4549.8,'双塔卸货',90]
 ].map(([x,z,name,wait],i)=>({...point(x,z),name,wait,i}));
 const last=route.length-1;
 const stops=route.filter(q=>q.name);
 const member=(s,id)=>s.members.find(m=>m.id===id);
 const count=(s,id)=>s.bikes.filter(n=>n.id===id).length;
 const tail=t=>offset(t,0,-2.8);
 const matches=(p,t)=>near(p,t,7.8)&&abs((p.x-t.x)*sin(t.a)-(p.z-t.z)*cos(t.a))<4.4&&
  abs((p.x-t.x)*cos(t.a)+(p.z-t.z)*sin(t.a))>1.88&&cos(p.a-t.a)>.65;
 function say(s,text){s.line=text;s.lineAt=s.time;s.n++}
 function truck(i=0){
  const p=route[i],q=route[i+1]||p;
  return {...at(p),a:atan2(q.x-p.x,p.z-q.z)||0,i,wait:p.wait||0,speed:0,reason:i===last?'卸货':''}
 }
 function meetup(s){
  const t=s.truck;
  return stops.find(p=>p.i>t.i||p.i===t.i&&t.wait>0)||stops.at(-1)
 }
 function initial(){
  return {time:0,n:0,line:'',lineAt:-30,members:[],truck:truck(),shuttle:at(van),catering:null,driver:null,
   paper:{mode:'truck',holder:null,fold:false,stamp:false},
   pot:{...steps,mode:'floor',holder:null,since:0},bikes:[],chase:[],
   crew:[-1,0,1].map((v,i)=>({...offset(steps,v*1.73,2.57),a:atan2(-v*1.73,-2.57),i})),
   locks:['',''],result:'',resultAt:0,chauffeur:null,mouseUntil:0}
 }
 function join(s,p){
  if(member(s,p.id))return true;
  if(s.members.length>=8)return false;
  if(!s.members.length&&near(p,station,55)&&!near(s.truck,p,60))s.truck=truck(stops[1].i);
  const m={id:p.id,align:0,lastBell:-5,seat:-1,steady:0,speed:0,movedAt:s.time,prev:at(p)};
  s.members.push(m);
  say(s,near(p,steps,25)?'地上掉了个需求。莫捡，捡了算你的！':'来都来了，耍一盘？');
  return true
 }
 function drop(s,p,reason){
  const paper=s.paper;
  Object.assign(paper,offset(p,2.7,0),{mode:'loose',holder:null,fold:false});
  s.chase=[];say(s,reason)
 }
 function leave(s,id){
  const m=member(s,id);if(!m)return false;
  if(s.pot.holder===id)s.pot={...at(m.prev),mode:'floor',holder:null,since:s.time};
  if(s.paper.holder===id)drop(s,m.prev,'日历掉在路边，搭把手捡一下。');
  if(s.chauffeur===id)s.chauffeur=null;
  if(s.driver===id)s.driver=null;
  s.members=s.members.filter(q=>q!==m);
  s.bikes=s.bikes.filter(q=>q.id!==id);
  if(!s.members.length)Object.assign(s,initial());
  return true
 }
 function follow(o,d,dt,speed,space=0){
  const r=gap(o,d),n=min(max(0,r-space),dt*speed);
  if(r>.02)o.a=atan2(d.x-o.x,o.z-d.z);
  o.x+=n*sin(o.a);o.z-=n*cos(o.a);o.y+=(d.y-o.y)*min(1,dt*6);o.walk=n>.005;
  return r
 }
 function roll(s,dt){
  const t=s.truck;
  if(t.wait>0){
   t.speed=0;t.wait=max(0,t.wait-dt);
   if(t.wait>0)return;
   if(t.i===last){t.reason='卸货';return}
   t.reason='';
   if(s.pot.mode==='truck')Object.assign(s.pot,offset(t,2.6,0),{mode:'floor',since:s.time})
  }
  if(t.i===last||s.paper.mode!=='truck'){t.speed=0;return}
  const q=route[t.i+1],r=gap(t,q);
  t.speed=min(15,t.speed+dt*3.5,q.wait?max(2,r*.75):20,r<9?8:20);
  follow(t,q,dt,t.speed);
  if(gap(t,q)<.05){
   t.i++;t.wait=q.wait||0;
   if(t.i===last)t.reason='卸货'
  }
 }
 function stop(s,why){
  const t=s.truck;t.reason=why;t.wait=max(t.wait,24);t.speed=0;
  say(s,why==='复盘'?'复盘会截住红车了，去车尾揭下星期六！':'何师傅比了个耶。现在去车尾撕日历！')
 }
 function aim(p,duration){
  const distance=4+clamp((duration-.3)/1.12)*14;
  return offset(p,0,distance)
 }
 function toss(s,p,duration){
  const k=s.pot,from=at(p),to=aim(p,duration);
  if(duration<.3){
   Object.assign(k,offset(p,0,1.4),{mode:'floor',holder:null,since:s.time});
   say(s,'先放地上哈，谁手快谁负责。');return
  }
  Object.assign(k,{mode:'flying',holder:null,from,to,since:s.time,lift:0});
  say(s,'接到起！')
 }
 function flying(s,people){
  const k=s.pot,t=clamp((s.time-k.since)/.63);
  k.x=k.from.x+(k.to.x-k.from.x)*t;k.z=k.from.z+(k.to.z-k.from.z)*t;
  k.lift=1.25*(1-t)+3.8*sin(t*Math.PI);
  if(t<1)return;
  delete k.from;delete k.to;k.lift=0;k.since=s.time;
  if(near(k,s.truck,4.25)&&s.paper.mode==='truck'){
   Object.assign(k,at(s.truck),{mode:'truck'});stop(s,'复盘');return
  }
  if(k.x>=-100&&k.x<=-49&&k.z>=376&&k.z<=393&&abs(k.y)<3){
   Object.assign(k,{mode:'fish',y:-.69});k.splash=at(k);
   say(s,'钓到了！师傅，你还有个附件。');return
  }
  if(near(k,lunch,3.6)){
   Object.assign(k,lunch,{mode:'meal'});say(s,'先吃饭！嬢嬢，毛肚哪个下的？');return
  }
  if(near(k,dragon,3.1)){
   Object.assign(k,dragon,{mode:'dragon'});say(s,'项目负责人换成了天龙。');return
  }
  if(near(k,s.shuttle,3.1)){
   Object.assign(k,s.shuttle,{mode:'van'});say(s,'三台电脑上了车。司机师傅，开到议题二。');return
  }
  for(const m of s.members){
   const q=people.get(m.id);
   if(q&&q.style>=0&&near(k,q,3.2)){
    Object.assign(k,at(q),{mode:'hand',holder:m.id});
    say(s,'项目负责人换车了！');return
   }
  }
  k.mode='rolling';say(s,'锅还在滚，皮鞋先拐弯了。')
 }
 function pan(s,people,dt){
  const k=s.pot,t=s.time-k.since,owner=people.get(k.holder);
  if(s.driver&&(s.driver!==k.holder||owner?.style!==35))s.driver=null;
  if(k.mode!=='van'&&!s.driver){
   const v=s.shuttle;
   // Yield at both kerbs. The side lane never overlaps the red truck.
   if(s.time>3){
    v.z+=v.a?dt*3.6:-dt*3.6;
    if(v.z>=204)v.a=0;
    if(v.z<=178)v.a=Math.PI
   }
  }
  if(k.mode==='flying')flying(s,people);
  else if(k.mode==='dragon'){
   if(t>2.05&&!k.roar){k.roar=true;say(s,'会议纪要：未发现不同意见。')}
   if(t>6.7){Object.assign(k,offset(dragon,1.75,0),{mode:'floor',since:s.time});delete k.roar}
  }
  else if(k.mode==='fish'){
   const q=clamp(t/4.2);
   k.x=k.splash.x+(angler.x-k.splash.x)*q;k.z=k.splash.z+(angler.z-k.splash.z)*q;
   k.y=-.69*(1-q)+.18*abs(sin(4*t))+sin(q*Math.PI)*2.15;
   if(t>=4.2){
    Object.assign(k,{...offset(angler,1.3,0),mode:'floor',since:s.time});
    delete k.splash;s.mouseUntil=s.time+9;say(s,'锅在岸边，鼠标还浮着。')
   }
  }
  else if(k.mode==='rolling'){
   Object.assign(k,offset(k,0,dt*max(0,5-5*t)));k.lift=.18*abs(sin(t*10));
   if(t>=1){k.mode='floor';k.lift=0}
  }else if(k.mode==='hand'&&owner){
   Object.assign(k,at(owner),{onFoot:owner.style<0});
   const gate=owner.style>=0&&owner.y<-.26&&ramps.find(r=>abs(r.z-owner.z)<4.6&&owner.x>r.x-1&&owner.x<r.x+12);
   if(gate){
    Object.assign(k,offset(gate,2.42,-1.6),{holder:null,mode:'floor',since:s.time});
    s.driver=null;say(s,'限高帘把锅扫下来了，车先走！')
   }
  }else if(k.mode==='truck')Object.assign(k,at(s.truck));
  let caught=0;
  for(const n of s.crew){
   const retreat=s.time<1.3||k.mode==='meal'&&t>4||k.mode==='dragon'&&t>2;
   if(s.driver){Object.assign(n,offset(k,(n.i-1)*.55,-.59));n.walk=false;continue}
   const target=k.mode==='van'?offset(k,(n.i-1)*.52,-.55):offset(k,(n.i-1)*1.38,retreat?3.7:k.mode==='truck'?2.9:1.4);
   const d=follow(n,target,dt,retreat?3:t>15?8.8:4.5,.18);
   n.a=atan2(k.x-n.x,n.z-k.z);
   if(d<1.3)caught++;
  }
  if(k.mode==='hand'&&owner?.style<0&&caught>=2&&t>4.8){
   Object.assign(k,{mode:'meeting',holder:null,since:s.time});say(s,'被逮到了。盖上纪要结案，或者再捡起来跑。')
  }
  if(['floor','meal','meeting','van'].includes(k.mode)&&t>24&&!s.members.some(m=>near(m.prev,k,22))){
   s.pot={...steps,mode:'floor',holder:null,since:s.time}
  }
 }
 function ring(s,m,p){
  if(s.time-m.lastBell<.48)return false;
  m.lastBell=s.time;
  let n=count(s,p.id);
  if(!m.shift&&near(p,station,132)){
   const h=p.hour??9;
   m.shift=h>=15||h<5?'home':'work';
   s.catering??={bread:h>=5.5&&h<20,noodles:h>=6&&h<22}
  }
  if(n>=3&&near(p,s.truck,23)&&s.paper.mode==='truck'){
   stop(s,'合影');return true
  }
  const other=s.members.find(q=>q!==m&&count(s,q.id)>=3&&near(p,q.prev,14));
  if(other&&n<3){
   const pack=s.bikes.filter(q=>q.id===other.id);
   for(const q of pack.slice(-floor(pack.length/2)))q.id=p.id;
   say(s,'后半队跟朋友去了，两路人都晓得近道。');return true
  }
  if(near(p,station,132)&&n<8){
   const number=min(3,8-n,16-s.bikes.length);
   for(let i=0;i<number;i++)s.bikes.push({...offset(p,(i%2?1:-1)*1.6,-2-i*1.6),id:p.id});
   n+=number;say(s,'叮铃！后头 '+n+' 个人都以为你认得路。');return true
  }
  if(!n){say(s,'到天府三街站口摇铃，等队尾跟上。');return true}
  if(near(p,steps,55)){
   const last=s.bikes.find(q=>q.id===p.id);
   s.bikes=s.bikes.filter(q=>q.id!==p.id||q===last);
   say(s,'骑回公司嗦？我也忘拿充电器了。')
  }
  else if(near(p,snack,14)){m.queue=6;say(s,'导游，最后一个到，给你留个边边！')}
  else say(s,'叮铃！还跟着 '+n+' 个人。')
  return true
 }
 function convoy(s,m,p,dt){
  if(m.queue>0)m.queue-=dt;
  let before=p,i=0,tailGap=0;
  for(const b of s.bikes)if(b.id===m.id){
   const target=m.queue>0?offset(m.stall===1?noodles:snack,0,-1.8*i):before;
   tailGap=follow(b,target,dt,min(14,max(6,m.speed+2.3)),m.queue>0?.15:2.8);
   before=b;i++
  }
  if(i&&tailGap>28){s.bikes=s.bikes.filter(b=>b!==before);say(s,'队尾掉队了。慢一点，等一哈。')}
 }
 function collect(s,p){
  s.paper={...at(p),mode:'carried',holder:p.id,stamp:false,fold:false,grace:7};
  s.truck.speed=0;s.chase=[];
  if(s.pot.mode==='truck'||s.pot.holder===p.id){
   Object.assign(s.pot,offset(s.truck,2.6,1),{mode:'floor',holder:null,since:s.time});s.driver=null
  }
  say(s,'星期六到手！往交子大道双塔送，别让两半章合拢。')
 }
 function chase(s,people,dt){
  const f=s.paper,p=people.get(f.holder);
  if(!p||f.mode!=='carried')return;
  const m=member(s,p.id);
  if(p.transit)f.fold=true;
  if(!p.transit)Object.assign(f,at(p),{onFoot:p.style<0});
  if(abs(p.roll)>1.14&&!f.fold){drop(s,p,'翻车脱钩！先扶车，或者步行拾回星期六。');return}
  if(p.transit||f.fold||f.stamp||p.style<0||near(p,tower,38)){
   s.chase=[];return
  }
  f.grace=max(0,f.grace-dt);
  if(!s.chase.length){
   s.chase=[-1,1].map(sign=>({...offset(p,sign*3,-34),sign}));
   f.closing=0
  }
  for(const q of s.chase){
   const target=offset(p,q.sign*(f.grace>0?3:1.83),f.grace>0?-8:-.45);
   follow(q,target,dt,clamp(m.speed+4.8,9,19))
  }
  const inReach=s.chase.every(q=>gap(q,p)<3.6);
  if(inReach)f.closing+=dt;
  else if(f.closing>.1&&s.chase.every(q=>gap(q,p)>5)){
   f.grace=6;f.closing=0;s.chase=[];
   say(s,'这一拐漂亮，两只章盖到对方车上了！')
  }else f.closing=max(0,f.closing-dt*.22);
  if(f.closing>=1.4){
   f.stamp=true;s.chase=[];
   say(s,'挨了个「班」！三街锅盔摊或双塔灯箱能刮掉。')
  }
 }
 function options(s,i){
  return !i?['全员','老板','新人']:s.paper.mode==='installed'?['团建','值班','聚餐','放假']:['团建','值班','聚餐']
 }
 function word(s,i,time=s.time){
  const row=options(s,i);
  return s.locks[i]||row[floor(time/1.8)%row.length]
 }
 function inside(p,q){
  // Project both axles and both sides, not just the vehicle centre.
  if(!car(p))return false;
  const size=padDims[p.style],w=size[0]*.5,h=size[1]*.5;
  const x=abs(cos(p.a))*w+abs(sin(p.a))*h,z=abs(sin(p.a))*w+abs(cos(p.a))*h;
  return abs(p.y)<1.4&&abs(p.x-q.x)+x<=4.6&&abs(p.z-q.z)+z<=6.2
 }
 function drawPrize(s,m,p,dt){
  const i=p.style<0?-1:frames.findIndex(q=>inside(p,q)),old=m.seat;
  if(i!==old){
   m.steady=0;
   if(old>=0&&s.locks[old]&&car(p)){
    const q=frames[old],u=p.x-m.prev.x,v=p.z-m.prev.z;
    if(hypot(u,v)<6&&u*sin(p.a)-v*cos(p.a)<-.003&&abs(p.y)<1.5){
     s.locks[old]='';s.result='';s.chauffeur=null;
     for(const n of s.members)if(n.seat===old){n.steady=0;n.reenter=old}
     say(s,old?'倒出橙框，右边单独重抽。':'倒出蓝框，左边单独重抽。')
    }
   }
   m.seat=i;delete m.reenter
  }
  if(i<0||s.locks[i]||m.reenter===i)return;
  m.steady=m.speed<.27?m.steady+dt:0;
  if(m.steady<.5)return;
  s.locks[i]=word(s,i);
  say(s,(i?'右':'左')+'塔锁定「'+s.locks[i]+'」。正向开出保留，倒车退出重抽。');
  if(!s.locks[0]||!s.locks[1])return;
  s.result=s.locks.join('');s.resultAt=s.time;
  say(s,s.result==='全员放假'?'何师傅说，全员……包不包括我喃？来接我下班嘛！':
   s.result==='老板值班'?'老板，空调今晚要关哦。':s.result+'！站两排，摄影师从右往左数。')
 }
 function tick(s,dt,people){
  if(!(dt>0))return;
  s.time+=dt;
  if(s.members.length)roll(s,dt);
  for(const m of s.members){
   const p=people.get(m.id);if(!p)continue;
   const distance=gap(p,m.prev);m.driving=car(p);
   if(distance>.005){m.speed=min(110,distance/max(.01,s.time-m.movedAt));m.movedAt=s.time}
   else if(s.time-(m.movedAt||0)>.24)m.speed=0;
   if(p.style===35&&matches(p,s.truck)&&abs(m.speed-s.truck.speed)<5.8)m.align=min(1.5,m.align+dt);
   else m.align=max(0,m.align-2.6*dt);
   convoy(s,m,p,dt);
   drawPrize(s,m,p,dt);
   if(s.chauffeur===p.id&&car(p)){
    m.trip=(m.trip||0)+min(distance,dt*30);
    if(m.trip>58&&!m.home){m.home=true;say(s,'何师傅把钥匙放下了。今天不打表，明天不打卡。')}
   }
   m.prev=at(p)
  }
  pan(s,people,dt);chase(s,people,dt)
 }
 function localParty(s,p){
  return near(p,steps,19)||near(p,station,30)||near(p,tower,48)||near(p,s.truck,24)||
   near(p,s.pot,11)||s.paper.mode==='loose'&&near(p,s.paper,16)||
   s.members.some(m=>near(p,m.prev,23))
 }
 function choices(s,p){
  const m=member(s,p.id),list=[],push=(a,label)=>list.push({a,label});
  if(p.transit||p.passenger)return list;
  const k=s.pot,t=s.truck,paper=s.paper,foot=p.style<0;
  const mine=paper.holder===p.id&&paper.mode==='carried',panMine=k.holder===p.id;
  if(!m){
   if(!localParty(s,p))return list;
   if(near(p,k,6)&&k.mode==='floor')push('pick','捡锅');
   else if(foot&&near(p,station,36))push('bike','借单车领骑');
   else push('join',near(p,tower,65)?'参加双塔开奖':'加入抢星期六');
   return list
  }
  if(paper.mode==='loose'&&near(p,paper,7))push('pickup','拾回星期六');
  if(paper.mode==='truck'&&t.reason&&near(p,tail(t),7))push('take',t.i===last?'取卸下的日历':'揭下星期六');
  if(mine){
   if(paper.stamp&&[snack,lunch,box].some(q=>near(p,q,17)))push('scrape','刮掉「班」');
   if(!paper.stamp&&near(p,box,15))push('install','日历放进灯箱');
  }
  if(s.result==='全员放假'&&!s.chauffeur&&near(p,tower,33)&&car(p))push('he','接何师傅下班');
  if(panMine)push('throw','短按放下 · 按住甩锅');
  if(!mine&&!k.holder&&near(p,k,5.5)&&!['flying','rolling','fish','truck','van','dragon'].includes(k.mode)){
   if(k.mode==='meeting')push('minutes','盖上纪要结案');
   push('pick','捡锅')
  }
  if(p.style===15&&!mine){
   const n=count(s,p.id),food=near(p,snack,9)||near(p,noodles,9);
   push('bell',n>=3&&near(p,t,23)?'按铃拦车合影':'按铃领骑');
   if(n&&food)push('stall','带队排摊');
   else if(n&&near(p,station,17))push('return','等队尾还车');
   if(n&&list.length<3)push('dismiss','解散车队')
  }
  if(!t.reason&&paper.mode==='truck'&&p.style===35&&near(p,t,12))push('claw',m.align>=1?'松爪夹取':'并排稳住一秒');
  if(foot&&near(p,station,36)&&!mine)push('bike','借单车领骑');
  const service=near(p,steps,37)||near(p,van,25)||near(p,tower,57)||near(p,t,48)||stops.some(q=>near(p,q,55));
  if(foot&&(service||mine)&&abs(p.y)<1.2)push('van',near(p,tower,55)?'借开奖车':'借抓手车');
  if(mine){
   if(list.length<2)push('fold',paper.fold?'展开星期六':'折好日历');
   push('put','放下日历')
  }
  if(m.monday&&near(p,lunch,6))push('monday','星期一垫桌脚');
  return list
 }
 function action(s,p,a,duration=0){
  if(!choices(s,p).some(q=>q.a===a))return false;
  if(!join(s,p))return false;
  const m=member(s,p.id),k=s.pot,f=s.paper;
  if(a==='pick'){
   Object.assign(k,at(p),{holder:p.id,mode:'hand',since:s.time});
   say(s,'已认领。拿稳了，三个同事追的是锅！')
  }else if(a==='throw')toss(s,p,clamp(duration,0,2));
  else if(a==='minutes'){s.pot={...steps,mode:'floor',holder:null,since:s.time};say(s,'会后请负责人整理。盖上了，结案！')}
  else if(a==='monday'){m.monday=false;say(s,'桌子稳了。这个星期一总算派上用场。')}
  else if(a==='van'||a==='bike'){
   if(a==='van'&&k.mode==='van'&&near(p,s.shuttle,14)){
    s.driver=p.id;Object.assign(k,{holder:p.id,mode:'hand',since:s.time})
   }
   say(s,a==='van'?'活动车不打表。换车前先下车，离开就归还。':'按铃招人，等队尾。三个人就能拦车合影。')
  }else if(a==='bell')return ring(s,m,p);
  else if(a==='dismiss'){
   s.bikes=s.bikes.filter(b=>b.id!==p.id);say(s,'前头分流，各走各的近道。')
  }else if(a==='stall'){
   m.stall=near(p,noodles,9)?1:0;m.queue=11;
   const food=m.stall?s.catering?.noodles?'肥肠粉':'夜宵摊':s.catering?.bread?'军屯锅盔':'夜宵摊';
   say(s,food+'排起了！导游，给你留个边边。')
  }else if(a==='return'){
   if(s.bikes.some(b=>b.id===p.id&&gap(b,station)>29)){say(s,'等最后一辆进站哈。');return true}
   s.bikes=s.bikes.filter(b=>b.id!==p.id);say(s,'最后一个到了！这条路叫「我经常这样走」。')
  }else if(a==='claw'){
   if(m.align<1||!matches(p,s.truck)){m.monday=true;say(s,'夹到星期一了！再稳住一秒，等爪影变绿。')}
   else collect(s,p)
  }else if(a==='take'||a==='pickup'){
   const stamp=a==='pickup'&&f.stamp;
   collect(s,p);s.paper.stamp=stamp
  }else if(a==='fold'){
   f.fold=!f.fold;s.chase=[];say(s,f.fold?'收进公文包，步行和地铁都带得走。':'日历已展开，留神后面的印章。')
  }else if(a==='put')drop(s,p,'星期六落地了，队友可以接力。');
  else if(a==='scrape'){f.stamp=false;f.grace=9;say(s,'两铲子刮干净了。今天加班，卖完收摊。')}
  else if(a==='install'){
   f.mode='installed';f.holder=null;s.chase=[];s.locks[1]='';s.result='';
   say(s,'右塔多了「放假」！车停稳半秒锁字，倒出重抽。')
  }else if(a==='he'){s.chauffeur=p.id;m.trip=0;m.home=false;say(s,'这趟你开。慢慢走，何师傅也要放假。')}
  return true
 }
 return {initial,join,leave,tick,action,choices,word,options,meetup,localParty,member,count,inside,aim,offset,gap,near,at,
   steps,lunch,van,station,snack,tower,frames,box,sights,route,stops,last,angler,landing,car,ramps,dragon,noodles}
}
function campusField(){
 const {abs,min,max,hypot,sin,cos,atan2}=Math;
 const site={x:-536,y:0,z:-997,a:Math.PI/2,id:'campus-a',title:'软件园 A 区 · 真人 CS',
   name:'软件园 A 区 · 真人 CS',hint:'西门报名点 · 八人场 · 报名 ¥100'};
 const cx=-451,cz=-1044,w=76,d=142,fee=100,seats=8,prizes=[1000,500,300];
 const blocks=[],starts=[],items=[];
 const solid=(type,x,z,width,depth,h)=>blocks.push({type,x,z,w:width*.5,d:depth*.5,h});
 // Three surveyed west courtyards open to the central walk. East blocks
 // face the courtyards across the tree line. Fences end at the outer roads.
 for(const [i,z] of [-99,0,99].entries()){
  const x=i?-61:-64;
  solid('west',x,z,16,65,19);
  for(const side of [-1,1])solid('wing',x+26,z+side*24.5,36,16,19);
  solid('east',38,z-6,56,46,26);
  solid('bed',-27,z+9,13,2.6,1);
  solid('booth',-8,z+20,4,5,2.65);
  solid('planter',4,z-19,3.6,8,2);
  solid('crate',-8,z-28,3,3,1.85);
  solid('crate',69,z,3.1,3.1,1.85);
 }
 for(const z of [-49.5,49.5]){
  solid('kiosk',-43,z-4,8,4,3.3);solid('crate',-15,z+5,4,4,2.1);
  solid('crate',19,z-7,4,4,1.8);solid('kiosk',48,z+4,7,5,3.3);
  solid('booth',-67,z+5,3,4,2.4);solid('planter',34,z-3,4,6,2);
 }
 solid('booth',-36,-135,4,3,2.5);
 solid('planter',29,-134,7,3,2);
 solid('booth',37,130,4,4,2.5);
 solid('crate',-20,135,4,4,2);
 // weapon, colour, magazine, reserve, fire interval, damage, useful range,
 // reload time, rays and spread. The supply bag never reads an arena kit.
 const guns=[
  {name:'拳套',en:'Gloves',ink:'#f8cb76',size:0,reserve:0,wait:.42,power:19,range:2.8,reload:0,n:1,spread:0},
  {name:'巡场冲锋枪',en:'SMG',ink:'#82e6c6',size:26,reserve:104,wait:.117,power:15,range:59,reload:1.35,n:1,spread:.012},
  {name:'哨兵步枪',en:'Carbine',ink:'#8ec6ff',size:18,reserve:72,wait:.183,power:23,range:88,reload:1.52,n:1,spread:.006},
  {name:'破门霰弹枪',en:'Shotgun',ink:'#e3b2fd',size:6,reserve:30,wait:.75,power:15,range:27,reload:1.85,n:6,spread:.092},
  {name:'长弓点射枪',en:'Marksman',ink:'#ffc88b',size:10,reserve:40,wait:.49,power:48,range:144,reload:1.72,n:1,spread:.002},
  {name:'护甲',en:'Vest',ink:'#98dbff'},
  {name:'急救包',en:'Medkit',ink:'#94edb4'},
  {name:'补给弹药',en:'Ammo',ink:'#ebc689'}
 ];
 const supply=(x,z,k)=>items.push({x,z,k,id:items.length});
 for(const [i,[x,z]] of [[-40,-99],[0,-117],[67,-49],[-39,-1],[-68,47],[3,65],[62,126],[-40,100]].entries()){
  const a=atan2(-x,z);
  starts.push({x,z,a});
  supply(x+sin(a)*1.72,z-cos(a)*1.72,1+i%2)
 }
 for(const z of [-99,0,99]){
  supply(-22,z-6,5);supply(-5,z-17,6);supply(4,z+8,7);
  supply(-47,z+5,3);supply(70,z+9,6)
 }
 for(const z of [-49,49]){
  supply(-58,z,7);supply(-36,z+5,4);supply(-18,z-5,5);
  supply(0,z,6);supply(18,z+4,3);supply(40,z,7);supply(57,z-7,5)
 }
 supply(-1,-135,4);supply(0,133,4);supply(53,133,6);
 const uid=(p)=>Number.isInteger(p?.idx)&&p.idx>=0&&p.idx<seats;
 const gap=(a,b)=>hypot(a.x-b.x,a.z-b.z);
 const clamp=(v,l,h)=>min(h,max(l,v));
 function free(x,z,r=.46){
  return abs(x)<=w-r&&abs(z)<=d-r&&!blocks.some(b=>abs(x-b.x)<b.w+r&&abs(z-b.z)<b.d+r)
 }
 function move(p,u,v,dt,fast=false){
  const scale=(fast?9:6)*dt/max(1,hypot(u,v));
  const x=clamp(p.x+u*scale,-w+.5,w-.5);
  if(free(x,p.z))p.x=x;
  const z=clamp(p.z+v*scale,-d+.5,d-.5);
  if(free(p.x,z))p.z=z
 }
 // Slab intersection. Return the distance to the nearest wall. Use the
 // same barriers for the view, the shot trace and AI navigation.
 function barrier(p,u,v,reach,r=0,y=1.38){
  const ax=1/(abs(u)<1e-7?1e-7:u),az=1/(abs(v)<1e-7?1e-7:v);
  let nearest=reach;
  for(const b of blocks){
   if(b.h<y)continue;
   const x=(b.x-p.x)*ax,z=(b.z-p.z)*az,dx=(b.w+r)*abs(ax),dz=(b.d+r)*abs(az);
   const lo=max(x-dx,z-dz,0),hi=min(x+dx,z+dz);
   if(lo<nearest&&lo<hi)nearest=lo
  }
  return nearest
 }
 function clear(a,b,r=.57){
  const t=gap(a,b);
  return t<.01||barrier(a,(b.x-a.x)/t,(b.z-a.z)/t,t,r,.1)>=t-.004
 }
 function circle(elapsed,side){
  // Alternate the final crossroads. Keep all centres on an open path.
  const t=clamp(elapsed,0,151),rows=[[0,164,0],[9,164,0],[33,116,14],[61,77,28],
   [91,45,40],[116,24,48],[135,9,49],[151,0,49]];
  for(let i=1;i<rows.length;i++)if(t<=rows[i][0]){
   const [a,r,z]=rows[i-1],[b,next,goal]=rows[i],q=(t-a)/(b-a);
   return {x:0,z:(z+(goal-z)*q)*side,r:r+(next-r)*q,damage:t<61?4:t<116?8:t<145?14:28,remaining:151-t}
  }
 }
 function inside(p,extra=0){
  return p.y> -2.3&&p.y<31&&abs(p.x-cx)<=w+extra&&abs(p.z-cz)<=d+extra
 }
 function edge(p){
  const x=p.x-cx,z=p.z-cz,end=w-abs(x)<d-abs(z);
  // Keep clear of the west road median. The four outer strips at 4 m
  // are clear of the A-campus hedges for a vehicle-sized footprint.
  return end?{x:cx+(x<0?-1:1)*(w+4),z:p.z,y:.1,a:p.a}:
   {x:p.x,z:cz+(z<0?-1:1)*(d+4),y:.1,a:p.a}
 }
 return {site,cx,cz,w,d,fee,seats,prizes,blocks,starts,items,guns,uid,gap,clamp,free,move,barrier,clear,circle,inside,edge}
}
function campusRays(field,frame,job){
 const {sin,cos,abs,min,round}=Math;
 const [, ,idx,k,live,slope]=job,g=field.guns[k];
 if(!g?.n||!frame?.[idx]||job.length<6+g.n)return -1;
 let board=frame;
 if(job.length>6+g.n){
  board=frame.slice();
  for(let i=6+g.n;i<job.length;i++){
   const v=job[i],j=v&7,p=frame[j];
   if(!p)return -1;
   board[j]=[(round(p[0]*100)+(v>>>16)-4096)/100,(round(p[1]*100)+((v>>>3)&8191)-4096)/100]
  }
 }
 const origin={x:board[idx][0],z:board[idx][1]};
 let votes=0;
 for(let i=0;i<g.n;i++){
  const a=job[6+i]*1e-7,u=sin(a),v=-cos(a);
  let reach=field.barrier(origin,u,v,g.range),hit=0;
  for(let j=0;j<field.seats;j++){
   if(j===idx||!(live&(1<<j)))continue;
   const x=board[j][0]-origin.x,z=board[j][1]-origin.z,d=x*u+z*v;
   if(d<=0||d>=reach||abs(x*v-z*u)>(k?.52:1.1)+min(.45,d*.009))continue;
   const y=1.4+d*slope*1e-6;
   if(k&&(y<-.05||y>2.12))continue;
   reach=d;hit=j+1
  }
  votes|=hit<<(i*4)
 }
 return votes
}
function racePace(){
// One immutable path per venue. Distances are in metres and time in seconds.
// A pilot follows the same sampled centreline used by the game's race gates,
// including the overpass and the two different directions of the mountain road.
const {abs,min,max,cos,sin,atan2,sqrt,ceil,floor}=Math;
const clamp=(x,a,b)=>max(a,min(b,x));
const angle=(a,b)=>atan2(sin(b-a),cos(b-a));
// Share the driving class only. Each physical course keeps its own path,
// checkpoint count, timing record and match identity.
const kartTrack=q=>q.id==='kart'||q.id==='legou';
const tracks=new WeakMap();
function track(q){
 if(tracks.has(q))return tracks.get(q);
 const n=q.line.length-1,step=q.length/n;
 const index=i=>q.route?clamp(i,0,n):(i%n+n)%n;
 const sample=i=>q.line[index(i)];
 const bend=new Float32Array(n+1),grade=new Float32Array(n+1);
 // Smooth a short wheelbase, but never average the different decks at a crossing.
 for(let i=0;i<=n;i++){
   const l=sample(i-1),r=sample(i+1);
   bend[i]=angle(l[3],r[3])/(2*step);
   grade[i]=Math.atan((r[1]-l[1])/(2*step))
 }
 function point(s,d=0){
   const u=q.route?clamp(s/step,0,n):(s/step%n+n)%n;
   const k=min(floor(u),n-1),t=u-k,p=q.line[k],v=q.line[k+1];
   const a=p[3]+angle(p[3],v[3])*t;
   return {x:p[0]+(v[0]-p[0])*t+cos(a)*d,y:p[1]+(v[1]-p[1])*t,
     z:p[2]+(v[2]-p[2])*t+sin(a)*d,a,pitch:grade[k]+(grade[k+1]-grade[k])*t,
     curvature:bend[k]+(bend[k+1]-bend[k])*t}
 }
 const path={step,point,turn:s=>abs(bend[index(Math.round(s/step))])};
 tracks.set(q,path);return path
}
// Top speed, available lateral acceleration, forward acceleration, braking.
// The upper end is deliberately reachable with a club car. The kart grid
// stays on a tight line even when the player entered with a road vehicle.
const limits={
 kart:[20,9.1,5.1,8.3],gp:[58,11.4,7.4,10],global:[39,10.7,6.6,9.7],
 park:[30,9.8,6.3,8.9],twins:[32,9.8,6.3,8.9],
 ringse:[39,9.8,6.3,8.9],ringsw:[39,9.8,6.3,8.9],
 up:[31,9.6,5.8,8.6],down:[33,9.6,6.4,8.4]
};
function speedPlan(q,laps,from,skill,phase,performance){
 const path=track(q),[top,g,drive,brake]=q.water?[22.4,13.5,15,16]:limits[kartTrack(q)?'kart':q.id];
 const length=q.length*laps-from,n=ceil(length/path.step),ds=length/n;
 const v=new Float32Array(n+1),at=new Float64Array(n+1);
 // Backward pass to guarantee braking distance, then accelerate from
 // a standing start. Each driver has a different strength across sectors.
 for(let i=n;i>0;i--){
   const s=from+ds*i;
   const pace=skill*performance*(1+.047*sin(s/37+phase)+.026*sin(s/87+phase*3));
   const corner=sqrt(g/max(.0001,path.turn(s)));
   v[i]=min(pace*min(top,corner),i===n?Infinity:sqrt(v[i+1]**2+2*brake*ds))
 }
 for(let i=1;i<=n;i++){
   const accel=drive*skill*performance*(1-.51*(v[i-1]/top)**2);
   v[i]=min(v[i],sqrt(v[i-1]**2+2*accel*ds));
   at[i]=at[i-1]+2*ds/(v[i-1]+v[i])
 }
 return {ds,n,v,at,duration:at[n]}
}
function raceLimits(q){
 // One shared deadline per race, regardless of individual car choice.
 // Roughly twice a clean reference run leaves room to recover after a spin.
 return Array.from({length:q.route?1:3},(_,i)=>{
   const seconds=speedPlan(q,i+1,q.grid.at(-1)[4],.94,0,1).duration;
   return max(75,ceil((seconds*2+14)/5)*5)*1000
 })
}
const names=['银杏','九眼桥','小满','糖油果子','锦鲤','白鹭','椒盐','夜航'];
const colors=[0xe95445,0x16c7ac,0xffc342,0x5195f2,0xb493ec,0x8dcd5a,0xef8624,0xf2f4f6];
const models={kart:[23,32,33],gp:[22,5,6,29,2],road:[2,5,6,28,20,21]};
function rivals(q,room){
 const seed=Number.parseInt(room.id.slice(0,4),16)||0;
 const order=q.water?[0]:kartTrack(q)?models.kart:q.id==='gp'?models.gp:models.road;
 return q.grid.slice(room.members.length).map((grid,i)=>{
   const k=(i+seed)%names.length;
   return {ai:true,id:'ai-'+(i+1),name:names[k],color:colors[k],style:order[k%order.length]}
 })
}
function pilot(q,room,i){
 const grid=q.grid[i],start=grid[4],end=q.length*room.laps,path=track(q);
 const seed=Number.parseInt(room.id.slice(-4),16)||0;
 const phase=(i*2.37+seed)%6.28;
 // Four staggered lines let the second pair overtake the first pair.
 // A later car using the same line is slower to avoid clipping its leader.
 const group=Math.floor((i-1)/4)*4;
 const order=group+(i-1-group+seed)%min(4,q.grid.length-1-group);
 const skill=1-.21*order/(q.grid.length-2);
 const delay=.135+(seed+i*73)%183/1000;
 const picked=room.members[0].style;
 const pace=[1,3,4,24,25,26,30,31].includes(picked)?.87:picked===33?.91:1;
 const {ds,n,v,at,duration}=speedPlan(q,room.laps,start,skill,phase,pace);
 const finish=Math.ceil(1000*(delay+duration));
 const side=(i%2?1:-1)*(q.water?-1:1),d=side*(q.water?(i<3?5:2.75):q.route?1.65:min(2.5,q.w*(q.id==='global'?.42:.39)));
 const kart=kartTrack(q),outer=(i-1)%4>=2;
 const lane=side*(q.water?(outer?1.35:3.83):kart?(outer?2.34:.82):(outer?3.86:1.29));
 const startPos=path.point(start,d);
 let segment=0,bump;
 function contact(hit){
   if(hit&&(!bump||hit.n>bump.n))bump=hit
 }
 // Seek by race clock, never by the number of delivered packets. Delayed
 // ticks, rejoining the room or repeated messages cannot slow down a rival.
 function sample(ms){
   // A contact costs time progressively and drifts the car off its line.
   // One cumulative record also reconstructs the current pace after rejoin.
   const since=bump?max(0,ms-bump.at):0,u=bump?clamp(since/(bump.loss*3),0,1):1;
   const debit=bump?bump.total-bump.loss*(1-u)**2:0;
   const t=clamp((ms-debit)*.001-delay,0,duration);
   while(segment<n-1&&at[segment+1]<=t)segment++;
   while(segment>0&&at[segment]>t)segment--;
   const k=segment,age=t-at[k],accel=(v[k+1]-v[k])/(at[k+1]-at[k]);
   const s=min(end,start+k*ds+age*(v[k]+.5*accel*age));
   const speed=ms-debit>=finish?0:(v[k]+age*accel)*(1-2*(1-u)/3);
   // Stay in the assigned column at launch. Progressively blend to the
   // driver's usual side of the racing line without clipping the kerbs.
   const a=clamp((s-start)/(kart?12:21),0,1),f=a*a*(3-2*a);
   const lateral=lane+(q.water?.075:kart?.11:.23)*sin(s/(kart?10:25)+phase);
   const offset=bump&&since<860?sin(since*Math.PI/860)*bump.side*(kart?.31:.59):0;
   const p=path.point(s,d+(lateral-d)*f+offset);
   // The last timing line is the last chart sample. Carry the bow across
   // its plane, including when the room samples a pilot exactly at rest.
   if(q.water&&ms-debit>=finish){p.x+=.18*sin(p.a);p.z-=.18*cos(p.a)}
   const roll=clamp(p.curvature*speed*speed*.005,-.065,.065);
   return {s,x:p.x+(grid[0]-startPos.x)*(1-f),y:p.y+(grid[1]-startPos.y)*(1-f),
     z:p.z+(grid[2]-startPos.z)*(1-f),a:p.a+angle(p.a,grid[3])*(1-f),
     pitch:p.pitch,roll,speed,brake:t>0&&accel<-.8}
 }
 return {get finish(){return finish+(bump?.total||0)},contact,sample}
}
function cross(v,m,[x,y,z,a],q){
 const si=sin(a),co=cos(a);
 const before=(v.x-x)*si-(v.z-z)*co,after=(m.x-x)*si-(m.z-z)*co;
 if(before<=0&&after>0){
   const f=-before/(after-before);
   const side=(v.x+(m.x-v.x)*f-x)*co+(v.z+(m.z-v.z)*f-z)*si;
   if(abs(side)<q.w+(q.route?.35:1.15)&&abs(v.y+(m.y-v.y)*f-y)<2.65)return true
 }
 return false
}
function station(q,i){return q.stations[i%q.stations.length][4]+floor(i/q.stations.length)*q.length}
function progress(q,grid,v,next,laps){
 if(next>=q.stations.length*laps)return q.length*laps;
 const [x,y,z]=q.stations[next%q.stations.length],s=station(q,next);
 return clamp(s-Math.hypot(v.x-x,v.y-y,v.z-z),next?station(q,next-1):grid[4],s-.001)
}
function speedLimit(q,style,mods){
 if(q.water)return 30;
 const extra=style===6?([0,3,6,10][mods?.engine]||0):0;
 return kartTrack(q)?48:style===22?132:115+extra
}
function prize(prizes,rank){return prizes[rank-1]||0}
return {pilot,raceLimits,rivals,cross,station,progress,speedLimit,prize,kartTrack}
}
function bumperRules(){
 const {abs,max,min,cos,sin,hypot,atan2,ceil}=Math;
 const X=-1880,Z=-12824,gate=Z+13.55,fee=5,seconds=60,width=15.6,depth=10.6,r=.99;
 const clamp=(x,a=-1,b=1)=>max(a,min(b,x));
 function create(){
   return {clock:0,cars:Array.from({length:8},(_,i)=>({
     i,x:(i%4-1.5)*6.55,z:i<4?6:-6,a:i<4?0:Math.PI,
     vx:0,vz:0,w:0,id:null,name:'',time:0,points:0,gas:0,steer:0,blink:0,hit:0,think:0,target:0
   })),pairs:{}}
 }
 function seat(c,id,name){
   Object.assign(c,{id,name,time:id?seconds:0,points:0,steer:0,gas:0,think:0,vx:0,vz:0,w:0,hit:0,blink:0})
 }
 function input(c,x,y){
   if(!Number.isFinite(x)||!Number.isFinite(y))return false;
   c.steer=clamp(x);c.gas=clamp(y);return true
 }
 function bot(s,c){
   const t=s.clock;
   if(t>=c.think){
     c.think=t+.57+.47*abs(sin(c.i+2*t));
     let best=Infinity;
     for(const b of s.cars){
       if(c===b)continue;
       const x=b.x-c.x,z=b.z-c.z,d=hypot(x,z);
       const cost=d*(b.id?.9:1)+3.1*sin(b.i*6.17+c.i+t)+
         (d<2.8?7:0)-.6*(x*sin(c.a)-z*cos(c.a));
       if(cost<best){best=cost;c.target=b.i}
     }
   }
   const q=s.cars[c.target],ph=c.i*1.47+t*.62;
   const roam=(t+c.i*2)%9<2.6;
   const x=(roam?11*sin(ph):q.x+q.vx*.3)-c.x,z=(roam?6*cos(ph):q.z+q.vz*.3)-c.z;
   const a=atan2(x,-z)-c.a,d=atan2(sin(a),cos(a));
   c.steer=clamp(d*1.53);
   c.gas=abs(d)>2.34?-.38:clamp((1.1-abs(d)*.4)*(.82+.13*sin(ph)),.14,.92)
 }
 function lamp(c,h){
   if(h>1.6&&c.blink<.08){c.blink=.26;c.hit++}
 }
 function move(s,c,h){
   if(!c.id)bot(s,c);
   else c.time=max(0,c.time-h);
   c.blink=max(0,c.blink-h);
   const turn=c.steer*2.91;
   c.w+=(turn-c.w)*min(1,8*h);c.a+=c.w*h;
   const u=sin(c.a),v=cos(c.a),speed=u*c.vx-v*c.vz,side=v*c.vx+u*c.vz;
   const thrust=clamp((c.gas*(c.gas<0?5:8.6)-speed)*2.05,-12,12);
   const grip=side*min(1,h*(c.blink>.02?1.48:5.47));
   c.vx+=u*thrust*h-v*grip;c.vz-=v*thrust*h+u*grip;
   c.x+=c.vx*h;c.z+=c.vz*h
 }
 function wall(c){
   const x=width-r,z=depth-r;
   if(abs(c.x)>x){
     if(c.x*c.vx>0){lamp(c,abs(c.vx));c.vx*=-.79;c.w=clamp(c.w+c.vz*.13,-3,3)}
     c.x=clamp(c.x,-x,x)
   }
   if(abs(c.z)>z){
     if(c.z*c.vz>0){lamp(c,abs(c.vz));c.vz*=-.79;c.w=clamp(c.w-c.vx*.13,-3,3)}
     c.z=clamp(c.z,-z,z)
   }
 }
 function contact(s,a,b){
   const dx=b.x-a.x,dz=b.z-a.z;
   if(abs(dx)>=r*2||abs(dz)>=r*2)return;
   const d=hypot(dx,dz);if(d>=r*2)return;
   const u=d?dx/d:1,v=d?dz/d:0,k=(2*r-d)*.5;
   a.x-=k*u;a.z-=k*v;b.x+=k*u;b.z+=k*v;
   const av=a.vx*u+a.vz*v,bv=-(b.vx*u+b.vz*v),hit=av+bv;
   if(hit<=0)return;
   const kick=hit*.94;
   a.vx-=kick*u;a.vz-=kick*v;b.vx+=kick*u;b.vz+=kick*v;
   const twist=clamp(((a.vz-b.vz)*u-(a.vx-b.vx)*v)*.144);
   a.w+=twist;b.w-=twist;lamp(a,hit);lamp(b,hit);
   const key=a.i*8+b.i;
   if(hit<2.6||s.pairs[key]>s.clock)return;
   s.pairs[key]=s.clock+.68;
   if(av>1.72&&a.gas*av>0)a.points+=av>5?2:1;
   if(bv>1.72&&b.gas*bv>0)b.points+=bv>5?2:1
 }
 function step(s,dt){
   if(!(dt>0&&Number.isFinite(dt)))return;
   const n=ceil(dt*90),h=dt/n;
   for(let i=0;i<n;i++){
     s.clock+=h;
     for(const a of s.cars)move(s,a,h);
     for(let k=0;k<2;k++){
       for(let j=0;j<8;j++)for(let l=j+1;l<8;l++)contact(s,s.cars[j],s.cars[l]);
       for(const a of s.cars)wall(a)
     }
   }
 }
 const reward=c=>c.time>.000001?0:min(4,Math.floor(c.points/4));
 const at=p=>abs(p.y)<1.25&&hypot(p.x-X,p.z-gate)<=3.5;
 return {X,Z,gate,width,depth,r,fee,seconds,create,seat,input,step,reward,at}
}
function regattaTracks(){
 const river=[
   [0,-158.3,362.3,109.3],[42.7,-118.2,347.8,107.6],[83.4,-77.9,342.2,107.1],[123.2,-38.2,341.6,106.7],[164.9,3.2,346.6,107.2],
   [209.5,46.6,356.8,109.1],[254.1,89.8,368.2,112.2],[297.7,131.8,379.5,117.1],[339.6,171.6,392.5,119.2],[379.4,210.4,392.0,118.6],
   [422.4,247.3,370.0,115.7],[465.3,284.5,348.8,113.7],[505.6,321.8,333.5,113.8],[547.2,360.5,318.6,114.2],[589.8,400.5,303.7,114.7],
   [631.4,437.3,284.4,115.2],[672.8,470.6,259.9,115.5],[713.9,499.9,231.1,116.8],[756,525.6,197.8,119.4],[798.3,545.4,160.5,119.6],
   [842.4,557.8,118.3,116.9],[885.6,558.0,75.3,113.2],[927.9,545.6,35.0,109.6],[971.5,520.0,-0.0,108.2],[1014.7,484.5,-24.3,107.9],
   [1060,443.3,-43.1,108.0],[1102.7,403.7,-59.0,108.3],[1145,364,-73.6,108],[1187.1,325.0,-89.4,104.6],[1230,285.1,-105.2,101.9],
   [1271.9,245.7,-119.5,102.2],[1312.9,207.2,-133.6,103],[1359.6,163.6,-150.5,103.2],[1401.9,125.8,-169.1,102.6],[1440.8,96.3,-194.4,100.9],
   [1481,73.3,-227.2,100.2],[1523.6,57.9,-266.8,97.5],[1564.3,45.5,-305.6,96.6],[1601.1,35.2,-340.9,98.9],[1647.2,24,-385.6,98],
   [1688,14.9,-425.4,98.3],[1733.5,5.2,-469.9,98.9],[1776.6,-3.2,-512.1,99.0],[1817.4,-10.3,-552.3,98.8],[1859.8,-18.6,-593.9,99.6],
   [1902.9,-27.6,-636.0,101.2],[1945,-36.3,-677.2,103.7],[1983.7,-47.2,-714.2,107.8],[2023.5,-68.8,-747.6,114.4],[2065.7,-91.0,-783.5,115.6],
   [2108,-108.8,-821.8,117.3],[2148.9,-119.9,-861.1,120.8],[2189,-122.5,-901.0,119.4],[2230.4,-117.3,-942.1,116.6],[2273.8,-106.4,-984,114],
   [2316.4,-89.0,-1022.9,111.9],[2358.5,-65.7,-1057.9,110.6],[2400.1,-37.7,-1088.6,110.0],[2443.4,-4.5,-1116.5,110.4],[2487.6,32.8,-1140,111],
   [2533.2,74.9,-1157.3,110.4],[2572.5,113.2,-1162.9,110.1],[2611.8,150.8,-1156.4,111.3],[2652.2,191.0,-1160.7,112.2],[2701.3,239.9,-1166.0,112.9],
   [2743,281.4,-1169.2,113.1],[2787.7,326.0,-1172.2,113.1],[2833,371.2,-1175.1,113.0],[2875.4,413.5,-1178.2,113],[2920.1,458.1,-1180.9,113],
   [2961.4,499.3,-1183.9,113],[3002,539.5,-1189.8,113.0],[3045.3,581.6,-1199.9,112.9],[3087.3,621.5,-1212.9,112.9],[3129.3,660.2,-1229.2,113.1],
   [3172.3,698.3,-1249.1,113.7],[3213.9,732.4,-1272.9,114.0],[3255.8,761.4,-1303.0,113.6],[3298.1,785.2,-1338.0,112.7],[3341.6,806.1,-1376.1,111.6],
   [3388.8,825.2,-1419.3,110.8],[3429.2,835.7,-1458.1,108],[3472.4,824.5,-1499.1,96.6],[3511.2,808.1,-1534.1,82.0],[3551.6,795.9,-1572.5,68.1],
   [3594.8,792.0,-1615.4,63.5],[3641,788.1,-1661.5,61],[3683.9,781.6,-1703.9,60.2],[3724.7,774.4,-1744.1,60.9],[3768.8,766.5,-1787.4,61.8],
   [3810.9,759.8,-1829.0,66.1],[3853.9,756.1,-1871.8,77.9],[3894.7,752.1,-1912.5,94.9],[3936.2,740.4,-1951.8,111.0],[3975.2,718.6,-1984.1,115.0],
   [4022.1,687.2,-2019.0,116],[4062.3,657.7,-2046.2,115.8],[4107,623.3,-2074.8,114.6],[4151,588.3,-2101.4,113],[4196,550.6,-2126.0,110.5],
   [4240.3,512.5,-2148.6,107.6],[4281.6,478.2,-2171.6,105.8],[4325.1,444.2,-2198.5,106.2],[4364.6,417.8,-2227.9,107],[4405.8,398.6,-2264.3,106.6],
   [4448,386.1,-2304.5,106.0],[4489.8,378.8,-2345.7,105.6],[4534.2,377.9,-2389.9,105.7],[4577.4,384.7,-2432.6,107.1],[4622.8,396.9,-2476.3,109.5],
   [4667.7,410.5,-2519.1,111.8],[4711.8,423.9,-2561.1,113.3],[4754.4,438.3,-2601.2,114.4],[4797,456.1,-2639.9,115.2],[4838.2,476.0,-2675.9,115.7],
   [4881.4,499.6,-2712.1,115.9],[4924.8,526.0,-2746.6,116.1],[4969.2,556.1,-2779.2,116.2],[5014.6,586.4,-2813.1,116.2],[5058.7,611.4,-2849.3,115.8],
   [5104.8,632.2,-2890.5,114.5],[5149.8,649.0,-2932.2,113.3],[5191.6,661.9,-2971.9,113.1],[5235.2,671.8,-3014.3,113.3],[5279.3,670.7,-3058.2,119],
   [5319.4,661.0,-3097.1,129.7],[5364.7,645.5,-3139.7,144.3],[5407.9,628.9,-3179.6,159.1],[5453.3,610.1,-3220.8,178.0],[5496,589.4,-3258.2,196.6],
   [5538.9,564.5,-3293.1,202.2],[5582.6,534.3,-3324.6,193.7],[5625.1,506.0,-3356.2,182],[5667.3,483.7,-3392.0,170.7],[5709.3,463.7,-3429.0,159.0],
   [5749.9,442.1,-3463.4,150.3],[5790.4,419.5,-3497.0,143.2],[5834.7,398.8,-3536.1,136.2],[5877.2,383.2,-3575.6,129.7],[5923.1,368.2,-3619.0,123.0],
   [5965.4,355.4,-3659.3,117.3],[6010.8,343.1,-3703.0,112],[6050.8,335.2,-3742.2,108.8],[6092.8,331.1,-3784.0,107.4],[6135.2,332.0,-3826.3,108.8],
   [6178.2,337.7,-3869.0,114.2],[6220.6,345.8,-3910.5,124.1],[6261.3,349.7,-3951.0,141.6],[6303.6,350.3,-3993.3,170.9],[6347.6,347.8,-4037.2,212.2],
   [6391.5,348.4,-4081.1,244.0],[6431.1,354.4,-4120.2,254.2],[6476.3,366.9,-4163.6,252.6],[6515.8,382.2,-4200.0,246.9],[6560.1,400.3,-4240.5,237.5],
   [6604.8,414.9,-4282.7,226.6],[6646.9,422.7,-4324.1,214.0],[6689.8,426.9,-4366.7,199.0],[6733.9,427.3,-4410.8,185.9],[6777.5,423.5,-4454.2,179.2],
   [6821.3,415.9,-4497.4,178.0],[6866.5,405.2,-4541.2,179.6],[6910.3,392.5,-4583.1,182.1],[6954.4,376.9,-4624.4,184.7],[6998.8,357.1,-4664.2,189.1],
   [7042,335.7,-4701.7,193.0],[7087.5,310.4,-4739.3,190.3],[7140.3,274.7,-4778.2,172.2],[7186.7,247.2,-4815.5,153.6],[7224.8,233.1,-4850.8,144.5],
   [7267.1,224.0,-4892.1,144],[7300.1,217.0,-4924.4,144]
 ];
 const stops=[[-146.13,271.47,-142.09,270.33],[-197.69,-897.37,-197.58,-901.57],[482.41,-2535.54,483.71,-2539.53],[531.55,-4308.35,532.15,-4312.51]];
 const courses=[
   // Start east of the D4 kart deck. The full 29 m turn behind the
   // starting line must fit a broadside speedboat, including in reverse.
   ["马蹄莲桥","乐狗 D4 → 桂龙大桥",62,2159,[[62,0],[114,0,9],[193,0],[267,5.5],[371,5.5],[456,-7],[543,10],[633,-11],[720,8],[806,-5],[902,2],[986,2],[1082,2],[1173,-9],[1261,6],[1353,-8],[1445,10],[1534,-8],[1618,0],[1710,1],[1805,1],[1890,1],[1970,9],[2041,1],[2159,0,8]],[[293,329,-0.25,11],[2056,2120,-12,13]]],
   ["水岸穿花","桂龙大桥 → 世纪城",2201,4682,[[2201,0],[2276,0,9],[2359,0],[2441,-9],[2528,10],[2612,-11],[2698,8],[2780,-7],[2867,0],[2955,0],[3040,-1],[3126,0],[3225,-12],[3315,8],[3397,2],[3485,-14.5,6],[3564,7,6.5],[3640,2],[3721,-7],[3802,7],[3886,-7],[3978,5],[4056,-10],[4161,-10],[4249,8],[4339,-10],[4429,6],[4522,1],[4602,11],[4682,11,8]],[[3458,3557,-6.1,6.1,true],[4091,4126,-23,1],[4622,4686,2,21]]],
   ["锦尚冲刺","世纪城 → 金融城锦尚路",4724,6647,[[4724,0],[4807,0,9],[4890,-10],[4975,12],[5062,-7],[5123,8],[5216,8],[5300,-10],[5390,11],[5477,-9],[5564,7],[5648,-12],[5744,-10],[5862,-10],[5950,-1],[6044,0],[6130,0],[6225,-5],[6332,-5],[6420,11],[6502,-8],[6570,4],[6647,0,8]],[[5126,5190,0.5,18],[5788,5844,-17,-1],[6241,6314,-15,6],[6572,6635,-7,16]]]
 ];
 const {cos,sin,hypot,ceil,min,max,atan2,PI}=Math;
 const mix=(a,b,t)=>a+(b-a)*t,clip=t=>min(1,max(0,t)),fix=x=>Math.round(x*1000)/1000;
 const surface=-.841;
 // Both passes visit successive river metres, with a short look behind
 // for the local tangent. Carry the segment index across nearby queries.
 let cursor=1;
 function sample(d){
   let i=cursor;
   while(i<river.length-1&&river[i][0]<d)i++;
   while(i>1&&river[i-1][0]>=d)i--;
   cursor=i;
   const a=river[max(i-2,0)],b=river[i-1],c=river[i],e=river[min(i+1,river.length-1)];
   const h=c[0]-b[0],t=clip((d-b[0])/h),t2=t*t,s=t2*(3-2*t);
   const f=k=>mix(b[k],c[k],s)+h*t*(1-t)*((1-t)*(c[k]-a[k])/(c[0]-a[0])-t*(e[k]-b[k])/(e[0]-b[0]));
   return [f(1),f(2),f(3)]
 }
 function make([title,caption,start,finish,gates,spans],i){
   const id='river'+(i+1),name='锦江快艇 · '+title;
   function point(d){
     const [x,z,w]=sample(d),p=sample(d-2),q=sample(d+2);
     const a=atan2(q[0]-p[0],p[1]-q[1]);
     let j=1;
     while(j<gates.length-1&&gates[j][0]<d)j++;
     const [l,u]=gates[j-1],[r,v]=gates[j];
     const t=clip((d-l)/(r-l)),offset=mix(u,v,(1-cos(PI*t))*.5);
     let left=min(29,w*.5-8),right=left;
     for(const [from,to,low,high,relative] of spans){
       const f=clip(1-max(0,from-d,d-to)/24);
       if(f){
         // The diagonal twin decks have offset piers. Hug the curved
         // fairway here instead of joining two static rectangular slots.
         const u=relative?offset:0;
         left=min(left,mix(left,-low-u,f));right=min(right,mix(right,high+u,f))
       }
     }
     return [x+offset*cos(a),z+offset*sin(a),left+offset,right-offset]
   }
   function pose(d){
     const [x,z,l,r]=point(d),p=point(d-1),q=point(d+1);
     return [fix(x),surface,fix(z),atan2(q[0]-p[0],p[1]-q[1]),fix(l),fix(r)]
   }
   // Equal arc samples, including both timing lines. Snapping gates to
   // these samples also keeps the room's crossing planes deterministic.
   const spine=[],run=[0];
   for(let d=start;d<=finish;d++){
     const row=point(d),p=spine.at(-1);
     if(p)run.push(run.at(-1)+hypot(row[0]-p[0],row[1]-p[1]));
     spine.push(row)
   }
   const length=fix(run.at(-1)),steps=ceil(length/2),line=[];
   for(let j=0,k=1;j<=steps;j++){
     const s=j*length/steps;
     while(k<run.length-1&&run[k]<s)k++;
     line.push(pose(start+k-1+(s-run[k-1])/(run[k]-run[k-1])))
   }
   const stations=gates.slice(1).map(([d,_,w=7.5])=>{
     const j=Math.round(run[d-start]*steps/length);
     return [...line[j].slice(0,4),fix(j*length/steps),w]
   });
   const grid=[0,-5,5,-2.75,2.75].map((side,j)=>{
     // Start between the two rows of competitors, with a clear central
     // channel and both front runners visible from the cockpit.
     const s=j===0?10:j<3?18:2,[x,y,z,a]=line[Math.round(s*steps/length)];
     return [fix(x+side*cos(a)),y,fix(z+side*sin(a)),a,s]
   });
   const passages=spans.map(([a,b])=>[fix(run[max(0,a-start)]),fix(run[min(run.length-1,b-start)])]);
   const [x,z,u,v]=stops[i],[X,Z,U,V]=stops[i+1];
   // The first desk is approached from the park. At relay points the
   // previous heat's landing and the map approach face the same counter.
   const booth=i?atan2(x-u,v-z):atan2(grid[0][0]-x,z-grid[0][2]);
   return {id,name,caption,route:true,water:true,w:7.5,corridor:24,length,booth,
     zones:[[x,0,z,4]],exit:[U,0,V,atan2(X-U,V-Z)],grid,stations,line,passages}
 }
 return courses.map(make)
}
function regattaRules(){
 const {abs,cos,sin,hypot,max,min,floor,ceil}=Math;
 const entry=20,rental=100,prizes=[500,300,100],top=30;
 const fee=entry+rental;
 const ahead=(v,[x,,z,a])=>(v.x-x)*sin(a)-(v.z-z)*cos(a);
 // Intersect the travelled segment with the active crossbar. The clearance
 // is the projected beam of a 2.6 x 5.7 m hull plus the buoy post itself.
 function cross(v,m,g){
   const [x,y,z,a,,width]=g;
   const from=ahead(v,g),to=ahead(m,g),normal=to-from;
   if(!(from<=0&&to>0&&(m.speed>0||m.speed===0&&v.speed>0)&&normal>.36*hypot(m.x-v.x,m.z-v.z)))return false;
   const t=-from/normal,angle=m.a-a;
   if(!(cos(angle)>.42&&abs(v.y+(m.y-v.y)*t-y)<.56))return false;
   const lateral=(v.x+(m.x-v.x)*t-x)*cos(a)+(v.z+(m.z-v.z)*t-z)*sin(a);
   return abs(lateral)+1.3*abs(cos(angle))+2.85*abs(sin(angle))+.12<width
 }
 // The chart follows the navigable channel, including the opening between
 // bridge piers. A timed gate is NOT an invitation to cut across the bank.
 // Project only onto the active reach, allowing room to turn around a miss.
 function water(q,v,next){
   const points=q.line,n=points.length-1,scale=n/q.length;
   const start=next?q.stations[next-1][4]:0,end=q.stations[next]?.[4]??q.length;
   const lo=max(0,floor((start-45)*scale)),hi=min(n,ceil((end+64)*scale));
   let best=Infinity,limit=0;
   for(let i=lo;i<hi;i++){
     const p=points[i],b=points[i+1];
     const dx=b[0]-p[0],dz=b[2]-p[2],x=v.x-p[0],z=v.z-p[2];
     const t=min(1,max(0,(x*dx+z*dz)/(dx*dx+dz*dz||1)));
     const d=(x-dx*t)**2+(z-dz*t)**2;
     if(d>=best)continue;
     const side=x*dz-z*dx>0?4:5;
     const l=p[side]??q.corridor,h=b[side]??q.corridor;
     best=d;limit=abs(v.y-p[1]-(b[1]-p[1])*t)<.56?l+(h-l)*t:0
   }
   return best<limit*limit
 }
 function segment(q,v,m,next){
   const dx=m.x-v.x,dz=m.z-v.z,d=hypot(dx,dz);
   if(!(d<=9&&water(q,m,next)))return false;
   // Probe the interior as well as the destination so a short corner on
   // dry land cannot be hidden between two legitimate water samples.
   for(let j=1,n=ceil(d/1.6);j<n;j++){
     const t=j/n;
     if(!water(q,{x:v.x+t*dx,z:v.z+t*dz,y:v.y+t*(m.y-v.y)},next))return false
   }
   return true
 }
 // Replay missed samples if a server tick runs late. Finishing the spline
 // alone cannot promote a boat that missed a buoy.
 function opponent(q,pilot,ms){
   const state=pilot.chart??={at:0,v:pilot.sample(0),next:0};
   const until=min(ms,pilot.finish);
   while(state.at<until){
     state.at=min(state.at+140,until);
     const v=pilot.sample(state.at);
     if(state.next<q.stations.length&&cross(state.v,v,q.stations[state.next]))state.next++;
     state.v=v
   }
   return state
 }
 return {entry,rental,prizes,fee,top,ahead,cross,water,segment,opponent}
}
function maltSites(){
 const lawns=[
   [1931,'桂溪西园','West Guixi',[-762,-2490],[-774,-2490],[-774,-2502]],
   [1932,'桂溪东园','East Guixi',[-234,-2538],[-234,-2610],[-222,-2610]],
   [1933,'人民公园','People’s Park',[-1614,-12678],[-1626,-12678],[-1638,-12678]],
   [1934,'城南草坪','South Lawn',[-702,-6294],[-690,-6294],[-666,-6270]],
   [1935,'东城绿地','East Garden',[3258,-11394],[3318,-11250],[3402,-11310]],
   [1936,'北城公园','North Garden',[-3570,-16386],[-3438,-16314]],
   [1937,'南郊绿地','South Garden',[18,4950],[54,4950],[66,4950]],
   [1938,'南段绿道','South Greenway',[354,12450],[390,12450],[402,12366]],
   [1939,'兴隆湖边','Xinglong Lake',[246,14970],[282,14874],[234,14970]],
   [1940,'城东草坪','East Lawn',[4674,-1254],[4686,-1254],[4650,-1182]]
 ];
 const sites=lawns.map(([id,name,en,...patches])=>{
   let seed=0x73eb45cd^Math.imul(0x7f4a7c15,id);
   const roll=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
   const [x,z]=patches[Math.floor(roll()*patches.length)],dir=Math.floor(roll()*4);
   return {id,name,en,x,z,dir,s:[0,1,0,-1][dir],c:[1,0,-1,0][dir]}
 });
 return {sites,price:5}
}
function clothesSites(id,source){
 if(id===0){
   // Across Wenmiao Front Street from the vermilion arch. Local coordinates
   // use the same frame as the school and its row of small shops.
   const a=.603,u=35.2,v=109.4,c=Math.cos(a),s=Math.sin(a);
   return {id,x:-1644+u*c-v*s,z:-12325+u*s+v*c,a:Math.PI-a}
 }
 if(!Number.isSafeInteger(id)||id<1000000||!source)return null;
 let seed=Math.imul(id^0x7bb22611,0x7feb352d);
 seed=Math.imul(seed^seed>>>15,0x846ca68b);
 seed=(seed^seed>>>16)>>>0;
 if(seed%4)return null;
 const [x,z,a]=source;
 const side=(seed&4?1:-1)*(7.5+(seed>>>3)%9*.375);
 return {id,x:x+side*Math.cos(a),z:z-side*Math.sin(a),a}
}
function earSites(){
 return [
   {id:1870,x:-1634,z:-12797.7,y:.077,a:0},
   {id:1871,x:-694.3,z:-715.4,y:.05,a:Math.PI}
 ].map(site=>({...site,duration:22,cycle:55}))
}
function badmintonRules(){
 const {abs,min,max,hypot,exp}=Math;
 const bound=(x,a,b)=>min(b,max(a,x));
 const gravity=10.6,drag=1.36,terminal=gravity/drag;
 const ground=.192,cork=.035,net=1.718;
 const base=4.12,reach=.575;
 function side(i){
   return {side:i,x:.38*i,z:base*i,dir:0,v:0,vz:0,step:0,swing:0,wind:0,hit:null}
 }
 function create(cpu=true){
   return {phase:'ready',cpu:!!cpu,n:0,seq:0,round:1,games:[0,0],p:[side(1),side(-1)],score:[0,0],serve:1,last:0,best:0,
     b:null,hits:0,delay:0,clock:0,reason:'',returns:0}
 }
 function ready(s){
   if(s.phase==='game'){s.round++;s.score=[0,0]}
   s.seq++;
   s.phase='ready';s.hits=0;s.reason='';s.b=null;s.delay=s.serve<0?.86:0;
   for(const p of s.p)p.hit=null
 }
 function point(s,winner,reason){
   s.last=s.serve=winner;s.reason=reason;
   const i=winner===1?0:1,points=++s.score[i];
   s.seq++;s.phase='point';s.delay=1.32;
   if(points===30||points>=21&&points-s.score[1-i]>=2){
     s.games[i]++;s.phase='game';s.delay=2.18
   }
   for(const p of s.p)p.wind=0
 }
 function onHand(p){
   return {x:p.x-.11*p.side,y:1.28,z:p.z-.47*p.side}
 }
 // The cue, arm animation and physical contact use the same receiving zone.
 function zone(p,x,y,z){
   const dx=(x-p.x)*p.side,dz=(p.z-z)*p.side;
   return dx>-.93&&dx<1.19&&dz>-.015&&dz<1.23&&y>=.61&&y<=2.42&&
     (dx-.31)**2+(y-1.39)**2+(dz+.04)**2<1.17**2
 }
 function cue(s,p=s.p[0]){
   const b=s.b;
   if(!b||s.phase!=='live'||b.from===p.side)return null;
   const t=b.time-b.age;
   return {t,x:b.tx,y:b.ty,z:b.tz,reachable:zone(p,b.tx,b.ty,t>.33?p.z-reach*p.side:b.tz),
     close:t<=.33&&t>=-.137,delta:(b.tx-p.x)*p.side,armed:p.wind>0}
 }
 function drive(p,x,z,dt,speed){
   const dx=x-p.x,dz=z-p.z,mag=hypot(dx,dz),v=min(speed,mag/dt);
   const step=mag>1e-6?v/mag:0;
   p.v=dx*step;p.vz=dz*step;p.x+=p.v*dt;p.z+=p.vz*dt;p.step+=v*dt*3.2
 }
 function launch(s,p,x,y){
   const i=p.side,serve=s.phase==='ready',start=serve?onHand(p):s.b;
   const index=s.score[0]+s.score[1]+s.returns*2+s.hits;
   const pace=min(1,s.hits*.083),cross=abs(x)>.16;
   // Aim with the direction keys or a swipe. A centred stroke naturally
   // clears towards the open sideline. The first return comes within reach.
   const bot=i<0&&s.cpu;
   const lane=bot?(s.hits<2?.41:[.86,-.78,.17,-.68,.73,-.31,.58][index%7]):
     cross?x*i:s.p[i>0?1:0].x>0?-1:1;
   const tx=serve?-(p.x>=0?1:-1)*(bot?.68:1.12):lane*(bot?2.36:2.14);
   const tz=-i*(serve?3.82:[4.13,3.14,3.88,2.92,4.61][index%5]);
   const ty=serve?1.62:[1.72,1.96,1.32,1.55][index%4];
   const time=serve?1.28:max(.86,1.38-.34*pace-(!bot&&cross?.21:0)+(1-y)*.079);
   const distance=(1-exp(-drag*time))/drag;
   const vx=(tx-start.x)/distance,vz=(tz-start.z)/distance;
   const vy=(ty-start.y+terminal*time)/distance-terminal;
   s.b={x:start.x,y:start.y,z:start.z,vx,vy:y<-.36?-.35:vy,vz,tx,ty,tz,time,age:0,from:i};
   s.seq++;s.phase='live';s.best=max(s.best,++s.hits);
   if(!bot&&!serve)s.returns++;
   p.hit={x:start.x,y:start.y,z:start.z,serve};p.swing=.32;p.wind=0
 }
 function input(p,dir){
   if(!Number.isFinite(dir)||abs(dir)>1)return false;
   p.dir=dir;return true
 }
 function swing(s,p,x=0,y=1){
   if(!p||!Number.isFinite(x)||!Number.isFinite(y)||abs(x)>1||abs(y)>1)return false;
   if(s.phase==='ready'&&s.serve===p.side){launch(s,p,0,1);return true}
   if(s.phase!=='live'||p.swing>0||p.wind>0)return false;
   const q=cue(s,p);
   if(!q)return false;
   if(q&&q.t<=.39&&q.t>=-.137){
     p.wind=.42;p.aim=bound(x,-1,1);p.lift=bound(y,-1,1)
   }else{p.hit=null;p.swing=.24}
   s.seq++;return true
 }
 const stroke=(s,x,y)=>swing(s,s.p[0],x,y);
 function frame(s,dt){
   s.clock+=dt;
   if(s.reason==='net')s.b.y=max(ground+cork,s.b.y-5*dt);
   s.delay-=dt;
   const b=s.b,ai=s.cpu?s.p[1]:null;
   for(const p of s.p){
     p.swing=max(0,p.swing-dt);p.wind=max(0,p.wind-dt);
     const receive=s.phase==='live'&&b.from!==p.side;
     const target=receive?b.tz+reach*p.side:base*p.side;
     if(p!==ai){
       const dx=s.phase==='point'||s.phase==='game'?(.38*p.side-p.x):p.dir*.95;
       drive(p,bound(p.x+dx,-2.55,2.55),target,dt,4.23)
     }else{
       // The partner takes a moment to read the shot and has to cover
       // the diagonal on foot. A fast change of direction can beat them.
       const wait=.16+min(.32,s.hits*.034);
       const running=receive&&b.age>wait;
       const aim=running?b.tx+.18:receive?p.x:s.phase==='live'?0:-.38;
       drive(p,aim,running?target:receive?p.z:-base,dt,receive?max(1.8,3.45-s.hits*.19):1.25)
     }
   }
   if(s.phase==='point'||s.phase==='game'){if(s.delay<=0)ready(s);return}
   if(s.phase==='ready'){if(ai&&s.serve<0&&s.delay<=0)launch(s,ai,0,1);return}
   const z=b.z,h=b.y,f=exp(-drag*dt),d=(1-f)/drag;
   b.x+=b.vx*d;b.z+=b.vz*d;b.y+=(b.vy+terminal)*d-terminal*dt;
   b.vx*=f;b.vz*=f;b.vy=(b.vy+terminal)*f-terminal;b.age+=dt;
   if(z*b.from>=0&&b.z*b.from<0&&h+(b.y-h)*z/(z-b.z)<=net+cork){
     b.y=max(ground+cork,b.y);b.z=0;point(s,-b.from,'net');return
   }
   if(b.y<=ground+cork){
     b.y=ground+cork;
     const out=abs(b.x)>2.625||abs(b.z)>6.735||b.z*b.from>=0;
     point(s,out?-b.from:b.from,out?'out':'floor');return
   }
   const p=s.p[b.from===1?1:0],t=b.time-b.age;
   if(t<=0&&t>=-.142&&(p===ai||p.wind>0)&&zone(p,b.x,b.y,b.z)){
     launch(s,p,p===ai?0:p.aim,p===ai?1:p.lift)
   }else if(p.wind>0&&t<-.142){
     p.wind=0;p.hit=null;p.swing=.23
   }
 }
 function tick(s,dt,dir){
   if(!(dt>0&&Number.isFinite(dt)))return;
   if(dir!==undefined)input(s.p[0],dir);
   const steps=Math.ceil(min(dt,3)*120);
   for(let n=0;n<steps;n++)frame(s,min(dt,3)/steps)
 }
 return {create,onHand,input,swing,stroke,tick,cue}
}
function classroomLayout(){
 const rooms=[],byId=new Map(),wings=new Map();
 const {cos,sin,PI,atan2}=Math;
 // Fixed parcel, floor and bay numbers survive inserted decorations and
 // keep the passageway in the middle of each Wenmiao facade unnumbered.
 function wing(school,part,u,v,width,depth,levels,turn,gallery,hall=0,count=2,setback=0){
   const [ox,oz,angle]=school===69?[-1644,-12325,.603]:[-2134,-12970,.548];
   const U=ox+u*cos(angle)-v*sin(angle),V=oz+u*sin(angle)+v*cos(angle);
   const nx=cos(angle+turn),nz=sin(angle+turn),a=atan2(-nx,nz);
   const key='a'+(school*100+part),rise=3.65,mid=-gallery/2,front=depth/2-gallery;
   const cuts=hall?[-width/2,-14.66,-hall/2,hall/2,14.66,width/2]:
     Array.from({length:count+1},(_,i)=>-width/2+setback+i*(width-setback)/count);
   const area={u,v,width,depth,levels,turn,gallery,hall,rise,cuts,key,school,rooms:[]};
   wings.set(key,area);
   for(let k=0;k<levels;k++)for(let j=0;j<cuts.length-1;j++){
     const l=cuts[j],r=cuts[j+1],w=r-l,d=depth-gallery;
     if(hall&&l<0&&r>0)continue;
     const id=school*10000+part*1000+k*10+j,y=.14+k*rise;
     const pt=(x,z,h=0)=>({x:U+nx*x-nz*z,y:y+h,z:V+nz*x+nx*z});
     const board={...pt(l+.2395,mid,1.81),w:4.98,h:1.66,nx,nz,rx:nz,rz:-nx,
       support:pt(l,mid,1.81)};
     const room={id,school,key,k,j,l,r,w,d,rise,a,...pt((l+r)/2,mid),board,seats:[],
       doors:[pt(l+1.879,front),pt(r-1.879,front)],approach:pt(l+1.879,mid+1.23)};
     const rows=w>12?6:5,pitch=(w-6.08)/rows;
     for(let row=0;row<rows;row++)for(let col=0;col<4;col++){
       const side=col<2?-1:1,axis=mid+side*1.631;
       const x=l+3.25+(row+.5)*pitch,z=axis+(col%2?1:-1)*.454;
       const aisle=mid+side*(col===0||col===3?3.04:.32);
       const exits=[0,-1.1,1.1].map(dx=>({...pt(x+.283+dx,aisle),a}));
       room.seats.push({...pt(x+.283,z),id:4*row+col,row,col,a,seatY:y+.474,
         support:pt(x,axis),exit:exits[0],exits})
     }
     byId.set(id,room);area.rooms.push(room);rooms.push(room)
   }
 }
 wing(69,2,-3,-21.36,54.3,10.79,5,0,2.75,6.1);
 wing(69,3,-6,20.31,54.1,10.36,5,PI,2.66,6.34);
 wing(69,4,-37.74,1.78,25.84,18.7,5,-PI/2,3.1);
 // The west end of the northern building backs into an oblique service
 // block. Keep its filled return clear of the classrooms and doorways.
 wing(68,2,-53.3,-22.53,68.88,11.86,5,.045,2.43,0,5,5.22);
 wing(68,3,-54.63,16.14,38.02,12.81,6,PI+.043,2.43,0,3);
 // The interaction probes and server audience checks run across the whole
 // city. Include the rotated corners and stop before any per-room work.
 let west=Infinity,east=-Infinity,north=Infinity,south=-Infinity;
 for(const r of rooms){
   const radius=Math.hypot(r.w,r.d)/2;
   west=Math.min(west,r.x-radius);east=Math.max(east,r.x+radius);
   north=Math.min(north,r.z-radius);south=Math.max(south,r.z+radius)
 }
 function at(p){
   if(!p||p.x<west||p.x>east||p.z<north||p.z>south||
      !Number.isFinite(p.y)||!Number.isFinite(p.x)||!Number.isFinite(p.z))return null;
   for(const r of rooms){
     if(p.y<r.y-.24||p.y>r.y+r.rise-.24)continue;
     const x=p.x-r.x,z=p.z-r.z,{nx,nz}=r.board;
     if(Math.abs(x*nx+z*nz)<r.w*.5&&Math.abs(x*nz-z*nx)<r.d*.5)return r
   }
   return null
 }
 return {rooms,byId,at,wings}
}
function skateSpots(){
 return [
  // Software park and neighbouring streets
  [-160.563,0,193.91,1.38,0],[-156.646,0,172.73,-0.17,0],[-66.4,0,163.73,2.81,0],
  [-425.9,0,-18.5,1.81,0],[-566.2,0,-734.8,2.95,0],[-3847.979,0.029,-4135.804,1.9987,0],
  [-529.695,0,-3695.439,0.35,0],[-474.23,0,-2906.44,-0.9,0],[-845.2,0,-1673,0.12,0],
  [-493.6,0,1050.62,2.87,0],[-890,0,-4545,0.44,0],[-117.4,0,-331.4,2.13,0],
  [-162.41,0,-26.22,1.31,0],
  // Wenmiao and Shuhua pedestrian paths clear of the courts and chant
  [-1643.538,0.069,-12265.19,0.643,0],[-1704.853,0.069,-12303.45,2.073,0],[-1597.608,0.069,-12335.017,2.173,0],
  [-1616.065,0.069,-12378.989,2.353,0],[-2134.049,0.068,-12990.649,0.548,0],[-2162.229,0.065,-12983.235,0.458,0],
  [-2191.833,0.065,-13002.124,2.108,0],
  // Tianfu Square
  [-960.636,0.129,-12799.132,1.515,0],[-860.364,0.129,-12887.927,-0.025,0],
  // Anshun Bridge, stone approach on each bank
  [983.782,0.085,-11094.027,1.7378,0],[1008.93,0.085,-11192.475,1.8786,0],
  // Street-facing walk-up walls, away from doors and gateposts
  [-1445.572,0.011,-8449.701,-0.0307,1.22],[-3109.58,0.016,-15715.807,-0.6052,1.22],[-1302.598,0.011,-15804.107,-2.4311,1.22],
  [476.018,0.011,-15770.638,1.965,1.22],[2314.535,0.011,-15750.688,-1.3779,1.22],[-3093.99,0.011,-14910.358,2.0332,1.22],
  [-1270.185,0.011,-14936.135,-2.6246,1.22],[529.297,0.011,-14923.253,-2.7596,1.22],[-3948.066,0.011,-14107.994,0.5321,1.22],
  [-2211.149,0.019,-14094.547,1.5254,1.22],[-329.194,0.011,-14025.22,-1.0224,1.22],[1390.327,0.011,-14060.529,-0.9495,1.22],
  [-3871.26,0.02,-13195.722,-1.0205,1.22],[-2169.752,0.011,-13196.438,0.0193,1.22],[-359.868,0.011,-13250.664,-0.0181,1.22],
  [1392.598,0.017,-13260.87,0.4842,1.22],[-3976.948,0.011,-12367.605,-0.0169,1.22],[-2137.323,0.018,-12350.592,0.3302,1.22],
  [-349.905,0.019,-12318.787,0.7538,1.22],[1405.028,0.011,-12364.961,-2.6575,1.22],[-3969.443,0.011,-11507.757,-0.2454,1.22],
  [-2122.677,0.011,-11539.884,-1.1178,1.22],[-389.122,0.019,-11543.096,-3.0465,1.22],[1389.971,0.011,-11544.982,-2.7105,1.22],
  [-3930.383,0.011,-10635.027,-0.7317,1.22],[-2202.525,0.011,-10737.282,-2.7612,1.22],[-414.101,0.011,-10674.81,-2.8962,1.22],
  [1399.91,0.011,-10618.889,0.296,1.22],[-3928.233,0.011,-9894.691,2.0074,1.22],[-2113.219,0.011,-9847.064,-2.7417,1.22],
  [-404.689,0.02,-9815.823,-0.0322,1.22],[1473.233,0.017,-9843.787,-1.1996,1.22],
  // Surveyed concrete sidewalks, including the riverfront and southern districts
  [-780.096,0.029,-13056.719,-0.1443,0],[7776.812,0.029,-7189.746,-0.8232,0],[1923.937,0.029,-13353.082,0.8246,0],
  [1839.367,0.029,-9866.731,-0.001,0],[409.117,0.029,-24656.951,2.9728,0],[-5713.896,0.029,-15529.383,-2.4937,0],
  [4546.308,0.029,-14264.541,-2.0158,0],[-616.239,0.029,-5017.253,1.6373,0],[-762.477,0.029,-5407.776,3.0179,0],
  [-770.909,0.029,-5723.288,0.0617,0],[-411.95,0.029,-5895.118,-0.08,0],[-566.663,0.029,-6957.346,0.0593,0],
  [-612.915,0.029,-7162.756,1.4522,0],[-821.02,0.029,-8225.228,-3.0702,0],[-540.472,0.029,-8748.706,1.4245,0],
  [-782.208,0.029,-8513.846,-3.0799,0],[-862.881,0.029,-9930.864,3.019,0],[-821.822,0.029,-10034.72,0.0621,0],
  [-989.326,0.029,-11780.438,1.4368,0],[-877.361,0.029,-11896.447,0.0728,0],[-892.913,0.029,-12240.105,-0.1196,0],
  [-891.592,0.029,-12705.106,-3.0946,0],[485.894,0.029,-12207.467,-1.1653,0],[-116.845,0.029,5338.845,-1.4185,0],
  [-485.709,0.029,5274.805,-0.1219,0],[759.682,0.029,5946.083,-1.8736,0],[-732.368,0.029,8399.061,1.6849,0],
  [58.913,0.029,8799.992,2.8766,0],[56.583,0.029,11173.546,1.5645,0],[1176.571,0.029,11783.462,0.4767,0],
  [101.462,0.029,14856.519,1.6012,0],[221.863,0.029,16098.903,-1.1395,0],[-114.069,0.029,15277.773,-0.1022,0],
  [-2203.506,0.029,4678.487,-2.9974,0],[4496.478,0.029,-1021.321,-1.3122,0],[-1676.132,0.029,-13022.652,-0.654,0],
  [-1477.978,0.029,-12385.879,0.3513,0],[-889.953,0.029,-12420.293,0.0698,0],[-897.448,0.029,-11283.115,3.0191,0],
  [-817.049,0.029,-7928.028,0.0645,0],[-797.95,0.029,-6736.95,3.0177,0],[-700.151,0.029,-5811.901,0.0614,0],
  [-681.916,0.029,-5132.45,3.0183,0],[-513.346,0.029,4165.147,-3.0786,0],[-501.493,0.029,4642.649,3.0197,0],
  [-404.784,0.029,5521.779,-3.0795,0],[-445.043,0.029,6712.091,3.0155,0],[-399.043,0.029,8179.814,-3.0867,0],
  [-498.554,0.029,10788.703,1.2454,0],[-265.846,0.029,13324.159,0.0848,0],[120.694,0.029,14583.091,1.3422,0],
  [-1822.936,0.029,-11824.845,-2.3974,0],[35.468,0.029,-12451.951,-1.1586,0],[344.619,0.029,-12898.547,2.1493,0],
  [134.736,0.029,-12396.841,1.9687,0],[316.322,0.029,-12297.75,-1.0014,0],[88.732,0.029,-10152.531,-0.1632,0],
  [-567.333,0.029,-10671.037,1.6407,0],[-407.712,0.029,-4908.922,-0.1208,0],[300.736,0.029,2759.186,0.0867,0],
  [431.389,0.029,11617.979,0.4,0],[3158.608,0.029,16784.602,1.801,0],[-198.643,0.029,-16950.322,-1.6569,0],
  [3755.284,0.029,-9968.823,-0.6806,0],[-2508.034,0.029,-11434.115,-1.7831,0],[-1831.794,0.029,-13530.025,0.0221,0],
  [536.606,0.029,-12786.441,-1.178,0],[-3002.132,0.029,-17768.83,2.6465,0],[-1197.184,0.029,-6881.411,1.6481,0],
  [3663.373,0.029,-12161.786,-0.9937,0],[-58.731,0.029,-15940.067,-1.2893,0],[1762.792,0.029,-8823.849,1.5948,0],
  [-382.108,0.029,-15967.99,-1.6531,0],[3667.557,0.029,-14124.699,2.8933,0],[-473.906,0.029,-13747.227,3.0324,0],
  [2975.738,0.029,-14773.785,1.3222,0],[3254.838,0.029,-14856.125,1.1444,0],[2802.64,0.029,-18989.594,1.8071,0],
  [-5277.541,0.029,-13392.847,-1.6481,0],[-5060.81,0.029,-11646.922,-3.1067,0],[-3949.882,0.029,-17805.754,-0.7913,0],
  [-2121.959,0.029,-17870.046,-2.1028,0],[-911.232,0.029,-17973.186,-0.1901,0],[2794.905,0.029,-17967.043,-1.2624,0],
  [3867.708,0.029,-17984.869,-3.1107,0],[-5376.023,0.029,-16918.928,0.9992,0],[-2777.738,0.029,-16855.955,1.2283,0],
  [-1928.395,0.029,-16920.651,-1.489,0],[-1077.295,0.029,-16922.858,1.4845,0],[2304.044,0.029,-16856.937,0.0845,0],
  [3153.868,0.029,-16802.179,0.6103,0],[4046.242,0.029,-16848.28,-0.1412,0],[3590.853,0.029,-15951.099,-2.5004,0],
  [-5496.694,0.029,-14728.108,0.2473,0],[2048.181,0.029,-14748.902,2.2743,0],[2866.175,0.029,-13601.705,-0.234,0],
  [3825.569,0.029,-13489.518,1.1448,0],[-5136.821,0.029,-12550.227,-3.0809,0],[4028.06,0.029,-12529.935,-2.1869,0],
  [-5568.156,0.029,-11502.045,1.7114,0],[2942.708,0.029,-11490.85,-1.1782,0],[-4451.455,0.029,-10346.137,1.1043,0],
  [3265.833,0.029,-10477.193,2.2902,0],[3779.344,0.029,-10585.895,0.7697,0],[-3835.444,0.029,-9291.368,-2.7219,0],
  [-3145.511,0.029,-9263.476,2.1502,0],[-2136.26,0.029,-9370.819,1.9873,0],[485.26,0.029,-9263.604,-2.6305,0],
  [1228.299,0.029,-9545.337,1.4662,0],[2003.952,0.029,-9235.271,2.4463,0],[-5441.171,0.029,-8120.05,2.2602,0],
  [-4338.944,0.029,-8239.647,-3.1014,0],[-3676.554,0.029,-8259.844,0.408,0],[147.113,0.029,-8219.414,-3.0631,0],
  [1650.762,0.029,-8253.94,-0.1267,0],[2248.26,0.029,-8226.489,-0.0001,0],[-4557.616,0.029,-7415.771,2.0307,0],
  [-3892.097,0.029,-7093.015,-0.9185,0],[-2950.069,0.029,-7168.553,-0.2884,0],[1365.29,0.029,-7236.165,-1.3793,0],
  [2081.053,0.029,-7168.877,1.5495,0],[2930.517,0.029,-7094.144,-1.4913,0],[-3916.092,0.029,-5811.008,0.7046,0],
  [-2686.647,0.029,-5607.214,1.6315,0],[-1645.606,0.029,-5636.162,-1.6888,0],[2854.949,0.029,-5653.564,-1.5547,0],
  [3833.142,0.029,-5742.341,-0.1521,0],[5064.591,0.029,-5709.54,2.3189,0],[-2750.557,0.029,-3859.632,1.4447,0],
  [1586.596,0.029,-4009.709,0.1585,0],[3879.123,0.029,-3875.337,-1.0275,0],[-3961.29,0.029,-2278.372,0.4979,0],
  [-2776.105,0.029,-2249.817,-0.1416,0],[1779.358,0.029,-2283.144,2.6901,0],[-5088.039,0.029,-491.44,-0.5187,0],
  [-3926.743,0.029,-489.711,0.0859,0],[-2808.582,0.029,-715.863,-1.6705,0],[-5007.484,0.029,1114.923,-1.3904,0],
  [-3893.385,0.029,1257.828,1.1514,0],[-2881.255,0.029,1179.422,1.6503,0],[3975.149,0.029,936.115,1.4838,0],
  [4985.116,0.029,906.888,-1.7954,0],[-4754.955,0.029,3086.884,-2.9313,0],[-1681.345,0.029,3031.558,-0.8245,0],
  [-532.817,0.029,3000.233,-0.1234,0],[1751.103,0.029,2865.881,0.0917,0],[-3875.838,0.029,4752.967,-3.0925,0],
  [600.193,0.029,4748.529,-1.3524,0],[1722.697,0.029,4749.997,3.0466,0],[4735.63,0.029,5023.507,-1.4772,0],
  [-5016.776,0.029,6508.151,1.0971,0],[-3895.509,0.029,6473.948,1.6776,0],[2128.753,0.029,6219.647,0.9903,0],
  [3874.04,0.029,6077.545,-1.5572,0],[5626.771,0.029,6320.736,-0.3365,0],[-2840.915,0.029,8217.622,-2.6144,0],
  [-1618.074,0.029,8257.977,-3.0278,0],[1720.441,0.029,8255.14,-0.8772,0],[-4931.023,0.029,9633.9,1.7436,0],
  [-3815.942,0.029,9986.513,-0.0789,0],[-2940.498,0.029,9551.635,1.1143,0],[1627.084,0.029,9842.33,1.1077,0],
  [2846.289,0.029,10003.099,1.9782,0],[3507.146,0.029,9646.504,-2.6681,0],[-1647.957,0.029,11723.287,-1.6662,0],
  [2700.923,0.029,11862.685,-0.4323,0],[5407.425,0.029,11875.749,1.9317,0],
  // People’s Park footpaths
  [-1774.71,0.045,-12864,3.07,0],[-1669,0.045,-12868.33,1.56,0],
 ].map(([x,y,z,a,lean],i)=>({x,y,z,a,lean,seed:2501+i*101}))
}
function bankWorkshopFront(){return {"x":-244.76857446614014,"z":281.4706170533418,"y":0,"a":3.1031503267948963,"x0":-249.6,"z0":272.94,"doorX":-244.93037680282225,"doorZ":277.26372746555325,"radius":4.5,"depth":8.42}}
function parkWater(){
 const outer=[-1658.5,-12785,-1662,-12784,-1664,-12779.5,-1654.5,-12757,-1654,-12747.5,-1658.5,-12728.5,-1657.5,-12721.5,-1646,-12705.5,-1639,-12701,-1618.5,-12692,-1612,-12692.5,-1606.5,-12695.5,-1557.5,-12704.5,-1533.5,-12715,-1532,-12731.5,-1535,-12745,-1551.5,-12769,-1572,-12769,-1596,-12763.5];
 const island=[-1569,-12764,-1552,-12758.5,-1545.5,-12740,-1545.5,-12728,-1558.5,-12713.5,-1563.5,-12710.5,-1573.5,-12709,-1590,-12715.5,-1594,-12719.5,-1597,-12728.5,-1597.5,-12742,-1595.5,-12749,-1587.5,-12757.5];
 // seats, mooring centre, heading in sixteenths, embarkation, deck height
 const docks=[[4,-1654.9,-12767,4,-1660,-12765,.14],[4,-1655,-12773,4,-1660,-12770,.14],
   [1,-1658,-12780,5,-1662,-12780,.14],[4,-1650,-12719,2,-1654,-12715],
   [1,-1644,-12714,2,-1649,-12709],[1,-1539,-12724,12,-1532.1,-12724],
   [1,-1541,-12742,4,-1533.84,-12742],[1,-1590,-12759,12,-1583.1,-12759],
   [1,-1650,-12754,4,-1654.5,-12754]].map(([seats,x,z,m,s,t,y=0],i)=>
     ({id:i+1,seats,x,z,a:m*Math.PI/8,kind:seats===1?'raft':'row',shore:{x:s,z:t,y},u:Math.cos(m*Math.PI/8+Math.PI/2),v:Math.cos(m*Math.PI/8)}));
 function inside(r,x,z){
   let hit=false;
   for(let i=0,j=r.length-2;i<r.length;j=i,i+=2){
     if((r[i+1]>z)!==(r[j+1]>z)&&x<r[i]+(r[j]-r[i])*(z-r[i+1])/(r[j+1]-r[i+1]))hit=!hit
   }
   return hit
 }
 function wet(x,z){
   if(!inside(outer,x,z)||inside(island,x,z))return false;
   // Neither of the low footbridges has headroom for a seated visitor.
   if(z< -12760&&Math.abs(x+1576.4-(z+12770)*.349)<2.2)return false;
   if(z> -12714&&Math.abs(x+1567.3-(z+12712.3)*.376)<2.2)return false;
   return !(x< -1658.1&&x> -1662&&z>=-12778&&z< -12763.4)
 }
 function clear(x,z,a,n){
   const si=Math.sin(a),co=Math.cos(a),r=n===1?.58:1.09;
   for(let i=-2;i<=2;i++){
     const t=i*(n===1?.75:1.205),X=x+t*si,Z=z-t*co;
     if(!wet(X,Z)||!wet(X+r*co,Z+r*si)||!wet(X-r*co,Z-r*si))return false
   }
   return true
 }
 return {docks,outer,island,wet,clear}
}
function soloWorkMap(){return {"stops":[{"name":"软件园 D4 西门","x":-169.6,"y":0,"z":191.8,"a":0},{"name":"软件园 D 区庭院路口","x":-169.6,"y":0,"z":52,"a":0},{"name":"软件园 D 区北路口","x":-169.6,"y":0,"z":-88,"a":0},{"name":"软件园 D 区中路","x":-78.4,"y":0,"z":188,"a":3.14159},{"name":"软件园 D 区东路","x":16.5,"y":0,"z":158,"a":3.14159},{"name":"软件园南路 · 锦江绿道","x":-98,"y":0,"z":240,"a":-1.67489},{"name":"软件园 C 区东侧","x":-227,"y":0,"z":98,"a":3.1351},{"name":"软件园 C 区西侧","x":-519.16,"y":0,"z":93.35,"a":-0.01238},{"name":"软件园 B 区东侧","x":-338.03,"y":0,"z":-541.36,"a":3.12488},{"name":"软件园 A 区北侧","x":-539.96,"y":0,"z":-1196.16,"a":1.53988},{"name":"中欧中心","x":-456.61,"y":0,"z":380.68,"a":0.03296},{"name":"桂龙公园","x":-119.28,"y":0,"z":-268.33,"a":-1.53585},{"name":"马蹄莲桥北","x":145.23,"y":0,"z":288.76,"a":1.70671},{"name":"地铁天府五街站","x":-524.6,"y":0,"z":281.54,"a":-1.5639},{"name":"地铁天府三街站","x":-539.28,"y":0,"z":-745.03,"a":1.54529},{"name":"地铁世纪城站","x":-683.58,"y":0,"z":-1734.58,"a":1.55787},{"name":"地铁华府大道站","x":-592.01,"y":0,"z":1534.06,"a":-1.5708},{"name":"地铁孵化园站","x":-897.51,"y":0,"z":-3840.37,"a":-1.60187},{"name":"远大海湾云锦","x":195.19,"y":0,"z":517.48,"a":2.17025},{"name":"远大购物中心 A 馆","x":-404.75,"y":0,"z":1131.84,"a":-2.41304},{"name":"远大购物中心 B 馆","x":-513.41,"y":0,"z":1249.72,"a":1.54013},{"name":"蓝润置地广场","x":-653.44,"y":0,"z":1419.94,"a":0},{"name":"腾讯成都大厦","x":-1112.2,"y":0,"z":-740.01,"a":1.55233},{"name":"希顿国际广场","x":-682.17,"y":0,"z":-916.4,"a":-1.55609},{"name":"皇庭里夜市","x":-911.16,"y":0,"z":-1563.45,"a":-1.56654},{"name":"世纪城新国际会展中心","x":56.35,"y":0,"z":-1763.1,"a":-0.05628},{"name":"世纪城国际会议中心","x":-106.81,"y":0,"z":-2080,"a":3.14159},{"name":"成都 SKP 南街","x":-474.39,"y":0,"z":-2890.38,"a":-1.55434},{"name":"交子大道 · 天府双塔","x":-1067.09,"y":0,"z":-4549.81,"a":-0.00671},{"name":"成都高新好医生第一医院","x":1323.32,"y":0,"z":-2329.45,"a":-1.70564},{"name":"成都市第一人民医院","x":-2149.43,"y":0,"z":-5507.33,"a":-3.12528},{"name":"四川现代医院武侯院区","x":-7815.84,"y":0,"z":-10021.28,"a":-0.52603},{"name":"成都市第二人民医院庆云院区","x":1183.09,"y":0,"z":-13172.05,"a":-2.67085}],"meals":[[-184.57,309.84,"铁板炒面"],[-180.39,308.04,"肉蛋堡"],[-169.07,303.4,"蛋烘糕"],[-163.03,301.11,"蛋炒饭"],[-156.91,298.93,"云南米线"],[-142.59,294.45,"蛋烘糕"],[-137.25,293.02,"肉蛋堡"],[-130.17,291.3,"铁板炒面"],[-124,289.96,"蛋炒饭"],[-119.25,289.09,"云南米线"],[-911.032,-1596.144,"红油钟水饺"],[-863.032,-1596.144,"红糖冰粉"],[-919.032,-1617.744,"奶油蛋烘糕"],[-62.92,176.42,"奶油蛋烘糕"]]}}
function soloMotorMenu(){const {sin,cos,PI}=Math,menu={"catalog":[{"style":15,"price":699,"seats":1,"power":"pedal","range":0,"size":0,"color":2206109,"delivery":10},{"style":16,"price":2999,"seats":1,"power":"ev","range":3600,"size":2,"color":16159305,"delivery":10},{"style":35,"price":48800,"seats":4,"power":"gas","range":28000,"size":50,"color":14606296,"delivery":28},{"style":28,"price":219900,"seats":4,"power":"ev","range":28800,"size":73,"color":3381411,"delivery":55},{"style":27,"price":235500,"seats":4,"power":"ev","range":25360,"size":63,"color":5274045,"delivery":55},{"style":20,"price":256800,"seats":1,"power":"gas","range":12800,"size":15,"color":14366007,"delivery":55},{"style":21,"price":310800,"seats":1,"power":"gas","range":14800,"size":17,"color":3423306,"delivery":55},{"style":0,"price":399600,"seats":4,"power":"gas","range":28800,"size":50,"color":15396078,"delivery":55},{"style":3,"price":450000,"seats":2,"power":"gas","range":25600,"size":74,"color":12085307,"delivery":55},{"style":4,"price":499900,"seats":4,"power":"gas","range":27200,"size":65,"color":5468258,"delivery":55},{"style":30,"price":529800,"seats":4,"power":"ev","range":28400,"size":103,"color":16447209,"delivery":90},{"style":24,"price":962600,"seats":4,"power":"gas","range":30800,"size":76,"color":2107703,"delivery":90},{"style":26,"price":1098000,"seats":4,"power":"dual","range":40000,"size":75,"color":5003863,"delivery":150},{"style":2,"price":1493000,"seats":2,"power":"gas","range":22800,"size":68,"color":13911602,"delivery":150},{"style":7,"price":2438000,"seats":4,"power":"gas","range":28400,"size":62,"color":15789541,"delivery":150},{"style":29,"price":2988000,"seats":2,"power":"gas","range":21600,"size":80,"color":16174409,"delivery":150},{"style":5,"price":6739673,"seats":2,"power":"gas","range":21200,"size":78,"color":15309858,"delivery":150},{"style":25,"price":9860000,"seats":4,"power":"gas","range":28400,"size":76,"color":2106156,"delivery":150},{"style":11,"price":18000000,"seats":1,"power":"gas","range":16800,"size":650,"color":4678532,"delivery":150},{"style":6,"price":25000000,"seats":4,"power":"gas","range":29200,"size":66,"color":5266032,"delivery":150},{"style":31,"price":0,"seats":2,"power":"dual","range":20000,"size":55,"color":3443611,"delivery":10},{"style":1,"price":0,"seats":4,"power":"gas","range":25600,"size":50,"color":16366887,"delivery":10},{"style":8,"price":0,"seats":4,"power":"ev","range":16800,"size":240,"color":3239600,"delivery":10},{"style":9,"price":0,"seats":1,"power":"gas","range":12400,"size":120,"color":15573298,"delivery":10},{"style":10,"price":0,"seats":2,"power":"gas","range":18800,"size":70,"color":13060914,"delivery":10},{"style":12,"price":0,"seats":4,"power":"gas","range":26000,"size":62,"color":3230073,"delivery":10},{"style":13,"price":0,"seats":2,"power":"gas","range":22800,"size":68,"color":15068650,"delivery":10},{"style":14,"price":0,"seats":2,"power":"gas","range":18800,"size":90,"color":14497572,"delivery":10},{"style":22,"price":0,"seats":1,"power":"gas","range":13200,"size":100,"color":382662,"delivery":10},{"style":23,"price":0,"seats":1,"power":"gas","range":4800,"size":8,"color":13854756,"delivery":10},{"style":32,"price":0,"seats":1,"power":"ev","range":5600,"size":9,"color":2591160,"delivery":10},{"style":33,"price":0,"seats":1,"power":"ev","range":5600,"size":9,"color":13127478,"delivery":10},{"style":36,"price":0,"seats":1,"power":"ev","range":4560,"size":5.3,"color":3507373,"delivery":10},{"style":37,"price":0,"seats":3,"power":"ev","range":4880,"size":6.2,"color":11873841,"delivery":10},{"style":38,"price":0,"seats":1,"power":"ev","range":2640,"size":4.2,"color":16735546,"delivery":10}],"books":{"0":{"paint":[0,130,130,160,205,205,240,240,260,260,260,305],"stripe":[0,95,145,195,230],"rim":[0,230,365,495,625],"rubber":[0,275,375,530,385],"brakes":[0,375,665,1000],"bias":[0,50,50,50,50],"engine":[0,520,1275,2350],"wing":[0,405,755],"spring":[0,290,565],"wide":[0,375,930],"front":[0,150,375],"rear":[0,160,390],"exhaust":[0,140,295,550]},"1":{"paint":[0,75,75,95,120,120,140,140,155,155,155,180],"rubber":[0,160,220,310,225],"brakes":[0,220,390,585],"engine":[0,305,750,1375]},"2":{"paint":[0,250,250,310,390,390,465,465,505,505,505,590],"stripe":[0,180,280,380,450],"rim":[0,450,700,955,1205],"rubber":[0,535,730,1025,745],"brakes":[0,730,1290,1935],"bias":[0,100,100,100,100],"engine":[0,1010,2465,4540],"wing":[0,785,1460,2720],"spring":[0,560,1095],"wide":[0,730,1795],"front":[0,295,730],"rear":[0,310,755],"exhaust":[0,265,575,1065]},"3":{"paint":[0,140,140,170,215,215,255,255,275,275,275,325],"stripe":[0,100,155,210,245],"rim":[0,245,385,525,660],"rubber":[0,290,400,560,410],"brakes":[0,400,710,1060],"bias":[0,55,55,55,55],"engine":[0,555,1355,2495],"wing":[0,430],"spring":[0,310,600],"wide":[0,400,985],"front":[0,160,400],"rear":[0,170,415],"exhaust":[0,145,315,585]},"4":{"paint":[0,145,145,180,225,225,270,270,290,290,290,340],"stripe":[0,105,160,220,260],"rim":[0,260,405,550,695],"rubber":[0,310,420,590,430],"brakes":[0,420,745,1120],"bias":[0,55,55,55,55],"engine":[0,585,1425,2630],"wing":[0,455,845],"spring":[0,325,635]},"5":{"paint":[0,535,535,655,835,835,985,985,1070,1070,1070,1250],"stripe":[0,385,595,805,955],"rim":[0,955,1490,2025,2560],"rubber":[0,1130,1550,2175,1580],"brakes":[0,1550,2740,4110],"bias":[0,210,210,210,210],"engine":[0,2145,5240,9650],"wing":[0,1670,3095,5775],"spring":[0,1190,2325],"wide":[0,1550,3810],"front":[0,625,1550],"rear":[0,655,1610],"exhaust":[0,565,1220,2265]},"6":{"paint":[0,540,540,660,840,840,990,990,1080,1080,1080,1260],"stripe":[0,390,600,810,960],"rim":[0,960,1500,2040,2580],"rubber":[0,1140,1560,2190,1590],"brakes":[0,1560,2760,4140],"bias":[0,210,210,210,210],"engine":[0,2160,5280,9720],"wing":[0,1680,3120,5820],"spring":[0,1200,2340],"wide":[0,1560,3840],"front":[0,630,1560],"rear":[0,660,1620],"exhaust":[0,570,1230,2280]},"7":{"paint":[0,320,320,395,500,500,590,590,645,645,645,750],"stripe":[0,235,360,485,575],"rim":[0,575,895,1220,1540],"rubber":[0,680,930,1305,950],"brakes":[0,930,1650,2470],"bias":[0,125,125,125,125],"engine":[0,1290,3150,5805],"wing":[0,1005,1865],"spring":[0,715,1395],"wide":[0,930,2295],"front":[0,375,930],"rear":[0,395,965],"exhaust":[0,340,735,1360]},"8":{"paint":[0,75,75,95,120,120,140,140,155,155,155,180],"rubber":[0,160,220,310,225],"brakes":[0,220,390,585],"engine":[0,305,750,1375]},"9":{"paint":[0,75,75,95,120,120,140,140,155,155,155,180],"rubber":[0,160,220,310,225],"brakes":[0,220,390,585],"engine":[0,305,750,1375]},"10":{"paint":[0,75,75,95,120,120,140,140,155,155,155,180],"rubber":[0,160,220,310,225],"brakes":[0,220,390,585],"engine":[0,305,750,1375]},"11":{"paint":[0,540,540,660,840,840,990,990,1080,1080,1080,1260],"brakes":[0,1560,2760,4140],"engine":[0,2160,5280,9720]},"12":{"paint":[0,75,75,95,120,120,140,140,155,155,155,180],"rubber":[0,160,220,310,225],"brakes":[0,220,390,585],"engine":[0,305,750,1375]},"13":{"paint":[0,75,75,95,120,120,140,140,155,155,155,180],"rubber":[0,160,220,310,225],"brakes":[0,220,390,585],"engine":[0,305,750,1375]},"14":{"paint":[0,75,75,95,120,120,140,140,155,155,155,180],"rubber":[0,160,220,310,225],"brakes":[0,220,390,585],"engine":[0,305,750,1375]},"15":{"paint":[0,10,10,15,15,15,20,20,20,20,20,25],"stripe":[0,10,10],"rim":[0,20,30],"rubber":[0,25,30,45],"brakes":[0,30,55]},"16":{"paint":[0,30,30,35,45,45,55,55,60,60,60,70],"stripe":[0,20,35],"rim":[0,55,85],"rubber":[0,65,85,120],"brakes":[0,85,150],"engine":[0,120,290]},"20":{"paint":[0,105,105,130,165,165,190,190,210,210,210,245],"stripe":[0,75,115],"rim":[0,185,290],"rubber":[0,220,300,425],"brakes":[0,300,535,800],"engine":[0,420,1025,1885]},"21":{"paint":[0,115,115,140,180,180,210,210,230,230,230,270],"stripe":[0,85,130],"rim":[0,205,320],"rubber":[0,245,335,465],"brakes":[0,335,590,880],"engine":[0,460,1125,2070]},"22":{"paint":[0,75,75,95,120,120,140,140,155,155,155,180],"rubber":[0,160,220,310,225],"brakes":[0,220,390,585],"engine":[0,305,750,1375]},"23":{"paint":[0,75,75,95,120,120,140,140,155,155,155,180],"rubber":[0,160,220,310],"brakes":[0,220,390,585],"engine":[0,305,750,1375]},"24":{"paint":[0,205,205,250,315,315,370,370,405,405,405,475],"stripe":[0,145,225,305,360],"rim":[0,360,565,765,970],"rubber":[0,430,585,820,595],"brakes":[0,585,1035,1555],"bias":[0,80,80,80,80],"engine":[0,810,1980,3645],"wing":[0,630,1170],"spring":[0,450,880],"wide":[0,585,1440],"front":[0,235,585],"rear":[0,250,610],"exhaust":[0,215,460,855]},"25":{"paint":[0,540,540,660,840,840,990,990,1080,1080,1080,1260],"stripe":[0,390,600,810,960],"rim":[0,960,1500,2040,2580],"rubber":[0,1140,1560,2190,1590],"brakes":[0,1560,2760,4140],"bias":[0,210,210,210,210],"engine":[0,2160,5280,9720],"wing":[0,1680,3120],"spring":[0,1200,2340],"wide":[0,1560,3840],"front":[0,630,1560],"rear":[0,660,1620],"exhaust":[0,570,1230,2280]},"26":{"paint":[0,215,215,265,335,335,395,395,435,435,435,505],"stripe":[0,155,240,325,385],"rim":[0,385,600,815,1035],"rubber":[0,455,625,875,635],"brakes":[0,625,1105,1660],"bias":[0,85,85,85,85],"engine":[0,865,2115,3895],"wing":[0,675,1250],"spring":[0,480,940],"wide":[0,625,1540],"front":[0,250,625],"rear":[0,265,650],"exhaust":[0,230,495,915]},"27":{"paint":[0,100,100,120,155,155,185,185,200,200,200,235],"stripe":[0,70,110,150,180],"rim":[0,180,280,380,480],"rubber":[0,210,290,405,295],"brakes":[0,290,510,770],"bias":[0,40,40,40,40],"engine":[0,400,980,1805],"wing":[0,310,580,1080],"spring":[0,225,435],"wide":[0,290,715],"front":[0,115,290],"rear":[0,120,300]},"28":{"paint":[0,95,95,120,150,150,180,180,195,195,195,225],"stripe":[0,70,110,145,170],"rim":[0,170,270,365,465],"rubber":[0,205,280,395,285],"brakes":[0,280,495,740],"bias":[0,40,40,40,40],"engine":[0,385,945,1745],"wing":[0,300,560,1045],"spring":[0,215,420],"wide":[0,280,690],"front":[0,115,280],"rear":[0,120,290]},"29":{"paint":[0,355,355,435,555,555,655,655,715,715,715,835],"stripe":[0,260,395,535,635],"rim":[0,635,990,1350,1705],"rubber":[0,755,1030,1445,1050],"brakes":[0,1030,1825,2735],"bias":[0,140,140,140,140],"engine":[0,1430,3490,6425],"wing":[0,1110,2060,3845],"spring":[0,795,1545],"wide":[0,1030,2540],"front":[0,415,1030],"rear":[0,435,1070],"exhaust":[0,375,815,1505]},"30":{"paint":[0,150,150,185,235,235,275,275,300,300,300,350],"stripe":[0,110,165,225,265],"rim":[0,265,415,570,720],"rubber":[0,315,435,610,445],"brakes":[0,435,770,1150],"bias":[0,60,60,60,60],"engine":[0,600,1470,2705],"wing":[0,470,870],"spring":[0,335,650],"wide":[0,435,1070],"front":[0,175,435],"rear":[0,185,450]},"31":{"paint":[0,75,75,95,120,120,140,140,155,155,155,180],"rubber":[0,160,220,310,225],"brakes":[0,220,390,585],"engine":[0,305,750,1375]},"32":{"paint":[0,75,75,95,120,120,140,140,155,155,155,180],"rubber":[0,160,220,310],"brakes":[0,220,390,585],"engine":[0,305,750,1375]},"33":{"paint":[0,75,75,95,120,120,140,140,155,155,155,180],"rubber":[0,160,220,310],"brakes":[0,220,390,585],"engine":[0,305,750,1375]},"35":{"paint":[0,75,75,95,120,120,140,140,155,155,155,180],"stripe":[0,55,85,115,135],"rim":[0,135,215,290,365],"rubber":[0,160,220,310,225],"brakes":[0,220,390,585],"bias":[0,30,30,30,30],"engine":[0,305,750,1375],"wing":[0,240],"spring":[0,170,330]},"36":{"paint":[0,75,75,95,120,120,140,140,155,155,155,180],"rubber":[0,160,220,310],"brakes":[0,220,390,585],"engine":[0,305,750,1375]},"37":{"paint":[0,75,75,95,120,120,140,140,155,155,155,180],"rubber":[0,160,220,310],"brakes":[0,220,390,585],"engine":[0,305,750,1375]},"38":{"paint":[0,75,75,95,120,120,140,140,155,155,155,180],"rubber":[0,160,220,310],"brakes":[0,220,390,585],"engine":[0,305,750,1375]}},"finishes":[null,15789026,2304306,9014928,11216936,14721859,4560780,2182534,7559304,14061976,6386758,13132338],"skipFee":100,"taxiKinds":[{"name":"快车","style":1,"base":10,"km":2.1,"minute":0.4},{"name":"专车","style":24,"base":15,"km":2.8,"minute":0.65},{"name":"豪华专车","style":25,"base":28,"km":4.4,"minute":1.6}],"stops":[["shop","软件园 C 区河畔",-249.6,272.94,1.532354,null,null],["dealer","天府车行",-169.6,215.5,0,null,null],["charge","环球中心 E5",-744.7,-3167.3,-0.2,null,null],["charge","远大 A 馆",-534.6,1050.42,0.026,null,null],["fuel","天府五街南",-592.9,454.5,3.122,null,null],["charge","软件园快充",-169.4,150.6,0,null,null],["fuel","软件园南区",-172.8,245.1,3.142,null,null],["charge","岳华",-5991.3,-4095.4,1.339,"n9184278490",null],["dealer","空港",-11670.2,-6587.3,2.109,"n10304961973",null],["shop","贝赛",-6905,-6077.2,0.267,"n13230408878",null],["shop","凌奥",-5979.6,-9309.7,0.77,"n12606287696",null],["shop","金雁路",-7091.4,-12953.4,-0.061,"n12466796689",null],["charge","腾跃龙华",-6126.6,-12097.6,-2.901,"n9976832977",null],["dealer","成都西",-9845.9,-14770.2,1.885,"n10899738218",null],["shop","中和钰程",1007.9,-2482.3,1.571,"n12504661549",null],["fuel","长城",-4634.6,-4475.5,2.366,"n11107718912",null],["charge","交子",-841.4,-5846.4,1.557,"n3070069509",null],["shop","精典南站",28.6,-8226.9,-1.606,"n12618141515",null],["fuel","龙泉驿",16433.7,-138.3,-2.405,"n12529519471",null],["shop","卧龙街",17690.6,-2946,2.689,"n12523065672",null],["charge","天府广场",-839.2,-12320.1,1.576,"n3092055783",null],["charge","蓉城",-2355.2,-13393.2,2.043,"n11701408554",null],["fuel","南一环",-112,-10238.6,1.562,"n4693610125",null],["shop","锦东路",2643.6,-10993.8,0.496,"n12555860660",null],["shop","万年路",4184.2,-12563,-0.493,"n12556414641",null],["shop","和集",-3501,-17260.5,0.784,"n12598565561",null],["shop","城北养护",-367.6,-17824.1,-1.567,"n12620666714",null],["shop","腾达",2673.4,-17274.8,1.57,"n12623431471",null],["charge","城东",4928.8,-11828.9,2.203,"n9170768692",null],["shop","通川",5216.8,-12017.1,-2.8,"n12558583549",null],["shop","勒芒",6684.8,-13444.7,-2.412,"n12558534489",null],["charge","空港西",-9595.3,-7177.3,0.649,"w1112295259",null],["dealer","高新",-3716.7,-5993.8,0.853,"w1363836881",null],["fuel","城南",-3855.7,-7558,2.073,"w475875787",null],["fuel","金晖",2216.7,-6333.2,-1.916,"w778611270",null],["dealer","三圣",3832.1,-5146.9,-3.002,"w778589746",null],["fuel","桂溪",169.5,-8571.9,-0.055,"w1362838447",null],["fuel","三圣",4225,-8809.1,-2.335,"w1357713168",null],["fuel","龙泉",7511.7,-7320.9,2.082,"w1358038188",null],["fuel","杜甫",-5120.1,-12048.8,3.114,"w1089046970",null],["fuel","万福",-543.5,-15164.6,2.529,"w1272169039",null],["fuel","府青路",2202.3,-15547.5,-2.527,"w1344326195",null],["dealer","金府",-3345.7,-18130.8,-2.199,"w266558701",null],["fuel","兴华",-1567.5,-16894.6,-3,"w1360889469",null],["fuel","槐树店",5120.8,-11807,-1.396,"w1356926273",null],["fuel","崔家店",5908.4,-14252.7,0.025,"w1363480860",null],["dealer","北湖",7531.6,-18424,-2.705,"w1366218727",null],["fuel","同乐",9820,-19594.2,2.776,"w1366243517",null],["fuel","顺驰",10787.1,-17484.6,0.184,"w873421665",null],["fuel","高新成通",-460.59,2631.54,-0.0261,"w1385062963",1],["fuel","华兴",-562.41,3666.32,1.42048,null,1],["fuel","海昌路",641.22,4559.03,1.57318,"n9719600698",1],["fuel","正兴石油",-2793.62,10120.9,-2.94176,"w1284121493",1],["fuel","保水路",2656.56,13157.49,1.37456,"w1283252882",1],["fuel","经开区南六路",10067.01,690.22,2.35783,"w1242868276",1],["fuel","成仁路",-2342.82,11254.32,-0.35399,"r20086463",1],["charge","南湖公园",-2285.59,4381.91,1.43474,"n9072708546",1],["charge","广福",-594.53,6880.54,-1.12333,"n9569270785",1],["charge","水韵路",-514.53,7876.91,1.99889,"n13433620061",1],["charge","麓镇",1608.27,6112.54,1.7865,"n9128420826",1],["charge","红石公园西",-1651.35,8608.08,-3.10141,"n13454367178",1],["shop","天祥街",1629.9,-12914.8,0.641,null,null],["shop","南站西路",-3680.3,-6025.4,0.853,null,null],["shop","锦江大道",4152.5,-4993,-1.38,null,null],["shop","蓝谷地",4841,-7035.6,2.365,null,null],["wash","龙灯山路一段",-868.16,3291.4,-0.91824,null,null],["wash","兴隆街",1474.23,-877.43,-2.13466,null,null],["wash","盛安街",-2682.82,-1974.9,-1.57017,null,null],["wash","万东南三路",1026.3,5729.3,-3.12787,null,null],["wash","天和西三街",-575.95,-7011.49,3.11291,null,null],["wash","通源街",3547.32,-10462.23,2.35845,null,null],["wash","人民南路四段",-815.86,-9700.54,-0.02565,null,null],["wash","北站东一路",117.88,-16511.24,0.00507,null,null],["wash","腾飞路",-8434.05,606.84,2.13293,null,null],["wash","蜀蓉路",-4591.95,-16256.19,0.82057,null,null],["wash","抚琴西路南二巷",-3618.51,-15030.09,0.49361,null,null]]},{taxiKinds}=menu;
function fare(tier,distance){
 const k=taxiKinds[tier],km=distance/1000;
 return Math.round(k.base+km*k.km+distance/16/60*k.minute);
}
function repairFee(spec,hp){
 const wear=Math.max(0,100-hp)/100;
 if(wear===0)return 0;
 const full=Math.min(8800,560+Math.sqrt(spec.price||120000)*5.7);
 return Math.min(5000,Math.ceil((spec.price>0&&spec.price<4000?16:95)+wear*full));
}
function refill(spec,fuel,kind,limit=100){
 if(!spec.range||spec.power==='pedal'||(kind!=='fuel'&&kind!=='charge')||
   spec.power==='gas'&&kind!=='fuel'||spec.power==='ev'&&kind!=='charge')return null;
 const add=Math.min(limit,100-fuel);
 if(add<=0)return null;
 const price=kind==='fuel'?7.68:1.68;
 return {add,cost:Math.ceil(price*spec.size*add/100)};
}
function fitParts(book,request){
 if(!book||!request||typeof request!=='object'||Array.isArray(request))return null;
 const result={};
 for(const id of Object.keys(request)){
   const i=request[id];
   if(!Object.hasOwn(book,id)||!Number.isSafeInteger(i)||i<0||i>=book[id].length)return null;
   if(i)result[id]=i
 }
 return result
}
function partBill(book,current,next){
 let price=0,count=0;
 for(const id of Object.keys(book)){
   if((next[id]||0)===(current?.[id]||0))continue;
   price+=book[id][next[id]||0];count++
 }
 return {price,count}
}
function front(site){
 const i=site.id,origin=site.a,si=sin(origin),co=cos(origin);
 const radius=i===17?3.62:i===0?4.5:4.32;
 // Signed setbacks along the curb keep the lane clear of fixed lamps,
 // tree trunks and plaza edges represented by the client scenery.
 const offset=({14:1.9,26:-3.65,72:5.8,74:-1.65})[i]??0;
 const depth=i===17?7.18:i===30?8.9:i===0||i===14?8.42:9.74;
 const x0=site.x+si*offset,z0=site.z-co*offset;
 const a=origin+PI*.5;
 const doorX=x0+si*radius+co*radius,doorZ=z0-co*radius+si*radius;
 return {x:x0+si*radius+co*(radius+depth*.5),z:z0-co*radius+si*(radius+depth*.5),
   y:0,a,x0,z0,doorX,doorZ,radius,depth}
}
function approach(site){
 const f=site.front??front(site);
 return {x:f.x0,y:0,z:f.z0,a:site.a}
}
function bay(site){return site.front??front(site)}
function waypoints(site){
 const f=bay(site),out=[approach(site)];
 for(let i=1;i<8;i++){
   const step=PI*i/16,a=site.a+step;
   out.push({x:f.x0+f.radius*(cos(site.a)-cos(a)),z:f.z0+f.radius*(sin(site.a)-sin(a)),y:0,a})
 }
 out.push({x:f.doorX,y:0,z:f.doorZ,a:f.a},{x:f.x,y:0,z:f.z,a:f.a});
 return out
}
return {...menu,fare,repairFee,refill,fitParts,partBill,front,waypoints}}
