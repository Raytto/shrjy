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
