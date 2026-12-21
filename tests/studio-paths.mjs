// Use the real server quote and the offline renderer. Walk through the reader
// before checking every returned station and the corresponding exit point.
import {mkdtempSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {Script} from 'node:vm';
import assert from 'node:assert/strict';
import {officeStops} from '../hosting/online/life.mjs';
import {build,pack,unpack} from '../build.mjs';

const root=join(process.env.CWW_JOB_RUNTIME||tmpdir(),'studio');
mkdirSync(root,{recursive:true});
const dir=mkdtempSync(join(root,'paths-'));
const server=readFileSync(new URL('../hosting/online/life.mjs',import.meta.url),'utf8');
const layout=new Script(server.slice(server.indexOf('const outer='),server.indexOf('export const officeStops'))+';layout').runInNewContext({});
assert.equal(officeStops.length,246);
assert.equal(layout.length,41);
const lab=(layout,stops)=>{
 capturing=true;soundOn=false;beginGame(false,0,true);closeSheet(false);leaveLook(false);
 guard.touring=true;guard.nextIn=null;guard.learn=false;
 modeCam=0;mouseMode=false;BasinRain.choose(1);setHour(13,true);
 const roster=parkEstate.officeRoster(layout),seen=new Set();
 const key=on=>dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code:'KeyW',bubbles:true,cancelable:true}));
 const ensure=(b,e)=>{if(!b)throw Error(e)};
 const place=(x,y,z,a)=>{
   Object.assign(player,{x,y,z,a,p:-.155,vy:0,vx:0,vz:0,ground:true,swim:false,fly:false,depth:null});
   Interior.prime(player,0)
 };
 const reader=parkStops.find(p=>p.b===houses[2]&&p.kind==='checkin'&&p.title==='D4 · 南楼闸机打卡');
 window.passGate=(lane,dir,delta)=>{
   const u=lane*.582+delta,d=-dir*1.23,co=cos(reader.a),si=sin(reader.a);
   const {x,z}=reader.o;
   StudioGate.reset();
   place(x+u*co+d*si,.007,z-u*si+d*co,atan2(dir*si,-dir*co));
   const depth=()=>dir*((player.x-x)*si+(player.z-z)*co);
   let scan=$('studioScan'),count=0,message='',frames=0;
   key(true);
   try{
     for(;frames<110&&depth()<1.16;frames++){
       simulate(1/60);
       const next=$('studioScan');
       if(next&&next!==scan){count++;message=next.textContent}
       scan=next
     }
   }finally{key(false)}
   viewCamera(.016);daylight();display(.016);
   return {lane,dir,delta,count,message,frames,end:depth(),ground:player.ground,gl:renderer.getContext().getError()}
 };
 window.trySeats=(first,n)=>{
   const errors=[];
   let biggest=0,offset=0;
   for(let j=first;j<first+n;j++){
     try{
       const c=roster.take(j),w=c.workSeat,[x,y,z,a]=stops[j];
       ensure(!seen.has(c),'duplicate');seen.add(c);
       const gap=max(abs(c.x-x),abs(c.z-z),abs(w.py+.043-y),abs(1-cos(a+w.a)));
       ensure(gap<.001,'server stop '+gap);offset=max(offset,gap);
       place(x,y,z,a);
       ensure(Workday.arrive(c,{seat:j,fee:0}),'arrival');
       ensure(gate==='deskPC'&&$('pcMonitor')&&player.stool?.office&&Workday.eye(),'monitor');
       const u=w.primary?-.167:0,d=w.depth??1.186,co=cos(w.a),si=sin(w.a);
       const p=V(c.x-si*d+co*u,w.py+(w.primary?1.249:1.205),c.z-co*d-si*u).project(camera);
       const miss=hypot(p.x,p.y);
       biggest=max(biggest,miss);ensure(miss<.001&&p.z>-1&&p.z<1,'projection '+[p.x,p.y,p.z]);
       $('pcMonitor').querySelector('[data-pc=leave]').click();
       ensure(!player.stool&&!gate,'leave');
       ensure(abs(hypot(player.x-c.x,player.z-c.z)-.7)<.001,'exit offset');
       ensure(!obAt(player.x,player.y+.02,player.z,.31,1.72,.382),'exit collision')
     }catch(e){
       Workday.leave();errors.push([j,e.message])
     }
   }
   viewCamera(.02);display(.02);
   return {first,n,errors,biggest,offset,checked:seen.size,gl:renderer.getContext().getError(),gate}
 };
 return {ready:!gate&&!paused&&!Online.active,blocked:roster.blocked}
};
const source=unpack(build()),end='\n})();</script>',hash=createHash('sha256').update(source).digest('hex');
const html=source.replace(end,()=>'\nwindow.openStudio='+lab+';\n'+end);
assert.notEqual(source,html);
const page=join(dir,'studio.html'),steps=join(dir,'run.txt'),cmd=['openStudio('+JSON.stringify(layout)+','+JSON.stringify(officeStops)+')'];
for(const cycle of [0,1])for(const lane of [-1,1])for(const delta of [0,-.08,.08])for(const dir of [1,-1]){
 cmd.push('passGate('+[lane,dir,delta]+')');
 if(!cycle&&lane===1&&!delta&&dir===1)cmd.push(':wait 110',':grab scan.png')
}
for(let i=0;i<officeStops.length;i+=12)cmd.push('trySeats('+[i,Math.min(12,officeStops.length-i)]+')');
writeFileSync(page,pack(html));writeFileSync(steps,cmd.join('\n'));
console.log(dir,hash.slice(0,16));
const r=spawnSync(resolve(process.argv[2]||'tools/film/previewHost.exe'),[page,steps,'1600','900',join(dir,'profile')],{
 cwd:dir,encoding:'utf8',windowsHide:true,timeout:210000,maxBuffer:8e6
});
writeFileSync(join(dir,'host.log'),(r.stdout||'')+(r.stderr||''));
if(r.error)throw r.error;
assert.equal(r.status,0,r.stderr);
const lines=r.stdout.trim().split(/\r?\n/);
assert.equal(lines.pop(),'Check [[],0]');
assert(JSON.parse(lines.shift())[1]);
const batches=lines.filter(s=>s.startsWith('{')).map(s=>JSON.parse(s));
const start=batches.shift(),scans=batches.splice(0,24);
writeFileSync(join(dir,'results.json'),JSON.stringify({hash,start,scans,batches}));
assert(start.ready);
assert.deepEqual(start.blocked,[]);
const bad=scans.filter(p=>p.count!==1||!p.message.includes('打卡成功')||p.end<1.16||p.gl);
const errors=batches.flatMap(b=>b.errors);
console.log('Failure scans',bad.length,JSON.stringify(bad.slice(0,1)),'seats',errors.length,JSON.stringify(errors.slice(0,3)));
assert.equal(bad.length,0);
assert.equal(errors.length,0);
assert.equal(scans.length,24);
assert(batches.every(b=>!b.gl&&!b.gate));
assert.equal(batches.at(-1).checked,246);
console.log('PASS 24 crossings (2 directions, 2 lanes), 246 unique seats with clear exits, max position error',Math.max(...batches.map(b=>b.offset)),'projection',Math.max(...batches.map(b=>b.biggest)));
