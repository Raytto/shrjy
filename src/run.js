window.siegeBoot(73,'加载地标和材质');
initDistrictTextures();
window.siegeBoot(82,'铺设道路和河流');
initTerrain();ridgeLine();
function simulate(t){
 if(Subway.active())return Subway.step(t);
 if(gate==="home"){sim+=t;now+=t;return}
 if(paused||guard&&freeCursor)return;
 now+=t;
 if(director)direct(t);
 cool=max(0,cool-t);if(!director)tickInput(t);
 const s=slow?t*.26:t;
 sim+=s;
 PlazaFlocks.tick();flyEffects(s);updateVortex(s);updateFalls(s);simulateFlow(s);carMotion(s);if(typeof VehicleAssist!=='undefined')VehicleAssist.tick(s);walkTown(s);controlHero(s);tickDiving(s);circuit(t);if(guard)battleTick(s);else if(!director){if(vehicle?.rig||libre.ready.some(x=>x>0))fleetTick(s);if(vehicle?.rig)smokeDamage(vehicle,s)}
 if(typeof GarageWear!=='undefined')GarageWear.step(s);if(typeof Streetscape!=='undefined')Streetscape.tick(s);
 if(typeof courtTick==='function')courtTick(s);
 if(typeof RideEvents!=='undefined')RideEvents.tick(s);
 runDebris(s);burn(s);runEffects(s);shaking*=exp(-s*4.63);kick*=exp(-s*8.3);lifting*=exp(-t*9);
 if(typeof StreetTrophy!=='undefined')StreetTrophy.tick(s);
}
function display(t){
 if(Subway.active())return Subway.paint(t);
 viewCamera(t);daylight();
 for(const b of moving)b.mesh.count=0;
 drawGarden();if(typeof drawBalls==='function')drawBalls();renderTown();shadowsUnder();drawEffects();if(typeof GarageWear!=='undefined')GarageWear.draw();drawInvaders();drawFires();drawServices();if(typeof RideEvents!=='undefined')RideEvents.draw();drawFlow();StreetNav.draw();guideBlock();birds();PlazaFlocks.draw();flyBanners();drawPulses();raceView();diveView();lampHalos();Daylife.draw();Junctions.draw();if(typeof LaneArt!=='undefined')LaneArt.draw();if(typeof Streetscape!=='undefined')Streetscape.draw();if(typeof FlightPark!=='undefined')FlightPark.draw();
 if(typeof parkRealDraw==="function")parkRealDraw(t);
 if(typeof expoRealDraw==="function")expoRealDraw(t);
 if(typeof fountainsDraw==="function")fountainsDraw();
 if(typeof northGateDraw==="function")northGateDraw();
 render();drawHand();drawHUD();if(frame%6===1)updateSound();updateSites()
}
function stepGame(t,paint=true){
 const n=max(1,ceil(t*60));for(let k=0;k<n;k++)simulate(t/n);
 if(paint)display(t)
}
function loop(stamp){
 requestAnimationFrame(loop);
 const start=performance.now(),raw=stamp-prev,t=min(.0833,max(.00001,raw*.001));prev=stamp;
 if(gate==='club'&&!capturing){Club.step(t);return}
 if(viewer&&!capturing){viewer.t+=t;sim+=t;display(t)}else if(!paused&&!capturing)stepGame(t);
 budgetTick(raw,performance.now()-start);
}
window.siegeBoot(90,'生成建筑和街区');
difficulty=1;beginGame(false,0,true);closeSheet(false);leaveLook(false);
if(touchUI)toast("推荐电脑 Chrome 游玩　·　触屏请横置",6);
window.siegeBoot(96,'准备光照和音效');
display(.015);TownSound.warm();
window.siegeBoot(100,'街区就绪');
$('splash').hidden=true;
requestAnimationFrame(loop);
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){suspendInput();if(ac)ac.suspend().catch(()=>{})}
 else{prev=performance.now();if(ac&&soundOn)ac.resume().catch(()=>{})}
});
