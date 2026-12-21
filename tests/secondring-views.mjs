// node tests/secondring-views.mjs <previewHost.exe>. Real local WebView2; injected
// views, real map controls, ordinary movement and shared street collisions.
import {build,pack,unpack} from '../build.mjs';
import {mkdtempSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';

function exercise(){
 capturing=true;soundOn=false;
 const safe=fn=>(...args)=>{try{return fn(...args)}catch(e){return {error:e.message,where:e.stack?.slice(0,230)}}};
 const P=CDPlaces,R=CDRoads,errors=[];
 const mark=id=>P.marks.find(d=>d.id===id),site=id=>P.sites.find(s=>s.avenue===(id===1699?98:id-1599));
 const num=a=>Math.round(a*100)/100;
 function at(s,x,z,y=0){return V(s.x+x*s.c-z*s.t,y,s.z+z*s.c+x*s.t)}
 function loc(s,p=player){return [num((p.x-s.x)*s.c+(p.z-s.z)*s.t),num((p.z-s.z)*s.c-(p.x-s.x)*s.t),num(p.y)]}
 function check(b,k){if(!b)errors.push(k)}
 function warm(q){
   shadowDirty=reflectDirty=true;let i=0;
   do{R.update(q.x,q.z,q.y);i++}while(R.stats().queued&&i<180);
   P.update(q.x,q.z,q.y)
 }
 function ready(id){
   if(gate)closeSheet(false);
   guard.tripCD=0;guard.touring=true;guard.nextIn=null;guard.learn=false;
   mouseMode=false;mutedUI=true;syncUI();setHour(12.8,true)
 }
 window.ringStart=safe((touch=false)=>{
   beginGame(false,0,true);closeSheet(false);leaveLook(false);BasinRain.choose(1);
   touchUI=touch;modeCam=0;ready(0);adjustBudget(touch?1:3,'landmark shots',true);
   return {stage:'start',touchUI,tier:budget.tier,viewport:[innerWidth,innerHeight],houses:houses.length,info:P.stats()}
 });
 window.ringSee=safe((id,word)=>{
   const m=mark(id),s=site(id);
   ready(id);Object.assign(player,courtStart,{ground:true,swim:false,fly:false,vx:0,vy:0,vz:0});
   RouteLine.reset();mutedUI=false;syncUI();
   openAtlas();$('mapSearch').click();
   const field=$('roadName');field.value=word;field.dispatchEvent(new Event('input',{bubbles:true}));
   const button=$('roadMatches').querySelector('button'),name=button?.querySelector('span')?.textContent;
   check(name===m.name,'search '+id+' '+word+' -> '+name);button?.click();
   const title=$('placeTitle').textContent;check(title===m.name,'select '+id+' '+title);
   const line=RouteLine.path(player,m),end=line.pts.at(-1),last=end?num(hypot(end.x-m.a,end.z-m.b)):null;
   $('pinBtn').click();const tagged=pin===id;check(tagged,'pin '+id);
   openAtlas();check($('placeTitle').textContent===m.name,'pin lost '+id);
   $('travelBtn').click();warm(player);display(.016);display(.016);
   const landed=hypot(player.x-m.a,player.z-m.b)<.1&&!gate&&!paused;
   check(landed,'travel '+id);
   // RouteLine.stroke draws a dashed walk from the last road node to the pin.
   check(line.pts.length>1&&Number.isFinite(last)&&Number.isFinite(line.dist)&&line.dist>last,'nav '+id+' '+last);
   return {stage:'navigation',id,word,name,tagged,landed,last,pts:line.pts.length,dist:num(line.dist),arrival:loc(s)}
 });
 window.ringEntry=safe((id,walk=0)=>{
   const m=mark(id),s=site(id);
   ready(id);warm({x:m.a,y:m.feet,z:m.b});
   Object.assign(player,{x:m.a,y:m.feet,z:m.b,a:m.yaw,p:m.pitch,ground:true,swim:false,fly:false,step:0,speed:0,vx:0,vy:0,vz:0});
   warm(player);display(.016);
   const spot=obAt(m.a,m.feet,m.b,.55,1.84,.25),wet=R.water(m.a,m.b),road=R.onRoad(m.a,m.b),y=floorAt(m.a,m.feet,m.b);
   const room=!spot&&!wet&&abs(y-m.feet)<.34;
   check(room,'blocked '+id+' '+[spot?.type,spot?.b?.name,wet,y]);let exits=0;
   for(let i=0;i<12;i++){
     const a=TAU*i/12,q={x:m.a,y:m.feet,z:m.b};
     for(let n=0;n<30;n++){cross(q,.21*cos(a),.21*sin(a));q.y=floorAt(q.x,q.y,q.z)}
     if(hypot(q.x-m.a,q.z-m.b)>6)exits++
   }
   const start=loc(s);
   if(walk){
     pressed.clear();pressed.add('KeyW');
     for(let i=0;i<walk;i++)controlHero(1/60);
     pressed.clear();display(.016)
   }
   return {stage:'entry',id,room,exits,wet:!!wet,road:!!road,start,walk:loc(s),moved:num(hypot(player.x-m.a,player.z-m.b))}
 });
 window.ringWalk=safe((id,waypoints)=>{
   const s=site(id),p=at(s,...waypoints[0]);let maxRise=0,peak=p.y,steps=0,failed='';
   for(let i=1;i<waypoints.length;i++){
     const [x,z,h]=waypoints[i],to=at(s,x,z,h),from=V(p.x,p.y,p.z);
     const count=Math.ceil(hypot(to.x-from.x,to.z-from.z)/.135);
     for(let j=1;j<=count;j++){
       const t=j/count,X=from.x*(1-t)+to.x*t,Z=from.z*(1-t)+to.z*t,last=p.y;
       cross(p,X-p.x,Z-p.z);p.y=floorAt(p.x,p.y,p.z);steps++;
       maxRise=max(maxRise,abs(last-p.y));peak=max(peak,p.y);
       if(abs(last-p.y)>.47||hypot(p.x-X,p.z-Z)>.185){
         failed='step '+i+' '+loc(s,p)+' -> '+waypoints[i]+' diff '+num(last-p.y);break
       }
     }
     if(failed)break;
     if(abs(h-p.y)>.33){failed='height '+i+' '+loc(s,p)+' -> '+waypoints[i];break}
   }
   check(!failed,'walk '+id+' '+failed);
   return {stage:'walk',id,steps,maxRise:num(maxRise),peak:num(peak),end:loc(s,p),failed}
 });
 window.ringLoop=safe(()=>{
   const s=site(1693),u=-43.8,v=-18.4,r=24.85;
   const p=at(s,u,v-r,.11);let maxRise=0,maxError=0,peak=0,stalls=0;
   function go(x,z,y){
     const q=at(s,x,z,y),last=p.y;
     cross(p,q.x-p.x,q.z-p.z);p.y=floorAt(p.x,p.y,p.z);
     const err=hypot(q.x-p.x,q.y-p.y,q.z-p.z);
     maxError=max(maxError,err);maxRise=max(maxRise,abs(last-p.y));peak=max(peak,p.y);
     if(err>.475)stalls++
   }
   for(let i=1;i<=1500;i++){
     const a=TAU*i/1000;
     go(u+r*sin(a),v-r*cos(a),.11+5.57*(.5-.5*cos(a)))
   }
   for(let j=1;j<=390;j++){
     const z=v+r+j*.16;
     go(u,z,5.68*clamp((63.46-z)/12.32))
   }
   check(!stalls&&maxRise<.42&&abs(peak-5.68)<.06&&p.y<.3,'loop '+[maxRise,peak,maxError,stalls,p.y]);
   return {stage:'walkway',steps:1890,maxRise:num(maxRise),peak:num(peak),end:loc(s,p),maxError:num(maxError),stalls}
 });
 window.ringPhoto=safe((id,time,view)=>{
   const d=mark(id),s=site(id);
   let [x,z,y,X,Z,Y,fov]=d.shot;
   if(view){
     const from=at(s,view[0],view[1],view[2]),to=at(s,view[3],view[4],view[5]);
     x=from.x;z=from.z;y=from.y;X=to.x;Z=to.z;Y=to.y;fov=view[6]
   }
   ready(id);GameTips.reset();setHour(time,true);
   Object.assign(player,{x,z,y:y-1.64,a:atan2(X-x,z-Z),fly:true,ground:false});
   warm(player);
   const ray=V(X-x,Y-y,Z-z),dist=ray.length(),before=performance.now();
   director={cam:V(x,y,z),tar:V(X,Y,Z),fov,cinema:true};
   try{display(1/60);display(1/60)}finally{director=null}
   const cost=performance.now()-before,hit=scanRay(V(x,y,z),ray.normalize(),dist+30,false);
   const render=renderer.info.render,gl=renderer.getContext().getError();check(gl===0,'GL '+gl+' '+id);
   return {stage:'shot',id,time,key:view?'street':'sky',gl,cost:num(cost),ratio:num((hit?.d||dist)/dist),type:hit?.o?.b?.name||hit?.o?.type,tri:render.triangles,calls:render.calls}
 });
 // Actual client debris and wall-removal functions. Strike packets are
 // injected locally and the clock advances deterministically. No backend.
 let probe;
 window.ringDamage=safe((id,stage,record)=>{
   const rn=RubbleNet,tick=dt=>{sim+=dt;rn.tick(dt)};
   if(!stage){
     const s=site(id),t=s.plots[0],b=t.lots[0],key=b.key;
     rn.reset();tick(.002);ready(id);
     let frame;
     const m=mark(id);Object.assign(player,{x:m.a,y:m.feet,z:m.b,fly:false,ground:true});warm(player);
     for(const v of b.skins){
       const to=V(v.x+v.ux*v.w*.5,v.y+v.dy*.5+.31*(v.h0+v.h1),v.z+v.uz*v.w*.5);
       const dir=V(-v.nx,0,-v.nz);
       const from=to.clone().addScaledVector(dir,-2.6),hit=P.ray(from,dir,7);
       if(hit?.o.parcel!==b)continue;
       const sceneHit=scanRay(from,dir,7,false);
       if(!frame||sceneHit?.o?.parcel===b)frame={from,dir,hit,world:sceneHit?.o?.parcel===b};
       if(frame.world)break
     }
     if(!frame)throw Error('no facing wall '+key);
     const meshes=[[t.mesh,b],[t.close,b.near]].filter(p=>p[0]).map(([m,q])=>{
       const a=m.geometry.attributes.position.array;
       return {a,snapshot:a.slice(),lo:q.begin,hi:q.end}
     });
     probe={key,b,t,...frame,meshes,count:0};
     camera.position.copy(frame.from);
   }
   const {key,b,t,from,dir,hit,world,meshes}=probe;
   const can=()=>P.ray(from,dir,7)?.o?.parcel===b;
   const same=(full=false)=>meshes.every(({a,snapshot,lo,hi})=>{
     for(let i=0;i<a.length;i++)if((full||i<lo||i>=hi)&&a[i]!==snapshot[i])return false;
     return true
   });
   if(stage===1){
     check(can()&&smallHit(hit.o,hit.p,1)&&!b.down,key+' small hit');
     for(let k=0;k<=Math.ceil(b.limit/8)+1&&!b.down;k++)rn.lotHit(b,hit.p,8);
     tick(.002);
     probe.count=rn.stats().lots.sheets;
     check(b.down&&!can()&&probe.count&&same()&&!same(true),key+' blast '+probe.count)
   }
   if(stage===2)for(let i=0;i<26;i++)tick(.028);
   if(stage===3){tick(7);tick(.21)}
   if(record){
     const [x,z,y,X,Z,Y,fov]=mark(id).shot;
     director={cam:V(x,y,z),tar:V(X,Y,Z),fov,cinema:true};
     try{display(.016);display(.016)}finally{director=null}
   }
   if(stage===3){
     const end=rn.stats(),volume=end.volume;
     check(!can()&&same()&&volume>0&&!end.lots.sheets&&!end.lots.animationBytes,key+' clear debris');
     rn.reset();const restored=can()&&same(true)&&!rn.stats().volume;
     check(restored,key+' restore');
     return {stage:'damage',id,key,world,sheets:probe.count,volume:num(volume),restored}
   }
   return {stage:'pulse',id,step:stage}
 });
 window.ringDone=()=>({stage:'end',errors})
}
const word={1687:'交子金融广场',1688:'交子金融科技中心',1689:'成都交易所大厦',1690:'奥克斯广场',1691:'OPPO大厦',1692:'中交国际中心',1693:'成都超算中心',1694:'火车北站',1695:'成都ICC',1696:'杜甫草堂',1697:'武侯祠',1698:'宽窄巷子',1699:'锦里古街'};
const near={
 1687:[-96.5,-1.83,3.24,-63,0,10.82,68],1688:[-94,8.3,3.5,-54,8,7,61],
 1689:[-49,51,4.2,-22,18,14,65],1690:[-51,-73,3.4,-46,-51,9,61],
 1691:[-51,4,4.2,-13,0,16,65],1692:[-61,19,3.1,-23,9,9,63],1693:[-65,-49,5,-43,-19,11,64],
 1694:[17,162,6,0,110,19.1,58],1695:[-80,-89.1,2.39,-58,-77,8.34,62],
 1696:[-132.3,18.9,2.65,-125.8,5.9,2.71,65],
 1697:[68,161,2.12,68,145,4.36,61],1698:[143,-27,2.11,113,-27,3.13,58],1699:[135.1,150.2,2.16,126,135.2,4,59]
};
const root=mkdtempSync(join(process.env.CWW_JOB_RUNTIME||tmpdir(),'secondring-'));
const page=join(root,'game.html'),script=join(root,'calls.txt');
const html=unpack(build()).replace('\n})();</script>',()=> '\n('+exercise.toString()+')();\n})();</script>');
writeFileSync(page,pack(html));console.log(root);
const args=process.argv.slice(3),has=f=>args.includes('--'+f);
const query=args.find(v=>v.startsWith('--ids='))?.slice(6);
const ids=(query?query.split(','):Object.keys(word)).map(Number);
const commands=['ringStart('+has('touch')+')'];
function shot(id,kind,time,eye){
 commands.push('ringPhoto('+id+','+time+','+JSON.stringify(eye||null)+')',':wait 96',':grab '+join(root,id+'-'+kind+'.png'))
}
for(const id of ids){
 if(has('damage')){
   const record=id===1693;
   for(let j=0;j<=3;j++){
     commands.push('ringDamage('+id+','+j+','+record+')');
     if(record)commands.push(':wait 80',':grab '+join(root,id+'-damage-'+j+'.png'))
   }
   continue
 }
 if(!has('skip-ui'))commands.push('ringSee('+id+','+JSON.stringify(word[id])+')');
 commands.push('ringEntry('+id+',480)');
 if(id===1693)commands.push('ringLoop()');
 if(id===1697)commands.push('ringWalk(1697,[[68,156,.04],[70.05,85,0],[74.2,32,0],[75.6,9.7,0],[75.9,-22.2,0],[79,-66,0],[79,-75,0]])');
 if(id===1698){
   const routes=[
     [[152,-26.33],[143,-26.6],[-171.9,-35.8],[-221,-34.4]],
     [[141.6,37.3],[105.9,41.9],[-28.8,36.8],[-221,35.1]],
     [[104.1,95],[104.1,86.1],[-220,77.7]],
     ...[54.32,-58.6,-146.2].map(x=>[[x,-35.8+.0292*(x+171.9)],[x,77.4+.02587*(x+232.2)]])
   ];
   for(const path of routes)commands.push('ringWalk(1698,'+JSON.stringify(path.map(([x,z])=>[x,z,.04]))+')')
 }
 if(id===1699)commands.push('ringWalk(1699,[[135.1,150.2,.04],[123.6,131.1,0],[128.5,-21.8,0],[114.2,-34.9,0],[106.3,-47.9,0],[108.7,-102,0],[107.3,-152,0]])');
 if(id===1696){
   const path=[[0,81,.05],[0,45,.05],[1.24,39,.05],[1.24,20,.05],[0,12,.05],[0,-31,.05]]
     .map(([x,z,h])=>[-110.2+x*Math.cos(.539)-z*Math.sin(.539),-17.9+z*Math.cos(.539)+x*Math.sin(.539),h]);
   commands.push('ringWalk(1696,'+JSON.stringify(path.concat(path.slice(0,-1).reverse()))+')')
 }
 if(id===1695)commands.push('ringWalk(1695,[[-62.4,-89.32,.05],[-62.4,-18.47,.05],[-62.4,46,.05]])');
 if(id===1694)for(const k of [-1,1]){
   const path=[[0,139,.05],[0,112,0],[k*15,112,0],[k*15,85,10.8],[k*15,36,10.8],[k*122,36,10.8],[k*122,0,10.8],[k*172,0,10.8]];
   commands.push('ringWalk('+id+','+JSON.stringify(path.concat(path.slice(0,-1).reverse()))+')')
 }
 if(!has('skip-shots')){
   shot(id,'sky',13.9);
   if(!has('sky'))shot(id,'near',14,near[id]);
   if(has('night'))shot(id,'night',21.1);
   if(has('inside')&&id===1698){
     shot(id,'court',13.5,[122,-27,1.8,129.6,-35.2,2.6,71]);
     shot(id,'narrow',17.2,[102,42.1,2.5,79,40,3.3,68])
   }
   if(has('inside')&&id===1697)shot(id,'temple',13.2,[75,56,2,74,32,5,57]);
   if(has('inside')&&id===1699)shot(id,'lane',19.65,[122,119,2,126,93,4,68]);
   if(has('inside')&&id===1696){
     shot(id,'thatched',13.5,[-61.4,-49.3,2.3,-57.9,-65.1,2.6,70]);
     shot(id,'west',13.5,[-155,53,18.4,-119,0,3.7,57])
   }
   if(has('inside')&&id===1695)shot(id,'mall',13.5,[-61,-37,2,-62,-10,7.7,67]);
   if(has('inside')&&id===1694){
     shot(id,'stairs',13.5,[3,118,2,11,84,10.6,70]);
     shot(id,'hall',13.5,[-16,79,12.65,-1,23,21,69]);
     shot(id,'garden',13.5,[181,8,12,125,30,18,74])
   }
 }
}
commands.push('ringDone()');
writeFileSync(script,commands.join('\n')+'\n');
const p=spawnSync(process.argv[2],[page,script,...(has('touch')?['844','390']:['1280','720']),join(root,'profile')],{encoding:'utf8',windowsHide:true,timeout:184000});
if(p.error)throw p.error;
writeFileSync(join(root,'report.txt'),p.stdout+'\n'+p.stderr);
const lines=p.stdout.trim().split(/\r?\n/),rows=lines.filter(s=>s.startsWith('{')).map(s=>JSON.parse(s));
for(const q of rows)if(q.stage!=='pulse'&&(q.stage!=='shot'||q.gl||q.ratio<.75))console.log(JSON.stringify(q));
assert.equal(p.status,0,p.stderr.slice(-300));assert.equal(lines.at(-1),'Check [[],0]');
assert.ok(rows.every(q=>!q.error));assert.equal(rows.at(-1)?.stage,'end');assert.deepEqual(rows.at(-1).errors,[]);
if(has('damage'))assert.equal(rows.filter(q=>q.stage==='damage'&&q.restored).length,ids.length);
else assert.equal(rows.filter(q=>q.stage==='entry'&&q.exits>=3&&q.moved>=4).length,ids.length);
