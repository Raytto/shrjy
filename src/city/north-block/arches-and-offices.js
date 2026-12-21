 // The towers behind the mall are skyline volumes. Facade modules keep floor
 // pitch, but the rooftop silhouettes are deliberately simplified.
 function shaft(u,v,w,d,H,F,a,i){
    const b=pavilionAt(54,u,v,w,d,H,i?'锦江岸 · 公寓':'招商大魔方 · 高层', {
      skin:i?186:184,glass:i?0xb9c0c7:0xccd1df,frame:i?0x67727b:edge,floors:F,dense:0,kind:'block',
      pitch:i?1.72:1.982,panel:17.01,chunk:8,rot:a,roof:false,pent:2.793
    });
    for(let l=0;l<b.levels;l++){
       const h=b.step;
       for(let s of [-1,1]){
          const o=blockAt(b,l,'wall',s*w*.292,(l+.5)*h,s*d*.5,.988,h,.686,i?slate:pale,48);
          for(let f of [-1,1]){
             const c=(f===1?s:-s);
             band(b,o,c*w*.468,(l+.5)*h,s*(d*.5+.211),w*.074,h,.852,i?0x596069:0x899da8,5)
          }
          if(i){
             const n=round(F/b.levels);
             for(let j=0;j<n;j++){
                const X=s*w*(i%2===1?.186:.248),Y=h*(l+(j+.095)/n);
                band(b,o,X,Y,s*(d*.5+.459),w*.383,.359,1.224,0xa1abae,5);
                band(b,o,X,Y+.636,s*(d*.5+.883),w*.377,.943,.207,i%2===1?0x516974:0x485766,4)
             }
          }
          if(!l)band(b,o,0,4.249,s*(d*.5+1.81),11.74,.484,3.683,0x627680,5);
          if(l+1===b.levels)tintRibbon(b,o,0,H-.381,s*(d*.5+.527),w,.226,.183,0,warm,i?0xffd996:ice)
       }
    }
 }
 shaft(1506.54,85.9,34.04,41.7,201.6,51,.029,0);
 shaft(1607.3,82.9,38.61,34.4,132.4,37,.021,1);
 shaft(1587.2,202,37.7,31.7,115.2,31,.549,2);
 shaft(1557.15,288,31.8,30.5,123.4,34,.591,3);
 shaft(1502.17,385.7,40.4,31.8,135.3,37,.676,4);

 // Layered dark glass around a real 38 m by 50 m opening. The public street
 // between the two wings remains on the existing carriageway at grade.
 function arch(){
    const b=at('拉德方斯大厦',687.81,147.76,125,45,72,5,.034);
    const ends=[0,17.4,34.4,50,55.71,72];
    b.districtShape=(shape,h)=>{
       for(let s of [-1,1])for(let [x,w,d] of [[50.55,23.9,45],[32.35,12.5,36.85],[22.55,7.1,32.47]])
         shape(...worldPair(b,x*s,0),w,d,min(h,55.71),b.rot);
       if(h>50)shape(b.x,b.z,53,36.85,min(h-50,5.71),b.rot,min(h+50,105.71)*.5);
       if(h>55.71)shape(b.x,b.z,b.w,b.d,h-55.71,b.rot,(h+55.71)*.5)
    };
    b.storeys=17;b.tex=185;b.frame=0x253943;
    for(let l=0;l<5;l++){
      const y=ends[l],t=ends[l+1],h=t-y,last=l===4,rows=[4,4,4,1,4][l];
      const depth=last?45:l===3?36.73:32.34;
      if(l===3)horizontalSlab(b,l,y+.351,60,depth,slate,5,14,.697);
      if(l===4)horizontalSlab(b,l,y+.341,88,45,edge,4,14,.677);
      if(l===4)horizontalSlab(b,l,t-.22,125,45,edge,5,16,.441);
      for(let s of [-1,1]){
         for(let k of [-1,1]){
            const p=blockAt(b,l,'core',s*43.3,y+h*.5,k*7.417,1.341,h,1.37,slate,48);
            if(!l)band(b,p,s*43.3,.51,k*7.417,1.707,1.031,1.728,edge,48)
         }
         if(l<3){
            horizontalSlab(b,l,t-.22,23.86,44.98,edge,5,15,.44,s*50.58);
            horizontalSlab(b,l,t-.22,12.14,36.77,edge,5,15,.44,s*32.63);
            horizontalSlab(b,l,t-.22,7.68,32.23,edge,5,15,.44,s*22.84)
         }
         const lane=(x0,x1,D,kind)=>{
           if(x1-x0<.01)return;
           const f=streetSide(b,s===1?0:2,125,D);
           const L=x1-x0,Q=kind===2?3:max(1,ceil(L/10.1)),w=L/Q;
           for(let j=0;j<Q;j++){
              const u=x0+(j+.5)*w,M=!l&&kind===2?5.87:0;
              if(M){
                 if(j===1)arcadeDoor(f,0,u,w,M,s===1?439:0,silver,warm);
                 else{
                    const port=towerStrip(f,0,'wall',u,M*.5,w,M,437,1,1.72,0xf5eff3);
                    f.trim(port,u,.37,.165,w,.734,.76,slate,48);
                    f.trim(port,u,M-.589,.162,w,1.398,.728,0x56413b,48);
                    f.light(port,u,M-1.222,.614,w-.218,.126,.246,0xffebd3,0xffce8c)
                 }
              }
              const o=towerStrip(f,l,'wall',u,(y+t+M)*.5,w,h-M,kind===0?184:185,rows-(M?1:0),1.928,kind===0?0xecf9ff:0xd1dbeb,.55,-.259);
              if(last){
                f.trim(o,u,t-.252,.156,w+.046,.524,.682,edge);
                f.light(o,u,t-.63,.164,w,.127,.146,ice,0x8bcbee)
              }
              if(kind===2&&j===1&&last&&u<0)f.board(4,u+3.201,62.91,.422,14.268,3.12,439,ink)
           }
         };
         for(let z of [-1,1]){
           const pair=(a,c,d,q)=>lane(z<0?-c:a,z<0?-a:c,d,q);
           pair(38.6,62.5,45,2);
           pair(26.1,38.6,last?45:36.85,1);
           pair(19,26.1,last?45:l===3?36.85:32.47,1);
         }
         if(l>=3)lane(-19,19,last?45:36.85,0);
         // A second shade of glass on the reveals makes both cuts legible.
         let f=streetSide(b,s>0?1:3);
         for(let j=-1;j<=1;j++)towerStrip(f,l,'wall',15*j,(t+y)*.5,15,h,185,rows,1.942,0xbbc9da,.606,-.292);
         const side=(X,Z0,Z1)=>{
            const f=TianfuSky.ribbonSide(b,[s*X,-s*22.5],[s*X,s*22.5]),L=Z1-Z0,n=max(1,ceil(L/12.05)),w=L/n;
            for(let j=0;j<n;j++){
               const z=Z0+w*(j+.5);
               const o=towerStrip(f,l,'wall',z,y+h*.5,w,h,184,rows,1.93,0xedfcff,.585,-.28);
               if(j===0)f.light(o,z-w*.5+.136,y+h*.5,.186,.166,h,.182,0xb2d7ed,0x75daff)
            }
         };
         if(l<3){
            side(19,-16.24,16.24);
            side(26.1,-18.44,-16.24);side(26.1,16.24,18.44)
         }
         if(l<4){side(38.6,-22.5,-18.43);side(38.6,18.43,22.5)}
      }
    }
 }
 arch();

 // Western offices. Sandstone punched windows on Yizhou Avenue give way to
 // warm orange portals and projecting sun roofs along the water garden.
 function office(title,u,v,w,d,N,a,kind,sign=0){
    const classic=kind===1,show=kind===2,open=show||classic,side=w>d?0:1;
    const tint=classic?0xc1ac85:show?0xf0b48a:kind===4?0xabb7bf:0xcdab8d;
    const H=classic?4.01*N+1.73:show?3.86*N+1.96:3.91*N+1.291;
    const k=kind===4?187:show?437:classic?185:180;
    const b=pavilionAt(54,u,v,w,d,H,title,{skin:k,frame:tint,cap:classic?0xb1a496:0xced8d8,dark:0x3e4a51,
       glass:show?0xf1f2f1:kind===4?0xced1d3:0xe3dfda,floors:N,dense:sign?1:0,rot:a,kind:'block',
       panel:classic?15.3:show?15.7:19.37,pitch:show?1.97:classic?1.819:1.884,chunk:5,roof:false,pent:open?0:2.266
    });
    const n=b.levels;
    for(let s=0;s<4;s++){
       const f=streetSide(b,s),front=s%2===side;
       let len=f.len,posts=classic?round(len/8.7):max(2,round(len/16.38));if(!open)posts=2;
       for(let l=0;l<n;l++){
          const dy=b.step,t=dy*(l+1),q=f.put(l,'trim',0,t-.404,.297,len+.433,.807,.88,tint,48);
          if(front&&open){
             for(let i=0;i<=posts;i++){
                const x=(i/posts-.5)*(len-1.307),W=i===0||i===posts?1.55:classic?1.158:1.933;
                f.trim(q,x,t-dy*.5,.32,W,dy+.065,.912,tint,48);
                if(show)f.trim(q,x+.072,t-dy*.5,.684,.393,dy-.11,.38,0xd19776,48)
             }
             if(classic){
                const windows=round(N/n);
                for(let j=1;j<windows;j++)f.trim(q,0,t-dy*j/windows,.255,len+.287,.732,.736,tint,48)
             }
          }
          if(l===n-1){
             f.trim(q,0,H+.386,.07,len+.74,.798,.684,silver);
             if(show||classic)f.light(q,0,H-.116,.767,len+.23,.131,.209,warm,show?0xffc58c:0xf6e7cd)
          }
       }
       if(!front)continue;
       if(open){
          if(!sign){
          const w0=min(len*.47,13.16),o=canopy(f,0,0,4.756,w0,4.164,show?0xc7d5d7:0x9b907d,ink,true);
          f.trim(o,0,2.249,.154,min(w0-1.52,8.26),4.381,.837,0xe6ebde,20);
          f.light(o,0,4.352,.688,min(w0-1.479,8.266),.146,.262,snow,0xffdd97);
          }
          if(show){
             for(let r of [-1,1]){
                const x=r*min(len*.323,14.44),W=min(len*.387,17.4);
                const roof=f.put(n-1,'trim',x,H+3.287,-2.47,W+.594,.357,11.48,0xd5dddd,5);
                for(let j=0;j<4;j++){
                   const u=x+W*(j/3-.5);
                   f.trim(roof,u,H+1.689,.09,.232,3.443,.246,silver,4)
                }
                f.trim(roof,x,H+3.527,3.044,W+.721,.296,.594,0x94a3aa,5)
             }
          }
          if(sign&&s===side)f.board(n-1,0,H-2.336,.991,14.251,2.718,sign,ink)
       }
    }
    return b
 }
 office('德商国际 · A',265,138.8,87.6,25.4,16,.037,1);
 office('德商国际 · B',282.2,223.7,39,67.34,10,-.07,1);
 office('德商国际 · C',206.65,222.7,22.64,68.1,6,-.12,1);
 office('盈创动力大厦',472.4,76.02,123.3,16.81,16,.032,4);
 office('孵化园 · 北庭',430.4,170.44,68.73,24.86,8,.025,2,432);
 office('孵化园 · 北庭',538.1,161.11,30.75,43.9,9,.032,3);
 office('孵化园 · 北庭',384.17,238,22.96,51.54,6,.022,4);
 office('孵化园 · 北庭',429.27,211.41,37.28,13.77,5,.04,3);
