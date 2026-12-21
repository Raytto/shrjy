// Exercise the real hall code without constructing a renderer or sound device.
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {sourceReader} from '../tools/sources.mjs';
function stage(){
 const notes=[],env={window:{parkLanguage:{en:false}},soundOn:true,document:{hidden:false},paused:false,hudPause:false,
   ac:{state:'running',currentTime:0},sim:0,tone:(...v)=>notes.push(v),hiss:(...v)=>notes.push(v)};
 const {read}=sourceReader(new URL('../src/',import.meta.url));
 const source=read('danceHall.js');
 const api=runInNewContext(source.replace('return {fit,mount,wire,hero,','return {music,visible,local,themes,fit,mount,wire,hero,')+';DanceHall',env);
 return {api,notes,env}
}
test('Dance hall clocks follow their own song, avoid replay bursts, stop on mute, pause and exit',()=>{
 for(const [idx,bpm] of [106].entries()){
   const {api,notes,env}=stage(),q={room:{theme:api.themes[idx]}};
   function play(t,z=-3){env.sim=t;env.ac.currentTime=t;return q.beat=api.music(q,.02,z)}
   for(let i=0;i<=600;i++)play(i/60);
   assert(Math.abs(q.beat-bpm/6)<.00001);
   assert(notes.length>90);
   for(const a of notes)assert(a.slice(0,4).every(x=>x>0&&Number.isFinite(x)));
   const n=notes.length;
   play(10.83);assert(notes.length-n<15,'no backlog on a slow frame');
   assert(Math.abs(q.beat-10.83*bpm/60)<1e-6);
   const silent=notes.length;
   env.soundOn=false;play(11);play(11.2);
   env.soundOn=true;play(11.3,2.5);play(11.5,3);
   env.paused=true;play(11.6);play(11.9);
   env.paused=false;env.document.hidden=true;play(12.2);
   assert.equal(notes.length,silent);
   env.document.hidden=false;play(12.3);play(12.55);assert(notes.length>silent);
 }
});
test('Only one ground-floor address, translated pins and wall occlusion',()=>{
 const {api,env}=stage(),pins=[];
 let up=true;
 const noop=()=>{};
 assert.deepEqual(Array.from(api.themes,t=>t.zone),[123]);
 for(const zone of [126,127])api.fit({zone});
 assert.equal(api.inspect().rooms.size,0);
 for(const theme of api.themes){
   const angle=theme.zone*.135;
   api.fit({width:22,depth:14,height:4.795,ground:.065,gap:4.62,zone:theme.zone,angle,
     live:()=>up,point:(x,z)=>[x*Math.cos(angle)-z*Math.sin(angle),z*Math.cos(angle)+x*Math.sin(angle)],
     block:noop,flat:noop,pole:noop,sign:noop})
 }
 api.mount((id,kind,name,short,x,z,a,b,hint,alive)=>{const p={id,kind,name,short,x,z,a,b,hint,alive};pins.push(p);return p});
 assert.deepEqual(pins.map(p=>p.id),[1860]);
 for(const room of api.inspect().rooms.values()){
   const pin=pins[room.index],can=(x,z,y=.065)=>{const [X,Z]=room.point(x,z);return api.visible({room},{x:X,z:Z,y})};
   assert(pin.cityLandmark&&pin.feet>.063&&pin.feet<.2);
   env.window.parkLanguage.en=false;assert.equal(pin.name,'晚风舞厅');assert(!pin.aliases.some(s=>/莎莎|salsa/i.test(s)));
   env.window.parkLanguage.en=true;assert.match(pin.name,/Dance Hall/);
   assert(can(0,1.15));assert(can(0,-5));assert(!can(0,-5,6));
   assert(!can(0,9));assert(can(2.6,1.15));assert(!can(3.25,1.15));assert(!can(-3.25,1.15));
   assert(!can(5,.1));assert(!can(12,-2));assert(!can(0,-15));
   up=false;assert(!can(0,-5));assert(!pin.alive());up=true;assert(can(0,-5))
 }
});
test('Unleased ground-floor stores keep their two display cases and no dance fittings',()=>{
 const {api}=stage();
 const shop=readFileSync(new URL('../src/chengdu-map/places-mall-space.js',import.meta.url),'utf8');
 const noop=()=>{};
 function mall(zone){
   const displays=[],labels=[],calls=[],floors=[],walls=[],rings=[];
   const env={
     ...Object.fromEntries('min max cos sin abs round hypot ceil'.split(' ').map(k=>[k,Math[k]])),
     half:Math.PI/2,bronze:3,light:4,mirrorGlass:2,whiteLight:12,paver:7,office:240,
     model:{name:'Test mall',retail:[],avenue:zone,angle:0,near:300},
     fine:fn=>fn(),schools:{trim:noop,patch:(x,z,w,d,y,c,m)=>{if(m===234)floors.push(c)}},
     world:(x,z)=>[x,z],sign:s=>labels.push(s),hit:noop,quad:noop,
     rod:(a,b,r,c,m)=>{if(m===12&&r>.05)rings.push(c)},
     box:(x,z,w,d,b,t,c,m,a,hard)=>{
       if(hard&&w===1.5&&Math.abs(t-b-.75)<1e-6)displays.push([x,z]);
       if(m===235&&t-b>2)walls.push(c)
     },
     DanceHall:{leases:api.leases,fit:room=>{calls.push(room.zone);api.fit(room)}}
   };
   runInNewContext(shop+';mallInteriors.space(0,0,86,100,{levels:2})',env);
   return {calls,labels,displays,floors,walls,rings}
 }
 const plain=mall(124),occupied=mall(123);
 assert(plain.displays.length>2);
 for(const zone of [126,127])assert.deepEqual(mall(zone),plain);
 assert.deepEqual(occupied.calls,[123]);assert.equal(occupied.displays.length,plain.displays.length-2);
 assert.deepEqual(occupied.labels,['晚风','晚风舞厅']);
 const bright=c=>((c>>16)+(c>>8&255)+(c&255))/3>=165;
 assert.equal(occupied.floors.length,1);assert(occupied.floors.every(bright));
 assert(occupied.walls.length>=5&&occupied.walls.every(bright));
 assert(occupied.rings.length>=9*16&&occupied.rings.every(bright))
});
test('Only the partner speaks about a rumour; dancing, moving out and hiding the HUD end the greeting',()=>{
 const {api,env}=stage(),nodes=[];
 const noop=()=>{},player={x:0,y:.065,z:1,ground:true};
 env.Online={active:true,connected:true};
 Object.assign(env,{W:1280,H:720,player,mutedUI:false,vehicle:null,gate:null,cursorPanel:null,
   projected:()=>({x:640,y:240,in:true})});
 env.document.createElement=()=>({style:{}});
 env.document.body={append:n=>nodes.push(n)};
 api.fit({width:22,depth:14,height:4.795,ground:.065,gap:4.62,zone:123,angle:0,
   live:()=>true,point:(x,z)=>[x,z],block:noop,flat:noop,pole:noop,sign:noop});
 let spot;api.wire(q=>spot=q,fn=>fn());
 assert.equal(spot.id,'dance-123');spot.beat=1;
 api.greet(spot);assert.equal(nodes.length,0);
 player.z=-2.2;
 const offer=spot.near(spot,player);
 assert.equal(offer.e[0],'加入双人舞');assert.doesNotMatch(JSON.stringify(offer),/莎|砂舞|salsa/i);
 api.greet(spot);assert.equal(nodes.length,1);assert.equal(nodes[0].hidden,false);
 assert.match(nodes[0].textContent,/学方步/);
 env.mutedUI=true;api.greet(spot);assert.equal(nodes[0].hidden,true);
 env.mutedUI=false;env.window.parkLanguage.en=true;
 api.greet(spot);assert.match(nodes[0].textContent,/box step/);
 spot.act(spot,'e',player);api.greet(spot);assert.equal(nodes[0].hidden,true);
 const engaged=spot.near(spot,player);
 assert.equal(engaged.f[0],'转圈');assert.doesNotMatch(JSON.stringify(engaged),/莎|砂舞|salsa/i);
 spot.act(spot,'f',player);assert.equal(api.inspect().dancing.streak,1);
 player.z+=.31;spot.follow(spot,player);assert.equal(api.inspect().dancing,null);
 player.z=1;api.greet(spot);assert.equal(nodes[0].hidden,true);
 player.z=-2.2;env.sim=4;api.greet(spot);assert.equal(nodes[0].hidden,true);
 env.sim=75;api.greet(spot);assert.equal(nodes[0].hidden,false);
 api.greet(null);assert.equal(nodes[0].hidden,true);
 spot.act(spot,'e',player);spot.follow(spot,player);assert(api.inspect().dancing);
 env.Online.connected=false;spot.follow(spot,player);assert.equal(api.inspect().dancing,null);
 env.Online.connected=true;spot.follow(spot,player);assert.equal(api.inspect().dancing,null);
 api.greet(spot);spot.reset(spot);assert.equal(nodes[0].hidden,true)
});
