// Original articulated animals, sharing street instance buffers. +Z is
// forward. Geometry is visual only and never consumes the city seed.
const AnimalArt=(()=>{
 const F=M(),head=M(),joint=M(),dark=0x252328,light=0xf2ecdb;
 const coats=[
   // short-legged corgi, shiba, Samoyed, spotted hound
   [0xdd8b42,light,.887],[0xc86a32,0xffdfbd,.979],[0xfffcf1,0xede6d7,1.24],[0xf8eee2,dark,1.15],
   // orange tabby, tuxedo, Siamese, blue shorthair
   [0xe99042,0xffebc5,.697],[0x302d3c,light,.669],[0xe7d1b2,0x54403c,.714],[0x748297,0x96a2b1,.805],
   [light,0x212229,1.67],[0xc38d41,0x734324,2.13],[0xcc9151,0xedbc77,1.96],[0xd87b20,dark,1.91]
 ];
 const extra=[
   [0xd5994e,0xb87535,1.23],[0x252632,0xfff8e8,1.117],[0x59647a,0xfffcf1,1.155],
   [0xf9f1df,0xd87a32,.716],[0xadb3bf,0xeae8e0,.756],[0xfffbf0,0xebe7de,.798]
 ];
 function lump(f,x,y,z,w,h,d,c,p=0,r=0){
   model(f,x,y,z,w,h,d,c,0,0,p,r,loose)
 }
 function bar(f,x,y,z,X,Y,Z,w,c,batch=dyn){
   const dx=X-x,dy=Y-y,dz=Z-z;
   model(f,(x+X)/2,(y+Y)/2,(z+Z)/2,w,hypot(dx,dy,dz)+.007,w,c,0,
     atan2(dx,dz),atan2(hypot(dx,dz),dy),0,batch)
 }
 function line(a,b,c=0xbf463a){
   const x=(a.x+b.x)*.5,y=(a.y+b.y)*.5-.118,z=(a.z+b.z)*.5;
   F.identity();
   bar(F,a.x,a.y,a.z,x,y,z,.026,c);bar(F,x,y,z,b.x,b.y,b.z,.025,c)
 }
 const coarse=lump;
 function one(id,x,y,z,a,t,speed=0,sit=0,pet=false,action=null){
   const breed=id<8?(action?.actor?.breed??action?.breed??id):-1;
   const [fur,accent,K]=action?.coat||action?.actor?.coat||extra[breed-8]||coats[id],cat=id>=4&&id<8,panda=id===8,lion=id===9,tiger=id===11;
   const low=id===0,sleep=sit===2,rest=sit===1,mask=id===6;
   const eye=camera.position,d=(eye.x-x)**2+(eye.z-z)**2;
   if(d>(id>=8?94:42)**2)return;
   const fine=d<(id>=8?35:17)**2;
   const close=id<8&&d+(eye.y-y)**2<100;
   const lump=close?PetDetails.puff:coarse,limbBar=close?PetDetails.leg:bar;
   const q=player,dx=q.x-x,dz=q.z-z,near=clamp(1-hypot(dx,dz)/(id>=8?12:4));
   const look=near*clamp(ang(a,atan2(dx,dz)),-.87,.87);
   const sniff=action?.sniff||0,shake=action?.shake||0,call=action?.call||0;
   const fall=id<8?clamp(action?.alarmFall||0):0,run=!!action?.fleeing;
   const m=id<8&&fine?PetMotions.pose(id,t,speed,sit,near,pet,action):null;
   const bow=m?.bow||0,drop=(low?.116:.183)*bow;
   const gait=min(1,speed*1.73),step=t*(run?(cat?16.7:14.9):cat?8.81:7.15),breath=sin(t*2.9)*.009;
   const hip=(low?.258:cat?.317:.389)+gait*abs(sin(step))*.025;
   const h=sleep?.193:rest?.311:hip,limb=panda||mask?accent:fur;
   const plush=breed===7||breed===13||breed===8;
   const width=panda?.491:id>=9?.346:plush?(cat?.392:.418):cat?.323:id===2?.419:id===3?.349:.367;
   const belly=panda?.462:id>=9?width*1.17:sleep?.358:low?.417:width*1.264;
   const bodyY=h+breath-(low?.078:.42)*drop;
   const tilt=fall*(1.434+.08*sin(fall*PI))*(action?.side<0?-1:1);
   trs(F,x,y+K*abs(sin(tilt))*(cat?.19:width*.61),z,K,K,K,a,0,tilt);
   lump(F,0,bodyY,rest?-.065:0,width+.043,belly,rest?.441:panda?.83:.758,fur,rest?-.873:drop*1.91);
   if(close&&plush&&!sleep&&breed!==7&&!rest){
     for(const side of [-1,1])for(let i=0;i<3;i++)
       lump(F,side*width*(.28+.052*i),bodyY-.01*i,.241-.112*i,
         .126,.276,.231,fur,-.21,-.14*side)
   }
   if(rest){
     // The seated pelvis bears weight. Both knees fold beside the belly,
     // with a continuous thigh between each hind paw and the rear haunch.
     lump(F,0,panda?.213:.159,-.093,width*1.19,panda?.418:.297,panda?.487:.411,fur);
     lump(F,0,h+.105,.035,width*.95,panda?.533:.369,.371,fur,-.39)
   }
   const neck=rest?.519:h+(sleep?0:.079)-drop*(low?.95:1),nose=(rest?.118:.315)+bow*.093;
   lump(F,0,neck,nose-.079,width*1.08,sleep&&id<8?.341:width*1.216,.342,panda?dark:fur);
   if(close&&!sleep){
     // The bib starts on the shoulder, wrapping down to both forelegs.
     // Leave room for paws under the chin during a play bow.
     const c=mask||breed===11?fur:id===2?0xfff8e9:breed===8?0xf4cb8c:cat?accent:id===3?fur:0xffefcf;
     const tall=min(width*1.04,(neck-.048)*1.85);
     lump(F,0,neck-.048,nose+.036,width*.924,tall,.221,c,-.21)
   }else if((!sleep&&(id<4||id===5))||lion){
     const c=lion?accent:id===3?fur:light;
     lump(F,0,neck-.092,nose+.061,width*.857,width*1.028,.181,c,-.31)
   }
   for(const b of [-1,1])for(const k of [-1,1]){
     const sx=b*width*(close?.313:.327),front=k>0,phase=step+(b===k?0:PI);
     const paw=rest&&front&&b===1?action?.paw||0:0;
     const wash=front&&m?.kind==='wash'&&m.side===b;
     const press=front&&m?.kind==='knead'?(b<0?m.left:m.right):0;
     const toe=(rest?front?.217+.138*paw:.33:k*.219+(run?.147:.108)*gait*sin(phase))+
       .04*press+(front?.20:0)*bow+(wash?m.pawZ:0);
     const footH=cat?.114:low?.112:.129;
     const up=(close?footH*.5:.042)+.077*gait*max(0,cos(phase))+.193*paw+
       .054*press+(wash?m.pawY-.018*m.lick:0)+.066*fall;
     const bend=front?-1:1,elbowZ=(toe+k*.214)*.5+.047*bend;
     const foot=breed===8?0xe1ad69:breed===9||breed===10||id===3||id===5||low?light:id===4?accent:limb;
     if(rest&&panda&&front){
       const U=b*.16,V=.558+.024*sin(t*4),W=.319;
       bar(F,sx,.611,.054,.227*b,.376,.221,.146,dark,loose);
       bar(F,.227*b,.376,.221,U,V,W,.141,dark,loose);
       lump(F,U,V,W,.162,.117,.118,dark);
       if(b===1){
         const dy=.019*sin(t*4);
         bar(F,-.395,.409+dy,.359,.553,.846+dy,.423,.038,0x9db93c);
         for(let j=0;j<5;j++)lump(F,.339+.047*j,.766+.028*j+dy,.429,.133,.041,.167,
           j%2?0x76a03f:0x4a7929,-.31,.62)
       }
       continue
     }
     if(rest&&!front){
       const hip=sx*1.12,ankle=panda?.287:.066;
       lump(F,hip,.161,panda?.01:-.116,width*.619,.262,.377,limb);
       limbBar(F,hip,.17,-.035,hip,.073,ankle,width*.381,limb,loose);
       lump(F,hip,.069,ankle+.035,panda?.184:.147,.139,.176,foot);
       if(panda)lump(F,hip,.076,ankle+.112,.099,.083,.044,0x59423c);
       continue
     }
     if(sleep){
       lump(F,sx*(panda?1.31:1),.101,k*.268,width*.569,.166,.327,limb);
       lump(F,b*width*.394,id<8?.059:.069,k*.43,.137,.118,.147,foot);
       continue
     }
     const jointHeight=(h+up-(front?drop:0))*.54;
     const knee=wash?mix(jointHeight,.283+.065*m.rub,m.weight):jointHeight;
     const px=sx+(wash?m.pawX-b*.021*m.weight:0);
     const elbowX=sx*(close?.931:1)+(wash?b*.108*m.rub:0),wristZ=elbowZ+(wash?.102*m.rub:0);
     // Shoulders and haunches start inside the body. The elbow opens
     // towards its own paw as the animal reaches, steps or grooms.
     limbBar(F,sx*(close?.735:1),rest?h+.155:h+(front?-drop:.03*bow),rest?.121:k*.215,
       elbowX,knee,wristZ,width*(close?(front?.438:.492):.393),limb,loose);
     limbBar(F,elbowX,knee,wristZ,px,up+(close?.01:0),toe,width*(close?.376:.307),limb,loose);
     lump(F,px,up,toe+.036,width*(close?.456:.38),close?footH:.094,close?.167:.164,foot);
     if(close&&front)PetDetails.toes(F,px,up,toe+.036,width*.456,footH,foot)
   }
   const Y=sleep?(id<4?.253:breed===7?.237:.215):rest?panda?.729:.664:hip+(panda?.045:.207);
   const Z=sleep?.421:rest?.195:panda?.394:.341;
   const free=(1-(m?.weight||0))*(1-fall);
   const lift=close&&!pet&&!run&&!action?.fetch?(cat?.64:.38):.15;
   head.multiplyMatrices(F,trs(joint,m?.headX||0,Y+breath-(low?.153:.192)*sniff+(m?.headY||0),Z+.074*sniff+(m?.headZ||0),1,1,1,
     (run?0:look+.142*sin(t*1.7)+.33*shake)*free+(m?.yaw||0),
     sleep?.132:panda?.094+.096*sin(t*4):(.077*sin(step)*gait-lift*near+.795*sniff-.23*call)*free+(m?.pitch||0),
     (.08*sin(t*1.91)+.24*shake+.28*call)*free+(m?.roll||0)));
   const w=panda?.509:id>=9?.36:cat?(breed===7?.52:id===7?.486:.459):id===2?.538:low?.487:.463;
   const H=panda?.039:.012,D=id<8?w*(cat?.38:.404):w*.429;
   if(!close){
     if(lion)for(let i=0;i<10;i++){
       const v=i*TAU/10;
       lump(head,.193*cos(v),.207*sin(v)-.052,-.058,.207,.243,.213,i%2?0x714022:0x885128)
     }
     lump(head,0,0,0,w,w*(id>=8?.921:cat?.813:.852),id>=8?w*.894:2*D,fur);
     if(mask)lump(head,0,-.018,.089,.219,.21,.184,accent);
     if(tiger){
       for(let i=0;i<3;i++)lump(head,0,.055+i*.029,.131-i*.017,.118-i*.012,.017,.045,dark);
       lump(head,0,.081,.116,.022,.085,.029,dark,.53)
     }
     for(const b of [-1,1]){
       const ear=panda?dark:id===3||mask?accent:fur;
       if(id>=8||id===7)lump(head,b*w*.384,w*.357,0,w*.287,w*.296,w*.217,ear);
       else if(id===3)lump(head,.153*b,-.023,-.021,.109,.242,.132,accent,.199,-.21*b);
       else{
         const h=low?.283:.212;
         lump(head,w*.318*b,h*.69,0,.166,h*.751,.123,ear,0,-.319*b);
         lump(head,w*.397*b,h,0,.092,h*.478,.076,ear,0,-.306*b);
         if(fine)lump(head,w*.34*b,h*.797,.051,.078,h*.582,.042,mask?dark:0xe79979,0,-.314*b)
       }
       if(panda||breed===3&&b===1)
         lump(head,b*w*.203,H*.25,D*.82,w*.283,w*.324,.075,dark,0,.424*b);
       if(id>=9){
         lump(head,b*.087,.049,D-.004,.096,.032,.042,light,0,.164*b);
         lump(head,b*.113,-.062,D-.036,.107,.108,.091,light);
         if(tiger)for(let j=0;j<3;j++)lump(head,b*.144,.051-j*.042,.082,.054,.024,.128,dark,.46)
       }
       const blink=sleep||sin(t*2.113)>.995;
       if(fine||id>=8){
         const W=b*w*.206;
         if(cat&&!blink)lump(head,W,H,D,.061,.061,.036,breed===7?0xe9a952:0xb7c467);
         lump(head,W,H,D+.013,panda?.048:.033,blink?.012:.047,.034,panda?0x695041:dark);
         if(!blink)lump(head,W-.006,H+.013,D+.032,.013,.015,.011,0xffffff)
       }
     }
   }
   const muzzle=(cat?.161:panda||id<4?.174:.16),lip=D+(cat?.042:id<4?.077:.091);
   if(action){
     if(action.kind==='pet'&&action.alarmFall!=null)(action.alarmCrown??=V()).set(0,.25,0).applyMatrix4(head);
     if(action.fetch){
       action.fetch.mouth.set(0,-.087,lip+.119).applyMatrix4(head);
       action.fetch.mouthAt=sim
     }
     if(action.patUntil>sim)(action.crown??=V()).set(0,close?w*(cat?.389:.411):.113,.061).applyMatrix4(head)
   }
   if(close)PetDetails.face(head,id,w,H,D,lip,fur,accent,t,sleep,near,action,m,breed);
   else{
     lump(head,0,-.049,D,muzzle,.106,.143,mask||breed===7?accent:light);
     lump(head,0,-.022,lip,.073,.053,.052,cat&&!mask&&breed!==7?0xb57168:dark);
     if(cat&&fine&&action){
       for(const b of [-1,1])for(const h of [-1,1])
         bar(head,b*.038,-.051,lip,b*.206,-.059+h*.029,lip-.022,.006,light);
       if(action.meow>sim)lump(head,0,-.079,lip,.052,.041,.022,0x963b3c)
     }
     if(!cat&&near>.1&&!sleep&&!panda)lump(head,0,-.092,lip-.016,.056,.091,.051,0xde7767);
   }
   if(panda)return;
   if(pet){
     lump(F,0,neck+.033,nose-.01,width*1.11,.072,width*.935,0xc13a28);
     pet.set(0,neck+.061,nose-.01).applyMatrix4(F)
   }
   if(id<8)PetDetails.drawTail(F,id,t,near,rest,h,fur,bow,fall,close,bar,breed);
   else{
     let X=0,R=rest?.172:h+.061,Q=rest?-.231:-.332;
     for(let i=0;i<7;i++){
       const wag=sin(t*4+i*.367),k=i/7;
       const turn=rest?-.36+k*.57:-.8+k*1.41;
       const U=X+.041*wag,Y=R+.081*sin(turn),Z=Q-.081*cos(turn);
       const c=tiger&&i%2===0?dark:fur;
       bar(F,X,R,Q,U,Y,Z,.054,c,loose);
       if(i===6&&id>=9)lump(F,U,Y,Z,.083,.112,.096,dark);
       X=U;R=Y;Q=Z
     }
   }
   if(!fine)return;
   if(breed===8)return;
   if((id===4||id===3||breed===11||breed===9||breed===10)&&close){
     PetDetails.back(F,id,bodyY,width+.043,belly,rest,drop,breed);
     return
   }
   const pattern=rest?head.multiplyMatrices(F,trs(joint,0,h,-.065,1,1,1,0,-.873)):F;
   for(const b of [-1,1])for(let j=-2;j<=2;j++){
     const k=1-.056*j*j;
     if(tiger||id===4){
       lump(pattern,b*width*.497*k,(rest?0:h)+.048,j*(rest?.063:.106),.048,width*.611,.036,
         tiger?dark:breed===12?0x434758:0x985021,j*.128);
       lump(pattern,b*width*.225*k,(rest?0:h)+width*.474*k,j*(rest?.063:.106),width*.559,.044,.041,
         tiger?dark:breed===12?0x434758:0x985021,0,-.438*b)
     }
     if(id===3)lump(pattern,b*.142*k,(rest?0:h)+.072*cos(j*5),j*(rest?.063:.104),.076,.099,.089,dark)
   }
 }
 // The back window is an actual transparent hemisphere. All carriers
 // share one small dynamic batch and leave the centre of the pane clear.
 let canopy;
 function carrier(f,cat,fine,open){
   const fabric=cat?0x327b83:0xdb6c36,band=0x203c4b,rim=0xffe7bd;
   for(const s of [-1,1]){
     bar(f,s*.233,.398,-.178,s*.226,.461,.001,.058,band);
     bar(f,s*.226,.461,.001,s*.24,.304,.171,.057,band);
     bar(f,s*.24,.304,.171,s*.306,-.02,-.075,.042,fabric)
   }
   lump(f,0,.123,-.256,.582,.756,.287,fabric);
   lump(f,0,-.129,-.33,.598,.163,.304,band);
   bar(f,-.107,.485,-.236,.107,.485,-.236,.062,band);
   if(!fine)return;
   for(const s of [-1,1]){
     lump(f,s*.252,.046,-.314,.097,.405,.191,fabric);
     for(let j=0;j<3;j++)lump(f,s*.29,.021+j*.054,-.345,.023,.031,.031,band)
   }
   for(let i=0;i<18;i++){
     const a=i*TAU/18,b=(i+1)*TAU/18;
     bar(f,.25*cos(a),.153+.265*sin(a),-.365,.25*cos(b),.153+.265*sin(b),-.365,.026,rim)
   }
   if(!canopy)canopy=new Batch(new T.SphereGeometry(.5,16,9,0,TAU,0,HPI).rotateX(-HPI),16,true,false,false,
     new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.193,depthWrite:false}));
   // The bubble hinges up at the top rim. A paw and head can peek
   // out through the opening while the visitor strokes the animal.
   const angle=open*1.76;
   model(f,0,.418-.265*cos(angle),-.365-.265*sin(angle),.502,.531,.531,0xafddf1,0,0,angle,0,canopy);
   if(open<.03)for(let i=0;i<4;i++){
     const a=.59+i*.172,b=a+.169;
     bar(f,.196*cos(a),.153+.207*sin(a),-.533,.196*cos(b),.153+.207*sin(b),-.533,.009,0xe6f8fc)
   }
   for(let j=-1;j<=1;j++)lump(f,j*.056,-.143,-.478,.028,.028,.012,rim)
 }
 function carry(pet,f,t,d){
   const {id,cat,breed=id}=pet,[fur,accent]=pet.coat||extra[breed-8]||coats[id],held=pet.mode==='hug';
   const lump=d<100?PetDetails.ball:coarse;
   const fine=d<13**2,breathe=.007*sin(2.46*t);
   const pat=pet.patUntil>sim?clamp((pet.patUntil-sim)/.94):0;
   const open=min(1,pat*5,(1-pat)*8),lean=sin(PI*pat);
   if(!held)carrier(f,cat,fine,open);
   if(held){
     lump(f,-.035,.103+breathe,.342,.476,.223,.228,fur,0,.212);
     lump(f,-.039,.066+breathe,.369,.359,.132,.202,accent);
     if(fine){
       let x=-.19,y=.127,z=.318;
       for(let i=0;i<8;i++){
         const a=1.96+i*.326,X=x+.047*cos(a),Y=y-.047*sin(a),Z=z+.016+.01*sin(4*t+i*.471);
         bar(f,x,y,z,X,Y,Z,.043,i%2?fur:accent,loose);
         x=X;y=Y;z=Z
       }
     }
   }else lump(f,0,.071+breathe,-.394,.293,.251,.145,fur);
   // The window faces local -Z. A cradled cat looks out over the wrist
   // instead. Both blink, follow footsteps and lift a paw under the chin.
   const look=.23*sin(t*1.73)+.075*sin(t*3.71);
   head.multiplyMatrices(f,trs(joint,held?.163:0,(held?.246:.201)+breathe+.036*lean,held?.371+.039*lean:-.434-.108*open,
     1,1,1,(held?.24:PI)+look,.071*sin(t*1.86)-.25*lean,.107*cos(t*1.644)+.188*sin(PI*4*pat)));
   if(pat)(pet.crown??=V()).set(0,.093,.052).applyMatrix4(head);
   const mask=id===6,ear=id===3||mask?accent:fur;
   lump(head,0,0,0,.252,.219,.2,fur);
   if(breed===11)for(const s of [-1,1])lump(head,.059*s,.046,.052,.094,.099,.071,s<0?accent:dark);
   if(mask)lump(head,0,-.017,.061,.202,.172,.104,accent);
   for(const s of [-1,1]){
     if(!cat&&id===3)lump(head,s*.112,-.014,0,.089,.172,.108,ear,.185,-s*.349);
     else{
       lump(head,s*.081,.09,-.005,.096,.114,.077,breed===11?(s<0?accent:dark):ear,0,-s*.416);
       if(fine)lump(head,s*.082,.101,.017,.048,.075,.031,cat?0xe58e86:accent,0,-s*.392)
     }
     const up=s===1?max(0,sin(3.14*t))**4:0;
     lump(f,held?.157+s*.061:s*.078,(held?.107:.029)+up*.052,held?.467:-.493,
       .069,.089,.08,mask?accent:light,.32);
     if(!fine)continue;
     const blink=sin(t*2.27)>.992;
     if(!blink&&cat)lump(head,s*.049,.009,.092,.047,.049,.028,breed===7?0xe9a952:breed===6?0x85ceee:0xa5cd70);
     lump(head,s*.049,.009,.103,.028,blink?.008:.036,.019,dark);
     if(!blink)lump(head,s*.049-.006,.018,.115,.011,.012,.009,0xffffff);
     if(cat)for(const j of [-1,1])bar(head,s*.021,-.039,.128,s*.139,-.044+j*.018,.098,.004,light)
   }
   if(!fine)return;
   lump(head,0,-.039,.088,cat?.112:.138,.079,cat?.077:.118,mask||breed===7?accent:light);
   lump(head,0,-.019,cat?.133:.149,.044,.032,.031,cat&&breed!==7?0xb9646e:dark);
   if(!cat||pet.meow>sim)lump(head,0,-.073,.132,.041,cat?.031:.053,.029,0xd16b73);
   if(id===4)for(let i=-1;i<=1;i++)lump(head,.035*i,.068,.077,.018,.053,.018,breed===12?0x404354:0x833d1c,0,.244*i)
 }
 function flamingo(x,y,z,a,t){
   trs(F,x,y,z,1,1,1,a);
   const h=.794+.052*sin(t),feed=.5+.48*sin(t*.61);
   for(const b of [-1,1]){
     bar(F,b*.073,.034,.043,b*.077,.46,-.065,.028,0x9c4e43);
     bar(F,b*.077,.46,-.065,b*.079,h,.029,.032,0xbe6250);
     lump(F,b*.147,h,-.067,.191,.283,.46,0xe67769)
   }
   lump(F,0,h,.02,.36,.351,.69,0xf1a694);
   const S=.804+.291*feed,D=.284+.153*feed,H=.105+1.261*feed;
   bar(F,0,h,.29,0,S,D,.079,0xec987b,loose);
   bar(F,0,S,D,0,H,.713,.074,0xf69783,loose);
   lump(F,0,H,.716,.157,.139,.211,0xffb591);
   lump(F,0,H-.053,.844,.094,.127,.148,dark,.451)
 }
 function zoo(p){
   if(!player||abs(p.x-2900)>365||abs(p.z+18600)>342||p.y>103||typeof CDPlaces==='undefined')return;
   const t=MarketMoves.clock();
   const ready=id=>{const b=CDPlaces.frontages.get('a'+id)?.lots[0];return b&&!b.down};
   if(abs(p.x-2839)<119&&abs(p.z+18709)<99&&ready(13101)){
     one(8,2838.56,.103,-18713.34,PI-.16,t,0,1);
     one(8,2829.9,.103,-18710.27,PI+.961,t+.33,0,2);
     const u=t*.442;
     one(8,2848.8+1.661*cos(u),.103,-18711.08+1.514*sin(u),-u,t+.8,.626)
   }
   if(abs(p.x-3034)<137&&abs(p.z+18595)<126){
     if(ready(13201)){
       const v=t*.281;
       one(9,3059.4+3.21*cos(v),.112,-18575.84+2.27*sin(v),atan2(-3.21*sin(v),2.27*cos(v)),t,.978);
       one(10,3053.74,.112,-18574.74,PI-.433,t+.3,0,1)
     }
     if(ready(13202)){
       const u=t*.253;
       one(11,3002.7+3.76*sin(u),.112,-18612.7+1.54*cos(u),atan2(3.76*cos(u),-1.54*sin(u)),t,.78)
     }
   }
   if(abs(p.x-2690)<55&&abs(p.z+18501)<65&&ready(13301))
     for(let i=0;i<6;i++)flamingo(2686.3+i*1.53,.128,-18508.12+3.16*sin(i*3.72),1.93+.511*i,t+i)
 }
 return {one,line,zoo,carry}
})();
