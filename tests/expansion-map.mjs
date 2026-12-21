// Actual menu travel, route graph, vehicle inputs and mesh state in WebView2.
// This suite is injected into a temporary build, never into the game bundle.
import {build,pack,unpack} from '../build.mjs';
import {mkdtempSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
function exercise(){
 capturing=true;soundOn=false;
 const dt=1/60,n2=x=>round(x*100)/100;
 const searches=['海洋路68号','三利爱琴海','麓山大道二段199号','麓湖云树','雅州路78号','麓湖白玉台',
   '天府公园','兴康三街505号','蜀州路3333号','西部博览城','兴隆湖站东广场','中信湖畔书店','兴隆湖湿地公园','南湖梦幻岛','柏影公园'];
 const ids=[1630,1631,1632,1633,1634,1635,1637,1638,1639,1640,1641,1642,1643,1644,1645];
 const errors=[];
 let passed=0;
 function test(a,...label){if(a)passed++;else if(errors.length<24)errors.push(label)}
 const ret=data=>({passed,errors:errors.splice(0),data});
 function stream(x,z,y=3){
   CDRoads.update(x,z,y);let n=1;
   while(CDRoads.stats().queued&&n<150){CDRoads.update(x,z,y);n++}
   CDPlaces.update(x,z,y);
   return n
 }
 window.atlasTravel=()=>{
   beginGame(false,0,true);closeSheet(false);leaveLook(false);BasinRain.choose(1);setHour(13,true);
   AtlasPlaces.sync();const rows=[];
   for(const [i,id] of ids.entries()){
     const p=AtlasPlaces.site(id),name=searches[i];
     test(p===CDPlaces.marks.find(q=>q.id===id),'wrong site',id);
     openAtlas(id);
     if($('roadSearch').hidden)$('mapSearch').click();
     const field=$('roadName');
     if(id===1633){
       for(const alias of ['汉州路','汉洲路','汉洲路566号']){
         field.value=alias;field.dispatchEvent(new Event('input'));
         const found=$('roadMatches').querySelector('button span')?.textContent;
         test(found===(alias.endsWith('号')?p.name:'汉州路'),'road alias',alias,found)
       }
     }
     field.value=name;field.dispatchEvent(new Event('input'));
     const first=$('roadMatches').querySelector('button');
     test(first?.querySelector('span')?.textContent===p.name,'search',id,first?.textContent);
     first?.click();
     test(atlasChoice===id&&$('placeTitle').textContent===p.name&&!$('travelBtn').disabled,'select',name,atlasChoice);
     $('travelBtn').click();const {x,z,y}=player;
     test(abs(x-p.a)+abs(z-p.b)<.02&&!player.swim&&!player.fly&&player.ground,'warp',id,x,z);
     const n=stream(x,z,y);display(dt);
     const land=floorAt(x,y,z),ob=obAt(x,y+.03,z,.435,1.81);
     test(abs(land-y)<.22&&!overWater(x,z)&&!ob,'blocked',id,land,y,ob?.type);
     test(!CDRoads.stats().queued&&CDPlaces.stats().visible&&renderer.getContext().getError()===0,'render',id);
     const start={...courtStart},line=RouteLine.path(start,p),tail=line.pts.at(-1);
     const gap=tail?hypot(tail.x-p.a,tail.z-p.b):-1;
     test(tail&&line.pts.length>=3&&line.dist>hypot(x-start.x,z-start.z)*.87&&line.dist<40000&&gap<100,'route',id,line.dist,line.pts.length,gap);
     if(tail){
       const p0={x:tail.x,y:tail.y??0,z:tail.z},steps=ceil(gap/.205);
       let water=0,climb=0;
       for(let j=0;j<steps;j++){
         const y0=p0.y;cross(p0,(p.a-tail.x)/steps,(p.b-tail.z)/steps);p0.y=floorAt(p0.x,p0.y,p0.z);
         climb=max(climb,abs(y0-p0.y));if(overWater(p0.x,p0.z)&&p0.y<0)water++;
       }
       test(hypot(p0.x-x,p0.z-z)<.18&&climb<.48&&water===0,'last walk',id,p0.x,p0.z,climb,water)
     }
     rows.push([id,n2(x),n2(z),n,round(line.dist),line.pts.length,n2(gap),CDRoads.stats().buildings]);
   }
   return ret(rows)
 };
 window.shoreTests=()=>{
   const out=[];
   for(const l of SouthLakes.regions){
     const v=l.v,rows=[l.name,l.rings.length,0,0,0,0,0];
     let area=0,dryArea=0,center=null,big=0;
     for(const idx of [l.wet,l.dry]){
       const wet=idx===l.wet;
       for(let j=0;j<idx.length;j+=3){
         const [a,b,c]=[2*idx[j],2*idx[j+1],2*idx[j+2]];
         const x=(v[a]+v[b]+v[c])/3,z=(v[a+1]+v[b+1]+v[c+1])/3;
         const m=abs((v[a]-v[c])*(v[b+1]-v[c+1])-(v[b]-v[c])*(v[a+1]-v[c+1]))/2;
         if(wet)area+=m;else dryArea+=m;
         test(m>0&&(SouthLakes.at(x,z)===l)===wet,'centroid',l.name,x,z,m);
         rows[wet?2:3]++;
         if(!wet)continue;
         if(!CDRoads.water(x,z)){rows[4]++;test(CDRoads.onRoad(x,z,0)||CDRoads.nearest(x,z,0,25),'causeway',x,z);continue}
         const h=currentAt(x,z).h,g=groundAt(x,z,.1);
         test(h===seaDatum&&g<=h-.86&&overWater(x,z),'bed',l.name,x,z,h,g);
         if(hullInWater({x,y:h,z})){
           rows[5]++;
           if(m>big&&!obAt(x,h+.05,z,2.2,1.7)){big=m;center=[x,z]}
         }
       }
     }
     test(abs(area+dryArea-(l.X-l.x)*(l.Z-l.z))<.25,'area',l.name,area+dryArea,(l.X-l.x)*(l.Z-l.z));
     rows[6]=round(area);
     test(center&&area>20000,'empty water',l.name);
     if(center){
       const [x,z]=center,[X,Z,h]=floodLaunch(x,z);
       test(SouthLakes.has(X,Z)&&h===seaDatum&&hypot(x-X,z-Z)<12&&!obAt(X,h+.04,Z,1.02,1.54),'launch',l.name,x,z,X,Z,h);
       rows.push(n2(x),n2(z));
     }
     out.push(rows)
   }
   return ret(out)
 };
 function colourSeams(){
   // Compare opposing pixels just across each actual rim in the live
   // framebuffer. A height-only test cannot detect a clipped turf blend.
   BasinRain.choose(1);setHour(13,true);
   const gl=renderer.getContext(),cameras=[],l=CDTerrain.foot,r=CDTerrain.ridgeEast;
   const W=gl.drawingBufferWidth,H=gl.drawingBufferHeight,n=164;
   const sample=new Uint8Array(n*n*4);
   for(const [x,z,axis] of [[l,-540,0],[r,-102,0],[l+1145,CDTerrain.ridgeNorth,1],[l+1195,CDTerrain.ridgeSouth,1]]){
     stream(x,z,156);
     director={cam:V(x,156,z),tar:V(x,0,z-.01),fov:56,cinema:true};
     try{display(dt);display(dt)}finally{director=null}
     const a=new T.Vector3(x,0,z).project(camera);
     const u=round((1+a.x)*W/2)-n/2,v=round((1+a.y)*H/2)-n/2;
     gl.readPixels(u,v,n,n,gl.RGBA,gl.UNSIGNED_BYTE,sample);
     const step=axis?n:1,offset=axis?1:n;
     const gap=[],lit=[];
     for(let i=0;i<n;i++){
       const j=(i*offset+(n/2-3)*step)*4;
       let d=0;
       for(let k=0;k<3;k++)d+=abs(sample[j+k]-sample[j+20*step+k]);
       gap.push(d);lit.push(sample[j+1])
     }
     gap.sort((a,b)=>a-b);lit.sort((a,b)=>a-b);
     const median=gap[n/2],p90=gap[floor(.9*n)];
     cameras.push([x,z,u,v,median,p90,lit[n/2]]);
     test(u>=0&&v>=0&&u+n<=W&&v+n<=H&&gl.getError()===0,'colour sample off canvas',x,z,u,v);
     test(lit[n/2]>18&&median<23&&p90<48,'turf seam',x,z,median,p90,lit[n/2])
   }
   return cameras
 }
 window.sceneryEdges=()=>{
   const {foot,top,left,right,ridgeNorth:A,ridgeSouth:B,ridgeEast:R}=CDTerrain;
   // The old lake apron must not draw any mountain thumbnail in the
   // 348 px rotating HUD. The whole-region atlas draws the ridge once.
   const layers=[],inks=[],pen={drawImage(c,x,z,w,h){layers.push([x,z,w,h,c.width,c.height])},
     save(){},restore(){},stroke(stroke){inks.push(stroke)}};
   for(const z of [1576,1900,5200,15400,18880])Longquan.radar(pen,-535,z,250/.82);
   test(!layers.length&&!inks.length,'offscreen highlands on avenue',layers,inks.length);
   Longquan.radar(pen,441,2015,225);
   test(!layers.length&&!inks.length&&!Longquan.land(441,2015),'obsolete southern terrain',layers);
   Longquan.radar(pen,foot,CDTerrain.passZ,225);
   test(layers.length===1&&layers[0][0]===foot&&inks.length===2,'ridge alone',layers,inks.length);
   Longquan.radar(pen,2000,0,26000,18000);
   test(layers.length===2&&inks.length===4&&inks[0]===inks[3],'combined atlas',layers,inks.length);
   let rim=0,rays=0,high=0,maxLive=0,maxBytes=0,peakFrames=0;
   for(let z=A;z<=B;z+=4)for(const x of [foot,R]){
     const h=Longquan.ground(x,z);test(h===0,'ridge seam',x,z,h);rim++
   }
   for(let x=foot;x<=R;x+=4)for(const z of [A,B]){
     const h=Longquan.ground(x,z);test(h===0,'flank seam',x,z,h);rim++
   }
   for(let x=foot+24;x<R;x+=57)for(let z=A+7;z<B;z+=76){
     const h=Longquan.ground(x,z);high=max(high,h);
     if(h<16)continue;
     const hit=Longquan.ray(V(x,h+12,z),V(0,-1,0),15);
     test(hit&&abs(hit.p.y-h)<.1,'ridge ray',x,z,h,hit?.p?.y);rays++
   }
   const samples=[];
   for(const [x,z,tx,tz,k] of [[left+135,-3000,left-372,-3000,'visible'],[right-135,1700,right+370,1700,'eastVisible'],[300,top+135,300,top-310,'northVisible'],[left+110,top+110,left-485,top-485,'northVisible'],[right-110,top+110,right+485,top-485,'eastVisible'],[0,seaStart-95,0,seaStart+440,'sea']]){
     const n=stream(x,z,63),st=CDRoads.stats();maxBytes=max(maxBytes,st.bytes);peakFrames=max(peakFrames,n);
     maxLive=max(maxLive,st.near+st.mid+st.far);
     test(!st.queued&&st.bytes<128*1024*1024&&CDTerrain.inBounds(x,z),'leak',k,st.queued,st.bytes);
     Object.assign(player,{x,y:63,z,ground:false,fly:true});director={cam:V(x,63,z),tar:V(tx,38,tz),fov:69,cinema:true};
     try{display(dt);display(dt)}finally{director=null}
     const q=Horizon.report();
     test(renderer.getContext().getError()===0,'boundary webgl',k);
     if(k!=='sea')test(q[k]&&!CDTerrain.sea(x,z)&&!overWater(x,z),'missing edge',k,x,z,q[k]);
     else test(CDTerrain.sea(tx,tz)&&overWater(tx,tz)&&!CDTerrain.sea(x,z),'south shore',x,z);
     samples.push([k,n,n2(st.bytes/1048576),st.near,st.mid,st.far,renderer.info.render.triangles])
   }
   for(let x=left+4;x<right;x+=28){
     test(!CDTerrain.sea(x,seaStart-.01)&&CDTerrain.sea(x,seaStart)&&currentAt(x,seaStart+.02).h===seaDatum,'shoreline',x);
   }
   const h=Horizon.report();
   test(h.northFaces>60000&&h.eastFaces>60000&&h.tris>60000&&high>=300,'missing hills',h,high);
   const seams=colourSeams();
   return ret({seams,samples,rim,rays,high:n2(high),maxLive,maxBytes,peakFrames,faces:[h.tris,h.northFaces,h.eastFaces]})
 };
 window.swimBanks=()=>{
   const samples=[];
   for(const lake of [...SouthLakes.regions,{beach:718,lip:12},{beach:832,lip:0},{beach:1900,lip:0}]){
     // Include a 12 m sand spit, the shallow tidal shelf and a plain quay.
     let best=lake.rings?null:[lake.beach,seaStart+lake.lip,0,1],length=0;
     for(const ring of lake?.rings||[]){
       const v=lake.v;let i=ring.at(-1);
       for(const j of ring){
         const x=v[2*i],z=v[2*i+1],dx=v[2*j]-x,dz=v[2*j+1]-z,l=hypot(dx,dz);i=j;
         if(l<length||l<10)continue;
         const X=x+dx*.5,Z=z+dz*.5;
         for(const k of [-1,1]){
           const c=dz/l*k,t=-dx/l*k;
           let ok=true;
           for(let r=-10;r<=12;r+=.5){
             const u=X+c*r,w=Z+t*r;
             if(abs(r)>.1&&(overWater(u,w)!==(r>0)||r<0&&abs(floorAt(u,0,w))>.15||r>0&&groundAt(u,w)>-2.3||obAt(u,.04,w,1.08,1.95))){ok=false;break}
           }
           if(ok){length=l;best=[X,Z,c,t]}
         }
       }
     }
     const name=lake.name||'南湾 '+lake.beach;
     test(best,'no bank',name);if(!best)continue;
     const [x,z,dx,dz]=best;
     const d=()=>dx*(player.x-x)+dz*(player.z-z);
     stream(x,z);Object.assign(player,{x:x-4*dx,z:z-4*dz,y:.014,ground:true,fly:false,swim:false,depth:null,vy:0,vx:0,vz:0,a:atan2(dx,-dz)});
     let clock=0;const tick=()=>{sim+=dt;clock++;controlHero(dt)};
     pressed.clear();pressed.add('KeyW');
     for(let j=0;j<540&&d()<11;j++)tick();
     pressed.clear();for(let j=0;j<69;j++)tick();
     const waterY=player.y;
     test(player.swim&&abs(waterY-(seaDatum-.79))<.21&&d()>=9,'failed entry',name,d(),waterY,player.swim);
     pressed.add('KeyC');for(let j=0;j<13;j++)tick();
     pressed.clear();const low=player.y;
     test(low<waterY-.52,'failed dive',name,waterY,low);
     player.a+=PI;pressed.add('KeyW');pressed.add('Space');
     for(let j=0;j<480&&d()>-4;j++)tick();
     pressed.clear();for(let j=0;j<65;j++)tick();
     test(!player.swim&&player.ground&&abs(player.y)<(lake.lip?.36:.18)&&d()<=-3,'failed return',name,player.y,d(),player.swim,player.ground);
     samples.push([name,n2(x),n2(z),n2(waterY),n2(low),n2(player.y),n2(d()),clock])
   }
   return ret(samples)
 };
 window.bayRun=()=>{
   beginGame(true,1);closeSheet(false);leaveLook(false);setHour(13,true);
   const c=vehicle,g=guard;
   test(c.support===1&&overWater(c.x,c.z)&&hullInWater(c),'initial launch',c.x,c.y,c.z);
   const turns=[];let minY=100,maxY=-100,top=0,live=0,ticks=0,previous=0;
   for(;ticks<10500&&vehicle===c&&g.ringIndex<oceanPath.length;ticks++){
     const [x,z]=oceanPath[g.ringIndex],d=hypot(x-c.x,z-c.z),err=atan2(x-c.x,c.z-z)-c.a;
     const gap=atan2(sin(err),cos(err));
     pad.x=clamp((gap-RigRide.read(c).turn*.084)*2.34,-1,1);
     pad.y=-(abs(gap)>.86?.18:d<23?.55:1);
     sim+=dt;fleetTick(dt);ferryRun(dt);runEffects(dt);
     if(ticks%150===0){display(dt);live++}
     if(g.ringIndex>previous){previous=g.ringIndex;turns.push([previous,n2(c.trip),n2(c.hull)])}
     minY=min(minY,c.y);maxY=max(maxY,c.y);top=max(top,c.sp);
     test(overWater(c.x,c.z)&&c.y<.08&&c.y>seaDatum-.77,'lost boat',g.ringIndex,c.x,c.y,c.z);
   }
   pad.x=pad.y=0;
   test(g.ringIndex===12&&Number.isFinite(g.seaBest)&&vehicle===c&&top>24&&c.hull===c.hullMax,'bay time trial',g.ringIndex,n2(c.x),n2(c.z),c.hull,top);
   return ret({turns,top:n2(top),ticks,minY:n2(minY),maxY:n2(maxY),time:n2(g.seaBest),live})
 };
 window.islandLaunch=()=>{
   const results=[];
   for(const [x,dz] of [[188,282],[-158,283],[543,612],[312,1153],[-719,704],[-1287,388],[-1831,1067],[-2230,573],[-862,1310],[833,1352],[0,-4]]){
     const z=seaStart+dz;
     returnRig();guard.ready[1]=0;Object.assign(player,{x,z,y:terrainDeck(x,z)+.045,a:PI});gate='fleet';deploy(1);
     const c=vehicle;
     test(c?.support===1&&abs(c.y-seaDatum)<.36&&hullInWater(c)&&overWater(c.x,c.z)&&hypot(c.x-x,c.z-z)<242,'beached launch',x,z,c?.x,c?.y,c?.z);
     if(!c)continue;
     const gap=hypot(c.x-x,c.z-z);
     pad.y=-.7;
     for(let j=0;j<50;j++){sim+=dt;fleetTick(dt)}
     pad.y=0;
     test(vehicle===c&&c.hull===c.hullMax&&c.trip>5.52&&hullInWater(c),'jammed boat',x,z,n2(c.trip),n2(c.hull));
     results.push([x,dz,n2(gap),n2(c.trip)])
   }
   return ret(results)
 };
 window.testExpansion=k=>{try{return window[k]()}catch(e){return {errors:[String(e),e.stack?.slice(0,340)]}}}
}
const root=mkdtempSync(join(process.env.CWW_JOB_RUNTIME||tmpdir(),'expansion-map-'));
const html=unpack(build()).replace('\n})();</script>',()=>'\n('+exercise+')();\n})();</script>');
const page=join(root,'game.html'),script=join(root,'calls.txt');
const steps=process.argv.length>3?process.argv.slice(3):['atlasTravel','shoreTests','sceneryEdges','swimBanks','bayRun','islandLaunch'];
writeFileSync(page,pack(html));
writeFileSync(script,steps.map(k=>'testExpansion("'+k+'")').join('\n')+'\n');
const p=spawnSync(process.argv[2],[page,script,'1152','648',join(root,'profile')],{encoding:'utf8',windowsHide:true,timeout:400000});
if(p.error)throw p.error;
writeFileSync(join(root,'report.txt'),p.stdout+'\n'+p.stderr);
console.log(root,p.status,p.stderr.slice(-310));assert.equal(p.status,0);
const lines=p.stdout.trim().split(/\r?\n/);
assert.equal(lines.at(-1),'Check [[],0]');
const results=lines.slice(1,-1).map(s=>JSON.parse(s));assert.equal(results.length,steps.length);
for(const [i,row] of results.entries())console.log(steps[i],row?.passed,JSON.stringify(row?.errors)?.slice(0,355),JSON.stringify(row?.data)?.slice(0,780));
for(const [i,row] of results.entries())assert.ok(row?.passed&&!row.errors.length,steps[i]+' '+JSON.stringify(row?.errors)?.slice(0,390));
console.log('PASS',results.at(-1).passed,'checks');
