 // In this stair the southern flight comes up to the landing from the east.
 // The local horizontal axis on its back wall runs to the viewer's right.
 function stairPanel(b,no,l,back,y,z){
    const wall=local(b,19.282,z,HPI),s=.775;
    const f=(o,x,h,v,w,H,depth,...a)=>wall.f(o,x*s,y+1.827+(h-y-1.573)*s,v,w*s,H*s,depth,...a);
    const d={f};
    f(back,0,y+1.573,.022,4.608,1.149,.063,dark);
    f(back,0,y+2.469,.023,1.151,.663,.064,dark);
    letters(d,back,0,y+2.279,.084,.058,'D'+no,lit,7,true);
    f(back,0,y+2.88,.037,4.615,.076,.139,lit,7);
    const stem=(x1,y1,x2,y2,w,c)=>{
       f(back,(x1+x2)*.5,y+(y1+y2)*.5,.084,hypot(x1-x2,y1-y2)+.021,w,.027,c,7,0,0,atan2(y2-y1,x2-x1))
    };
    for(let dir of [1,-1]){
       const up=dir>0,c=up?0x75f4ce:0xffc765,tab=-dir*1.155,u=-dir*.604;
       f(back,tab,y+1.577,.052,2.217,1.048,.018,up?0x124847:0x6a432a);
       f(back,tab,y+1.114,.069,2.193,.058,.024,c,7);
       flatNumber(d,back,(l+(up?2:1))+'F',-dir*1.455,y+1.635,.088,.498);
       // The first arrow gives elevation, the second traces the turn in plan.
       const tail=-dir*2.018,tip=1.631+.251*dir;
       stem(tail,1.631-.238*dir,tail,tip,.068,c);
       for(let k of [-1,1])stem(tail+.142*k,tip-dir*.166,tail,tip,.067,c);
       for(let k of [-1,1]){
          const arm=u+k*.289;
          stem(arm,1.394,arm,1.763,.094,c);
          stem(arm,1.759,arm-k*.133,1.889,.094,c)
       }
       stem(u-.157,1.889,u+.157,1.889,.095,c);
       for(let k of [-1,1])stem(u+dir*.289+k*.187,1.589,u+dir*.289,1.382,.097,c)
    }
 }
 function stairwell(b,no,z=-22.88){
   const H=b.step,turn=H*.5,lo=21.619,hi=25.81,south=z+1.199,north=z-1.199;
   const hue=Dcol[no-2];
   const stops=z>0?(b.eastSouth=[]):(b.stairStops=[]);
    function flight(l,y,Z,west){
      const k=west?-1:1,base=west?hi:lo,count=10,d=(hi-lo)/count,r=turn/count;
      for(let j=0;j<count;j++){
        const x=base+k*d*(j+.5),t=y+(j+1)*r;
        const o=blockAt(b,l,'step',x,t-.106,Z,d+.008,.212,2.376,0xc6baaa,48);
        stops[l].steps.push(o);
        band(b,o,x-k*(d*.5-.047),t+.009,Z,.087,.019,2.352,j===9?amber:hue,j===9?7:4);
        if(j%3===0){
          const s=west?1:-1;
          band(b,o,x,t+.534,Z+s*1.14,.055,1.083,.055,matte,5)
        }
        if(j===5){
          const s=west?1:-1;
          longBeam(b,o,base,y+1.064,Z+s*1.139,base+k*d*count,y+turn+1.064,Z+s*1.139,.081,0x97764d,4);
          longBeam(b,o,base,y+.947,Z-s*1.141,base+k*d*count,y+turn+.947,Z-s*1.141,.073,alum,5);
          longBeam(b,o,base,y+.986,Z+s*1.125,base+k*d*count,y+turn+.986,Z+s*1.125,.039,0x79f3cc,7);
          longBeam(b,o,base,y+.864,Z-s*1.146,base+k*d*count,y+turn+.864,Z-s*1.146,.036,0xffd17b,7)
        }
      }
    }
    for(let l=0;l<5;l++){
       let y=l*H,t=y+turn;
       if(l<4){
         const half=blockAt(b,l,'floor',20.364,t-.116,z,2.551,.232,5.098,0xb5b0a6,48);
         band(b,half,20.353,t+.017,z,2.441,.028,.564,hue);
         // One colour per direction. Both cues are attached to the landing.
         for(let d of [1,-1])for(let k of [-1,1]){
            band(b,half,20.363+k*.156-d*.544,t+.037,z,.432,.021,.089,d>0?0x79f3cc:0xffd17b,7,-k*d*.783)
         }
         const back=blockAt(b,l,'wallInner',19.193,t+1.522,z,.174,3.056,5.101,0x436567,48);
         stops.push({l,half,back,steps:[]});
         stairPanel(b,no,l,back,t,z);
         for(let side of [-1,1]){
           const curb=blockAt(b,l,'trim',20.416,t+.514,z+side*2.461,2.437,1.013,.113,glass,6);
           band(b,curb,20.419,t+1.056,z+side*2.462,2.467,.087,.132,metal,5)
         }
         flight(l,y,south,true);flight(l,t,north,false);
         // Treat each group of balusters as one contiguous, breakable rail.
         // Even when rubbing against it, a walker slides to the landing.
         for(let [a,end] of [[0,3],[3,6],[6,10]]){
            const d=(hi-lo)*.1,middle=lo+d*(end+a)*.5;
            const base=t-turn*(end-1)*.1-.107,top=min(base+H+(l===3?.95:0),t+turn*(end-.5)*.1+.952);
            const [xx,zz]=worldPair(b,middle,z);
            const w=(end-a)*d+.006,S=abs(b.si),C=abs(b.co);
         const rail=anchor(b,'trim',xx,(base+top)*.5,zz,C*w+S*.096,top-base,S*w+C*.096,matte,l);
            for(let m=a;m<end;m++){
               const x=lo+d*(m+.5),w=!m||m===9?.072:.043;
               const y0=t-turn*m*.1-.107,y1=min(y0+H+(l===3?.95:0),t+turn*(m+.5)*.1+.952);
               band(b,rail,x,(y0+y1)*.5,z,w,y1-y0,.096,metal,5)
            }
         }
       }
       if(l)for(let side of [-1,1]){
         const zz=z+side*2.582;
         const rail=blockAt(b,l,'trim',22.39,y+.496,zz,6.712,.964,.129,0x7da5aa,6);
         band(b,rail,22.382,y+1.028,zz,6.704,.095,.148,metal,5);
         band(b,rail,22.387,y+.971,zz,6.612,.036,.17,hue)
       }
       if(l===4){
         const edge=blockAt(b,l,'trim',25.804,y+.504,south,.127,.977,2.406,glass,6);
         band(b,edge,25.804,y+1.054,south,.14,.094,2.412,metal,5)
       }
       const gate=local(b,26.007,z,HPI);
       const sign=gate.p(l,'trim',0,y+2.929,0,4.636,.731,.194,dark);
       const lobby=no===4&&!l&&z<0;
       gate.f(sign,lobby?-1.324:0,y+2.924,.135,lobby?1.792:1.927,lobby?.56:.617,.064,0xffffff,200);
       gate.f(sign,0,y+2.924,-.135,1.927,.617,.064,0xffffff,200,PI);
       flatNumber(gate,sign,(l+1)+'F',lobby?1.843:1.536,y+2.91,.139,.43);
       if(lobby){
          gate.f(sign,.499,2.924,.135,1.636,.56,.064,0xffffff,201);
          // The return flight hides the actual lift from the front door.
          // Keep a second blade aligned with the corridor and clear of the arch.
          const q=local(b,20.16,-26.717,HPI);
          const blade=q.p(0,'trim',0,2.843,0,1.792,.654,.141,dark);
          q.f(blade,0,2.853,.088,1.694,.575,.035,0xffffff,201);
          q.f(blade,0,2.513,.004,1.764,.031,.156,0xffe1a8,7);
          for(let k of [-1,1])q.f(blade,k*.647,3.513,0,.046,.807,.068,metal)
       }
       for(let i of [-1,1])gate.f(sign,i*1.748,y+(H+3.222)*.5,0,.063,H-3.231,.065,metal);
       gate.f(sign,0,y+2.565,.018,4.572,.044,.234,lit,7)
    }
 }
