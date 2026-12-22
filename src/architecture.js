// Building kit. Each band owns independent wall panels, support counts, its slab and facade trim.
// Tilt, unsupported floors, vortex suction and blast collision use the same objects as the ordinary city blocks.

const localSigns=[
  ['华府大道','HUAFU AVE.','#1b765e','#ffffee'],
  ['天府大道南段','TIANFU AVE. SOUTH','#1b765e','#ffffee'],
  ['远大购物中心','YUANDA   /   A + B','#20558b','#fff'],
  ['南湾汽车港','PARK & SAIL','#215777','#ffca55'],
  ['西岭盘山路','MOUNTAIN LOOP','#174859','#eeffd2'],
  ['天府公交','天府五街   ⇌   环球中心','#0355a0','#eefefe'],
  ['幸福存盘','咖啡　·　宵夜','#c45638','#fef3d3'],
  ['桂龙大桥','GUILONG BRIDGE','#187165','#f7fffb'],
  ['五岔子桥','WUCHAZI BRIDGE','#117877','#fafaf2'],
  ['天府五街','TIANFU 5TH ST.','#23538a','#f5faff'],
  ['华府大道','地铁　1   号线','#02599b','#fffeee'],
  ['新会展中心','CONVENTION HALLS','#235079','#fbfbfb'],
  ['蜀都赢品广场','OPEN PLAZA','#6d4232','#ffdeaa'],
  ['成都金融城演艺中心','PERFORMANCE CENTER','#314e6a','#fffbe2'],
  ['棕榈泉国际中心','PALM SPRINGS','#344057','#f3cc8a'],
  ['四川广播电视台','SCTV','#28334e','#e5efff']
];
function* extraTextures(){
 const tiles=22,rows=23,n=lightScene?56:isTouch?92:184,h=lightScene?54:isTouch?89:178,C=document.createElement('canvas');C.width=n*tiles;C.height=h*rows;
 const g=C.getContext('2d');g.textAlign='center';g.textBaseline='middle';
 for(let i=0;i<tiles*rows;i++){
   g.save();g.translate(i%tiles*n,floor(i/tiles)*h);g.scale(n/512,h/512);g.beginPath();g.rect(0,0,512,512);g.clip();
   const label=i<16?(typeof southSigns!=='undefined'?southSigns[i]:null):i<36?localSigns[i-20]:i<52&&typeof skylineSigns!=="undefined"?skylineSigns[i-36]:null;
   if(i>=128&&i<169)cornerSkin(i+172,g);
   else if(i>=169){if(typeof localTexture==="function")localTexture(i+172,g)}
   else if(i>=16&&i<20&&typeof southSkins==='function')southSkins(128+i,g);
   else if(i>=52&&i<60&&typeof skylineSkin==="function")skylineSkin(i+128,g);
   else if(i>=72&&i<76&&typeof parkInsideSkin==='function')parkInsideSkin(128+i,g);
   else if(i>=112&&typeof roadRealSkin==='function')roadRealSkin(128+i,g);
   else if(i>=96&&i<112&&typeof parkRealSkin==='function')parkRealSkin(128+i,g);
   else if(i>=76&&i<96&&typeof cornerSkin==='function')cornerSkin(128+i,g);
   else if(i>=64&&i<72&&typeof northSkin==='function')northSkin(128+i,g);
   else if(i>=60&&i<64&&typeof parkSkin==='function')parkSkin(128+i,g);
   else if(label){
      let [a,b,bg,fg]=label;g.fillStyle=bg||'#133c4f';g.fillRect(0,0,512,512);g.fillStyle=fg||'#faf9ea';
      for(let y of [12,494])g.fillRect(12,y,488,6);
      const line=(t,y,w,h,heavy)=>{
        if(!t)return;
        g.save();g.translate(256,y);g.font=(heavy?'900':'600')+' 96px "Microsoft YaHei UI","Microsoft YaHei",Arial,sans-serif';
        g.scale(w/max(1,g.measureText(t).width),h/96);g.fillText(t,0,0);g.restore()
      };
      line(a,b?199:269,min(460,101*a.length+79),b?186:244,true);
      if(b)line(b,391,min(424,25*b.length+69),b.length>12?73:99,false)
   }else {g.fillStyle='#d2d4d7';g.fillRect(0,0,512,512)}
   g.restore();if((i&7)===7){
     if((i&31)===31&&typeof StreetStart!=='undefined')StreetStart.checkpoint?.(0,(window.parkLanguage?.en?'Details ':'街景细节 ')+(i+1)+' / '+tiles*rows);
     yield
   }
 }
 const t=new T.CanvasTexture(C);t.colorSpace=T.NoColorSpace;t.anisotropy=min(8,renderer.capabilities.getMaxAnisotropy());uniforms.extraMap.value=t;
}

