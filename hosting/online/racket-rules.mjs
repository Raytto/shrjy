// Physics in court metres. Side +1 plays from +Z, side -1 sees both axes
// reversed. The city client and the room run this same code at 240 Hz.
export function racketRules(){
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
 function inside(c,p,tol=0){
   if(!c||!(abs(p.y)<=.94+tol))return false;
   const dx=p.x-c.x,dz=p.z-c.z;
   if(c.table)return hypot(dx,dz)<=3.24+tol;
   return abs(dx*cos(c.a)-dz*sin(c.a))<=(c.id<2?7.58:7.98)+tol&&abs(dx*sin(c.a)+dz*cos(c.a))<=16.08+tol
 }
 function create(table,n=1,cpu=true){
   const s={table:!!table,n:[1,2,3].includes(n)?n:1,cpu:!!cpu,clock:0,acc:0,seq:0,phase:'ready',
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
