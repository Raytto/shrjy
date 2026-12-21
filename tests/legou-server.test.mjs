// Authoritative race module, real course catalogue, fee and completion
// paths. No renderer, public sockets, user accounts or external services.
import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {mkdtempSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {openAccounts} from '../hosting/online/accounts.mjs';
import activity from '../hosting/online/activity.mjs';
import motor from '../hosting/online/motor.mjs';
import {clubs} from '../hosting/online/activity-race.mjs';
import {speedLimit,raceLimits,pilot,rivals} from '../hosting/online/activity-pace.mjs';
import tracks from '../hosting/online/race-tracks.mjs';
import exits from '../hosting/online/track-exits.mjs';
import prior from '../hosting/online/circuit-prior.mjs';
import RaceWard from '../hosting/online/race-ward.mjs';

const track=tracks.legou,models=[23,32,33];
const apron={x:-193,y:.72,z:344.79,a:1.25},line={x:-200,y:.72,z:353,a:Math.PI/2};
const club=id=>clubs.find(q=>q.id===id);
function lobby(){
  let now=1800000000000;
  const players=new Map();
  const ctx={players,modules:{},clock:()=>now,save(){},
    send(p,m){p.mail.set(m.t,structuredClone(m))},
    broadcast(m,except){for(const p of players.values())if(p!==except)ctx.send(p,m)},
    notice(p,text){p.notice=text},
    teleport(p,x,y,z,a,clear){Object.assign(p,{x,y,z,a});p.shift++;p.warps.push({x,y,z,a,clear});return true},
    pay(p,n){if(p.cash<n)return false;p.cash-=n;p.ledger.push(-n);return true},
    earn(p,n){p.cash+=n;p.ledger.push(n);return true},
    receipt(p,...r){p.receipts.push(r)}
  };
  const game=ctx.modules.activity=activity(ctx);
  function guest(pos=apron){
    const slot=players.size,id='rider'+slot;
    const p={id,slot,name:'车手'+slot,avatar:1,hp:100,cash:500,started:true,activity:null,ride:null,
      ledger:[],receipts:[],data:{},shift:0,warps:[],mail:new Map(),...pos};
    players.set(id,p);ctx.modules.motor?.join(p);game.join(p);
    return p
  }
  const send=(p,name,body)=>game.handle(p,{t:'activity.'+name,...body});
  const enter=(p,style=23,params={})=>send(p,'create',{
    kind:'race',track:'legou',style,laps:3,rental:100,solo:true,...params});
  const advance=ms=>{now+=ms;game.tick(ms/1000,now)};
  return {ctx,game,guest,send,enter,advance}
}

test('the original seven venues, two Ring races and the separate D4 catalogue coexist',()=>{
  const {guest,game,advance}=lobby(),p=guest();
  const {clubs:original,ringCourses,kartCourses,regattas}=p.mail.get('activity.clubs');
  assert.equal(original.length,7);
  assert.deepEqual(ringCourses.map(c=>c.id),['ringse','ringsw']);
  assert.deepEqual(kartCourses.map(c=>c.id),['legou']);
  assert.ok(!original.concat(ringCourses).some(c=>c.id==='legou'));
  const all=original.concat(ringCourses,kartCourses);
  assert.deepEqual(all.map(c=>c.id).sort(),Object.keys(tracks).sort());
  assert.ok(regattas.every(c=>c.water&&!all.some(b=>b.id===c.id)));
  assert.equal(club('legou').name,'乐狗卡丁车场');
  assert.match(club('kart').name,/十陵/);assert.match(club('gp').name,/天府/);
  assert.deepEqual(club('legou').styles,models);
  assert.deepEqual(club('legou').currentStyles,club('kart').currentStyles);
  assert.equal(club('legou').cap,7);
  assert.equal(club('legou').limits.length,3);
  assert.deepEqual(club('legou').limits,raceLimits(track));
  assert.notDeepEqual(club('legou').limits,club('kart').limits);
  p.disconnected=1;game.disconnect(p);p.disconnected=0;game.resume(p);
  assert.deepEqual(p.mail.get('activity.clubs').kartCourses,kartCourses);
  // Practice and driving through an entrance cannot charge the player
  // without a request to enter a race.
  advance(20000);assert.equal(p.activity,null);assert.deepEqual(p.ledger,[])
});

test('D4 matches all 104 frozen deck samples and has its own seven grid positions and timing gates',()=>{
  assert.equal(track.length,334.611);assert.equal(track.w,3.55);
  assert.equal(track.line.length,225);assert.equal(track.stations.length,28);
  assert.equal(track.grid.length,7);assert.equal(prior.kart.length,104);
  for(const [x,y,z,u] of prior.kart){
    const [X,Y,Z]=track.line[Math.round(u*(track.line.length-1))];
    assert.ok(Math.hypot(X-x,Y-y,Z-z)<.003,'old kart station '+u)
  }
  const ward=RaceWard.from(track);
  assert.ok(ward.inside(line.x,line.y,line.z));
  assert.ok(!ward.inside(apron.x,apron.y,apron.z,.68));
  assert.ok(!ward.inside(line.x,-1.2,line.z));
  assert.ok(!RaceWard.from(tracks.kart).inside(line.x,line.y,line.z));
  for(const [x,y,z] of track.grid.concat(track.stations))assert.ok(ward.inside(x,y,z));
  for(const {x,y,z} of [apron,line,{x:-204,y:.13,z:278},{x:-217.42,y:.72,z:341.12}]){
    assert.ok(track.zones.some(([a,b,c,r])=>Math.hypot(x-a,z-c)<r&&Math.abs(y-b)<3.5))
  }
  for(const style of models){
    assert.equal(speedLimit(track,style),48);
    assert.equal(speedLimit(track,style),speedLimit(tracks.kart,style))
  }
});

test('AI uses kart widths, all rental styles and the local deadline for each lap option',()=>{
  const ward=RaceWard.from(track);
  for(const laps of [1,2,3]){
    const heat={id:'0000abcd',members:[{style:23}],laps},bots=rivals(track,heat);
    assert.equal(bots.length,6);assert.deepEqual(new Set(bots.map(p=>p.style)),new Set(models));
    for(let i=1;i<=bots.length;i++){
      const driver=pilot(track,heat,i);
      assert.ok(driver.finish>0&&driver.finish<club('legou').limits[laps-1]);
      for(let t=0;t<=driver.finish;t+=250){
        const p=driver.sample(t);
        assert.ok(ward.inside(p.x,p.y,p.z));
        assert.ok(p.speed>=0&&p.speed<=22)
      }
    }
  }
});

test('a GP car, an outdated rent quote or an invalid race length cannot reserve a D4 seat or charge a fee',()=>{
  for(const [style,options] of [[22,{}],[23,{rental:0}],[23,{laps:4}],[33,{garage:true}]]){
    const {ctx,guest,enter}=lobby(),p=guest();
    enter(p,style,options);
    assert.equal(p.activity,null);assert.equal(ctx.ward.active,false);
    assert.equal(p.warps.length,0);assert.deepEqual(p.ledger,[]);
    assert.equal(p.cash,500);assert.ok(!p.data.activity?.pending);
    assert.ok(!p.mail.has('activity.race'))
  }
});

for(const style of models)test('legou style '+style+' completes three laps with one charge, receipt and result',()=>{
  const {ctx,game,guest,enter,send,advance}=lobby(),p=guest();
  enter(p,style);
  assert.equal(p.activity,'race',p.notice);
  const start=p.mail.get('activity.race'),{room}=start;
  assert.equal(start.track,'legou');assert.equal(start.name,'乐狗卡丁车场');
  assert.equal(start.members.length,7);assert.equal(start.members[0].style,style);
  assert.ok(start.members.slice(1).every(v=>v.ai&&models.includes(v.style)));
  assert.deepEqual(p.ledger,[-120]);assert.ok(ctx.ward.inside(p));
  advance(3000);
  let seq=0,last;
  for(let lap=0;lap<3;lap++)for(const [i,[x,y,z,a]] of track.stations.entries()){
    advance(900);
    const point={x:x+Math.sin(a)*.4,y,z:z-Math.cos(a)*.4,a};
    Object.assign(p,point);
    last={...point,room,seq:++seq,revision:0,speed:14,pitch:0,roll:0};
    send(p,'drive',last);
    if(i===4&&lap===0){
      p.disconnected=ctx.clock();game.disconnect(p);
      p.disconnected=0;game.resume(p);
      assert.equal(p.mail.get('activity.race').track,'legou');
      assert.equal(p.mail.get('activity.reset').next,5);
      assert.deepEqual(p.ledger,[-120])
    }
  }
  const field=p.mail.get('activity.field'),row=field.rows[0];
  assert.equal(field.over,true,'accepted '+row[8]+' stations');
  assert.equal(row[8],84);assert.equal(row[11],75600);
  assert.deepEqual(field.splits[0],[25200,50400,75600]);
  assert.equal(p.receipts.length,1);
  assert.deepEqual(p.receipts[0],['race','乐狗卡丁车场 · 第 '+row[10]+' 名',row[12],row[11],120]);
  assert.equal(p.cash,380+row[12]);assert.equal(p.data.activity.pending.paid,0);
  send(p,'drive',last);send(p,'drive',{...last,seq:++seq});
  assert.equal(p.receipts.length,1);assert.equal(p.cash,380+row[12]);
  assert.equal(ctx.ward.active,false);
  send(p,'leave',{room});
  assert.equal(p.data.activity.pending,undefined);
  for(const k in apron)assert.equal(p[k],apron[k])
});

test('local registration requires this venue and does not merge an adjacent heat or move a distant visitor',()=>{
  const {ctx,guest,enter,advance,send}=lobby(),a=guest(),b=guest();
  const [x,y,z]=tracks.kart.zones[1],shiling=guest({x,y,z});
  const join={local:true,scheduled:true,solo:false};
  enter(shiling,23,join);
  assert.equal(shiling.activity,null);assert.deepEqual(shiling.ledger,[]);
  advance(1100);
  enter(a,32,join);enter(b,33,join);enter(shiling,23,{...join,track:'kart'});
  const rooms=a.mail.get('activity.rooms').rooms;
  assert.deepEqual(rooms.map(r=>[r.track,r.members.length]),[['legou',2],['kart',1]]);
  assert.deepEqual(a.ledger,[]);assert.deepEqual(shiling.ledger,[]);
  advance(10000);
  assert.equal(a.mail.get('activity.race').track,'legou');
  assert.equal(shiling.mail.get('activity.race').track,'kart');
  assert.deepEqual(a.mail.get('activity.wards').tracks,['legou','kart']);
  assert.ok(ctx.ward.inside(line)&&ctx.ward.inside(shiling));
  for(const p of [a,b]){
    assert.deepEqual(p.ledger,[-120]);
    send(p,'leave',{room:rooms[0].id})
  }
  assert.ok(!ctx.ward.inside(line)&&ctx.ward.inside(shiling));
  assert.deepEqual(shiling.mail.get('activity.wards').tracks,['kart']);
  send(shiling,'leave',{room:rooms[1].id});assert.equal(ctx.ward.active,false)
});

test('the D4 grid protects the deck and relocates bystanders only to checked dry exits',()=>{
  const {ctx,guest,enter,send}=lobby(),driver=guest(),visitor=guest(line),under=guest({...line,y:-1.2});
  const exitsHere=exits.legou;
  assert.ok(exitsHere?.length>2&&exitsHere.some(v=>v[3]));
  enter(driver,23);
  assert.equal(visitor.warps.length,1);assert.equal(under.warps.length,0);
  assert.ok(!ctx.ward.inside(visitor,.68));
  assert.ok(exitsHere.some(([x,y,z])=>x===visitor.x&&y===visitor.y&&z===visitor.z));
  assert.ok(ctx.ward.denied(driver));
  assert.ok(ctx.ward.hit({...line,y:20},line));
  const late=guest();
  assert.deepEqual(late.mail.get('activity.wards').tracks,['legou']);
  const rubble={k:'e-17.29',d:[14],x:late.x,z:late.z},tile={x:-198,z:354};
  assert.ok(ctx.ward.damage(late,rubble,tile));
  send(driver,'leave',{room:driver.mail.get('activity.race').room});
  assert.deepEqual(late.mail.get('activity.wards').tracks,[]);
  assert.equal(ctx.ward.damage(late,rubble,tile),false);
  assert.equal(ctx.ward.hit({...line,y:20},line),null)
});

test('seven entrants clear seven occupied street cars and pedestrians to separate checked positions',()=>{
  const {ctx,guest,enter,advance,send}=lobby(),cars=ctx.modules.motor=motor(ctx);
  const racers=track.grid.map(()=>guest());
  const fleet=track.grid.map(([x,y,z,a])=>{
    const location={x,y,z,a},driver=guest(location),passenger=guest(location);
    cars.handle(driver,{t:'motor.claim',seq:1,style:0,hp:100,...location});
    assert.ok(driver.ride,driver.mail.get('motor.error')?.text);
    const {id}=driver.ride;
    cars.handle(passenger,{t:'motor.board',seq:1,id});
    assert.ok(passenger.ride?.seat>0,passenger.mail.get('motor.error')?.text);
    return {driver,passenger,id,seat:passenger.ride.seat,step:driver.shift,other:passenger.shift}
  });
  const walkers=track.grid.map(([x,y,z,a])=>guest({x,y,z,a}));
  for(const [i,p] of racers.entries())enter(p,models[i%3],{local:true,scheduled:true,solo:false});
  advance(10000);
  const race=racers[0].mail.get('activity.race');
  assert.equal(race.members.length,7);assert.ok(race.members.every(m=>!m.ai));
  for(const p of racers){
    assert.equal(p.activity,'race');assert.ok(ctx.ward.inside(p));
    assert.deepEqual(p.ledger,[-120])
  }
  const parked=[];
  function check(p,car){
    assert.ok(!ctx.ward.inside(p,car?2.95:.68));
    assert.ok(exits.legou.some(([x,y,z,c])=>p.x===x&&p.y===y&&p.z===z&&(!car||c)));
    assert.equal(p.warps.at(-1).clear,true);assert.deepEqual(p.ledger,[]);
    for(const q of parked)assert.ok((p.x-q.x)**2+(p.z-q.z)**2>=(car||q.ride?26:1.52),
      'overlap at '+[p.x,p.z]+' and '+[q.x,q.z]);
    parked.push(p)
  }
  for(const {driver:d,passenger:p,id,seat,step,other} of fleet){
    check(d,true);
    assert.equal(d.shift,step+1);assert.equal(p.shift,other+1);
    assert.deepEqual([d.ride.id,d.ride.seat,p.ride.id,p.ride.seat],[id,0,id,seat]);
    assert.deepEqual([p.x,p.y,p.z],[d.x,d.y,d.z])
  }
  for(const p of walkers){assert.equal(p.shift,1);check(p,false)}
  for(const p of racers)send(p,'leave',{room:race.room});
  assert.equal(ctx.ward.active,false);
  for(const {driver,passenger,id} of fleet)assert.deepEqual([driver.ride.id,passenger.ride.id],[id,id])
});

test('a packed apron uses the unoccupied bank first, then the least obstructed checked bay',()=>{
  const {ctx,guest}=lobby(),ward=ctx.ward;
  ward.open({id:'full',track:'legou'});
  const bays=exits.legou.filter(a=>a[3]).map(([x,y,z])=>({x,y,z}));
  const gap=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z);
  const far=bays.reduce((p,q)=>gap(p,line)>gap(q,line)?p:q);
  const parked=bays.filter(p=>gap(p,far)>=5.1).map(p=>guest(p));
  const best=ward.relocate(line,4.5);
  assert.ok(gap(best,line)>44&&parked.every(p=>gap(p,best)>=5.09));
  for(const p of bays)if(gap(p,far)<5.1)parked.push(guest(p===far?{...p,x:p.x+.6}:p));
  const next=ward.relocate(line,4.5);
  assert.deepEqual(next,far);
  assert.ok(parked.every(p=>gap(p,next)>0));
  ward.close({id:'full',track:'legou'})
});

