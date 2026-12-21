// SHRJY_REAL_WAIT=1 SHRJY_FIXTURE=tests/activity-solo.mjs node tests/online-game.mjs custom
// Real WebView inputs, including the original seat, and a second player
// following the occupied track. Only the owned garage and spawn are fixtures.
import {rideSteps} from './side-parking-online.mjs';
import assert from 'node:assert/strict';
import tracks from '../hosting/online/race-tracks.mjs';
import {raceLimits} from '../hosting/online/activity-pace.mjs';
import {driveKart} from './activity-inputs.mjs';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';

export default async function solo({srv,work,auth,launch,wait,snap,until,at,click,key,sheet,faults,exit}){
 const {ctx}=srv.r,svc=ctx.modules.motor,club=ctx.modules.activity;
 const {handle,join:enter}=svc,act=club.handle,send=ctx.send;
 const from={x:-734.7,z:-6112.6,y:10.05,a:-.025};
 const stats={entries:[],grids:[],frames:0,botMoves:0,finish:null,seated:false,waiting:0,
   city:false,verified:false,uploads:[],crossings:0};
 let driver,watcher;
 svc.join=p=>{
    if(p.name==='街坊1'){
      driver=p;p.data.motor={garage:{24:{hp:86,fuel:48}}}
    }else {watcher=p;srv.r.ctx.earn(p,100,'本地租车测试')}
    enter(p);p.nextSpawn=Date.now()+295000;
    if(p===driver){ctx.earn(p,400,'本地车库测试');ctx.teleport(p,from.x,from.y,from.z,from.a)}
 };
 svc.handle=(p,m)=>{
    if(m.t==='motor.deliver')Object.assign(m,from);
    const v=handle(p,m);
    if(m.t==='motor.deliver')ctx.teleport(p,m.x-1.9*Math.cos(m.a),m.y,m.z-1.9*Math.sin(m.a),m.a+Math.PI/2);
    return v
 };
 club.handle=(p,m)=>{
    if(m.t==='activity.drive'&&p===watcher){
      stats.uploads.push(m.ms);
      if(m.gates?.length)stats.crossings+=m.gates.length
    }
    if(m.t==='activity.create'){
       stats.entries.push([p.name,m.track,m.solo,m.current,m.style,p.ride?.seat,p.cash]);
       if(p===driver&&m.current)stats.seated=p.ride?.seat===0
    }
    return act(p,m)
 };
 ctx.send=(p,m,...args)=>{
    if(m.t==='activity.race'&&p===watcher)stats.city=m.city===1;
    if(m.t==='activity.race')stats.grids.push([p.name,m.solo,m.members.length,m.members.filter(v=>v.ai).length,m.members[0].style,m.limit,p.ride?.seat??-1]);
    if(m.t==='activity.rooms'&&p===watcher&&m.rooms.some(v=>v.playing&&v.solo&&v.track==='kart'&&v.left>0))stats.waiting++;
    if(m.t==='activity.field'){
       stats.frames++;
       if(m.rows.slice(1).every(v=>v[9]>4))stats.botMoves++;
       if(m.rows[0][11]!=null){stats.finish=m.rows[0];stats.verified=!!m.verified?.[0]}
    }
    return send(p,m,...args)
 };
 const tap=k=>[key(k),key(k).replace('keydown','keyup')];
 const hit=sel=>[until(at(sel)+'&& !'+at(sel)+'.disabled'),click(sel)];
 const mn=k=>hit('[data-mn="'+k+'"]');
 const op=k=>'[data-act="'+k+'"]',press=k=>hit(op(k));
 const start=until(at('#cupView')+'&&!'+at('#cupView')+'.hidden');
 const centered=until('(()=>{const e=document.querySelector(".raceSignup"),r=e.getBoundingClientRect();return Math.abs(r.left+r.width/2-innerWidth/2)<3&&Math.abs(r.top+r.height/2-innerHeight/2)<4&&e.clientWidth>=e.scrollWidth-1})()');
 const back=until(at('#sheet')+'.hidden');
 const riders='[...document.querySelectorAll("#onNames:not([hidden])>.streetName[data-rider]:not([hidden])")]';
 const cam='document.querySelector("#onNames .streetName[data-side=self]:not([hidden])")||document.body.dispatchEvent(new KeyboardEvent("keydown",{code:"KeyX",key:"x",bubbles:true,cancelable:true}))';
 const play='('+driveKart.toString().replace(/\r?\n/g,' ')+')(13.5,'+tracks.kart.length+')';
 try{
    const owner=[...auth(1),wait(460),...tap('P'),...hit('[data-app="garage"]'),...mn('inspect'),...mn('order'),
       wait(860),...rideSteps(until,'驾驶'),until(at('#mn-dash')+'.innerText.includes("驾驶")'),
       wait(400),cam,key('X').replace('keydown','keyup'),until(riders+'.some(e=>e.dataset.side==="self")'),snap('car-name'),
       ...tap('U'),until(at(op('single'))),centered,wait(420),snap('modes'),...press('single'),snap('solo-list'),...press('trackkart'),...press('lap1'),
       ...press('own'),until(at(op('own'))+'.classList.contains("active")'),sheet,snap('seated'),...press('create'),start,
       wait(550),cam,key('X').replace('keydown','keyup'),until(riders+'.some(e=>e.dataset.side==="self")&&'+riders+'.some(e=>e.dataset.side==="peer")'),
       snap('grid-names'),wait(3950),...tap('X'),snap('solo-grid'),wait(6200),...tap('U'),until(at('#clubStandings')),sheet,snap('solo-standings'),
       ...hit('[data-netrace="leave"]'),back,wait(600),faults,...exit];
    const challenger=[...auth(2),wait(1350),...tap('P'),...hit('[data-app="race"]'),...press('single'),...press('trackkart'),
       until(at(op('remind'))),centered,sheet,snap('solo-wait'),...press('remind'),until(at(op('remind'))+'.innerText.includes("取消")'),
       until(at(op('create'))),...press('lap1'),...press('style32'),sheet,snap('solo-next'),...press('create'),start,play,
       ...Array.from({length:19},(_,i)=>until('window._kart.done||Date.now()-window._kart.start>'+((i+1)*11000))),
       until(at('#clubStandings')),sheet,snap('solo-results'),...hit('[data-netrace="leave"]'),back,wait(530),faults,...exit];
    const [a,b]=await Promise.all([launch('street',owner,1430,810),launch('next',challenger,812,410)]);
    assert(a.includes('当前车辆')&&a.includes('电脑')&&b.includes('等待下一场')&&
      (b.includes('奖金')||['冠军 ¥500','亚军 ¥300','季军 ¥100'].every(label=>b.includes(label))));
    assert(stats.seated&&stats.waiting>0);
    if(stats.city){
      assert(stats.botMoves>=3&&stats.verified&&stats.crossings>=tracks.kart.stations.length);
      assert(stats.uploads.length>=3&&stats.uploads.length<=Math.ceil(stats.finish[11]/5000)+2);
      assert(stats.uploads[1]-stats.uploads[0]>=5000)
    }else assert(stats.botMoves>22);
    const [limit]=raceLimits(tracks.kart);
    assert.deepEqual(stats.grids,[['街坊1',true,7,6,24,limit,-1],['街坊2',true,7,6,32,limit,-1]]);
    assert.equal(stats.entries.length,2);
    assert.equal(stats.finish?.[8],tracks.kart.stations.length);
    assert.equal(watcher.cash,30+stats.finish[12]);
    assert.equal(driver.cash,stats.entries[0][6]-20);
    assert(driver.data.motor.garage[24].hp<=86&&driver.data.motor.garage[24].fuel<=48);
    assert.equal(srv.r.players.size,0)
 }finally{
    svc.join=enter;svc.handle=handle;club.handle=act;ctx.send=send;
    console.log('SOLO',JSON.stringify(stats));writeFileSync(join(work,'solo.json'),JSON.stringify(stats))
 }
}
