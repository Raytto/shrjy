// Short-lived street sets use actor batches. No parcels, paths or furniture
// are inserted into the permanent world, inventories or online object lists.
const frame=M(),lying=M(),bar=0x2b4047,canvas=0xffedc5,walnut=0x76472d;
function pottedPlant(f,u,h,v,sway){
 model(f,u,h,v,.29,.264,.263,0xbc5636,0,0,0,0,wheel);
 model(f,u,h+.116,v,.337,.057,.327,0xe68756,0,0,0,0,wheel);
 model(f,u,h+.145,v,.276,.023,.276,0x70432e,0,0,0,0,wheel);
 for(let i=0;i<8;i++){
   const a=2.4*i,x=sin(a),z=cos(a),t=.32+i%3*.064;
   model(f,u+x*.094,h+t-.09,v+z*.09,.025,.228,.023,0x496b27,0,a,.77);
   model(f,u+x*.183,h+t,v+z*.18,.142,.068,.285,[0x58a63a,0x317a47,0x92b639][i%3],0,a,i%2?.39:-.24,.07*sway,loose)
 }
}
function poseProp(n,f,head){
 const {pose:k,gathering:g}=n;
 if(g?.pack||g?.entry)return MarketMoves.pose(n,f);
 if(k==='angler')return RiverUncle.pose(n,f,head);
 if(n.bringStool){
   const style=People.of(n),lod=People.detail(n);
   if(lod>1)return 0;
   const c=stoolColors[(n.index+3+abs(g.key))%5];
   model(f,0,.073,.527,.424,.077,.402,c);
   for(const q of [-1,1]){
     model(f,q*.164,-.136,.527,.067,.397,.319,c,0,0,0,q*.116);
     model(f,0,-.09,.527+q*.135,.337,.047,.05,c);
     People.art.arm(style,f,q,V(.354*q,.358,0),V(.353*q,.11,.206),V(.216*q,.079,.483),lod)
   }
   return 2
 }
 if(g?.tiles&&n.courtSit&&!g.gone){
   const t=sim-g.start,push=floor(t/3.38)%g.people.length===n.index?sin(PI*clamp((t%3.38-1.11)/.79)):0;
   const style=People.of(n),lod=People.detail(n);
   if(lod>1)return 0;
   for(const q of [-1,1]){
     const reach=q===1?push:0;
     People.art.arm(style,f,q,V(.354*q,.358,0),V(.386*q,.111+.065*reach,.21+.09*reach),
       V((.201-.102*reach)*q,.107+.056*reach,.472+.217*reach),lod)
   }
   return 2
 }
 if(!g||!k||k==='sit'||k==='lie'||g.gone||n.speed>.2)return 0;
 const style=People.of(n),lod=People.detail(n);
 if(lod>1)return 0;
 const lift=g.showUntil>sim?.14:0,sway=sin(sim*3.12+n.id);
 let reach=.36,height=.136+lift,grip=.148;
 if(k==='umbrella'){
   model(f,.21,.734,.302,.025,1.2,.025,bar);
   model(f,.05,1.116,.12,1.46,.38,1.46,n.index?0xe6ba5f:0x277381,0,0,0,0,frag);
   model(f,.05,1.071,.12,1.55,.155,1.55,n.index?0xf4cc70:0x348c9b,0,0,0,0,frag);
   model(f,.05,1.31,.12,.047,.114,.047,bar);
   grip=.205;height=.216;reach=.30
 }else if(k==='plant'){
   const t=g.planted||0;
   if(t>=1)return 0; // The chair now supports the pot.
   if(t>0){
     const p=local(g,.016,.697),m=f.elements;
     const dx=p.x-m[12],dy=g.y+.638-m[13],dz=p.z-m[14];
     const at=i=>dx*m[i]+dy*m[i+1]+dz*m[i+2];
     height=mix(height,at(4),t)+.067*sin(t*PI);reach=mix(.386,at(8),t);
     pottedPlant(f,t*at(0),height,reach,sway)
   }else pottedPlant(f,0,height,.386,sway)
 }else if(k==='measure'){
   const open=clamp((sim-g.measureAt)/.56)*clamp((g.measureAt+2.59-sim)/.44);
   grip=.09+.268*open;height=.196+.016*sway;reach=.428;
   model(f,-grip,height,.448,.121,.133,.104,0xf6af29);
   model(f,-grip,height,.51,.078,.076,.031,bar,0,0,0,0,wheel);
   model(f,0,height,.47,2*grip,.047,.025,0xffdb62);
   for(let j=-3;j<=3;j++)model(f,grip*j*.248,height+.007,.486,.009,.024,.007,bar);
   model(f,grip,height-.009,.477,.015,.081,.05,bar);
   head.multiply(trs(nodMat,0,0,0,1,1,1,0,.24+.08*sway))
 }else if(k==='paper'){
   model(f,0,height+.055,.37,.405,.334,.022,0xf8e7c4,0,0,-.27);
   model(f,-.087,height+.118,.382,.184,.052,.01,0xc63323,0,0,-.27);
   for(let j=0;j<3;j++)model(f,-.033,height+.055-.037*j,.395+.01*j,.272,.013,.012,bar);
   height+=.025;grip=.208;
   head.multiply(trs(nodMat,0,0,0,1,1,1,0,.22+.12*sway))
 }else if(k==='meal'){
   // Bag in the left hand and a quick thank-you wave with the right.
   const lift=clamp((n.end-sim-3.3)*2),swing=.063*sin(sim*13)*lift;
   model(f,-.268,-.071,.364,.351,.295,.237,0xe4a34d);
   model(f,-.268,-.052,.487,.163,.112,.012,canvas);
   for(const q of [-1,1])model(f,-.268+q*.087,.16,.364,.019,.2,.028,walnut,0,0,-q*.37);
   model(f,-.268,.252,.364,.127,.022,.028,walnut);
   People.art.arm(style,f,-1,V(-.354,.358,0),V(-.409,.124,.152),V(-.26,.247,.364),lod);
   People.art.arm(style,f,1,V(.354,.358,0),V(.44,.138+.234*lift,.143),
     V(.39+swing,mix(-.15,.656,lift),.123+.093*lift),lod);
   head.multiply(trs(nodMat,0,0,0,1,1,1,0,.156*lift*sin(sim*9),0));
   return 2
 }else if(k==='box'){
   model(f,0,height,.36,.368,.177,.259,0xe4a34d);
   model(f,0,height+.096,.36,.382,.038,.276,canvas);
   model(f,0,height,.36,.037,.235,.282,0xc83326);
   grip=.195
 }else if(k==='phone'){
   height+=.164+.037*sway;grip=.072;
   model(f,0,height+.04,.356,.121,.216,.026,0x1f242a,0,0,.31);
   model(f,-.03,height+.118,.402,.038,.025,.017,0x81919b,0,0,.31);
   model(f,0,height+.04,.34,.106,.172,.013,0xb9f7ff,7,0,.31);
   head.multiply(trs(nodMat,0,0,0,1,1,1,0,.38))
 }else if(k==='cook'){
   height=.217+.063*sway;reach=.395;grip=.232;
   model(f,grip,height-.029,.50,.046,.046,.27,walnut,0,0,.36);
   model(f,grip,height-.096,.692,.113,.017,.16,0xdce7e2,0,0,.36)
 }else if(k==='syrup'){
   if(Sugar.busy(g))return SugarArt.serve(n,f,head,style,lod);
   height=.269+.054*sway;reach=.397;grip=.214;
   model(f,-.206,height+.14,.491,.026,.335,.026,walnut,0,-.1,.48,.14);
   model(f,-.229,height+.276,.56,.155,.091,.144,0xd59744,0,.06,.1,0,wheel);
   model(f,.169,height,.4,.022,.23,.022,0xe0ac58,0,.17,.05,.29);
   head.multiply(trs(nodMat,0,0,0,1,1,1,-.1,.154+.09*sway))
 }else if(k==='pot'){
   model(f,0,height+.013,.36,.33,.27,.25,0xb36a37,0,0,0,0,loose);
   model(f,0,height+.143,.36,.21,.032,.20,0x863c23,0,0,0,0,wheel);
   model(f,.201,height+.072,.36,.16,.049,.068,0xba7644,0,0,0,.58);
   grip=.16
 }else return 0;
 for(const q of [-1,1])People.art.arm(style,f,q,V(.354*q,.358,0),V(.35*q,.116,.097),
    k==='umbrella'&&q===-1?V(-.39,-.162,.063):V(q*grip,height,reach),lod);
 return 2
}
function lieDown(n){
 const rise=n.rising||0,push=sin(PI*rise);
 const lod=People.detail(n),art=People.art,style=People.of(n);
 const f=trs(lying,n.x,n.y+.254+.586*rise-.084*push,n.z,1,1,1,n.a,-1.505*(1-rise)+.31*push);
 art.torso(style,f,f,lod);
 art.head(style,BModel.frame(f,0,685,46,(.28+sin(sim*1.41)*.031)*(1-rise)+.19*push,.092),sim,{lod,offset:n.id,expression:'smile'});
 for(const q of [-1,1]){
   const ankle=V(.212*q,mix(q>0?-.58:-.674,-.72,rise)+.09*push,.043+.228*push);
   const knee=V(q*.17,-.391+.062*push,mix(q>0?.218:.041,.044,rise)+.238*push);
   art.leg(style,f,q,V(.134*q,-.116,0),knee,ankle,BModel.frame(f,ankle.x*1000,ankle.y*1000,ankle.z*1000,-.14,.09*q),lod);
   art.arm(style,f,q,V(.354*q,.358,0),V(.463*q,.14,.042-.143*push),
     V((.26+.115*rise+.21*push)*q,.123-.268*rise-.141*push,.246*(1-rise)-.228*push),lod)
 }
}
function furnishings(o,d,emit=model){
 const detail=d<19*19,mid=d<36*36,far=d>44*44;
 const packing=o.pack?0:o.gone?clamp((sim-o.gone)/2.6):0;
 const fold=1-.96*clamp(2.17*(packing-.53));
 const staying=player.stool?.p?.streetScene===o;
 if(fold<.06&&!staying&&o.kind!=='bench')return;
 const f=trs(frame,o.x,o.y,o.z,1,o.kind==='bench'||staying&&fold<.06?1:fold,1,o.a),wood=unit(o.key+48)<.43?0xcf9456:0xb9773d;
 const box=(x,y,z,w,h,l,c,a=0,p=0,r=0)=>emit(f,x,y,z,w,h,l,c,0,a,p,r);
 const disc=(x,y,z,w,h,c,r=0)=>emit(f,x,y,z,w,h,w,c,0,0,0,r,wheel);
 function stool(x,z,c,part=10){
   if(o.brokenSeats&(1<<part)||emit!==model&&emit.part&&emit.part!==part)return;
   if(emit!==model)emit.section=part;
   if(o.parkTea){
     // Woven bamboo seat, back rails and cane legs, each still part of
     // this one chair for a passing vehicle's contact and release.
     const angle=(part===10?o.stop.a:o.people[part-11].rest)-o.a;
     const cane=0xaf7136,honey=0xe6b969;
     const slat=(u,v,y,w,h,l,color)=>box(x+cos(angle)*u+sin(angle)*v,y,z-sin(angle)*u+cos(angle)*v,w,h,l,color,angle);
     slat(0,0,.42,.48,.07,.445,honey);
     if(far){slat(0,0,.21,.34,.4,.33,cane);slat(0,-.194,.773,.459,.129,.047,cane);return}
     for(const side of [-1,1]){
       slat(side*.21,.193,.21,.048,.419,.048,cane);
       slat(side*.21,-.194,.448,.047,.893,.047,cane);
       slat(side*.21,0,.154,.039,.043,.39,cane);
       slat(0,-.19,.718+side*.113,.453,.057,.052,honey)
     }
     if(detail)for(let j=-2;j<=2;j++){
       slat(.068*j,-.195,.709,.031,.196,.02,cane);
       slat(.077*j,0,.457,.016,.008,.407,0xc28f4d)
     }
     return
   }
   box(x,.423,z,.41,.071,.404,c);
   if(far)return box(x,.219,z,.305,.408,.3,c);
   for(const q of [-1,1]){
     box(x+.155*q,.217,z,.061,.41,.319,c,0,0,q*.113);
     if(mid)box(x,.257,z+.141*q,.327,.051,.048,c);
     if(detail)box(x+.09*q,.462,z,.059,.01,.22,0x473325)
   }
 }
 function tea(x,z,y,c){
   if(!mid)return;
   disc(x,y+.014,z,.192,.029,c);
   disc(x,y+.072,z,.136,.095,canvas);
   disc(x,y+.108,z,.16,.018,c);
   if(!detail)return;
   disc(x,y+.128,z,.145,.028,canvas);
   disc(x,y+.154,z,.053,.028,c)
 }
 if(staying&&fold<.06&&o.kind!=='bench'){
   const dx=o.stop.x-o.x,dz=o.stop.z-o.z;
   stool(dx*o.c-dz*o.s,dx*o.s+dz*o.c,o.tone);
   return
 }
 if(o.kind==='bench'){
   if(far){
     box(0,.444,0,2.38,.081,.562,wood);box(0,.787,-.244,2.365,.418,.054,wood,0,-.113);
     for(const q of [-1,1])box(.885*q,.414,-.141,.106,.811,.25,bar);
     return
   }
   for(const q of [-1,1]){
     box(.885*q,.224,0,.106,.435,.103,bar);box(.885*q,.067,0,.135,.091,.583,bar);
     box(.885*q,.71,-.257,.069,.618,.062,bar,0,-.106);
     box(1.098*q,.579,.005,.067,.289,.056,bar);
     box(1.098*q,.705,0,.076,.066,.413,bar)
   }
   for(let i=0;i<4;i++)box(0,.444,-.229+.149*i,2.38,.081,.127,wood);
   for(let i=0;i<3;i++)box(0,.634+.153*i,-.229-.015*i,2.365,.124,.054,wood,0,-.113);
   return
 }
 if(o.kind==='sugar'){SugarArt.cart(f,o,d,box,disc,emit);return}
 if(o.kind==='d5'||o.kind==='plant'){streetProps(o,detail,mid,box,disc,emit);return}
 if(o.kind==='cake'){
   const hot=busyScene?.o===o,q=hot?(sim-busyScene.start)/busyScene.length:0;
   box(0,.586,0,2.04,.612,.873,0x3d766b);
   box(0,.913,0,2.208,.095,.997,0xdec689);
   box(0,.325,0,2.148,.095,.9,bar);
   box(0,.587,.444,1.95,.441,.027,0xe6af56);
   box(0,.586,.468,1.818,.364,.029,0xcc5030);
   for(const i of [-1,0,1])box(.479*i,.593,.49,.217,.217,.019,canvas,0,0,PI*.25);
   for(const s of [-1,1]){
     for(const j of [-1,1]){
       box(s*.94,1.598,j*.381,.052,1.349,.052,walnut);
       emit(f,s*.808,.22,j*.461,.438,.088,.438,0x26383b,0,0,HPI,0,wheel);
       if(mid)emit(f,s*.808,.22,j*.517,.267,.049,.267,0x9ca9a3,0,0,HPI,0,wheel)
     }
     box(s*.922,2.18,0,.061,.064,1.452,walnut)
   }
   for(let i=-4;i<=4;i++){
     const tint=i%2?canvas:0xd74126;
     for(const s of [-1,1])box(i*.302,2.29,.377*s,.304,.06,.848,tint,0,s*.326);
     box(i*.302,2.089,.769,.302,.166,.046,tint);
     if(mid)emit(f,i*.302,2.02,.768,.306,.045,.185,tint,0,0,HPI,0,wheel)
   }
   if(!mid)return;
   for(const s of [-1,1]){
     disc(.25*s,1.01,.015,.424,.097,0x343333);
     disc(.25*s,1.064,.015,.349,.015,hot?0xe4521c:0x473327);
     disc(.25*s,1.091,.015,.386,.053,0x222b2a);
     box(.25*s,1.109,-.248,.057,.053,.247,walnut);
     const state=s===1&&sim-o.done<4?o.cake:null;
     const color=state==='burnt'||q>.75?0x864223:state==='good'||q>.5?0xf3b63d:hot||state==='early'?0xf6e1a9:0xf6b455;
     disc(.25*s,1.135,.015,.31,.041,color);
     if(detail)for(let i=0;i<7;i++)box(.25*s+cos(i*4)*.11,1.164,.015+sin(i*4)*.087,.029,.013,.025,i%2?0x60873a:0xc05733);
     if(hot&&detail)for(let i=0;i<4;i++){
       const t=(sim*1.66+.227*i+s*.1)%1;
       emit(f,.25*s+.05*sin(i+5*t),1.166+.32*t,.017+.052*cos(i*3),.033*(1-t),.069,.038,0xf8ead5,0,0,.28,0,frag)
     }
   }
   for(let i=0;i<3;i++){
     const x=-.779+.161*(i%2),z=.168*(i-1);
     disc(x,1.038,z,.167,.151,canvas);disc(x,1.121,z,.175,.028,[0x9b5227,0x56974b,0xc94a2c][i])
   }
   return
 }
 if(!sitTypes.has(o.kind))return;
 for(const n of o.people)if(n.pose==='sit'&&!n.bringStool)stool(n.u,n.v,stoolColors[(n.index+3+abs(o.key))%5],11+n.index);
 const s=o.stop,dx=s.x-o.x,dz=s.z-o.z;
 if(!o.full)stool(dx*o.c-dz*o.s,dx*o.s+dz*o.c,o.tone);
 if(emit!==model){if(emit.part)return;emit.section=0}
 if(o.kind==='mat'||o.kind==='tent'){
   const tint=[0xde7927,0x398173,0xcd5033,0xd6a443][abs(o.key)%4];
   const mat=o.kind==='mat';
   box(-.03,.031,.139,2.825,.036,2.757,mat?0x467e80:0xdece9f);
   box(-.76,.08,-.194,.675,.134,.444,0x8ba4a8);
   if(mid)for(let i=-3;i<4;i++){
     box(-.03,.055,.139+i*.409,2.826,.007,.068,mat?0xe3c658:0xbc633c);
     box(-.03+i*.41,.057,.139,.056,.008,2.757,mat?0xe4deae:0x9f593d)
   }
   if(mat){
     box(-.207,.085,.293,.389,.044,.322,0xc14337,-.22);
     box(-.214,.114,.29,.357,.028,.287,canvas,-.22);
     if(detail)for(let j=-2;j<=2;j++)box(-.22-j*.012,.131,.29+j*.045,.267,.005,.011,0x7d785f,-.22);
     disc(.27,.132,-.063,.31,.13,walnut);
     for(let j=0;j<(detail?7:3);j++)emit(f,.27+.108*cos(j*2),.223+(j%3)*.023,-.063+.108*sin(j*2),.12,.11,.113,j%3?0xdd7026:0xe7b532,0,j,0,0,loose);
     return
   }
   const z=-1.36;
   box(0,.067,z,2.495,.112,1.51,0x684632);
   for(const j of [-1,1]){
     const x=.634*j,a=-j*.84;
     box(x,.769,z,2.011,.055,1.755,tint,0,0,a);
     box(x,.787,z+.878,2.014,.088,.059,canvas,0,0,a);
     box(1.277*j,.133,z,.075,.171,1.755,0x524837);
     if(mid)for(let i=0;i<7;i++)box(j*(.691-.098*i),.119+i*.188,z-.829,1.351-.188*i,.19,.046,0x86562d);
     if(detail)for(const q of [-1,1]){
       box(j*1.384,.52,z+q*.696,.022,1.32,.021,canvas,0,0,j*.807);
       box(j*1.856,.083,z+q*.696,.047,.152,.048,bar)
     }
   }
   box(0,1.541,z,.122,.072,1.826,walnut);
   box(0,.777,z+.79,.042,1.55,.042,walnut);
   box(.237,.276,.681,.595,.134,.445,0x397b86);
   box(.237,.342,.681,.617,.027,.468,canvas);
   for(const j of [-1,1])box(.237+.226*j,.107,.68,.04,.214,.374,bar);
   if(mid)tea(.39,.725,.356,0x2f6b61)
 }else{
   const x=o.kind==='river'?0:-.015,z=o.kind==='river'?.185:-.044;
   const h=o.kind==='river'?.603:.608;
   for(const i of [-1,1])for(const j of [-1,1])box(x+i*.331,.286,z+j*.253,.064,.551,.064,walnut);
   box(x,h-.044,z,1.024,.077,.81,wood);
   if(o.tiles){
     box(x,h,z,.906,.014,.71,0x186852);
     if(mid){
       const ivory=0xffefc6;
       for(let j0=0;j0<o.people.length;j0++){
         const i=j0===3?0:j0-1,u=x+i*.324,v=z+(i?0:j0===3?.263:-.263);
         if(!detail){box(u,h+.045,v,i?.05:.44,.081,i?.44:.05,ivory);continue}
         for(let j=-3;j<=3;j++){
           const tx=u+(i?0:j*.061),tz=v+(i?j*.061:0);
           box(tx,h+.047,tz,i?.041:.056,.08,i?.056:.041,ivory);
           box(tx,h+.088,tz,i?.039:.054,.011,i?.054:.039,0x259477)
         }
       }
       for(let i=0;i<5;i++){
         const t=i===4&&!o.gone?clamp(((sim-o.start)%3.38-1.5)*4):1;
         const actor=o.people[floor((sim-o.start)/3.38)%o.people.length];
         const u=x+(i%3-1)*.085+(1-t)*.26*(actor?.u||0),v=z+floor(i/3)*.094+.039+(1-t)*.23*(actor?.v||0);
         const y=h+.034+.126*sin(t*PI);
         box(u,y,v,.059,.042,.078,ivory,i*.21);
         if(detail)box(u,y+.022,v,.021,.005,.029,i%2?0xaf3224:0x237a50,i*.21)
       }
     }
     return
   }
   if(mid){
     for(const i of [-1,1])box(x,h-.077,z+.375*i,1.04,.101,.056,walnut);
     tea(x-.315,z-.15,h,0x2e6e85);
     if(o.kind==='work'){
       box(.052,h+.017,-.214,.414,.037,.253,0x344759);
       box(.052,h+.154,-.049,.426,.286,.032,0x273848,0,.217);
       box(.052,h+.154,-.031,.399,.262,.009,0x617384,0,.217);
       box(.052,h+.155,-.018,.067,.069,.018,canvas,0,.217,.785);
       box(-.211,h+.022,.169,.319,.037,.259,canvas,-.24);
       box(-.19,h+.054,.166,.026,.033,.246,0xcc4836,.21)
     }else{
       tea(x-.011,z-.25,h,0xc44421);tea(x+.32,z-.14,h,0x2d8373);
       disc(x,h+.018,z+.119,.239,.039,0xc45a32);
       if(detail)for(let i=0;i<9;i++)emit(f,x+sin(i*2)*.062,h+.052,z+.119+cos(i*2)*.074,.03,.028,.083,0x593c21,0,i,0,0,frag)
     }
     if(o.kind==='river'){
       // Short rod, coiled line and creel on the landward edge of the bank.
       box(-.84,.649,.671,.029,.034,1.985,walnut,.056,-.201);
       box(-.833,.667,.884,.023,.027,1.907,0xcf8840,.056,-.201);
       disc(-1.22,.208,.73,.352,.403,0x387a85);disc(-1.22,.422,.73,.375,.04,0x214d57);
       if(detail)emit(f,-.829,.56,.305,.103,.054,.103,0x8a9195,0,0,0,HPI,wheel)
     }
   }
 }
}
function draw(){
 AnimalArt.zoo(camera.position);
 if(!alive())return;
 StreetPets.draw();
 if(typeof StreetImpacts!=='undefined')StreetImpacts.draw();
 StreetActors.draw();
 Diner.draw();FixedBenches.draw(camera.position);
 const fan=BottleWitness.person();if(fan)personMesh(fan);
 StoneWatch.draw();RiverUncle.draw();
 const p=camera.position,range=(budget.tier<=1?38:budget.tier<=3?52:64)**2;
 for(const o of groups){
   if(o.tiles&&o.tableInUse)continue;
   const d=spotDistance(o,p)+(o.y-p.y)**2;
   if(d>range)continue;
   if(o.pack||o.entry){MarketMoves.draw(o,d);continue}
   if(d>82){
     const h=V(o.x,o.y+1,o.z).project(camera);
     if(h.z>1||abs(h.x)>1.52||abs(h.y)>1.54)continue
   }
   if(!o.streetCast)furnishings(o,d);
   if(!o.gone||sim-o.gone<2.89)for(const n of o.people)if(!n.streetDown&&!n.captured){
     if(n.lie)lieDown(n);else personMesh(n)
   }
 }
}
function shadows(blob){
 ChengduStalls.shadows(blob);
 if(!alive())return;
 if(typeof StreetImpacts!=='undefined')StreetImpacts.shadows(blob);
 StreetActors.shadows(blob);
 StreetPets.shadows(blob);
 FixedBenches.shadows(blob);
 const diner=Diner.person();if(diner)blob(diner.x,diner.y,diner.z,1,.73,-diner.a);
 const fan=BottleWitness.person();if(fan)blob(fan.x,fan.y,fan.z,1,.73,-fan.a);
 StoneWatch.shadow(blob);RiverUncle.shadow(blob);
 for(const o of groups)if(spotDistance(o,camera.position)<38*38){
   if(o.pack||o.entry){
     const q=o.pack||o.entry;
     if(q.mobile&&!q.car&&!q.mirror)blob(q.x,o.y,q.z,1.27,q.trike?2.55:1.43,-q.a);
     if(q.t>5.44)blob(o.x,o.y,o.z,1.68,1.29,-o.a);
     for(const n of o.people)if(!n.onTrike&&!n.streetDown&&!n.captured)blob(n.x,n.y,n.z,.82,.69,-n.a);
     continue
   }
   if(o.gone&&sim-o.gone>2.89)continue;
   for(const n of o.people)if(!n.streetDown&&!n.captured)blob(n.x,n.y,n.z,n.lie?1.36:1,n.lie?2.18:.73,-n.a);
   if(o.kind==='tent'){
     const p=local(o,0,-1.34);blob(p.x,o.y,p.z,3.5,2.8,-o.a)
   }else if(o.vendor||o.sun||o.kind==='bench')blob(o.x,o.y,o.z,o.kind==='bench'||o.kind==='cake'?2.96:1.8,1.62,-o.a)
 }
}
