// Offline WebView, normal city geometry and avatar camera. The test places
// an existing wild bee behind a real measured wall for the obstruction case.
import {build,pack,unpack} from '../build.mjs';
import {writeFileSync,mkdtempSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
function inspect(){
 let n;
 const ensure=(ok,why)=>{if(!ok)throw Error(why)};
 function face(){
   const dx=n.x-player.x,dz=n.z-player.z;
   player.a=atan2(dx,-dz);
   player.p=atan2(n.y+n.height*.445-player.y-1.727,hypot(dx,dz));
   aiming=true;aimBlend=1;modeCam=0;display(.016)
 }
 function ray(origin=camera.position){
   const d=enemyCenter(n).sub(origin).normalize();
   return gameCast(origin,d,110,0,.088,true,false,false)
 }
 function reading(tag){
   const cast=ray(),gl=renderer.getContext().getError();ensure(!gl,'graphics error '+gl);
   return {tag,first:cast.hits[0]?.n?.name||'none',block:cast.wall.o?.type||'none',n:[n.x,n.y,n.z],
     distance:blip(n,player),life:n.hp,wind:n.wind,player:guard.hp+guard.ward,alert:n.alert}
 }
 function start(){
   capturing=true;soundOn=false;
   beginGame(false,0,true);closeSheet(false);leaveLook(false);BasinRain.choose(2);setHour(13,true);
   Object.assign(guard,{touring:true,learn:false,nextIn:null,safe:0,crit:0});
   Object.assign(player,{x:549.1,z:-1453.84,y:0,vx:0,vy:0,vz:0,fly:false,ground:true});
   n=OrbWild.list.find(q=>q.kind==='moth'&&abs(q.homeX-542)<4);
   ensure(n,'missing original Jiangtan bee');
   mouseMode=false;touchUI=false;mutedUI=false;
   equip('rail');syncUI();face();face();
   ensure(ray().hits[0]?.n===n,'ray missing');
   return reading('aim')
 }
 function fire(){
   const other=OrbWild.list.filter(a=>a!==n).map(q=>[q,q.hp,q.alert]);
   const hp=n.hp;fireGuard(W*.5,H*.5);
   ensure(n.hp<hp&&n.hp>0&&n.alert>0,'no reaction');
   ensure(other.every(([q,h,a])=>q.hp===h&&a===q.alert),'unrelated animals were altered');
   face();return reading('hit')
 }
 function step(wind){
   const initial=guard.hp+guard.ward,d=blip(n,player);
   for(let i=0;i<385&&(wind?!n.wind:guard.hp+guard.ward===initial);i++){
     now+=1/60;sim+=1/60;battleEffects(1/60);OrbWild.tick(1/60)
   }
   face();
   if(wind)ensure(n.wind>0&&blip(n,player)<d-2,'no pursuit '+JSON.stringify(reading('stuck')));
   else ensure(guard.hp+guard.ward<initial,'no retaliation');
   return reading(wind?'pursuit':'retaliated')
 }
 function wall(){
   const R=CDRoads,A=R.homeQA,key='l-46.-265.1c',[x,z]=R.footprintCenter(key);
   for(let i=0;i<55;i++)R.update(x,z,1.727);
   const tile=R.tiles.get(R.id(floor(x/R.tileSpan),floor(z/R.tileSpan)));
   const b=tile.lots.find(b=>b.key===key),p=A.plan(b);
   const point=(u,v,y)=>V(...A.point(p,u,y,v));
   const a=point(4.375,-1.91,0),inside=point(4.375,1.311,1.18);
   Object.assign(player,{x:a.x,y:0,z:a.z});
   Object.assign(n,{x:inside.x,z:inside.z,y:inside.y,wind:0,alert:0});
   face();face();
   ensure(!ray().hits.some(h=>h.n===n)&&!OrbWild.exposed(n),'wild target hit through a building');
   const hp=n.hp;
   blastAt(point(4.375,-.68,1.39),7,5,0xcfeeff,'burst');
   ensure(n.hp===hp,'blast penetrated a closed wall');
   return reading('wall')
 }
 function ally(){
   const q=OrbWild.describe(n);
   ensure(OrbWild.capture(n),'capture failed');
   ensure(!OrbWild.hurt(n,10,'rail'),'captured animal was hit');
   const a=OrbWild.release(q,player.x+.9,player.y,player.z);
   ensure(a&&a.ally&&!a.wild,'ally release failed');
   a.spawn=0;n=a;face();
   ensure(!ray().hits.some(h=>h.n===a),'friendly collision');
   const health=a.hp;wound(a,100,'rail');
   ensure(a.hp===health,'ally damaged');
   return reading('ally')
 }
 function defend(){
   OrbWild.setup();
   Object.assign(player,{x:545,z:-1448,y:0,vx:0,vy:0,vz:0});
   n=OrbWild.list.find(q=>q.kind==='moth'&&abs(q.homeX-542)<4);
   const spawn=()=>OrbWild.release({id:'bee',kind:'moth',name:'电翅蜂',group:'mob'},544,0,-1448);
   function advance(steps){
     for(let i=0;i<steps;i++){now+=1/60;sim+=1/60;battleEffects(1/60);OrbWild.tick(1/60)}
   }
   const a=spawn(),start=n.hp;advance(68);const wild=n.hp;
   ensure(wild===start-8,'release did not attack neutral wildlife '+wild);
   ensure(OrbWild.capture(n),'test den not removed');
   spawnMob('pup',542,-1448);
   n=monsters.at(-1);n.spawn=0;
   const before=n.hp;advance(98);const street=n.hp;
   ensure(street===before-8,'release did not attack a patrol '+street);
   face();face();return {tag:'defend',wild:[start,wild],street:[before,street],ally:a.hp}
 }
 function expire(){
   const first=OrbWild.allies[0];
   for(let i=0;i<3;i++)OrbWild.release({id:'spider',kind:'web',name:'斑点蛛',group:'mob'},544,0,-1448);
   const cap=OrbWild.allies.length;
   ensure(first.dead&&cap===3,'fourth release did not retire oldest');
   player.x=575;
   for(let i=0;i<260;i++){now+=1/60;sim+=1/60;OrbWild.tick(1/60)}
   ensure(OrbWild.allies.length===3&&OrbWild.allies.every(a=>blip(a,player)>25),'companions followed away from release');
   const last=OrbWild.allies.slice();player.x=598;OrbWild.tick(1/60);
   ensure(!OrbWild.allies.length&&last.every(n=>n.dead),'distant releases remained');
   display(.016);return {tag:'expired',cap,remaining:OrbWild.allies.length,gl:renderer.getContext().getError()}
 }
 window.checkWild={start,fire,step,wall,ally,defend,expire}
}
const dir=mkdtempSync(join(process.env.CWW_JOB_RUNTIME||tmpdir(),'wild-views-'));
const host=resolve(process.env.SHRJY_QA_HOST||process.argv[2]).replace(/qaHost\.exe$/i,'previewHost.exe');
const body=unpack(build()).replace('return {init,nearLots,segments,','return {homeQA:WalkUpPlan,init,nearLots,segments,');
const i=body.lastIndexOf('})();</script>');assert(i>0);
writeFileSync(join(dir,'game.html'),pack(body.slice(0,i)+'('+inspect+')();\n'+body.slice(i)));
const commands=['start()','fire()','step(true)','step(false)','wall()','ally()','defend()','expire()'];
writeFileSync(join(dir,'steps.txt'),commands.flatMap((cmd,i)=>['checkWild.'+cmd,':grab '+i+'.png']).join('\n'));
console.log(dir);
const r=spawnSync(host,['game.html','steps.txt','1180','668','profile'],{windowsHide:true,cwd:dir,encoding:'utf8',timeout:105000});
writeFileSync(join(dir,'host.log'),r.stdout+'\n'+r.stderr);
if(r.error)throw r.error;
assert.equal(r.status,0);
const rows=r.stdout.trim().split(/\r?\n/);
console.log(rows.slice(-8));assert.equal(rows.at(-1),'Check [[],0]');
assert.equal(rows.filter(l=>l.startsWith('{')).length,commands.length);
assert.ok(!r.stdout.includes('ERROR'));
