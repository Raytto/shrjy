function crystalTower(id,ref,vertices,crownHeights,H=165.8,floors=39){
 const title=id===0?'成都希尔顿酒店 · 希顿 A 座':id===1?'希顿国际广场 · B 座':'希顿国际广场 · C 座';
 const refV=vertices.map(p=>gp(ref,...p)),N=vertices.length,xx=refV.map(p=>p[0]),zz=refV.map(p=>p[1]),x=(min(...xx)+max(...xx))*.5,z=(min(...zz)+max(...zz))*.5;
 const poly=refV.map(p=>[p[0]-x,p[1]-z]),w=max(...xx)-min(...xx),d=max(...zz)-min(...zz),n=13;
 const b=site(title,x,z,w,d,H,n,0,'profile'),cx=poly.reduce((v,p)=>v+p[0],0)/N,cz=poly.reduce((v,p)=>v+p[1],0)/N;
 b.poly=poly;b.tex=187;b.frame=0x87a3b4;b.storeys=floors;
 const cap=H-18.42,step=cap/n,silver=0xabc2d1,steel=0x314968,night=0x263c5b;
 const accent=id===0?0x9cffff:id===1?0xbdeaff:0x6beaff;
 const ring=Y=>poly.map(([u,v])=>{
    const k=.966+.034*clamp(Y/(cap-2));
    const off=id===1?-1.336:id===0?2.552:-2.552;
    return [cx+(u-cx)*k,cz+(v-cz)*k+(k-1)*off]
 });
 const edge=(points,j)=>{
    const [a,c]=[points[j],points[(j+1)%N]],s=TianfuSky.ribbonSide(b,a,c);
    const [r,t]=s.pt(0,0);
    return (r-cx)*sin(s.a)+(t-cz)*cos(s.a)>0?s:TianfuSky.ribbonSide(b,c,a)
 };
 for(let l=0;l<n;l++){
    const y=l*step,t=y+step,Y=y+step*.5,last=l===n-1,v=ring(Y),v1=ring(y),v2=ring(t);
    const sp=blockAt(b,l,'core',cx,Y,cz,3.756,step+.008,4.207,0x7d929c,49);
    const ds=l===0?4.28:1.56;
    blockAt(b,l,'core',cx-5.684,Y,cz+.27,ds,step,ds,0x597686,4);
    if(!l){
       cutSlab(b,l,v1,.063,4.313,.128,0xe3d8bd);
       solidOutline(b,l,v1,.131,sp,0xccc6b7);
       band(b,sp,cx,2.403,cz,4.438,4.802,5.081,0xc2b490,48);
       for(let j=0;j<4;j++){
          const a=j*HPI;
          localSign(b,cx+sin(a)*2.663,2.838,cz+cos(a)*2.778,3.856,.876,id===0?352:353,a,0)
       }
    }
    cutSlab(b,l,v2,t-.135,7.3,.259,last?0xb0b9c2:0x76889a);
    solidOutline(b,l,v2,t+.008,sp,last?0xbfcbd8:0x64727b,49);
    for(let j=0;j<N;j++){
       const f=edge(v,j),L=f.len,door=j===0&&L>15;
       let segments=max(1,ceil(L/7.192));
       if(door&&segments%2===0)segments++;
       const wid=L/segments,dy=step,count=l===n-1?floors-35:3;
       const ante=sin(f.a)>.88,lo=!l?6.11:0,mask=y+lo;
       for(let i=0;i<segments;i++){
          const u=(i-(segments-1)*.5)*wid;
          if(!l){
             if(door&&i===(segments-1)/2){
                arcadeDoor(f,0,u,wid,lo,id===0?351:353,0x424b55,0xffdfb1);
             }else{
                const a=towerStrip(f,l,'wall',u,lo*.5,wid,lo,185,1,1.644,0xe3ecea,.38);
                f.trim(a,u,.313,.06,wid,.662,.368,0x53626a,49);
                f.trim(a,u-wid*.5+.23,lo*.5,.07,.473,lo,.517,0x708b93,4);
                f.trim(a,u,3.99,.131,wid,.138,.472,0xc4cbc8,4);
                if(i%2===0)f.light(a,u-wid*.5+.06,2.111,.366,.101,3.462,.171,0xf8e5b8,0xffbd5c)
             }
          }
          const q=towerStrip(f,l,'wall',u,(mask+t)*.5,wid+.073,dy-lo+.047,id===0?399:400,l===0?2:count,1.448,id===2?0xe3f4fc:id===1?0x8abdcc:0xf3faff,.537);
          f.trim(q,u-wid*.5+.048,(mask+t)*.5,.115,.138,dy-lo+.021,.301,silver);
          if(l===7||l===2||l===11){
            const yband=l===7?t-3.17:t-2.881;
            f.trim(q,u,yband,.332,wid+.105,.38,.451,0x92a4aa);
            for(let l=0;l<2;l++)f.trim(q,u,t-.387-1.661*l,.532,wid,.046,.048,0x808a8c)
          }
          if(l===7||l===11||l===2){
            f.trim(q,u,t-1.447,.195,wid+.116,l===7?3.36:2.74,.581,0x24323e);
            f.trim(q,u,t-1.596,.507,wid+.122,.115,.123,0x70858f);
          }
          f.trim(q,u,t-.158,.089,wid+.105,l===0?.748:.164,.388,silver);
          if(!l||last||l===7||l===11)f.light(q,u,t-.192,.269,wid+.134,.104,.128,0xa0b9c4,accent);
          if(i===0){
            f.trim(q,u-wid*.5+.173,Y,.032,.424,dy+.1,.657,0xd5e4eb);
            const p=[v1[j][0],y,v1[j][1]],r=[v2[j][0],t,v2[j][1]];
            longTint(b,q,p,r,.497,silver,accent)
          }
       }
       if(last&&(j===0||id===0&&j===2)){
          const xSign=id===0?352:353;
          const signAt=id===0?(j===0?.291:-.291)*L:0;
          f.board(l,signAt,t+(id===0?6.375:1.047),.798,min(id===0?16.28:22.2,L*.456),id===0?4.77:3.69,xSign,steel)
       }
    }
    if(!last)continue;
    // Fan of triangular glass roof panes with steel mullions and a lit perimeter.
    const roof=poly.map(([x,z],i)=>[x,crownHeights[i],z]);
    const middle=[cx,roof.reduce((s,p)=>s+p[1],0)/N-.34,cz];
    const tween=(a,b,r)=>a.map((x,i)=>mix(x,b[i],r));
    for(let j=0;j<N;j++){
       const A=roof[j],C=roof[(j+1)%N],B=[A[0],cap,A[2]],D=[C[0],cap,C[2]],va=tween(A,C,.5);
       const o=blockAt(b,l,'trim',va[0],cap+.076,va[2],.417,.158,.417,steel,49);
       const K=ceil(hypot(A[0]-C[0],A[2]-C[2])/7.7);
       for(let i=0;i<K;i++){
          const r=i/K,s=(i+1)/K,a=tween(A,C,r),c=tween(A,C,s),d=tween(B,D,s),e=tween(B,D,r);
          const u=tween(a,c,.5),h=u[1]-cap;
          const nx=abs(a[0]-c[0]),nz=abs(a[2]-c[2]);
          const obj=anchor(b,'trim',x+u[0],cap+h*.5,z+u[2],nx+.14,max(.16,h),nz+.14,0x637e98,l);
          triPanel(b,obj,a,e,d,0xbed5e8,401,.64,.56);triPanel(b,obj,a,d,c,0xe2eef8,401,.58,.72);
          triPanel(b,obj,c,a,middle,0xc2e1f1,401,.93,1);
          longTint(b,obj,a,c,.618,silver,accent);longBeam(b,obj,...a,...e,.152,0x718eaf);
          longBeam(b,obj,...e,...c,.276,0xbad9e0);
          longBeam(b,obj,...a,...d,.209,0x83b2cc);
          longBeam(b,obj,...a,...middle,.225,0xb0cddb);
          if(i%2===0)longTint(b,obj,e,d,.23,silver,accent);
       }
       longTint(b,o,A,B,.407,silver,accent);
       for(let i=1;i<5;i++){
          const a=tween(A,middle,i/5),c=tween(C,middle,i/5);
          longBeam(b,o,...a,...c,.25,i===4?0x446789:0xb3ccd3);
          if(i===2)longTint(b,o,a,c,.196,silver,accent)
       }
    }
 }
 return b
}

