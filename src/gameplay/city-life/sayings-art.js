// Millimetres in the existing citizen rig. Use the same wrist for a
// prop, its supporting hand and the start/end point of every throw.
const SayingArt=(()=>{
 const cream=0xffefc6,ink=0x342823,leaf=0x41973b,green=0x8bd545;
 function ease(t){
   const x=clamp(t);
   return x*x*(3-2*x)
 }
 function string(b,x,y,z,X,Y,Z,w,c){
   const dx=X-x,dy=Y-y,dz=Z-z;
   b((x+X)*.5,(y+Y)*.5,(z+Z)*.5,w,hypot(dx,dy,dz)+w*.47,w,c,2,0,atan2(hypot(dx,dz),dy),atan2(dx,dz))
 }
 function openHand(b,x,y,z,skin,q){
   b(x,y,z,224,107,192,skin,2);
   b(x-q*111,y+37,z+11,73,90,106,skin,2,-q*.42);
   for(let i=0;i<4;i++)b(x+(i-1.5)*49,y+15,z+104,53,67,81-12*abs(i-1),skin,2,0,-.19)
 }
 function bottle(f,arm,skin,t){
   const u=clamp((t-1.83)/.78);
   const lift=106*ease((t-1.58)*4)*(1-ease((t-1.83)*3.5))-54*sin(PI*clamp((t-2.61)*3.8));
   const x=-289,y=174+lift,z=427;
   arm(-1,x,y,z,false);arm(1,396,-104,101);
   openHand(People.art.put(f),x,y,z,skin,-1);
   // Once released, the centre follows its own arc until the palm catches it.
   const air=u>0&&u<1?174+(106+4905*.78**2*u)*(1-u):y;
   const b=People.art.put(BModel.frame(f,x,air+241,z,0,TAU*u));
   b(0,-29,0,150,312,150,0xa9e2f4,2);
   b(0,118,0,128,68,128,0xa9e2f4,2);
   b(0,164,0,73,56,73,0xc1edff,3);
   b(0,203,0,91,47,91,0xdf3728,3);
   b(0,-37,0,155,124,155,0x148dbe,3);
   b(0,-36,0,161,42,161,cream,3)
 }
 function fry(f,arm,skin,t){
   const flip=clamp((t-4.88)/.75)+clamp((t-6.13)/.68),u=flip%1;
   const burn=ease((t-5.45)*5)*(1-ease((t-7.48)*2));
   const up=ease((t+.15)*2)*(1-ease((t-7.53)*1.57));
   const x=311+28*sin(13*t)*burn,y=37+184*up+52*sin(14*t)*burn+44*sin(PI*u*2),z=317+121*up;
   arm(1,x,y,z,false);arm(-1,-375,-83+310*burn,146+147*burn);
   openHand(People.art.put(f),x,y,z,skin,1);
   const show=ease((t-3.39)*3.9)*(1-ease((t-7.42)*2.14));
   if(!show)return;
   const fish=BModel.frame(f,x,y+56+101*show+4*u*(1-u)*446,z,0,TAU*flip,-.21);
   fish.scale(V(show,show,show));
   const b=People.art.put(fish),gold=flip<.64?0x81bdc4:0xffa824,fin=flip<.64?0x237287:0xc45219;
   b(21,0,0,405,192,145,gold,2);b(25,-53,0,361,95,136,cream,2);
   b(8,96,0,131,69,47,fin,2,.26);
   for(const s of [-1,1]){
     b(-193,42*s,0,169,86,55,fin,2,-s*.6);
     b(145,25,69*s,58,62,22,cream,2);b(154,27,81*s,34,38,16,ink,2);
     b(219,-18,24*s,22,12,52,ink,2);
     for(let i=0;i<3;i++)b(52-58*i,18,74*s,17,105,12,fin,2,-.48);
     b(-41,-36,82*s,95,46,17,fin,2,.31)
   }
   const fog=People.art.put(f);
   for(let i=-1;i<=1;i++){
     const a=(t*1.12+i*.31)%1,w=(1-a)*show*24;
     let X=x+115*i,Y=y+209+257*a;
     for(let j=0;j<3;j++){
       const end=X+22*sin(t*7+i+j*1.87);
       string(fog,X,Y,z,end,Y+37,z,w,0xfff9de);
       X=end;Y+=37
     }
   }
 }
 function cat(n,f,b,arm,t){
   const reach=ease((t-.67)*2.4)*(1-ease((t-6.72)*2.1));
   const pull=ease((t-1.81)*2.34)*(1-ease((t-6.17)*2.68));
   const tug=pull*(.79+.21*sin(5.7*t)),paw=.18+1.05*reach+.61*tug;
   const x=-256-85*tug,y=115+21*tug,z=415;
   arm(-1,x,y-72,z);
   b(x,y-20,z,425,47,325,0xa86a31,2);b(x,y-7,z,409,31,305,0xebad60,2);
   const origin=V(x*.001,y*.001,z*.001).applyMatrix4(f);
   AnimalArt.one(4,origin.x,origin.y,origin.z,n.a+1.11,sim,0,1,null,
     {carried:true,paw,sniff:.27+.24*reach,meow:pull?sim+.1:0});
   const X=281-231*reach+295*tug,Y=94+112*reach-151*tug,Z=491;
   arm(1,X,Y-84,Z);
   b(X,Y,Z,297,46,297,0x1d6e90,3);b(X,Y+22,Z,277,28,277,cream,3);
   for(const i of [-1,1]){
     b(X+i*50,Y+66,Z,94,59,192,0xfabe5a,2);
     b(X+i*50,Y+96,Z,63,12,177,0xac4926,2);
     for(let j=-1;j<=1;j++)b(X+i*50+sin(j*7)*26,Y+106,Z+55*j,17,9,14,cream)
   }
   if(!pull)return;
   // Same seated tabby paw offsets as AnimalArt.one, after breed scaling.
   const toe=.253+.138*paw;
   const px=x+697*(.101*cos(1.11)+toe*sin(1.11)),py=y+697*(.057+.193*paw),pz=z+697*(toe*cos(1.11)-.101*sin(1.11));
   const mid=(px+X-50)/2,low=(Y+94+py)/2-42*tug;
   for(const q of [-1,1]){
     const w=(q===1?23:12)*pull;
     string(b,px,py,pz,mid,low+q*15,Z+q*20,w,cream);
     string(b,mid,low+q*15,Z+q*20,X-50,Y+91,Z+q*18,w,cream)
   }
 }
 function peas(b,arm,t){
   const dance=ease((t-.48)*2)*(1-ease((t-6.24)*1.5)),bow=sin(PI*clamp((t-5.03)*.79));
   const sway=58*sin(6.2*t)*dance,wave=52*cos(6.2*t)*dance;
   for(const q of [-1,1])arm(q,q*271,78,393);
   b(0,109,438,578,158,296,0xae6727,2);
   b(0,187,438,608,43,315,0xf5b758,2);
   for(let i=-3;i<=3;i++)b(i*68,105,583,28,121,17,0xe89e43);
   for(const q of [-1,1]){
     const x=146*q+sway,y=436+wave*q-94*bow,z=447+121*bow;
     string(b,q*124,184,429,x,y,z,29,leaf);
     b(x+75*q,y-76,z,154,63,83,leaf,2,.56*q);
     b(x,y,z,149,152,136,green,2,0,.62*bow);
     for(const side of [-1,1]){
       b(x+side*55,y+95-38*bow,z,106,46,58,leaf,2,.53*side);
       b(x+side*27,y+6-34*bow,z+66,19,26-15*bow,17,ink,2)
     }
     const mx=sway+q*62,my=334+q*wave-52*bow;
     string(b,x,y-84,z,mx,my,z+47,14,green);
     string(b,mx,my,z+47,sway+q*(54-61*dance),my-q*wave+61*dance,z+67,12,green)
   }
 }
 function pose(n,f,head,face){
   const o=n.gathering;
   if(face.lod||o.gone||!able(n)||n.alarm||n.panic)return 0;
   const t=o.show&&!o.show.cancelled&&sim-o.show.start<=8.2?sim-o.show.start:-1;
   const s=People.of(n),b=People.art.put(f),q=n.index?-1:1;
   function arm(side,x,y,z,hand=true){
     const shoulder=V(side*.354,.358,0),palm=V(x*.001,y*.001,z*.001);
     const reach=palm.clone().sub(shoulder),sq=reach.lengthSq();
     const bend=V(side*.61,-1,-.17);
     bend.addScaledVector(reach,-bend.dot(reach)/sq).normalize();
     const elbow=shoulder.clone().lerp(palm,.5).addScaledVector(bend,sqrt(max(.002,.278**2-sq*.25)));
     People.art.arm(s,f,side,shoulder,elbow,palm,face.lod,hand)
   }
   const hi=o.show?.nod?sin(PI*clamp((sim-o.show.nod)*1.14)):0;
   const nod=t<0?0:sin(t*6.3)*.047+.21*hi*sin(t*11);
   head.multiply(trs(nodMat,0,0,0,1,1,1,q*(.27-.51*hi),.24+nod-.16*hi,-q*.061));
   if(t>2.46&&!face.expression)face.expression='smile';
   if(o.saying==='fish'){
     if(n.index)bottle(f,arm,s.skin,t);
     else fry(f,arm,s.skin,t)
   }else if(n.index){
     const clap=ease((t-1.04)*2)*(1-ease((t-6.41)*2)),gap=73+98*(1+sin(t*15.74));
     for(const side of [-1,1])arm(side,side*mix(371,gap,clap),mix(-118,263+46*nod,clap),mix(106,422,clap))
   }else if(o.saying==='cat')cat(n,f,b,arm,t);
   else peas(b,arm,t);
   return 2
 }
 return {pose}
})();
