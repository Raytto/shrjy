 // Coarse paths at city scale. At street scale only visible tiles are read,
 // with the same metre widths as the 3D mesh and strokes for raised decks.
 let atlasInk=null,atlasShore;
 const tones=['#f8c170','#f4d488','#a2c2cd','#88adb9','#6f919f','#597983','#526e78'];
 function paths(lines,overview,rank=4){
   const buckets=new Map();
   for(const l of lines){
     if(l.k===-2||overview&&l.k>rank)continue;
     const layer=l.k<0?-1:l.y<-.08?0:l.y>.67?2:1;
     const width=l.k<0?round(l.half/5)*10:overview?[16,13,11,8,6][l.k]:round(l.half*2);
     const key=layer*10000+(7-l.k)*100+width;
     let b=buckets.get(key);
     if(!b)buckets.set(key,b={path:new Path2D(),key,layer,k:l.k,width:max(2,width)});
     if(overview){
       // Keep an individual stroke bounded even in a full-city overview.
       if(b.n===1024){(b.parts??=[]).push(b.path);b.path=new Path2D();b.n=0}
       b.n=(b.n||0)+1
     }
     b.path.moveTo(l.a[0],l.a[1]);b.path.lineTo(l.b[0],l.b[1])
   }
   return [...buckets.values()].sort((a,b)=>a.key-b.key)
 }
 function overviewPaths(x,z,rx,rz,scale){
   // A 448 m cell owns the midpoint. Endpoints are at most another
   // quarter cell away. Leave room for river widths and screen-space caps.
   const margin=tileSpan+2/scale,u=rx+margin,v=rz+margin;
   const rank=scale<.016?2:scale<.031?3:4,p=atlasInk;
   if(p&&p.rank===rank&&p.w<=u*2&&p.h<=v*2&&
       abs(p.x-x)+u<=p.w&&abs(p.z-z)+v<=p.h)return p.rows;
   const w=u*1.25,h=v*1.25;
   function* nearby(){
     for(const t of tiles.values())if(abs(t.x-x)<=w&&abs(t.z-z)<=h)yield* t.lines;
     // Baked shorelines keep their survey addresses outside street cells.
     for(const l of atlasShore??=segments.filter(l=>l.shore))
       if(abs(l.x-x)<=w&&abs(l.z-z)<=h)yield l
   }
   const rows=paths(nearby(),true,rank);
   atlasInk={x,z,w,h,rank,rows};
   return rows
 }
 // The street and atlas share outlines, never the lifetime of a 3-D lot.
 // A zoomed-out city may cover > 1,000 cells; avoid loading collision grids
 // or evicting the same visible paths on every pan.
 const remoteInk=new Map();
 // Road tiles and centre lines live for the whole trip. On phones only
 // keep street and garden paths around the atlas and the rotating radar. Both
 // can draw in the same frame, even when kilometres apart. One spare cell
 // absorbs small pans, turns and zooms without rebuilding the same paths.
 const streetInk=mobileRoads?new Set():null;
 let atlasWindow=null,radarWindow=null;
 function trimStreets(){
   const near=(t,v)=>v&&t.i>=v.left-1&&t.i<=v.right+1&&t.j>=v.top-1&&t.j<=v.bottom+1;
   for(const t of streetInk)if(!near(t,radarWindow)&&!near(t,atlasWindow)){
     t.paths=null;
     if(t.pocketPath)t.pocketPath=null;
     streetInk.delete(t)
   }
 }
 function streetWindow(atlas,left,right,top,bottom){
   const old=atlas?atlasWindow:radarWindow;
   if(old&&old.left===left&&old.right===right&&old.top===top&&old.bottom===bottom)return;
   const view={left,right,top,bottom};
   if(atlas)atlasWindow=view;else radarWindow=view;
   if(old)trimStreets()
 }
 function traceLot(path,b){
   if(!b.rings){
     const u=b.w*b.co,v=b.w*b.si,r=-b.d*b.si,s=b.d*b.co;
     path.moveTo(b.x-u-r,b.z-v-s);path.lineTo(b.x+u-r,b.z+v-s);
     path.lineTo(b.x+u+r,b.z+v+s);path.lineTo(b.x-u+r,b.z-v+s);
     path.closePath();return
   }
   for(const loop of b.rings){
     path.moveTo(loop[0][0],loop[0][1]);
     for(let k=1;k<loop.length;k++)path.lineTo(loop[k][0],loop[k][1]);
     path.closePath()
   }
 }
 function plotInk(t,live,grade,down){
   const paths=[];
   const add=b=>{
     if(b.down||places().schools?.replaced?.(b.key))return;
     if(down?.has(b.key||'l'+floor(b.x/32)+'.'+floor(b.z/32)))return;
     traceLot(paths[grade?grade(b):0]??=new Path2D(),b)
   };
   if(live)for(const b of t.lots)add(b);
   else{
     if(t.footprints)Survey.decode(t.footprints,add);
     if(t.replaced!==1)seedLots(t,add)
   }
   return grade?paths:paths[0]
 }
 function trimInk(limit,closed=false){
   if(closed){
     atlasInk=null;
     if(atlasWindow){atlasWindow=null;trimStreets()}
   }
   while(remoteInk.size>limit)remoteInk.delete(remoteInk.keys().next().value)
 }
 function buildingLayer(g,x,z,rx,rz,alpha,repaint,style){
   if(!(alpha>0))return;
   const pending=[],margin=350;
   const pages=globalThis.parkDistricts;
   if(pages&&repaint&&max(rx,rz)<5600)pages.map(x,z,max(rx,rz)+margin,repaint);
   let seen=0,damage;
   // Keep geometry independent of the palette. Toggling the legend
   // reuses the warm tile paths in the atlas and in the rotating HUD.
   const grade=style?.lotGrade,colours=style?.palette;
   g.save();g.globalAlpha*=alpha;
   function fill(paths){
     if(!paths)return;
     if(!grade){g.fillStyle='#778e99';g.fill(paths);return}
     for(let i=0;i<paths.length;i++)if(paths[i]){
       g.fillStyle=colours?.[i]||'#778e99';g.fill(paths[i])
     }
   }
   function fallen(k){
     if(!damage){
       damage=new Map();
       if(typeof RubbleNet!=='undefined')RubbleNet.schoolDamage?.(j=>{
         const v=j.lot;
         if(v?.down&&typeof v.k==='number'){
           if(!damage.has(v.k))damage.set(v.k,new Set());
           damage.get(v.k).add(j.k)
         }
       })
     }
     return damage.get(k)
   }
   for(let i=floor((x-rx-margin)/tileSpan);i<=floor((x+rx+margin)/tileSpan);i++)
    for(let j=floor((z-rz-margin)/tileSpan);j<=floor((z+rz+margin)/tileSpan);j++){
      const k=id(i,j),t=tiles.get(k);
      if(!t||(!t.footprints&&t.replaced===1))continue;
      if(pages&&!t.built&&t.footprints&&!remoteInk.has(k)&&!pages.loaded(i,j))continue;
      // Never store a damaged path as an intact one. Unstreamed lots
      // keep the same damage address until repair releases the job.
      const down=t.built?null:fallen(k);
      if(down||t.built&&t.lots.some(b=>b.down)){fill(plotInk(t,t.built,grade,down));continue}
      seen++;
      if(remoteInk.has(k)){
        const path=remoteInk.get(k);
        remoteInk.delete(k);remoteInk.set(k,path);
        fill(path)
      }else if(t.built||!repaint){
        const path=plotInk(t,!!t.built,grade);
        remoteInk.set(k,path);fill(path)
      }else pending.push(t)
    }
   if(pending.length){
     // Paint the centre first and yield between groups of cold cells. The
     // atlas already cancels its scheduled frame on close or orientation change.
     const priority=t=>max(abs(t.x-x)/rx,abs(t.z-z)/rz);
     pending.sort((a,b)=>priority(a)-priority(b));
     const stop=performance.now()+7;
     for(let i=0;i<pending.length;i++){
       if(i&&performance.now()>stop){repaint();break}
       const t=pending[i],path=plotInk(t,false,grade);
       remoteInk.set(t.key,path);fill(path)
     }
   }
   trimInk(max(repaint?512:192,seen+48));g.restore()
 }
 function drawMap(g,x,z,scale,w,h,alpha=scale>.38?1:0,repaint=null){
   if(!ready)return;
   g.save();g.lineJoin=g.lineCap='round';
   const rx=w*.5/scale,rz=h*.5/scale;
   const overview=scale<.103;
   function stroke(path,parts){
     if(parts)for(const p of parts)g.stroke(p);
     g.stroke(path)
   }
   function paint(rows){
     for(const {k,width,path,layer,parts} of rows){
       g.lineWidth=max(width,(k<0?1.6:k===0?1.34:k===1?1.05:k===2?.71:.52)/scale);
       if(layer===0)g.setLineDash([5/scale,3/scale]);
       if(layer===2&&scale>=.082){
         const a=g.lineWidth;g.lineWidth+=max(1.1,1.8/scale);g.strokeStyle='#203b45';stroke(path,parts);g.lineWidth=a
       }
       g.strokeStyle=k<0?'#287f9c':layer===0?'#738998':layer===2&&k<3?'#ffbf64':tones[k];stroke(path,parts);
       if(layer===0)g.setLineDash([])
     }
   }
   const style=typeof AtlasAreas==='undefined'?null:AtlasAreas,ink=style?.detailed;
   const margin=scale>.38?350:155;
   const left=floor((x-rx-margin)/tileSpan),right=floor((x+rx+margin)/tileSpan);
   const top=floor((z-rz-margin)/tileSpan),bottom=floor((z+rz+margin)/tileSpan);
   if(scale>=.08){
     if(streetInk)streetWindow(repaint,left,right,top,bottom);
     PocketGardens.map(g,x,z,rx,rz,scale,streetInk)
   }
   buildingLayer(g,x,z,rx,rz,alpha,repaint,style);
   style?.landmarks?.(g,x,z,rx,rz,alpha,places().sites);
   places().schools?.drawMap?.(g,x,z,rx,rz,alpha,ink);
   places().parkMap?.(g,x,z,rx,rz,alpha,ink);
   places().wenMap?.(g,x,z,rx,rz,alpha,ink);
   for(const area of places().extras||[])area.drawMap(g,x,z,rx,rz,alpha,ink);
   if(overview)paint(overviewPaths(x,z,rx,rz,scale));
   else{
     for(let i=left;i<=right;i++)for(let j=top;j<=bottom;j++){
       const t=tiles.get(id(i,j));if(!t)continue;
       if(!t.paths){t.paths=paths(t.lines,false);streetInk?.add(t)}
       paint(t.paths)
     }
   }
     if(typeof JinjiangBoats!=='undefined')JinjiangBoats.chart(g,x,z,scale,rx,rz,!!repaint);
   g.restore()
 }
 function names(g,x,z,scale,w,h){
   if(!ready||scale<.027)return;
   const swunMapRoads=new Set(['大件路文星段','民大路','民大路辅道','西南民族大学隧道','西航港大道中二段','机场南四路','机场东二路','团结路','航枢大道']);
   const used=[],seen=new Set(),rx=w*.5/scale,rz=h*.5/scale;
   g.save();g.lineJoin='round';g.font='600 11px "Microsoft YaHei UI",sans-serif';g.textAlign='center';g.textBaseline='middle';
   g.strokeStyle='#172b39';g.lineWidth=3.4;
   for(let i=floor((x-rx-100)/tileSpan);i<=floor((x+rx+100)/tileSpan);i++)
   for(let j=floor((z-rz-100)/tileSpan);j<=floor((z+rz+100)/tileSpan);j++){
     const t=tiles.get(id(i,j));if(!t)continue;
     for(const l of t.lines){
       if(l.k>4||l.k>=2&&scale<.064||l.k>=3&&scale<.172||l.r.link||l.len*scale<13&&scale>.2)continue;
       const n=displayName(l.r.name);if(!n||seen.has(n)||n.length>13)continue;
       const text=globalThis.parkLanguage?.en&&typeof UI!=='undefined'&&swunMapRoads.has(n)?(UI.swunText?UI.swunText(n):UI.text(n)):n;
       const u=(l.x-x)*scale+w*.5,v=(l.z-z)*scale+h*.5;
       if(u<66||v<52||u>w-64||v>h-56||used.some(p=>abs(u-p[0])<108&&abs(v-p[1])<47))continue;
       seen.add(n);used.push([u,v]);
       g.fillStyle=l.k<0?'#8decfc':l.k<2?'#ffda8a':'#cce2e9';
       g.strokeText(text,u,v);g.fillText(text,u,v)
     }
   }
   g.restore()
 }
 // Wenmiao's map pin is by the front gate, beyond the normal 106 m
 // label radius for the rear classrooms. Use the mapped school boundary
 // for the extra reach, leaving alleys and the adjoining shops alone.
 function inWenmiao(x,z){
   const s=places().sites.find(b=>b.avenue===69);
   return !!campusPoint(x,z,s,s?.school?.border)
 }
 function campusPoint(x,z,s,b){
   if(!b)return null;
   const dx=x-s.x,dz=z-s.z,u=dx*s.c+dz*s.t,v=dz*s.c-dx*s.t;
   let inside=false;
   for(let i=0,j=b.length-1;i<b.length;j=i++){
     const [a,c]=b[i],[A,C]=b[j];
     if((c>v)!==(C>v)&&u<a+(A-a)*(v-c)/(C-c))inside=!inside
   }
   return inside?{u,v}:null
 }
 // The main hall pin doesn't cover the ginkgo avenue or the northern
 // lecture buildings. Use the same polygon as the campus
 // map. A nearby road, an underpass or the other campus keeps its name.
 function qingshuiLabel(x,z,y){
   const s=places().sites.find(b=>b.avenue===83);
   const p=campusPoint(x,z,s,s?.uestc?.border);
   if(!p)return '';
   const en=!!globalThis.parkLanguage?.en;
   if(y<18&&p.u>=82&&p.u<=112&&p.v>=-526&&p.v<=10)
     return en?'Qingshuihe · Ginkgo Avenue':'清水河校区 · 银杏大道';
   if(p.v< -605&&p.v> -836&&p.u>1&&p.u<220)return en?'Qingshuihe · Pinxue Hall':'清水河校区 · 品学楼';
   if(p.v< -897&&p.v> -1210&&p.u> -200&&p.u<222)return en?'Qingshuihe · Student Village':'清水河校区 · 学生生活区';
   return en?'UESTC · Qingshuihe':'电子科技大学 · 清水河'
 }
 function where(x,z,y=0,heading){
   if(!ready||!CDTerrain.metro(x,y,z))return '';
   if(Number.isFinite(heading)){
     const label=driverRoad(x,z,y,heading);
     if(label)return label
   }
   let spot=null,d=178;
   for(const m of places().marks){
     const v=hypot(m.x-x,m.z-z);
     if(m.id>=1780&&m.id<=1789)continue;
     if(m.id===1647&&v<295&&y>-.36&&y<31&&!inTube(x,y,z)&&inWenmiao(x,z))return m.short;
     if(m.id===1682&&v<1650&&y>-.36&&y<60&&!inTube(x,y,z)){
       const label=qingshuiLabel(x,z,y);
       if(label)return label
     }
     if(v<d){spot=m;d=v}
   }
   if(spot&&d<106&&!inTube(x,y,z))return spot.short;
   const bank=huayangRiver.label(x,z,y);
   if(bank)return bank;
   if(water(x,z)&&y<.15&&!inTube(x,y,z))return SouthLakes.at(x,z)?.name||'成都 · 滨水绿道';
   const p=nearest(x,z,y>46?null:y,124,s=>!!s.r.name);
   if(!p)return x< -10600&&z< -17500?'郫都 · 成都西北':x>12400?'龙泉驿 · 城东':z< -20000?'城北 · 成都平原':'成都 · 城区';
   const tunnel=inTube(x,y,z)&&!p.s.r.name.includes('隧道')&&!p.s.r.name.includes('地下')&&!p.s.r.name.includes('下穿');
   return displayName(p.s.r.name)+(tunnel?' · 下穿':'')+(p.s.r.link&&!p.s.r.name.includes('匝道')?' · 匝道':'')
 }
 function* destinations(){
   // Choose a real through lane rather than a point between paired decks.
   const sites=[
    ['天府立交','三环路 × 天府大道 · 四叶形匝道',-738,-6290,/天府大道北段/,580,11],
    ['人南立交','二环高架南段 · 平行匝道与快速公交道',-810,-8778,/二环高架路/,580,11],
    ['双桥子立交','二环东段 · 越过双桂路和原二环桥的四层立交',3320,-11308,/二环高架路/,670,12],
    ['营门口立交','二环西北段 · 俯看交织的匝道',-3497,-16355,/二环高架路/,620,14],
    ['成温高架','向西接日月大道 · 进入城西',-5150,-14274,/成温高架/,540,10],
    ['凤凰山高架','跨城北的高架走廊',450,-19920,/凤凰山高架/,570,12],
    ['绕城高速 · 南段','沿 G4202 向东或向西行驶',-3485,-3400,/四环路南段/,740,9],
    ['绕城高速 · 北段','G4202 · 城北远眺',450,-26110,/四环路北段/,720,6],
    ['红星路下穿','穿行春熙路商圈的地下通道',393,-12558,/红星路.*下穿/,420,-7.6],
    ['天府广场下穿','横贯广场北侧的东西向隧道',-665,-12967,/天府广场下穿/,490,-7.6],
    ['东安湖隧道','龙泉驿 · 东部下穿通道',16600,-5770,/东安湖隧道/,570,-7.5],
    ['龙泉驿 · 驿都大道','东安湖以南的东西向主路',15350,-3450,/驿都大道|成龙大道|驿都/,600,0],
    ['天府大道 · 南行','沿主路穿过华阳、麓湖与兴隆湖西岸',-530,2450,/天府大道南段/,620,0,1],
    ['天府大道 · 北行','沿主路从科学城返回软件园',-292,16500,/天府大道南二段/,590,0,-1],
    ['麓湖 · 天府大道','南向主路跨过湖汊',-346,9170,/天府大道南一段/,650,0,1],
    ['兴隆湖 · 西岸','天府大道南二段 · 湖畔直路',-318,15790,/天府大道南二段/,650,0,1],
    ['南湾回转道','从海风之门前掉头，沿天府大道北行',-498,seaStart-255,/天府大道南三段/,430,0,-1],
    ['江家立交 · 蓉遵高速','G4215 · 绕城以南，沿利州大道东侧南行',3210,-2050,/蓉遵高速/,650,8,1],
    ['龙泉山西麓 · G318','经龙泉驿、欧鹏大道接入盘山公路',19660,-1394,/沪聂线/,460,0],
    ['天府机场高速 · 白沙枢纽','S3 · 筑蓉高速成都段，往东南穿过白沙枢纽',12200,7810,/筑蓉高速|天府机场高速/,620,15,1],
    ['成简快速通道','G319 · 由成龙大道向东穿山，前往天府国际赛道',17400,1050,/成简快速通道/,560,7],
    ['龙泉湖立交 · 厦蓉高速','G76 · 经龙泉湖连接线前往成简快速通道',27641,3050,/厦蓉高速/,590,0,1],
    ['洛带古镇 · 三峨街','由成洛路转入槐树北街，经玉带街抵达古镇南口',23512,-10789,/三峨街/,450,0],
    ['龙泉驿 · 车城东七路','沿汽车产业园向南，经成龙大道前往新兴',16322,4,/车城东七路/,620,0],
    ['龙泉山北麓 · 沿山街','公园路二段以东的山脚老店',21210,-3020,/沿山街/,340,0],
    ['郫都 · 郫筒','老郫县 · 从望丛中路穿过城区',-17251,-28085,/望丛中路/,490,0],
    ['郫县西站 · 成灌西路','成都西北 · 从城西进出郫筒',-18595,-31110,/成灌西路/,460,0],
    ['龙湖时代天街 · 天润路','电子科大西侧 · 沿天润路逛商业街',-14609,-23248,/天润路/,410,0],
    ['成都二绕 · 六环路西段','SA2 · 西段主线',-35304,-16861,/六环路西段/,640,0],
    ['成都二绕 · 六环路北段','SA2 · 北段主线',-776,-42138,/六环路北段/,640,0],
    ['成都二绕 · 六环路东段','SA2 · 东段主线',31713,-16239,/六环路东段/,640,0],
    ['成都二绕 · 六环路南段','SA2 · 南段主线',213,21133,/六环路南段/,640,0],
    ['城西 · 尚石路','温江方向的街道',-30363,-17230,/尚石路/,410,0],
    ['城北 · 碑花路','二绕北段以南',-1161,-39723,/碑花路/,410,0],
    ['城东 · 新长仁路','二绕东段以西',28238,-14794,/新长仁路/,410,0],
    ['城南 · 天府大道南三段','沿天府大道穿过二绕',-320,21588,/天府大道南三段/,440,0]
   ];
   // The first collision query for a site also populates its surrounding
   // lots. Budget one site at a time and publish a complete set of stops.
   const stops=[];
   for(const [i,site] of sites.entries()){
     yield;
     let [name,hint,x,z,rx,d,h,dir=0]=site;
     // Local destinations may sit on a tertiary street. The main road
     // index deliberately excludes that class, including Sane Street.
     const includeLocal=i>=21;
     let score=1e9,hit=null;
     function consider(s){
       if(s.k<0||s.k>(includeLocal?4:3)||s.r.link||dir&&dir*s.si<=0||!rx.test(s.r.name))return;
       const k=(s.x-x)**2+(s.z-z)**2+500*(h-s.y)**2;
       if(k>score||k===score&&(!hit||s.netIndex>=hit.netIndex)||h<0&&max(s.y,s.y+s.dy)>-5.86)return;
       const u=strip(s,s.len*.5,0,s.y+s.dy*.5);
       if(blocked(u[0],u[1]+.05,u[2],.5,1.9,.28))return;
       score=k;hit=s
     }
     // Each lane belongs to the cell holding its midpoint. Beyond the
     // nine cells below, even a perfect deck has squared error >= span².
     // Preserve the original stable tie order at symmetric junctions.
     const a0=floor(x/tileSpan),b0=floor(z/tileSpan);
     for(let a=a0-1;a<=a0+1;a++)for(let b=b0-1;b<=b0+1;b++){
       const t=tiles.get(id(a,b));
       if(t)for(const s of t.lines)consider(s)
     }
     if(score>=tileSpan*tileSpan)for(const s of includeLocal?segments:axes)consider(s);
     if(!hit)continue;
     const s=hit,y=s.y+s.dy*.5,angle=atan2(s.co,-s.si);
     const a=s.x,b=s.z;
     if(i>4){x=a;z=b}
     stops.push({id:i<12?1700+i:i<28?1751+(i-12):80000000+(i-28),local:true,cityLandmark:true,roadStop:true,name,short:name,
       x:a,z:b,a,b,feet:y+.062,yaw:angle,pitch:-.08,h:y+1.5,hint,
       shot:[a+d*.33,b+d*.49,d*.67,x,z,y,54]})
   }
   marks.push(...stops)
 }
