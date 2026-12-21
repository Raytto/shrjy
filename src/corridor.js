// A shared atlas of architectural signs. The same coordinates drive building, paving, map and signage.
const civicSigns={
 341:['皇 庭 国 际 中 心','H U A N G T I N G','#d7c2a2','#60432e'],
 342:['钟楼观景台','SKY LOUNGE   /  41F','#15282c','#fee6a6'],
 343:['吉瑞三路','JIRUI 3RD ROAD','#197154','#ffffff'],
 344:['环球时代中心','GLOBAL TIMES CENTER','#574a40','#edce95'],
 345:['地 铁 大 厦','CHENGDU METRO','#264455','#ffffff'],
 346:['世纪城','Century City   1  /  18','#126fae','#ffffff'],
 347:['皇庭里','花园广场   /   CENTRAL WALK','#542b27','#ffdbb0'],
 348:['蜀都中心','SHUDU CENTRE','#3a434a','#ffedcc'],
 349:['东方希望天祥广场','TIANXIANG PLAZA','#193550','#f9f8e8'],
 350:['中 国 · 欧 洲 中 心','CHINA–EUROPE CENTER','#243c50','#fbfaea'],
 351:['成都希尔顿酒店','H I L T O N   /   C H E N G D U','#263b55','#f2f8fa'],
 352:['Hilton','','#234360','#ffffff'],
 353:['希顿国际广场','X I D U N   P L A Z A','#292929','#f3e8cd'],
 354:['天府软件园','TIANFU SOFTWARE PARK','#364955','#f2f7e8'],
 355:['锦江绿道','JINJIANG GREENWAY','#237258','#effdd8'],
 356:['成都世纪城国际会议中心','CENTURY CITY   •   CONVENTION CENTER','#293542','#f7eed7'],
 357:['天府大道','TIANFU AVENUE','#15604e','#f8fbf2'],
 358:['天府五街','TIANFU 5TH STREET','#18644d','#fffaef'],
 359:['锦城广场','JINCHENG PLAZA','#4c5046','#fffdf1'],
 360:['TENCENT  腾讯','成 都','#10529a','#ffffff'],
 361:['高新创合中心','G A O X I N    /    CO-INNOVATION','#1e3540','#f5f0e3']
};
function localTexture(id,g){
 if(id===665||id===666){campusStone(id,g);return}
 if(id===669||id===670){parkWindows(id,g);return}
 if(id>=653&&id<=655){D4Access.garageSkin(id,g);return}
 if(id>=613&&id<=628&&RetailWest.skin(id,g))return;
 if(id>=629&&id<=642&&RetailAvenue.skin(id,g))return;
 if(id>=608&&id<=610){TeaHouse.skin(id,g);return}
 if(id>=590&&id<=607&&Storefronts.skin(id,g))return;
 if(id===584){D4Access.skin(g);return}
 if(id>=585&&id<=589){d4OfficeSkin(id,g);return}
 if(id>=572&&id<=583&&typeof D4Club!=='undefined'&&D4Club.skin(id,g))return;
 if(id>=557&&id<=571&&Suites.skin(id,g))return;
  if(id>=543&&id<=551&&D4Identity.skin(id,g))return;
  if(id>=552&&id<=556&&typeof d4OfficeSkin==="function"){d4OfficeSkin(id,g);return}
  if(typeof CoastLife!=='undefined'&&CoastLife.skin(id,g))return;
  if(typeof westGateSkin==='function'&&westGateSkin(id,g))return;
  if(typeof zhuSouthSkin==='function'&&zhuSouthSkin(id,g))return;
  if(typeof townSkin==='function'&&townSkin(id,g))return;
  if(typeof LaneArt!=='undefined'&&LaneArt.skin&&LaneArt.skin(id,g))return;
  if(typeof northBlockSkin==='function'&&northBlockSkin(id,g))return;
  if(typeof yuandaSkin==='function'&&yuandaSkin(id,g))return;
  if(typeof parkRingSkin==='function'&&parkRingSkin(id,g))return;
  if((id===412||id===413)&&typeof gardenFlatSkin==='function'){gardenFlatSkin(g,id);return}
  if(id===407&&typeof annexeSkin==='function'){annexeSkin(g);return}
  if(typeof northGateSkin==='function'&&northGateSkin(id,g))return;
  if(id>=399&&id<=401&&typeof crystalSkin==='function'){crystalSkin(g,id);return}
  if(id===381&&typeof steppedSkin==='function'){steppedSkin(g);return}
  if(typeof expoRealSkin==='function'&&expoRealSkin(id,g))return;
  if(id>=362&&id<=364&&typeof europeSkin==='function'){europeSkin(g,id);return}
  if(typeof regionalSkin==='function'&&regionalSkin(id,g))return;
  const d=civicSigns[id];if(!d)return;
  const [name,sub,bg='#273947',fg='#fff9da']=d;g.fillStyle=bg;g.fillRect(0,0,512,512);
  let road=bg.startsWith('#1')&&bg.endsWith('4d')||[343,357].includes(id);
  if(road){g.strokeStyle=fg;g.lineWidth=13;g.strokeRect(10,10,492,492)}
  const line=(t,y,W,H,weight)=>{
    if(!t)return;
    g.save();g.font=weight+' 90px "Microsoft YaHei UI","Microsoft YaHei",Arial,sans-serif';
    g.translate(256,y);g.textAlign='center';g.textBaseline='middle';g.scale(W/max(1,g.measureText(t).width),H/90);g.fillStyle=fg;
    g.fillText(t,0,0);g.restore()
  };
  line(name,sub?196:261,road?392:458,sub?192:304,road?700:800);line(sub,384,sub?.length>13?412:348,69,600)
}
const clockSite=gp(42,690,734);
const metricColor={light:0xf2d49d,stone:0xd3b386,white:0xf3f0e7,coal:0x253640,silver:0xc2cfd5,deep:0x173545};
function localSign(b,x,y,z,w,h,id,rot=0,l=null,ink=0x193947){return boardAt(b,l??floor(y/b.step),x,y,z,w,h,id,rot,ink)}
function modelAt(key,x,z,w,d,h,n,kind,rot=0){return site(key,x,z,w,d,h,n,rot,kind)}
function areaBench(b,x,z,a=0,title){return TianfuSky.seat(b,x,z,a,title)}
function streetSide(b,k,w=b.w,d=b.d){return TianfuSky.sideAt(b,k,w,d)}
function tintRibbon(b,o,x,y,z,w,h,d,a,col1,col2){TianfuSky.neon(b,o,x,y,z,w,h,d,a,col1,col2)}

