// Folded curtain walls and roofs. One closed prism per breakable triangle.
// Each face uses its own normal and UVs. End faces share the section treatment
// of ordinary box walls. No secondary instances or unowned back faces.
function faceBatch(half=-1){
 const a=new T.BufferGeometry(),p=[],n=[],uv=[],index=[];
 const corners=[[0,0],[1,0],[.5,1]];
 function vertex(i,z,x,y,w){
    const [u,v]=corners[i];p.push(u,v,z);n.push(x,y,w);
    if(half<0)uv.push(u,v);else uv.push(half?+(i===0):+(i!==0),half?+(i!==2):+(i===2))
 }
 for(let i=0;i<3;i++)vertex(i,.5,0,0,1);
 for(let i=0;i<3;i++)vertex(i,-.5,0,0,-1);
 index.push(0,1,2,5,4,3);
 for(let i=0;i<3;i++){
   const j=(i+1)%3,k=p.length/3;
   const x=corners[j][1]-corners[i][1],y=corners[i][0]-corners[j][0];
   vertex(i,-.5,x,y,0);vertex(j,-.5,x,y,0);
   vertex(j,.5,x,y,0);vertex(i,.5,x,y,0);
   index.push(k,k+1,k+2,k,k+2,k+3)
 }
 a.setAttribute('position',new T.BufferAttribute(new Float32Array(p),3));
 a.setAttribute('normal',new T.BufferAttribute(new Float32Array(n),3));
 a.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2));a.setIndex(index);
 // Keep uniforms registered later in the build live on both materials.
 // A per-draw flag shares the large solid program, including its shadows.
 const mat=solidMat.clone();mat.uniforms=Object.create(uniforms);
 mat.uniforms.panelPrism={value:true};
 const batch=new Batch(a,half<0?26400:3100,false,true,true,mat);
 batch.prism=batch.g.prism=true;return batch
}
const facets=faceBatch();
function triPanel(b,o,A,B,C,col,tex=74,u=1,v=1){
 const pt=p=>{let [x,z]=worldPair(b,p[0],p[2]);return V(x,p[1],z)};
 let a=pt(A),d=pt(B).sub(a),e=pt(C).sub(a).addScaledVector(d,-.5),n=V().crossVectors(d,e);
 const area=n.length();
 if(area<.000001)return;
 const wall=o?.type==='wall',slab=o?.type==='floor';
 // Thin signage remains a raised plate. Structural bays have a solid core.
 const thick=wall?.36:slab?.3:tex===7?.018:clamp(sqrt(area)*.043,.036,.216);
 n.multiplyScalar(thick/area);
 const mat=M().makeBasis(d,e,n).setPosition(a),k=facets.add(mat,col,tex,u,v,17);
 if(o&&k>=0)o.draw.push({B:facets,k,m:mat,c:col,t:tex});
}
function prism(u,v,h,profile,name,id,sign,rot=0,frame=CREAM,slope=0){
 const X=MX(u),Z=MZ(v),n=ceil(h/5.25),dy=h/n;
 const w=2*max(...profile.map(r=>abs(r[0]))),d=2*max(...profile.map(r=>abs(r[1])));
 const b=site(name,X,Z,w,d,h,n,rot,'profile');b.tex=id;b.poly=profile;
 let size=profile.length;
 for(let l=0;l<n;l++){
   const y=l*dy,top=l===n-1;
   for(let k=0;k<size;k++){
     const A=profile[k],B=profile[(k+1)%size],dx=B[0]-A[0],dz=B[1]-A[1],len=hypot(dx,dz),rot=-atan2(dz,dx),num=max(1,round(len/4.55));
     for(let j=0;j<num;j++){
       let t=(j+.5)/num,x=A[0]+t*dx,z=A[1]+t*dz;
       let q=blockAt(b,l,'wall',x,y+dy*.5,z,len/num+.047,dy,.286,l===0?0xf2e4ce:0xffffff,id,rot);
       band(b,q,x,y+dy-.016,z,len/num+.053,top?.28:.131,top?.69:.4,top?frame:0x7795a3,4,rot);
       if(l===0||l===floor(n*.49)||l===n-2)band(b,q,x,y+dy-.33,z,len/num+.052,l===0?1.12:.66,.486,l===0?frame:0x263f56,58,rot);
       if(j===0)band(b,q,A[0],y+dy*.5,A[1],.19,dy+.16,.19,frame,4,rot);
       if(l===0)band(b,q,x,.42,z,len/num+.04,.81,.69,STEEL,48,rot)
     }
     const mid=blockAt(b,l,'floor',(A[0]+B[0])*.26,y+dy,(A[1]+B[1])*.26,max(1,len*.36),.22,2.35,frame,48,rot);
     triPanel(b,mid,[B[0],y+dy+.136,B[1]],[A[0],y+dy+.136,A[1]],[0,y+dy+.136,0],top?0xb8c3c7:0x909da5,48);
     if(top&&slope){
       const h1=h+.34+max(0,(A[0]+w*.5)/w)*slope,h2=h+.34+max(0,(B[0]+w*.5)/w)*slope;
       triPanel(b,mid,[A[0],h,A[1]],[B[0],h,B[1]],[B[0],h2,B[1]],0xe7eef6,72);
       triPanel(b,mid,[B[0],h2,B[1]],[A[0],h1,A[1]],[A[0],h,A[1]],0xe7eef6,72);
       longBeam(b,mid,A[0],h1,A[1],B[0],h2,B[1],.29,CREAM);
       triPanel(b,mid,[B[0],h2,B[1]],[A[0],h1,A[1]],[0,h+.34+slope*.5,0],0x93a8b2,48)
     }
   }
   blockAt(b,l,'core',0,y+dy*.5,0,2.12,dy,2.12,0xccd2cf,48)
 }
 if(sign>0){
   let [a,c]=profile,r=-atan2(c[1]-a[1],c[0]-a[0]);
   boardAt(b,n-1,(a[0]+c[0])*.5+sin(r)*.29,h-1.58,(a[1]+c[1])*.5+cos(r)*.29,min(9,hypot(c[0]-a[0],c[1]-a[1])*.87),2.13,sign,r)
 }
 return b
}
function diamondTower(u,v,levels,r,h,name,sign){
 const X=MX(u),Z=MZ(v),n=levels*2,b=site(name,X,Z,r*2,r*2,h,n,-.32,'diamond'),dy=h/n;
 const edge=(k,l)=>{
   let a=k*TAU/6+l%2*PI/6,R=r*(l%2===0?.895:1);
   return [sin(a)*R,dy*l,cos(a)*R]
 };
 b.tex=74;
 for(let l=0;l<n;l++){
   let base=dy*l;
   for(let k=0;k<6;k++){
     const shift=l%2===0?0:1,A=edge(k,l),B=edge(k+1,l),C=edge(k+shift,l+1),D=edge(k+shift-1,l+1);
     const cx=(A[0]+C[0])*.5,cz=(A[2]+C[2])*.5,rot=atan2(cx,cz);
     const o=anchor(b,'wall',X+cx*b.co+cz*b.si,base+dy*.5,Z+cz*b.co-cx*b.si,max(.88,abs(cos(rot+b.rot))*r*.93),dy,max(.88,abs(sin(rot+b.rot))*r*.93),0x466985,l);
     b.left[l]=++b.counts[l];
     triPanel(b,o,A,B,C,k%2?0xdfeefa:0xffffff,74);triPanel(b,o,C,D,A,k%2?0xf6f8f9:0xc1daee,74,1,-1);
     longBeam(b,o,...A,...C,.096,0xc5dfea);longBeam(b,o,...A,...D,.096,0xc5dfea);
     if(l===n-1){
       triPanel(b,o,C,D,[0,h,0],0x6e8795,48);longBeam(b,o,...C,...D,.28,0xc5dfea)
     }
   }
   blockAt(b,l,'core',0,base+dy*.5,0,1.94,dy,1.94,0xd0d1ce,48);
   blockAt(b,l,'floor',0,base+.1,0,r*1.25,.21,r*1.25,0x8b9ca3,48)
 }
 if(sign)sideBoard(b,1,h-2,r*1.14,1.97,90);
 return b
}
function hiltonRow(){
 let shape=[[-6.8,3.9],[6.4,3.9],[6.8,3.42],[-1.6,-7.5],[-6.92,2.5]];
 const g=prism(382,539,43.9,shape,'希尔顿酒店 · C 座',73,85,-.13,0xc7d5da,3.8);
 const h=prism(382,518,43.3,shape,'希顿国际广场 · B 座',73,86,1.46,0xc1d0d5,3.8);
 const j=prism(365,533,42.9,shape,'希顿国际广场 · A 座',73,86,-1.47,0xd0d7d8,3.49);
 tower(376,528,28,9,4.65,66,'希顿商业街',{sign:86,side:1,roof:false,frame:0xb3a48a});
 for(let o of [g,h,j]){
   const v=o.all[o.all.length-1];
   for(let s of [-1,1])longBeam(o,v,-6.78,0,3.96,-6.78,o.H,3.96,.11,0xb8cbcb)
 }
}
function europeIcon(){
 const b=site('中国-欧洲中心',MX(437.45),MZ(781.31),31.25,11.2,53.8,15,-HPI+.037,'arch'),n=b.levels,H=b.H;
 const edge=y=>5.26+12.39*pow(clamp(1-y/43),2.13);
 const inner=y=>max(0,9*pow(clamp(1-y/33.2),1.36));
 for(let l=0;l<n;l++){
   const y=l*b.step,f=y+b.step,h=b.step,y1=y+.5*h;
   const L=edge(y1),r=inner(y1),w=L-r;
   for(let s of [-1,1]){
    const x=s*(r+w*.5),slope=s*(edge(y)-edge(f));
    let o=blockAt(b,l,'wall',x,y1,0,w+.038,h+.012,10.51,0xe1ecf2,72,0,max(1,round(w/5)),1);
    if(l<10){
      for(let j of [-1,1]){
        const u=j===1?edge(y):inner(y),v=j===1?edge(f):inner(f);
        const angle=Math.atan2(s*(u-v),h);
        const xx=(u+v)*s/2;
        band(b,o,xx,y1,0,.72,hypot(h,u-v)+.05,10.86,j===1?0xecf0e7:0x294a62,j===1?5:6,0,0,angle);
        for(let z of [-5.57,5.57]){
          longBeam(b,o,s*u,y,z,s*v,f,z,.285,0xe1e5df);
          if(j===1)longBeam(b,o,s*u,y+.02,z,-(-s*inner(y)),y+.02,z,.11,0xa2b6c5);
        }
      }
      for(let k=0;k<3;k++)band(b,o,s*(edge(y)-(edge(y)-edge(f))*k/3+.14),y+.26+h*k/3,0,.46,.168,10.94,0xc6d5db,4);
    }else{
     for(let j of [-1,1])band(b,o,x,y+.037,5.38*j,w,.094,.186,0x526e81,4)
    }
    blockAt(b,l,'core',s*(r+w*.65),y1,0,.71,h,4.1,0xbac8c7,48);
    if(l>8)for(let t=0;t<4;t++){
      for(let z of [-5.39,5.39])band(b,o,s*(.41+t*1.46),y1,z,.176,h+.13,.19,0xf0f0e6)
    }
   }
 }
 for(let z of [-1,1]){
   boardAt(b,10,0,37.26,z*5.71,9.23,1.64,84,z>0?0:PI);
   for(let i=0;i<7;i++)blockAt(b,n-1,'trim',-4.71+1.55*i,H+.61,z*5.12,.28,1.44,.27,CREAM,4)
 }
 const low=site('云端 · 天府音乐厅',MX(450.63),MZ(776.43),11,12,4.5,1,0,'hall');
 const o=blockAt(low,0,'wall',0,1.95,0,10.9,3.9,9.4,CREAM,72,0,2,1,1,pillars);
 band(low,o,0,4,0,11.32,.36,9.86,CREAM,48,0,0,0,1,1,pillars);
 for(let j=-3;j<=3;j++)band(low,o,j*1.04,4.37+.7*cos(j*.52),0,.91,.77,7.41,0x90aabc,75)
}
function techCourt(){
 // The low-rise white ribbons follow five opposing U-shaped courts at the river bank.
 for(let n=0;n<5;n++){
   const v=679+n*15.82,U=n%2===0?432.4:458.6,sg=n%2===0?1:-1;
   tower(U,v,5.6,14.11,10.17,70,'软件园 C 区 · 连廊',{frame:0xf0e6d4,gap:.5,roof:false,step:2.55});
   for(let t of [-1,1]){
     let w=n===0&&t===-1?40:n===4&&t===1?33:14;
     const p=tower(U+sg*(w*.5+1.64),v+t*5.77,w,4.97,10.17,70,'软件园 C 区',{roof:false,gap:.56,frame:0xede4d6,step:2.55});
     if(t>0&&n===4)sideBoard(p,0,p.H-1,8.7,1.51,98)
   }
   if(n!==4)tower(445.5,v+7.86,6.3,3,7.63,70,'空中连廊',{roof:false,step:2.55});
 }
 for(let n=0;n<3;n++){
   const p=tower(472,685+n*22.58,10.5,10.5,23+2*n,71,'软件园 C 区 · 研发楼',{rot:PI/4,frame:0xe0bda8,sign:n===1?98:-1});
   blockAt(p,p.levels-1,'trim',0,p.H+.46,0,5.8,.93,5.8,0x747777,58)
 }
 tower(448,663,27,8.4,5.76,75,'成都当代美术馆',{side:3,sign:97,roof:false,frame:CREAM});
}
function tencent(){
 const n='腾讯成都大厦',op={frame:0xf5f7f4,gap:.742,roof:false,step:3.07};
 const face=tower(299,546,32,7.44,10.36,68,n+' · B座',{...op,sign:87,side:0});
 for(let t of [-1,1])tower(299+t*12.46,535,7.2,17,10.38,68,n+' · 围院',{...op});
 const a=tower(301,524,28,9.15,21.31,68,n+' · A座',{...op,sign:87});
 tower(311,534,9.51,14,16.33,68,n+' · 研发区',{...op,sign:87,side:1});
 for(let o of [face,a]){
    const f=blockAt(o,o.levels-1,'trim',0,o.H+.23,0,o.w-.86,.38,o.d-.86,0x88aa54,52);
    for(let k=-2;k<=2;k++)band(o,f,1.85*k,o.H+.45,0,1.7,.09,1.64,0xe7debc,48)
 }
}
function financialRow(){
 // Century City west frontage, open shopping courts and metro entrance.
 const q=tower(344,389,15.4,16.6,38.2,65,'皇庭国际中心',{sign:88,side:1,frame:0xc7b69c,kind:'royal'});
 tower(343,410,17.2,14.8,30.5,66,'皇庭国际中心 · 南楼',{sign:88,side:1,frame:0xb99f86});
 tower(355,411,5.6,15.4,11,67,'皇庭商业街',{frame:0xc6b49e,roof:false});
 tower(341,426,20,10,26.96,66,'环球时代中心',{side:0,frame:0x859bab});
 tower(363,425,14,12.1,29.26,65,'环球时代中心',{side:0,frame:0x829299});
 const a=spire(379,390,15.3,15.8,34.74,79,'成都地铁大厦 A 座',{sign:89,side:1,frame:0x9cbbcd,kind:'metro'});
 const b=spire(379,410,15.4,13.3,27.8,79,'成都地铁大厦 B 座',{sign:89,side:0,frame:0xb0c9d3});
 for(let m of [a,b])for(let s of [-1,1]){
   for(let l=0;l<m.levels;l++){
    let o=m.all.find(o=>o.type==='wall'&&o.l===l);if(o)band(m,o,m.w*.5+.22,m.step*(l+.5),s*(m.d*.5-.88),.51,m.step+.04,.85,0xc4d4d8,4);
   }
 }
 // Sunken-court illusion, terraces and open steps are destructible.
 for(let [u,v,w,d] of [[364,389,14,21],[357,370,37,13]]){
  let x=MX(u),z=MZ(v);
  for(let j=0;j<3;j++){
    for(let s of [-1,1]){
      const C=piece(null,'bench',x+s*(w*.4-j*.56),.17+(2-j)*.22,z,.72,.32+(2-j)*.43,d*.8-j*1.1,0xd0c8b2,48,0,0,1,3);
      if(j===0)for(let i=-1;i<=1;i++)form(C,C.x,1.07,z+i*2.55,.91,.83,1.93,0x66963e,52)
    }
  }
  const pad=piece(null,'platform',x,.04,z,w*.74,.081,d*.76,0x9d9692,2,0,0,4,5);
  form(pad,x,.084,z,w*.62,.04,d*.59,0xe7d5ba,48,0,0,0,5,6)
 }
 tower(353,380,18,5,4.36,67,'上闲里广场',{frame:0xceb391,roof:false,sign:114});
 tower(290,381,18,26,25.8,64,'天府国际金融中心',{sign:-1,side:1,frame:0xc5bbad});
 tower(270,397,16,18,22.5,67,'大源商务区',{frame:0xd5c0ab});
 tower(252,371,19,12,15.13,69,'大源商务区',{frame:0xf0e4d1});
 tower(379,449,18,22,32.2,65,'世纪城站商务区',{frame:0xbcc9c8});
 tower(348,450,19,21,38.9,66,'天祥广场',{frame:0x87a3b0});
 diamondTower(432,439,4,7.62,40.6,'成达综合楼',true);
 diamondTower(450,440,4,6.18,35.8,'成达综合楼 · 南翼',false);
 tower(441,449,33.7,8.11,5.22,75,'成达大厦 · 裙楼',{sign:90,side:3,roof:false,frame:0x9fb6bf});
 tower(442,403,18,17,22.86,67,'锦江花园',{frame:0xccae8d});
 hiltonRow();tencent()
}
