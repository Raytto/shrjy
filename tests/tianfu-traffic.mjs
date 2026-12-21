// node tests/tianfu-traffic.mjs [south|north|check] [initialHour] [unpacked build]
// A live, continuous drive. All gameplay steps at 60 Hz. Render samples
// are deliberately sparse and must not be used as a frame-rate test.
import {build,pack,unpack} from '../build.mjs';
import {readFileSync,writeFileSync,mkdtempSync,mkdirSync,createWriteStream,statSync,copyFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {resolve,join} from 'node:path';
import {spawn} from 'node:child_process';
import {createInterface} from 'node:readline';
import {createHash} from 'node:crypto';
import {Script} from 'node:vm';
import assert from 'node:assert/strict';
const [mode='south',time='9',file]=process.argv.slice(2);
assert.ok(['south','north','check'].includes(mode));
const dir=mode==='north'?-1:1;
const hour=Number(time);assert.ok(hour>=0&&hour<24);
const root=resolve(process.env.CWW_JOB_RUNTIME||tmpdir(),'avenue');
mkdirSync(root,{recursive:true});
const folder=mkdtempSync(join(root,'traffic-'+mode+'-'));
const source=file?readFileSync(file,'utf8'):unpack(build());
const hash=createHash('sha256').update(source).digest('hex');
console.log(folder,'source',hash.slice(0,16));
const read=s=>readFileSync(new URL(s,import.meta.url),'utf8');
const tools=read('tianfu-route.js').replace('return {boot,drive,','return {enter,lanes,position,boot,drive,');
assert.ok(tools.includes('return {enter,lanes,position,boot,drive,'));
const page=source.replace('return {reset,lamp,dress,tick,stop,signal,draw,report,',
  'return {tfGroups:groups,reset,lamp,dress,tick,stop,signal,draw,report,')
 .replace(/\n\}\)\(\);<\/script>/,end=>'\n'+tools+'\n'+read('tianfu-traffic.js')+end);
assert.ok(page.includes('window.avenueFlow=')&&page.includes('tfGroups:groups'));
new Script([...page.matchAll(/<script>([\s\S]*?)<\/script>/g)].at(-1)[1]);
const jobs=[
  ['huaxi',-11277-105*dir,-27],['hospital',-10340,0],['renmin',-8420-156*dir,29],
  ['bridge',-7324-180*dir,0],['sunings',-6735-176*dir,-29],['finance',-5134-144*dir,29],
  ['global',-3175,-30],['d4',103-210*dir,26],['fuhe',1320,0],
  ['huayang',3840,0],['muhua',5539-154*dir,29],['bay',6715-152*dir,-32],
  ['art',8182-132*dir,-34],['park',10690-220*dir,-35],
  ['guangzhou',13325-193*dir,33],['xinglong',14623-448*dir,38]
];
const start=dir>0?-12735:16036,goal=dir>0?16036:-12735;
const targets=Array.from({length:29},(_,k)=>['km-'+String(k).padStart(2,'0'),start+dir*k*1000,0]);
targets.push(...jobs,['finish',goal,0]);targets.sort((a,b)=>dir*(a[1]-b[1]));
const steps=['avenueFlow.init('+dir+','+hour+')'];
const photos=new Map();
const hasCabs=source.includes('function cabVisible(');
const watch=new Set(dir>0?[5,6,8,9,10,11,12,13,14,15,19,23,28]:[4,7,10,14,15,16,17,18,19,20,21,22,23,24]);
if(hasCabs)mkdirSync(join(folder,'samples'));
for(const [key,z,yaw] of targets){
  const speed=z< -7350?51:z>1880&&z<5400?51:65;
  photos.set(z,key+'.png');
  if(hasCabs&&key.startsWith('km-')&&watch.has(+key.slice(3))){
    steps.push('avenueFlow.to('+[z,speed,-dir*yaw,true]+')',':wait 74',':grab samples/'+key+'.png')
  }
  steps.push('avenueFlow.to('+[z,speed,-dir*yaw]+')',':wait 74',':grab '+key+'.png')
}
steps.push('avenueFlow.done()');
const html=join(folder,'trip.html'),plan=join(folder,'steps.txt');
writeFileSync(html,pack(page));writeFileSync(plan,steps.join('\n')+'\n');
writeFileSync(join(folder,'run.json'),JSON.stringify({hash,dir,hour,targets},null,2));
if(mode==='check'){console.log('PASS integrated driver parse',targets.length,'marks');process.exit(0)}
const host=resolve(process.env.SHRJY_ROAD_HOST||join(root,'../host/previewHost.exe'));
const child=spawn(host,[html,plan,'1600','900',join(folder,'profile')],{windowsHide:true,cwd:folder,
  stdio:['ignore','pipe','pipe'],timeout:1650000});
