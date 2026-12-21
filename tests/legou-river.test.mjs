// Exercise the live Legou circuit, river chart, berth planner and field
// checkout with no renderer, sockets, accounts or permanent changes.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {sourceReader} from '../tools/sources.mjs';
import {regattaTracks} from '../hosting/online/regatta-tracks.mjs';
import {regattaRules} from '../hosting/online/regatta-rules.mjs';
import {riverMenu} from '../hosting/online/river-menu.mjs';
import field from '../hosting/online/field.mjs';

const {read}=sourceReader(new URL('../src/',import.meta.url));
const gameplay=file=>readFileSync(new URL('../src/gameplay/'+file,import.meta.url),'utf8');
const {abs,sin,cos,hypot,min,max,atan2,floor,PI}=Math;
const core=read('core.js').match(/const \{sin,[\s\S]*?(?=let seed=)/)[0];
const track=Function(core+read('circuits.js')+';return Circuits.legou')();
const courses=regattaTracks(),[first]=courses,rules=regattaRules();
const basin=read('basin.js');
const {stream,outline}=Function(core+read('metric.js')+
 basin.slice(basin.indexOf('function spline('),basin.indexOf('function cityStroke('))+
 'shoreRow(stream);return {stream,outline:riverRows[0].outline}')();
// Approximate the 2 m renderer mask at cell centres. Ground props and
// actual antialiased shore pixels are covered by the WebView2 survey.
const mask=new Map();
function water(x,z){
 x=2*floor(x/2)+1;z=2*floor(z/2)+1;
 const key=x*10000+z;
 if(mask.has(key))return mask.get(key);
 let wet=false;
 for(let i=0,j=outline.length-1;i<outline.length;j=i++){
   const [a,b]=outline[i],[u,v]=outline[j];
   if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)wet=!wet
 }
 mask.set(key,wet);return wet
}
function gap(x,z){
 const box=([l,t,r,b])=>hypot(max(l-x,x-r,0),max(t-z,z-b,0));
 const X=track.entry[0],h=track.accessWidth/2;
 return min(box(track.apron),box([X-h,track.shore,X+h,track.apron[1]]),
   box([track.ox+23.9,track.oz+6.59,track.ox+40.1,track.oz+12.01]),
   track.near(x,track.level,z).distance-track.width-track.run-.97)
}
test('full turn behind D4 and all five grids clear the kart deck, rail, ramp and pits',()=>{
 const hull=hypot(2.85,1.3),[x,y,z,a,l,r]=first.line[0];
 assert.deepEqual([l,r],[29,29]);
 assert(first.stations[0][4]-max(...first.grid.map(p=>p[4]))>33);
 for(const q of courses){
   for(const [x,,z,,left,right] of q.line){
     if(x< -350||x>0||z<120||z>520)continue;
     assert(gap(x,z)>max(left,right)+hull+3,q.id+' '+[x,z])
   }
   for(const [x,y,z] of q.grid){
     assert(gap(x,z)>hull+15);assert(rules.water(q,{x,y,z},0))
   }
   for(const row of [q.zones[0],q.exit])assert(gap(row[0],row[2])>24)
 }
 for(let j=-90;j<=90;j++){
   const b=a+PI*j/180,at=d=>({x:x-sin(b)*d,y,z:z+cos(b)*d});
   const v=at(28.9);
   assert(rules.water(first,v,0));assert(!rules.water(first,at(29.1),0));
   assert(gap(v.x,v.z)>hull+3);assert(water(v.x,v.z))
 }
});
test('missing the first buoy and coming back in reverse counts only the final forward pass',()=>{
 const gate=first.stations[0],[x,y,z,a]=gate;
 let previous,passes=0;
 const path=[[-4,14],[21,14],[28,8],[28,0],[21,-6],[-13,-6],[-19,-3],[-19,0],[-12,0],[3,0]];
 for(let j=1;j<path.length;j++){
   const [u,v]=path[j-1],[s,t]=path[j],n=Math.ceil(hypot(s-u,t-v));
   for(let i=j===1?0:1;i<=n;i++){
     const d=u+(s-u)*i/n,b=v+(t-v)*i/n;
     const p={x:x+d*sin(a)+b*cos(a),y,z:z-d*cos(a)+b*sin(a),a:a+atan2(t-v,s-u),speed:5};
     assert(water(p.x,p.z)&&gap(p.x,p.z)>4);
     if(previous){
       assert(rules.segment(first,previous,p,0));
       if(rules.cross(previous,p,gate)){assert.equal(j,path.length-1);passes++}
     }
     previous=p
   }
 }
 assert.equal(passes,1)
});
test('free boats on both banks can launch, even with the adjacent berths occupied',()=>{
 const parkedRigs=[];
 function blocked(x,y,z,r){
   if(x> -255&&x< -123&&z>265&&z<425&&gap(x,z)<r)return true;
   if(y<-.39)for(const dx of [-.75,.75])for(const dz of [-.75,.75]){
     if(!water(x+r*dx,z+r*dz))return true
   }
   return false
 }
 const boats=Function('overWater','obAt','parkedRigs',core+
   'const CDTerrain={inBounds:()=>true},CDRoads={inTube:()=>false,onRoad:()=>false},'+
   'currentAt=()=>({h:-.9}),groundAt=()=>0,player={},vehicle=null,cars=[];'+
   gameplay('jinjiang-boats.js').replace('return {tick,board','return {trace,make,berths,tick,board')+
   ';return JinjiangBoats')(water,blocked,parkedRigs);
 boats.trace(stream,101,0);
 const sites=boats.berths.filter(p=>p.x> -278&&p.x< -80&&p.z>280&&p.z<450);
 assert.equal(sites.length,10);
 for(const row of [sites,sites.slice().reverse()]){
   parkedRigs.length=0;
   for(const q of row){
     const c=boats.make(q);
     assert(c,q.kind+' berth '+[q.x,q.z]);assert(!water(c.shore.x,c.shore.z));
     if(q.side>0)for(let d=0;d<=6;d+=.25){
       const x=c.shore.x+q.u*d,z=c.shore.z+q.v*d;
       assert(!water(x,z)&&gap(x,z)>1);
       for(const [u,v] of riverMenu)assert(hypot(u-x,v-z)>1.94,'walk from berth to promenade')
     }
     parkedRigs.push(c)
   }
   for(const c of parkedRigs){
     for(let d=0;d<=26;d+=.5){
       const x=c.x+sin(c.a)*d,z=c.z-cos(c.a)*d;
       assert(boats.clear(x,z,c.a,c),c.name+' at '+d+' m');
       if(c.berth.departure!=null)for(const p of parkedRigs)if(p!==c)
         assert(hypot(p.x-x,p.z-z)>(p.d+c.d)/2,c.name+' vs '+p.name)
     }
   }
 }
});

