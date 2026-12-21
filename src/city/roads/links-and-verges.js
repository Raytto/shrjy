 // Slanted connectors between surface and express carriageways. The playable
 // merge pockets follow the road width, with extra sight distance at portals.
 const links=[];
 for(const [z,eastOut] of [[-3840,-1],[-2804,1],[-2614,-1],[-1869,1],[-1447,-1],[-1087,1],[-944,-1],[-588,1],[-447,-1],[-47,1],[255,-1],[1090,1],[1604,-1],[1772,1]]){
    for(const s of [-1,1])links.push({s,z,out:eastOut===s})
 }
 const windows=s=>s?links.filter(q=>q.s===s).map(q=>[q.z-24.8,q.z+24.8]):[];
 const pocket=(z,s)=>links.some(g=>s===g.s&&Math.abs(z-g.z)<28.6);
 function paintLinks(){
   for(const {z,s,out} of links){
      const flip=out?1:-1;
      const line=(u,v)=>[avenueX(z-v*s)+(19.69+u*flip)*s,z-v*s];
      ink([line(-2.72,-24.85),line(2.73,-24.85),line(2.73,24.85),line(-2.72,24.85)],0,'#5d6567',null,'#f9e1a9');
      for(const sign of [-1,1]){
         const path=[line(sign*2.88,-24.84),line(sign*2.88,24.84)];
         ink(path,.154,light,[1.6,2.67]);
         const v=sign*24.72;
         ink([line(-2.57,v),line(2.61,v),line(2.14*sign,v-6.16*sign)],.17,light);
         for(let j=1;j<=4;j++){
            ink([line((-2.53+1.08*j)*sign,v-.12*sign),line((-.8+.704*j)*sign,v-(j*1.28+.52)*sign)],.179,light)
         }
      }
      const p=line(-2.01,-7.3),d=line(.12,0);
      arrow(p[0],p[1],Math.atan2(d[0]-p[0],p[1]-d[1]),0,.98);
      axisLine(z-24.85,z+24.85,s*26.14,.167,light,[3.86,5.11])
   }
 }
 // The west slip peels away on the ground before the first elevated panel.
 // This curve also drives the road mask and prevents a tree spawning in it.
 const westSlip=[[-329.07,-3098.2],[-329.5,-3090.68],[-330.07,-3082.33],[-331.37,-3077.43],[-333.31,-3072.8],[-335.38,-3068.4],[-337.53,-3063.9],[-339.4,-3059.3],[-340.62,-3054.3],[-341,-3050.3]];
 function paintSlip(){
    const edge=k=>westSlip.map(([x,z],i)=>{
       const p=westSlip[Math.max(0,i-1)],q=westSlip[Math.min(i+1,westSlip.length-1)],d=Math.hypot(q[0]-p[0],q[1]-p[1]);
       return [x-k*(q[1]-p[1])/d,z+k*(q[0]-p[0])/d]
    });
    ink(edge(.45),7.02,auxGrey,null,'#ebe1c9');
    ink(edge(3.79),.194,light,null);
    ink(edge(-2.79),.179,light,[2.41,3.54]);
    arrow(-332.15,-3075.13,-Math.PI+.382,0,.71);
    for(let i=0;i<3;i++){
       const z=-3067.2+4.63*i;
       straight(-332-.755*i,z,-331.29,z+1.963,.278,light)
    }
 }
 // Planting in the central ring is low, with an open apron under the stunt line.
 const ringLawns=[
   [[-300,-2784],[-275,-2786],[-243,-2785],[-212,-2782],[-190,-2770],[-173,-2755],[-167,-2737],[-176,-2717],[-195,-2706],[-216,-2704],[-239,-2713],[-262,-2721],[-283,-2743],[-294,-2763]],
   [[-293,-3008],[-267,-2982],[-235,-2954],[-199,-2924],[-138,-2893],[-70,-2866],[-127,-2862],[-176,-2871],[-220,-2891],[-261,-2925],[-280,-2959]],
   [[-364,-2916],[-380,-2894],[-420,-2862],[-457,-2851],[-374,-2852],[-354,-2870]],
   [[-578,-2857],[-526,-2856],[-463,-2865],[-437,-2878],[-568,-2879]]
 ];
 function plantBasins(){
    const p=ringLawns;
    for(const poly of p)ink(poly,0,'#668b46');
    for(const a of [1,.905,.707]){
       const r=p[0].map(([x,z])=>[-230+a*(x+230),-2749+a*(z+2749)]);
       ink(r,0,a===1?'#6b954e':a>.9?'#88a745':'#60913b');
       if(a>.85)ink([...r,r[0]],a===1?1.41:1.84,a===1?'#acc271':'#e1c89c')
    }
    const bend=[[-282,-2767],[-253,-2761],[-232,-2747],[-206,-2740],[-187,-2740],[-178,-2746]];
    ink(bend,5.73,'#a0af4a');
    ink(bend,1.629,'#df9a51');
    const lawn=[[-305,-2877],[-286,-2898],[-273,-2898],[-244,-2871],[-207,-2851],[-289,-2852]];
    ink(lawn,0,'#779d4f');
    // Short, ground-painted practice strip below the viaduct. Both the
    // painted apron and the colour edging disappear with a destroyed floor tile.
    const z0=-2806;
    straight(-269,z0,-68,z0,12.25,'#b5b8ad');
    straight(-269,z0,-68,z0,11.49,'#595f60');
    for(let j of [-1,1]){
       const z=z0+j*4.403;
       straight(-266,z,-72,z,.386,'#e7e7d5');
       straight(-266,z+j*.47,-72,z+j*.47,.517,'#9763d1',[3.11,2.026]);
       for(let i=0;i<6;i++){
          const x=-242+i*8.485;
          straight(x,z0+j*2.241,x+1.416,z0,.417,i%2?'#ddbcf2':'#f3efd9')
       }
    }
    for(let i=0;i<10;i++)for(let j=0;j<2;j++){
       const x=-81+j*1.018,z=z0+(i-4.5)*.797;
       straight(x,z,x+.991,z,.81,(i+j)%2?'#d5d9c2':'#2b353b')
    }

 }
