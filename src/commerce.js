// Tianfu Avenue at Xidun: three distinct glass bodies, open atrium and crystalline crowns.
Object.assign(civicSigns,{
 385:['希 尔 顿','H I L T O N    ·    C H E N G D U','#24486b','#fbfcff'],
 386:['大源国际中心','I C O N   /   D A Y U A N','#3c4a4c','#feebe0'],
 387:['通威国际中心','T O N G W E I','#185b92','#ffffff'],
 388:['天府金融大厦','TIANFU   FINANCE','#2d4249','#f1f2e9'],
 389:['天 府 三 街','TIANFU  3RD  STREET','#1e704d','#fffdfa']
});
plantYard(35,710,185,896,362,({box,circle,path,rect,pavers,radar})=>{
 const t='#c4bfaf',q='#a3a09c';
 rect(720,197,881,355,radar?'#344857':q);rect(728,209,842,351,t);
 path('#777c7d',8.84,[727,194],[844,195],[856,211],[853,266],[860,279],[852,310],[848,357]);
 path('#575f62',9,[733,361],[726,355],[724,296],[723,224],[727,194]);
 path(t,24,[754,212],[830,212],[839,236],[838,319],[829,346],[756,345]);
 path('#cfcbbc',25,[805,288],[881,287]);
 if(!radar){
   rect(810,249,859,330,'#b5aca2');
   for(let j=-4;j<=4;j++)for(let k=0;k<8;k++)box(813+k*5.8,290+j*9.04,4.183,4.184,(k%2)?'#d6cfc1':'#a29990',.7854);
   pavers(736,213,858,347,'#939790',6.3);
   for(let j=0;j<11;j++)box(852+j*2,287,1.24,10.5,'#f1eed5');
   for(let j=0;j<5;j++)box(869,222+j*9,11.97,1.72,'#e2e2d4',.067);
   for(let j=0;j<3;j++)circle(803,289,11.74+j*4.2,12.61+j*3.9,'#916d57',0,1.15)
 }
 path('#8ca46f',17,[874,199],[872,239],[876,264]);
 path('#748d56',16,[874,303],[876,349]);
 circle(860,326,8.3,11.457,'#879f68');circle(858,244,7.13,9.67,'#8d9e60');
 for(let j=-1;j<=1;j+=2){
    circle(847,290+j*10.05,6.98,5.617,'#52714b',0);
    circle(842,290+j*30.15,6.96,5.632,'#68814a',0);
    path('#d8d1c6',9,[841,290+j*49],[840,290+j*29],[846,290+j*12]);
  }
  path('#d7c7aa',5,[874,191],[873,263],[869,279]);
 path('#d7c7aa',5,[874,294],[872,304],[876,356])
});
// Span a triangular or concave outline with walkable strips. The visual skin is kept separate.
// The thin strip edges are recessed behind the curtain wall to avoid z fighting.
function cutSlab(b,l,outline,y,cell=6.46,slab=.21,paint=0xabb7bf,skin=48){
 const lo=min(...outline.map(q=>q[1])),hi=max(...outline.map(q=>q[1])),cnt=max(1,ceil((hi-lo)/cell)),d=(hi-lo)/cnt;
 for(let j=0;j<cnt;j++){
   const sample=z=>{
     const v=[];
     for(let i=0;i<outline.length;i++){
       const [x0,z0]=outline[i],[x1,z1]=outline[(i+1)%outline.length];
       if(z>=min(z0,z1)&&z<max(z0,z1)&&abs(z1-z0)>.0001)v.push(mix(x0,x1,(z-z0)/(z1-z0)))
     }
     return v.sort((x,y)=>x-y)
   };
   const z=lo+(j+.5)*d,a=sample(z-d*.5+.03),c=sample(z+d*.5-.03),M=sample(z);
   for(let k=0;k+1<M.length;k+=2){
     const L=max(a[k]??M[k],c[k]??M[k],M[k]),R=min(a[k+1]??M[k+1],c[k+1]??M[k+1],M[k+1]);
     if(R-L>.78)horizontalSlab(b,l,y,R-L-.36,d-.015,paint,skin,cell*1.55,slab,(R+L)*.5,z);
   }
 }
}
function solidOutline(b,l,outline,y,owner,paint,skin=48){
 const px=outline.reduce((v,p)=>v+p[0],0)/outline.length,pz=outline.reduce((v,p)=>v+p[1],0)/outline.length;
 for(let k=0;k<outline.length;k++){
    const A=outline[k],B=outline[(k+1)%outline.length];
    triPanel(b,owner,[A[0],y,A[1]],[B[0],y,B[1]],[px,y,pz],paint,skin)
 }
}
function longTint(b,o,A,D,w,color,lit){
 const dx=D[0]-A[0],dy=D[1]-A[1],dz=D[2]-A[2],L=hypot(dx,dy,dz);
 if(L<.123)return;
 const n=o.draw.length;
 longBeam(b,o,...A,...D,w,color,lit?7:4);
 if(lit&&o.draw.length>n)(b.skyLamps||(b.skyLamps=[])).push({o,r:o.draw[n],day:color,night:lit})
}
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
 for(const args of [[867,202,868,259,9.14,1.27,4],[877,314,878,345,7.942,1.15,2],[833,349,770,347,9.55,.876,8],[739,218,781,212,8.87,1.039,5],[735,215,736,250,8,.77,4]])stripTrees(35,...args)
}
function businessDistrict(){
  xidunPlaza();
  if(typeof techSquare==='function')techSquare()
}

