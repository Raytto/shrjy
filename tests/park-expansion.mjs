// Exercise the packed game in the real WebView2 host. No gameplay flags or
// fixtures are written to the source tree. Captures and metrics stay in temp.
import {build,pack,unpack} from '../build.mjs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {mkdtempSync,writeFileSync} from 'node:fs';
import {rm} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
const nHost=process.argv.indexOf('--host');
const host=process.argv[nHost>0?nHost+1:2];
assert.ok(host,'node tests/park-expansion.mjs --host path/to/previewHost.exe');
const dir=mkdtempSync(join(process.env.CWW_JOB_RUNTIME||tmpdir(),'park-expansion-'));
console.log(dir);
function exercise(){
 capturing=true;soundOn=false;
 const batches=[stat,pillars,greens,hills,farfield,street];
 window.startParkTour=()=>{
   beginGame(false,0,true);closeSheet(false);leaveLook(false);BasinRain.choose(1);
   mutedUI=true;syncUI();AtlasPlaces.sync();
   const palace=parcels.find(b=>b.kind==='royal');
   const issues=[],trees=parts.filter(o=>!o.dead&&o.type==='tree'&&o.y<6&&o.y>0);
   for(const t of trees)if(CenturyWorks.at(t.x,t.z))issues.push(['pit tree',t.x,t.z]);
   const newer=parcels.filter(b=>/^(银泰城 · |天府软件园 G|龙湖 · 世纪峰景|成达佳园|皇庭国际|环球时代中心)/.test(b.name));
   for(const b of newer){
     for(const t of trees){
       const dx=t.x-b.x,dz=t.z-b.z;
       if(abs(dx*b.co-dz*b.si)<b.w*.5-.76&&abs(dx*b.si+dz*b.co)<b.d*.5-.76)issues.push(['tree',b.name,t.x,t.z])
     }
     if(b.intimeFace!=null||/^龙湖 · 世纪峰景|^成达佳园/.test(b.name)){
       const f=streetSide(b,b.intimeFace??0);
       for(let j=-8;j<=8;j++){
         const [x,z]=worldPair(b,...f.pt(j,.44));
         if(ranStep(x,z))issues.push(['over road',b.name,x,z])
       }
       for(const p of parcels)if(p!==b&&!boxesClear(p,b,.4))issues.push(['overlap',b.name,p.name])
     }
   }
   return {height:palace.H,floors:palace.levels,parcels:newer.length,skylight:parts.filter(o=>o.intimeGlass).length,
     storage:batches.map(b=>[b.size,b.cap,b.loss]),panels:[facets.mesh.count,facets.cap],gl:renderer.getContext().getError(),issues}
 };
 window.visitPits=()=>{
   const faults=[],counts=[0,0],levels=[];
   // Check the actual slab quadtree, including cells cut by both slopes and the notch.
   function inspect(t){
      if(t.sub){t.sub.forEach(inspect);return}
      const {x,z,s,i}=t;
      for(let u=x+1;u<x+s;u+=2)for(let v=z+1;v<z+s;v+=2){
         const hole=!!CenturyWorks.at(u,v);
         counts[+hole]++;
         if(hole!==(i===-1)&&faults.length<12)faults.push(['soil',u,v,i])
      }
   }
   for(const t of slabRoot.values())if(t.x>=-1080&&t.x<=-630&&t.z>=-2100&&t.z<=-1710)inspect(t);
   for(const [x,z] of [[-844,-1820],[-696,-1880]])if(CenturyWorks.at(x,z)||groundAt(x,z)!==0)faults.push(['road',x,z]);
   for(const q of CenturyWorks.lots){
      const origin=CenturyWorks.south+5,p={x:q.door,y:0,z:origin};
      for(const dir of [-1,1]){
         for(let i=0;i<250;i++){
            const last=p.z;cross(p,0,dir*.2);p.y=floorAt(p.x,p.y,p.z);
            if(abs(p.z-last)<.19){faults.push(['stuck',i,dir,p.z]);break}
         }
         levels.push(round(1000*p.y)/1000);
         if(abs(p.z-(dir<0?origin-50:origin))>.1||abs(p.y-(dir<0?q.level:0))>.05)faults.push(['stair',q.door,dir,p.y,p.z])
      }
      for(const dx of [16,34,76]){
         const x=q.x+dx,z=origin-50,hit=scanRay(V(x,5,z),V(0,-1,0),28,false);
         if(paved(x,z)||hit?.o?.type!=='rock'||[hit?.p.y,groundAt(x,z),floorAt(x,q.level,z)].some(y=>!(abs(y-q.level)<.0001)))
           faults.push(['bottom',x,z,hit?.o?.type,hit?.p.y])
      }
   }
   return {counts,levels,faults}
 };
 window.enterParkDoors=()=>{
   const rows=[];
   function walk(b,k,W,D,start){
     const f=streetSide(b,k,W,D),[x,z]=worldPair(b,...f.pt(0,start)),a=b.rot+f.a;
     const p={x,y:floorAt(x,.09,z),z};
     for(let i=0;i<55;i++){
       cross(p,-sin(a)*.158,-cos(a)*.158);p.y=floorAt(p.x,p.y,p.z)
     }
     rows.push([b.name,k,round(100*hypot(p.x-x,p.z-z))/100])
   }
   for(const b of parcels){
     if(b.kind==='royal')for(const k of [0,1,2,3])walk(b,k,b.w*1.044,b.d*1.044,3.8);
     if(b.intimeFace!=null)walk(b,b.intimeFace,b.w,b.d,4);
     if(/^环球时代中心 [BCD] 座/.test(b.name))walk(b,b.name.includes('B')?1:b.name.includes('C')?3:0,b.w,b.d,3.95);
     if(/^龙湖 · 世纪峰景/.test(b.name))walk(b,0,b.w,b.d,6.67);
     if(/^成达佳园 · . 栋/.test(b.name))walk(b,0,b.w,b.d,4.3)
   }
   return rows
 };
 window.parkLook=(x,z,y,X,Z,Y,fov=60,time=13)=>{
   CDRoads.update(x,z,4);CDPlaces.update(x,z,y);
   Object.assign(player,{x,y:y-1.64,z,a:atan2(X-x,z-Z),fly:true,ground:false});setHour(time,true);
   director={cam:V(x,y,z),tar:V(X,Y,Z),fov,cinema:true};
   try{for(let j=0;j<3;j++)display(1/60)}finally{director=null}
   return {gl:renderer.getContext().getError(),draw:renderer.info.render.calls,tri:renderer.info.render.triangles,
      visible:stat.drawn.count,lost:batches.reduce((v,b)=>v+b.loss,0)}
 };
 window.parkLookAt=i=>{
   const d=i===12?districts.find(p=>p.retailWest):parkDestinations[i],{a,b,id,shot}=d;
   const frame=window.parkLook(...shot);
   const free=!obAt(a,.09,b,.49,1.87)&&groundAt(a,b)===0&&floorAt(a,.02,b)===0&&!ranStep(a,b);
   const clear=!obAt(shot[0],shot[2],shot[1],.28,.33)?.b;
   return {...frame,id,free,clear,listed:AtlasPlaces.site(id)===d}
 };
 window.hitRoyal=()=>{
   window.parkLook(-855,-1653,48,-864,-1655,47.84,56);
   const b=parcels.find(b=>b.kind==='royal'),f=streetSide(b,1),pitch=f.len/7;
   return [-.75,-1.79].map(u=>{
     const [x,z]=worldPair(b,...f.pt(u*pitch,3.68));
     const hit=scanRay(V(x,b.step*11.52,z),V(-b.co,0,b.si),7.12,false,true);
     if(hit?.o?.b!==b)return null;
     const start=rubble.length;
     smallHit(hit.o,hit.p);
     return {d:hit.d,level:hit.o.l,chips:rubble.slice(start).map(r=>[floor(r.id),r.material])}
   })
 };
 window.browsePark=()=>{
   Object.assign(player,courtStart,{fly:false,ground:true});
   mutedUI=false;syncUI();openAtlas(1800);
   const mistakes=[],routes=[];
   const row=id=>$('siteRows').querySelector('[data-site="'+id+'"]');
   for(const filter of [1,2]){
     $('atlasTabs').querySelector('[data-filter="'+filter+'"]').click();
     for(const d of parkDestinations){
       const btn=row(d.id);btn?.click();
       if(!btn||btn.hidden||atlasChoice!==d.id||$('placeTitle').textContent!==d.name)mistakes.push([filter,d.id]);
       if(filter===2){
         const line=RouteLine.path(player,d),tail=line.pts.at(-1);
         const gap=tail?hypot(tail.x-d.a,tail.z-d.b):-1;
         // Road routing stops at the centre line. Walk in from the
         // arrival-side lane so a divided avenue's median is never crossed.
         const r=tail?.edge?.r||tail?.road;
         const offset=min(gap*.92,r?.kind==='avenue'?26:(r?.width||0)*.45);
         const x=tail?mix(tail.x,d.a,offset/gap):0,z=tail?mix(tail.z,d.b,offset/gap):0;
         const p={x,z,y:floorAt(x,.02,z)},steps=ceil((gap-offset)/.205);
         for(let i=0;i<steps;i++){
            cross(p,(d.a-x)/steps,(d.b-z)/steps);
            p.y=floorAt(p.x,p.y,p.z)
         }
         const error=hypot(p.x-d.a,p.z-d.b);
         routes.push([d.id,line.pts.length,round(line.dist),round(gap),steps,round(100*error)/100]);
         if(!tail||!Number.isFinite(line.dist)||line.pts.length<2||gap>100||error>.15)mistakes.push(['route',d.id])
       }
     }
   }
   return {total:parkDestinations.length,mistakes,routes}
 };
 window.parkSearch=()=>{
   const searches=[['成都 香奈广场',1803],['香奈广场',1803],['香奈',1803],['成都市香奈广场',1803],
     ['OGC',1804],['ogc国际',1804],['成都 ogc国际中心',1804],['成都市 O g C',1804],
     ['花样年香年广场',1803],['香年广场',1803],['易上·OCG国际中心',1804],['OCG国际中心',1804],['中国石油',1805],
     ['皇庭国际A座',11],['皇庭国际C座',1802],['吉泰五路88号',1803],['天府四街158号',1804],['升华路6号',1805]];
   const mistakes=[];
   for(const [term,id] of searches){
      if($('roadSearch').hidden)$('mapSearch').click();
      const field=$('roadName');
      field.value=term;field.dispatchEvent(new Event('input'));
      const first=$('roadMatches').querySelector('button');
      const title=AtlasPlaces.site(id).name;
      const label=AtlasPlaces.label(AtlasPlaces.get(id).kind);
      if(first?.querySelector('span')?.textContent!==title||!first.querySelector('small')?.textContent.startsWith(label+' · '))
         mistakes.push([term,'name',first?.textContent]);
      first?.click();
      if(atlasChoice!==id||$('placeTitle').textContent!==title)mistakes.push([term,atlasChoice])
   }
   $('mapSearch').click();const field=$('roadName');field.value='OGC';field.dispatchEvent(new Event('input'));
   return {queries:searches.length,mistakes}
 };
 window.parkWarp=()=>{
   $('roadClose').click();
   const mistakes=[],canvas=document.createElement('canvas');
   canvas.width=canvas.height=350;
   const g=canvas.getContext('2d');
   for(const d of parkDestinations){
     if(gate!=='map')openAtlas(d.id);
     const point=AtlasPlaces.get(d.id);
     $('siteRows').querySelector('[data-site="'+d.id+'"]').click();
     $('pinBtn').click();
     const radar=AtlasMarks.mini(g,d.a,d.b,0,1.3);
     if(pin!==d.id||!radar?.some(m=>m.p===point&&m.selected))mistakes.push([d.id,'pin']);
     openAtlas(d.id);
     if(d.id===1808){
       $('canFly').click();
       if(gate!=='photo'||viewer.index!==d.id)mistakes.push([d.id,'postcard']);
       $('postVisit').click()
     }else $('travelBtn').click();
     if(gate||pin!==-1||!player.ground||player.swim||hypot(player.x-d.a,player.z-d.b)>.12||
         obAt(player.x,player.y+.06,player.z,.4,1.79)||lastArrival!==d.id)
       mistakes.push([d.id,'landing',gate,pin,lastArrival,player.x,player.z]);
   }
   return {trips:parkDestinations.length,gl:renderer.getContext().getError(),mistakes}
 }
}
const html=unpack(build()).replace('\n})();</script>',()=>'\n('+exercise+')();\n})();</script>');
const page=join(dir,'park.html'),steps=join(dir,'steps.txt'),profile=join(dir,'profile');
const grab=name=>':grab '+join(dir,name+'.png');
const sequence=['startParkTour()','visitPits()','enterParkDoors()'];
for(let i=0;i<13;i++)sequence.push('parkLookAt('+i+')',grab(i===12?'intime':String(1800+i)));
const views=[
 ['gate',-846,-1656,2.4,-864,-1657,6.6,74],
 ['square',-886,-1492,7,-887,-1658,78,67],
 ['middle',-818,-1661,64,-886,-1658,62,49],
 ['clock',-852,-1647,190,-885,-1658,188,49],
 ['arch',-1048,-1606,2.5,-988,-1591,27,79],
 ['night',-857,-1529,47,-884,-1658,64,76,19.1],
 ['entrance',-1766,-138,3,-1738,-133,10,59]
];
for(const [k,...params] of views)sequence.push('parkLook('+params.join(',')+')',grab(k));
sequence.push('hitRoyal()',grab('impact'),'browsePark()',grab('atlas'),'parkSearch()',grab('search'),'parkWarp()',grab('arrival'));
writeFileSync(page,pack(html));writeFileSync(steps,sequence.join('\n'));
try{
 const proc=spawnSync(host,[page,steps,'1088','612',profile],{encoding:'utf8',windowsHide:true,timeout:300000,maxBuffer:4000000});
 if(proc.error)throw proc.error;
 writeFileSync(join(dir,'log.txt'),proc.stdout+'\n'+proc.stderr);
 assert.equal(proc.status,0,proc.stderr+' '+proc.stdout.slice(-500));
 const raw=proc.stdout.trim().split(/\r?\n/);
 assert.equal(raw.at(-1),'Check [[],0]');
 const out=raw.slice(1,-1).map(JSON.parse);
 const stats=out.shift(),pits=out.shift(),doors=out.shift(),trips=out.pop(),search=out.pop(),atlas=out.pop(),hits=out.pop();
 assert.equal(stats.gl,0);assert.equal(stats.height,208.15);assert.equal(stats.floors,41);assert.equal(stats.skylight,36);
 for(const [size,cap,lost] of stats.storage)assert.ok(size<=cap&&lost===0,JSON.stringify(stats.storage));
 assert.ok(stats.panels[0]>36&&stats.panels[0]<stats.panels[1]);
 assert.deepEqual(stats.issues,[]);assert.deepEqual(pits.faults,[]);assert.deepEqual(pits.levels,[-10.4,0,-12.4,0]);
 assert.ok(pits.counts[0]>30000&&pits.counts[1]>11000);
 assert.equal(doors.length,43);assert.deepEqual(doors.filter(d=>d[2]<8.6),[]);
 assert.equal(out.length,13+views.length);
 for(const frame of out)assert.ok(frame.visible>0&&frame.gl===0&&frame.lost===0&&
     (!('id' in frame)||frame.free&&frame.clear&&frame.listed),JSON.stringify(frame));
 assert.deepEqual(out.slice(0,12).map(s=>s.id),Array.from({length:12},(_,i)=>1800+i));
 assert.equal(atlas.total,12);assert.deepEqual(atlas.mistakes,[],JSON.stringify(atlas));
 assert.deepEqual(search,{queries:18,mistakes:[]});
 assert.deepEqual(trips,{trips:12,gl:0,mistakes:[]});
 for(const [i,[tex,kind]] of [[669,'glass'],[48,'stone']].entries()){
   const hit=hits[i];
   assert.ok(hit&&hit.level===11&&hit.chips.length>0&&hit.chips.every(([t,m])=>tex===t&&kind===m),JSON.stringify(hits))
 }
 assert.ok(hits[0].d-hits[1].d>1.25);
 const range=k=>[Math.min(...out.map(s=>s[k])),Math.max(...out.map(s=>s[k]))];
 console.log('PASS',JSON.stringify({stats,pits,doors:doors.length,views:out.length,draw:range('draw'),tri:range('tri'),visible:range('visible'),atlas,search,trips,hits}))
}finally{await rm(profile,{recursive:true,force:true,maxRetries:8,retryDelay:225})}
