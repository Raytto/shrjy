 // Planar triangles for folded curtain walls. An explicit support anchor owns both
 // triangles of each bay. Local points are transformed before the broad-phase bounds.
 function fold(b,l,A,B,C,D,tex,c,c2){
   const [a,h,i,j]=[A,B,C,D].map(p=>worldPair(b,p[0],p[2]));
   const xx=[a[0],h[0],i[0],j[0]],zz=[a[1],h[1],i[1],j[1]];
   const x0=min(...xx),x1=max(...xx),z0=min(...zz),z1=max(...zz);
   const o=anchor(b,'wall',(x0+x1)*.5,(A[1]+C[1])*.5,(z0+z1)*.5,max(.318,x1-x0),C[1]-A[1],max(.318,z1-z0),0x617a8a,l);
   b.left[l]=++b.counts[l];
   triPanel(b,o,A,B,C,c,tex);triPanel(b,o,C,D,A,c2,tex,1,-1);
   return o
 }
 function chengda(){
   const n=9,H=39.45,dy=H/n,W=13.31,D=17.49;
   const b=site('成达大厦 · 成达综合楼',MX(430.88),MZ(448.363),W,D,H,n,-.049,'diamond');
   b.tex=184;b.frame=0xb8d1dc;
   const p=oct(-W*.5,W*.5,-D*.5,D*.5,2.083);
   for(let i=0;i<8;i++){
      const f=ribbonSide(b,p[i],p[(i+1)%8]);
      pane(f,b,0,187,i===6||i===2,i===6?90:0)
   }
   horizontalSlab(b,0,dy-.157,W-.13,D-.13,0xb3c8cc,48,7.2,.308);
   for(let s of sides){
      const L=n-(s>0?1:0),z=s*4.182;
      const point=(k,l)=>{
         const a=k*TAU/6+(l%2)*PI/6;
         const sx=l%2?.937:1,sz=l%2?1:.938;
         return [sin(a)*5.912*sx,dy*l,z+cos(a)*4.343*sz]
      };
      for(let l=0;l<L;l++){
         const y=l*dy;
         blockAt(b,l,'core',0,y+dy*.5,z,1.558,dy,1.366,0x658394,48);
         if(!l)continue;
         for(let i=0;i<6;i++){
            const j=l%2;
            const A=point(i,l),B=point(i+1,l),C=point(i+j,l+1),D=point(i+j-1,l+1);
            const o=fold(b,l,A,B,C,D,184,i%2?0x9dc4d2:0xe8f9fd,i%2?white:0xaacee9);
            longBeam(b,o,...A,...C,.071,0xb4cada);
            longBeam(b,o,...A,...D,.065,0x96bac4);
            if(l===L-1){
               triPanel(b,o,C,D,[0,L*dy,z],0x597c92,48);
               longBeam(b,o,...C,...D,.205,0xa8c2c7)
            }
         }
         if(l<L-1)blockAt(b,l,'floor',0,y+dy-.084,z,7.018,.166,5.72,0x95b2b7,48)
      }
   }
   // The white folded spine faces the west sidewalk of Tianfu Avenue.
   for(let l=1;l<n-1;l++){
      const X=-4.821,y=l*dy;
      const o=blockAt(b,l,'wall',X,y+dy*.5,0,2.514,dy,.604,0xadd7dc,187,HPI);
      for(let s of sides)band(b,o,X-.361,y+dy*.5,s*1.208,.169,dy,.139,0xccf7f9);
      for(let j=0;j<3;j++){
         const a=(j+l)%2===0?1:-1;
         longBeam(b,o,X-.434,y+dy*j/3,a*1.226,X-.434,y+dy*(j+1)/3,-a*1.226,.122,0xf7ffff)
      }
   }
   const f=sideAt(b,3,W,D);
   const lintel=b.all.find(o=>o.type==='lintel'&&o.x<b.x);
   if(lintel){
      f.trim(lintel,0,2.654,1.033,7.391,.187,2.089,0x6fa4b5,6);
      f.light(lintel,0,2.642,2.102,7.639,.084,.108,white,0xffd99a);
      for(const s of sides){
         const A=f.pt(s*3.02,.202),B=f.pt(s*3.91,1.901);
         longBeam(b,lintel,A[0],3.677,A[1],B[0],2.657,B[1],.087,0xd5e2e6)
      }
   }
   plaque(b,-W*.5-.784,5.497,4.237,-HPI,171);
   return b
 }
 function tv(){
   const u=420.9,v=339.31,H=37.8,n=8,dy=H/n;
   const b=site('四川广播电视台',MX(u),MZ(v),8.692,8.418,H,n,-.035,'sctv');
   b.tex=185;b.frame=0x4f5f6d;
   const scales=[1,.959,.91,.846,.783,.848,.924,.979,1];
   function point(k,l){
      const t=k*PI/4-PI*.25+(l-4)*.016;
      const r=(k%2?1:1.414214)*scales[l];
      return [sin(t)*4.141*r,l*dy,cos(t)*4.107*r]
   }
   for(let l=0;l<n;l++){
      const y=l*dy;
      for(let j=0;j<8;j++){
         const A=point(j,l),B=point(j+1,l),C=point(j+1,l+1),D=point(j,l+1);
         const o=fold(b,l,A,B,C,D,185,0xe0f4fe,0xe9f4f9);
         longBeam(b,o,...A,...D,j%2?.047:.111,j%2?0x688596:0x2e4557);
         longBeam(b,o,...C,...D,l===3||l===7?.288:.099,l===3||l===7?0x162c42:0x516d83);
         const tween=(p,q)=>p.map((v,i)=>(v+q[i])*.5);
         longBeam(b,o,...tween(A,B),...tween(C,D),.062,0x7892a6);
         triPanel(b,o,C,D,[0,y+dy,0],0x6d7e88,48)
      }
      blockAt(b,l,'core',0,y+dy*.5,0,1.91,dy,1.91,0x3f5463,48);
      blockAt(b,l,'floor',0,y+dy-.112,0,5.89,.218,5.89,0x8c9caa,48)
   }
   sideBoard(b,3,H-1.691,6.516,1.49,163,.266);
   sideBoard(b,0,3.125,6.177,1.309,163,.351);
   const p=tower(419.734,314.351,11.117,31.327,7.84,185,'四川广播电视台 · 演播厅',{rot:-.029,step:3.92,sign:172,side:3,frame:0x505764,roof:false,tint:0x8597a3});
   tower(419.236,294.024,11.86,7.13,6.52,185,'四川广播电视台 · 北馆',{rot:-.027,step:3.26,side:3,frame:0x65707b,roof:false,tint:0x9aa6ad});
   for(let s of sides){
      const f=sideAt(p,3,p.w,p.d),z=s*(p.d*.5-2);
      for(let l=0;l<p.levels;l++){
         const y=p.step*(l+.5);
         const o=f.put(l,'wall',z,y,.273,3.926,p.step,.582,0x585b65,48);
         f.trim(o,z-s*1.663,y,.536,.42,p.step,.448,0x3c4854,48);
         f.light(o,z-s*1.631,y,.773,.093,p.step,.061,azure,0x98edff)
      }
   }
   lowGarden(p,-p.w*.5-1.127,-7.55,1.091,5.152);
   lowGarden(p,-p.w*.5-1.127,6.096,1.091,5.152);
   // Street sculpture assembled from independent painted metal letters.
   const letters=[['111','100','111','001','111'],['111','100','100','100','111'],['111','010','010','010','010'],['101','101','101','101','010']];
   const colors=[0xec554a,0xffbd37,0x12baac,0x3688ce],F=sideAt(b,3,b.w,b.d);
   for(let i=0;i<letters.length;i++){
      const center=1.815+(i-1.5)*1.063;
      const o=F.put(0,'trim',center,.157,.844,1.055,.314,.706,0x506170,48);
      for(let y=0;y<5;y++)for(let x=0;x<3;x++)if(letters[i][y][x]==='1'){
         const begin=x;
         while(x<2&&letters[i][y][x+1]==='1')x++;
         F.trim(o,center+.256*((x+begin)*.5-1),.429+.257*(4-y),.844,.263+.256*(x-begin),.263,.237,colors[i],4)
      }
   }
   return b
 }
 function crystal(coords,H,name,sign,front,slope){
   const xs=coords.map(p=>p[0]),zs=coords.map(p=>p[1]);
   const U=(min(...xs)+max(...xs))*.5,V=(min(...zs)+max(...zs))*.5;
   const w=(max(...xs)-min(...xs))*.8,d=(max(...zs)-min(...zs))*.8;
   const p=coords.map(q=>[(q[0]-U)*.8,(q[1]-V)*.8]);
   const n=9,dy=H/n,b=site(name,MX(U),MZ(V),w,d,H,n,0,'profile');
   b.tex=183;b.frame=0xb7c7ca;b.poly=p;
   const cx=p.reduce((x,q)=>x+q[0],0)/p.length,cz=p.reduce((z,q)=>z+q[1],0)/p.length;
   const top=x=>H+.365+slope*(x/w+.5);
   for(let l=0;l<n;l++){
      const y=l*dy,t=y+dy;
      for(let i=0;i<p.length;i++){
        const A=p[i],B=p[(i+1)%p.length],f=ribbonSide(b,A,B),L=f.len;
        const door=i===front&&l===0,opening=door?min(4.173,L*.55):0;
        const nBay=door?3:ceil(L/4.907),pitch=door?(L-opening)*.5:L/nBay;
        for(let j=0;j<nBay;j++){
           if(door&&j===1){
             const o=portal(f,opening,dy,0xd5e1e5,sign);
             const A=f.pt(-opening*.727,.102),B=f.pt(opening*.727,.102),C=f.pt(0,1.897);
             const a=[A[0],2.871,A[1]],c=[C[0],2.783,C[1]],e=[B[0],2.871,B[1]];
             triPanel(b,o,a,e,c,0xb4e2e6,6);
             longBeam(b,o,...a,...c,.095,0xc1d7d9);longBeam(b,o,...e,...c,.095,0xc1d7d9);
             continue
           }
           const u=door?(j-1)*(pitch+opening)*.5:(j+.5-nBay*.5)*pitch;
           const o=f.put(l,'wall',u,y+dy*.5,-.107,pitch+.018,dy,.248,white,183);
           if(!j)f.trim(o,-L*.5+.065,y+dy*.5,-.054,.141,dy,.257,0xbbced3);
           if(!l||l===4||l===8){
              f.trim(o,u,t-.263,.023,pitch+.026,.524,.148,l?0x243b54:0x4f6577,4);
              f.light(o,u,t-.071,.104,pitch-.014,.058,.036,0xbcced7,0xffdfa5)
           }
           if(!l)f.trim(o,u,.331,-.033,pitch,.663,.369,0x516577,48)
        }
        const x=(A[0]+B[0]+cx)*.333,z=(A[1]+B[1]+cz)*.333;
        const floor=blockAt(b,l,'floor',x,t-.113,z,max(.619,L*.453),.179,1.164,0xc2d1d8,48,f.a);
        triPanel(b,floor,[B[0],t-.024,B[1]],[A[0],t-.024,A[1]],[cx,t-.024,cz],0xa7b9c2,48);
        if(l===n-1){
           const a=[A[0],H,A[1]],c=[B[0],H,B[1]],e=[B[0],top(B[0]),B[1]],g=[A[0],top(A[0]),A[1]];
           triPanel(b,floor,a,c,e,0xbdd5dc,183);triPanel(b,floor,e,g,a,0xd2e8ec,183,1,-1);
           triPanel(b,floor,e,g,[cx,top(cx),cz],0xa7b6bd,48);
           longBeam(b,floor,...e,...g,.174,0xdbe7e8);
           longBeam(b,floor,...a,...g,.126,0xc1cfd3);
           if(i===front&&sign)f.board(l,0,H-1.472,.177,min(L*.907,6.626),min(1.655,L*.247),sign,0x1e344e)
        }
      }
      blockAt(b,l,'core',cx,y+dy*.5,cz,1.392,dy,1.455,0xaac1c7,48)
   }
   return b
 }
