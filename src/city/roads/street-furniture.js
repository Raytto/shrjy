 const iron=0x203841,post=0x3d535a,cream=0xf3f4dd,cyan=0x087b83,orange=0xf07125;
 const pStyle=(x,z)=>((Math.imul(Math.floor(x*7.3),63007397)^Math.imul(Math.floor(z*6.7),7836703))>>>0)/4294967296;
 const sight=(x,z,k=0)=>nodes.some(n=>Math.abs(z-n.z)<n.span*.5+8.5+k&&Math.abs(x-n.x)<46+k)||
    localNodes.some(n=>Math.abs(z-n.z)<n.span*.5+10.41+k&&Math.abs(x-n.x)<n.wide*.5+12.81+k);
 function flowerLamp(x,z,s){
   if(!enough(26)||!room(x,z,.573,.573,12.81,1.72))return;
   const h=10.84,metal=0x897658,box=0x66543d;
   const o=anchor(null,'pole',x,h*.5,z,.374,h,.374,0x23313a);
   const rod=(xx,y,zz,w,len,col,yaw=0,tilt=0)=>form(o,xx,y,zz,w,len,w,col,4,yaw,0,tilt,1,1,1,len>5?pillars:stat);
   rod(x,h*.5,z,.234,h,metal);
   rod(x,.592,z,.433,1.18,box);
   rod(x,.18,z,.64,.36,0x655e51);
   rod(x,1.156,z,.472,.16,0xceb07a);
   for(const k of [-1,1]){
      form(o,x+k*.928,h-.71,z,.166,2.67,.181,metal,4,0,0,-k*.743);
   }
   for(const k of [-1,1]){
      const p=x+1.77*k;
      form(o,p,h+.25,z,.31,.34,.314,box,4);
      form(o,p,h+.68,z,.34,.615,.392,0xffedc5,7,0,0,-k*.232,1,1,1,greens);
      form(o,x+k*.538,h+.274,z,.15,1.986,.174,0xb69f74,4,0,0,-k*.505);
      form(o,x+k*1.043,h+1.29,z,.298,.689,.321,0xffecc1,7,0,0,-k*.19,1,1,1,greens);
      form(o,x,h-.221,z+k*.869,.146,2.32,.179,metal,4,halfPi,0,k*.802);
      form(o,x,h+.709,z+k*1.692,.396,.721,.376,0xffefd5,7,halfPi,0,k*.176,1,1,1,greens);
   }
   form(o,x,h+.702,z,.186,1.624,.198,metal,4);
   form(o,x,h+1.809,z,.37,.831,.37,0xffecc9,7,0,0,0,1,1,1,greens);
   lamps.push({o,x:x-s*.61,y:h+.827,z});
   count(o,'lamp')
 }
 function lineLamp(x,z,a,long=7.43){
   if(!enough(8)||!room(x,z,.39,.39,long+.81,1.91))return;
   const o=anchor(null,'pole',x,long*.5,z,.34,long,.34,0x23313a);
   const paint=0x34454c;
   for(const [h,w,y] of [[long,.156,long*.5],[1.07,.296,.55],[.29,.457,.164],[.132,.337,1.07]]){
       form(o,x,y,z,w,h,w,paint,5,0,0,0,1,1,1,h>5?pillars:stat)
   }
   const ax=Math.sin(a),az=Math.cos(a);
   for(const [local,rise,w,h,l,c,t,rot] of [[.6,.27,.122,.122,1.48,paint,4,-.397],[1.76,.59,.131,.133,1.47,paint,4,0],[2.61,.59,.487,.177,1.21,0x304047,4,0],[2.62,.45,.443,.084,1.081,0xffe2a1,7,0]]){
      form(o,x+local*ax,long+rise,z+local*az,w,h,l,c,t,a,rot)
   }
   lamps.push({o,x:x+ax*2.62,y:long+.44,z:z+az*2.62});
   count(o,'lamp')
 }
 function avenueTree(x,z,k=1,nodes=3,slim=false){
   const r=pStyle(x,z),h=k*(slim?6.59+r:8.85+1.87*r),w=(slim?2.29:5.92)*(1.058-.192*r)*k;
   if(!enough(nodes+1)||!room(x,z,.69,.72,h,2.48))return;
   const o=streetTrunk(x,z,.565*k,h,0x634830,w*1.128,h*.512,h*1.026);
   form(o,x,h*.327,z,.332*k,h*.654,.327*k,0x594331,51,0,0,(r-.5)*.076,1,2,.891,stat);
   const p=r>.943?[0x92722d,0xbe8c29,0xe7b440]:r>.69?[0x517936,0x679042,0x94ad43]:r>.24?[0x32603a,0x437530,0x719446]:[0x244f37,0x387343,0x438852];
   for(let i=0;i<nodes;i++){
      let dx=i===0?0:(i===1?-.251:i===2?.242:.021)*w,dz=i===0?0:(i===1?.211:i===2?.093:-.225)*w;
      let u=i===0?1.059:.721+.082*cos(r*13.2+i);
      form(o,x+dx,h*(i===0?.715:i===1?.774:.865),z+dz,w*u,h*(i===0?.487:.321),w*u,p[i],52,r*(4+i),i===2?.21:0,0,2,1,.92,i===0||nodes>2?greens:stat)
   }
   count(o,'tree')
 }
 function verge(x,z,len,width,flower=false){
   if(!enough(flower?9:3)||!room(x,z,width,len,.52,.075))return;
   const co=Math.cos(.023),si=Math.sin(.023),height=flower?.751:.519;
   const o=anchor(null,'hedge',x,height*.5,z,width*co+len*si,height,len*co+width*si,0x487843);
   o.roadLow=true;o.fracture='foliage';o.ow=width;o.od=len;o.oc=co;o.os=si;
   form(o,x,.085,z,width,.17,len,0xabb1a1,48,.023);
   form(o,x,.287,z,width-.16,.351,len-.054,0x467941,52,.023,0,0,1,2,.923);
   form(o,x,.455,z,width-.245,.127,len-.14,pStyle(x,z)>.54?0x5b9141:0x4d853f,52,.023);
   if(flower){
      for(let i=0;i<6;i++){
         const a=(i%3-1)*width*.269,b=(i>2?1:-1)*len*.215;
         form(o,x+a+b*.023,.499+(i%2)*.081,z+b,width*.299,.342,len*.43,[0xe1c144,0xce6885,0xdebb37,0xdba734,0xe5648d,0xf2d252][i],52,i*.05,0,.057,1,1,.95,greens)
      }
   }
   count(o,flower?'flower':'hedge')
 }

 const stationLabel=(site,code)=>typeof LaneArt!=='undefined'&&LaneArt.label?LaneArt.label(site,code):code;
 function stationLocal(o,s,sz=1,theta){
    const a=theta??(-s*halfPi+.023),co=Math.cos(a),si=Math.sin(a);
    return (u,y,v,w,h,d,c,t=0,k=0)=>form(o,o.x+co*u*sz+si*v,y,o.z-si*u*sz+co*v,w*sz,h,d,c,Array.isArray(t)?t[0]:t,a,0,k,Array.isArray(t)?t[1]:1,Array.isArray(t)?t[2]:1)
 }
 function litter(x,z,s){
    if(!room(x,z,.65,1.04,1.31,.24))return;
    const o=anchor(null,'bin',x,.566,z,.62,1.12,1.018,0x196d65),f=stationLocal(o,s);

    f(0,.107,0,1.069,.16,.61,iron,4);f(0,.568,-.04,1.034,.88,.52,post,4);
    for(let i of [-1,1]){
       const u=i*.249;
       f(u,.476,.242,.448,.664,.063,i>0?0x2478ae:0x237757);
       f(u,.873,.253,.381,.137,.077,0x121e21);
       f(u,.611,.278,.115,.075,.015,cream);f(u,.687,.278,.054,.043,.015,cream);
       f(u,.25,.278,.329,.031,.014,0xd1e0e3)
    }
    f(0,1.039,.008,1.098,.127,.681,iron,4);
    f(0,1.121,.002,.966,.033,.559,0xa6b9ab,4)
    addStreetsideService(o,-s*halfPi+.023,'bin','街边回收桶');
    count(o,'bin')
 }
 function barrier(x,z,s){
    if(!room(x,z,.59,2.34,1.23,.34))return;
    const o=anchor(null,'cone',x,.524,z,.582,1.048,2.24,orange),f=stationLocal(o,s);

    for(const i of [-1,1]){
       f(i*.824,.12,0,.36,.226,.63,0x39484b,5);
       f(i*.824,.569,0,.118,.856,.13,orange);
       f(i*.824,1.046,0,.176,.164,.18,0xffb92d)
    }
    f(0,.676,.038,2.27,.381,.162,orange,4);
    for(let j=-2;j<=2;j++)f(j*.412,.679,.125,.174,.36,.021,cream,0,-.38);
    f(0,.278,.028,1.728,.115,.121,cream)
    count(o,'barrier')
 }
 function canopy(s,x,z,code,a){
    const cos=a==null?0:Math.abs(Math.cos(a)),sin=a==null?1:Math.abs(Math.sin(a));
    const len=Math.min(8.284,2.46/Math.max(.01,cos*sin));
    const w=1.557*sin+len*cos,d=1.557*cos+len*sin;
    if(!room(x,z,w+.483,d+.886,3.55,.45))return;
    const o=anchor(null,'stop',x,1.492,z,w,2.984,d,0x207f80),f=stationLocal(o,s,1.402,a);
    // Preserve semantic boundaries even when the near-field route board
    // needs two textures or an instance batch fills before the final trim.
    const ranges=o.shelterRows=[];
    const group=(role,material)=>ranges.push({role,material,first:o.draw.length});
    group('base','stone');
    f(0,.084,-.061,6.14,.145,1.52,0x929f9f,48);
    for(let k of [-1,0,1]){
       group('post','metal');
       f(k*2.82,1.508,-.587,.113,2.91,.129,iron,4);
       f(k*2.82,.257,-.581,.22,.26,.238,post,4)
    }
    group('bench','wood');
    for(let i of [-1,1])f(-.66+i*1.32,.34,-.168,.12,.513,.427,iron,4);
    for(let j=0;j<3;j++)f(-.67,.629,-.317+j*.186,3.78,.084,.16,0xd8894a,51);
    f(-.67,1.014,-.451,3.886,.313,.075,0xb56f3c,51);
    for(let i of [0,1]){
       group('pane','glass');
       f(-.72,1.53+i*.402,-.553,3.99,.354,.05,i?0x8caebb:0x6b929d,6)
    }
    group('display','metal');
    f(2.042,1.383,-.485,1.348,2.29,.115,iron,4);
    f(2.042,1.392,-.414,1.184,2.096,.04,cream);
    f(2.042,2.161,-.378,1.145,.429,.038,0xffffff,code);
    for(let i=0;i<3;i++){
      f(1.723+i*.318,1.151,-.379,.04,1.204,.02,[cyan,orange,0x566991][i]);
      for(let h=0;h<4;h++)f(1.723+i*.318,.62+h*.347,-.36,.113,.096,.034,[cyan,orange,0x566991][i])
    }
    group('roof','metal');
    f(0,2.788,.016,6.093,.173,1.693,iron,4);
    f(0,2.95,.014,6.212,.179,1.778,cyan,4);
    f(0,3.048,.011,6.09,.047,1.645,0x77a5ab);
    f(0,2.912,.922,6.193,.281,.088,cream);
    f(0,2.878,.987,4.223,.774,.077,iron,4);
    if(Array.isArray(code)){
       f(-1.053,2.878,1.049,1.969,.66,.063,0xffffff,255);
       f(1.012,2.878,1.049,2.019,.66,.063,0xffffff,code)
    }else f(0,2.878,1.049,4.076,.66,.063,0xffffff,255);
    f(0,2.663,-.077,5.461,.041,.162,0xffe4b2,7);
    for(let i of [-1,1])f(i*2.56,2.925,.979,.507,.105,.035,0xee9c27)
    count(o,'stop');return o
 }
 function settleStation(site){
   const {side:s,x,z,tag}=site;
   for(const dp of [0,-3.6,3.6,-6.8,6.8]){
      let a=x+.023*dp,b=z+dp;
      if(sight(a,b,2.84))continue;
      const bus=canopy(s,a,b,stationLabel(site,248+tag));
      if(!bus)continue;
      site.actual=[a,b];site.anchor=bus;
      litter(a-.162*s,b-s*7.09,s);
      if(room(a+.148*s,b+s*6.21,.51,.51,4.29,.62)){
         const x0=a+.148*s,z0=b+s*6.21;
         const o=anchor(null,'pole',x0,1.789,z0,.292,3.578,.29,0x3b555b);
         const r=stationLocal(o,s);
         r(0,1.793,0,.137,3.584,.138,iron,4);
         r(0,.18,0,.418,.347,.442,post);
         r(0,3.345,0,1.835,.623,.172,iron,4);
         r(0,3.345,.099,1.787,.585,.037,0xffffff,stationLabel(site,248+tag));
         r(0,2.34,0,.844,1.169,.139,0xe9e9d8);
         for(let i of [-1,0,1])r(i*.212,2.297,.077,.064,.993,.022,[0x1b8f87,0x458bae,0xed8544][i+1]);
         count(o,'sign')
      }
      return
   }
 }
 function chair(x,z,s){
    if(!enough(7)||!room(x,z,.70,2.14,1.42,.29))return;
    const o=anchor(null,'bench',x,.478,z,.619,.841,2.016,0xbc8050),f=stationLocal(o,s);
    for(let i of [-1,1])f(i*.694,.24,-.035,.15,.49,.455,iron,4);
    for(let i of [-1,0,1])f(0,.489,.195*i,2.081,.109,.174,0xb57743,51);
    f(0,.847,-.25,2.081,.337,.086,0xc1834d,51);
    addOutdoorSeat(o,-s*halfPi+.023,'街角长椅');
    count(o,'bench')
 }
 function placard(key){
    switch(key){
       case 'yuanda':return [246+1/8192,.5,.5];
       case 'jincheng':return [246+65/8192,.5,.5];
       case 'jinshang':return [246,.5,.5];
       case 'jinyue':return [246+64/8192,.5,.5];
       case 'huafu':return 247;
       default:return ({t1:241,t2:242,t3:243,t4:244,t5:245})[key]||240
    }
 }
 function overhead(node,s){
   const u=node.service?17.99:19.714;
   let z=node.z+s*(node.span*.5+84.3),x=avenueX(z)+s*u;
   if(!room(x,z,.71,.72,7.54,2.04))return;
   const id=placard(node.id);
   const o=anchor(null,'pole',x,3.56,z,.396,7.12,.396,0x3b555b);
   const a=s>0?.023:piR+.023,k=s>0?1:-1;
   form(o,x,3.56,z,.24,7.12,.245,post,5,0,0,0,1,1,1,pillars);
   form(o,x,.281,z,.713,.562,.696,0x858a82,48);
   form(o,x,.97,z,.365,.631,.365,0xd4b454,4);
   const p=node.service?-1:1;
   for(let y of [5.974,6.78])form(o,x-s*3.27*p,y,z+.073*s*p,6.711,.164,.194,iron,4,a);
   form(o,x-s*3.627*p,6.373,z+.072*s*p,6.214,2.188,.215,0x284657,4,a);
   form(o,x-s*3.627*p+.003*k,6.373,z+.072*s*p+.129*k,6.084,2.084,.052,0xffffff,Array.isArray(id)?id[0]:id,a,0,0,Array.isArray(id)?.5:1,Array.isArray(id)?.5:1);
   for(let u0 of [-1,1])form(o,x-s*(3.63*p+u0*1.853),7.54,z+.51*k,.67,.135,.315,0x434c4a,4,a);
   count(o,'sign')
 }
