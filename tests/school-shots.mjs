// Third-person Wenmiao camera positions in local metres. --street runs
// normal pedestrian and traffic simulation at the gate in a fresh session.
// node tests/school-shots.mjs path/to/previewHost.exe [--verify] [--details]
import assert from 'node:assert/strict';
import {captureCampus} from './school-camera.mjs';

function walk(){
  const s=CDPlaces.sites.find(d=>d.avenue===69);
  const point=([u,v,h=.05])=>V(s.x+s.c*u-s.t*v,h,s.z+s.c*v+s.t*u);
  const local=()=>[s.c*(player.x-s.x)+s.t*(player.z-s.z),s.c*(player.z-s.z)-s.t*(player.x-s.x),player.y];
  const traces=[];
  const key=down=>dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code:'KeyW',bubbles:true,cancelable:true}));
  director=null;mutedUI=false;
  if(guard.rushMode)toggleRampage(false);
  guard.touring=true;guard.nextIn=null;guard.learn=false;
  setHour(15,true);
  function follow(name,start,...nodes){
    const a=point(start),path=[];
    Object.assign(player,{x:a.x,z:a.z,y:a.y,p:-.052,ground:true,swim:false,fly:false,vx:0,vy:0,vz:0,speed:0});
    CDRoads.update(a.x,a.z,a.y);CDPlaces.update(a.x,a.z,a.y);
    let peak=0,miss=0;
    for(const xy of nodes){
      const b=point(xy),dx=b.x-player.x,dz=b.z-player.z;
      player.a=atan2(dx,-dz);
      key(true);
      const frames=Math.round(hypot(dx,dz)/.03);
      for(let i=0;i<frames;i++){simulate(1/60);peak=max(peak,player.y)}
      key(false);for(let i=0;i<12;i++)simulate(1/60);
      const [x,z,y]=local();
      path.push([x,z,y].map(n=>+n.toFixed(3)));
      miss=max(miss,hypot(x-xy[0],z-xy[1]));
      if(miss>.8)break
    }
    traces.push({name,path,peak,miss,ground:player.ground})
  }
  for(const side of [-1,1]){
    const z=6.33+side*10.57,Z=6.33+side*5.23;
    follow('terrace-'+side,[46,z],[40.04,z],[40.04,Z],[36.5,Z]);
    follow('reverse-'+side,[36.5,Z],[40.04,Z],[40.04,z],[46,z])
  }
  follow('gallery',[37,6.21],[32.08,5.98],[3.1,4.57]);
  return {tag:'walk',traces,gl:renderer.getContext().getError()}
}

