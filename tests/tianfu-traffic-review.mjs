// Compare two archived full drives with identical inputs, one before
// adding the driver lines and one after. No game host or rerun required.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,statSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {tmpdir} from 'node:os';

const root=resolve(process.env.CWW_JOB_RUNTIME||tmpdir(),'avenue');
const load=name=>{
  assert.match(name,/^traffic-(north|south)-[a-zA-Z0-9]+$/);
  return JSON.parse(readFileSync(join(root,name,'evidence.json'),'utf8'))
};
const fmt=n=>Math.round(100*n)/100;
const span=values=>[Math.min(...values),Math.max(...values)];
const histogram=(rows,k)=>Object.fromEntries(Object.entries(Object.groupBy(rows,r=>r[k])).map(([key,a])=>[key,a.length]));
function analyse({summary:s}){
  assert.equal(s.gl,0);
  assert.equal(s.loss,0);
  assert.ok(!s.wet&&!s.air&&!s.jam);
  const latest=new Map(),gaps=[],repeat=[],km=Array(Math.ceil(Math.abs(s.start[2]-s.end[2])/1000)).fill(0);
  let last=0,z=s.start[2];
  const append=(end,Z)=>{
    gaps.push({start:last,end,sec:fmt(end-last),z:[z,Z]});
    last=end;z=Z
  };
  for(const row of s.linesLog){
    if(latest.has(row.text))repeat.push(fmt(row.t-latest.get(row.text)));
    latest.set(row.text,row.t);
    append(row.t,row.z);
    km[Math.floor(Math.abs(row.z-s.start[2])/1000)]++
  }
  append(s.seconds,s.end[2]);
  gaps.sort((a,b)=>a.sec-b.sec);
  assert.equal(s.lines,s.linesLog.length);
  assert.equal(s.unique,latest.size);
  const cab=s.linesLog.filter(o=>o.cab);
  for(const v of cab){
    assert.ok(v.driver&&v.seated&&v.live&&v.tone==='ride'&&['city','district'].includes(v.owner),v.text);
    assert.ok(v.heading>.83&&Math.abs(v.relative)<8.12,v.text)
  }
  return {
    seconds:s.seconds,metres:s.metres,lights:histogram(s.lights,'light'),stops:s.stops.length,
    lines:s.lines,unique:s.unique,driver:cab.length,owners:histogram(cab,'owner'),topics:histogram(cab,'k'),
    observed:cab.length?Object.fromEntries(['heading','d','relative','dy'].map(k=>[k,span(cab.map(v=>v[k]))])):null,
    edge:histogram(s.linesLog,'edge'),voicesByKm:km,minimum:Math.min(...km),
    silence:gaps.at(-1),median:gaps[Math.floor(gaps.length/2)].sec,p95:gaps[Math.floor(gaps.length*.95)].sec,
    repeat60:repeat.filter(v=>v<60).length,firstRepeat:Math.min(...repeat)
  }
}
const args=process.argv.slice(2);
assert.ok(args.length&&args.length%2===0,'pass before and after traffic folder names in pairs');
for(let i=0;i<args.length;i+=2){
  const before=args[i],after=args[i+1],a=load(before),b=load(after);
  assert.deepEqual(a.first,b.first);
  assert.equal(a.marks.length,b.marks.length);
  assert.equal(a.marks.length,46);
  for(const key of ['start','end','seconds','arrival','dir','ticks','updates','paints','metres','lights',
    'brake','stops','stationary','drive','relays','cars','peak','rain','night','fovMin','fovMax','losses','health']){
    assert.deepEqual(a.summary[key],b.summary[key],key)
  }
  for(const [j,x] of a.marks.entries()){
    for(const key of ['file','at','camera','distance','t','speed','pitch','yaw','fov','drive','loss','cars','lights','stops']){
      assert.deepEqual(x[key],b.marks[j][key],x.file+' '+key)
    }
  }
  const original=analyse(a),current=analyse(b);
  assert.equal(original.driver,0);
  assert.ok(current.driver>0&&current.minimum>0&&current.repeat60===0&&current.silence.sec<original.silence.sec);
  for(const v of b.rides){
    assert.ok(v.driver&&v.cab&&v.live&&v.seated&&v.tone==='ride');
    assert.match(v.file,/^driver-km-\d\d\.png$/);
    assert.ok(statSync(join(root,after,v.file)).size>0)
  }
  const matched=a.marks.length,shots=b.rides.length;
  const result={before,after,hashes:[a.hash,b.hash],matched,shots,original,current};
  writeFileSync(join(root,after,'traffic-pair.json'),JSON.stringify(result,null,2));
  console.log(after,{matched,shots,lines:[original.lines,current.lines],driver:current.driver,
    maxGap:[original.silence.sec,current.silence.sec],minimum:current.minimum,
    firstRepeat:current.firstRepeat,owners:current.owners,observed:current.observed})
}
