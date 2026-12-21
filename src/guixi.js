// 桂溪。UV is the north-up city plan. Heights, collision and road lengths are in metres.
const Guixi=(()=>{
 const loop=[[410,180.5],[425,182.1],[439,186.5],[450,188.63],[463,188.86],[472.3,188.34],[479.7,187.88],[484.2,189.1],[487.47,192.38],[488.68,196.88],[487.55,201.07],[484.53,203.51]];
 const slip=[[223.32,258],[228.4,248],[234.5,238],[236.1,228],[236.5,214],[239.1,202.8],[245,195.6],[254.5,192.3],[267.5,191],[282.7,189.7],[297,186.4],[312.5,183.9]];
 const deck=7.32,over=14.13;
 const links=[],routes=[],cells=new Map(),tile=(a,b)=>a*8192+b;
 let init=false,readyWater=false;
 const tone=(i,j=57)=>{let a=Math.imul(i|0,0x28ab84f5)^Math.imul(j|0,0x6c8e9cf5);a=Math.imul(a^(a>>>16),0x7feb352d);a=Math.imul(a^(a>>>15),0x846ca68b);return ((a^(a>>>16))>>>0)/4294967296};
 function rng(s){
   return (a=0,b=1)=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return a+(b-a)*s/4294967296}
 }
 /* @include city/guixi/roads.js */

 /* @include city/guixi/water-and-textures.js */

 /* @include city/guixi/playgrounds.js */
 function kite(u,v,j){
   const {body,draw:f}=local(u,v,.077*j),p=body('trim',0,1.15,0,.123,2.271,.116,0x92583b);
   f(p,0,1.15,0,.091,2.32,.097,0x8b5f42,51);
   f(p,0,1.91,0,.128,.139,.38,0xfde2a1);
   for(let k=0;k<4;k++){
     let t=k*HPI+.41*j;
     f(p,cos(t)*.312,1.939+sin(t)*.312,.16,.603,.243,.119,[0xe95d41,0xf9b741,0x51bfa9,0x4c77b5][k],4,.169,t+.32)
   }
 }
 function grove(){
   const rand=rng(3179);
   const lanes=trails.map(([w,p])=>[w,p,p.reduce((a,[u,v])=>[min(a[0],u),min(a[1],v),max(a[2],u),max(a[3],v)],[9e9,9e9,-9e9,-9e9])]);
   function ok(u,v){
     if(v>267||u<225||u>560||v<176||abs(u-avenue(v))<14||v>260&&u>460&&u<506)return false;
     if((u-280)**2+(v-245)**2<222||(u-474)**2+(v-247)**2<61)return false;
     if(u>236&&u<254&&v>237&&v<264||u>478&&u<514&&v>205&&v<236)return false;
     if((u-364)**2+(v-230)**2<33||u>352&&u<372&&v>209&&v<229)return false;
     for(let [a,b,r] of plazas)if((u-a)**2+(v-b)**2<(r+2.56)**2)return false;
     const x=MX(u),z=MZ(v);
     if(ranStep(x,z)||ranStep(x-1.38,z-.42)||ranStep(x+1.38,z+.42)||ranStep(x,z+1.44)||ranStep(x,z-1.44)||top(x,z)>0||obAt(x,.17,z,1.22,3.5))return false;
     for(let [w,p,b] of lanes){
        if(u<b[0]-3||v<b[1]-3||u>b[2]+3||v>b[3]+3)continue;
        for(let q of p)if((q[0]-u)**2+(q[1]-v)**2<(w*.53+1.35)**2)return false
     }
     return true
   }
   const colors=[[0x307e5a,0x53965c,0x86ad4c],[0x397f41,0x6d9c44,0x90b650],[0x9f6530,0xe09a2c,0xf5c443],[0xad5364,0xe08585,0xfab7a0],[0x275949,0x386d4a,0x52874b]];
   let n=0;
   for(let i=0;i<1800&&n<249;i++){
     const u=rand(225,562),v=rand(177,268);
     if(!ok(u,v))continue;
     let f=rand(.53,1.079),x=MX(u),z=MZ(v);
     if(top(x+1.45,z)>0||top(x-1.45,z)>0||top(x,z+1.46)>0||top(x,z-1.46)>0)f*=.681;
     const k=rand(),h=rand(3.76,5.64)*f,c=colors[v<202&&k<.6?4:k<.36?0:k<.71?1:k<.88?2:3];
     const t=piece(null,'tree',x,.393*h,z,.32*f,.786*h,.33*f,0x65452e,51);
     if(k<.24){
       for(let q=0;q<3;q++)form(t,x,h*(.72+.211*q),z,(3.27-.71*q)*f,1.54*f,(3.27-.71*q)*f,c[q],52,.17*q)
     }else{
       for(let q=0;q<3;q++){
          form(t,x+f*(q-1),h*(q===1?1.01:.79),z+f*(q===0?.56:q===1?.11:-.42),f*(q===1?3.23:2.64),f*(q===1?2.965:2.174),2.794*f,c[q===1?2:q===0?0:1],52,rand(),.097,.093,1,1,1,greens)
       }
     }
     greenings.push(t);n++
   }
   for(let k=0;k<118;k++){
     const {A,B}=shore[k%3===0?1:0],row=k%2===0?A:B;
     let i=1+floor(rand(0,row.length-2)),[u,v]=row[i];
     const x=MX(u),z=MZ(v);
     if(top(x,z)>0||ranStep(x,z)===2)continue;
     const r=rand(.29,.86),p=piece(null,'bench',x,.184*r,z,1.54*r,.827*r,1.04*r,rand()<.48?0xc3b6a0:0x8b9386,48,0,rand(),1,1,1,hills);
     if(k%4===2)for(let t=0;t<3;t++)form(p,x-.23+t*.21,.319+t*.134,z+.139,.13,.69+t*.2,.123,t===2?0x8aad45:0x59964e,52,0,.321,t===2?.34:-.31)
   }
 }
 function boulevard(){
   // Tree-lined verges on Tianfu Avenue, with explicit gaps at the two access gates.
   for(let s of [-1,1]){
     for(let j=0;j<22;j++){
       const v=190.6+j*3.72,u=avenue(v)+s*(j%6===0?14.1:15.37),x=MX(u),z=MZ(v);
       if(abs(v-202)<5.4||v>259||ranStep(x,z)||top(x,z)>0||obAt(x,.072,z,.944,2.64))continue;
       if(j%6===0){
          const p=piece(null,'pole',x,3.32,z,.188,6.66,.186,0x40555f,4);
          form(p,x,.387,z,.532,.775,.511,0x516574,48);
          form(p,x-s*1.223,6.7,z,2.57,.145,.15,0x394f5b,4,0,0,-s*.123);
          form(p,x-s*2.589,6.78,z,1.056,.179,.453,0xffe5a3,7);
          const a=s<0?HPI:-HPI;
          form(p,x-s*.191,4.7,z,1.05,1.88,.096,0x3f816c,4,a);
          for(let k=0;k<3;k++)form(p,x-s*.269,4.303+.367*k,z-.256+.256*k,.183,.714,.066,0xf1ce5e,7,a,0,.21);
       }else{
          const t=piece(null,'tree',x,1.711,z,.245,3.436,.257,0x55452d,51);
          form(t,x,.234,z,1.121,.446,1.122,0xbdab96,48);
          form(t,x,.638,z,1.052,.563,1.11,0x5b803f,52);
          form(t,x,3.16,z,1.715,.934,1.817,0x6b803a,52,.106);
          form(t,x,3.967,z,2.531,1.21,2.474,s<0?0xcb872c:0x628c39,52,-.06);
          form(t,x,4.81,z,1.883,.893,1.924,s<0?0xf7bc3c:0x89b348,52,.083);
          greenings.push(t)
       }
     }
   }
 }
 function scenery(){
   panda();sculpture();games();
   playground(317,229.2,.27);playground(444.8,245.3,-.315,true);playground(415,227,-.944,true);
   parkGate(376.6,265.3,.228);parkGate(413.8,264.3,-.295);
   for(let k=0;k<10;k++)kite(337.9+1.007*k,248.76-2.23*k,k);
   for(let [u,v,a] of [[283,208,.211],[295,211.6,.097],[312,203.6,.14],[329,205,.179],[366.1,214.1,-.9],[352.7,219.2,1.11],[324,228.6,-.72],[418,207,.21],[431,212.9,1.21],[483.8,244.1,.492],[499.8,237.4,.493],[524.7,229.5,-.301],[253.9,250.7,-1.44],[284,230.2,-.089]]){
     const x=MX(u),z=MZ(v);
     if(!ranStep(x,z)&&!obAt(x,.11,z,.66,2.17)&&top(x,z)<0)parkBench(x,z,a)
   }
   for(const [u,v,a,id] of [[353.4,224.2,-.324,103],[327.1,260,.142,104],[429.4,219.9,1.15,103],[524.1,225.9,.21,104]]){
      if(!ranStep(MX(u),MZ(v)))streetStall(MX(u),MZ(v),a,id,id===104?0xd4593e:0x33857b)
   }
   for(const [u,v,a] of [[377,203,HPI],[408.8,199.1,-HPI],[419.1,262.2,.1],[379,261.8,HPI],[295.2,265,.093],[557,202,-HPI]]){
     if(!ranStep(MX(u),MZ(v)))roadsideBoard(MX(u),MZ(v),111,a,3.94)
   }
   boulevard();grove()
 }

 function build(){
   plan();lakeSurface();
   const restore=seed;seed=128377;
   buildWays();scenery();
   seed=restore
 }
 return {build,texture,radar,top,clear}
})();
function guixi(){Guixi.build()}
function guixiTexture(brush,radar,wc,path,rect,oval){Guixi.texture(brush,radar,wc,path,rect,oval)}
function guixiRadar(radar,path){Guixi.radar(radar,path)}
function guixiTop(x,z,h=1e4){return Guixi.top(x,z,h)}
function guixiClear(u,v,r=0){return Guixi.clear(u,v,r)}

