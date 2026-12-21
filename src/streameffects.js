// River and sea wakes follow the active hull independently.
const StreamEffects=(()=>{
 /* @include render/water/spray.js */
 /* @include render/water/wake.js */
 /* @include render/water/buoyancy.js */
 function reset(){droplets=waveCount=0;resetWake()}
 function draw(){droplets=waveCount=0;drawWake()}
 function report(){return {drops:droplets,wake:waveCount}}
 return {reset,draw,hull,report,seaLevel}
})();