Object.assign(skinRepeat,{399:[8,4],400:[8,4]});
function crystalSkin(g,id){
  g.clearRect(0,0,512,512);
  const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const line=(x,y,u,v,w,col)=>{g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()};
  if(id===401){
    box(0,0,512,512,'#295579');
    for(let j=0;j<4;j++)for(let k=0;k<4;k++){
      const X=j*128,Y=k*128;
      g.fillStyle=['#4a718f','#2e4968','#6891af','#7bb5cb'][(j*5+k*3)%4];
      g.beginPath();g.moveTo(X,Y);g.lineTo(X+128,Y+(j%2)*128);g.lineTo(X+(1-j%2)*128,Y+128);g.fill();
      line(X,Y,X+128,Y+128,4.1,'#c4e0ee');line(X+128,Y,X,Y+128,4.2,'#7fb8db')
    }
    return
  }
  for(let j=0;j<4;j++){
     const Y=j*128,G=g.createLinearGradient(0,Y,0,Y+125);
     G.addColorStop(0,'#86aac1');G.addColorStop(.67,id===399?'#5d899f':'#4d798b');G.addColorStop(1,'#526a83');
     g.globalAlpha=.682;box(0,Y,512,128,G);g.globalAlpha=1;
     for(let i=0;i<8;i++){
       const X=i*64,z=(i*67+j*12+id)%17;
       if(z<7)box(X,Y,64,108,z<3?'#e6e7e515':'#07082024');
       if(z<3)box(X+3,Y+3,57,(z+2)*11,'#eee9d537');
       box(X,Y,2.84,123,'#739cb1');box(X+3.11,Y,1.55,122,'#29475d');
       if(z===1)box(X+7,Y+6,49,4,'#efd7b527')
     }
     box(0,Y+102.4,512,24.312,'#395974');
     box(0,Y+105,512,4.32,'#b1c5d4');box(0,Y+121.8,512,2.21,'#75a2c0');
     box(0,Y+123,512,1.53,'#cddbe3');box(0,Y+126.32,512,1.75,'#7c92ae');
  }
}
// Frontage roads, courtyard drives, and service alleys. They share the city paving brush
// and its destruction cells. They are narrower than a through street and have no traffic phase.
const sideStreets=[];
function breezeway(id,width,...points){
 const p=points.map(([x,z])=>gp(id,x,z));sideStreets.push({pts:p,width:width+6,drive:width,kind:'service',id:'alley'+sideStreets.length});
 const xs=points.map(k=>k[0]),zs=points.map(k=>k[1]),r=refPoints[id][2],B=(width+8)/r*.5;
 plantYard(id,min(...xs)-B,min(...zs)-B,max(...xs)+B,max(...zs)+B,({path,g,radar})=>{
   path(radar?'#4f666c':'#c7c6bd',(width+5.8)/r,...points);
   path(radar?'#678087':'#90908d',(width+.64)/r,...points);
   path(radar?'#567075':'#545e65',width/r,...points);
   if(radar)return;
   g.setLineDash([2.49,3.27]);
   path(width>9?'#e3c57c':'#d4d6cc',.154/r,...points)
 },1)
}
function roundedOutline(x0,x1,z0,z1,r,steps=3){
 const A=[];
 for(const [x,z,a] of [[x1-r,z1-r,0],[x1-r,z0+r,1],[x0+r,z0+r,2],[x0+r,z1-r,3]]){
    for(let i=0;i<=steps;i++){
       const t=(a+i/steps)*HPI;
       A.push([x+sin(t)*r,z+cos(t)*r])
    }
 }
 return A
}
function greenDeck(b,l,x,z,y,width,depth,rail=1){
 const slab=blockAt(b,l,'trim',x,y+.29,z,width,.58,depth,0xc4c4bd,48);
 band(b,slab,x,y+.634,z,width-.246,.134,depth-.26,0x799844,52);
 const N=max(1,round(width/4.67)),D=max(1,round(depth/4.67));
 for(let i=0;i<N;i++)for(let k=0;k<D;k++){
   const X=x+width*((i+.5)/N-.5),Z=z+depth*((k+.5)/D-.5),r=.72+.224*cos(i*7.73+k*3.84);
   band(b,slab,X,y+1.393,Z,.223,1.642,.24,0x6a5333,4);
   band(b,slab,X,y+2.82,Z,2.82*r,2.46*r,2.81*r,(k+i)%4===1?0x648642:0x4e7b48,52,.383*i,.085*k,.218)
 }
 if(rail){
   const along=depth<width;
   for(const s of [-1,1])band(b,slab,x+(along?0:s*width*.5),y+.884,z+(along?s*depth*.5:0),along?width:.07,1.124,along?.077:depth,0x718e9b,6)
 }
 return slab
}
function tencentHouse(u,v,width,depth,H,B=false){
 const floors=[0,2,5,8,11,14,17],b=site('腾讯成都大厦 · '+(B?'B 座':'A 座'),...gp(35,u,v),width,depth,H,6,B?.001:.007,'compound');
 const side=B?-1:1,ivory=0xf3f6f7,frame=0xb7cad3,glass=0xd6e6f4,navy=0x234869;
 b.storeys=17;b.tex=182;b.frame=ivory;
 const fh=(H-4.2)/17;
 const dx=width*.145,dz=depth*.164;
 const corner=5.26;
 const terrace=l=>{
    const q=l>=5?2:l>=4?1:0;
    const a=q*width*.104,c=q*depth*.087;
    const w=-width/2+a,e=width/2,n=-depth/2+(B?c:0),s=depth/2-(B?0:c);
    return [w,e,n,s]
 };
 function sidePanel(a,z,l,y,t,n,outer,door=false,plate=0,mark=false){
    const f=TianfuSky.ribbonSide(b,a,z),L=f.len;
    let N=ceil(L/10.371),base=l===0?5.786:0;
    if(door&&N%2===0)N++;
    const w=L/N;
    for(let i=0;i<N;i++){
       const u=(i+.5-N*.5)*w,h=t-y-base;
       if(base>0){
         if(door&&i===floor(N/2)){
            arcadeDoor(f,0,u,w,base,plate,navy,0xc4edff);
         }else{
            const q=towerStrip(f,l,'wall',u,base*.5,w,base,185,1,1.37,0xa1bfcd);
            f.trim(q,u,base-.088,.086,w+.241,.476,.762,ivory,4);
            f.trim(q,u,.337,.14,w+.044,.682,.463,0x566574,48);
            if(w>3.821){
               f.trim(q,u-w/2+.309,base*.5,.443,.659,base,1.438,0x929da1,48);
               f.light(q,u,4.566,.128,w,.146,.209,0xfcf8e1,0xffdd9c)
            }
         }
       }
       const p=towerStrip(f,l,'wall',u,t-h/2,w+.087,h,182,base?1:n,1.543,outer?0xc6daed:0xb5cbd0);
       for(let j=0;j<(base?1:n);j++){
          const T=t-j*fh;
          f.trim(p,u,T-.795,.181,w+.134,1.462,.766,ivory,4);
          f.trim(p,u,T-.12,.588,w+.104,.145,.043,0xbac5c6,48);
          if(outer&&(l===5&&j===0||l===0||l===3&&j===0))f.light(p,u,T-.356,.579,w+.089,.087,.108,0xe9f6fc,0x98d4f2)
       }
       if(mark&&l===5&&i===floor(N*.691)){
          const x=clamp(u,-f.len*.5+9.6,f.len*.5-9.6);
          f.board(l,x,t-3.31,.865,18.43,3.521,360,0xc0d0df)
       }
    }
 }
 for(let l=0;l<6;l++){
   const y=fh*floors[l],t=fh*floors[l+1],n=floors[l+1]-floors[l],h=t-y;
   const [w,e,a,q]=terrace(l),wall=roundedOutline(w,e,a,q,corner,3);
   const inwall=[[-dx,dz],[dx,dz],[dx,-dz],[-dx,-dz]];
   for(let j=0;j<wall.length;j++){
      const A=wall[j],T=wall[(j+1)%wall.length];
      const face=Math.floor(j/4),long=j%4===3,main=long&&face===(B?1:3);
      sidePanel(A,T,l,y,t,n,true,long&&(face===1||face===3),main?87:0,main)
   }
   for(let j=0;j<4;j++)sidePanel(inwall[(j+1)%4],inwall[j],l,y,t,n,false,j===0||j===2);
   const floor=(x0,x1,z0,z1,Y,th=.236)=>horizontalSlab(b,l,Y-.5*th,x1-x0,z1-z0,0xbfcacd,48,14.56,th,(x0+x1)*.5,(z0+z1)*.5);
   const storey=Y=>{
     floor(w+.958,e-.958,dz,q-.947,Y);floor(w+.958,e-.958,a+.947,-dz,Y);
     floor(w+.958,-dx,-dz,dz,Y);floor(dx,e-.958,-dz,dz,Y);
   };
   storey(t);if(!l)storey(.122);
   for(let sg of [-1,1]){
     for(let k of [-1,1]){
       const x=sg*(dx+4.35),z=k*(dz+4.51);
       blockAt(b,l,'core',x,y+h*.5,z,2.588,h,2.574,0x81929c,48)
     }
   }
   if(l===3||l===4){
      const [W,E,A,Q]=terrace(l+1);
      greenDeck(b,l,(W+w)*.5,(a+q)*.5,t,W-w-2.63,q-a-17.621);
      greenDeck(b,l,(W+E)*.5,B?(a+A)*.5:(q+Q)*.5,t,E-W-16.432,(q-Q+A-a)*.53)
   }
   if(l===5){
      for(let s of [-1,1]){
        const X=e-9.81,Z=dz*s*.83;
        const a=blockAt(b,l,'trim',X,t+1.879,Z,13.44,3.758,10.2,0x90a0a7,49);
        band(b,a,X,t+3.87,Z,13.913,.228,10.556,0xd2d9dc,48);
        for(let j=-1;j<=1;j++)band(b,a,X+j*4.2,t+4.09,Z,3.2,.178,3.225,0x41515c,5,0,0,0,1,1,pillars)
      }
      greenDeck(b,l,(w+e)/2,B?q-6.11:a+6.141,t,e-w-12.464,4.521,0);
      greenDeck(b,l,w+3.28,(q+a)/2,t,2.771,depth*.42);
   }
 }
 // Small garden, four paths to the lobby and the open sky in the centre.
 for(const sx of [-1,1])for(const sz of [-1,1])greenDeck(b,0,sx*dx*.566,sz*dz*.616,0,dx*.596,dz*.474,0);
 return b
}
plantYard(35,-82,386,370,898,({rect,box,path,circle,pavers,radar})=>{
 const stone=radar?'#4b6066':'#bbbcb4',green='#77915e';
 for(const [x,z,w,d] of [[237,478,109,120],[43,711,77,143]]){
    box(x,z,w+26,d+26,stone);box(x,z,w*.41,d*.422,green);box(x,z,w+60,11.5,stone);box(x,z,11.1,d+53,stone);
    circle(x,z,7.14,7.14,'#9da9a1');circle(x,z,5.96,5.96,'#e2d6ba');
    if(!radar)pavers(x-w*.5-12,z-d*.5-9,x+w*.5+12,z+d*.5+9,'#85898069',5);
 }
 path(stone,11,[182,546],[303,548],[324,544],[335,490],[327,435],[294,407],[204,404],[167,412],[158,495],[170,542]);
 path('#788e5b',11.67,[314,454],[319,530]);path('#82955e',9,[160,446],[163,531]);
 rect(129,620,264,831,stone);
 path(stone,7,[89,590],[100,646],[97,802],[87,836],[56,845]);
});
breezeway(35,11.56,[-321,393],[0,393],[121,392],[344,379]);
breezeway(35,6.6,[125,391],[122,488],[124,576]);
breezeway(35,8.4,[95,576],[93,718],[97,817],[101,868]);
breezeway(35,12.1,[-56,393],[-53,578],[-46,861],[-41,1091],[-32,1198]);
breezeway(35,11.85,[-492,858],[-46,861],[183,870],[365,867]);
function techSquare(){
 tencentHouse(237,478,87.84,96.3,75.75);
 tencentHouse(43,711,60.77,113.66,76.65,true);
 kioskSign(35,267,550,8.45,-.004,87);
 kioskSign(35,64,620,7.462,PI,360);
 for(const q of [[158,417,164,548,6.93,1.34,16],[315,416,319,528,6.81,1.22,2],[213,545,178,545,7.12,.932,3],[275,408,178,408,7.17,.834,6],[-3,622,-5,798,8.16,.99,2],[77,807,-4,807,7,1,5],[268,629,277,821,9.47,1.047,4]])stripTrees(35,...q)
}

