// Reuse the challenge rigs and hit surfaces at street scale. Cast targets,
// health, attack times and the shared siege clock come from the room.
const BossView=(()=>{
 const frame=M();
 // A strip of sacrificial cladding attached to each existing facade. Its
 // local debris is cosmetic, never a projectile, roadblock or player action.
 const walls=[
   [53,240.58,6,0,222],[-173.5,-2080,9,PI/2,270],[-823.4,-3104,2.8,PI/2,236],
   [-874.6,-4615.6,8,.013,332],[-1017.5,-11822,8,1.546],[-843,-12734.5,12,PI-.025]
 ];
 const names={web:'绒夜蛛后',moth:'金翅 · 短路',ram:'铁蹄 · 路障',shell:'炽钳 · 岩炉',king:'渊冠 · 沉钟',dragon:'烬羽 · 天龙'};
 // Negative camp numbers identify marching waves. Keep their rigs independent
 // of the permanent bounty map, including its respawn and rage clocks.
 const invaders=['web','moth','ram','shell','king','dragon'].map((type,i)=>
   ({lv:i+1,mode:2,waves:[type],wave:0,invading:true}));
 function sync(n,meta){
   const [index,role,top,height,air,until,wind,x,z,r,line,aims,facadeY]=meta;
   const s=index<0?invaders[-index-1]:BossAtlas.sites[index];
   if(!s)return;
   const type=role===1?s.waves[s.wave]:n.kind;
   if(n.bounty!==s||n.type!==type){
     n.bounty=s;n.role=role;n.type=type;n.top=top;n.height=height;
     n.captain=!!role;n.dragon=type==='dragon';n.giant=role===1&&!n.dragon;
     n.name='LV.'+s.lv+' '+(role===1?names[type]:s.name);
     if(n.giant||n.dragon)n.radius=height*(n.dragon?.29:.43)
   }
   n.phase=n.hp<top*.5?2:1;
   n.cast=until?{until,x,z,r,wind,line,aims,facadeY}:null;
   n.windTotal=(wind||900)/1000;
   if(n.role===1&&s.mode===1){
     const wall=walls[index];
     if(wall)n.ta=atan2(wall[0]-n.x,wall[1]-n.z)
   }
 }
 function debris(p,tint,scale){
   ring(p,scale,tint,.32);
   for(let i=0;i<12;i++)spark(p,rr(1.7,5.5),i%3?0x81766a:tint)
 }
 function beam(n,end,color,width=.1){
   const origin=n.dragon?DragonArt.muzzle(n):enemyCenter(n);
   trace(origin,end,color,.18,width);trace(origin,end,0xffecd3,.12,width*.36)
 }
 // The fixed telegraph and the local path use the street clock. A reply
 // that gets queued late must not move the player back into the blast.
 const receivers=new WeakMap();
 function receiver(){
   const me=Online.me;
   if(!me||Online.nodeHits!==true||Online.arena||!Online.connected)return;
   if(!receivers.has(me))receivers.set(me,{poses:[],answers:new Map()});
   return receivers.get(me)
 }
 function sample(t){
   const poses=receiver()?.poses;
   if(!poses||!player)return;
   const last=poses.at(-1);
   if(last&&t>=last.t&&t-last.t<12)return;
   if(last&&(t<last.t||t-last.t>250))poses.length=0;
   poses.push({x:player.x,y:player.y,z:player.z,t});
   while(poses.length>2&&poses[1].t<t-900)poses.shift()
 }
 function footpoint(poses,at){
   const now=Online.serverNow;
   if(!poses.length||at>=now)return player;
   let b=player,end=now;
   for(let i=poses.length-1;i>=0;i--){
     const a=poses[i];
     if(a.t>at){b=a;end=a.t;continue}
     if(end-a.t>250||hypot(a.x-b.x,a.y-b.y,a.z-b.z)>9)return player;
     const u=(at-a.t)/(end-a.t||1);
     return {x:mix(a.x,b.x,u),y:mix(a.y,b.y,u),z:mix(a.z,b.z,u)}
   }
   return player
 }
 function inside(m,p){
   if(abs(m.y-p.y)>3.6)return false;
   if(m.aims)return m.aims.some(([x,z])=>hypot(x-p.x,z-p.z)<=m.r);
   if(!m.line)return hypot(m.x-p.x,m.z-p.z)<=m.r;
   const [x,z,b,d]=m.line,dx=b-x,dz=d-z;
   const k=clamp(((p.x-x)*dx+(p.z-z)*dz)/(dx*dx+dz*dz||1),0,1);
   return hypot(p.x-x-dx*k,p.z-z-dz*k)<=m.r
 }
 function exposed(m,p){
   if(!inside(m,p)||RaceProtection.inside(p)||obAt(p.x,p.y+.72,p.z,.08,.38,.03))return false;
   const [x,y,z]=m.origin;
   if(RaceProtection.line({x,y,z},p))return false;
   // Use the played scene, including collapsed buildings and intact walls.
   // People, vehicles, leaves and non-solid decoration do not shield a hit.
   const from=V(x,y+.97,z),ray=V(p.x,p.y+1.05,p.z).sub(from),length=ray.length();
   return length<.2||scanRay(from,ray.normalize(),length,false,true,
     o=>!o.solid&&!o.roadLow&&!o.lowSolid,true).d>=length-.12
 }
 function review(m){
   if(m.event==null)return true;
   const s=receiver();
   if(!s||!Number.isSafeInteger(m.event)||m.event<1)return false;
   const now=Online.serverNow;
   for(const [event,v] of s.answers)if(now-v.at>1800)s.answers.delete(event);
   const prior=s.answers.get(m.event);
   if(prior){
     if(m.retry&&!prior.resent){prior.resent=true;Online.send(prior.reply)}
     return false
   }
   if(m.retry||!player||!Number.isFinite(m.at)||!Array.isArray(m.origin))return false;
   const me=Online.me,ok=me.hp>0&&!me.ride&&!me.activity&&exposed(m,footpoint(s.poses,m.at));
   const reply={t:'field.blastAck',event:m.event,hit:ok?1:0};
   s.answers.set(m.event,{reply,at:now});
   Online.send(reply);
   return true
 }
 function blast(n,m){
   // A newly arrived unit may have no render rig yet. Its authoritative
   // footprint is complete, so adjudicate even before the next field.s.
   if(!review(m)||!n?.bounty)return;
   const end=V(m.x,m.y+.12,m.z),tint=n.dragon?0xff7432:fauna[n.kind][10];
   if(m.aims){
     for(const [x,z] of m.aims){
       const ground=V(x,.13,z);
       beam(n,ground,tint,.22);
       trace(V(x,9,z),ground,tint,.28,.44);
       debris(ground,tint,m.r);
       ring(ground,m.r*.61,0xffde90,.52)
     }
     if(n.dragon)n.breath=.72;
     if(m.aims.some(([x,z])=>hypot(player.x-x,player.z-z)<19))sfx('bonk',.46);
     return
   }
   if(n.role===1)beam(n,end,tint,.21);
   if(n.dragon)n.breath=.7;
   if(m.line){
     const [x,z,u,v]=m.line;
     if(n.type==='ram')n.dash=.62;
     for(let i=0;i<=5;i++){
       const pos=V(mix(x,u,i*.2),m.y+.2,mix(z,v,i*.2));
       if(n.type==='moth'&&i%2===0)beam(n,pos,0x86f4ff,.094);
       if(n.dragon)beam(n,pos,0xff7629,.32);
       ring(pos,m.r*.65,tint,.31)
     }
   }
   debris(end,tint,m.r);
   const d=hypot(player.x-m.x,player.z-m.z);
   if(d<22)sfx('bonk',.44*(1-d/28))
 }
 function siege(n,clock){
   const s=n.bounty,wall=walls[s.id];
   if(!wall||wall[4]!=null&&!parcels[wall[4]]?.active)return;
   const age=max(0,clock-s.stamp),cycle=floor(age/3400),part=age%3400;
   const [x,z,y,a]=wall,idx=cycle%4,offset=(idx-1.5)*1.03;
   if(part<900){n.windTotal=.9;n.wind=.9-part/1000}
   const fx=x+cos(a)*offset,fz=z-sin(a)*offset;
   if(part>=900&&part<1340&&n.scar!==cycle){
     n.scar=cycle;
     const p=V(fx,y,fz);beam(n,p,fauna[n.kind][10],.18);debris(p,0xff9b46,3.3)
   }
   n.siege={cycle,part}
 }
 function animate(n,dt,step){
   const clock=Online.serverNow;
   if(n.cast&&n.cast.facadeY==null)sample(clock);
   if(n.dash||n.turn){n.dash=max(0,n.dash-dt);n.turn=n.dash>0}
   n.wind=n.cast?max(0,(n.cast.until-clock)*.001):0;
   if(n.dragon){
     n.breath=max(0,(n.breath||0)-dt);
     DragonArt.advance(n,dt,step/max(.001,dt),0,0)
   }
   n.siege=null;
   if(n.role===1&&n.bounty.mode===1)siege(n,clock)
 }
 function facade(n){
   const {cycle,part}=n.siege,stage=cycle%4,[x,z,y,a]=walls[n.bounty.id];
   if(part>270&&part<900){
     const u=(stage-1.5)*1.03,src=enemyCenter(n),q=(part-270)/630;
     const dx=x+u*cos(a)-src.x,dy=y-src.y,dz=z-u*sin(a)-src.z,arc=sin(q*PI)*2.7;
     const size=.27+.34*q;
     trs(frame,src.x+dx*q,src.y+dy*q+arc,src.z+dz*q,1,1,1);
     model(frame,0,0,0,size,size,size,fauna[n.kind][10],7,0,sim*8,sim*4,hides);
     model(frame,-dx*.035,-dy*.035,-dz*.035,.13,hypot(dx,dy,dz)*.072,.13,0xffcc83,7,
       atan2(dx,dz),atan2(hypot(dx,dz),dy))
   }
   trs(frame,x,y,z,1,1,1,a);
   const fall=clamp((part-900)/1050);
   for(let i=0;i<4;i++){
     const u=(i-1.5)*1.03;
     const cracked=i<stage||i===stage&&part>=900;
     if(!cracked)continue;
     model(frame,u,0,.02,1.06,1.53,.11,0x241c23);
     model(frame,u,.32,.11,.09,.87,.05,0xff8943,7,0,0,.59);
     model(frame,u-.13,-.2,.11,.08,.66,.05,0xfe7737,7,0,0,-.35);
     if(i!==stage||fall>=1)continue;
     for(let j=0;j<7;j++){
       const dx=sin(j*19+i*5),k=.25+abs(dx)*.15;
       model(frame,u+dx*fall*1.89,(.68-j*.19)+fall*(2.3-j*.27)-fall*fall*y,
         .12+fall*(1.6+.3*j),k,k*.65,.18,j%2?0x756861:0x948979,0,fall*j,fall*4,fall*8)
     }
     for(let j=0;j<5;j++){
       const w=.32+fall*(1.35+.12*j);
       model(frame,u+sin(j*3.8)*w*.51,fall*(j*.63+.76),.33+fall,w,w*.73,w*.58,0x5c514d,0,0,fall,fall*j,hides)
     }
   }
 }
 function draw(n){
   if(n.siege)facade(n);
   if(n.cast?.facadeY!=null&&n.wind>0){
     // Aim at the actual facade. Only attacks on players get a red ground zone.
     const {x,z,facadeY}=n.cast,q=clamp(1-n.wind/n.windTotal);
     const from=n.dragon?DragonArt.muzzle(n):enemyCenter(n);
     const u=q*q,dx=x-from.x,dz=z-from.z;
     trs(frame,from.x+dx*u,mix(from.y,facadeY,u)+sin(PI*u)*1.5,from.z+dz*u,1,1,1);
     const size=.17+q*.44;
     model(frame,0,0,0,size,size,size,0xffa039,7,sim*6,sim*4,0,hides);
     model(frame,0,0,0,size*.54,size*1.6,size*.54,0xffeda4,7,sim*3,sim*5,sim*3)
   }else if(n.cast&&n.wind>0){
     const {x,z,r,line,aims}=n.cast;
     const progress=clamp(1-n.wind/n.windTotal),pieces=n.role===1?24:12;
     const y=floorAt(x,.58,z,.23);
     if(line){
       const [a,b,u,v]=line,len=hypot(u-a,v-b),angle=atan2(u-a,v-b);
       trs(frame,a,Number.isFinite(y)?y+.09:.09,b,1,1,1,angle);
       for(const sign of [-1,1]){
         model(frame,sign*r,0,len*.5,.13,.1,len,0xffb85c,7);
         model(frame,sign*r,.04,len*progress*.5,.19,.13,len*progress,0xff5031,7)
       }
       for(let j=0;j<5;j++)model(frame,0,.02,len*(j+.5)*.2,.17,.086,len*.098,0xff8354,7);
     }
     for(const [u,v] of aims||[[x,z]]){
       const ground=aims?floorAt(u,.58,v,.23):y;
       trs(frame,u,Number.isFinite(ground)?ground+.09:.09,v,1,1,1,0);
       for(let j=0;j<pieces;j++){
         const a=TAU*j/pieces;
         model(frame,r*sin(a),0,r*cos(a),r*5.48/pieces,.082,.12,j<pieces*progress?0xff5533:0xffbc58,7,a)
       }
       if(aims){
         for(let i=0;i<4;i++)model(frame,0,.065,0,1.42+progress*1.3,.075,.125,0xff6234,7,PI*i*.25);
         model(frame,0,2.8*(1-progress)+.08,0,.38,.74,.38,0xffb848,7,sim*4,.785,.785)
       }
     }
   }
   if(n.dragon)DragonArt.draw(n);else beast(n)
 }
 function marks(n,c){
   const s=n.bounty;
   if(!s||!n.role||n.spawn>.28)return;
   const q=n.cast;
   if(q?.aims&&n.wind>0&&!vehicle&&abs(player.y)<3.6&&q.aims.some(([x,z])=>hypot(player.x-x,player.z-z)<q.r+.03)){
     // In first person the ring underfoot may be entirely out of view.
     const text=window.parkLanguage.en?'Sprint out':'冲刺躲避';
     healthMark(W*.5,H*.675,min(140,W*.38),n.wind/n.windTotal,'#ff9362',text+'  '+n.wind.toFixed(1)+'s',true)
   }
   const dist=round(hypot(c.x-n.x,c.z-n.z));
   const high=n.dragon?1.45:1.13;
   const p=projected(n.x,n.y+n.height*high+.37,n.z);
   const mid=projected(n.x,n.y+n.height*.51,n.z);
   if(!p.in&&!mid.in)return;
   const hue=n.wind>0?'#ff946a':n.stop>Online.serverNow?'#94dfff':n.role===1?'#ffda80':'#ffc889';
   const w=min(W*.36,touchUI?138:174),px=p.in?p.x:mid.x;
   const shift=n.dragon&&s.mode===2&&W>475?(px<W*.56?1:-1)*(w*.55+35):0;
   const left=clamp(px+shift,w/2+8,W-w/2-8);
   const top=clamp(p.in?p.y:mid.y-H*.25,touchUI?72:92,H-75);
   const rage=s.rage&&s.mode===2?ceil(s.rage-(Online.serverNow-s.stamp)/1000):null;
   const stage=rage==null?'':rage>0?'  狂暴 '+rage+'s':'  狂暴回血';
   healthMark(left,top,w,n.hp/n.top,hue,n.name+stage,true);
   let action=s.mode===1?'破坏中':s.mode===2?(n.wind>0?(n.cast?.aims?'躲红圈！':'躲开！'):'交战中'):'';
   if(s.invading){
     if(n.cast?.facadeY!=null)action=window.parkLanguage.en?'Attacking building':'正在攻楼';
     else if(!n.cast)action=window.parkLanguage.en?'Advancing':'向园区推进'
   }
   if(!action&&n.role===1)action='靠近或攻击开战';
   worldText((action?action+' · ':'')+dist+' m · '+n.hp+'/'+n.top,left,top+21,hue,11)
 }
 return {sync,animate,draw,marks,blast}
})();
