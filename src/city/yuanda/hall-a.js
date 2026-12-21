  function hallA(){
    const ring=[[1011.6,703],[1052,703],[1094,731],[1094,741],[1033,806],[1011.6,806]],
      b=start('远大购物中心 · A馆',1052.8,754.5,82.4*scale,103*scale,54.4,4),dy=13.6,
      faces=ring.map((v,i)=>edge(b,v,ring[(i+1)%ring.length]));
    const west=faces[5],entry=-4.78;
    const aOffset=[0,-.5,-.5,-.5,-.32,-.32];
    for(let i=0;i<faces.length;i++){
      const F=faces[i],bearing=i===5,n=ceil(F.len/8.61),w=F.len/n;
      const door=bearing?entry:i===3?3.328:i===4?0:-1000;
      const portal=i===4?11.1:20.54;
      for(let j=0;j<n;j++){
        const u=(j+.5)*w-F.len*.5,c=j+.5-n*.5,slot=abs(u-door)<portal*.5;
        if(!slot)shop(F,0,u,w,6.28,2*i+j,0,-.3,i===0?2:j%3===0?0:1);
        const q=shell(F,0,'wall',u,9.955,-.421,w+.012,7.363,.515,391,1,4,0xdcdfe0);
        F.trim(q,u,6.495,.158,w+.037,.392,1.261,slate,4);
        strip(q,F,u,6.271,.609,w-.079,.073,.345,warm,7);
        if(i===3||bearing){
          F.trim(q,u-w*.5+.136,9.835,.078,.22,7.41,.814,0x9bafbc,4);
          if(j%2===0)strip(q,F,u,10.161,-.015,w,.101,.811,alum)
        }
        for(let l=1;l<=2;l++){
          const low=dy*l,y=low+dy/2,pane=bearing&&abs(c)<3.1||i===3&&abs(c-1)<2.75;
          const h=F.put(l,'wall',u,y,pane?-.585:-.118,w+.02,dy+.011,pane?.793:.526,W,pane?69:423,pane?w/8.42:w/20.67,pane?1.16:1.263,4);
          if(pane){
            const offY=l===1?.57:dy-.57;
            F.trim(h,u,low+offY,.051,w+.037,1.213,1.089,alum,4);
            F.trim(h,u-w*.5+.09,y,-.149,.128,dy+.011,.266,alum,4);
            if(c>=1){
              for(let k=0;k<11;k++){
                F.trim(h,u,low+.604+k*1.104,.021,w+.079,.155,.469,k===0&&l===1?cool:alum,k===0&&l===1?7:4,1,1,0,street)
              }
            }
          }
          if(i===4||i===2||i===3&&j===2){
            const k=i===4?0:i===2?1:3;
            F.trim(h,u,y,.197,w+.016,dy+.013,.143,iron,4);
            if(i===4||i===2){
              // Continuous graphic split over several independent wall sections.
              
              const U=.5/n,V=.25;
              F.trim(h,u,y,.292,w+.009,dy+.013,.066,W,422+(64*(j+(i===2?n:0))+2+l-1)/8192,U,V,3)
            }else F.trim(h,u,y,.291,w-.52,dy-.47,.065,W,panel(k-(l-1)),.5,.5,3);
          }
          if(!pane&&l===1)F.trim(h,u,low+.139,.104,w+.027,.361,.695,slate,4);
          if(!pane&&l===2)F.trim(h,u,low+dy-.111,.166,w+.036,.236,.644,frost,4)
        }
        const v=F.put(3,'wall',u,dy*3.5,aOffset[i]-1.194,w+.02,dy+.018,.628,0x39515f,4,1,1,4);
        for(let k=0;k<7;k++)F.trim(v,u,dy*3+.227+k*2.142,aOffset[i]-.821,w+.079,.126,.246,k===6?alum:0x87969b,4);
        F.trim(v,u,54.152,aOffset[i]-.933,w+.082,.446,.959,0x58707e,4,1,1,3);
        strip(v,F,u,54.273,aOffset[i]-.414,w,.102,.247,cool,7);
        if((i===5||i===3)&&j>2&&j<n-3){
          const e=j>n-6;
          F.trim(v,u,46.737,-.15,w+.036,e?8.942:4.058,2.028,0x567080,4,1,1,3);
          F.trim(v,u,46.737-(e?4.285:1.943),.212,w+.024,.175,1.67,alum,4)
        }
      }
      if(door>-500){
        const centers=Array.from({length:n},(_,k)=>w*(k+.5)-F.len*.5).filter(x=>abs(x-door)<portal*.5);
        const u=(centers[0]+centers[centers.length-1])*.5,w0=w*centers.length;
        foyer(F,u,0,w0,6.281,0,i%3);
        portico(F,0,u,5.628,w0+.743,i===4?3.772:6.357,0)
      }
      if(bearing||i===3)F.plaque(3,F.len*.32,47.27,1.134,25.58,4.837,0,slate);
      if(i===4)F.plaque(3,0,45.718,.177,19.648,3.87,0,slate);
      if(i===1)F.plaque(2,0,34.615,.201,18.327,3.872,0,alum)
    }
    // A street-level atrium connecting the west and south-east doors.
    const [u,z]=p(1011.6,754.5);
    plate(b,ring,0,13.357,.46,0xd0c9b9);plate(b,ring,3,53.86,.452,alum);
    for(let i=0;i<4;i++){
      for(let [x,z] of [[-23,-36],[21,-20],[-24,29]]){
        const q=boxCore(b,i,x,z,i*dy,i===3?dy-.48:dy,6.252,7.662);if(!i)retailCore(b,q,6.252,7.662,dy,x>0?0:z>0?1:2)
      }
    }
    for(let side of sides){
      const f=frame(b,u+41.5,z+side*19.486,side>0?PI:0,55);
      arcade(f,0,5.116,8.01,[],0,side>0?0:4,0);
      for(let j=0;j<6;j++){
        const x=(j-2.5)*9.162;
        const v=shell(f,0,'wall',x,8.377,-.18,9.177,6.564,.425,391,1);
        f.trim(v,x,5.265,1.447,9.176,.454,3.22,alum,4);
        strip(v,f,x,5.023,2.902,9.098,.069,.271,warm,7);
        strip(v,f,x,11.451,.018,9.176,.168,1.991,warm,7)
      }
      for(let k=0;k<4;k++){
        const x=side>0?7+17*k:10+16*k,v=west.put(0,'wall',side*12.45,6.689,-x,.688,13.38,.704,alum,4);
        for(let m of sides){
          diagonal(west,v,side*12.45+2.111*m,10.817,-x,.411,6.828,.52,-.713*m,frost);
          strip(v,west,side*12.45+3.936*m,12.977,-x,1.745,.294,1.07,warm,7)
        }
      }
    }
    // Follow the chamfer with a pair of stepped skylights and fine ribs.
    const T=mid(b);
    for(let k=0;k<3;k++){
      const x=k===0?-33.174:k===1?-16.171:1.067,
        d=k===2?14.38:22.426,r=k===2?-5.343:-.318;
      const frame=T.put(3,'trim',x,54.326,r,13.66,.672,d+.471,0x87867f,48);
      for(let s of sides){
        T.trim(frame,x+s*3.035,55.065,r,6.21,.382,d,0x83a9b8,6,2,3,2,stat,0,0,-s*.154);
        T.trim(frame,x+s*6.223,54.641,r,.26,.541,d+.107,alum,5);
        for(let m=0;m<6;m++){
          const z=r+d*(m/5-.5);
          T.trim(frame,x+s*3.051,55.249,z,6.209,.148,.226,alum,5,1,1,0,stat,0,0,-s*.154)
        }
      }
      T.trim(frame,x,55.758,r,.334,.249,d+.027,frost,4)
    }
    for(let j=0;j<4;j++)plant(b,3,-18+11*j,-30,54.105,8.476,9.752,3.298);
    for(let j=0;j<7;j++){
      const t=west.put(3,'trim',-45+j*11.3,54.47,-2.07,10.994,.721,1.699,slate,48);
      for(let m=0;m<3;m++)west.trim(t,-49+j*11.3+m*3.5,55.372,-2.117,2.73,2.592,2.283,m===2?0x397549:0x5e8648,52,1,1,0,greens)
    }
    for(let j=0;j<5;j++){
      const x=-37+j*6.173;
      const v=west.put(3,'trim',x,54.269,-8.45,6.189,.456,9.302,alum,4);
      west.trim(v,x,54.672,-8.45,6.16,.473,9.09,0x83a4b3,6)
    }
    return b
  }
