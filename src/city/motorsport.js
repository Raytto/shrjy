// One static surface and a breakable side barrier per short span. Detail
// layers share the normal city batches and the deck's destruction handles.
const asphalt=0x626b75,ivory=0xfffcf1,red=0xe83939,navy=0x102238,steel=0x738696,mint=0x12d9b3;
const decals=[],kartWalls=[];
let stackedRubber;
// The low blue/white wall remains the physical bumper at all distances.
// The rings are tied to its individual sections, including breakage.
function tyreWall(c){
 if(!within(c.x,c.z,kart.bounds,46)||c.y>55)return;
 for(const {rail,x,z,dx,dz,n,colour} of kartWalls){
   if(rail.dead||(c.x-rail.x)**2+(c.z-rail.z)**2>31**2)continue;
   stackedRubber??=new Batch(new T.TorusGeometry(.215,.092,5,12).rotateX(HPI),1650,true,false,false);
   for(let i=0;i<n;i++)for(let level=0;level<3;level++){
     const X=x+dx*(i+.5),Z=z+dz*(i+.5),y=kart.level+.104+.196*level;
     stackedRubber.add(trs(m1,X,y,Z,1,.98,1),level===1?colour===ivory?0xd7e1e9:0x155197:colour)
   }
 }
}
function panel(p,b,width,tag,ext=.03,col=asphalt){
 const dx=b.x-p.x,dz=b.z-p.z,dh=b.y-p.y,L=hypot(dx,dz),co=dx/L,si=dz/L,
  x=(b.x+p.x)/2,z=(b.z+p.z)/2,y=(b.y+p.y)/2,a=-atan2(si,co),s=L+2*ext,h=tag==='kart'||tag==='legou'?.28:.65;
 const o=anchor(null,'bridge',x,y-h/2,z,abs(co)*s+abs(si)*width,h+abs(dh),abs(si)*s+abs(co)*width,col);
 o.top=y;o.deck=true;o.via=tag;roadProfile(o,co,si,s,width,h,dh/L);
 form(o,x,y-h/2,z,s*hypot(1,dh/L),h,width,col,1,a,0,atan2(dh,L),s*.18,width*.18);
 indexDeck({x,y,z,co,si,half:L*.5,width,grade:dh/L,below:false,ext,panels:[o]});
 return o
}
function strip(o,p,b,d,y,h,width,c,tex=0,solid=false){
 const x=p.x+d*cos(p.a),z=p.z+d*sin(p.a),dx=b.x+d*cos(b.a)-x,dz=b.z+d*sin(b.a)-z,dh=b.y-p.y;
 const X=x+dx*.5,Z=z+dz*.5,Y=p.y+dh*.5+y,L=hypot(dx,dz),a=-atan2(dz,dx);
 if(solid){
   o=anchor(null,'guardrail',X,Y,Z,abs(dx)+width,h+abs(dh),abs(dz)+width,c);
   o.fracture='metal';o.feature=o.raceRail=o.lowSolid=true;o.roadPiece='rail';
   roadProfile(o,dx/L,dz/L,L+.028,width,h,dh/L)
 }
 form(o,X,Y,Z,hypot(L,dh)+.036+width*abs(ang(p.a,b.a))*.57,h,width,c,tex,a,0,atan2(dh,L));
 return o
}
// The public road at Tianfu passes beneath the straight at Z=5064.
// The eastbound river circuit has its own apron north of the grid.
function* spans(q){
 const big=q===gp,w=q.width,wide=w+q.run,kerb=big?.88:.46;
 for(let i=1;i<q.path.length;i++){
   if(i%32===0)yield;
   const p=q.path[i-1],b=q.path[i],da=ang(p.a,b.a);
   const o=panel(p,b,2*wide+.4,q.key,.031+wide*abs(da)*.53);
   if(q===legou&&i%5===0)legouPier(p.x,p.y,p.z,p.a,8.38);
   const straight=p.s<q.length*.5?p.s:p.s-q.length;
   for(const side of [-1,1]){
     const pit=side===-1&&(big?straight> -111&&straight< -72||straight>56&&straight<95:
         q===legou?abs(straight)<16:straight> -19&&straight<22);
     const edge=w*side,outer=wide*side,kerbColor=i%2?red:ivory;
     strip(o,p,b,side*(w-kerb-.119),.018,.026,.156,ivory);
     if(pit)continue;
     strip(o,p,b,side*(w-kerb*.493),.027,.045,kerb,kerbColor);
     strip(o,p,b,edge+side*q.run*.5,.012,.019,q.run,abs(da)>.025?0xd1b486:big?0x237d70:0x428160);
     if(big){
       strip(o,p,b,edge+side*1.1,.032,.025,2.13,abs(da)>.023?0x298aa1:0x24716b);
       strip(o,p,b,edge+side*2.26,.038,.03,.12,ivory)
     }
     const h=big?1.03:.575;
     const colour=big?(i%8<4?navy:0x244b66):q===legou?(floor(i/3)%2?red:ivory):(floor(p.s/4)%2?0x166aba:ivory);
     const rail=strip(null,p,b,outer,h*.5,h,big?.49:.385,colour,0,true);
     if(!big&&q!==legou){
       const x=p.x+outer*cos(p.a),z=p.z+outer*sin(p.a),n=max(1,round(rail.ow/.62));
       kartWalls.push({rail,x,z,n,colour,dx:(b.x+outer*cos(b.a)-x)/n,dz:(b.z+outer*sin(b.a)-z)/n})
     }
     rail.via=q.key;
     strip(rail,p,b,outer,h+.034,.09,big?.508:.408,big?(i%9?mint:ivory):q===legou?navy:colour,7);
     if(big){
       const X=p.x+outer*cos(p.a),Z=p.z+outer*sin(p.a);
       form(rail,X,p.y+1.87,Z,.148,1.94,.142,steel);
       strip(rail,p,b,outer,2.64,.074,.103,steel);
       strip(rail,p,b,outer,1.82,.041,.063,steel);
       if(i%12===0){
         form(rail,X,p.y+4.1,Z,.119,6.18,.122,navy);
         form(rail,X,p.y+7.21,Z,.43,.44,2.79,steel,0,-p.a);
         form(rail,X-side*.108*cos(p.a),p.y+7.11,Z-side*.108*sin(p.a),.448,.27,2.56,0xeafffc,7,-p.a)
       }
     }
     if(abs(da)>.035&&side*da<0&&i%3===0){
       const X=p.x+(outer-side*.25)*cos(p.a),Z=p.z+(outer-side*.25)*sin(p.a),a=p.a+side*.49;
       form(rail,X,p.y+h+.795,Z,2.32,1.22,.127,navy,0,-a);
       for(const j of [-1,1])for(const k of [-1,1]){
         const xx=.49*j;
         form(rail,X+xx*cos(a),p.y+h+.795+k*.224,Z+xx*sin(a),.769,.198,.163,0xffcc38,7,-a,0,k*side*.78)
       }
     }
   }
   if(big&&p.y>.7){
     // Ground the embankment in the plain. The fill ends beneath the actual
     // destructible section and never introduces an invisible second deck.
     if(abs(p.x-34409)<23&&abs(p.z-5064)<18)continue;
     const dh=min(p.y,b.y)-.67;
     if(dh>0){
       const dx=b.x-p.x,dz=b.z-p.z,angle=atan2(dz,dx),len=hypot(dx,dz);
       const fill=anchor(null,'pillar',o.x,dh*.5,o.z,o.w,dh,o.d,0x86967b);
       roadProfile(fill,dx/len,dz/len,len+wide*abs(da),2*wide-.5,dh,0);
       form(fill,o.x,dh*.5,o.z,len+wide*abs(da)+.05,dh,2*wide-.5,0x86967b,48,-angle)
     }
   }
 }
}
function plaza(x,z,y,w,d,tag,c=0xaaadb1){
 return panel({x,y,z:z-d*.5},{x,y,z:z+d*.5},w,tag,0,c)
}
function startLine(q){
 const big=q===gp,w=q.width,x=q.ox,z=q.oz,y=q.level,h=big?5.86:3.64;
 const span=w+q.run+.53,board=piece(null,'sign',x,y+h,z,span*2,big?2.1:1.45,1.21,navy);
 for(const sign of [-1,1]){
   // Keep the kart pit opening passable on the east side of the gantry.
   const side=span*sign;
   const post=piece(null,'pillar',x+side,y+h/2,z,1.04,h,1.13,navy);
   form(post,x+side,y+h/2,z-.043,1.075,h,.905,q.accent,7);
   form(board,x,y+h+.04,z+sign*.597,span*1.99,big?1.96:1.28,.06,navy)
 }
 form(board,x,y+h+(big?1.06:.746),z,span*2.083,.143,1.276,q.accent,7);
 q.signals=[];
 const face=big?'天府国际赛道   /   TIANFU':'十陵   /   KARTING';
 banner(board,face,x,y+h,z-.652,span*1.52,big?1.67:1.12,PI,q.accent);
 banner(board,face,x,y+h,z+.652,span*1.52,big?1.67:1.12,0,q.accent);
 for(let i=-2;i<=2;i++){
   const a=piece(null,'sign',x+i*.737,y+h-(big?1.456:1.062),z-.03,.707,.618,.66,navy);
   const lamp={a,x:x+i*.737,y:y+h-(big?1.456:1.062),z:z-.381};
   q.signals.push(lamp);
   form(a,lamp.x,lamp.y,lamp.z,.34,.348,.11,0x3e262b)
 }
 const size=(w-.34)/(big?15:10);
 for(let j=0;j<3;j++)for(let i=-(big?15:10);i<(big?15:10);i++)
   form(board,x+(i+.5)*size,y+.046,z+(j-1)*size,size+.002,.027,size+.002,(i+j)%2===0?ivory:navy);
 for(let i=0;i<q.field;i++){
   const p=q.at(grid(q,i)),d=(i%2?1:-1)*min(2.5,q.width*.39),f=big?1.32:.99;
   const X=p.x+cos(p.a)*d,Z=p.z+sin(p.a)*d;
   form(board,X,p.y+.042,Z,2*f,.032,.144,ivory);
   for(const j of [-1,1])form(board,X+f*j,p.y+.042,Z-.61,.13,.032,1.29,ivory)
 }
}
function grid(q,i){return isKart(q)?-2.35-floor(i/2)*4.8-i%2*1.5:-5-floor(i/2)*8.85-i%2*1.83}
function guardRun(x,z,X,Z,h,col,cap){
 const a={x,y:h,z,a:0},b={x:X,y:h,z:Z,a:0};
 const rail=strip(null,a,b,0,.412,.824,.34,col,0,true);
 rail.via='paddock';
 strip(rail,a,b,0,.832,.108,.36,cap,7)
}
function serviceEntrance(big,q){
 const [x,z,y]=big?[34176,5064,.04]:q.entry;
 const radius=big?7.2:5.55,height=big?6.6:5,face=big?'天府国际赛道  /  PIT ENTRY':'十陵  /  KART CLUB';
 for(const s of [-1,1]){
   const X=x+(big?0:radius*s),Z=z+(big?radius*s:0);
   const post=piece(null,'pillar',X,y+height*.5,Z,.92,height,.92,navy);
   for(let i=0;i<4;i++)form(post,X,y+1+.43*i,Z,.96,.23,.96,q.accent,7)
 }
 const sign=piece(null,'sign',x,y+height,z,big?.78:2*radius+1,1.73,big?2*radius+1:.78,navy);
 banner(sign,face,x-(big?.4:0),y+height,z-(big?0:.4),radius*1.93,1.47,big?-HPI:PI,q.accent)
}
function paddock(q){
 const big=q===gp,y=q.level,x=q.ox,z=q.oz;
 const [x0,z0,x1,z1]=q.apron,lip=big?8:.28;
 const apron=plaza((x0+x1)*.5,(z0+z1)*.5,lip,x1-x0,z1-z0,q.key,0x949ca1);
 serviceEntrance(big,q);
 if(big){
   plaza(x-27.8,z,y-.06,28.6,215,'gp',0xafb8b2);
   // A public approach leaves the pit wall open at the south end.
   guardRun(x0,z0,x1,z0,lip,navy,q.accent);guardRun(x0,z1,x1,z1,lip,navy,q.accent);
   guardRun(x1,z0,x1,z+67,lip,navy,q.accent);guardRun(x1,z+85,x1,z1,lip,navy,q.accent);
   for(const side of [-1,1])for(let i=-4;i<=4;i++){
     const X=x+side*29,Z=z+i*24,h=y-.6;
     const pillar=piece(null,'pillar',X,h*.5,Z,5.4,h,4.7,0x6d8494,48);
     form(pillar,X,h-.78,Z,26,1.58,5.32,0x6b8290,48);
     form(pillar,X,.5,Z,7.25,1.12,6,0xb1b7b0)
   }
   for(let i=0;i<10;i++){
     const Z=z-89+i*14.5,c=[red,ivory,0x3194b0,0xffbb38,0x489e91][i%5];
     const wall=piece(null,'wall',x+49,y+2.1,Z,1,4.19,14.45,navy);
     form(wall,x+48.33,y+1.739,Z,.35,3.46,13.3,0x243c48);
     for(const j of [-1,1])piece(null,'pillar',x+45,y+2.24,Z+j*6.88,8.8,4.49,.54,ivory);
     const vip=piece(null,'stand',x+45,y+6.9,Z,10,4.6,14.55,0x214762,6);
     form(vip,x+44.6,y+4.43,Z,11.1,.69,14.66,c);
     form(vip,x+44.37,y+8.93,Z,11.44,.76,14.58,ivory);
     for(let j=-2;j<=2;j++)form(vip,x+39.87,y+6.66,Z+j*2.86,.12,3.76,.104,steel);
     form(apron,x+30,y+.005,Z,14,.038,.14,ivory);
     if(i===3||i===7)banner(vip,'PIT    /    0'+i,x+39.72,y+6.63,Z,11,1.75,-HPI,c)
   }
   for(let i=0;i<18;i++){
      const Z=z-97+i*11.3,p=piece(null,'pole',x-39,y+4.76,Z,.144,9.53,.144,steel);
      form(p,x-39,y+9.11,Z+.934,.089,.773,1.93,i%3===1?q.accent:red)
   }
   form(apron,x+22.6,y+.008,z,.19,.038,223,ivory);
   form(apron,x+21.8,y+.008,z,.47,.038,223,q.accent);
   // Boards are perpendicular to the direction of each braking approach.
   for(const t of [0,1,5,9,12,15,18]){
     const apex=q.turns[t];
     for(let j=1;j<=3;j++){
       const p=q.at(apex-j*50),c=cos(p.a),s=sin(p.a),k=q.curve(apex)>0?-1:1,
        X=p.x+k*13.91*c,Z=p.z+k*13.91*s;
       const post=piece(null,'sign',X,p.y+2.11,Z,.26,2.7,.26,steel);
       form(post,X,p.y+3.22,Z,3.79,1.63,.21,navy,0,-p.a);
       banner(post,String(j*50),X-s*.121,p.y+3.22,Z+c*.121,3.67,1.52,-p.a,0xfffffa)
     }
   }
 }else{
   guardRun(x0,z0,x1,z0,lip,navy,q.accent);guardRun(x0,z1,x1,z1,lip,navy,q.accent);
   guardRun(x1,z0,x1,z+13,lip,navy,q.accent);guardRun(x1,z+27,x1,z1,lip,navy,q.accent);
   const [cx,cz]=q.box,roofY=lip+3.23;
   const pit=piece(null,'roof',cx,roofY,cz,4.13,.179,15.34,navy);
   for(let j=-2;j<=2;j++){
      const pz=cz+j*3.04;
      form(apron,cx,lip+.015,pz+1.52,3.88,.019,.105,ivory);
      form(pit,cx,roofY+.12,pz,4.22,.1,2.995,j%2?ivory:q.accent);
      form(pit,cx+2.115,roofY-.176,pz,.114,.398,3.017,j%2?ivory:q.accent)
   }
   for(const pz of [cz-7.474,cz+7.474])for(const px of [cx-1.75,cx+1.75]){
      const p=piece(null,'pillar',px,lip+1.615,pz,.134,3.23,.123,navy);
      form(p,px,lip+1.19,pz,.18,1.069,.174,q.accent)
   }
   banner(pit,'KART   CLUB',cx-2.112,roofY-.066,cz,4.368,.726,-HPI,q.accent);
   plaza(x-10,z+26,y,6.7,16.2,'kart')
 }
}
function* grandstand(q){
 const big=q===gp,y=q.level,x=q.ox,z=q.oz;
 const count=big?6:1,rows=big?7:3,base=big?17.3:8.21,len=big?27:15;
 for(let j=0;j<count;j++){
   yield;
   const Z=z+(big?(j-2.5)*(len+.08):26),X=x-base;
   for(let r=0;r<rows;r++){
    const h=(big?1.43:.75)+r*.76,O=piece(null,'stand',X-r*1.27,y+h*.5,Z,1.32,h,len,0x90a0a9);
    for(let i=0;i<len-1;i++){
     const zz=Z-len*.5+i+1;
     form(O,X-r*1.27,y+h+.18,zz,.76,.382,.843,(r+i+j)%5<2?q.accent:navy);
     if((i*3+j*9+r*4)%7<2)continue;
     form(O,X-r*1.27,y+h+.72,zz,.435,.718,.459,[red,ivory,0xfba931,0x225296,mint][(i+r*3+j)%5]);
     form(O,X-r*1.27,y+h+1.226,zz,.367,.36,.366,0xeeb58c)
    }
   }
   const H=big?10.76:5.69;
   for(const s of [-1,1])piece(null,'pillar',X-rows*1.27,y+H*.5,Z+s*(len*.5-1),.36,H,.296,navy);
   const roof=piece(null,'roof',X-rows*.64,y+H,Z,rows*1.49+1,.33,len,ivory);
   form(roof,X+.745,y+H-.21,Z,.44,.52,len,q.accent)
 }
}
function banner(o,text,x,y,z,w,h,yaw,accent){
 decals.push({o,text,x,y,z,w,h,yaw,accent,m:null})
}
// Only allocate signage textures when a driver or postcard approaches.
function raiseBanner({text,x,y,z,w,h,yaw,accent}){
 const canvas=document.createElement('canvas');canvas.width=w/h>5?768:256;canvas.height=100;
 const g=canvas.getContext('2d');g.fillStyle='#0b1d30';g.fillRect(0,0,canvas.width,100);
 g.fillStyle='#'+accent.toString(16).padStart(6,'0');g.fillRect(0,0,12,100);
 g.fillRect(canvas.width-12,0,12,100);g.fillStyle='#f4f9ff';g.font='italic 900 68px Arial, "Microsoft YaHei", sans-serif';
 g.textAlign='center';g.textBaseline='middle';g.fillText(text,canvas.width/2,54,canvas.width-55);
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.NoColorSpace;
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,toneMapped:false}));
 m.position.set(x,y,z);m.rotation.y=yaw;scene.add(m);return m
}
function* buildSteps(){
 for(const {m} of decals)if(m){scene.remove(m);m.material.map.dispose();m.geometry.dispose();m.material.dispose()}
 decals.length=kartWalls.length=0;
 clearLegou();
 for(const q of venues){
   yield* spans(q);
   if(q===legou){
     legouStart(q);yield;
     legouPaddock(q);yield;
     legouStand(q);continue
   }
   startLine(q);yield;
   paddock(q);yield;
   yield* grandstand(q)
 }
}
function build(){for(const _ of buildSteps()){}}
function park(){
 const saved=seed;
 for(const q of venues){
   q.rental=new Map();q.slots=[];
   const big=q===gp,river=q===legou,yaw=river?PI:-HPI;
   const line=big?[22,2,5,6,20,21,44,43,42,40,41,29,28,27,26,24,25,31,30,7,4,0,1,3]:[23,32,33,23,32];
   for(let i=0;i<line.length;i++){
     const id=line[i],f=drivingProfiles[id];
     const x=big?q.ox+34:q.box[0]+(river?(i-2)*3.04:0),z=big?q.oz-80+i*5:q.box[1]+(river?0:(i-2)*3.04);
     const c=addCar(x,z,yaw,f.color??[0x2f487e,0xffc449,0xd3313e][id]??0x9ce6dc,id,false,false);
     if(!big)c.color=[red,mint,0xffc415,0x62b4ef,ivory][i];
     c.y=contactY(x,z,q.level);c.circuitPit=q.key;
     c.pitSpace={x,z,y:c.y,a:c.a};q.slots.push(c.pitSpace);
     if(!q.rental.has(id))q.rental.set(id,c)
   }
   for(let i=0;i<(big?6:4);i++){
      const x=big?q.ox+34:river?q.ox+3+i*3.04:q.box[0],z=big?q.oz+40+i*5:river?q.box[1]:q.oz+3+i*3.04;
      q.slots.push({x,z,a:yaw,y:contactY(x,z,q.level)})
   }
 }
 seed=saved
}
// Spaced arrows on the approach to a bend are visual cues only. They
// use the actual braking envelope and surface conditions. No auto-steer.
function guideLine(q,r){
 const c=r?.car||vehicle,d=c.dynamics;
 if(!d?.assist||r&&(r.finished||r.countdown||r.me.offRoute)||!c.grounded)return;
 const h=r?q.at(r.me.progress):q.near(c.x,c.y,c.z,true);
 if(!h||!r&&h.distance>q.width+.1)return;
 const s=h.s;
 if(abs(ang(c.a,h.a))>1.33)return;
 const karting=isKart(q),plan=profile(q,c.def),wet=plan.weather();
 const step=karting?4.4:11.8,length=karting?6:10,w=karting?.64:1.122;
 const start=floor(s/step)+2,v=abs(c.sp);
 for(let i=0;i<length;i++){
   const u=(start+i)*step,target=plan.speed(u)*wet;
   if(target>.899*c.def.top*wet)continue;
   const p=q.at(u),b=q.at(u+1),grade=atan2(b.y-p.y,1);
   const col=v>target*1.022?0xff4a27:v>target*.833?0xffc835:0x67ffbc;
   for(const direction of [-1,1]){
      const a=p.a+direction*.956,dy=.49*w*cos(.956)*sin(grade);
      drops.add(trs(m1,p.x-sin(a)*w*.44,p.y+.085-dy,p.z+cos(a)*w*.44,w*.154,.036,w,-a,grade*.573),col,7)
   }
 }
}
function beacon(){
 const c=vehicle||player;
 let budget=2;
 const origin=viewer?camera.position:c;
 tyreWall(origin);
 for(const item of decals){
   const shown=!item.o.dead&&abs(origin.x-item.x)<479&&abs(origin.z-item.z)<479;
   if(shown&&!item.m&&budget>0){item.m=raiseBanner(item);budget--}
   if(item.m)item.m.visible=shown
 }
 const track=race?.circuit,guide=track||practice();
 if(guide)guideLine(guide,race);
 if(track&&race.time<1.15&&abs(track===legou?c.x-track.ox:c.z-track.oz)<120){
    // The five lamps and the cockpit share one start clock. Reuse the
    // city's emissive batch. Broken fixtures cannot leave floating lights.
    const ready=race.countdown<=0,n=ready?5:min(5,1+floor((3-race.countdown)*5/3));
    for(let i=0;i<n;i++){
       const {a,x,y,z}=track.signals[i];if(a.dead)continue;
       const shade=ready?0x69ff88:0xff2416;
       if(track===legou){
         drops.add(trs(m1,x-.067,y,z,.045,.341,.341),shade,7);
         if(camera.position.x<x)billboard(x-.126,y,z,1.19,shade,.66,3)
       }else{
         drops.add(trs(m1,x,y,z-.067,.341,.341,.045),shade,7);
         if(camera.position.z<z)billboard(x,y,z-.126,1.19,shade,.66,3)
       }
    }
 }
 if(!guard||race||guide||director||viewer)return;
 for(const q of venues)for(const [x,z,y] of [q.entry,q.arrival]){
    const dist=hypot(c.x-x,c.z-z);
    if(dist<76&&abs(c.y-y)<9){InteractFX.spot(x,y+.071,z,0,1.56,dist<19,1)}
 }
}
