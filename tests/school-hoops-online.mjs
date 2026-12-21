// node tests/school-hoops-online.mjs [--html=offline.html]
// A local hosted street with an isolated room, fixture account and real
// WebSocket warps. No production players, saves or delivery providers.
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {inspectedRoom} from './homes-hosted.mjs';
import {installHoops} from './school-hoops-live.mjs';

if(resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const rt=process.env.CWW_JOB_RUNTIME,html=process.argv.find(s=>s.startsWith('--html='))?.slice(7);
  if(rt){
    process.env.SHRJY_QA_HOST??=join(rt,'host','qaHost.exe');
    process.env.CWW_JOB_RUNTIME=join(rt,'qa-street','hoops');
    mkdirSync(process.env.CWW_JOB_RUNTIME,{recursive:true})
  }
  if(html)process.env.SHRJY_INSPECT_BUILD=resolve(html);
  await inspectedRoom(import.meta.url,installHoops)
}

export default async function fixture({srv,origin,work,auth,launch,wait,snap,until,exit}){
  assert.equal(new URL(origin).hostname,'127.0.0.1');
  const {ctx}=srv.r,[serve]=srv.http.listeners('request'),arrivals=[];
  // Independent survey coordinates. Both ends of a full court can be
  // played from the same spot by changing only the view direction.
  const points=[],C=Math.cos(.603),S=Math.sin(.603);
  for(const b of [-1,1]){
    for(const x of [58.83,72.51])points.push([x,13.7+b*31.9]);
    for(let j=0;j<2;j++)points.push([86.19,13.7+b*24.22])
  }
  const visit=(req,res)=>{
    const m=/^\/test-hoop\/([0-7])$/.exec(req.url);
    if(!m)return serve(req,res);
    const i=Number(m[1]),[x,z]=points[i],[p]=ctx.players.values();
    const ok=p&&ctx.teleport(p,-1644+x*C-z*S,.046,-12325+x*S+z*C,0,true);
    if(ok){
      p.nextSpawn=ctx.clock()+122000;
      arrivals.push({i,cash:p.cash,bag:p.data.field.kit.rev,shift:p.shift})
    }
    res.writeHead(ok?200:409,{'Cache-Control':'no-store'});res.end(ok?String(i):'failed')
  };
  const steps=[...auth(3).filter(s=>!s.startsWith(':grab ')),'hoopQA.init(true)'];
  for(let i=0;i<points.length;i++){
    steps.push('(()=>{window.arrival=-1;fetch("/test-hoop/'+i+'").then(r=>r.text()).then(n=>window.arrival=Number(n));return true})()',
      until('window.arrival==='+i+'&&hoopQA.ready('+i+')'),wait(150),'hoopQA.shoot('+i+')');
    if(i===0||i===7)steps.push(wait(130),snap('net-hoop-'+i))
  }
  steps.push(...exit);
  srv.http.removeListener('request',serve);srv.http.on('request',visit);
  try{
    const log=await launch('school-hoops',steps,1152,648);
    const rows=log.split(/\r?\n/).filter(s=>s.startsWith('{')&&s.includes('"tag":"goal"')).map(JSON.parse);
    writeFileSync(join(work,'school-hoops.json'),JSON.stringify({arrivals,rows},null,2));
    assert.equal(rows.length,8);
    assert.deepEqual(rows.map(r=>r.i),points.map((_,i)=>i));
    assert(rows.every(r=>r.net&&r.gl===0));
    assert.equal(new Set(rows.map(r=>r.id+'/'+r.side)).size,8);
    assert.equal(rows.reduce((n,r)=>n+r.score,0),20);
    assert.equal(new Set(arrivals.map(r=>r.shift)).size,8);
    assert.equal(new Set(arrivals.map(r=>r.cash)).size,1);
    assert.equal(new Set(arrivals.map(r=>r.bag)).size,1);
    assert.equal(srv.r.players.size,0);
    console.log('PASS street hoops',rows.map(r=>[r.id,r.side,r.score]))
  }finally{
    srv.http.removeListener('request',visit);srv.http.on('request',serve)
  }
}
