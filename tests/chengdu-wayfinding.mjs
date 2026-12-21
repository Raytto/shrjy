// CPU audit of every secondary/primary street, gantry and tunnel sign.
// A separate WebView2 regression (chengdu-drive.mjs lights) checks that
// the same phase and stop line survive cross-district fleet handover.
import assert from 'node:assert/strict';
import {onlineRoads,report} from './chengdu-fixture.mjs';
const R=await onlineRoads();
const {strip,fine,cell,height,along,nearCurve,signalStreet,signals,signalSpeed,facePoint,connectAt,driverRoad,bearing,axialStops}=R.qa;
const {abs,round,atan2,hypot,min,max,sign}=Math;
const count={gantries:0,directional:0,unique:0,axis:0,north:0,south:0,left:0,right:0,bore:0,distinctExits:0,
  signals:0,approaches:0,red:0,green:0,amber:0,screen:0,signInLane:0,lampInLane:0,duplicates:0,wrongWay:0};
const rows=[],sheets=new Set(),exits=new Set(),poles=[];
function issue(key,s,...data){
  count[key]++;rows.push([key,s.netIndex,s.r.id,s.r.name,...data])
}
function checkPost(s,x,y,z,key){
 const q=fine.get(cell(x,z));assert.ok(q);
 for(const m of q.ways){
   if(m===s||m.r.kind==='pedestrian'||!nearCurve(m,x,z,.16))continue;
   const h=height(m,x,z),u=along(m,x,z);
   if(u<0||u>m.len||h<y-.55||h>y+1.35)continue;
   issue(key,s,m.netIndex,round(x*100)/100,round(z*100)/100,h,y);break
 }
}
for(const s of R.axes){
 if(s.board!==undefined){
   count.gantries++;
   assert.ok(Number.isInteger(s.board)&&s.board>=0&&s.board<256);
   if(!s.sign?.bore)checkPost(s,...strip(s,s.len*.5,s.half+.21,s.y+s.dy*.5),'signInLane')
 }
 if(s.sign){
   const {chip,title,turn,axis,bore,target,from,dist}=s.sign;
   count.directional++;sheets.add(s.board);
   if(s.sign.turnback||s.sign.service){
     assert.equal(s.r.name,s.sign.turnback?'回转车道':'剑南大道辅道');
     count.special=(count.special||0)+1
   }else if(axis){
     count.axis++;count[s.si<0?'north':'south']++;
     const marker=axialStops.find(p=>p[1]===title);
     if(!marker||chip!==bearing(s.co,s.si)||(marker[0]-s.z)*s.si<0)issue('wrongWay',s,title,chip)
   }else if(bore){
     count.bore++;assert.ok(s.y< -5.7&&s.y+s.dy< -5.7);
     assert.ok(title.endsWith(' '+bearing(s.co,s.si)))
   }else{
     count[turn===-1?'left':'right']++;
     assert.ok(dist>32&&dist<216&&chip==='出口');
     const a=R.segments[from],b=R.segments[target],main=connectAt(a,false,false);
     assert.ok(b.r.link&&main.length===1&&connectAt(a,false,true).includes(b));
     exits.add(b.netIndex);
     if(sign(main[0].co*b.si-main[0].si*b.co)!==turn)issue('wrongWay',s,from,target,title)
   }
 }
 if(!signalStreet(s))continue;
 count.approaches++;
 for(const l of signals(s)){
   count.signals++;
   const [x,y,z]=facePoint(s,l,l.edge,0);
   assert.ok(l.dir===1||!s.r.oneway);
   assert.ok(!s.y&&!s.dy&&!s.r.link);
   assert.ok(l.stop>0&&l.stop<s.len);
   checkPost(s,x,y,z,'lampInLane');
   if(poles.some(p=>hypot(x-p.x,z-p.z)<.28))issue('duplicates',s,x,z);
   poles.push({x,z});
   if(hypot(x+1410,z+12951)<50)count.screen++;
   if(l.dir!==1||l.stop<11)continue;
   const actor={sp:6,def:{d:4}},lane={s,u:l.stop-10},next=()=>null;
   for(const [name,t,stop] of [['green',4,false],['amber',16.8,true],['red',27,true]]){
     const value=signalSpeed(actor,lane,next,(t+44-l.shift)%44);
     assert.equal(Number.isFinite(value),stop,[s.netIndex,name,t,value].join(' '));
     count[name]++
   }
 }
}
count.unique=sheets.size;count.distinctExits=exits.size;
const expected=[
 [93488,/北.*天府大道高架/],[93877,/西.*南三环路高架/],
 [95463,/北.*人民南路高架/],[96039,/东.*人南匝道/],
 [104622,/北.*东城根上街下穿/],[104793,/东.*人民西路/]
];
const layers=[];
for(const [index,re] of expected){
 const a=R.segments[index],y=a.y+a.dy*.5;
 const name=driverRoad(a.x,a.z,y,atan2(a.co,-a.si));
 layers.push([index,a.x,y,a.z,name]);assert.match(name,re)
}
console.log(count,layers.map(l=>l.at(-1)));
report('wayfinding',{count,rows,layers});
if(rows.length)console.log('First issues',rows.slice(0,4));
assert.ok(count.north>24&&count.south>24&&count.left+count.right>=160&&count.bore>=60);
assert.equal(count.left+count.right,count.distinctExits);
assert.ok(count.signals>=640&&count.red>475);
assert.equal(count.screen,4);
for(const k of ['signInLane','lampInLane','wrongWay','duplicates'])assert.equal(count[k],0,k);
