 // Bearings refer to the city grid, not the camera. A rear view or a
 // passenger looking sideways must not make the street name flip.
 const bearing=(dx,dz)=>['北','东北','东','东南','南','西南','西','西北'][(round(atan2(dx,-dz)*4/PI)+8)%8];
 // Preserve the imported road names and netIndex for fleet handoffs.
 // The alias seen on a search hit is also on its gantry and in the HUD.
 const roadLabels=new Map([
   ['筑蓉高速','天府机场高速'],['天府国际机场高速天府支线','天府机场高速天府支线'],
   ['汉洲路','汉州路']
 ]);
 const displayName=name=>roadLabels.get(name)||name;
 const boulevard=name=>/^(?:天府大道北段|天府大道南[一二三]?段|人民南路[一二三四]段)$/.test(name);
 const axialStops=[
   [-12812,'天府广场'],[-11855,'锦江宾馆'],[-10866,'华西坝'],[-10021,'省体育馆'],
   [-8780,'人南立交'],[-7208,'成都南站'],[-6350,'天府立交'],[-5590,'金融城'],
   [-4380,'交子大道'],[-2430,'环球中心'],[102,'天府软件园'],[3400,'华阳'],
   [4780,'海洋公园'],[8300,'麓湖'],[11100,'天府中央商务区'],
   [14590,'兴隆湖'],[16400,'科学城'],[18766,'南湾回转']
 ];
 function axialTarget(s){
   const north=s.si<0;
   const stops=north?axialStops.slice().reverse():axialStops;
   return stops.find(([z])=>(z-s.z)*s.si>145)?.[1]||(north?'天府广场':'南湾回转')
 }
 function driverLane(x,z,y,heading){
   const q=fine.get(cell(x,z));
   if(!q)return null;
   let lane=null,best=100;
   const dx=sin(heading),dz=-cos(heading);
   for(const s of q.ways){
     if(s.r.kind==='pedestrian')continue;
     const d=along(s,x,z),side=abs(across(s,x,z)),end=max(0,-d,d-s.len);
     const w=widthAt(s,d);
     if(end>3.1||side>w+1.2)continue;
     const h=abs(y-height(s,x,z));
     if(h>1.24)continue;
     const axis=abs(s.co*dx+s.si*dz);
     const score=h*3.4+max(0,side-w)*2.2+end+side/w+(1-axis)*5.25+(s.r.name?0:.36);
     if(score>=best)continue;
     best=score;lane=s
   }
   return lane
 }
 function drivingSnap(x,z,y,heading){
   const s=driverLane(x,z,y,heading);
   if(!s)return null;
   const u=clamp(along(s,x,z),0,s.len),X=s.a[0]+u*s.co,Z=s.a[1]+u*s.si;
   return {s,x:X,z:Z,y:s.y+s.dy*u/s.len,d:hypot(X-x,Z-z),a:atan2(s.co,-s.si)}
 }
 // Surface destinations like a station forecourt are not reached by
 // stopping in a tunnel under the building. Return the nearest ground
 // lanes in distance order, including the open end of a short approach.
 function accessPoints(x,z,y,range=185){
   const ways=new Set(),list=[];
   for(let i=floor((x-range)/step);i<=floor((x+range)/step);i++)
   for(let j=floor((z-range)/step);j<=floor((z+range)/step);j++){
     const q=fine.get(id(i,j));if(!q)continue;
     for(const s of q.ways){
       if(ways.has(s)||s.r.kind==='pedestrian'||s.r.name.includes('公交专用')||
          max(s.y,s.y+s.dy)<-.42||min(s.y,s.y+s.dy)>1.25)continue;
       ways.add(s);
       const u=clamp(along(s,x,z),0,s.len);
       for(const du of [0,-8,8,-24,24,-54,54]){
         const t=u+du;if(t<0||t>s.len)continue;
         const h=s.y+s.dy*t/s.len;
         if(h<-.42||h>1.25||abs(h-y)>1.24)continue;
         const X=s.a[0]+s.co*t,Z=s.a[1]+s.si*t,d=hypot(X-x,Z-z);
         if(d>range)continue;
         const score=d+abs(h-y)*6+(s.r.link?21:s.k<2?48:0);
         list.push({s,x:X,y:h,z:Z,d,score,a:atan2(s.co,-s.si)})
       }
     }
   }
   return list.sort((a,b)=>a.score-b.score)
 }
 function roadLevels(x,z){
   const q=fine.get(cell(x,z));if(!q)return [];
   const levels=[];
   for(const s of q.ways){
     if(s.r.kind==='pedestrian'||s.r.name.includes('快速公交')||!nearCurve(s,x,z,.32))continue;
     const u=clamp(along(s,x,z),0,s.len),v=clamp(across(s,x,z),-s.half+1.16,s.half-1.16);
     const y=s.y+s.dy*u/s.len,[X,,Z]=strip(s,u,v,y);
     if(hypot(X-x,Z-z)>2.92)continue;
     levels.push({s,x:X,z:Z,y,a:atan2(s.co,-s.si),d:abs(v)})
   }
   return levels.sort((a,b)=>a.d-b.d)
 }
 function driverRoad(x,z,y,heading){
   const lane=driverLane(x,z,y,heading);
   if(!lane)return '';
   const dx=sin(heading),dz=-cos(heading),course=bearing(dx,dz);
   const near=(dx*lane.co+dz*lane.si>=0?lane.next:lane.prev)?.r?.name;
   const original=displayName(lane.r.name||(!lane.r.link&&near)||'');
   let name=original.replace(/（.+?）/g,'').replace('蜀都大道','')||
     (lane.r.link?'匝道':original?'蜀都大道':y<-.72?'下穿':y>3.85?'高架路':'街巷');
   if(lane.r.link)name=name.includes('匝道')?name:name.replace('立交','')+'匝道';
   else if(y<-.72)name=name.replace(/(下穿)?隧道$/,'').replace('地下环廊','').replace(/下穿$/,'')+'下穿';
   else if(y>3.85&&!/高架|高速|桥|立交/.test(name))name=name.replace(/[一二三四五六七八]段$|北段$/,'')+'高架';
   return course+' · '+name
 }
 // Cross-section and height both matter here. Check the right shoulder,
 // the overhead arm and the entire panel against neighbouring carriageways.
 function clearSign(s,special=false){
   if(occupied(s.x,s.z,14,true))return false;
   if(s.len<6.1||(!special&&(s.r.link||s.half<3.75))||min(s.y,s.y+s.dy)<-.05)return false;
   const y=s.y+s.dy*.5,span=min(10.7,s.half*1.66);
   const post=strip(s,s.len*.5,s.half+.21,y);
   const q=fine.get(cell(post[0],post[2]));
   if(!q||q.ways.some(b=>b!==s&&nearCurve(b,post[0],post[2],.54)&&abs(height(b,post[0],post[2])-y)<4))return false;
   for(let v=s.half+.21;v>=s.half-span-1;v-=1.15){
     const [x,,z]=strip(s,s.len*.5,v,y);
     if(fine.get(cell(x,z))?.ways.some(b=>b!==s&&nearCurve(b,x,z,.85)&&height(b,x,z)>y+1&&height(b,x,z)<y+10))return false
   }
   return true
 }
 // Search only road endpoints at the same elevation. An overhead crossing
 // in the plan view is never a possible turn. Follow a cloverleaf beyond
 // its first curve to label the direction of the receiving carriageway.
 function connectAt(s,back,link){
   const [x,z,y]=back?s.a:s.b;
   const rows=[];
   for(const b of fine.get(cell(x,z))?.ways||[]){
     if(b===s||b.k>3||b.r.link!==link||!b.r.oneway)continue;
     const v=back?b.b:b.a;
     if(abs(v[0]-x)+abs(v[1]-z)>.084||abs(v[2]-y)>.28||s.co*b.co+s.si*b.si<.51)continue;
     rows.push(b)
   }
   return rows
 }
 function slipDestination(b){
   let t=b;
   for(let j=0,d=0;t&&j<130&&d<970;j++){
     d+=t.len;
     if(t.next){t=t.next;continue}
     const options=connectAt(t,false,false),branches=connectAt(t,false,true);
     if(options.length+branches.length!==1)return null;
     if(options.length)return options[0];
     t=branches[0]
   }
   return null
 }
 function exitTitle(s,b){
   if(b.r.name==='天府立交'||b.r.name==='人南立交'){
     const target=slipDestination(b);
     if(target){
       const n=target.r.name;
       const text=/三环/.test(n)?'南三环':/二环/.test(n)?'二环路':/人民南/.test(n)?'人民南路':/天府大道/.test(n)?'天府大道':'';
       if(text)return text+'向'+bearing(target.co,target.si)
     }
   }
   if(b.r.name)return displayName(b.r.name);
   const destination=slipDestination(b);
   if(destination?.r.name&&destination.r.name!==s.r.name){
     const name=displayName(destination.r.name).replace(/（.+?）/g,'');
     return name.startsWith('二环路')?'二环地面路':name
   }
   return '分流匝道'
 }
 const signedTurns=new Map();
 function* prepareDirections(ctx){
   const atlas=new Map(),base=streetNameSlots+brtStops.length;
   function plate(title,chip,turn){
     const key=title+'|'+chip+'|'+turn;
     if(atlas.has(key))return atlas.get(key);
     const index=base+atlas.size;
     if(index>=lettering.height/64*8)return;
     atlas.set(key,index);
     ctx.save();ctx.translate(index%8*256,floor(index/8)*64);
     ctx.fillStyle=chip==='慢行'?'#9d4d0b':turn?'#006a47':chip==='下穿'?'#154f68':'#075698';
     ctx.fillRect(0,0,256,64);ctx.lineWidth=2.5;ctx.strokeStyle='#f3f8f1';ctx.strokeRect(4.5,4.5,247,55);
     ctx.lineWidth=5;ctx.lineJoin='round';ctx.beginPath();
     if(chip==='慢行'){
       ctx.moveTo(40,50);ctx.lineTo(40,25);ctx.arc(29,25,11,0,PI,true);
       ctx.lineTo(18,43);ctx.lineTo(10,34);ctx.moveTo(18,43);ctx.lineTo(26,34)
     }else if(turn){
       const M=(u,v)=>ctx.moveTo(29+turn*u,v),L=(u,v)=>ctx.lineTo(29+turn*u,v);
       M(-12,49);L(-12,36);L(12,15);L(-4,15);M(12,15);L(12,32)
     }else{
       ctx.moveTo(28,49);ctx.lineTo(28,14);ctx.moveTo(14,29);ctx.lineTo(28,14);ctx.lineTo(42,29)
     }
     ctx.stroke();ctx.fillStyle=turn?'#ffda6f':'#f1f7fa';
     ctx.fillRect(51,12,chip.length===1?37:49,40);
     ctx.textAlign='center';ctx.textBaseline='middle';
     ctx.font='bold 29px "Microsoft YaHei UI",sans-serif';ctx.fillStyle=turn?'#163929':'#0d395d';
     ctx.fillText(chip,chip.length===1?69:75,33,chip.length===1?31:43);
     ctx.fillStyle='#fff';ctx.font='bold 34px "Microsoft YaHei UI",sans-serif';
     const start=chip.length===1?94:106;ctx.fillText(title,(start+246)*.5,33,246-start);
     ctx.restore();
     return index
   }
   const chosen=[];
   function board(s,title,chip,turn,extra){
     const index=plate(title,chip,abs(turn));
     if(index===undefined)return;
     s.board=index;s.sign={title,chip,turn,...extra};chosen.push(s)
   }
   // Complete the entire axial journey and the inner rings first. Skip a
   // junction if the approach is ambiguous, too short or has no clear mast.
   let work=0;
   function* exits(priority){
     for(const s of axes){
       if((++work&1023)===0)yield;
       if(s.r.link||!s.r.oneway||s.r.name.includes('辅')||s.k>2||
          priority!==(boulevard(s.r.name)||/二环高架路|三环路/.test(s.r.name)))continue;
       const turns=connectAt(s,false,true);
       if(turns.length!==1)continue;
       const b=turns[0];
       if(!b.r.name&&s.r.name!=='二环高架路'||!priority&&!/立交$/.test(b.r.name))continue;
       const main=connectAt(s,false,false);
       if(main.length!==1)continue;
       const cross=main[0].co*b.si-main[0].si*b.co;
       if(abs(cross)<.009)continue;
       let t=s,lead=0,best=null,dist,bias=1e6;
       for(let j=0;j<32&&t&&lead<202;j++){
         const d=lead+t.len*.5;
         if(d>32&&d<216&&!t.sign&&clearSign(t)&&abs(d-108)<bias){
           best=t;dist=d;bias=abs(d-108)
         }
         lead+=t.len;
         const prev=connectAt(t,true,false).filter(v=>v.r.name===s.r.name&&t.co*v.co+t.si*v.si>.9);
         if(prev.length!==1)break;
         t=prev[0]
       }
       if(best){
         board(best,exitTitle(s,b),'出口',cross<0?-1:1,{target:b.netIndex,from:s.netIndex,dist});
         if(best.sign)signedTurns.set(b.r.id,best.sign)
       }
     }
   }
   // A game boundary is a hairpin, not another city exit. Warn drivers
   // on the approach, before the turn comes into the camera frustum.
   const warned=new Set();
   for(const s of axes){
     if((++work&4095)===0)yield;
     const id=s.r.id;
     if(warned.has(id))continue;
     if(s.r.name==='回转车道'&&s.off>=12&&s.off<120&&clearSign(s,true)){
       board(s,'前方回转','慢行',0,{turnback:true});warned.add(id)
     }else if(id===30003&&s.len>45&&clearSign(s,true)){
       board(s,'盛兴街','右转',1,{service:true});warned.add(id)
     }
   }
   yield* exits(true);
   const corridor=axes.filter(s=>boulevard(s.r.name)&&!s.r.link&&s.r.oneway&&abs(s.si)>.84)
     .sort((a,b)=>Math.sign(a.si)-Math.sign(b.si)||a.z-b.z);
   for(const s of corridor){
     if(s.sign)continue;
     if(chosen.some(b=>s.si*b.si>.74&&abs(s.z-b.z)<154&&abs(s.x-b.x)<31)){delete s.board;continue}
     if(!clearSign(s))continue;
     board(s,axialTarget(s),s.si>0?'南':'北',0,{axis:true})
   }
   for(const s of axes){
     if((++work&4095)===0)yield;
     if(s.r.link||!s.r.oneway||s.half<2.75||s.len<8||max(s.y,s.y+s.dy)>-5.87||
       !/^(天府广场下穿隧道|红星路下穿隧道|东城根上街下穿隧道|东安湖隧道|科华南路|金融城地下环廊)$/.test(s.r.name))continue;
     if(chosen.some(b=>b.sign.bore&&s.r.name===b.r.name&&s.si*b.si+s.co*b.co>.55&&hypot(s.x-b.x,s.z-b.z)<174))continue;
     board(s,s.r.name.replace(/(下穿)?隧道$/,'').replace('地下环廊','')+' '+bearing(s.co,s.si),'下穿',0,{bore:true})
   }
   yield* exits(false)
 }
 function boreSign(g,s){
   const first=g.index.length;
   const y=s.y+s.dy*.5+4.08,u=s.len*.5,q=strip(s,u,0,y),a=atan2(s.si,s.co);
   const span=min(4.68,s.half*1.64);
   box(g,q[0],y,q[2],.14,1.13,span,a,0x34454e);
   for(const v of [-1,1]){
     const b=strip(s,u,v*span*.39,y+1.13);
     box(g,b[0],b[1],b[2],.1,.166,.14,a,0x657077)
   }
   const P=(k,h)=>[q[0]-s.si*k*span*.5-s.co*.1,y+h,q[2]+s.co*k*span*.5-s.si*.1];
   g.quad(P(-1,0),P(1,0),P(1,1.13),P(-1,1.13),s.board,-8,1,1);
   const sign=CityProps.body(q[0],y+.565,q[2],.18,1.13,span,0x34454e,-a);
   CityProps.tag(g,first,'sign',q[0],y+1.13,q[2],.12,.166,0x657077,sign)
 }
