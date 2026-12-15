// GARAGEWEAR START
// Original voxel vehicle effects for Tianfu. Geometry changes are local to the
// current vehicle's draw span. Neither collision volumes nor controls are altered.
const GarageWear=(()=>{
 const dark=0x14212b,ink=0x202932,ash=0x393a3f,ash2=0x534843,rust=0x714935,
       steel=0x869bad,edge=0xc2d8d6,warm=0xffde83,gold=0xffad32,hot=0xff632e,
       glass=0x74a2b1,ice=0xc7eff6,night=0x23354a;
 const root=M(),inv=M(),l=M(),r=M(),basis=M(),scratch=M(),lift=M(),tmp=M(),panel=M(),joint=M();
 const points=[-1,1],spot=V(),accent=new T.Color();
 const bits=[],shells=[];
 const MAX_BITS=96,MAX_SHELLS=8;
 let eventID=0,strikes=new WeakMap(),retired=new WeakSet();
 // Rim, lid, rear trim, glass-side landmarks. Local -Z is ahead.
 const hoods=[
   [-1.43,.91,1.34],[-1.43,.91,1.34],[-1.43,.91,1.34],[-1.43,.91,1.34],
   [-1.45,1.14,1.30],[-1.36,.624,1.734],[-1.437,.781,1.45],[-1.66,1.15,1.369],
   null,null,null,null,[-1.53,.862,1.59],[-2.252,1.142,1.10],null
 ];
 const sideMark=[1.014,1.028,1.014,1.014,.985,1.029,1.03,1.033,1.228,1.229,1.261,1.347,.998,1.111,1.25,.078,.253];
 const sideY=[.743,.684,.66,.726,.968,.602,.674,.971,1.029,1.596,1.546,1.113,.763,1.454,1.645,.629,.431];
 const rearMark=[2.166,2.166,2.183,2.193,2.146,2.339,2.347,2.403,4.027,1.942,2.974,2.638,2.424,2.861,3.527,.733,.928];
 const rimY=[.489,.489,.479,.512,.593,.387,.36,.461,.564,1.126,.703,.739,.424,.417,.548];
 const rimZ=[2.211,2.211,2.218,2.208,2.145,2.297,2.243,2.403,4.011,1.786,2.81,2.563,2.34,2.823,3.43];
 const rearY=[.769,.769,.769,.878,1.056,.729,.675,.958,1.127,1.647,1.372,1.113,.791,1.171,1.271,.625,.677];
 const rigSize=[null,{w:2.42,h:1.66,d:5.19,r:.36},{w:2.832,h:2.52,d:6.5,r:.37},{w:6.93,h:1.81,d:6.31,r:.38}];
 let id=0,def=null,hp=1,wear=0,stage=0,tag=0,force=0,level=0,shake=0,glassBudget=0,vehicleColor=0;
 let close=false,veryClose=false,spin=0,wobble=0,speed=0,wing=0;
 const darken=(color,k)=>(((color>>16)*k|0)<<16)|(((color>>8&255)*k|0)<<8)|((color&255)*k|0);
 const approx=(a,b,t=.048)=>abs(a-b)<t;
 const stepNo=h=>h<.29?3:h<.53?2:h<=.77?1:0;
 function part(m,x,y,z,w,h,d,c,t=5,a=0,p=0,b=0,B=dyn){model(m,x,y,z,w,h,d,c,t,a,p,b,B)}
 function bar(m,x,y,u,v,z,width,depth,c,t=5){
   part(m,(x+u)*.5,(y+v)*.5,z,hypot(u-x,v-y)+.002,width,depth,c,t,0,0,atan2(v-y,u-x))
 }
 function pose(c){trs(root,c.x,c.y,c.z,1,1,1,-(c.a||0),c.pitch||0,c.roll||0)}
 function pivot(m,x,y,z,a,p,b,dx=0,dy=0,dz=0){
   trs(m,x+dx,y+dy,z+dz,1,1,1,a,p,b);
   const e=m.elements;
   e[12]-=x*e[0]+y*e[4]+z*e[8];
   e[13]-=x*e[1]+y*e[5]+z*e[9];
   e[14]-=x*e[2]+y*e[6]+z*e[10]
 }
 function tint(B,i,k){
   const a=B.mesh.instanceColor.array,j=i*3;
   a[j]*=k;a[j+1]*=k;a[j+2]*=k
 }
 function paint(B,i,c,t=4){
   B.a.setX(i,t);B.mesh.setColorAt(i,accent.setHex(c,T.LinearSRGBColorSpace))
 }
 function localAt(m,e,j){
   const i=4*j;
   return sqrt(e[i]*e[i]+e[i+1]*e[i+1]+e[i+2]*e[i+2])
 }
 function copyInstance(B,i,j){
   if(i===j)return;
   B.mesh.instanceColor.array.copyWithin(j*3,i*3,i*3+3);
   B.a.array.copyWithin(j*4,i*4,i*4+4)
 }
 function compact(B,a,b){
   if(a===b)return;
   const q=B.mesh.count;
   if(q>b){
     B.mesh.instanceColor.array.copyWithin(a*3,b*3,q*3);
     B.a.array.copyWithin(a*4,b*4,q*4);
     B.mesh.instanceMatrix.array.copyWithin(a*16,b*16,q*16)
   }
   B.mesh.count=q-b+a;B.dirty=true
 }

 // Basis for a pane in vehicle space, independent of how its box was tilted.
 // A card and a full-width window box therefore use the same fracture pattern.
 function face(e,u,v,n,a,b,d,sign){
   const f=basis.elements;
   let U=1/a,V=e[v+1]<0?-1/b:1/b,N=sign/d;
   for(let j=0;j<3;j++){
      f[j]=e[u+j]*U;f[j+4]=e[v+j]*V;f[j+8]=e[n+j]*N;
      f[j+12]=e[12+j]+.5*e[n+j]*sign
   }
   if(f[0]*(f[5]*f[10]-f[6]*f[9])+f[1]*(f[6]*f[8]-f[4]*f[10])+f[2]*(f[4]*f[9]-f[5]*f[8])<0){
      f[0]*=-1;f[1]*=-1;f[2]*=-1
   }
   panel.multiplyMatrices(root,basis)
 }
 function cracks(w,h,x,y,f){
    const R=min(w*.53,h)*f;
    if(R<.07)return;
    const rays=veryClose&&stage<3?6:4;
    for(let j=0;j<rays;j++){
       const a=j*TAU/rays+.216+tag*.089;
       const reach=(j%2===0?.52:.321)*R;
       const dx=x+cos(a)*reach*.427,dy=y+sin(a)*reach*.427;
       const u=clamp(dx+cos(a+.332)*reach*.627,-w*.475,w*.475);
       const v=clamp(dy+sin(a+.332)*reach*.627,-h*.47,h*.47);
       bar(panel,x,y,dx,dy,.015,.018,.016,j%3?ice:glass);
       bar(panel,dx,dy,u,v,.014,.012,.012,j%2?glass:ice);
       if(j%2&&rays>4)bar(panel,dx,dy,dx+cos(a-.78)*reach*.22,dy+sin(a-.78)*reach*.22,.014,.009,.011,ice)
    }
    part(panel,x,y,.014,R*.132,R*.098,.021,ice,5,0,0,.58);
    part(panel,x,y,.027,R*.069,R*.052,.01,dark,4,0,0,.58)
 }
 function pane(w,h,open,side=false,grain=0){
    if(!open){
       if(glassBudget>0&&close){glassBudget--;cracks(w,h,(grain?.23:-.22)*min(w,h*1.68),.056*h,stage>=2?.763:.624)}
       return
    }
    const g=side?.79:stage===3?.62:.37;
    const center=side?-.06:stage===3?.016:-.178;
    const left=(center-.5*g)*w,right=(center+.5*g)*w;
    const L=w*.5+left,R=w*.5-right;
    const offset=side?-.034:-.017;
    if(L>.037)part(panel,-w*.5+L*.5,0,offset,L,h,.047,night,6);
    if(R>.037)part(panel,w*.5-R*.5,0,offset,R,h,.047,night,6);
    const span=right-left,s=stage===3?.053:.084;
    for(let k of points)part(panel,(left+right)*.5,k*(.5-s*.5)*h,offset,span+.009,h*s,.047,k>0?glass:night,6);
    if(!close)return;
    const teeth=side?4:6;
    for(let j=0;j<teeth;j++){
       const k=j%2?1:-1,len=h*(.152+.045*((j*7+grain+tag)%4));
       const step=span/(teeth-1),X=left+j*step;
       const p=clamp(X,left+step*.31,right-step*.31);
       const y=k*(h*.462-.44*len);
       part(panel,p,y,.002,step*.698,len,.032,j%3?0x254459:glass,6,0,0,k*(j%3-.73)*.43);
       if(!side&&j<5)part(panel,p+.018,y-k*len*.47,.012,step*.627,.022,.015,glass,5,0,0,k*.34)
    }
    if(side||!glassBudget)return;
    if(R>.23&&stage===2){
       glassBudget--;
       const u=right+R*.27;
       for(let j=-1;j<2;j++)bar(panel,right+.016,.042,u+(j+1)*R*.101,j*.303*h,.021,.012,.011,ice)
    }
 }
 function glassPart(B,i,e,x,y,z){
    if(!stage||level>1)return true;
    const w=localAt(l,e,0),h=localAt(l,e,1),d=localAt(l,e,2);
    if(w<.03||h<.03||d<.028)return true;
    if(w<.191&&h>.37&&d>.35&&abs(x)>.38){
       const lost=stage>=2&&x>0||stage===3;
       if(lost||close&&stage>1&&glassBudget){
          face(e,8,4,0,d,h,w,x<0?-1:1);
          pane(d,h,lost,true,1)
       }
       return !lost
    }
    if(w<.49)return true;
    // Large cabin blocks get real openings in their sides and a dark low sill.
    if(min(h,d)>.29){
       if(stage<2||id===11)return true;
       if(id===10){tint(B,i,.63);return true}
       if(d>.4)for(let k of points){
          face(e,8,4,0,d,h,w,k);
          const bus=id===8;
          if(k>0||stage===3){
             if(bus){
                const L=d/5;
                for(let j=0;j<5;j++){
                   placeSection(j,L,h,k)
                }
             }else pane(d,h,true,true,1)
          }else part(panel,0,0,-.033,d,h,.071,night,6)
       }
       if(id===8||id===9){
          face(e,0,4,8,w,h,d,1);
          pane(w,h,true,false,1)
       }
       // Keep the wall behind occupied seats and a padded back on broad bodies.
       part(root,x,y-.414*h,z,w*.976,h*.186,d*.971,dark,4);
       if(id===8&&close)for(let j=0;j<4;j++)for(let k of points){
          part(root,k*.727,1.681,-1.336+j*1.367,.571,.739,.16,0x26555c,5,0,.114);
          part(root,k*.727,2.093,-1.285+j*1.367,.481,.117,.175,edge,4)
       }
       return false
    }
    if(d<.215&&h>.322){
       const sign=z<0?-1:1;
       face(e,0,4,8,w,h,d,sign);
       const lost=stage>=2&&(z<0||stage===3||id===13&&x>.1);
       pane(w,h,lost,false,z>0?1:0);return !lost
    }
    if(h<.182&&d>.34&&abs(e[9]/d)>.18){
       face(e,0,8,4,w,d,h,1);
       const lost=stage>=2&&(z<0||stage===3);
       pane(w,d,lost,false,z>0?1:0);return !lost
    }
    return true
 }
 function placeSection(j,L,h,k){
    const x=(j-2)*L;
    if((j+k+3)%3===0||stage===2&&j===1){
       part(panel,x,0,-.028,L-.081,h,.066,night,6);
       return
    }
    for(let s of points){
       part(panel,x,.438*h*s,-.031,L-.073,.12*h,.075,night,6);
       if(close){
          part(panel,x+s*L*.259,h*.329*s,-.021,L*.184,.23*h,.045,glass,6,0,0,s*.294);
          part(panel,x-s*L*.197,h*.338*s,-.027,L*.269,.208*h,.056,night,6,0,0,-s*.476)
       }
    }
    part(panel,x-.487*L,0,-.046,.067,h,.124,dark)
 }

 function hood(id,x,y,z){
    const v=hoods[id];
    if(!v||abs(x)>.794)return false;
    if(id<4)return z<-.913&&z>-1.948&&y>.887&&y<1.09;
    if(id===4)return y>=1.116&&y<1.385&&z<-.917&&z>-1.999;
    if(id===6)return z<-1.128&&z>-1.97&&(y>.713&&y<.91||approx(y,.69));
    return approx(v[0],z,.19)&&approx(v[1],y,.143)
 }
 function roller(B,e,x,y,z){
    if(id>=15||stage<1||x<def.track*.35)return false;
    const half=def.axle*.5;
    const track=id===9||id===11;
    if(track){
       if(y>def.r*2.03)return false;
       const offset=clamp(z/half);
       e[12]+=.011*stage+.025*offset*wear;
       e[13]-=(.053+.021*wobble)*wear*offset;
       e[14]+=wobble*.018*wear;
       return true
    }
    if(y>def.r+.231||abs(abs(z)-half)>.352)return false;
    if(B!==wheel&&abs(x-def.track*.52)>.467)return false;
    const forward=z<0;
    const s=forward?1:.78,q=wear*wear*s;
    const tilt=-q*(.194+.132*wobble);
    pivot(joint,def.track*.5,def.r,forward?-half:half,
       q*(.104+.122*sin(spin*.84)),0,tilt,q*.084,q*(.009+.023*wobble),0);
    l.premultiply(joint);
    return true
 }
 function profile(B,i,t,e,x,y,z){
    if(id>=15){
       if(stage>1&&x>.083&&y>.787&&z<-.326&&t!==0){
          e[12]+=.018*stage;e[13]-=.021*stage
       }
       return !(id===16&&stage===3&&t===7&&x>.08)
    }
    if(t===0)return true;
    // Keep livery legible even as the original low tier body turns brown.
    if(id<=3){
       if(t===47){e[12]+=(x<0?-.012:.012);return true}
       if(hp<.34&&t===5){
          const color=B.mesh.instanceColor.array,j=i*3;
          if(approx(color[j],102/255,.002)&&approx(color[j+1],79/255,.002)&&approx(color[j+2],74/255,.002))
             paint(B,i,darken(vehicleColor,id===1?.811:.687),5)
       }
    }else if(t===52||stage===3&&((t===4&&approx(localAt(l,e,0),.412,.003)&&approx(localAt(l,e,2),.859,.003))||(t===7&&approx(localAt(l,e,0),.071,.003)&&approx(localAt(l,e,2),.309,.003))))return false;
    if(t===6)return glassPart(B,i,e,x,y,z);
    const L=def.d*.5,W=def.w*.5,H=def.h,ax=abs(x);
    if(id===4&&z>2.211&&y>.696&&ax<.525){
       if(stage>=3)return false;
       if(stage===2)l.premultiply(lift);
       return true
    }
    if(roller(B,e,x,y,z))return true;
    // A broken running light and its halo share the same right-hand threshold.
    const lamp=t===7&&abs(z)>L*.601&&y<H*.688||
      id<4&&t===5&&approx(y,.812,.016)&&approx(z,2.183,.016);
    if(lamp&&x>=-.016){
       if(hp<.33){
          if(ax<.043){
             const w=localAt(l,e,0);
             e[0]*=.472;e[1]*=.472;e[2]*=.472;e[12]-=w*.26
          }else if(stage===3)return false;
          else paint(B,i,dark)
       }else if(stage>=2&&sin(sim*17.06+z+tag*.977)<-.64)paint(B,i,0x513f37,5)
    }
    if(t===7&&hp<.256&&x>.009&&y>H*.705)paint(B,i,dark,4);
    if(stage&&id===1&&y>1.68){
       if(stage===3)return false;
       pivot(joint,.059,1.702,0,-.059*stage,.031*stage,.09*stage,.082*stage,.011*stage,.129*stage);
       l.premultiply(joint);return true
    }
    if(id===5&&z>1.812&&y>1.054||id===2&&z>1.83&&y>1.005){
       if(stage===3)return false;
       pivot(joint,-.57,1.05,1.97,-.044*wear,.09*wear,-wing,0,.036*wear,.05*wear);
       l.premultiply(joint);return true
    }
    if(id===3&&z>2.105&&y>1.107){
       if(stage===3)return false;
       pivot(joint,0,1.025,2.114,0,wear*1.165,.041*wear,0,0,.04*wear);
       l.premultiply(joint);return true
    }
    if(stage>=2&&x>0){
       // The curb mirror clips away first. Keep broad door frames and roof rails.
       if((id<=3&&x>1.041&&approx(z,-.73,.121)&&y>1.096)||
          (id===4&&approx(z,-.639,.051)&&x>1.081)||
          (id===5||id===6)&&x>1.019&&approx(z,-.414,.077)&&y>.912||
          id===7&&approx(z,-.546,.043)&&y>1.31||
          id===8&&x>1.323&&z<-3.4&&y>1.84||
          id>=12&&x>W*.885&&z<-.55&&y>.737*H&&y<.924*H&&z>-L*.939&&localAt(l,e,2)<.331)return false
    }
    if(hood(id,x,y,z)){
       l.premultiply(panelHinge);
       if(stage>=2)tint(B,i,stage===3?.725:.882);
       return true
    }
    // Each body panel keeps its own transform. The outer corners fold furthest.
    const fromFront=clamp((-z/L-.652)*3.16),fromRear=clamp((z/L-.709)*3.33);
    const side=clamp(.48+.54*x/W,.21,1);
    const dent=(.038+wear*.962)*(fromFront+fromRear)*side;
    if(stage&&y>H*.741&&id!==9&&id!==14&&id!==8){
       e[13]-=wear*wear*(.024+side*.044);
       e[12]+=.064*wear*wear;
       e[1]-=e[0]*wear*wear*.031
    }
    if(dent>.002&&y<H*.661){
       const end=z<0?-1:1;
       const force=dent*(z<0?1:.83);
       const bumper=y<H*.389;
       const d=bumper?.161:.108;
       e[14]-=end*d*force;
       e[13]+=force*((bumper?-.147:.047)+.059*sin(7.32*z+tag));
       e[12]-=force*x*.079;
       e[1]-=e[0]*.134*force;
       e[2]-=e[0]*end*.116*force;
       if(stage>=1&&!lamp)tint(B,i,1-.199*force)
    }
    if(stage>=1&&x>W*.718&&y<H*.619&&abs(z)<L*.63){
       const q=wear*clamp((x/W-.705)*4.1);
       e[12]-=q*(id<4?.027:.069);e[13]-=q*.045;
       e[9]+=e[10]*.065*q;e[8]+=e[10]*.041*q;
       if(stage===3)tint(B,i,.817)
    }
    return true
 }
 const panelHinge=M();
 function work(B,a,end){
    let j=a;
    for(let i=a;i<end;i++){
       B.mesh.getMatrixAt(i,l);
       l.premultiply(inv);
       const e=l.elements,x=e[12],y=e[13],z=e[14],t=B.a.getX(i);
       if(!profile(B,i,t,e,x,y,z))continue;
       copyInstance(B,i,j);
       B.mesh.setMatrixAt(j++,r.multiplyMatrices(root,l))
    }
    compact(B,j,end)
 }

 function marks(c){
    if(!close||dyn.mesh.count>dyn.cap-72)return;
    const k=stage,id2=id>=15;
    if(id2){
       if(k<1)return;
       const electric=id===16;
       part(root,electric?.252:.082,electric?.492:.672,electric?.424:.561,.031,.045,.294,ink,4,0,-.511);
       if(k>=2){
          part(root,electric?.261:.089,electric?.537:.718,electric?.354:.493,.035,.024,.159,edge,4,0,.166);
          if(electric)part(root,.244,.648,.928,.146,.044,.017,ash,4,0,.251,.311)
       }
       return
    }
    // Surface chips include a pale edge and exposed substrate. Readable from chase view.
    const px=sideMark[id],py=sideY[id],pz=id===9?.82:id===8?1.972:id>=13?.917:.324;
    const z0=rearMark[id],y0=rearY[id],h=def.h;
    const sz=clamp(.632+wear*.721,.642,1.18);
    const xoff=def.w*.289;
    const stain=darken(vehicleColor,.317);
    for(let s of points){
       if(s<0&&k===0)continue;
       const bodyX=s*(px+.018-(s>0&&k&&id>=4?.026*wear:0));
       for(let j=0;j<(k>=2?3:2);j++){
          const W=(.432-j*.091)*sz,ri=.147*s+.079*j;
          part(root,bodyX,py+.058*j,pz-.099*j,.052,.045,W,stain,4,0,ri);
          part(root,bodyX+s*.022,py+.021+.058*j,pz-.081*j,.031,.017,W*.828,steel,5,0,ri)
       }
    }
    const rearZ=z0+.029-wear*.044;
    for(let j=0;j<(k?3:2);j++){
       const x=-xoff*(.663+.099*j),y=y0-.121+j*.052-wear*.039;
       const slope=-.123-j*.043;
       part(root,x,y,rearZ,.38*sz-.048*j,.044,.061,ink,4,0,0,slope);
       if(j<2)part(root,x-.023,y+.019,rearZ+.026,.283*sz,.018,.017,steel,4,0,0,slope)
    }
    if(k>=1){
       const Y=rimY[id],Z=rimZ[id];
       if(id!==9&&id!==11){
          const length=min(1.278,def.w*.496),left=-length*.29;
          const tilt=k<2?-.067:-.109-.171*wear+.041*wobble;
          const fixed=Y-.023;
          const X=left+cos(tilt)*length*.5,V=fixed+sin(tilt)*length*.5;
          const shade=id===4||id===5||id===10?ink:ash;
          part(root,left,fixed,Z+.043,.221,.135,.274,shade,4);
          part(root,left,fixed,Z+.175,.073,.072,.044,steel);
          part(root,X,V,Z+.103,length,.129,.141,shade,4,-.041,-.057,tilt);
          part(root,X,V+.023,Z+.183,length*.936,.033,.031,steel,5,-.041,-.057,tilt);
          if(k>=2){
             const end=left+cos(tilt)*length;
             const tip=fixed+sin(tilt)*length;
             part(root,end,tip,Z+.133,.204,.073,.128,rust,4,.082,.13,tilt+.372);
             if(veryClose)part(root,end-.053,tip+.044,Z+.182,.081,.067,.047,steel,4,0,0,tilt)
          }
       }
       if(id===4&&k>=3){
          part(root,0,1.147,2.155,.435,.366,.166,ink);
          part(root,0,1.116,2.257,.159,.177,.155,steel,4,.053,.214,.244)
       }
       if(id===5&&k===3||id===2&&k===3){
          for(let s of points)part(root,s*.54,1.012,1.934,.108,.188,.164,ash,4,.106*s,.211,.363*s)
       }
    }
    if(k>=2&&hoods[id]){
       const q=hoods[id],y=q[1]-.007;
       part(root,0,y,q[0],1.48,.093,q[2]*.912,ink,4,0,-.033);
       if(veryClose)for(let j=-2;j<=2;j++){
          part(root,j*.199,y+.039,q[0],.126,.09,q[2]*.731,ash2,4,0,-.074)
       }
    }
    if(hp<.33){
       const rx=id===9?.935:id===11?1.023:id===4?.778:id===8?1.033:min(1.021,def.w*.313);
       const ry=id===4?1.044:id===5?.728:id===7?.979:id===8?1.115:id===9?1.37:id===13?1.118:id===14?1.02:y0;
       part(root,rx,ry,rearZ-.038,.293,.172,.079,dark,4,.079,0,-.109);
       if(veryClose){
          part(root,rx+.019,ry,rearZ+.006,.109,.051,.054,0x633731,4,.117,.162,.39);
          part(root,rx+.122,ry-.042,rearZ+.009,.039,.139,.048,steel,4,.157,.19,.29)
       }
    }
    if(k>=2&&id<=3){
       for(let s of points){
          const x=.451*s;
          part(root,x,1.083,.244,.519,.346,.189,ink,4,0,.181);
          part(root,x,1.326,.284,.353,.218,.131,ash,4,0,.097);
          part(root,x,1.358,.357,.296,.021,.031,steel)
       }
    }
    if(k>=2&&(id===5||id===6||id===7||id===12||id===13||id===14)){
       const large=id>=13;
       const Y=id===7?1.273:large?id===13?1.544:1.797:id===12?1.073:.984;
       const Z=id===7?.589:large?id===13?-1.202:-1.826:.403;
       for(let s of points){
          const x=s*(large?.588:.433);
          part(root,x,Y,Z,.511,.397,.193,ink,4,0,.093);
          part(root,x,Y+.168,Z+.059,.346,.212,.161,id===5?rust:ash,4,0,.13);
          part(root,x,Y+.199,Z+.142,.231,.027,.028,steel)
       }
    }
    if(k===3&&speed>.096&&veryClose){
       for(let j=0;j<3;j++){
          const t=(sim*4.71+tag*.113+j*.34)%1;
          part(root,px*.812+.079*j,.124+.107*sin(t*PI),def.axle*.5+.411+t*1.279,.025,.031,.181,j===0?gold:hot,7,.074*j,-.187+.36*t,0,drops)
       }
    }
    if(force>.06&&veryClose){
       for(let j=0;j<5;j++){
          const t=1-force;
          part(root,.893+sin(j*2)*t*.53,y0+cos(j*2)*t*.72,z0+.144+t*(.414+.141*j),.027,.036,.211*force,j%2?hot:warm,7,j*.819,-.433,0,drops)
       }
    }
 }
 function car(c,base){
    if(!c||c.dead||!c.def||!(c.hull<c.hullMax)||c.rig||StreetDamage.mask(c))return base(c);
    const eye=camera.position,d=(c.x-eye.x)**2+(c.y-eye.y)**2+(c.z-eye.z)**2;
    const near=c===vehicle||d<76*76;
    if(!near)return base(c);
    const start=dyn.mesh.count,startW=wheel.mesh.count;
    const result=base(c);
    const end=dyn.mesh.count,endW=wheel.mesh.count;
    if(start===end&&startW===endW||end>dyn.cap-192||endW>wheel.cap-12)return result;
    id=c.style;def=c.def;
    if(id<0||id>16)return result;
    hp=clamp(c.hull/c.hullMax);
    const D=1-hp;stage=stepNo(hp);wear=clamp((D-.026)*1.219);
    close=c===vehicle||d<39*39;veryClose=c===vehicle||d<21*21;
    level=veryClose?0:close?1:2;
    tag=(id*7+(c.color||0)%3)%7;vehicleColor=c.color??def.color??steel;
    const hit=strikes.get(c);
    force=hit?hit.k*clamp(1-(sim-hit.t)*3.482):0;
    speed=clamp(abs(c.sp||0)/11);
    shake=force*.131+speed*.072;
    spin=c.tyrePhase??(c.trip||0)/.43;
    wobble=sin(spin*1.13)*speed+.41*force;
    glassBudget=close?(veryClose?2:1):0;
    wing=(.127+shake*.244)*wear+speed*wear*.044*sin(sim*19.317);
    pose(c);inv.copy(root).invert();
    const front=hoods[id];
    if(front){
       const q=front,h=clamp((D-.152)*1.178);
       const a=h*(.391+shake*.62+speed*.054*sin(sim*18.83+tag));
       pivot(panelHinge,0,q[1],q[0]+q[2]*.438,.025*h,a,-.058*h,0,.052*h,0)
    }
    if(id===4&&stage===2)pivot(lift,-.207,1.318,2.154,.147*wear,.087+wobble*.03,-.417,-.097,-.102,.033);
    work(dyn,start,end);
    work(wheel,startW,endW);
    marks(c);
    return result
 }

 // Attachment fragments are independent visual objects. Their initial velocity
 // includes the carrier's motion. Local noise never consumes gameplay randomness.
 let random=37;
 function noise(){
    random=(Math.imul(random,1664525)+1013904223)>>>0;
    return random/4294967296
 }
 function jitter(v){return (noise()*2-1)*v}
 function wake(c){
    random=(Math.imul(++eventID,2654435761)^(floor(c.x*71)+floor(c.z*37))^(c.color||0))>>>0;
    pose(c)
 }
 function far(c){
    if(c===vehicle)return false;
    // A chase camera can lag a teleport or a cut. Always keep a contact
    // involving the currently driven car within the nearby wear budget.
    if(vehicle&&(vehicle.x-c.x)**2+(vehicle.y-c.y)**2+(vehicle.z-c.z)**2<12*12)return false;
    const p=camera.position;return (p.x-c.x)**2+(p.y-c.y)**2+(p.z-c.z)**2>128*128
 }
 function discard(a,i){const q=a.pop();if(i<a.length)a[i]=q}
 function toss(c,type,x,y,z,w,h,d,color,lift=3){
    if(bits.length>=MAX_BITS){
       let k=0;
       for(let j=1;j<bits.length;j++)if(bits[j].ttl<bits[k].ttl)k=j;
       discard(bits,k)
    }
    const a=c.a||0,si=sin(a),co=cos(a),u=x<0?-1:1;
    const wheel=type==='tyre',tiny=type==='shard';
    const mass=wheel?.87:tiny?.18:.51;
    const vx=(.941+noise()*1.829)*u*(tiny?1.58:1);
    const vz=(z<0?-1:1)*(1.07+noise()*1.676)-(c.sp||0)*(.811+mass*.179);
    spot.set(x,y,z).applyMatrix4(root);
    bits.push({
      x:spot.x,y:spot.y,z:spot.z,vx:vx*co-vz*si+(c.vx||0)*.76,vy:lift*(.72+noise()*.631)+(c.vy||0)*.56,
      vz:vx*si+vz*co+(c.vz||0)*.76,
      a:-a+jitter(.41),p:jitter(.361),b:wheel?HPI+jitter(.104):jitter(.445),
      da:jitter(wheel?2.7:5.1),dp:wheel?-(c.sp||4.1)/(w*.53)+jitter(4):jitter(6.5),db:wheel?jitter(1.9):jitter(7.4),
      mass,w,h,d,color,type,ttl:(wheel?6.7:tiny?1.576:4.15)+noise()*1.19,
      age:0,hops:0,wet:false,splash:0,settled:false
    })
 }
 function splinter(c,n,x,y,z){
    for(let j=0;j<n;j++){
       const a=.066+noise()*.118;
       toss(c,'shard',x+jitter(.43),y+jitter(.17),z+jitter(.19),a,.044,a*1.733,j%3===0?ice:j%3===1?glass:night,2.07+noise()*2.61)
    }
 }
 function thrown(c,id){
    const color=c.color??c.def?.color??steel;
    if(id===4)toss(c,'tyre',0,1.248,2.382,.969,.321,.969,dark,2.63);
    else if(id===2||id===5||id===6)toss(c,'wing',0,id===5?1.14:1.028,id===6?2.19:2.068,id===5?1.836:1.61,.071,.26,id===5?dark:color,3.23);
    else if(id===1)toss(c,'sign',0,1.897,.011,.834,.319,.366,0xecdbb4,3.98);
    else if(id===3)toss(c,'skin',0,1.141,2.118,1.91,.398,.162,color,2.67);
    else if(id>=12&&id<=14)toss(c,'light',.749,c.def.h*.858,-.47,.42,.157,.258,0x2269bf,3.91);
    else if(id===8)toss(c,'skin',1.21,1.59,1.371,.179,.583,1.145,color,2.97);
    else if(id===15||id===16||c.def?.motorbike)toss(c,'skin',.191,.768,.594,.208,.061,.223,color,2.27);
    else if(id>16)toss(c,'skin',id===19?2.81:.873,1.26,1.147,.911,.157,.625,color,3.18);
    else toss(c,'skin',.71,.544,c.def.d*.461,.883,.151,.182,color,3.39)
 }
 // Six local wear zones travel with the original car and are discarded with it.
 // A wall may be a whole building. Sample its nearest extent, not its centre.
 // When there is no reported contact, use drift, travel direction and impact
 // impulse. No additional queries against the city or persistent decal lists.
 function stamp(c){
    if(!c||!c.hullMax||c.hull>=c.hullMax)return null;
    return strikes.get(c)||null
 }
 // A falling section compresses the bonnet, passenger cell and tail in
 // different proportions. The contact point is in world coordinates.
 function roof(c,p,amount){
    if(!c||c.rig||c.dead||!p||c.style>=15||!(c.hullMax>c.hull&&c.hull>0&&amount>0))return;
    const hp=c.hull/c.hullMax,loss=min(1-hp,amount/c.hullMax);
    const st=strikes.get(c)||{},old=st.roof;
    const co=cos(c.a),si=sin(c.a),dx=p.x-c.x,dz=p.z-c.z;
    const x=clamp(2*(co*dx+si*dz)/c.def.w,-1,1);
    const z=clamp(2*(co*dz-si*dx)/c.def.d,-1,1);
    const keep=old?clamp((1-hp-loss)/max(.001,old.loss)):0;
    const power=clamp(1.16*sqrt(loss));
    const press=(slot,center)=>clamp((old?.[slot]||0)*keep+power*max(.115,1-abs(z-center)*.917));
    st.roof={nose:press('nose',-.78),middle:press('middle',0),tail:press('tail',.78),x,loss:1-hp};
    strikes.set(c,st);
    if(!far(c)&&loss>.145){
       wake(c);
       splinter(c,4,x*c.def.w*.4,c.def.h*.79,z*c.def.d*.38);
       toss(c,'skin',x*c.def.w*.339,c.def.h*.77,z*c.def.d*.4,.486,.062,.318,c.color??ash,2.28)
    }
 }
 function compression(c){
    const r=stamp(c)?.roof;
    if(!r)return null;
    r.fade=clamp((1-c.hull/c.hullMax)/max(.001,r.loss));
    return r
 }
 // Two bits per light. Damage in one corner must never knock out the
 // opposite lamp. Partial repair restores its previous output in stages.
 function lampBits(st,hp){
    if(!st?.zones||hp>=1)return 0;
    const a=st.zones,r=min(1,(1-hp)/max(.00001,1-st.hp));
    let v=0;
    for(let i=0;i<4;i++){
       const j=i<2?i:i+2;
       const d=(st.road?1.74*a[j]:a[j]+.139*a[2+(i&1)])*r;
       v|=(d<.081?0:d<.167?1:d<.283?2:3)<<(2*i)
    }
    return v
 }
 function lamps(c){
    const panels=StreetDamage.stamp(c);if(panels?.mask)return panels.lamps;
    const st=stamp(c);
    if(!st?.zones)return -1;
    const hp=clamp(c.hull/c.hullMax);
    return hp===st.hp?st.lamps:lampBits(st,hp)
 }
 function locate(c,from,f,st,before,hp,loss){
    const si=sin(c.a),co=cos(c.a);
    let u=0,v=0;
    if(from&&Number.isFinite(from.x)&&Number.isFinite(from.z)){
       const dx=from.x-c.x,dz=from.z-c.z,m=from.def||from;
       const r=from.def?from.a||0:0,C=cos(r),S=sin(r);
       const X=clamp(dx*C+dz*S,-.5*(m.w||0),.5*(m.w||0)),Z=clamp(dz*C-dx*S,-.5*(m.d||0),.5*(m.d||0));
       const k=from.def?.563:.984;
       const x=dx-k*(X*C-Z*S),z=dz-k*(X*S+Z*C);
       u=(co*x+si*z)*2/f.w;
       v=(co*z-si*x)*2/f.d
    }
    if(max(abs(u),abs(v))<.144){
       const lateral=(c.slip||0)-((c.vx||0)*co+(c.vz||0)*si);
       const forward=(c.sp||0)-((c.vx||0)*si-(c.vz||0)*co);
       if(abs(lateral)+abs(forward)>.75){
          u=lateral*1.271-.053*(c.spin||0);
          v=-forward
       }else{
          // A directionless event keeps its first point unless the car was repaired.
          u=st.u??.491;v=st.v??-1
       }
    }
    const d=max(.001,abs(u),abs(v));u/=d;v/=d;
    const side=u<-.038?-1:u>.038?1:st.side||1;
    const front=clamp((-v-.232)/.553),back=clamp((v-.232)/.553),left=clamp(.5-.672*u);
    const dz=[front,1-front-back,back],fresh=before>.9995||!st.zones;
    const q=st.zones||(st.zones=new Float32Array(6));
    const healing=fresh?0:min(1,(1-before)/max(.001,1-(st.hp??1)));
    let peak=0;
    for(let i=0;i<6;i++){
       const value=dz[i>>1]*(i&1?1-left:left);
       q[i]=min(1,q[i]*healing+loss*value);peak=max(peak,q[i])
    }
    const a=q[0]+q[2]+q[4],b=q[1]+q[3]+q[5];
    // Once a mirror has fallen, a scrape elsewhere may not swap the missing side.
    if(fresh||before>=.53)st.side=abs(a-b)<.006?side:a>b?-1:1;
    st.hitSide=side;st.u=u;st.v=v;st.hp=hp;
    const fore=q[0]+q[1],aft=q[4]+q[5];
    st.end=fore>=aft?-1:1;
    st.front=clamp(fore/max(.016,1-hp));
    st.back=clamp(aft/max(.016,1-hp));
    let pack=st.side<0?4096:0;
    for(let i=0;i<6;i++){
       const w=q[i]/max(.00008,peak);
       pack+=(w<.075?0:w<.339?1:w<.717?2:3)<<(2*i)
    }
    if(fresh)st.buckled=false;
    st.mask=pack*2+(st.buckled?16384:0);
    st.noseDamage=clamp(fore*1.232);
    st.tailDamage=clamp(aft*1.232)
 }
 function impact(c,amount,from=null){
    if(!c||c.dead||!(c.hullMax>0)||!(amount>0))return;
    if(c.hull+amount>=c.hullMax-.001)strikes.delete(c);
    if(far(c))return;
    if(Number.isInteger(from?.panel)&&Number.isFinite(from.lx)){
       // One hit, one position. Leave other mirrors, windows and bumpers attached.
       if(!c.hull)return;
       wake(c);
       const {lx:x,ly:y,lz:z}=from;
       const n=amount>c.hullMax*.14?4:2;
       for(let i=0;i<n;i++)toss(c,'flake',x+jitter(.07),y+jitter(.04),z+jitter(.09),
         .084+noise()*.088,.034,.132,i%2?steel:c.color??ash,1.43+noise()*1.39);
       if(y>c.def.h*.55)splinter(c,3,x,y,z);
       return
    }
    const hp=clamp(c.hull/c.hullMax),loss=amount/c.hullMax;
    const before=clamp(hp+loss);
    const id=c.rig?16+c.support:c.style,f=c.rig?rigSize[c.support]:c.def;
    if(!f)return;
    const st=strikes.get(c)||{};
    const fitted=id<=7||id===12,old=fitted?lampBits(st,before):0;
    if(fitted){
       locate(c,from,f,st,hp>0?before:st.hp??before,hp,loss);
       if(from?.type==='car'&&!from.rig){
          st.road=true;
          if(hp<=.89){st.buckled=true;st.mask|=16384}
       }
       st.lamps=lampBits(st,hp)
    }
    if(!c.hull){strikes.set(c,st);return}
    if(before>=.29)st.lost=false;
    strikes.set(c,st);st.t=sim;st.k=clamp(.172+loss*3.24);
    const A=hp<=.77&&before>.77,B=hp<.53&&before>=.53,C=hp<.33&&before>=.33,D=hp<.29&&before>=.29;
    if(fitted&&st.lamps!==old){
       pose(c);
       for(let i=0;i<4;i++){
          const next=(st.lamps>>(i*2))&3,prev=(old>>(i*2))&3;
          if(next!==3||prev===3)continue;
          const side=i&1?1:-1;
          if(i<2)toss(c,'light',side*f.w*.324,f.h*.401,-f.d*.497,.273,.089,.122,0xffcf91,2.526);
          else toss(c,'light',side*f.w*.327,rearY[id],rearMark[id],.244,.106,.115,0xa53535,3.019)
       }
    }
    if(!A&&!B&&!C&&!D&&(loss<(fitted&&c===vehicle?.024:.094)||sim-(st.chips??-10)<.137))return;
    wake(c);st.chips=sim;
    const two=id===15||id===16||f.motorbike,side=st.side||1,x=side*f.w*.383,y=f.h*.711,z=f.d*.378;
    if(fitted&&from?.type==='car'&&st.buckled){
       const flank=abs(st.v)<.393,hitX=st.hitSide*f.w*.467;
       const row=flank?2:st.v<0?0:4,mask=1<<(row+(st.hitSide>0?1:0));
       const zone=st.zones[row+(st.hitSide>0?1:0)];
       if(zone>(flank?.27:.154)&&!(st.off&mask)){
          if(flank)toss(c,'outer',hitX,f.h*.42,st.v*f.d*.45,.096,.574,1.19,c.color,3.67);
          else toss(c,'skin',hitX*.614,f.h*.319,st.end*f.d*.47,.79,.183,.233,c.color,3.28);
          splinter(c,3,hitX*.77,f.h*.64,st.v*f.d*.4);
          st.off=(st.off||0)|mask
       }
    }
    if(A||B||D)splinter(c,two?1:B?6:A?3:4,x,y,z*(st.end||-1)*.677);
    if(B){
       if(!two)toss(c,'mirror',side*f.w*.496,y*.837,-z*.517,.282,.158,.207,c.color??steel,3.04);
       if(!two&&id!==4)splinter(c,3,x,y,.197);
    }
    if(C&&!fitted&&!two&&id<=14){
       toss(c,'light',side*f.w*.308,f.h*.389,-f.d*.498,.331,.132,.134,0xffcf91,2.526);
       toss(c,'light',side*f.w*.327,rearY[id],rearMark[id],.261,.152,.114,0xa53535,3.019)
    }
    if(D){thrown(c,id);st.lost=true}
    const n=two?1:clamp(ceil((fitted?10.7:2.7)*loss),1,3);
    for(let j=0;j<n;j++){
       const X=fitted?st.u*f.w*.449+jitter(.118):x;
       const Z=fitted?st.v*f.d*.471+jitter(.074):j%2?-z:z;
       toss(c,'flake',X,(fitted?.639:.917)*y,Z,.078,.045,.163,j%2?ash:c.color??steel,1.337+noise()*2.081)
    }
 }
 // A high-energy collision peels the impact-side cover away from the
 // shell. The trim follows the car's post-impact velocity, then tumbles
 // under the same contact and buoyancy rules as the other loose parts.
 function shunt(c,strength){
    const st=stamp(c);
    if(!st?.zones||c.dead||far(c))return;
    const f=c.def,side=st.hitSide,end=st.end;
    const sideHit=abs(st.v)<.39;
    const x=sideHit?side*f.w*.49:clamp(st.u,-.83,.83)*f.w*.5;
    const y=clamp(f.h*.46,.48,.92),z=sideHit?st.v*f.d*.5:end*f.d*.46;
    const si=sin(c.a),co=cos(c.a);
    const at=V(c.x+x*co-z*si,c.y+y,c.z+x*si+z*co);
    wake(c);
    if(strength>.52&&st.hp<.55){
       st.buckled=true;st.mask|=16384;
       const body=c.color??steel;
       if(!st.off)toss(c,'skin',x,y-.13,z,sideHit?.12:f.w*.65,.22,sideHit?1.16:.21,body,4.56);
       toss(c,'skin',x-.19*side,y+.13,z,sideHit?.074:.91,.086,sideHit?.98:.102,steel,5.61);
       for(let i=0;i<5;i++){
          toss(c,'flake',x+jitter(.25),y+jitter(.22),z+jitter(.14),.19+noise()*.26,.057,.173,i%2?body:ash,3.37+noise()*3.42)
       }
       splinter(c,6,x,f.h*.69,z*.78)
    }
    const carryX=c.vx*.65+si*c.sp*.61,carryZ=c.vz*.65-co*c.sp*.61;
    const count=round(7+strength*19);
    for(let i=0;i<count&&glints.length<215;i++){
       const u=jitter(4.61+strength*7.14),w=jitter(6.42);
       const v=V(carryX+co*u-si*w,1.31+noise()*(3.67+strength*5.17),carryZ+si*u+co*w);
       glints.push({p:at.clone(),v,t:.14+noise()*.29,c:i%4===0?0xfff9b3:i%2?0xff9523:0xffcc55})
    }
    for(let i=0;i<7;i++){
       smoke(at.x+jitter(.57),at.y,at.z+jitter(.35),carryX*.94+jitter(1.75),1.2+noise()*2.6,carryZ*.94+jitter(1.75),
          1.02+1.27*strength,.67+noise()*.82,i%2?0x42434c:0x9b9ca1,.76)
    }
 }
 function wetAt(x,y,z){
    if(y>3.98&&z>=coast)return -1000;
    const h=currentAt(x,z).h;
    return h>.022||overWater(x,z)?h:-1000
 }
 function fall(o,t){
    o.ttl-=t;o.age+=t;o.splash=max(0,o.splash-t);
    if(o.ttl<=0||o.x<worldLeft-1||o.x>east+1||o.z<north-1||o.z>south+1||o.y<-19)return false;
    if(o.settled){
       if((o.check=(o.check||0)-t)>0)return true;
       o.check=.18;
       const f=terrainDeck(o.x,o.z,o.y+.45);
       if(f>=o.y-.391&&f<=o.y+.052&&wetAt(o.x,o.y,o.z)<o.y-.013)return true;
       o.settled=false;o.vy=-.244;o.hops=0
    }
    const wheel=o.type==='tyre';
    o.x+=o.vx*t;o.z+=o.vz*t;
    const vx=o.wet?7:.932-o.mass*.792;
    const slow=exp(-vx*t);
    o.vx*=slow;o.vz*=slow;
    o.vy=o.wet?max(-2.913,o.vy-2.9*t):max(-31,o.vy-16.3*t);
    o.y+=o.vy*t;
    o.a+=o.da*t;o.p+=o.dp*t;o.b+=o.db*t;
    if(o.wet)return true;
    const f=terrainDeck(o.x,o.z,o.y+.36);
    const wet=wetAt(o.x,o.y,o.z);
    const radius=wheel?.5*(o.w*abs(sin(o.b))+o.h*abs(cos(o.b))):min(.199,.484*min(o.h,o.d)+.018);
    if(o.y<=wet+radius+.04&&wet>f-.061){
       o.wet=true;o.vy=min(0,o.vy*.217);o.splash=.287;o.waterY=wet;
       o.ttl=min(o.ttl,1.07);return true
    }
    const low=f+radius;
    if(o.y>low||o.vy>0)return true;
    o.y=low;
    const energy=abs(o.vy);
    o.hops++;o.vy=energy*(wheel?.504:.328);
    const damp=wheel?.882:.629;o.vx*=damp;o.vz*=damp;
    o.dp*=damp;o.db*=.69;o.da*=.64;
    if(wheel&&o.hops<4)o.db+=sin(2.19*o.hops+o.y)*.637;
    if(o.hops>6||energy<1.34){
       const flat=wheel?0:o.h>o.d?HPI:0;
       o.p=dampTo(o.p,flat,1-exp(-18*t));
       o.b=dampTo(o.b,0,1-exp(-16*t));
       o.db=0;o.dp*=.47;
       if(o.hops>22||abs(o.vx)+abs(o.vz)<.087&&abs(sin(o.b))<.069){
          o.settled=true;o.p=flat;o.b=0;
          o.y=f+(wheel?o.h*.5:min(o.h,o.d)*.5)+.019
       }
    }
    return true
 }
 const dampTo=(x,y,t)=>x+ang(x,y)*t;

 function loose(o){
    const fade=clamp(o.ttl*2.71,.036,1),w=o.w,h=o.h,d=o.d;
    const m=trs(tmp,o.x,o.y,o.z,fade,fade,fade,o.a,o.p,o.b);
    if(o.splash>0){
       const k=1-o.splash/.287;
       billboard(o.x,o.waterY+.053,o.z,.36+.834*k,0x8ce7fd,.75*(1-k),3)
    }
    if(o.wet&&o.y<o.waterY-.13)return;
    if(o.type==='tyre'){
       part(m,0,0,0,w,h,d,0x798895,58,0,0,0,wheel);
       for(let s of points){
          part(m,0,s*(h*.5+.009),0,w*.617,.031,d*.617,steel,5,0,0,0,wheel);
          part(m,0,s*(h*.5+.026),0,w*.282,.023,d*.282,dark,4,0,0,0,wheel)
       }
    }else if(o.type==='door'){
       part(m,0,0,0,w,h,d,o.color,5,0,0,0,drops);
       part(m,0,h*.785,0,w*.62,h*.63,d*.91,0x40586b,5,0,0,0,drops);
       part(m,0,h*1.13,0,w*.875,.054,d*.96,o.color,5,0,0,0,drops);
       part(m,0,h*.29,d*.21,w+.053,.075,.164,steel,5,0,0,0,drops)
    }else if(o.type==='shard'){
       part(m,0,0,0,w,h,d,o.color,5,0,0,0,drops);
       if(o.age<.57&&sin(o.p*7)>.33)part(m,0,h*.57,0,w*.861,.012,d*.471,ice,7,0,0,0,drops)
    }else{
       part(m,0,0,0,w,h,d,o.color,o.type==='sign'?31:5,0,0,0,drops);
       if(o.type==='light'||o.type==='mirror'){
          part(m,0,0,-d*.5,w*.786,h*.729,.021,o.type==='light'?warm:glass,o.age<.166?7:5,0,0,0,drops);
          part(m,w*.319,-h*.3,d*.11,.097,.081,d*.842,ash,4,0,.104,.328,drops)
       }else if(o.type==='wing'){
          for(let k of points)part(m,k*w*.389,-h*.907,0,.091,.217,d*.484,steel,5,0,.145,0,drops);
          part(m,0,h*.51,0,w*.933,.029,.049,ink,4,0,0,0,drops)
       }else if(o.type==='outer'){
          part(m,0,h*.45,0,w+.066,.044,d*.993,steel,5,0,0,0,drops);
          part(m,0,h*.29,d*.254,w+.063,.047,.181,ink,4,0,0,0,drops);
          part(m,0,-h*.396,0,w+.016,.113,d*.939,ash,4,0,0,0,drops)
       }else if(o.type==='skin'){
          part(m,0,h*.49,0,w*.786,.043,d*.676,ash,4,0,0,0,drops);
          part(m,w*.274,h*.594,0,.067,.042,d*.481,steel,5,0,0,0,drops)
       }
    }
 }
 function fireBy(c){
    let best=22,q=null;
    for(let f of fires){
       if(f.out)continue;
       const d=(f.p.x-c.x)**2+(f.p.y-c.y)**2+(f.p.z-c.z)**2;
       if(d<best){best=d;q=f}
    }
    return q
 }
 function wreck(c){
    if(!c||retired.has(c)||far(c))return;
    const k=c.rig?16+c.support:c.style;
    const f=c.rig?rigSize[c.support]:c.def;
    if(!f)return;
    retired.add(c);
    // Direct destruction scatters the actual parts. Do not leave a second
    // intact vehicle below the debris or occupy a persistent wreck slot.
    if(StreetDamage.split(c)){
       wake(c);
       const paint=c.color??f.color??steel,w=f.w,h=min(2,f.h),d=f.d,r=f.r||.346;
       for(const side of points){
          for(const end of points){
             const z=end*(f.axle||d*.598)*.5;
             toss(c,'tyre',w*.423*side,r,z,r*2,f.tyre||.245,r*2,dark,3.67+noise()*1.84);
             toss(c,'door',w*.454*side,h*.39,d*(end*.114+.037),
                .103,h*.326,min(1.03,d*.194),paint,3.86+noise()*1.54);
             toss(c,'light',w*.324*side,h*.409,d*.486*end,.278,.148,.11,end>0?0xbc4536:warm,4)
          }
          toss(c,'skin',0,h*.293,d*.47*side,w*.82,.166,.226,ink,2.43+noise()*1.531);
          toss(c,'skin',.173*side,h*.63,d*.33*side,w*.69,.155,d*.22,paint,3.841+noise()*2.2)
       }
       toss(c,'skin',0,h*.965,.16,w*.746,.12,d*.342,paint,5.39);
       splinter(c,8,0,h*.69,-d*.16);
       return
    }
    const bike=k===15||k===16||!!f.motorbike,air=k===18||k===19;
    const floor=terrainDeck(c.x,c.z,c.y+1.169);
    const wet=wetAt(c.x,c.y,c.z);
    const atSea=floor<=wet+.049&&c.y<wet+1.49;
    const fire=k===15||atSea?null:fireBy(c);
    const q={
       style:k,f,x:c.x,y:c.y,z:c.z,a:c.a,p:c.pitch||0,b:c.roll||0,
       vx:(sin(c.a)*(c.sp||0)+(c.vx||0))*(air?.41:.142),
       vy:clamp(c.vy||0,-12,4),vz:(-cos(c.a)*(c.sp||0)+(c.vz||0))*(air?.41:.142),
       color:c.color??f.color??steel,bike,air,wet:atSea,fire,stamp:strikes.get(c)?.mask||0,
       age:0,ttl:atSea?3.26:bike?7.31:air?10.84:18.74,rest:0,ang:0,seed:0,plan:null
    };
    if(shells.length>=MAX_SHELLS){
       let ix=0;for(let j=1;j<shells.length;j++)if(shells[j].ttl<shells[ix].ttl)ix=j;
       discard(shells,ix)
    }
    shells.push(q);
    wake(c);q.ang=jitter(.62);q.seed=eventID*.741;
    const r=f.r||.386;
    if(!air&&!atSea&&k!==17){
       toss(c,'tyre',f.w*.412,r,f.axle*.5,r*2,f.tyre||.281,r*2,dark,4.2);
       if(!bike&&k!==9&&k!==11)toss(c,'tyre',-f.w*.412,r,-f.axle*.5,r*2,f.tyre||.281,r*2,ink,3.29)
    }
    if(!strikes.get(c)?.lost)thrown(c,k);
    for(let i=0;i<(bike?2:6);i++){
       const s=i%2?-1:1,x=s*f.w*(.174+noise()*.23),z=jitter(f.d*.446);
       const a=(bike?.162:.437)+noise()*(bike?.133:.438);
       toss(c,'skin',x,f.h*.533,z,a,a*.197,a*.649,i%2?q.color:ash,2.7+noise()*2.64);
    }
    if(!bike)splinter(c,7,0,f.h*.74,-f.d*.19)
 }
 function settle(q,t){
    q.ttl-=t;q.age+=t;
    if(q.ttl<=0||q.x<worldLeft-1||q.x>east+1||q.z<north-1||q.z>south+1)return false;
    if(q.wet){
       q.y-=t*(.536+q.age*.325);
       q.b+=t*.316;q.p+=t*.235;
       q.x+=q.vx*t;q.z+=q.vz*t;q.vx*=exp(-2*t);q.vz*=exp(-2*t);
       return true
    }
    const f=terrainDeck(q.x,q.z,q.y+.76),wet=wetAt(q.x,q.y,q.z);
    if(q.y<=wet+.257&&f<=wet+.048){
       q.wet=true;q.ttl=min(q.ttl,3.07);return true
    }
    if(q.y>f+.079||q.vy>.1){
       q.vy-=t*19.6;q.y+=t*max(-34,q.vy);
       q.x+=q.vx*t;q.z+=q.vz*t;
       q.p+=t*(q.air?.571:.167);q.b+=t*q.ang;
       q.rest=0;
       if(q.y<=f){q.y=f;q.vy=0}
    }else{
       q.y=f;q.rest+=t;
       const drag=exp(-7.71*t);
       q.x+=q.vx*t;q.z+=q.vz*t;q.vx*=drag;q.vz*=drag;
       q.p=dampTo(q.p,-.04,.113);q.b=dampTo(q.b,q.bike?1.272:q.air?.29:-.132,.137)
    }
    return true
 }
 function step(t){
    if(!(t>0))return;
    for(let j=bits.length-1;j>=0;j--)if(!fall(bits[j],t))discard(bits,j);
    for(let j=shells.length-1;j>=0;j--)if(!settle(shells[j],t))discard(shells,j)
 }

 // Cache a simplified charred version of each wreck using just the opaque
 // panels and a few wheels from that vehicle. No actors or original car survive.
 function harvest(q,B,from,maxCount){
    let n=0;
    const mesh=B.mesh,tire=B===wheel,half=q.f.axle*.5;
    for(let i=from;i<mesh.count;i++){
       const tex=B.a.getX(i);
       if(tex===6||tex===7||tex===31||tex===0)continue;
       mesh.getMatrixAt(i,l);l.premultiply(inv);
       const e=l.elements,x=e[12],y=e[13],z=e[14];
       if(y<q.f.r+.188&&abs(x)>.422&&abs(z)>half-.16&&x*z>0&&q.style!==9&&q.style!==11)continue;
       if(q.style===4&&z>2.21&&y>.673&&abs(x)<.517)continue;
       const w=localAt(l,e,0),h=localAt(l,e,1),d=localAt(l,e,2);
       const largest=max(w,h,d);
       if(largest<.252||w*h*d<.011&&largest<.67||tire&&h<.104)continue;
       const high=clamp((y/q.f.h-.38)*1.83);
       if(!tire){
          e[12]+=high*.145;e[13]=y*(.913-.194*high);e[14]-=high*.28;
          e[1]-=e[0]*high*.079;
          e[9]+=e[10]*high*.061;
          if(abs(z)>.386*q.f.d){e[13]-=.087;e[14]*=.931}
       }
       const c=tire?ink:n%5===1?darken(q.color,.372):n%7===2?ash2:n%3?ash:ink;
       q.plan.push({m:l.clone(),color:c,t:tex===58?58:4,bin:B});
       if(++n>=maxCount)break
    }
 }
 function salvage(q){
    const ghost={x:q.x,y:q.y,z:q.z,a:q.a,pitch:0,roll:0,def:q.f,style:q.style,color:q.color,
      hullMax:q.f.hull,hull:q.f.hull,turn:0,tyrePhase:0,susp:[0,0,0,0],sp:0,door:0,
      action:0,spray:0,boom:.83,jetYaw:q.a,jetPitch:.125,siren:false,brake:0,light:0};
    const a=dyn.mesh.count,b=wheel.mesh.count;
    q.plan=[];
    if(a>dyn.cap-322||b>wheel.cap-92)return;
    try{
       if(q.style<4)carMeshBase(ghost);else Motor.draw(ghost,1);
       pose(ghost);inv.copy(root).invert();
       harvest(q,dyn,a,43);
       harvest(q,wheel,b,12)
    }finally{dyn.mesh.count=a;wheel.mesh.count=b}
 }
 function husk(q,far){
    const t=q.age,f=q.f,id=q.style;
    const bike=q.bike,sea=id===17;
    const floor=q.y+(bike?.217:q.air?.343:.075);
    const settle=clamp(q.ttl*.821,.052,1);
    const y=floor-(1-settle)*f.h*.623;
    trs(root,q.x,y,q.z,1,1,1,-q.a,q.p,q.b);
    const trim=darken(q.color,.416);
    const shaped=!bike&&!sea&&id<=14&&typeof GaragePlus!=='undefined'&&GaragePlus.ruin?.(q,root,far);
    if(!shaped&&!q.plan&&!bike&&id<=14)salvage(q);
    if(shaped){
       // The original shell was batched in ruin(). The fire and settling
       // continue below, independent of the geometry level.
    }else if(bike){
       for(let k of points){
          part(root,0,f.r,f.axle*.5*k,f.r*1.951,f.tyre,f.r*1.951,dark,4,0,0,HPI,wheel);
          part(root,0,f.r,f.axle*.5*k,f.r*1.192,f.tyre+.037,f.r*1.192,steel,4,0,0,HPI,wheel);
          part(root,0,.4,.24*k,.091,.076,.642,trim,4,0,k*.541)
       }
       part(root,0,.514,-.39,.085,.69,.078,ash,4,.022,.171,-.164);
       part(root,0,.834,-.347,.496,.057,.059,dark,4,.381);
       if(id===16)part(root,0,.441,.369,.456,.384,.767,trim,4,.193,.34,.11)
       if(f.motorbike){
          part(root,0,.45,.046,.417,.391,.611,ash,4,.068,.162,.11);
          part(root,0,.692,-.212,.411,.219,.673,trim,4,.231,.17,.258)
       }
    }else if(id>=17){
       const K=id===19;
       part(root,0,.414,0,K?1.19:1.971,.637,f.d*.829,ash,4,.17,.078,-.017);
       part(root,-.079,.927,-.777,1.312,.576,1.758,ink,4,-.113,.248,-.312);
       part(root,.089,.67,1.527,1.517,.372,1.609,trim,4,.042,-.172,.179);
       for(let k of points){
          if(sea)part(root,k*.913,.729,.08,.283,.516,4.459,trim,4,k*.123,.121,k*.369);
          else if(K){
             part(root,k*1.706,.398,.653,k>0?2.22:3.139,.164,1.46,k>0?ash:trim,4,-k*.545,.104,k*.171);
             part(root,k*.431,.719,2.151,.173,1.252,1.029,ink,4,.042,.37,k*.736)
          }else{
             part(root,k*.911,.274,0,.193,.124,3.219,steel,4,k*.054);
             part(root,k*.678,1.361,-.197,2.113,.113,.316,ash2,4,-.549,.097,k*.408)
          }
       }
    }else{
       if(q.plan?.length){
          for(let o of q.plan)o.bin.add(r.multiplyMatrices(root,o.m),o.color,o.t);
       }else part(root,0,.494,0,f.w*.86,.718,f.d*.945,ash,4);
       part(root,0,.697,0,f.w*.765,.561,f.d*.69,dark,4,.086,.084,.141);
       for(let k of points){
          if(id===9||id===11)part(root,k*f.track*.52,.533,.072,f.tyre*.981,.373,f.axle*.739,ink,4,.039,.051,k*.176);
          else{
             part(root,k*f.w*.416,f.h*.391,.58,.133,f.h*.261,1.205,k<0?trim:ash2,4,k*(.502+.096*sin(q.seed)),.168,-k*.342);
             part(root,k*f.w*.324,f.h*.603,-f.d*.146,.111,.566,.155,steel,4,.033,.636,k*.167)
          }
       }
    }
    if(q.wet||far||id===15)return;
    const f0=q.fire;
    const heat=f0?f0.out||f0.life<=0?0:clamp(f0.heat):clamp((4.126-t)*.68);
    if(heat<.01)return;
    const warmScale=(bike?.38:.924)*heat;
    const v=sin(t*18.27+q.seed);
    const pos=id===5||id===6||id===8||id===9||id===11||id>=17?1:-1;
    const Y=bike?.512:clamp(f.h*.426,.613,1.55),Z=pos*f.d*.272;
    spot.set(0,Y,Z).applyMatrix4(root);
    billboard(spot.x,spot.y+.44*warmScale,spot.z,(2.44+.31*v)*warmScale,0xfd812a,.687*heat,3);
    billboard(spot.x,spot.y+.717*warmScale,spot.z,(1.346+.18*v)*warmScale,hot,.856*heat,7,q.seed,t*2.317,1.376);
    for(let j=0;j<6;j++){
       const v=(t*2.18+j*.39)%1,r=(.217-.119*v)*warmScale;
       const X=(j%3-1)*.221+v*.19;
       part(root,X,Y+v*warmScale,Z+(j>2?.163:-.121),r,r*2.27,r,v>.6?hot:v>.3?gold:warm,7,t,.176,.129)
    }
 }
 function draw(){
    if(!shells.length&&!bits.length)return;
    const p=camera.position,range=min(103,(budget?.carRange||75)+27);
    for(let o of bits){
       if((p.x-o.x)**2+(p.y-o.y)**2+(p.z-o.z)**2>68*68||drops.mesh.count>drops.cap-25||wheel.mesh.count>wheel.cap-84)continue;
       loose(o)
    }
    for(let q of shells){
       const d=(p.x-q.x)**2+(p.y-q.y)**2+(p.z-q.z)**2;
       if(d>range*range||d<.74||dyn.mesh.count>dyn.cap-581||wheel.mesh.count>wheel.cap-76)continue;
       husk(q,d>53*53)
    }
 }

 function clear(){
    eventID=0;strikes=new WeakMap();retired=new WeakSet();
    shells.length=0;bits.length=0
 }
 return {car,impact,shunt,roof,compression,wreck,step,draw,clear,stamp,lamps}
})();
// GARAGEWEAR END