// Terraced glass forecourt. Its filigree is tied to the same nodes as the panels.
function xidunPlaza(){
 crystalTower(0,35,[[824,222],[825,282],[762,221]],[165.8,149.521,152.44],165.8,37);
 crystalTower(1,35,[[730,236],[730,347],[787,291]],[153.7,153.7,165.8],165.8,40);
 crystalTower(2,35,[[824,297],[825,357],[767,356]],[150.53,165.8,151.33],165.8,39);
 xidunFan();xidunKerb();
 const [x,z]=gp(35,862,324);
 civicPool(x,z,0,7.61,4.43,3);
 for(let k=0;k<8;k++){
    const [x,z]=gp(35,835,221+7*k);
    const o=piece(null,'pole',x,.484,z,.178,.968,.188,0x46596b,5);
    form(o,x,.91,z,.189,.14,.19,0xfff3b2,7)
 }
 kioskSign(35,855,217,8.86,1.545,351);
 kioskSign(35,877,305,7.198,1.544,353);
 for(const args of [[867,202,868,259,9.14,1.27,4],[877,314,878,345,7.942,1.15,2],[833,363,770,362,9.55,.876,8],[739,218,781,212,8.87,1.039,5],[735,215,736,250,8,.77,4]])stripTrees(35,...args)
}