test('current SQLite positions, drop and return address on the restored deck never replay an old move',t=>{
  const root=mkdtempSync(join(process.env.CWW_JOB_RUNTIME||tmpdir(),'legou-save-'));
  t.after(()=>rmSync(root,{recursive:true,force:true,maxRetries:3}));
  openAccounts(root,{}).close();
  const db=new DatabaseSync(join(root,'players.sqlite'));
  db.prepare('INSERT INTO users VALUES (?,?,?,?,?,?,?,?,?)').run('local','guest','proof','车手',1,500,null,'{}',100);
  db.close();
  const data={field:{lastFall:line},activity:{pending:{kind:'race',home:[-204,.706,342,.4],paid:120}}};
  const drops=[{...line,id:'drop',items:[{...line,id:'item',kind:'cash',qty:2}],until:1900000000000}];
  const writing=openAccounts(root,{});
  try{writing.flush([{...writing.load('local'),...line,data,ledger:[]}],drops)}finally{writing.close()}
  for(let i=0;i<2;i++){
    const store=openAccounts(root,{});
    try{
      const p=store.load('local');
      assert.deepEqual(p.pos,line);assert.equal(p.cash,500);
      assert.deepEqual(p.data.activity,data.activity);assert.deepEqual(p.data.field.lastFall,line);
      assert.deepEqual(store.loadWorld('street_drops'),drops)
    }finally{store.close()}
  }
});
