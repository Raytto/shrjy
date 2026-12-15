window.siegeBoot(73,'加载地标和材质');await window.siegePaint();
// Compile both output variants while the CPU builds the districts.
if(renderer.extensions.has('KHR_parallel_shader_compile')){
 renderer.compile(scene,camera);
 renderer.setRenderTarget(refl);renderer.compile(scene,mirror);
 renderer.setRenderTarget(null);renderer.getContext().flush()
}
initDistrictTextures();
window.siegeBoot(82,'铺设道路和河流');await window.siegePaint();
initTerrain();ridgeLine();
function simulate(t,elapsed=t){
 if(Subway.active())return Subway.step(t);
 if(gate==="home"){sim+=t;now+=t;return}
 if(paused||hudPause)return;
 if(race?.cup)return GrandPrix.tick(t);
 now+=t;
 if(director)direct(t);
 cool=max(0,cool-t);if(!director)tickInput(t);
 const s=slow?t*.26:t;
 sim+=s;
 PlazaFlocks.tick();flyEffects(s);updateVortex(s);Interior.flush();updateFalls(s);simulateFlow(s);carMotion(s);if(typeof VehicleAssist!=='undefined')VehicleAssist.tick(s);walkTown(s);controlHero(s);tickDiving(s);circuit(t);if(guard)battleTick(s,elapsed);else if(!director){if(vehicle?.rig||libre.ready.some(x=>x>0))fleetTick(s);if(vehicle?.rig)smokeDamage(vehicle,s)}
 if(typeof GarageWear!=='undefined')GarageWear.step(s);if(typeof Streetscape!=='undefined')Streetscape.tick(s);
 Secrets.tick(s);
 if(typeof courtTick==='function')courtTick(s);
 if(typeof RideEvents!=='undefined')RideEvents.tick(s);
 runDebris(s);burn(s);runEffects(s);shaking*=exp(-s*4.63);kick*=exp(-s*8.3);lifting*=exp(-t*9);
 if(typeof StreetTrophy!=='undefined')StreetTrophy.tick(s);
}
function display(t){
 if(Subway.active())return Subway.paint(t);
 viewCamera(t);daylight();
 for(const b of moving)b.mesh.count=0;
 drawGarden();if(typeof drawBalls==='function')drawBalls();renderTown();shadowsUnder();drawEffects();if(typeof GarageWear!=='undefined')GarageWear.draw();drawInvaders();drawFires();drawServices();if(typeof RideEvents!=='undefined')RideEvents.draw();drawFlow();StreetNav.draw();guideBlock();birds();PlazaFlocks.draw();flyBanners();drawPulses();raceView();diveView();lampHalos();Daylife.draw();Junctions.draw();if(typeof LaneArt!=='undefined')LaneArt.draw();if(typeof Streetscape!=='undefined')Streetscape.draw();Secrets.draw();if(typeof FlightPark!=='undefined')FlightPark.draw();
 if(typeof parkRealDraw==="function")parkRealDraw(t);
 if(typeof expoRealDraw==="function")expoRealDraw(t);
 if(typeof fountainsDraw==="function")fountainsDraw();
 if(typeof northGateDraw==="function")northGateDraw();
 Interior.draw();Angling.draw();OrbTeam.draw();render();if(gate!=='angling'){drawHand();drawHUD()}if(frame%6===1)updateSound();updateSites()
}
function stepGame(t,paint=true,elapsed=t){
 const n=max(1,ceil(t*60));for(let k=0;k<n;k++)simulate(t/n,elapsed/n);
 if(paint)display(t)
}
let lastHudPaint=-1e4;
function loop(stamp){
 requestAnimationFrame(loop);
 const start=performance.now(),raw=stamp-prev,t=min(.0833,max(.00001,raw*.001));prev=stamp;
 // Paint a new backdrop after the loading screen is removed, on resize,
 // and when returning to a paused tab. Never tick the simulation to do it.
 if(!capturing&&paused&&gate==='pause'&&pauseFrameDirty&&!document.hidden){
   pauseFrameDirty=false;display(.001)
 }
 if(gate==='angling'&&!capturing){Angling.step(t);display(t);return}
 if(gate==='club'&&!capturing){Club.step(t);return}
 if(viewer&&!capturing){viewer.t+=t;sim+=t;display(t)}else if(!paused&&!capturing){
   if(!hudPause||Subway.active())stepGame(t,true,clamp(raw*.001,0,.5));
   else if(stamp-lastHudPaint>=120){lastHudPaint=stamp;display(0)}
 }
 budgetTick(raw,performance.now()-start);
}
window.siegeBoot(90,'生成建筑和街区');await window.siegePaint();
difficulty=1;beginGame(false,0,true);closeSheet(false);leaveLook(false);
window.siegeBoot(96,'准备光照和音效');await window.siegePaint();
display(.015);TownSound.warm();
window.siegeBoot(100,'街区就绪');await window.siegePaint();
$('splash').hidden=true;
entryMenu();
requestAnimationFrame(loop);
canvas.addEventListener('webglcontextrestored',()=>{shadowDirty=reflectDirty=pauseFrameDirty=true});
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){suspendInput();if(ac)ac.suspend().catch(()=>{})}
 else{pauseFrameDirty=true;prev=performance.now();if(ac&&soundOn)ac.resume().catch(()=>{})}
});