const sights=[],parcels=[],placards=[],lamps=[],sprays=[],outlineBlocks=[],greenings=[];
const CREAM=0xe5e6df,STEEL=0x6a8390,NIGHT=0x263d4c;
function site(name,x,z,w,d,h,n=1,rot=0,kind='house'){
 const b={x,z,w,d,H:h,name,levels:n,active:n,style:3,all:[],counts:Array(n).fill(0),left:[],hit:[],fall:null,kind,rot,co:cos(rot),si:sin(rot),step:h/n};
 houses.push(b);parcels.push(b);return b
}
function worldPair(b,x,z){return [b.x+x*b.co+z*b.si,b.z+z*b.co-x*b.si]}
function blockAt(b,l,t,x,y,z,w,h,d,c,tex=0,rot=0,u=1,v=1,ao=1,B=stat){
 const [xx,zz]=worldPair(b,x,z);
 const p=piece(b,t,xx,y,zz,w,h,d,c,tex,l,b.rot+rot,u,v,ao,B);
 if(l<b.levels&&hitTypes[t]){b.counts[l]+=hitTypes[t];b.left[l]=b.counts[l]}
 if(tex>=64&&tex<80)p.color=tex===71?0xb87e68:tex===68||tex===70?0x93afb9:0x7999a7;
 return p
}
function band(b,o,x,y,z,w,h,d,c,t=0,rot=0,rx=0,rz=0,u=1,v=1,B=stat){
 const [xx,zz]=worldPair(b,x,z);form(o,xx,y,zz,w,h,d,c,t,b.rot+rot,rx,rz,u,v,1,B)
}
function boardAt(b,l,x,y,z,width,h,id,rot=0,boxColor=0x243945){
 // Light boxes have a deep printed cassette and a separate metal housing.
 const shop=id>=590&&id<=610;
 const t=blockAt(b,clamp(l,0,b.levels-1),'trim',x,y,z,width+.23,h+.21,shop?.118:.28,boxColor,4,rot);
 if(shop){
   band(b,t,x+sin(rot)*.209,y,z+cos(rot)*.209,width,h,.30,0xffffff,id,rot);
   band(b,t,x+sin(rot)*.206,y+h*.54,z+cos(rot)*.206,width+.28,.068,.30,0xffdb95,7,rot);
   t.fracture='metal';placards.push([t,id]);return t
 }
 band(b,t,x+sin(rot)*.198,y,z+cos(rot)*.198,width,h,.126,0xffffff,id,rot);
 band(b,t,x+sin(rot)*.218,y+h*.54,z+cos(rot)*.218,width+.28,.048,.13,0xffdb95,7,rot);
 placards.push([t,id]);return t
}
function sideBoard(b,side,y,w,h,id,ext=.33){
 const rot=side*HPI,x=sin(rot)*(b.w*.5+ext),z=cos(rot)*(b.d*.5+ext);
 return boardAt(b,floor(y/b.step),x,y,z,w,h,id,rot)
}
function horizontalSlab(b,l,y,w,d,c,tex=48,cell=8.4,h=.28,dx=0,dz=0){
 let iN=ceil(w/cell),jN=ceil(d/cell),t;
 for(let i=0;i<iN;i++)for(let j=0;j<jN;j++){
   t=blockAt(b,l,'floor',dx+w*((i+.5)/iN-.5),y,dz+d*((j+.5)/jN-.5),w/iN+.01,h,d/jN+.01,c,tex,0,1,1)
 }
 return t
}
function roofKit(b,y,s=1){
 const r=b.rot;
 for(let t=0;t<min(4,ceil(b.d/8));t++){
   let dx=b.w*.16,dz=b.d*.35*(t%2===0?1:-1),l=b.levels-1;
   if(t>1)dx*=-1;
   let o=blockAt(b,l,'trim',dx,y+.69*s,dz,2.73*s,1.37*s,1.6*s,0xbfc3c1,49);
   band(b,o,dx,y+1.4*s,dz,2.75*s,.12*s,1.65*s,0x647681,58)
 }
 if(b.H>24&&rnd()<.78){
   let dx=b.w*.17,dz=-b.d*.11;
   const o=blockAt(b,b.levels-1,'trim',dx,y+2.12,dz,.136,4.24,.136,0x405259,5);
   band(b,o,dx,y+4.24,dz,.198,.237,.198,0xff6038,7);
   for(let i=0;i<3;i++)band(b,o,dx+.35,y+1.74+i*.73,dz,.71,.083,.11,0xb2b9c6)
 }
}
function towerAt(x,z,w,d,h,tex,name,opt={}){
 const {rot=0,sign=-1,side=0,detail=1,frame=CREAM,cap=frame,gap=.48,kind='house',tint=0xffffff,roof=true}=opt;
 const n=max(1,round(h/(opt.step||(detail>1?3.52:detail?5.17:6.8))));
 const b=site(name,x,z,w,d,h,n,rot,kind);b.tex=tex;b.frame=frame;b.tint=tint;
 const dy=h/n;
 for(let l=0;l<n;l++){
   const y=dy*l;
   const mid=y+dy*.5,ground=l===0,last=l===n-1;
   const rim=ground||last||detail>1||tex===70||tex===68||l%3===0;
   const ext=last?.58:rim?gap:.15;
   const slabH=last?.42:rim?.28:.25;
   if(ground&&detail>1)horizontalSlab(b,0,.08,w,d,0xd3ccc0,48,6,.16);
   horizontalSlab(b,last?n:l+1,y+dy-.03-(rim?0:.04),w+ext,d+ext,last?cap:rim?frame:STEEL,48,detail>1?5.9:detail?9.9:14,slabH);
   if(w>6&&d>6)for(const s of [-1,1]){
     blockAt(b,l,'core',s*w*.186,mid,-s*d*.16,detail===2?.56:.92,dy,.86,frame,48);
   }
   for(let j=0;j<4;j++){
     const a=j*HPI,dx=round(sin(a)),dz=round(cos(a)),W=j%2?d:w,R=(j%2?w:d)*.5-.19;
     const cnt=ceil(W/(detail>1?3.38:detail?5.51:8.1)),size=W/cnt;
     for(let i=0;i<cnt;i++){
       const u=(i+.5-cnt/2)*size,X=u*dz+R*dx,Z=-u*dx+R*dz;
       if(ground&&W>6.5&&i===floor(cnt/2)&&(detail>0||side===j)){
         const bar=blockAt(b,l,'lintel',X,dy*.5+1.28,Z,size+.01,max(.23,dy-2.56),.38,frame,48,a);
         band(b,bar,X+dx*.72,2.81,Z+dz*.72,size+.21,.217,2.19,NIGHT,4,a);
         band(b,bar,X+dx*1.74,2.76,Z+dz*1.74,size+.28,.112,.12,0xffd585,7,a);
         for(let k of [-1,1]){
           const tx=X+k*(size*.5-.14)*dz,tz=Z-k*(size*.5-.14)*dx;
           band(b,bar,tx,1.33,tz,.25,2.67,.62,STEEL,5,a);
           band(b,bar,tx,1.35,tz,.083,2.33,.75,0xf3d790,7,a)
         }
         continue
       }
       let texture=ground&&detail>1&&tex!==71?20+i%4:ground&&tex===71?22:tex;
       let o=blockAt(b,l,'wall',X,mid,Z,size+.03,dy-.05,.36,tint,texture,a,max(1,round(size/6.21)),1,ground?.91:1);
       if(ground||detail>1||i===0&&detail){
         band(b,o,X-dz*(size*.5-.081)+dx*.12,mid,Z+dx*(size*.5-.081)+dz*.12,ground?.32:.13,dy+.02,ground?.64:.43,frame,ground?48:4,a);
       }
       if(ground&&detail>1){
          band(b,o,X+dx*.28,.37,Z+dz*.28,size+.016,.72,.46,0x36434c,4,a);
          if(i%3!==2){
            const st=pick([103,104,112,126,127]);
            band(b,o,X+dx*.291,2.885,Z+dz*.291,size*.88,.76,.19,0xffffff,st,a)
          }
       }
       if(last&&detail>1)band(b,o,X+dx*.16,h+.39,Z+dz*.16,size+.09,.52,.39,frame,48,a)
     }
   }
   if(detail>1&&!ground&&l%2===1)for(let i=0;i<2;i++){
     let x=(i?1:-1)*w*.18,z=.12*d;
     const o=blockAt(b,l,'wallInner',x,y+.535,z,2.42,.89,1.05,0x996543,51);
     band(b,o,x,y+1.33,z-.38,1.42,.84,.12,0x30465b,5);band(b,o,x,y+1.33,z-.306,1.26,.68,.051,0x62bedd,7);
     band(b,o,x,y+.52,z+1.21,.99,.92,.58,0x384c54);
     band(b,o,x,y+dy-.26,z,.58,.102,1.74,0xffe7b7,7)
   }
 }
 if(roof)roofKit(b,h+.21,h<16?.73:1);
 if(sign>0){
    const sw=opt.labelWidth||min((side%2?d:w)*.85,11.67);
    sideBoard(b,side,h-1.49,sw,min(2.13,max(1.16,sw*.23)),sign);
    if(detail>1)sideBoard(b,(side+1)%4,h-1.37,min((side%2?w:d)*.86,7.9),1.91,sign)
 }
 return b
}
function tower(u,v,w,d,h,tex,name,opt={}){
 return towerAt(MX(u),MZ(v),w*.8,d*.8,h,tex,name,opt)
}
function lowWall(b,l,x,y,z,w,h,d,col,id=48,rot=0){return blockAt(b,l,'wall',x,y,z,w,h,d,col,id,rot)}
function basePier(b,x,z,r=1){
 const p=blockAt(b,0,'core',x,1.83,z,.56*r,3.66,.56*r,0x8798a3,48);
 band(b,p,x,.44,z,.87*r,.81,.87*r,0x677886);return p
}
function spire(u,v,w,d,h,tex,name,opt={}){
 const b=tower(u,v,w,d,h,tex,name,opt);
 for(let j of [-1,1]){
   let x=j*b.w*.397;
   let o=blockAt(b,b.levels-1,'trim',x,h+.83,0,.14,1.86,b.d*.92,b.frame||CREAM,48);
   band(b,o,x,h+1.81,0,.217,.095,b.d*.95,0xb3d1da,7)
 }
 return b
}
function longBeam(b,o,x1,y1,z1,x2,y2,z2,w,c,id=4){
 const x=x2-x1,y=y2-y1,z=z2-z1,L=hypot(x,y,z);
 band(b,o,(x1+x2)/2,(y1+y2)/2,(z1+z2)/2,w,w,L,c,id,atan2(x,z),-Math.asin(clamp(y/(L||1),-1,1)))
}
function parcelHits(u,v,w,d){
 const x=MX(u),z=MZ(v),w2=w*.4+.84,d2=d*.4+.84;
 for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)if(ranStep(x+i*w2,z+j*d2))return true;
 return parcels.some(b=>abs(b.x-x)<b.w*.5+w2&&abs(b.z-z)<b.d*.5+d2)
}
