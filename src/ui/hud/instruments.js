// A compact speed strip belongs with vehicle condition. The in-cab cluster replaces it.
const tripStrip=document.createElement("div");
tripStrip.id="tripStrip";
tripStrip.innerHTML='<em id="tripGear"></em><b id="tripVelocity"></b><small>km/h</small><span id="tripMode"></span><div id="tripPower"><i></i></div>';
$('frameHP').prepend(tripStrip);
const tripPower=$('tripPower').firstElementChild;
const energyWarning=document.createElement('div');
energyWarning.id='energyWarning';energyWarning.hidden=true;
$('frameHP').append(energyWarning);
const steadyLamps=window.matchMedia?.('(prefers-reduced-motion: reduce)');
function energyReadout(c){
 const show=c?.motorEnergy<=15&&c.style!==15;
 if(energyWarning.hidden===show)energyWarning.hidden=!show;
 if(!show)return;
 const n=ceil(c.roadSupply??c.motorEnergy),ev=c.motorElectric,key=ev?'charge':'fuel';
 const text=c.roadSupply!=null?(window.parkLanguage.en?(ev?'Charging':'Refuelling'):(ev?'正在充电':'正在加油')):window.parkLanguage.en?
   ev?n?'Low battery':'Battery empty':n?'Low fuel':'Out of fuel':
   ev?n?'电量过低':'电量耗尽':n?'油量过低':'油量耗尽';
 const label=text+' · '+n+'%';
 if(energyWarning.dataset.label!==label){
   energyWarning.dataset.label=label;
   energyWarning.classList.toggle('critical',n<=5);
   energyWarning.innerHTML=AtlasMarks.icon(key)+'<span>'+label+'</span>'
 }
}
function carInstruments(c,active,cab,flying){
 const deck=$('battle');
 deck.classList.toggle('driving',active);deck.classList.toggle('cab',!!cab);
 energyReadout(active?c:null);
 if(!active)return;
 const m=vehicleSpeed(c),v=speedKmh(m);
 const jet=c.support===3?RigRide.read(c):null;
 const limit=c.def?.speed||[1,20,33,67][c.support]||30;
 const f=clamp(m/limit/1.34),gear=f*6.91;
 const reverse=reverseGear(c),skid=c.sliding>.18;
 const pivot=c.style===11&&!v&&c.grounded&&abs(c.dynamics?.yaw||0)>.045&&
    !c.dynamics.hand&&c.motorEnergy!==0&&abs(c.roll||0)<1;
 const letter=flying?'▲':c.rig?'≈':pivot?c.dynamics.yaw>0?'↻':'↺':reverse?'R':v===0?'P':c.style===15?'B':'D'+(c.dynamics?.gear??floor(gear)+1);
 const boost=fullThrottle(inputY()),hand=!c.rig&&!flying&&!!c.dynamics?.hand;
 let message=flying?round(c.y)+' m':c.rig?'航行':skid?'漂移 '+round(c.sliding*10)/10+'s':c.grounded===false?'腾空':isDown('Space','handbrake')?'手刹':reverse?'倒车':c.brake>.06?'制动':boost?'加速':c.siren?'出勤':v>0?'行驶':'驻车';
 if(!c.rig&&c.dynamics?.effect&&!skid){
    const key=c.dynamics.effect;
    message=window.parkLanguage.en?key:({LOCK:'抱死',SPIN:'烧胎',PUSH:'推头',DRIFT:'漂移'})[key]||key
 }
 // Drift and ABS diagnostics must not hide a held parking brake.
 if(hand)message=window.parkLanguage.en?'Handbrake':'手刹拉起';
 else if(c.motorEnergy===0)message=window.parkLanguage.en?(v?'Coasting':'Off'):(v?'滑行':c.motorElectric?'断电':'熄火');
 else if(pivot)message=window.parkLanguage.en?(c.dynamics.yaw>0?'Pivot right':'Pivot left'):(c.dynamics.yaw>0?'原地右转':'原地左转');
 else if(message==='行驶'&&v>=15&&(!touchUI||padActive)){
    // Reuse the otherwise generic cruising label. Never cover braking,
    // ABS, handbrake, drift, boost, duty or low-energy diagnostics.
    message=(padActive?'LT':'S')+(window.parkLanguage.en?' Brake':' 脚刹')
 }
 const q=c.motorEnergy===0?0:c.dynamics?.rev??(m<.152?.056:c.rig||c.style===15||flying?f:mix(.15+f*.68,.255+.566*(gear-floor(gear)),clamp(gear))+.145*clamp(c.engineLoad||0));
 if(jet)message+='\n'+jetPower(jet);
 tripStrip.classList.toggle('throttle',!!jet);
 put('tripGear',letter);put('tripVelocity',v+'');put('tripMode',message);
 tripStrip.classList.toggle('fast',jet?!!jet.boosting:skid||boost);tripStrip.classList.toggle('stop',!c.rig&&(hand||reverse||!skid&&c.brake>.06));
 tripPower.style.transform='scaleX('+clamp(jet?jet.throttle||0:q).toFixed(2)+')'
}
function jetPower(s){
 return s?.auto?'自动降落':(s?.boosting?'加速 ':'油门 ')+round(clamp(s?.throttle||0)*100)+'%'
}
const impactStrip=$('impactStrip'),impactTime=$('impactTime');
function impactReadout(g){
 const left=comboUntil-sim;
 const show=left>0&&left<=3.22&&streakSum&&W>=1000&&H>=540&&!g.free&&g.phase==='ready'&&!race&&!shootout&&!g.boss&&!touchUI&&g.alarmTime<=0&&!gate;
 if(!show){if(!impactStrip.hidden)impactStrip.hidden=true;return}
 impactStrip.hidden=false;
 const age=max(0,sim-streakMoment);
 const elapsed=max(.001,sim-streakFrame);streakFrame=sim;
 streakSeen=age>.285?streakSum:min(streakSum,streakSeen+ceil((streakSum-streakSeen)*clamp(elapsed*21,.082,1)));
 put('impactCount','+'+streakSeen.toLocaleString('en-US'));
 put('impactFactor',combo>1.05?'×'+combo.toFixed(1):'');put('impactEvent',streakCaption);
 impactTime.style.transform='scaleX('+min(1,left/3.21).toFixed(3)+')';
 impactStrip.style.opacity=clamp(left*2.6).toFixed(2);
 impactStrip.style.transform='translateX(-50%) scale('+(1+.11*clamp(1-age*5)).toFixed(3)+')';
}