// Measured footprints use the same local metric grid as the roads. Paving lives in
// moving road tiles so a single tile can show sub-metre detail without a city-size texture.
const skinRepeat={665:[4,2],669:[4,3],670:[8,4],381:[10,5],362:[6,4],363:[9,4],364:[8,2],
64:[4,3],65:[6,3],66:[4,4],67:[5,3],68:[6,3],69:[4,3],70:[6,2],71:[5,3],72:[5,3],73:[7,5],74:[9,5],75:[9,7],76:[10,4],77:[8,7],78:[18,1],79:[4,4],
180:[4,3],436:[4,4],437:[4,4],182:[6,3],183:[7,5],184:[9,4],185:[7,4],186:[5,3],187:[6,4]
};
const cityPlots=[],gardensAfter=[],cityWalks=[],waterSteps=[],streetGreens=[];
function plantYard(id,x1,z1,x2,z2,paint,after=0){
 const [ax,az]=gp(id,x1,z1),[bx,bz]=gp(id,x2,z2);
 const q={ax,az,bx,bz,paint,id};
 (after===1?gardensAfter:after===2?cityWalks:cityPlots).push(q)
}
function yardPass(list,g,x0,z0,x1,z1,radar){
 for(const q of list){
   if(x0>=q.bx||x1<=q.ax||z0>=q.bz||z1<=q.az)continue;
   const id=q.id,r=refPoints[id][2],v=(x,z)=>gp(id,x,z);
   const box=(x,z,w,d,c,a=0)=>yard(g,gx(id,x),gz(id,z),w*r,d*r,c,a);
   const rect=(x1,z1,x2,z2,c)=>box((x1+x2)*.5,(z1+z2)*.5,x2-x1,z2-z1,c);
   const path=(c,w,...p)=>cityStroke(g,p.map(([x,z])=>v(x,z)),c,w*r);
   const circle=(x,z,w,d,c,a=0,pen=0)=>{
     g.beginPath();g.ellipse(gx(id,x),gz(id,z),max(.1,w*r),max(.1,d*r),-a,0,TAU);
     if(pen){g.lineWidth=r*pen;g.strokeStyle=c;g.stroke()}else{g.fillStyle=c;g.fill()}
   };
   const pavers=(x0,z0,x1,z1,c='#aba695',pitch=4,dir=0)=>{
     if(radar)return;
     for(let x=x0;x<=x1+.04;x+=pitch)box(x,(z1+z0)*.5,.19,z1-z0,c);
     for(let z=z0;z<=z1+.04;z+=pitch)box((x1+x0)*.5,z,x1-x0,.19,c)
   };
   g.save();q.paint({g,box,rect,path,circle,pavers,radar,r,id,v,x0,z0,x1,z1});g.restore()
 }
}
function metroYards(...q){yardPass(cityPlots,...q)}
function districtGrass(...q){yardPass(gardensAfter,...q)}
function promenade(...q){yardPass(cityWalks,...q)}
function yardBase(id,x0,z0,x1,z1,accent='#b8b5aa'){
 plantYard(id,x0,z0,x1,z1,({rect,pavers,radar})=>{
   rect(x0,z0,x1,z1,radar?'#455057':accent);pavers(x0,z0,x1,z1,'#898b8854',9.6)
 })
}
function pavilionAt(id,x,z,...d){return pavilion(...gp(id,x,z),...d)}
function towerStrip(f,l,type,u,y,w,h,code,n=1,pitch=1.71,tint=0xffffff,depth=.39,e=-.19){
 const [cols,rows]=skinRepeat[code]||[1,1];
 const repeat=code<20?1:code<24?max(1,round(w/4.9)):code>=64?max(1,round(w/pitch))/cols:1;
 return f.put(l,type,u,y,e,w+.007,h+.002,depth,tint,code,repeat,code>=64?n/rows:1)
}
function canopy(f,l,u,y,w,d,frame=0x384854,deep=0x263649,posts=false){
 const q=f.put(l,'trim',u,y,d*.5,w,.29,d,frame,4);
 f.trim(q,u,y+.19,d*.5,w-.16,.163,d-.102,0x879ca7,6);
 f.trim(q,u,y-.16,d-.143,w,.226,.295,deep);
 f.light(q,u,y-.298,d-.196,w-.275,.049,.122,0xffead4,0xffdc91);
 if(posts)for(let i of [-1,1]){
   const o=f.put(l,'wall',u+(w*.5-.338)*i,(y-.18)*.5,d-.384,.256,y-.178,.299,deep,4);
   f.trim(o,u+(w*.5-.338)*i,.36,d-.384,.51,.719,.49,frame,48)
 }
 return q
}
function arcadeDoor(f,level,u,w,dy,code=0,frame=0xe0dfd7,lit=0xffdca4,y=0,balcony=false){
 const h=min(4.61,dy-.5,max(2.58,dy*.71)),bw=min(w-.44,5.32);
 const o=f.put(level,'lintel',u,y+(h+dy)*.5,-.186,w+.049,dy-h,.514,frame,48);
 for(let s of [-1,1]){
   const M=(w-bw)*.5,X=u+s*(w-M)*.5;
   const q=f.put(level,'wall',X,y+h*.5,-.171,M,h,.379,0xffffff,20,1,1);
   f.trim(q,X,y+.282,-.014,M+.02,.589,.49,0x38454b);
   f.trim(q,u+s*(bw*.5+.031),y+h*.5,.012,.215,h,.63,frame,48);
   f.light(q,u+s*(bw*.5+.032),y+h*.53,.352,.056,h*.79,.071,lit,0xffbb83);
 }
 if(!balcony)canopy(f,level,u,y+h-.07,min(12,w+1.44),min(4.77,w*.441),frame,0x273a44,w>7.4);
 if(code>0)f.board(level,u,y+h+(dy-h)*.55,.228,min(8.6,w-.181),min(1.84,(dy-h)*.718),code,0x333b45);
 return o
}
// Vertical modules preserve real window pitch. Chunk spans are independent of visible storeys.
// Each is partitioned again at the point of damage, sharing its existing UV rectangle.
function pavilion(x,z,w,d,H,title,opt={}){
 const {name=title,rot=0,floors=max(1,round(H/(opt.step||4.1))),skin=68,frame=0xd5dcda,cap=frame,glass=0xffffff,
        dark=0x2f4652,sign=0,side=0,poster=0,dense=1,retail=0,store=0,kind='block',trim=0,ratio=1,pent=0,banding=0}=opt;
 const group=opt.chunk||max(1,min(dense>1?3:dense?4:6,floors));
 const n=max(1,ceil(floors/group)),b=site(name,x,z,w,d,H,n,rot,kind);
 b.storeys=floors;b.frame=frame;b.tex=skin;b.tint=glass;
 const dy=H/n,fh=H/floors,cuts=opt.edges||[],stepWidth=opt.panel|| (dense>1?7.96:dense?11.89:17.1);
 const glazing=opt.pitch||1.722;
 for(let l=0;l<n;l++){
   const ground=!l,last=l===n-1,y=l*dy,t=y+dy,Y=y+dy*.5;
   const scale=(last&&n>1?ratio:1),W=w*scale,D=d*scale;
   const lip=last?.63:banding?.348:.046,mono=(l===n-1||l===0);
   const base=ground&&dense?min(dy,retail?min(5.85,fh*1.33):min(5.11,fh*1.22)):0;
   const strips=last||dense>1||trim&&l%2===0;
   if(last||dense>0||l%2===0)horizontalSlab(b,l,t-.148,W+lip,D+lip,last?cap:frame,48,dense>1?12.66:dense?18.94:33.72,.298);
   if(ground&&dense)horizontalSlab(b,l,.059,W+.86,D+.86,0xc8c2b7,48,17.41,.116);
   if(w>9&&d>9)for(const k of [-1,1]){
     const q=blockAt(b,l,'core',k*W*.217,Y,-k*D*.204,1.04,dy,.994,frame,48);
     if(ground&&dense)band(b,q,k*W*.217,.477,-k*D*.204,1.37,.965,1.34,dark,4)
   }
   for(let k=0;k<4;k++){
     const f=streetSide(b,k,W,D),L=f.len,front=k===side,backs=front||abs(k-side)===2;
     let count=max(1,ceil(L/stepWidth));
     if(ground&&dense&&backs&&L>8&&count%2===0)count++;
     const wide=L/count;
     for(let j=0;j<count;j++){
       const u=(j+.5-count*.5)*wide;
       const raised=base>0,mid=j===(count>>1),more=dy-base>.39;
       let q;
       if(raised){
         const entry=backs&&mid&&wide>4.31&&base>3.04&&!opt.closed;
         const signID=front?sign:0;
         if(entry)q=arcadeDoor(f,l,u,wide,base,signID,frame,0xffdca4,0,!!(front&&opt.portico));
         else{
           const merch=!!retail&&(front||retail===2||k===store);
           q=towerStrip(f,l,'wall',u,base*.5,wide,base,merch?20+(j+k)%4:skin,1,1.87,glass,.409);
           f.trim(q,u,.372,.034,wide,.768,.447,dark,48);
           f.trim(q,u+wide*.5-.195,base*.5,.038,.423,base,.664,frame,48);
           if(merch&&wide>4){
             const label=opt.shops?.[(j+2*k)%opt.shops.length]||[103,104,112,177,178,126,127][(j+2*k)%7];
             f.board(0,u,base-.882,.266,wide*.829,min(1.152,base*.241),label,dark);
             f.trim(q,u,base-1.739,.564,wide-.591,.146,1.12,0x39474c,4);
             f.light(q,u,base-1.812,.923,wide-.833,.068,.124,0xffffd6,0xffe794)
           }
         }
         if(dense>1||j===0||j===count-1)f.trim(q,u-wide*.5+.195,base*.5,.131,.41,base,.893,frame,48);
         f.trim(q,u,base-.098,.146,wide+.025,.199,.671,frame,48);
         if(more)f.trim(q,u,base+.21,.051,wide+.114,.35,.744,dark,4);
       }
       if(more){
         const texture=(l===0&&opt.podium)||skin;
         q=towerStrip(f,l,'wall',u,y+(dy+base)*.5,wide,dy-base,texture,max(1,round((dy-base)/fh)),glazing,glass);
         if(strips||trim>0)f.trim(q,u,t-(banding?.274:.135),.049,wide+.063,banding?.56:.28,banding?.823:.534,last?cap:frame,48)
       }
       if(!q)continue;
       if(dense>0&&(j===0||j===count-1||trim>=2||cuts.includes(j))){
         const off=u+(j===count-1?1:-1)*(wide*.5-.363);
         f.trim(q,off,Y,.054,trim||dense>1?.907:.441,dy+.012,.811,trim>1?frame:dark,48);
         if(trim>=2)f.trim(q,off+.17,Y,.477,.276,dy,.16,cap,4)
       }
       if(banding&&more)for(let qy=fh;qy<dy-.8;qy+=fh){
         if(qy<=base)continue;
         f.trim(q,u,y+qy-.04,.066,wide+.071,banding,.642,frame,48)
       }
       if(last&&dense>1)f.trim(q,u,t+.233,.031,wide+.038,.549,.574,cap,48)
     }
     if(last&&front&&poster)f.board(l,0,t-2.86,.693,min(L*.77,18.9),min(3.482,L*.143),poster,dark)
   }
 }
 if(pent){
   const o=blockAt(b,n-1,'trim',0,H+pent*.5,0,w*.53,pent,d*.53,0xa7adb0,49);
   band(b,o,0,H+pent-.19,0,w*.56,.383,d*.56,cap,48)
 }
 if(dense&&opt.roof!==false)roofKit(b,H+.05+pent,min(1.8,max(.75,H/34)));
 return b
}
function stripTrees(id,x,z,X,Z,space=9,r=1,seed=0){
 const a=gp(id,x,z),e=gp(id,X,Z),L=hypot(e[0]-a[0],e[1]-a[1]);
 const n=max(1,round(L/space));
 for(let i=0;i<=n;i++){
   const q=mix(a[0],e[0],i/n),t=mix(a[1],e[1],i/n);
   if(ranStep(q,t)||obAt(q,.05,t,1.66,3.38))continue;
   compactTree(q,t,r*(.86+.24*(.5+.5*cos(i*8.71+seed))),i+seed)
 }
}
function compactTree(x,z,r=1,k=0){
 const o=anchor(null,'tree',x,2.88*r,z,.412,5.76*r,.419,0x554535);
 const gold=k%7===3,red=k%11===6,tones=gold?[0xd9a845,0xe3bf53,0xb8973e]:red?[0xaa7352,0xdb9458,0xc56e34]:[0x437752,0x739646,0x4f874c,0x64934b,0x427657,0x87a546];
 const c=tones[k%tones.length];
 form(o,x,2.06*r,z,.343*r,4.12*r,.365*r,0x684f37,51,k*.21,.028,0,1,3,1,street);
 for(let j=0;j<4;j++){
   const a=(k+.37)*2.4+j*2.0944,dx=(j?1.097:0)*sin(a),dz=(j?1.097:0)*cos(a);
   const color=tones[(k+(j===0?1:j===1?2:0))%tones.length];
   const W=r*(j?2.36:3.2);
   form(o,x+dx*r,(j===0?5.11:3.875+.29*cos(1.4*k+j*.694))*r,z+dz*r,W,(j?2.461:2.77)*r,W*(j?.916:1),color,52,a,.093*sin(a),.043*cos(a),1,1,j?.902:1,street)
 }
 greenings.push(o);return o
}
function kioskSign(id,x,z,w,theta,sign){
 const t=piece(null,'trim',gx(id,x),.846,gz(id,z),w,1.692,.445,0x283947,48,0,theta);
 for(let j=0;j<2;j++){
   const a=theta+j*PI;
   form(t,t.x+sin(a)*.24,.987,t.z+cos(a)*.24,w-.194,1.028,.097,0xffffff,sign,a)
 }
 form(t,t.x,.159,t.z,w+.198,.306,.581,0x666662,48,theta);
 form(t,t.x,1.646,t.z,w+.03,.049,.487,0xffffdc,7,theta);
 return t
}