const contact=process.argv.includes('--contact');
const group=process.argv.find(x=>x.startsWith('--group='))?.slice(8).split(',');
const verify=process.argv.includes('--verify');
const street=process.argv.includes('--street');
const shots=[];
function take(name,...args){
  if(group&&!group.some(id=>name.startsWith(id)))return;
  shots.push([name,...args])
}
if(street){
  assert(!group,'street observation needs the full time sequence');
  for(const [name,seconds] of [['west',9],['west-walk',3],['east',3],['east-walk',3],['oncoming',15],['oncoming-walk',6]]){
    const target=name.startsWith('west')?[4,103.3,2.1]:[70,103.3,1.86];
    take(name,[41.3,98.28,0],target,9.56,false,seconds)
  }
}else{
  take('track',[97.3,49.9,0],[26.1,-20,0.17],15+37.1/60);
  take('gate',[41.36,99.44,0],[41.84,89.08,3.05],4+57.1/60);
  take('gate-morning',[40.72,99.91,0],[41.33,89.08,3.41],8.04);
  if(process.argv.includes('--details')||process.argv.includes('--porch')){
    // Cross the street for the pair of trees and the full green roof.
    // On the return, face the visitor sitting by the west column.
    take('porch-pair',[39.97,106.32,0],[39.48,88.92,3.67],14.76);
    take('porch-noon',[42.88,105.64,0],[39.09,89.24,3.54],14.16);
    take('porch-west',[37.66,105.52,0],[39.35,89.37,3.54],15.67);
    take('porch-seat',[39.80,98.42,0],[38.10,92.41,2.67],14.61,true);
    take('porch-phone',[37.10,96.80,0],[38.1,92.52,1.68],11.03,false,4);
    take('porch-eaves',[40.22,99.49,0],[39.65,89.08,4.36],14.49);
  }
  // Normal right-button framing, with the player's HUD and aiming reticle.
  take('towers',[88.45,-2.38,0],[31.75,6.3,10.51],10.13,true);
  take('cheer',[-11.89,-15.34,14.74],[2.65,14.6,9.2],13.236);
  take('shuttle',[-45.42,-45.74,0],[-76.67,-75.24,1.72],10.01);
  take('hall',[-117.61,-111.9,0],[-119.32,-95.82,4.83],15.23);
  if(contact||process.argv.includes('--details')){
    take('stone',[41.27,80.13,0],[41.21,73.25,1.86],9.7);
    take('tear',[-11.89,-15.34,14.74],[-1.9,-14.31,16.02],13.074);
    take('yard',[-4.99,5.1,0],[-3,-15.71,9.02],12.72);
    take('outside',[60,13.7,0],[-3,0,10.34],12+40/60);
  }
  if(contact){
    take('court-alt',[-44.94,-79.51,0],[-76.62,-54.46,3.2],10.56);
    take('hall-gate',[-118.88,-117.1,0],[-119.51,-95.62,5.73],15.31);
    take('cheer-alt',[-11.37,-15.21,14.74],[2.64,14.16,9.81],12.77);
    take('towers-alt',[88.45,-1.85,0],[31.75,5.3,10],9.86,true);
  }
}
const {frames,walkResult}=captureCampus('school',69,shots,verify?walk:null);
for(const row of frames){
  if(/^(cheer|tear|yard|outside)/.test(row.tag)){
    assert(row.batches.some(([name,n])=>name.endsWith('书页')&&n>1200));
    assert.equal(row.batches.filter(([k])=>k.endsWith('吼楼')).reduce((v,b)=>v+b[1],0),320);
    if(row.tag==='outside')assert.match(row.caption,/高考加油|金榜题名/);
    else assert.equal(row.caption,'','inside the building');
  }
  if(row.tag==='track')assert.match(row.geo,/30\.6541°N\s+104\.0563°E/);
  if(row.tag.startsWith('porch-')){
    const [u,v]=row.from;
    assert.ok(Math.abs(u-41.3)<4.3&&v>=96&&v<=107&&row.id===69,'Wenmiao gate approach '+row.tag);
    assert.match(row.geo,/30\.65\d{2}°N\s+104\.05\d{2}°E/);
    assert.equal(row.aim,row.tag==='porch-seat')
  }else if(!street&&!row.tag.startsWith('gate'))assert.equal(row.place,'石室中学（四中）',row.tag+' address');
  if(row.tag.startsWith('gate'))assert.match(row.geo,/30\.6540°N\s+104\.0556°E/);
  if(row.tag==='towers')assert(row.aim&&Math.abs(row.fov-42)<.01);
  if(row.tag==='cheer')assert(Math.abs(row.world[1]-14.74)<.01,'fifth-floor gallery');
}
if(street){
  const moved={walkers:new Set(),vehicles:new Set()},direction=new Set();
  for(const [i,row] of frames.entries()){
    const state=row.street;
    assert(state.active<=state.capacity,'pedestrian budget exceeded');
    for(const key of Object.keys(moved))for(const o of state[key]){
      const prev=frames[i-1]?.street[key].find(q=>q.id===o.id);
      if(!prev||Math.hypot(o.x-prev.x,o.z-prev.z)<(key==='walkers'?1:5))continue;
      if(key==='vehicles')direction.add(o.reverse);
      if(o.inView&&prev.inView)moved[key].add(o.id)
    }
  }
  assert(moved.walkers.size&&moved.vehicles.size,'street movement within view');
  assert.equal(direction.size,2,'vehicles travelling in both directions');
  console.log('PASS Wenmiao street',moved.walkers.size,'walkers,',moved.vehicles.size,'vehicles')
}
if(verify){
  const q=walkResult;
  assert.equal(q.gl,0);assert.equal(q.traces.length,5);
  for(const t of q.traces){
    assert(t.miss<.8&&t.ground&&t.peak>(t.name==='gallery'?.55:1.52)&&t.path.at(-1)[2]<.3,JSON.stringify(t));
    console.log('PASS',t.name,'peak',t.peak,'miss',t.miss.toFixed(3));
  }
}
