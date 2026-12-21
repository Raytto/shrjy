// Browser integration, previewHost only. Reuses the real court, renderer, keys,
// city avatars and match clock. No hooks are compiled into the shipping sources.
import {build,pack,unpack} from '../build.mjs';
import assert from 'node:assert/strict';
import {join,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {mkdirSync,mkdtempSync,writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
function test(){
 const r=beachRules(),step=1/60;
 let c,s,checks=0,dist=0,received=0,seen=-1,veh;
 const ok=(a,msg)=>{if(!a)throw Error(msg);checks++};
 function press(k,d){window.dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{bubbles:true,code:'Key'+k,cancelable:true}))}
 function tap(k){press(k,true);press(k,false)}
 function view(){
   viewCamera(step);display(step);
   if(RiverSport.active())for(const id of ['clock','promptBar','impactStrip','belt'])ok(getComputedStyle($(id)).display==='none','Obstructed view '+id);
   ok(camera.position.toArray().every(Number.isFinite)&&!renderer.getContext().getError(),'render');
   return [s?.phase,s?.rally,s?.pts,s?.last,received,checks]
 }
 function start(mobile){
   capturing=true;soundOn=false;beginGame(false,0,true);closeSheet(false);leaveLook(false);
   guard.touring=true;guard.nextIn=null;guard.trial=19;setHour(13,true);BasinRain.choose(1);
   modeCam=0;touchUI=touchPinned=mobile;mouseMode=!mobile;guard.compatibleLook=!mobile;
   if(!mobile)restoreCompatibleLook();syncUI();
   ok(RiverSport.sand.length===10,'courts');
   for(const p of RiverSport.sand){
     const b=r.world(p.idx,0,7.536);
     ok(blip(b,p)<.0001&&blip(r.world(p.idx,0,0),p.mid)<.0001,'court and server differ');
     for(let i=-4;i<=4;i++)for(let j=-8;j<=8;j++)if(j){
       const w=r.world(p.idx,i,j);
       ok(!obAt(w.x,.03,w.z,.235,1.77,.012),'blocked court '+[p.idx,i,j,w.x,w.z])
     }
   }
   c=RiverSport.sand[0];
   Object.assign(player,{x:c.x,z:c.z,a:.29887,y:0,p:-.1,ground:true,swim:false,fly:false,vx:0,vy:0,vz:0});
   cool=0;closestActors();view();ok(RiverSport.near()===c,'not at entrance');
   return view()
 }
 function enter(){
   if(touchUI)streetKey(true);else tap('E');
   s=RiverSport.match();ok(getComputedStyle($('rest')).display==='none'&&getComputedStyle($('impactStrip')).display==='none','score is covered');ok(s?.phase==='serve'&&s.team.filter(a=>a.id==null).length===3,'join '+gate);
   return view()
 }
 function steer(x,y){
   for(const [k,v] of [['W',y>.06],['S',y<-.06],['A',x<-.06],['D',x>.06]])if(pressed.has('Key'+k)!==v)press(k,v)
 }
 function advance(target){
   for(let k=0;k<18000;k++){
     const a=s.team[0],b=s.ball,show=r.visible(s,0);
     let x=-1.8,y=4.12;
     if(show){x=b.u;y=b.v}
     steer(x-a.u,a.v-y);
     sim+=step;controlHero(step);RiverSport.tick(step);
     ok(RiverSport.active()&&player.volley&&modeCam===1&&a.v>=.77&&a.v<=8.15&&abs(a.u)<=4.1,'out of bounds');
     if(s.last===0&&s.rally>1&&s.seq!==seen){received++;seen=s.seq}
     dist=max(dist,a.dist);
     if(target==='out'&&b?.to===1&&b.t>b.T*.23)break;
     if(target==='predict'&&b?.to===0&&b.t>b.T*.24&&!show)break;
     if(target==='circle'&&show&&b.t>b.T*.62&&!b.tried)break;
     if(target==='return'&&received||target==='finish'&&s.win>=0)break;
     if(k===17999)throw Error('no '+target)
   }
   return view()
 }
 function recover(){
   steer(0,0);ok(s.win>=0&&dist>8&&received>0,'no human action');
   for(let k=0;k<210;k++)RiverSport.tick(step);
   ok(!RiverSport.active()&&!document.body.classList.contains('beachPlaying')&&modeCam===0&&!player.volley,'match cleanup');
   Object.assign(player,{x:c.x,y:0,z:c.z});enter();RiverSport.tick(.5);RiverSport.tick(.5);RiverSport.tick(.5);RiverSport.tick(.5);
   tap('E');tap('E');ok(!RiverSport.active()&&!player.volley,'double leave');
   return view()
 }
 function orange(){
   if(vehicle)board();
   const x=RoadReal.avenueX(155)+7.935;
   followBack=true;restorePerspective(null);
   const car=veh=addCar(x,155,.08,0xf58b2d,2,false,true),dx=-(car.def.w*.5+1.16);
   Object.assign(player,{x:x+cos(car.a)*dx-sin(car.a)*.2,y:car.y,z:155+sin(car.a)*dx+cos(car.a)*.2,a:car.a+HPI,p:-.14,
     vx:0,vy:0,vz:0,speed:0,ground:true,swim:false,fly:false});
   viewCamera(.04);board(car);
   for(let i=0;i<180&&!Takeover.leaving(car);i++)simulate(step);
   ok(Takeover.active()&&Takeover.leaving(car),'takeover');
   return film(4)
 }
 function film(n){
   for(let i=0;i<n;i++)simulate(step);
   view();return [!!vehicle,Takeover.active(),veh.door,checks]
 }
 function finish(){film(180);ok(vehicle===veh&&!Takeover.active(),'driver seat');return ['BEACH PASS',checks,dist,received]}
 window.bv={};
 for(const [k,v] of Object.entries({start,enter,advance,recover,orange,film,finish})){
   window.bv[k]=(...args)=>{try{return window.bvErr||v(...args)}catch(e){return window.bvErr='ERROR '+e.stack}}
 }
}
const [exe='tools/film/previewHost.exe',w='1280',h='720',mode='desktop']=process.argv.slice(2);
const base=join(process.env.CWW_JOB_RUNTIME||tmpdir(),'beach');mkdirSync(base,{recursive:true});
const dir=mkdtempSync(join(base,'play-')),end='\n})();</script>';
const html=unpack(build());assert.ok(html.includes(end));
writeFileSync(join(dir,'game.html'),pack(html.replace(end,()=> '\n('+test.toString()+')();'+end)));
const shot=(name,expr)=>'bv.'+expr+'\n:wait 125\n:grab '+name+'.png';
const steps=[shot('at-net','start('+(mode==='touch')+')'),shot('team','enter()'),
 ...['out','predict','circle','return','finish'].map(k=>shot(k,'advance("'+k+'")')),
 'bv.recover()',shot('door','orange()'),shot('driver','film(13)'),shot('landing','film(14)'),shot('sit','film(16)'),'bv.finish()'];
writeFileSync(join(dir,'steps.txt'),steps.join('\n')+'\n');console.log(dir);
const run=spawnSync(resolve(exe),['game.html','steps.txt',w,h,'profile'],{cwd:dir,encoding:'utf8',windowsHide:true,timeout:160000});
writeFileSync(join(dir,'log.txt'),run.stdout+'\n'+run.stderr);
console.log(run.stdout.slice(0,1100),run.stderr.slice(0,210));assert.ifError(run.error);assert.equal(run.status,0);
assert.ok(run.stdout.includes('BEACH PASS')&&!run.stdout.includes('ERROR')&&run.stdout.includes('Check [[],0]'));
