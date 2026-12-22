 function streetMirror(c,g,night,pole,D,horizon,si,co){
    streetSample(c);
    const plain=CDTerrain.metro(c.x,c.y,c.z),avenue=!plain&&typeof RoadReal!=='undefined'&&abs(co)>.79&&abs(c.x-RoadReal.avenueX(c.z))<34;
    const paved=plain?CDRoads.onRoad(c.x,c.z,c.y)||CDRoads.inTube(c.x,c.y,c.z):avenue||ranStep(c.x,c.z)>0||c.y>1;
    const underground=(avenue||plain&&paved)&&c.y<-3.88;
    const p=avenue?pole+D*(si+.022*co)/(co-.022*si):pole;
    let left=-4.82,right=4.82,lanes=2;
    if(avenue){
       const axis=RoadReal.axis(c.z),aux=abs(c.x-axis.x)>18.5;
       const strip=aux?axis.auxOffset:axis.north;
       const orient=(c.x<axis.x?-1:1)*(co<0?-1:1),start=orient*strip[0]-(c.x-axis.x)*Math.sign(co);
       const step=aux?3.52:3.55;
       lanes=strip.length;left=(start+(orient<0?-step*(lanes-1):0)-step*.5)*.729;
       right=left+step*lanes*.729
    }
    const survey=!underground&&mirrorMap(c,g,night,pole,D,horizon,si,co);
    if(underground){
       g.fillStyle=night?'#1d2b3c':'#43566a';g.fillRect(0,0,512,45);
       for(let k of sides)for(let i=0;i<9;i++){
          const f=1+i*3.4;
          g.fillStyle=night?'#ffefb9':'#d3fef2';g.fillRect(p+k*f*3.5-f*.26,horizon-f*1.29,1.1+f*.62,1.1+f*.175)
       }
    }else if(!survey){
       // Compressed perspective. Geometry, height, position, damage and moving
       // traffic are read from this district. Markings between intersections are schematic.
       const yEye=c.y+1.39;
       for(let i of skyline){
          const b=houses[i];if(!b||b.active<1||b.dead)continue;
          const dx=b.x-c.x,dz=b.z-c.z,depth=-dx*si+dz*co;
          if(depth<6||depth>314)continue;
          const side=dx*co+dz*si;
          if(abs(side)>depth*1.27+18||abs(side)<2.1)continue;
          const width=clamp((abs(co)*b.w+abs(si)*b.d)*D/depth*.812,1,175);
          const x=pole+side*D/depth-width*.5;
          const top=horizon-D*(b.H*(b.active||1)/(b.levels||1)-yEye)/depth;
          const y=max(-3,top),Y=horizon+min(49,yEye*D/depth);
          if(Y<=y)continue;
          g.fillStyle=night?'#172840':b.style%2?'#60869e':'#7794a3';
          g.fillRect(x,y,width,Y-y);
          g.fillStyle=night?'#2c4661':'#92b5c8';
          g.fillRect(x,y,width*.39,Y-y);
          g.fillStyle=night?'#ffe1a1':'#b5c9d5';
          for(let v=y+3;v<Y-4;v+=8)g.fillRect(x+.124*width,v,width*.239,1.86)
       }
    }
    if(!survey&&!paved){
       g.fillStyle=night?'#173638':'#719761';g.fillRect(0,46,512,79);
       g.fillStyle=night?'#3c5860':'#9db878';g.fillRect(0,52,512,7)
    }else if(!survey){
       for(let j=0;j<=lanes;j++){
          const k=j?1:-1,L=mix(left,right,j/lanes),edge=j===0||j===lanes;
          if(edge){
             g.fillStyle=underground?'#8d9798':night?'#314836':'#79a661';
             g.beginPath();g.moveTo(p,horizon);g.lineTo(p+L*90,133);
             g.lineTo(p+(L+1.72*k)*90,133);g.closePath();g.fill();
             g.fillStyle=night?'#9ba0a0':'#d9d7ce';
             g.beginPath();g.moveTo(p,horizon);g.lineTo(p+L*90,133);
             g.lineTo(p+(L+.141*k)*90,133);g.closePath();g.fill()
          }else{
             g.fillStyle=night?'#b9cee0':'#fff4df';
             for(let i=0;i<9;i++){
                const d=5+i*9+((c.trip||0)%9)*(c.sp<0?-1:1);
                if(d<=2)continue;
                const y=339/d,v=339/(d+4.33);
                g.beginPath();g.moveTo(p+L*y,horizon+y);g.lineTo(p+(L+.096)*y,horizon+y);
                g.lineTo(p+(L+.096)*v,horizon+v);g.lineTo(p+L*v,horizon+v);g.fill()
             }
          }
       }
    }
    if(underground)return;
    let n=0;
    for(let o of flora){
       if(o.dead||o.falling||abs(c.y-(o.y-o.h*.5))>4.5)continue;
       const dx=o.x-c.x,dz=o.z-c.z,depth=-dx*si+dz*co;
       if(depth<1.9||depth>81)continue;
       const side=dx*co+dz*si;
       if(abs(side)>depth*1.291||obscured(pole+side*D/depth,depth,1.73))continue;
       const f=nearRoad[n]||(nearRoad[n]={});
       f.x=pole+side*D/depth;f.s=D/depth;f.h=min(14,o.h);f.a=o.type==='tree';
       let j=n++;while(j&&nearRoad[j-1].s>f.s){nearRoad[j]=nearRoad[j-1];j--}
       nearRoad[j]=f
    }
    for(let j=max(0,n-42);j<n;j++){
       const f=nearRoad[j],x=f.x,y=horizon+f.s*mirrorEye(),h=f.s*f.h;
       const w=max(1,h*(f.a?.036:.018));
       g.fillStyle=night?'#0b1728':f.a?'#503c2e':'#3c4c57';g.fillRect(x-w*.5,y-h,w,h);
       if(f.a){
          g.fillStyle=night?'#102935':'#2a663d';g.fillRect(x-h*.214,y-h*.911,h*.417,h*.381);
          g.fillStyle=night?'#20404c':j%3?'#649839':'#407e45';g.fillRect(x-h*.158,y-h,h*.258,h*.274)
       }else{
          const a=max(2,h*.103);
          g.fillStyle=night?'#ffd886':'#eff6f2';g.fillRect(x-a,y-h,a*2,a*.659);
          if(night){g.fillStyle='#ffd87946';g.fillRect(x-1.3*a,y-h-a*.45,a*2.6,a*1.52)}
       }
    }
 }
 function mirrorPerson(g,o,x,y,d,night){
    const style=People.of(o),w=.115*d,a=clamp(o.speed||0,0,2.8)*.089*sin(o.step||0)*d;
    g.fillStyle=night?'#10212b':tone(style.pants);
    for(let f of sides){
       let l=x+f*(w+a*.47);
       g.fillRect(l-w*.77,y-d*.726,w*1.54,d*.688);
       g.fillStyle=tone(style.shoe);g.fillRect(l-w,y-d*.081,w*1.97,d*.096);
       g.fillStyle=night?'#10212b':tone(style.pants)
    }
    g.fillStyle=tone(style.coat);
    g.fillRect(x-d*.195,y-d*1.342,.39*d,.681*d);
    for(let f of sides){
       let t=y-d*(o.wave&&f>0?1.614:1.282);
       g.fillRect(x+w*(1.947*f-.456),t,.9*w,.442*d);
       g.fillStyle=tone(style.skin);g.fillRect(x+w*(1.947*f-.43),t+(o.wave&&f>0?-.063:.417)*d,.86*w,.104*d);
       g.fillStyle=tone(style.coat)
    }
    g.fillStyle=tone(style.skin);
    g.fillRect(x-.16*d,y-1.69*d,.32*d,.353*d);
    g.fillStyle=tone(style.hair);
    g.fillRect(x-.177*d,y-1.731*d,.354*d,.119*d);
    if(style.hat){
       g.fillStyle=tone(style.cap);g.fillRect(x-.192*d,y-1.84*d,.384*d,.147*d);
       if(style.hat!==3)g.fillRect(x-.23*d,y-1.717*d,.46*d,.038*d)
    }
 }
 function mirrorCar(g,o,x,y,r,a,night,depth){
    const co=cos(a),si=sin(a),k=abs(co),l=abs(si),f=o.def;
    const du=f?.w||1.92,dl=f?.d||4.64;
    const id=o.style,big=id===8||id===13||id===14,low=id===2||id===5||id===6;
    if(id===15||id===16||f?.motorbike){
       if(o.driver||o.cupBot)mirrorPerson(g,o.driver||o,x,y-r*.104,r,night);
       g.fillStyle='#11202d';
       for(let j of sides)g.fillRect(x+r*(j*l*.498-.114),y-r*.564,r*.228,r*.56);
       g.fillStyle=tone(o.color||0xf6b43e);g.fillRect(x-r*.259,y-r*.842,r*.518,r*.347);
       g.fillStyle=co>0?'#fffedb':'#ffc564';g.fillRect(x-r*.099,y-r*.786,r*.198,r*.14);
       return
    }
    const w=min(271,r*(du*k+dl*l)),h=min(116,r*(f?.h||1.54)),paint=tone(o.color||0xafc9cc),front=co>0;
    const z=x-w*.5,u=x+w*.5,t=y-h,bumper=y-h*.13,belt=y-h*(low?.61:big?.576:.568);
    const roof=t+h*(id===1?.121:.028),offset=front?1:-1;
    const head=w*.49*(du*k)/(du*k+dl*l),face=x+offset*si*(w*.49-head)/max(.0001,l);
    const d=depth-.242*(dl*k+du*l);
    for(let j=max(0,ceil((z-1)*.5)),n=min(256,ceil((u-1)*.5));j<n;j++)rearDepth[j]=min(rearDepth[j],d);
    g.fillStyle=night?'#080e19':'#2834429c';g.fillRect(z-.076*w,y-.098*h,w*1.152,h*.155);
    g.fillStyle='#0c1823';
    for(let j of sides)g.fillRect(x+w*(j*.369-.083),y-h*.376,w*.166,h*.383);
    g.fillStyle=paint;
    const shoulder=(big?.062:.142)+l*(big?.011:.124);
    g.beginPath();g.moveTo(z,bumper);g.lineTo(z,belt+.052*h);g.lineTo(x-w*.403,belt);
    g.lineTo(z+w*shoulder,roof);g.lineTo(u-w*shoulder,roof);g.lineTo(x+w*.409,belt);
    g.lineTo(u,belt+.052*h);g.lineTo(u,bumper);g.closePath();g.fill();
    g.fillStyle=night?'#0b1e30':'#1d3a55';
    g.beginPath();g.moveTo(x-w*.357,belt-.036*h);g.lineTo(z+w*(shoulder+.034),roof+h*.048);
    g.lineTo(u-w*(shoulder+.034),roof+h*.048);g.lineTo(x+w*.357,belt-.036*h);g.closePath();g.fill();
    g.fillStyle=night?'#43708c':'#79aac7';
    g.fillRect(x-w*.278,roof+h*.086,.554*w,h*.067);
    if(o.driver&&front&&k>.31){
       g.fillStyle='#172331';g.fillRect(x+.118*w,belt-h*.184,.113*w,h*.165)
    }
    if(l>.266||big){
       const n=id===8?5:big?3:2;
       g.fillStyle=paint;
       for(let j=1;j<n;j++)g.fillRect(x+w*(j*.599/n-.314),roof+h*.081,max(1,w*.019),belt-roof-h*.094)
    }
    if(id===1&&o.hull>=o.hullMax*.29){
       g.fillStyle='#ffdf6e';g.fillRect(x-w*.145,t,w*.29,h*.133);
       g.fillStyle='#152531';g.fillRect(x-w*.071,t+h*.038,w*.142,h*.056)
    }else if(id===8&&front){
       g.fillStyle='#e9af47';g.fillRect(x-w*.22,t+h*.108,.44*w,.079*h)
    }
    g.fillStyle='#22323d';g.fillRect(z,y-.221*h,w,.086*h);
    if(k>.244){
       const active=front?night?'#fcfcea':'#ffefc9':o.brake>.02?'#ff7c42':'#e53d30';
       const ey=y-h*(big?.329:.411),bh=h*(big?.071:.115);
       for(let s of sides){
          if(s>0&&o.hull<o.hullMax*.33)continue;
          const px=face+head*(.693*s-.152),pw=max(1.1,head*.308);
          if(night||!front&&o.brake>.02){
             g.fillStyle=front?'#fff1ce50':'#ff684271';g.fillRect(px-pw*.48,ey-bh*.476,pw*1.96,bh*2.06);
             if(night){g.fillStyle=front?'#fceec735':'#ed534136';g.fillRect(px,y-.019*h,pw,h*(o.brake?.277:.143))}
          }
          g.fillStyle=active;g.fillRect(px,ey,pw,bh)
       }
       g.fillStyle='#132436';g.fillRect(face-.456*head,ey+.061*h,.912*head,.099*h);
       g.fillStyle=front?'#649ac1':'#dce8f2';g.fillRect(face-.155*head,y-.249*h,.31*head,h*.061)
    }
    if(o.siren||id===12||id===13||id===14){
       const blink=o.siren&&floor(sim*4.64)%2;
       g.fillStyle=o.siren?(blink?'#ff3937':'#55d3ff'):'#b54438';
       g.fillRect(x-w*.237,t-.031*h,w*.474,max(h*.104,1.72))
    }
    if(o.brake>.01&&!front){g.fillStyle='#ff674d';g.fillRect(x-w*.133,roof-h*.014,w*.266,max(1,h*.044))}
 }
 let tailSource=0,tailSince=0,tailUntil=0,tailSide=0,tailUrgent=0,tailStamp=-9;
 // Mirror warning is tied to the vehicle in this lane, with a short entry and release delay.
 // An adjacent row of parked cars should never blink through the side of a stationary mirror.
 function mirrorAlert(c,g,n){
    if(unit!==tailSource||sim<tailStamp||sim-tailStamp>.51){
       tailSide=tailUrgent=tailUntil=0;tailSince=sim;tailSource=unit
    }
    tailStamp=sim;
    const w=c.def?.w||2,d=c.def?.d||4.71,reverse=c.sp<-.12;
    let hot=0,side=0;
    for(let j=n-1;j>=0;j--){
       const q=traffic[j],b=q.c;if(q.z>d*.5+11.63)break;
       const bw=b.def?.w||2,bd=b.def?.d||4.51;
       const a=cos(b.a-c.a),u=abs(a),v=abs(sin(b.a-c.a));
       const x=q.x-spin*(reverse?.25:0)*min(q.z,5.9);
       if(abs(x)>(w+bw*u+bd*v)*.5+.21)continue;
       const gap=q.z-(d+bd*u+bw*v)*.5;
       const closure=b.sp*a-c.sp;
       if(gap>(reverse?6.22:3.41)||!reverse&&(closure<1.18||gap>closure*1.12))continue;
       hot=gap<1.18?2:1;side=abs(x)<.664?3:x<0?1:2;
       break
    }
    if(hot){
       if(sim-tailSince>.077||hot===2||tailUntil>sim){
          tailUntil=sim+.386;tailSide=side;if(hot===2)tailUrgent=sim+.334
       }
    }else tailSince=sim;
    if(tailUntil<=sim)return;
    g.fillStyle=tailUrgent>sim?'#ff7e46':'#ffbe43';
    for(let s of sides)if(tailSide&(s<0?1:2)){
       const x=s<0?18:494;
       g.fillRect(x-4,9,8,12);g.fillRect(x-4,25,8,5)
    }
 }
 const traffic=[];
 function rear(c,g){
   const wet=marine||!c.rig&&carWater(c),night=sky>.47;
   const si=sin(c.a),co=cos(c.a),horizon=43;roadPulse=sim;
   g.save();g.beginPath();g.rect(0,0,512,126);g.clip();
   const bg=g.createLinearGradient(0,0,0,126);
   bg.addColorStop(0,night?'#223857':'#72b3dc');bg.addColorStop(.34,night?'#5e7891':'#e2eeee');
   bg.addColorStop(.35,wet?'#67ccdf':night?'#29384d':'#9db0b0');
   bg.addColorStop(1,wet?'#215c7b':night?'#0f1723':'#4b6472');
   g.fillStyle=bg;g.fillRect(0,0,512,126);
   const pole=256,D=244;
   if(!wet){
      rearDepth.fill(1e5);
      streetMirror(c,g,night,pole,D,horizon,si,co);
      let n=0;
      for(let other of cars){
         if(other===c||other.dead||abs(other.y-c.y)>4)continue;
         const dx=other.x-c.x,dz=other.z-c.z,z=dz*co-dx*si,x=dx*co+dz*si;
         if(z<.94||z>68||abs(x)>z*1.49+1.7||obscured(pole+x*D/z,z,2.29))continue;
         let a=traffic[n]||(traffic[n]={});a.c=other;a.z=z;a.x=x;
         let j=n++;while(j&&traffic[j-1].z<z){traffic[j]=traffic[j-1];--j}
         traffic[j]=a
      }
      for(let j=max(0,n-16);j<n;j++){
          const q=traffic[j],o=q.c,r=min(D/q.z,79),x=pole+q.x*r;
          if(obscured(x,q.z,1.76))continue;
          mirrorCar(g,o,x,horizon+min(97,r*(mirrorEye()+c.y-o.y)),r,o.a-c.a,night,q.z)
      }
      mirrorAlert(c,g,n);
      // Don't retain deleted vehicle objects through a static viewport.
      for(let j=0;j<n;j++)traffic[j].c=null;
      for(const n of crowd){
         const o=n.streetDown?.alarmed?n.streetDown:n;
         if(o.seated||o.hidden||o.down>.2||abs(c.y-o.y)>2.43)continue;
         const dx=o.x-c.x,dz=o.z-c.z,z=dz*co-dx*si,x=dx*co+dz*si;
         if(z<1.5||z>19||abs(x)>z*1.22)continue;
         const d=min(55,D/z),a=pole+x*d,b=horizon+min(94,d*(mirrorEye()+c.y-o.y));
         if(obscured(a,z))continue;
         mirrorPerson(g,o,a,b,d,night)
      }
   }else{
      g.strokeStyle='rgba(238,255,255,.71)';g.lineWidth=5;
      for(let k of sides){
         g.beginPath();g.moveTo(pole+k*15,46);g.quadraticCurveTo(pole+spin*65+k*41,89,pole+k*116,126);g.stroke();
      }
   }
   g.fillStyle=night?'#28649d25':'#b4dffc1e';g.fillRect(0,0,512,126);
   g.globalAlpha=.056;g.fillStyle='#ffffff';
   for(let y=0;y<126;y+=4)g.fillRect(0,y,512,1);
   g.restore()
 }
