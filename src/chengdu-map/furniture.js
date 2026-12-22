 // Reserve extra slots for the south-axis route signs. Placements survive
 // LOD changes. Roadside equipment and the road share the same draw call.
 const streetNameSlots=108,plates=new Map(),lettering=document.createElement('canvas');
 const boardScale=globalThis.parkMemorySaver?.5:globalThis.parkMobileDevice?.75:1;
 lettering.width=lettering.height=2048*boardScale;
 const signTexture=new T.CanvasTexture(lettering);
 function* prepareBoards(){
   const ranking=new Map();
   let work=0;
   for(const s of axes){
     if((++work&4095)===0)yield;
     const r=s.r;
     if(s.k>3||!r.name||r.link||r.name.includes('公交')||r.lanes<2)continue;
     let q=ranking.get(r.name);
     if(!q)ranking.set(r.name,q={r,score:/天府|二环|三环|四环|蜀都|红星|人民南|驿都|凤凰山|成温|科华|高架|天回|机场高速|剑南|锦城|双桂|一环/.test(r.name)?18000:0});
     q.score+=s.len*(s.k===0?1.5:s.k===1?1.28:1)
   }
   const c=lettering.getContext('2d',{alpha:false});c.setTransform(boardScale,0,0,boardScale,0,0);c.fillStyle='#686e6c';c.fillRect(0,0,2048,2048);
   const names=[...ranking.values()].sort((a,b)=>b.score-a.score).slice(0,streetNameSlots);
   for(const [index,{r}] of names.entries()){
     if((index&15)===0)yield;
     const name=displayName(r.name).replace(/(路|道)（.*?）/g,'$1');
     plates.set(r.name,index);
     const left=index%8*256,top=floor(index/8)*64;
     c.save();c.translate(left,top);
     c.fillStyle=r.kind==='motorway'||/绕城|高速/.test(name)?'#01744e':'#055899';
     c.fillRect(0,0,256,64);
     c.strokeStyle='#f5f9ef';c.lineWidth=2.1;c.strokeRect(4,4,248,56);
     c.beginPath();c.lineWidth=4;c.moveTo(25,48);c.lineTo(25,16);c.moveTo(14,29);c.lineTo(25,16);c.lineTo(36,29);c.stroke();
     c.textBaseline='middle';c.textAlign='center';c.fillStyle='#fff';
     c.font='bold 35px "Microsoft YaHei UI",sans-serif';c.fillText(name,144,33,197);
     c.restore()
   }
   for(const b of brtStops)stationSign(c,b);
   signTexture.needsUpdate=true;
   yield;
   const slots=new Map();
   for(const s of axes){
     if((++work&1023)===0)yield;
     if(occupied(s.x,s.z,14,true)||!plates.has(s.r.name)||s.r.link||s.len<19||s.half<3.8||min(s.y,s.y+s.dy)<-.05||
       max(s.y,s.y+s.dy)>1&&min(s.y,s.y+s.dy)<5.1)continue;
     // No gantry feet at a merge, on a cross street or underneath a bridge.
     const key=id(floor(s.x/161),floor(s.z/161)),score=min(s.len,130)+s.half*5+(3-s.k)*27;
     if(score<=(slots.get(key)?.score??0))continue;
     const q=fine.get(cell(s.x,s.z)),y=s.y+s.dy*.5;
     const post=strip(s,s.len*.5,s.half+.21,y);
     if(fine.get(cell(post[0],post[2]))?.ways.some(b=>b!==s&&
       nearCurve(b,post[0],post[2],.76)&&height(b,post[0],post[2])>y-4&&height(b,post[0],post[2])<y+10))continue;
     if(q.ways.some(b=>b!==s&&nearCurve(b,s.x,s.z,s.half)&&height(b,s.x,s.z)>y+1&&height(b,s.x,s.z)<y+11))continue;
     slots.set(key,{s,score})
   }
   for(const {s} of slots.values())s.board=plates.get(s.r.name);
   yield* prepareDirections(c)
 }
 function gantry(g,s){
   if(s.sign?.bore)return boreSign(g,s);
   const first=g.index.length;
   const w=s.half,u=s.len*.5,base=s.y+.055+s.dy*.5,a=atan2(s.si,s.co);
   const edge=w+.21,outer=w-.5,span=min(10.7,w*1.66),inner=outer-span;
   const top=base+5.43+span*.25;
   const pos=strip(s,u,edge,base),arm=strip(s,u,(inner+edge)*.5,top-.42);
   box(g,pos[0],base,pos[2],.28,top-base,.28,a,0xb1bebf);
   box(g,pos[0],base,pos[2],.4,1.61,.4,a,0x6b7374);
   for(const k of [-.09,.89]){
     box(g,arm[0],arm[1]-k,arm[2],.18,.16,edge-inner+.23,a,0xacb5b5)
   }
   const X=(v,h)=>strip(s,u-.19,v,h);
   g.quad(X(inner,base+5.43),X(outer,base+5.43),X(outer,top),X(inner,top),s.board,s.sign?.turn<0?-15:-8,1,1);
   const sign=CityProps.body(arm[0],top-span*.125,arm[2],.51,span*.25,edge-inner+.23,0x055899,-a);
   CityProps.tag(g,first,'sign',pos[0],base,pos[2],.4,top-base,0xb1bebf,sign)
 }
 function curvePosts(g,s,y,b){
   if(!s.r.link||s.k>3||!s.next||min(y,b)<.3||s.len<4.3)return;
   const turn=s.co*s.next.si-s.si*s.next.co;
   if(abs(turn)<.024)return;
   const left=turn>0?-1:1,w=left*(s.half-.1),pos=s.len*.58,h=mix(y,b,.58)+1.03;
   if(!edgeHere(s,left,pos,.82))return;
   const p=strip(s,pos,w,h-.15);
   const first=g.index.length;
   box(g,p[0],p[1],p[2],.11,1.02,.11,atan2(s.si,s.co),0x606560);
   const Q=(u,v)=>strip(s,u,v,h+.21);
   const start=Q(pos-.32,w-.55),end=Q(pos+.32,w+.55);
   g.quad(start,end,[end[0],h+.93,end[2]],[start[0],h+.93,start[2]],left>0?1:0,-9,1,1);
   const sign=CityProps.body(p[0],h+.57,p[2],.11,.72,1.27,0xe9a93e,.526-atan2(s.si,s.co));
   CityProps.tag(g,first,'sign',p[0],p[1],p[2],.11,1.02,0x606560,sign)
 }