const result=new Promise((yes,no)=>{child.once('error',no);child.once('close',yes)});
const stream=createWriteStream(join(folder,'output.log'));
const marks=[],rides=[],errors=[];let first,summary,check;
child.stderr.on('data',s=>stream.write(s));
for await(const line of createInterface({input:child.stdout})){
  stream.write(line+'\n');
  if(line.startsWith('Check ')){check=line;continue}
  if(line.includes('ERROR ')){errors.push(line.slice(0,500));console.log('ERROR',errors.at(-1));continue}
  if(!line.startsWith('{'))continue;
  const m=JSON.parse(line);
  if(m.type==='start'){first=m;console.log('start',JSON.stringify(first));continue}
  if(m.type==='ride'){
    rides.push({...m,file:'driver-'+photos.get(m.target)});
    console.log('driver',m.t,m.k,m.edge||'roof',m.owner,m.text)
  }
  if(m.type==='mark'){
    marks.push({...m,file:photos.get(m.target)});
    console.log(photos.get(m.target),m.t+'s',m.distance+'m',m.speed+'km/h','wait',m.standing,
      'traffic',m.cars,'lines',m.lines,'loss',m.loss,'elapsed',m.elapsed,m.jam?.why??'')
  }
  if(m.type==='summary')summary=m;
}
const status=await result;stream.end();
for(const m of rides)copyFileSync(join(folder,'samples',photos.get(m.target)),join(folder,m.file));
writeFileSync(join(folder,'evidence.json'),JSON.stringify({hash,first,marks,summary,rides,errors,check,status},null,2));
assert.equal(status,0);assert.deepEqual(errors,[]);assert.equal(check,'Check [[],0]');
assert.ok(first&&summary&&marks.length>1);
const {nearby,linesLog,lights,losses,stops,relays,...s}=summary;
console.log('trip',s,'red',lights.filter(m=>m.light==='red'),'events',losses.length,'stops',stops.length,'relays',relays.length);
assert.ok(s.arrival,JSON.stringify(s.jam));
assert.equal(marks.length,targets.length);
for(const m of marks){
  assert.equal(m.gl,0);
  assert.ok(Math.abs(m.at[2]-m.target)<1.5);
  assert.ok(statSync(join(folder,m.file)).size>10000)
}
assert.equal(s.gl,0);assert.equal(s.wet,0);
assert.equal(s.air,0);assert.ok(s.checks>0&&s.cars>20&&s.lines>0);
assert.ok(s.metres>28760&&s.dx<3&&s.dy<1.5);
assert.ok(Math.abs(s.ticks/60-s.seconds)<.04);
assert.equal(lights.filter(m=>m.light==='red').length,0);
if(hasCabs){
  const spoken=linesLog.filter(v=>v.cab);
  assert.ok(spoken.length&&rides.length,'no live driver speech');
  for(const v of [...rides,...spoken])assert.ok(v.driver&&v.seated&&v.live&&v.owner&&v.tone==='ride',JSON.stringify(v));
  console.log('captured',rides.length,'live bubbles, driver lines',spoken.length)
}
assert.equal(losses.length,0,'impact(s) recorded, see evidence.json');
console.log('PASS continuous drive with live traffic');
