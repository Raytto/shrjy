// North-up map. One projection drives drawing, labels, hit targets, wheel
// anchoring and two-finger gestures. Screen distances are always CSS pixels.
function cityViewport(c,choose,fare=null){
 const worldLeft=CDTerrain.left,worldRight=CDTerrain.right,north=CDTerrain.top,south=CDTerrain.bottom;
 const panel=$('atlasCanvas'),g=panel.getContext('2d'),pins=AtlasPlaces;
 const chromeBoxes=[...panel.parentElement.querySelectorAll('.chartTools,#atlasClose,.mapNorth,.zoomKeys,.cdCredit,#mapLevels')];
 let w=0,h=0,pixel=1,s=1,x=c.x,z=c.z,fit=.04,frameId=0,whole=false;
 let visible=[],labels=[],pool=[],route=null,choice=null;
 const X=u=>(u-x)*s+w/2,Z=v=>(v-z)*s+h/2;
 const defaultScale=()=>clamp(min(w,h)/538,.48,1.43);
 const radius=()=>min(w,h)<310?11.6:touchUI?14:13.2;
 const paths=new Map(),rooms=new Map();
 function bounds(){
   s=clamp(s,fit,18);
   x=clamp(x,worldLeft,worldRight);z=clamp(z,north,south);
   if(whole){x=(worldLeft+worldRight)/2;z=(north+south)/2;s=fit}
 }
 function fitAll(){
   whole=true;bounds();draw()
 }
 function center(px=c.x,pz=c.z,scale=defaultScale()){
   whole=false;x=px;z=pz;s=scale;bounds();draw()
 }
 function zoom(k,u=w*.5,v=h*.5){
   const before=s;
   s=clamp(s*k,fit,18);
   whole=s<=fit+.00001;
   x+=(u-w*.5)*(1/before-1/s);
   z+=(v-h*.5)*(1/before-1/s);
   bounds();schedule()
 }
 function measure(){
   if(!panel.isConnected||gate!=='map')return;
   const b=panel.getBoundingClientRect(),initial=!w;
   if(!b.width||!b.height)return;
   w=b.width;h=b.height;
   pixel=clamp(min(3000/max(w,h),devicePixelRatio||1),1,2);
   panel.width=round(w*pixel);panel.height=round(h*pixel);
   fit=max(.0025,min((w-64)/(worldRight-worldLeft),(h-68)/(south-north)));
   if(initial)s=defaultScale();
   bounds();draw()
 }
 function schedule(){if(!frameId)frameId=requestAnimationFrame(()=>{frameId=0;draw()})}
 function street(r){
   if(paths.has(r))return paths.get(r);
   const path=new Path2D();
   for(const pt of r.pts)path.lineTo(pt[0],pt[1]);
   paths.set(r,path);return path
 }
 // At the last two zoom levels distinguish the entrance, partitions and
 // real tables. Cache per open map, so demolished pieces disappear on return.
 function groundPlan(b){
   if(rooms.has(b))return rooms.get(b);
   const layers=Array.from({length:4},()=>new Path2D());
   for(const o of b.all){
     if(o.l||o.falling||o.dead||!o.solid||o.y-o.h*.5>1.55||o.y+o.h*.5<.19)continue;
     const wall=o.type==='wall'||o.type==='wallInner';
     const k=wall?(o.draw[0]?.t===6?2:3):o.type==='core'?3:o.type==='step'?0:
       o.type==='bench'||o.type==='chair'||o.type==='cabinet'||o.type==='trim'&&o.h>.58?1:-1;
     if(k<0)continue;
     const u=(o.ow||o.w)*.5,v=(o.od||o.d)*.5;
     if(u<=0||v<=0||k<2&&u*v>8)continue;
     const a=o.ow?o.oc:1,d=o.ow?o.os:0,path=layers[k];
     path.moveTo(o.x-u*a-v*d,o.z-v*a+u*d);
     path.lineTo(o.x+u*a-v*d,o.z-v*a-u*d);
     path.lineTo(o.x+u*a+v*d,o.z+v*a-u*d);
     path.lineTo(o.x-u*a+v*d,o.z+v*a+u*d);path.closePath()
   }
   rooms.set(b,layers);return layers
 }
 function interiors(){
   if(s<6.5)return;
   g.save();g.globalAlpha=clamp((s-6.5)*.29);
   for(const b of indoorList){
     if(!b.active||!b.all||abs(b.x-x)>w/(2*s)+b.w+b.d||abs(b.z-z)>h/(2*s)+b.w+b.d)continue;
     const [steps,furniture,glass,walls]=groundPlan(b);
     g.lineWidth=.095;g.strokeStyle='#5b7284';g.stroke(steps);
     g.fillStyle='#687f8a';g.fill(furniture);
     g.strokeStyle='#365467';g.stroke(furniture);
     g.fillStyle='#97dddf';g.strokeStyle='#365969';g.fill(glass);g.stroke(glass);
     g.fillStyle='#294256';g.strokeStyle='#d1e1e8';g.fill(walls);g.stroke(walls)
   }
   g.restore()
 }
 function terrain(){
   g.save();g.beginPath();g.rect(X(worldLeft),Z(north),s*(worldRight-worldLeft),s*(south-north));g.clip();
   g.translate(X(0),Z(0));g.scale(s,s);
   g.fillStyle='#284648';g.fillRect(worldLeft,north,worldRight-worldLeft,south-north);
   g.fillStyle='#245273';g.fillRect(CDTerrain.left,seaStart,CDTerrain.right-CDTerrain.left,south-seaStart);
   CityChart.draw(g,x,z,w/(2*s),h/(2*s),s*pixel);
   const roofs=cityRoofOpacity(s);
   SouthLakes.draw(g,x,z,s,w,h);CDRoads.drawMap(g,x,z,s,w,h,roofs,schedule);
   if(x-w/(2*s)<west+100)Peak.radar(g,x,z,w/(2*s),h/(2*s));
   Longquan.radar(g,x,z,w/(2*s),h/(2*s));
   g.lineJoin=g.lineCap='round';
   // A vector road pass stays legible beyond the resolution of the overview.
   if(s>.26){
     for(const r of RoadReal.roads){
       if(!r.pts?.length||r.id==='grandentry'&&s>4)continue;
       const width=r.width||8,path=street(r);
       g.lineWidth=width+max(.8,1/s);g.strokeStyle='#344957';g.stroke(path);
       g.lineWidth=width;g.strokeStyle=r.kind==='avenue'?'#d59950':'#82909b';g.stroke(path);
       if(s>1.22&&width>5){
          g.save();g.setLineDash([2.2,3.5]);g.lineWidth=max(.16,.73/s);g.strokeStyle='#fbf8caab';g.stroke(path);g.restore()
       }
     }
   }
   drawCityRadar(g,x,z,s*489/max(w,h),roofs);interiors();
   SportsHalls.drawMap(g,x,z,s,w,h,roofs);
   if(s>=2){
     // At block scale draw the playable court and tea hall layouts as geometry.
     g.strokeStyle='#daf6e09e';g.lineWidth=max(.1,.95/s);
     for(const court of courts){
       if(abs(X(court.x)-w/2)>w/2+20*s||abs(Z(court.z)-h/2)>h/2+20*s)continue;
       g.save();g.translate(court.x,court.z);if(court.vertical)g.rotate(HPI);
       g.fillStyle=court.orange?'#a0654d':'#508684';g.fillRect(-14,-7.5,28,15);g.strokeRect(-14,-7.5,28,15);
       g.beginPath();g.moveTo(0,-7.5);g.lineTo(0,7.5);g.stroke();
       g.beginPath();g.arc(0,0,1.82,0,TAU);g.stroke();
       for(const sign of [-1,1]){
         g.strokeRect(14*sign,-2.45,-5.8*sign,4.9);
         g.beginPath();g.arc(8.2*sign,0,1.8,0,TAU);g.stroke()
       }
       g.restore()
     }
     for(const p of pins.all){
       if(!p.d.target||!pins.live(p))continue;
       const o=p.d.target;
       g.fillStyle='#2d525b';g.fillRect(o.x-o.w/2,o.z-o.d/2,o.w,o.d);
       g.strokeStyle=AtlasMarks.colour(p.kind);g.strokeRect(o.x-o.w/2,o.z-o.d/2,o.w,o.d)
     }
   }
   g.lineWidth=max(2.1/s,1.4);g.strokeStyle='#f6c575c4';g.stroke(street(RoadReal.roads[0]));
   if(s<.28)Circuits.map((points,col,width)=>{
     g.beginPath();for(const pt of points)g.lineTo(pt[0],pt[1]);g.strokeStyle=col;g.lineWidth=width/s;g.stroke()
   },u=>u,v=>v);
   else Circuits.radar(g,x,z,s*345/max(w,h));
   g.restore();
   g.fillStyle=s<.14?'#051b2b40':'#051b2b73';g.fillRect(0,0,w,h);
   const step=[5,10,20,25,50,100,200,250,500,1000,2000,5000].find(n=>n*s>62)||5000;
   g.lineWidth=.72;g.strokeStyle='#acdcf21e';g.beginPath();
   for(let u=X(0)%(step*s);u<w;u+=s*step){g.moveTo(u,0);g.lineTo(u,h)}
   for(let v=Z(0)%(step*s);v<h;v+=s*step){g.moveTo(0,v);g.lineTo(w,v)}
   g.stroke();
   const unit=step*s>113?step/2:step;
   g.font='700 11px Arial';g.textAlign='left';g.fillStyle='#dfedf5';
   g.fillText(unit<1000?unit+' m':(unit/1000)+' km',17,h-24);
   g.beginPath();g.strokeStyle='#d4e4ea';g.lineWidth=1.6;
   g.moveTo(18,h-19);g.lineTo(18,h-14);g.lineTo(18+unit*s,h-14);g.lineTo(18+unit*s,h-19);g.stroke()
 }
 function routeLayer(){
   if(choice?.kind==='metro'){
     g.beginPath();
     for(const d of districts)if(d.metro!=null)g.lineTo(X(d.x),Z(d.z));
     g.lineWidth=4;g.strokeStyle='#43b8ff';g.stroke()
   }
   if(choice?.d.custom){
     const d=choice.d,tx=X(d.tapX),tz=Z(d.tapZ);
     if(hypot(tx-X(d.a),tz-Z(d.b))>6){
       g.save();g.lineWidth=2;g.setLineDash([3,4]);g.strokeStyle='#ffebae';g.beginPath();g.moveTo(tx,tz);g.lineTo(X(d.a),Z(d.b));g.stroke();
       g.setLineDash([]);g.beginPath();g.arc(tx,tz,4,0,TAU);g.stroke();g.restore()
     }
   }
   if(route&&route.dist>6){
     const d=choice.d;
     g.save();
     if(route.pts.length){
       g.translate(X(0),Z(0));g.scale(s,s);
       RouteLine.stroke(g,s,route,true,d)
     }else{
       g.lineWidth=2;g.setLineDash([5,5]);g.strokeStyle='#ffd873';
       g.beginPath();g.moveTo(X(c.x),Z(c.z));g.lineTo(X(d.a),Z(d.b));g.stroke()
     }
     g.restore()
   }
   for(const n of monsters){
     if(n.dead)continue;
     g.fillStyle=n.kind==='king'?'#ffb159':'#ff6159';
     g.beginPath();g.arc(X(n.x),Z(n.z),n.kind==='king'?7:3,0,TAU);g.fill()
   }
 }
 function playerArrow(g,px,py){
   g.save();g.translate(px,py);g.rotate(vehicle?driveCam:player.a);
   g.fillStyle='#ffcd4136';g.beginPath();g.arc(0,0,34,-2.18,-.96);g.lineTo(0,0);g.fill();
   g.beginPath();g.moveTo(0,-13);g.lineTo(9,10);g.lineTo(0,6);g.lineTo(-9,10);g.closePath();
   g.lineWidth=5;g.strokeStyle='#031422';g.stroke();g.lineWidth=2;g.strokeStyle='#fff6ce';g.stroke();
   g.fillStyle=Online.active&&!Online.arena?'#77fa97':'#ffc642';g.fill();g.restore()
 }
 // Initial alert radius around the spawn, not the moving pack's chase range.
 function dangerZones(){
   g.save();
   for(const p of pool){
     const b=p.d.bounty;
     if(!b||b.mode===3)continue;
     const u=X(p.x),v=Z(p.z),size=s*(b.count?28:13);
     if(size<8||u+size<0||v+size<0||u-size>w||v-size>h)continue;
     g.beginPath();g.arc(u,v,size,0,TAU);
     g.fillStyle=b.count?'#ff47313d':'#ffb52838';g.fill();
     g.strokeStyle=b.count?'#ff775c':'#ffcc54';g.lineWidth=2;g.stroke()
   }
   g.restore()
 }
 const labelFont=()=>g.font='700 '+(w<400?11:12.5)+'px "Microsoft YaHei UI",sans-serif';
 const badgeBox=m=>{
   const pad=m.count>1?m.size+5:m.size+2;
   return [m.x-pad,m.y-pad,pad*2,pad*2]
 };
 function labelFor(m,occupied){
   const name=m.p.d.bounty?.name||(m.count>1&&!m.selected?pins.label(m.p.kind)+' × '+m.count:m.p.d.short);
   const hh=w<400?19:21,width=ceil(g.measureText(name).width+14),gap=m.size+(m.count>1?10:6);
   const positions=[[m.x-width/2,m.y+gap],[m.x+gap,m.y-hh/2],[m.x-width-gap,m.y-hh/2],[m.x-width/2,m.y-gap-hh]];
   if(m.school)for(const dx of [10,width-10]){
     const u=clamp(m.x-dx,6,w-width-6);
     positions.push([u,m.y+gap],[u,m.y-gap-hh])
   }
   for(const [x0,y0] of positions){
     const u=round(x0),v=round(y0);
     if(u<6||u+width>w-6||v<5||v+hh>h-6||occupied.some(([x,y,a,b])=>u<x+a+2&&u+width+2>x&&v<y+b+2&&v+hh+2>y))continue;
     return {u,v,width,hh,m,name}
   }
 }
 function labelsFor(px,py,controls,reserved){
   const occupied=[...controls,[px-16,py-16,32,32],...visible.map(badgeBox)];
   labels=[];labelFont();
   for(const m of visible){
     const b=m===reserved?.m?reserved:labelFor(m,occupied);
     if(!b)continue;
     const {u,v,width,hh,name}=b,hunt=m.p.d.bounty;
     occupied.push([u,v,width,hh]);labels.push(b);
     g.beginPath();g.roundRect(u+.5,v+.5,width,hh,5);
     g.fillStyle=m.selected?'#ffce55':'#071728ed';g.fill();
     g.strokeStyle=m.selected?'#ffe7ad':'#90bbd64d';g.lineWidth=1;g.stroke();
     g.fillStyle=m.selected?'#16222b':hunt&&hunt.mode!==3?'#ffd682':'#f5fbff';
     g.textAlign='center';g.textBaseline='middle';g.fillText(name,u+width/2,v+hh*.5+.6)
   }
 }
 function draw(){
   if(!w||!panel.isConnected||gate!=='map')return;
   if(choice?.d.bounty)BossAtlas.refresh();
   g.setTransform(pixel,0,0,pixel,0,0);g.save();
   g.fillStyle='#143446';g.fillRect(0,0,w,h);
   terrain();CDRoads.names(g,x,z,s,w,h);dangerZones();routeLayer();
   const px=X(c.x),py=Z(c.z),r=radius();
   // The credits wrap to two lines on phones. Keep icons and prices clear
   // of the actual controls, including the optional road-level picker.
   const controls=chromeBoxes.filter(el=>!el.hidden&&!el.open)
     .map(el=>[el.offsetLeft,el.offsetTop,el.offsetWidth,el.offsetHeight]);
   controls.push([8,h-45,115,45]);
   const project=(x,z)=>{
     const u=X(x),v=Z(z);
     if(u<0||u>w||v<0||v>h)return;
     return {x:u,y:v}
   };
   // Price cards, players and current objectives must stay clickable.
   // Reserve the school name before the remaining landmarks crowd it out.
   const net=typeof Online!=='undefined'&&Online.active,bubble=fare?.place({x,z,w,h,s});
   const street=net&&!Online.arena,live=[];
   let schoolLabel;
   if(street)for(const p of [FieldNet.lastFall,FieldNet.goal()]){
     if(p)live.push([X(p.x)-12,Z(p.z)-12,24,24])
   }
   if(bubble)controls.push(bubble);
   const fits=(u,v,{size,school})=>{
     const covers=([l,t,a,b])=>u+size+4>l&&v+size+4>t&&u-size-4<l+a&&v-size-4<t+b;
     return u>=size+4&&u<w-size-4&&v>=size+4&&v<h-size-4&&!controls.some(covers)&&(!school||!live.some(covers))
   };
   function reserve(m,placed){
     labelFont();
     schoolLabel=labelFor(m,[...controls,...live,[px-16,py-16,32,32],...placed.map(badgeBox)]);
     if(schoolLabel){
       const {u,v,width,hh}=schoolLabel;
       controls.push([u,v,width,hh])
     }
   }
   visible=AtlasMarks.layout(pool,project,r,false,choice?.d.id,{x:px,y:py},fits,{w,h,reserve});
   AtlasMarks.paint(g,visible,r);if(!net)playerArrow(g,px,py);
   labelsFor(px,py,controls,schoolLabel);
   if(street){
     liveBoxes=controls.concat(visible.filter(m=>m.direct).map(badgeBox));
     for(const b of labels)if(b.m.direct)liveBoxes.push([b.u,b.v,b.width,b.hh]);
     refreshLive(performance.now(),true)
   }else{
     clearLive();
     if(net)playerArrow(g,px,py)
   }
   g.restore();
   $('mapPlus').disabled=s>=17.999;$('mapMinus').disabled=s<=fit+.00001;
   $('mapOverview').setAttribute('aria-pressed',String(whole));
   panel.setAttribute('aria-label',(window.parkLanguage.en?'City map · ':'城市地图 · ')+visible.length+(window.parkLanguage.en?' markers':' 个标记'))
 }
 // Keep streets and permanent markers cached between city redraws.
 // The light layer shares the canvas projection, resolution and hit list.
 const livePoints=[];
 let ink=null,liveBoxes=null,nextLive=0;
 function clearLive(){
   ink?.canvas.remove();ink=null;liveBoxes=null;livePoints.length=0;nextLive=0
 }
 function refreshLive(now,force=false){
   if(!liveBoxes)return;
   if(gate!=='map'||!panel.isConnected||!Online.active||Online.arena){clearLive();return}
   if(!force&&(now<nextLive||fingers.size||frameId))return;
   nextLive=now+33;
   if(!ink){
     const layer=document.createElement('canvas');
     layer.id='atlasPlayers';layer.setAttribute('aria-hidden','true');
     panel.after(layer);ink=layer.getContext('2d')
   }
   if(ink.canvas.width!==panel.width)ink.canvas.width=panel.width;
   if(ink.canvas.height!==panel.height)ink.canvas.height=panel.height;
   ink.setTransform(1,0,0,1,0,0);ink.clearRect(0,0,panel.width,panel.height);
   ink.setTransform(pixel,0,0,pixel,0,0);livePoints.length=0;
   const me=vehicle||player,px=X(me.x),py=Z(me.z);
   liveLocations(ink,liveBoxes,px,py);playerArrow(ink,px,py)
 }
 function liveLocations(g,controls,px,py){
   g.save();g.font='bold 12px system-ui';g.lineJoin='round';g.textBaseline='middle';g.textAlign='left';
   const occupied=[[px-14,py-15,28,28]],names=[];
   const dot=(p,c,special,label,live=false,peer=false)=>{
     if(!p)return;
     const pos=p.mapPos||p;
     if(!peer&&!p.task&&choice?.d.custom&&choice.d.name===label&&hypot(pos.x-choice.x,pos.z-choice.z)*s<18)return;
     const ax=X(pos.x),ay=Z(pos.z);
     if(!(ax>=0&&ax<=w&&ay>=0&&ay<=h))return;
     let u=ax,v=ay;
     const free=(a,b,pad)=>a>=pad&&a<=w-pad&&b>=pad&&b<=h-pad&&
       !controls.some(([x,y,d,h])=>a+pad>=x&&b+pad>=y&&a-pad<=x+d&&b-pad<=y+h);
     if(peer){
       // Show people beside protected buttons and camp badges instead of
       // dropping them. A displaced dot still selects the true location.
       const pad=special?11:7;
       const open=(a,b)=>free(a,b,pad)&&hypot(a-px,b-py)>pad+12&&
         !livePoints.some(t=>(t.u-a)**2+(t.v-b)**2<(pad+6)**2);
       if(!open(u,v)){
         let found=false;
         for(let d=15;d<=90&&!found;d+=15)for(let i=0;i<8;i++){
           const a=ax+cos(i*PI/4)*d,b=ay+sin(i*PI/4)*d;
           if(open(a,b)){u=a;v=b;found=true;break}
         }
         if(found){
           g.beginPath();g.moveTo(ax,ay);g.lineTo(u,v);g.strokeStyle=c;g.lineWidth=1.4;g.stroke()
         }
       }
     }else if(!free(u,v,2))return;
     if(live)livePoints.push({u,v,p,label,peer,x:pos.x,z:pos.z});
     g.fillStyle=c;g.strokeStyle='#08192b';g.lineWidth=2;
     g.beginPath();g.arc(u,v,special?6:4.6,0,TAU);g.fill();g.stroke();
     if(special){g.beginPath();g.arc(u,v,9,0,TAU);g.strokeStyle=c;g.lineWidth=1.6;g.stroke()}
     if(live&&!special){g.strokeStyle='#fff';g.lineWidth=1.2;g.stroke()}
     if(p.task)StreetHud.icon(g,u,v,p,.63);
     const r=special?11:7;
     occupied.push([u-r,v-r,r*2,r*2]);
     if(label&&(live||special||s>=.6))names.push({u,v,c,label,special})
   };
   const goal=FieldNet.goal(),friend=Online.tracked;
   dot(FieldNet.lastFall,'#ffac55',true,window.parkLanguage.en?'✝ Last fall':'✝ 上次倒下',true);
   dot(goal,goal?.aboard?'#80f1ce':'#ffda75',true,goal?.label,!!goal?.task);
   const show=p=>p&&!p.offline&&p.id!==Online.me?.id;
   if(show(friend))dot(friend,Online.playerTint(friend.id),true,friend.name,true,true);
   for(const p of Online.peers.values())if(p!==friend&&p.hp&&show(p))dot(p,Online.playerTint(p.id),false,p.name,true,true);
   // Resolve names after every dot. A moving crowd cannot obscure a
   // teammate just because another player's label happened to paint last.
   for(const {u,v,c,label,special} of names){
     const width=g.measureText(label).width+12,left=clamp(u-width/2,5,w-width-5);
     if(width>w-10)continue;
     for(const top of [v-36,v+16]){
       const overlaps=([x,y,d,h])=>top+20>y&&top<y+h&&left+width>x&&left<x+d;
       if(top<5||top+20>h-5||occupied.some(overlaps)||controls.some(overlaps))continue;
       if(!special&&labels.some(b=>top+20>b.v&&top<b.v+b.hh&&left+width>b.u&&left<b.u+b.width))continue;
       occupied.push([left,top,width,20]);
       g.fillStyle='#071d31ec';g.fillRect(left,top,width,20);
       g.fillStyle=c;g.fillText(label,left+6,top+10);break
     }
   }
   g.restore()
 }
 function hit(u,v){
   const box=labels.find(b=>u>=b.u&&u<b.u+b.width&&v>=b.v&&v<b.v+b.hh);
   if(box?.m.direct)return box.m;
   const boss=visible.find(m=>m.p.d.bounty&&abs(u-m.x)<=m.size&&abs(v-m.y)<=m.size);
   if(boss)return boss;
   let pin=null,near=touchUI?17:10;
   for(const q of livePoints){
     const d=hypot(q.u-u,q.v-v);
     if(d<near){near=d;pin=q}
   }
   if(pin)return {live:pin};
   if(box)return box.m;
   let best=radius()+(touchUI?10:6),pick;
   for(const m of visible){
     const d=hypot(u-m.x,v-m.y);
     if(d<best){best=d;pick=m}
   }
   return pick
 }
 let pointMode=false;
 function setPointMode(on){
   pointMode=on;$('mapPick').setAttribute('aria-pressed',String(on));
   $('mapNote').hidden=!on;
   panel.style.cursor=on?'crosshair':'grab';
   if(on)$('mapNote').textContent=window.parkLanguage.en?'Tap a destination':'点地图选择落点'
 }
 $('mapPick').onclick=()=>{
   if(fare?.busy)return;
   if(!pointMode)fare?.reset();
   setPointMode(!pointMode)
 };
 function pick(q){
   if(fare?.busy)return;
   const m=!pointMode&&hit(q.x,q.y);
   if(m?.live){
     const {p,label,x,z,peer}=m.live;
     if(peer&&(p.offline||Online.peers.get(p.id)!==p))return;
     const spot=MapLanding.mark(x,z);
     if(spot){
       spot.d.name=spot.d.short=p.name?(window.parkLanguage.en?'Meeting point · ':'约定地点 · ')+p.name:label;
       choose(spot.d.id,false)
     }
     return
   }
   if(!m){
     const u=x+(q.x-w*.5)/s,v=z+(q.y-h*.5)/s;
     const p=MapLanding.mark(u,v);
     if(p){
       setPointMode(false);choose(p.d.id,false,null,true);
       if(!visible.some(m=>m.selected))center(p.x,p.z,s)
     }
     else{
       fare?.reset();
       $('mapNote').hidden=false;
       $('mapNote').textContent=window.parkLanguage.en?'Outside the playable area':'请在地图边界内选点'
     }
     return
   }
   $('mapNote').hidden=true;
   if(m.members){
     let far=0,meanX=0,meanZ=0;
     for(const t of m.members){
        meanX+=t.x;meanZ+=t.z;far=max(far,hypot(t.x-m.p.x,t.z-m.p.z))
     }
     choose(m.p.d.id,false,m.members);
     center(meanX/m.count,meanZ/m.count,max(s*1.7,min(18,min(w,h)*.38/max(far,1))));
   }else choose(m.p.d.id,false)
 }
 const fingers=new Map();
 let moved=false,first=null;
 const cursor=e=>{const b=panel.getBoundingClientRect();return {x:e.clientX-b.left,y:e.clientY-b.top}};
 const pair=()=>{
   const [a,b]=fingers.values();
   return b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2,len:max(4,hypot(b.x-a.x,b.y-a.y))}:a
 };
 panel.onpointerdown=e=>{
   if(e.button!==0||fingers.size>=2)return;
   e.preventDefault();
   const p=cursor(e);
   if(!fingers.size){first=p;moved=false}else moved=true;
   fingers.set(e.pointerId,p);
   try{panel.setPointerCapture(e.pointerId)}catch{}
 };
 panel.onpointermove=e=>{
   const p=cursor(e);
   if(!fingers.has(e.pointerId)){
     if(!fingers.size)panel.style.cursor=pointMode?'crosshair':hit(p.x,p.y)?'pointer':'grab';
     return
   }
   const a=pair();
   if(!moved&&hypot(first.x-p.x,first.y-p.y)<5)return;
   moved=true;fingers.set(e.pointerId,p);panel.style.cursor='grabbing';
   const b=pair();
   if(b.len)zoom(b.len/a.len,a.x,a.y);
   x-=(b.x-a.x)/s;z-=(b.y-a.y)/s;whole=false;
   bounds();schedule()
 };
 function finish(e){
   if(!fingers.has(e.pointerId))return;
   fingers.delete(e.pointerId);
   if(!fingers.size){
     const p=cursor(e);
     if(!moved&&e.type==='pointerup'&&hypot(p.x-first.x,p.y-first.y)<6)pick(p);
     panel.style.cursor=pointMode?'crosshair':'grab'
   }
 }
 panel.onpointerup=panel.onpointercancel=panel.onlostpointercapture=finish;
 panel.onwheel=e=>{
   e.preventDefault();e.stopPropagation();
   const p=cursor(e);
   zoom(exp(clamp(-e.deltaY*(e.deltaMode?.038:.0028),-.64,.64)),p.x,p.y)
 };
 panel.ondblclick=e=>{if(e.defaultPrevented||e.pointerType==='touch'||e.sourceCapabilities?.firesTouchEvents)return;const p=cursor(e);if(!hit(p.x,p.y))zoom(1.75,p.x,p.y)};
 $('mapPlus').onclick=()=>zoom(1.75);$('mapMinus').onclick=()=>zoom(1/1.75);
 $('mapLocate').onclick=()=>center();$('mapOverview').onclick=()=>whole?center():fitAll();
 function set(list,poi,plan,focus){
   if(focus)setPointMode(false);
   pool=list;choice=poi;route=plan;
   if(focus&&poi)center(poi.x,poi.z,max(s,defaultScale()));
   else draw()
 }
 const resize=new ResizeObserver(measure);resize.observe(panel);measure();
 function reveal(p){
   const b=panel.getBoundingClientRect();
   if(b.width!==w||b.height!==h)measure();
   // Keep the selected marker clear of edge controls when a drawer opens.
   const left=min(35,w*.2),right=w-min(65,w*.25),top=min(72,h*.32),bottom=h-min(55,h*.25);
   const dx=X(p.x)-clamp(X(p.x),left,right),dz=Z(p.z)-clamp(Z(p.z),top,bottom);
   if(!whole&&(dx||dz)){x+=dx/s;z+=dz/s;bounds();draw()}
 }
 function dispose(){clearLive();fare?.reset();resize.disconnect();cancelAnimationFrame(frameId);CDRoads.trimInk(192);fingers.clear()}
 return {set,zoom,draw,refreshLive,dispose,center,fitAll,reveal,get marks(){return visible},get view(){return {x,z,w,h,s,fit}}}
}
