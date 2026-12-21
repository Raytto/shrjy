import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {compactBreak} from '../hosting/online/rubble-shared.mjs';
import {rank,tiers,publicRating} from '../hosting/online/arena-rating.mjs';

const source=s=>readFileSync(new URL('../src/'+s+'.js',import.meta.url),'utf8');
const expand=runInNewContext(source('online/rubble-wire')+';expandBreak');
const norm=m=>JSON.parse(JSON.stringify(m));
const message={t:'rubble.break',shared:1,k:'b324',s:7,v:11,g:10,has:0,x:4.5,z:-200.4,life:185,left:170.041,pause:0,by:'someone',rid:82};
test('signed address runs retain strike order, timestamps and transaction identity across both peers',()=>{
 const set=[[-1,-2,-3,-4,-5,42,18,19,20,21,-12], [8,7,6,2,3,1,4], [0],Array.from({length:320},(_,i)=>i-50)];
 for(const d of set){
   const m={...message,d},thin=norm(compactBreak(m));assert.ok(thin.b);
   assert.deepEqual(norm(expand(thin)),m);
   if(d.length===320)assert.ok(JSON.stringify(thin).length<.1*JSON.stringify(m).length)
 }
 for(const m of [{...message,d:[45],initial:1},{...message,d:[],f:[2,.15,1,0]},{...message,same:1},{...message,d:[2],shared:0}])
   assert.equal(compactBreak(m),m);
 for(const x of [[],null,[[1,1e12]],[[0,320],2],[100,[0,320]],['x'],[null],[[13,-3]],[5,7,[1,4.5]]]){
   const m=compactBreak({...message,d:[1]});m.b[13]=x;assert.equal(expand(m),undefined)
 }
});
test('six-minute clock, common solar arc, 05:00 sunrise, 21:00 sunset and smooth shorter darkness',()=>{
 const sky=source('weather').match(/const daySeconds=[\s\S]*?(?=const sunHours)/)[0];
 const room=source('online').match(/function roomHour[\s\S]*?\n \}/)[0];
 const state={Online:{active:true},max:Math.max,skyTime:{start:8,offset:0},sim:0};
 const [solar,part,hour,local]=runInNewContext(sky+room+';[solarHour,skyPart,roomHour,inGameTime]',state);
 const t=1788446602000;
 for(const [ms,h,day] of [[-5,8,1],[0,8,1],[90000,14,1],[180000,20,2],[195000,21,3],[240000,0,3],[270000,2,3],[315000,5,0],[360000,8,1],[810000,14,1]]){
   assert.equal(hour(t+ms,t),h);assert.equal(part(h),day);
   state.Online.active=true;state.Online.hour=h;assert.equal(local(),h);
   state.Online.active=false;state.sim=Math.max(0,ms/1000);assert.equal(local(),h)
 }
 state.skyTime.frozen=true;assert.equal(local(),8);
 assert.equal(hour(t,null),8);assert.equal(solar(5),6);assert.equal(solar(21),18);
 let dark=0,prior=solar(0),travel=0;
 for(let i=1;i<=3600;i++){
   const h=i/150,s=solar(h),delta=(s+24-prior)%24;
   assert.ok(s>=0&&s<24&&delta>0&&delta<.026,'clock discontinuity at '+h);
   if(s<5.08||s>18.92)dark++;
   prior=s;travel+=delta
 }
 assert.ok(Math.abs(dark/10-60)<.2);assert.ok(Math.abs(travel-24)<1e-7)
});
test('no hidden score, season peak or tier thresholds on the public wire, including history',()=>{
 for(const score of [0,29,30,149,150,151,399,401,920,3900,13105]){
   const h=publicRating({...rank(score),score,tiers,peak:score,rows:[{score,points:34}]});
   assert.ok(h.stars>=1&&h.stars<=5&&h.progress>=0&&h.progress<=100);
   assert.ok(h.tiers.every(t=>typeof t==='string'));
   assert.equal(h.rows[0].points,34);
   for(const name of ['floor','next','score','peak'])assert.ok(!JSON.stringify(h).includes('"'+name+'"'))
 }
});