// A folded glass porte-cochère set back from the boulevard. Glass faces are
// in local metres. Ribs are breakable at the foot as well as at roof height.
function xidunFan(){
 const b=site('希顿国际广场 · 水晶庭',...gp(35,799,290),73.76,67,14.82,2,0,'atrium');
 const metal=0x7c91a9,rim=0xa8b8ca,night=0xffce82,slate=0x263c54;
 const lerp=(a,c,q)=>a.map((v,k)=>mix(v,c[k],q));
 const attach=(P,Q,K,y=1)=>{
   const C=[0,1,2].map(i=>[P[i],Q[i],K[i]]),H=C.map(x=>(max(...x)+min(...x))*.5);
   const [x,z]=worldPair(b,H[0],H[2]),dim=C.map(a=>max(...a)-min(...a)+.165);
   const o=anchor(b,'trim',x,H[1],z,...dim,0x7095af,y);return o
 };
 function skin(A,B,C,albedo=0xdcebf0,divs=4){
   const o=attach(A,B,C);
   triPanel(b,o,A,B,C,albedo,401.25,.71,.695);
   longBeam(b,o,...A,...C,.291,metal);
   longBeam(b,o,...A,...B,.185,0x506982);
   longBeam(b,o,...B,...C,.176,0x9aaebe);
   for(let j=1;j<divs;j++){
     const a=lerp(A,C,j/divs),c=lerp(B,C,j/divs);
     longBeam(b,o,...a,...c,.094,slate);
     if(j===1&&divs>3)longTint(b,o,a,c,.047,0xfbf3cb,night)
   }
   if(divs>3)longBeam(b,o,...C,...lerp(A,B,.5),.105,0x526576);
   return o
 }
 // Three highs per side, alternating the tilt so the six facets meet on the ridge.
 const zstep=8.04,usp=[-1,1];
 for(const s of usp){
   for(let j=0;j<4;j++){
     const k=j%2?j:j+1,r=j%2?j+1:j;
     const A=[38.46-(k-1)*1.89,.309,k*zstep*s],B=[33.21-r*r*.365,9.04+.54*sin(r*1.2),s*r*zstep],
       C=[29.54-k*.478,11.94+.6*cos(k),s*k*zstep],D=[24.356-.216*r,10.39+s*.042,s*r*zstep],
       E=[19.18,9.8,s*k*zstep],F=[18.44,8.5,s*r*zstep];
     const T=lerp(A,B,.56),M=lerp(A,C,.56);
     skin(T,M,C,0xa1c6e0,3);skin(T,C,B,0xc3daea,4);
     skin(C,B,D,0x91bad0);skin(C,D,E,0xe3eeef);skin(D,E,F,0xcddeee);
     const rail=attach(T,C,B);
     // Front fascia tapers to a shoe, with a smaller illuminated rail under the lip.
     const truss=(o,U,V,thick)=>{
       longBeam(b,o,...U,...V,thick,metal);
       const move=P=>[P[0]+.044,P[1]-.283,P[2]];
       longBeam(b,o,...move(U),...move(V),thick*.32,0x45566b);
       longTint(b,o,[U[0],U[1]-.346,U[2]],[V[0],V[1]-.346,V[2]],.061,0xffdeac,night)
     };
     truss(rail,T,B,.783);truss(rail,M,C,.568);
     const jaw=blockAt(b,0,'wall',A[0],.204,A[2],1.316,.411,1.228,0x758593,49);
     let prev=A;
     for(let j=1;j<=3;j++){
       const V=lerp(A,T,j/3),U=lerp(prev,V,.5);
       const o=anchor(b,'trim',b.x+U[0],U[1],b.z+U[2],abs(prev[0]-V[0])+.421,abs(prev[1]-V[1])+.58,abs(prev[2]-V[2])+.398,metal,0);
       truss(o,prev,V,.781);prev=V
     }
     skin(A,T,M,0xe8eef3,4).l=0;
     truss(jaw,A,M,.657);
     for(let j=1;j<=2;j++){
       const u=lerp(A,M,j*.307),v=lerp(A,T,j*.307);
       longBeam(b,jaw,...u,...v,.106,0x425077)
     }
     longTint(b,jaw,[A[0]+.534,.39,A[2]+.283],[A[0]+.534,.39,A[2]-.281],.147,0xffefcf,0xffd079);
     longTint(b,rail,C,B,.148,0xcee3ea,0x9ad2fa);
     longTint(b,rail,C,D,.103,rim,0xffbb6f)
   }
 }
 // Raise a high, faceted roof over the lobby, tucked between the three towers.
 for(const s of usp){
    for(let j=0;j<4;j++){
       const u=19-j*5.717,v=u-5.717,outer=u>12?6.46:(20-u)*.88+5.86,next=v>12?6.46:(20-v)*.88+5.86;
       const p=[u,10.15+.68*cos(j*1.3),s*outer],q=[v,10.15+.68*cos((j+1)*1.3),s*next];
       const a=[u,13.217+.79*sin(j*1.4),0],c=[v,13.217+.79*sin((j+1)*1.4),0];
       const t=lerp(lerp(a,c,.5),lerp(p,q,.5),.53);
       t[1]+=1.75;skin(a,p,t);skin(p,q,t,0x9eb8d6);skin(q,c,t);skin(c,a,t,0xf6ddb4);
       if(j===3){
          const h=blockAt(b,0,'core',q[0],4.963,q[2],.56,9.926,.56,0x7f92a0,48);
          band(b,h,q[0],1.03,q[2],.753,2.07,.753,0x464951,48);
          longBeam(b,h,...q,...c,.453,0xd6d1c0)
       }
    }
 }
 for(const s of usp){
   for(let j=0;j<2;j++){
     const z=zstep*(1+2*j)*s,dx=40.81-j*3.78;
     const g=blockAt(b,0,'bench',dx,.117,z,4.12,.234,4.811,0x969389,48);
     band(b,g,dx,.265,z,3.861,.121,4.617,0x4b783c,52);
     for(let i=0;i<10;i++){
       const a=i*2.39996,r=1.14+.581*sin(i*11.37);
       band(b,g,dx+cos(a)*r,.476,z+sin(a)*r,.903,.61+.26*sin(i*.36),1.103,i%2?0x4d7739:0x275442,52,a,0,.181,1,1,greens);
       if(i%3)band(b,g,dx+cos(a)*r,.811,z+sin(a)*r,.319,.296,.396,[0xa91d34,0xe44757,0xe8c38d][i%3],52,a,0,.163,1,1,greens)
     }
   }
 }
 xtGlassDoor(b);xtLounge(b);
 return b
}
function xtGlassDoor(b){
 const f=TianfuSky.ribbonSide(b,[16.97,6.58],[16.97,-6.58]);
 const cream=0xf1deb6,steel=0x403333,bronze=0x9c774f,warm=0xffb45e;
 for(const s of [-1,1]){
    const q=f.put(0,'core',s*5.965,4.974,0,.656,9.948,.844,0x746455,48);
    f.trim(q,s*5.965,1.662,.362,.713,3.323,.463,0x453b35,5);
    f.trim(q,s*5.965,.237,.377,.929,.486,.541,0x231c23,5);
    const lateral=f.put(0,'wall',s*3.93,1.991,0,3.72,3.982,.184,0xffe4ca,20);
    for(let j=0;j<3;j++){
       const u=(2.184+j*1.199)*s;
       f.trim(lateral,u,1.985,.11,.103,3.97,.223,bronze,4);
       f.trim(lateral,u,1.264,.22,.075,.671,.072,cream,4)
    }
    for(let y of [.145,2.792,3.862])f.trim(lateral,s*3.93,y,.107,3.71,.182,.146,bronze,4);
    f.light(lateral,s*3.93,3.187,.224,3.716,.069,.09,cream,warm);
    f.trim(q,2.12*s,1.663,-.59,.218,3.31,1.277,0x7c5940,48);
    f.light(q,2.12*s,1.874,.212,.062,3.171,.054,0xffeaaa,0xffc86d);
    const pot=f.put(0,'bench',s*5.873,.549,2.575,.709,1.094,.708,0x242325,48);
    f.trim(pot,s*5.873,1.166,2.575,.952,.249,.961,0x524234,4);
    for(let i=0;i<5;i++){
      const u=s*5.873+sin(i*2.4)*.45,e=2.575+.44*cos(i*2.4),[x,z]=f.pt(u,e);
      band(b,pot,x,1.721+.143*i,z,.765,1.69-.074*i,.779,i%2?0x4c783e:0x2d5343,52,0,0,s*.12*i,1,1,greens)
    }
    // The bronze ribs inside carry continuous warm backlighting.
    for(let j=0;j<4;j++){
       const x=12.87-j*4.13,z=(6.072+j*1.919)*s;
       const p=blockAt(b,0,'wall',x,3.945,z,.687,7.89,.653,0x978377,48);
       band(b,p,x,2.88,z,.829,5.76,.876,0x987852,4);
       band(b,p,x,4.11,z,.848,.138,.888,0xffe5ab,7);
       band(b,p,x,.256,z,.934,.532,.943,0x3f3732,4)
    }
 }
 const cap=f.put(0,'lintel',0,3.892,.431,13.3,.684,2.329,steel,5);
 for(let y of [3.614,4.175])f.light(cap,0,y,1.618,13.31,.071,.052,cream,warm);
 f.board(0,0,4.097,1.67,6.349,1.168,351,0x302929);
 const p=f.put(1,'wall',0,6.955,-.268,11.585,5.502,.173,0xfbe5c8,185,1.52,.738);
 for(let i=-4;i<=4;i++)f.trim(p,i*1.328,6.955,.028,.112,5.597,.331,0x534840);
 for(let i=0;i<4;i++)f.trim(p,0,4.43+i*1.706,-.126,11.568,.121,.407,0xe3c9a7);
 const bracket=blockAt(b,1,'trim',7.695,11.054,0,.204,3.944,.194,bronze,4);
 for(let j=0;j<3;j++){
    const h=6.671+j*.741,r=1.088+j*.567;
    for(let i=0;i<12;i++){
       const a=i*PI/6,cx=7.695+r*sin(a),cz=r*cos(a);
       band(b,bracket,cx,h,cz,2*r*.278,.215,.412,0xbc8d51,4,a);
       band(b,bracket,cx,h-.269,cz,.223,.48+.238*sin(i*1.272),.249,i%3?0xffcd85:0xffffde,7,a);
       if(i%3===0)longBeam(b,bracket,cx,h,cz,7.695,10.75,0,.072,bronze)
    }
 }
 for(let s of [-1,1]){
    const desk=blockAt(b,0,'bench',-.448,.59,s*4.281,1.627,1.19,5.784,0x6e5140,48);
    const inn=addOutdoorSeat(desk,HPI,s>0?'酒店 · 睡到清晨':'酒店 · 睡到日落');
    Object.assign(inn,{x:desk.x+.723,y:1.134,kind:'inn',openAir:false,reach:3.65,when:s>0?6.33:17.667});
    band(b,desk,-.448,1.239,s*4.281,1.906,.156,5.996,0xe4ceac,48);
    band(b,desk,.441,.342,s*4.281,.138,.081,5.572,0xffd386,7);
    for(let j=0;j<9;j++)band(b,desk,.384,.816,s*4.281+(j-4)*.661,.124,.653,.064,cream,4);
    band(b,desk,-.61,1.528,s*3.863,.111,.45,.753,0x171d22,4,.18*s,0,.18)
 }
 const wall=blockAt(b,0,'core',-3.876,2.756,0,.554,5.51,8.175,0xba946d,48);
 for(let i=-9;i<=9;i++)band(b,wall,-3.548,2.657,i*.436,.144,5.314,.091,0x745740,4);
 localSign(b,-3.23,2.915,0,5.68,1.816,352,HPI,0,steel)
}
function xidunKerb(){
 // three slim flagsticks on a stone plinth across from the entrance
 const [x,z]=gp(35,863,269);
 const u=piece(null,'bench',x,.22,z,1.967,.441,9.765,0x9b9e96,48);
 form(u,x,.438,z,1.773,.102,9.588,0x485253,48);
 for(let i=-1;i<=1;i++){
    const Z=z+3.33*i,m=i===0?12.25:11.48;
    const p=piece(null,'pole',x,m*.5,Z,.152,m,.151,0xe7e4e4,4);
    form(p,x,.79,Z,.298,.719,.298,0x737576,5);form(p,x,m+.081,Z,.268,.243,.275,0xefc050,4);
    for(let j=0;j<8;j++){
       const t=j*.859+i*.74,dx=.261*sin(t),rx=.093*cos(t);
       form(p,x+dx,m-1.11+.082*cos(t),Z-.19-.363*j,.054,1.562,.442,i===0?0xc52622:i<0?0x194b8a:0xeead3d,4,-.476*cos(t),rx,0);
       if(j<3&&i===0)form(p,x+dx+.041,m-.741-.051*j,Z-.191-.363*j,.054,j===0?.302:.135,.129,0xf6cf4c,7,-.476*cos(t),rx,0);
       if(i!==0)form(p,x+dx+.035,m-1.454+.088*cos(t),Z-.19-.363*j,.049,.181,.45,0xf0efed,4,-.476*cos(t),rx,0)
    }
 }
 for(let i=0;i<2;i++)for(let j=0;j<4;j++){
    const [a,c]=gp(35,859,286+(i?1:-1)*(6.72+j*2.734));
    const p=piece(null,'pole',a,.417,c,.171,.835,.181,0x32404d,5);
    form(p,a,.796,c,.186,.069,.193,0xffda94,7);
    form(p,a,.146,c,.231,.292,.225,0xaab2b5,4)
 }
}

