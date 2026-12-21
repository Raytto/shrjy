// node tests/longquan-record.mjs <previewHost.exe> [--keys] [--rain] [--hud]
// Record the production driving model on both roads. The QA variant changes
// only the test, observing poses after pad input in the routecup scenario.
// The released game does not include this recorder or a driving controller.
import assert from 'node:assert/strict';
import {build,pack,unpack} from '../build.mjs';
import {mkdtempSync,writeFileSync,readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {keyboardPilot,roadbook} from './longquan-pilot.mjs';
import tracks from '../hosting/online/race-tracks.mjs';

const work=mkdtempSync(join(process.env.CWW_JOB_RUNTIME||tmpdir(),'longquan-drive-'));
const page=join(work,'stage.html'),tasks=join(work,'calls.txt');
const source=file=>readFileSync(new URL(file,import.meta.url),'utf8').replaceAll('\r','');
const keys=process.argv.includes('--keys'),rain=process.argv.includes('--rain');
const shots=process.argv.includes('--hud')?
  {up:[196,1365,1658,6503],down:[192,2364,5690,7310]}:{up:[],down:[]};
let scenario=source('./routecup.js')
 .replace('function checkRouteCup(', 'function* checkRouteCup(')
 .replace('setHour(12.25,true);','setHour(12.25,true);'+(rain?'BasinRain.choose(2);':''))
 .replace('for(const q of courses){','for(const q of courses.filter(q=>q.mountain)){const trace=[];')
 // Use a steady dry-road pace, or brake earlier for a sustained shower.
 .replace('min(19,q.at(p.s+5).cap*.83)',rain?'min(25,q.at(p.s+5).cap*.75)':'min(27.8,q.at(p.s+5).cap*.92)')
 .replace('r.riders.some(a=>!a.me&&a.finish!=null)','(r.place===1||r.riders.some(a=>!a.me&&a.finish!=null))')
 .replace('const r=race,p=r.me,firstY=car.y;',`
   const r=race,p=r.me,firstY=car.y;
   const segments=[];let end=1000,wetFrames=0,photo=0;
   const opponents=r.riders.filter(a=>!a.me),rivals=opponents.map(b=>({
     style:b.car.style,gates:0,last:0,maxGap:0,gapGate:0,resets:0,rejoined:0,waiting:false,mostAttempts:0
   }));`)
 .replace('if(p.offRoute)off++;',`
      // Merely leaving the grid does not demonstrate that every AI rider
      // can clear the tight turns. Check every actual gate and reset.
      if(r.started)for(let i=0;i<opponents.length;i++){
        const b=opponents[i],v=rivals[i];
        expect(Boolean(b.car.cupWaiting)===(b.penalty>0),'Wrong rival visibility '+[i,b.next,b.penalty]);
        if(b.finish==null){
          const gap=round((r.time-v.last)*10)/10;
          if(gap>v.maxGap){v.maxGap=gap;v.gapGate=v.gates+1}
        }
        if(b.next!==v.gates){
          expect(b.next===v.gates+1&&blip(b.car,q.gates[v.gates])<q.width+.9,'Rival skipped gate '+[i,b.next]);
          v.gates=b.next;v.last=r.time
        }
        if(b.penalty>0&&!v.waiting){v.resets++;v.waiting=true}
        if(b.penalty<=0&&v.waiting){
          v.rejoined++;v.waiting=false;
          expect(!r.riders.some(other=>other!==b&&!other.car.cupWaiting&&other.finish==null&&abs(other.car.y-b.car.y)<2&&
            blip(other.car,b.car)<(other.car.def.d+b.car.def.d)*.5-.08),'Overlapping rejoin '+[i,b.next])
        }
        v.mostAttempts=max(v.mostAttempts,b.attempts||0)
      }
      if(r.started){
        trace.push([round(r.time*1000),car.x,car.y,car.z,car.a,car.sp,car.pitch,car.roll,car.brake>0]);
        if(rainPower()>.8)wetFrames++;
        if(p.s>=shots[q.id][photo]){
          Longquan.prepare(car.x,car.z,true);
          for(let j=0;j<24;j++)Longquan.pump(car.x,car.z,performance.now()+2);
          viewCamera(1/60);draw();draw();
          expect(!hud('nav').hidden&&+hud('lap').textContent===p.next,'HUD on real player camera');
          yield {photo:shots[q.id][photo++],id:q.id,s:p.s,gate:p.next,place:r.place}
        }
        if(p.s>=end||r.finished){
          segments.push({metres:round(min(end,q.length)),time:+r.time.toFixed(2),gate:p.next,height:round(car.y)});
          end+=1000
        }
      }
      if(p.offRoute)off++;`)
 .replace('results.push({course:',`
   // Keep the finish sample, resampling the other poses at 12 Hz.
   window.telemetry[q.id]=trace.filter((v,i)=>v[0]>=200&&(trace.length-1-i)%5===0);
   results.push({rivals,segments,wetFraction:wetFrames/trace.length,samples12:window.telemetry[q.id].length,course:`);
assert.ok(scenario.includes('window.telemetry')&&scenario.includes('trace.push')&&
  scenario.includes('function* checkRouteCup')&&scenario.includes('let end=1000')&&scenario.includes('yield {photo:'));
if(keys){
  // Dry-run the live driver's exact keyboard controls against the production
  // physics. Quantize the pose and speed to the displayed HUD precision.
  scenario=scenario
    .replace('const trace=[];', 'const trace=[],drive=keyboardPilot(notes[q.id]'+(rain?',24':'')+');')
    .replace(/const v=abs\(car.sp\),look=[\s\S]*?simulate\(1\/60\);/,`
      const {line,scale}=notes[q.id];
      const u=(88+(car.x-q.line[0].x+line[0][0])*scale).toFixed(2);
      const z=(72+(car.z-q.line[0].z+line[0][1])*scale).toFixed(2);
      const d=(car.a*180/Math.PI).toFixed(1);
      drive.read('translate('+u+' '+z+')rotate('+d+')',speedKmh(vehicleSpeed(car)),p.next);
      simulate(1/60);`)
    .replace('finally{pad.x=pad.y=0}', 'finally{drive.release();pad.x=pad.y=0}')
    .replace('samples12:window.telemetry','controls:drive.state,samples12:window.telemetry');
  assert.ok(scenario.includes('drive.read(')&&scenario.includes('drive.release('))
}
const helpers=source('./scenarios.js').split('/* @include scenarios/')[0].split('window.runRegression = (() => {')[1];
const notes=keys?{up:roadbook(tracks.up),down:roadbook(tracks.down)}:{};
if(rain&&keys)for(const page of Object.values(notes))for(const row of page.line)row[2]*=.75/.88;
const inject=`
(()=>{
  ${helpers}
  ${keys?keyboardPilot.toString()+';const notes='+JSON.stringify(notes)+';':''}
  const shots=${JSON.stringify(shots)};
  ${scenario}
  let driveSession;
  window.recordClimb=()=>{
    try{
      if(!driveSession){
        window.telemetry={};checks=0;startTestPage();
        driveSession=checkRouteCup({draw,expect,click,tap})
      }
      let result;
      mockLock(()=>{
        if(!gate&&!touchUI&&!padActive)playMouse(true);
        result=driveSession.next()
      });
      return result.done?{summary:result.value,checks}:result.value
    }
    catch(e){return {error:e.message,stack:e.stack?.slice(0,320)}}
  };
})();`;
writeFileSync(page,pack(unpack(build()).replace('\n})();</script>',()=>inject+'\n})();</script>')));
const cmd=[];
for(const [id,points] of Object.entries(shots))for(const s of points){
  cmd.push('window.recordClimb()',':grab '+join(work,id+'-'+s+'.png'))
}
cmd.push('window.recordClimb()');
for(const track of ['up','down'])for(let i=0;i<8000;i+=320)
 cmd.push('({track:"'+track+'",samples:window.telemetry.'+track+'?.slice('+i+','+(i+320)+')})');
writeFileSync(tasks,cmd.join('\n')+'\n');
const p=spawnSync(process.argv[2],[page,tasks,'1440','810',join(work,'profile')],
 {windowsHide:true,encoding:'utf8',timeout:140000,maxBuffer:8*1024*1024});
console.log(work);
if(p.error)throw p.error;
const lines=p.stdout.trim().split(/\r?\n/);
console.log(lines[0]?.slice(0,900),lines.at(-1)?.slice(0,220),p.stderr.slice(-230));
assert.equal(p.status,0);
assert.equal(lines.at(-1),'Check [[],0]');
const curves={up:[],down:[]};
let result,photos=0;
for(const line of lines.filter(s=>s.startsWith('{'))){
 const row=JSON.parse(line);
 if(row.error)throw Error(row.error+' '+row.stack);
 if(row.photo){
   assert.equal(row.photo,Object.values(shots).flat()[photos++]);
   const png=readFileSync(join(work,row.id+'-'+row.photo+'.png'));
   assert.equal(png.readUInt32BE(0),0x89504e47)
 }
 if(row.summary)result=row.summary;
 if(row.track)curves[row.track].push(...row.samples)
}
assert.equal(photos,shots.up.length+shots.down.length);
console.log(result);
if(result)writeFileSync(join(work,'report.json'),JSON.stringify(result,null,2));
for(const [index,key] of ['up','down'].entries()){
 const track=curves[key],q=result[index];
 assert.equal(track.length,q.samples12);
 assert.deepEqual(q.segments.map(o=>o.metres),[1000,2000,3000,4000,5000,6000,7000,q.metres]);
 assert.ok(q.segments.every((o,i,a)=>!i||o.gate>a[i-1].gate&&o.time>a[i-1].time));
 if(rain)assert.ok(q.wetFraction>.95,key+' expected real shower conditions during the drive');
 assert.ok(track.length>2800&&q.off===0&&q.gates>100&&q.air===0);
 console.log(key,'rivals',JSON.stringify(q.rivals));
 assert.equal(q.rivals.length,4);
 assert.ok(q.rivals.every(v=>v.gates>q.gates*.7&&v.maxGap<30&&!v.waiting),key+' rival stuck in a turn');
 assert.ok(Math.abs(track.at(-1)[0]-q.seconds*1000)<=6);
 assert.ok(track.every((v,i)=>v.slice(0,8).every(Number.isFinite)&&(!i||v[0]>track[i-1][0])));
}
const output=join(work,'drives.json');
writeFileSync(output,JSON.stringify({summary:result,curves}));
console.log('PASS two full directional traces',output);