const old=[[-186.81,310.83,-2.728],[-182.63,308.99,-2.728]];
test('north-bank carts keep their owners, map arrivals and approaches dry and off the ramp',()=>{
 const districts=courses.map(({zones:[[x,,z]],booth:a,id})=>
   ({regatta:id,x,z,a:x-sin(a)*2.2,b:z+cos(a)*2.2}));
 const blocked=Function('districts',core+
   'const GuixiGarden={P:()=>[0,0]},MetroMap={stops:[]},parkStops=[],guiStops=[],Daylife={food:[]},'+
   'parkDestinations=[],CDPlaces={marks:[]},streetSeats=new Map();'+
   gameplay('city-life/spots.js')+';return curbReserved')(districts);
 for(const m of districts){
   assert(blocked(m.a,m.b,.45,true));assert(blocked(m.x,m.z,.45,true))
 }
 for(let z=track.shore;z<=track.apron[1];z+=2)
   for(const side of [-1,0,1])assert(blocked(track.entry[0]+side*track.accessWidth/2,z,.45,true));
 for(const [id,[x,z,a]] of riverMenu.entries()){
   for(const d of [-.965,0,1.806,2.6,3.6,5.5]){
     const X=x+sin(a)*d,Z=z+cos(a)*d;
     assert(!water(X,Z));assert(gap(X,Z)>11);
     for(const [j,[u,v]] of riverMenu.entries())if(j!==id)assert(hypot(u-X,v-Z)>4.3)
   }
   if(id<old.length){
     const [u,v]=old[id];
     assert(x-u>2&&hypot(x-u,z-v)<2.5);
     const tile=(x,z)=>[floor(x/12),floor(z/12)];
     assert.deepEqual(tile(x,z),tile(u,v))
   }
 }
});
test('resuming the original takeout job and paying at either old map landing keeps menu and receipt IDs',()=>{
 let now=1800000000000;
 const inbox=new Map();
 const job={id:16,accepted:now-300,started:0};
 const player={x:old[0][0],z:old[0][1],y:0,a:0,started:true,id:'walkup',hp:29,cash:100,
   data:{field:{job,order:0,ammo:{pulse:20},kills:0,parcels:0,home:null,claimed:0}}};
 const room=field({players:new Map([[player.id,player]]),clock:()=>now,dayHour:()=>12,
   send(p,m){inbox.set(m.t,m)},notice(){},save(){},broadcast(){},pay(p,n){p.cash-=n;return true}});
 const tick=ms=>{now+=ms;room.tick(ms/1000,now)};
 room.join(player);
 const route=inbox.get('field.init').routes[job.id];
 assert.deepEqual(route.slice(0,4),['铁板炒面',0,...riverMenu[0].slice(0,2)]);
 tick(220);assert.equal(job.started,now);
 for(const [id,[x,z,a]] of old.entries()){
   Object.assign(player,{x:x+sin(a)*1.806,z:z+cos(a)*1.806});
   const before=player.cash,hp=player.hp,[,,,,,price,portion]=riverMenu[id];
   room.handle(player,{t:'field.buy',kind:'meal',id,order:id});
   const order=id+1;
   assert.equal(inbox.get('field.eating')?.order,order);
   tick(2450);
   for(let i=0;i<2;i++)room.handle(player,{t:'field.mealAction',order,finish:true});
   assert.deepEqual(inbox.get('field.meal'),{t:'field.meal',id,order,amount:portion});
   assert.equal(player.hp,hp+portion);assert.equal(player.cash,before-price);
   tick(12500)
 }
});