function hotelCars(){
 for(const [u,v,a,c,style] of [[851.83,274.283,.072,0x449162,1],[849.435,312.981,3.089,0x263445,0]]){
    const [cx,cz]=gp(35,u,v);
    const [x,z]=openParking(cx,cz,a,style);
    if(Number.isFinite(x)&&hypot(x-cx,z-cz)<2.137)addCar(x,z,a,c,style,false,style===1)
 }
}

function xtLounge(b){
 const gold=0xb08758,warm=0xffd39a,ivory=0xd2c7b1;
 for(let sign of [-1,1]){
    const face=TianfuSky.ribbonSide(b,sign<0?[-6,-20.364]:[16.43,6.41],sign<0?[16.43,-6.41]:[-6,20.364]);
    const rear=TianfuSky.ribbonSide(b,[-5.82,sign*9+8.93],[-5.82,sign*9-8.93]);
    for(let f of [face,rear]){
       const N=f===face?6:4;
       for(let i=0;i<N;i++){
          const w=f.len/N,u=w*(i-(N-1)*.5),open=f===face&&i===1;
          const p=f.put(1,'wall',u,7.993,0,w+.011,5.301,.259,0xfff1d7,185,.57,.53);
          f.trim(p,u,5.821,.152,w,.695,.324,0x62503c);
          f.light(p,u,5.593,.295,w,.101,.177,0xfcebcc,0xffdd99);
          f.trim(p,u-w*.5+.056,7.571,0,.196,4.422,.384,gold);
          if(open){arcadeDoor(f,0,u,w,5.435,0,gold,0xffe576,0,true);continue}
          const a=f.put(0,'wall',u,2.701,0,w+.01,5.403,.288,ivory,48);
          f.trim(a,u,.297,0,w,.597,.387,0x534542);
          for(let j=0;j<5;j++)f.trim(a,u+w*(j*.2-.416),2.702,.08,.062,5.38,.295,gold);
          if(i%2===0){
             f.trim(a,u,2.232,.227,w*.298,2.693,.217,0x7d5d42);
             f.light(a,u,2.41,.331,w*.107,1.823,.15,0xffdb9d,0xffdb9a)
          }
       }
    }
    // Two walnut banquettes and a marble side table.
    for(let j=0;j<2;j++){
       const x=5.13+j*3.633,z=sign*(8.21-j*1.714);
       const o=blockAt(b,0,'bench',x,.302,z,2.686,.525,.824,0x5b4131,4,-.348*sign);
       addOutdoorSeat(o,-.348*sign+(sign>0?PI:0),'酒店沙发',.128);
       band(b,o,x,.586,z,2.682,.212,.872,0xc69b69,4,-.348*sign);
       band(b,o,x+.149,.814,z+sign*.352,2.657,.714,.244,0xb98955,4,-.348*sign);
       band(b,o,x-.363,.384,z-sign*1.117,1.126,.147,.683,0xe0cfaa,48,-.348*sign);
       band(b,o,x-.363,.16,z-sign*1.117,.824,.321,.43,0x694631,4,-.348*sign)
    }
    for(let s=0;s<3;s++){
       const x=6.2-s*4.111,z=sign*(6.794+s*2.258);
       const core=blockAt(b,0,'trim',x,3.171,z,.867,6.343,.867,0xb69c82,48,0,1,1,1,pillars);
       band(b,core,x,.236,z,1.284,.472,1.284,0x875d3e,4,0,0,0,1,1,pillars);
       band(b,core,x,5.426,z,1.174,.214,1.17,warm,7,0,0,0,1,1,pillars);
       band(b,core,x,6.481,z,4.487,.384,6.1,0xd7cbb8,48,-.427*sign);
       band(b,core,x,6.24,z,4.421,.057,5.74,0xd3bea0,48,-.427*sign);
       for(let i=-1;i<=1;i++){
          band(b,core,x+i*.833,6.154,z-.777*sign,.106,.137,3.796,0xffeacd,7,-.427*sign)
       }
    }
 }
 const top=blockAt(b,1,'wall',-5.82,7.914,0,.296,8.531,.757,0x967551,48);
 for(let s of [-1,1]){
   triPanel(b,top,[-5.8,9.831,s*19.6],[-5.8,12.613,0],[-5.8,9.56,0],0x7d6854,48);
   longBeam(b,top,-5.8,9.831,s*19.6,-5.8,12.613,0,.295,0xddcea6)
 }
}

