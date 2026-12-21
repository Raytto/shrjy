// Run via SHRJY_FIXTURE=tests/expansion-online.mjs and
// node tests/online-game.mjs custom [metro|gas|ev]. Loopback test accounts.
import {rideSteps} from './side-parking-online.mjs';
import {promptSteps} from './motor-prompt.mjs';
import {stationPath} from './metro-path.mjs';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import sites from '../hosting/online/motor-stops.mjs';
import {metro} from '../hosting/online/transit-map.mjs';
import {maxHp,nearestHospital} from '../hosting/online/vitals.mjs';
export default async function({srv,work,auth,launch,wait,snap,until,at,click,key,sheet,faults,exit}){
  const mode=process.argv[3]||'all',ctx=srv.r.ctx;
  assert(['metro','gas','ev','all'].includes(mode));
  const {transit,motor,field}=ctx.modules;
  const move=transit.handle,joinMotor=motor.join,handleMotor=motor.handle,tick=field.tick;
  const up=k=>key(k).replace('keydown','keyup'),press=k=>[key(k),up(k)];
  const rows=[];
  let current;
  motor.join=p=>{
    const {site,style,origin}=current;
    current.player=p;
    if(site)p.data.motor={garage:{[style]:{hp:100,fuel:47}}};
    joinMotor(p);p.nextSpawn=ctx.clock()+140000;
    if(site)ctx.earn(p,5000,'本机补能测试');
    assert(ctx.teleport(p,origin.x,origin.y,origin.z,origin.a))
  };
  transit.handle=(p,m)=>{
    move(p,m);
    current.transit.push([m.t,m.i,m.j,m.dir,p.shift,p.x,p.z,p.transit?.i]);
    if(m.t==='transit.exit'&&!p.transit)current.out=ctx.clock()
  };
  field.tick=(dt,t)=>{
    const run=current,p=run?.player;
    if(p&&run.out&&t-run.out>1900&&!run.forced){
      // Model a persisted pending rescue at the player’s actual street
      // position. The room selects the hospital and owns the recovery.
      run.forced=t;
      const h=nearestHospital(p);
      run.hospital=h;
      p.hp=p.data.field.hp=0;
      p.data.field.rescue={id:h.id,until:t,cost:0}
    }
    tick(dt,t);
    if(!p||p.disconnected||!p.started)return;
    if(run.forced&&!run.recovered&&p.hp===maxHp)run.recovered={x:p.x,y:p.y,z:p.z,a:p.a,shield:p.invuln-t};
    run.samples.push([t,p.x,p.z,p.ride?.seat,p.hp,p.shift])
  };
  motor.handle=(p,m)=>{
    const {site,style,origin}=current;
    // Seed a private garage delivery in the drive-through lane. All
    // subsequent board, motion, quote and payment messages are the real UI.
    if(site&&m.t==='motor.deliver')Object.assign(m,origin);
    const cash=p.cash,res=handleMotor(p,m);
    if(site&&m.t==='motor.deliver')ctx.teleport(p,m.x-1.91*Math.cos(m.a),m.y,m.z-1.91*Math.sin(m.a),m.a+Math.PI/2);
    current.motor.push([m.t,m.site,m.action,m.price,cash-p.cash,p.data.motor?.garage?.[style]?.fuel,p.x,p.z]);
    return res
  };
  function start(kind,i,origin,site,style){
    current={kind,i,origin,site,style,samples:[],motor:[],transit:[]};
    rows.push(current)
  }
  async function ride(){
    const i=16,to=17;
    const [,,,x,y,z,a]=metro[i][0];
    start('metro',1,{x:x+Math.sin(a)*2.15,y,z:z-Math.cos(a)*2.15,a:a+Math.PI});
    const {descend,ascend,toDoor}=stationPath({at,key,until,snap});
    const hidden=at('#metroExit')+'.hidden',underground='document.body.classList.contains("underground")';
    await launch('south',[...auth(1),wait(640),snap('south-street'),key('W'),until(underground),up('W'),
      ...descend,click('#metroSouth'),...toDoor('A'),click('#metroGo'),until(hidden),snap('south-train'),
      until(at('#metroName')+'.innerText.includes("科学城")'),snap('south-approach'),
      until('!'+hidden),click('#metroGate'),until(at('#metroGate')+'.innerText.includes("A2")'),
      snap('south-destination'),...ascend,until('!'+underground),wait(490),snap('south-gate'),
      until(at('#onToasts')+'.textContent.includes("华西天府医院")'),wait(380),snap('hospital-landing'),
      key('W'),wait(950),up('W'),wait(500),snap('hospital-street'),faults,...exit],1110,650);
    const {transit:trace,hospital,recovered,samples}=current;
    assert.deepEqual(trace.map(t=>t.slice(0,2)),[['transit.enter',i],['transit.board',i],['transit.alight',to],['transit.exit',to]]);
    assert.equal(trace[1][3],1);
    const turn=trace.at(-1);assert.equal(turn[2],1);
    const [,,,X,,Z]=metro[to][1];
    assert(Math.hypot(turn[5]-X,turn[6]-Z)<.021);
    assert.equal(hospital.id,12);
    assert.equal(recovered.x,hospital.x);assert.equal(recovered.z,hospital.z);
    assert.equal(recovered.shield,15000);
    const end=samples.at(-1),walk=Math.hypot(end[1]-hospital.x,end[2]-hospital.z);
    assert(walk>.25&&walk<12);
    console.log('PASS south Line 1, A2, hospital rescue and walk',walk.toFixed(2))
  }
  async function fill(kind,idx,style,siteId){
    const site=sites[siteId];
    const origin={x:site.x-9*Math.sin(site.a),y:.05,z:site.z+9*Math.cos(site.a),a:site.a};
    start(kind,idx,origin,site,style);
    const brake=key('X').replace('KeyX','Space').replace('key:"x"','key:" "');
    const pick=(cmd,n)=>click('[data-mn="'+cmd+'"]'+(n==null?'':'[data-ref="'+n+'"]'));
    const hud=at('#mn-dash')+'.innerText';
    const script=[...auth(idx),wait(560),...press('P'),until(at('#onContent')),click('[data-app="garage"]'),pick('inspect',style),pick('order'),
      wait(970),...rideSteps(until,'驾驶'),until(hud+'.includes("驾驶")'),snap(kind+'-lane'),
      key('W'),wait(750),up('W'),brake,wait(1700),brake.replace('keydown','keyup'),snap(kind+'-stop'),...promptSteps(until,'#mn-dash [data-mn="visit"]'),
      until(at('[data-mn="fill"]')),sheet,snap(kind+'-quote'),pick('fill'),wait(1200),snap(kind+'-paid'),faults,...exit];
    await launch(kind,script,1110,650);
    const {motor:log,samples}=current,visits=samples.filter(s=>s[3]===0),first=visits[0],last=visits.at(-1);
    assert(first&&last);
    const distance=Math.hypot(last[1]-first[1],last[2]-first[2]);
    assert(distance>.12&&distance<23);
    assert.equal(first[5],last[5]);
    const rate=log.find(s=>s[0]==='motor.rates'),payments=log.filter(s=>s[0]==='motor.service');
    assert.equal(rate[1],siteId);assert.equal(payments.length,1);
    const [,id,action,price,spent,fuel,x,z]=payments[0];
    assert.equal(id,siteId);assert.equal(action,'fill');assert.equal(price,spent);assert(price>0);
    assert.equal(fuel,100);assert(Math.hypot(x-site.x,z-site.z)<22);
    console.log('PASS',kind,site.name,'travel',distance.toFixed(2),'fee',spent,'fuel',fuel)
  }
  try{
    if(mode==='all'||mode==='metro')await ride();
    if(mode==='all'||mode==='gas')await fill('gas',5,24,49);
    if(mode==='all'||mode==='ev')await fill('ev',6,28,56);
    assert.equal(srv.r.players.size,0)
  }finally{
    field.tick=tick;transit.handle=move;motor.handle=handleMotor;motor.join=joinMotor;
    writeFileSync(join(work,'services.json'),JSON.stringify(rows.map(({player,...run})=>run)))
  }
}
