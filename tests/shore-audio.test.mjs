// The angling game has its own input and animation clock. Check both master
// gain and individual effects, including the mute and close paths.
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';

const source=readFileSync(new URL('../src/sound.js',import.meta.url),'utf8').split('const badges=')[0];
function context(){
 const calls=[],gains=[];
 const state={player:null,tide:{value:{x:0}},clamp:v=>v,paused:true,hudPause:false,
   gate:'angling',soundOn:true,liveOverlay:()=>state.overlay,overlay:false,
   output:v=>gains.push(v),
   FieldAudio:{action:k=>{calls.push(k);return true}}};
 const tick=runInNewContext(source+`
  ac={currentTime:1};master={gain:{setTargetAtTime:output}};
  waterMix={frequency:{setTargetAtTime(){}}};
  (()=>{updateSound();sfx('splash')})
 `,state);
 return {state,tick,calls,gains}
}
test('the casting game has sound without resuming world physics',()=>{
 const {state,tick,calls,gains}=context();
 tick();assert.equal(state.paused,true);
 state.soundOn=false;tick();
 state.soundOn=true;state.hudPause=true;tick();
 state.hudPause=false;state.gate='options';tick();
 state.gate=null;state.paused=false;tick();
 assert.deepEqual(gains,[.27,0,0,0,.27]);
 assert.deepEqual(calls,['splash','splash'])
});
test('live panels keep sound under their existing overlay rule',()=>{
 const {state,tick,calls,gains}=context();
 state.gate='bottle';state.overlay=true;tick();
 state.soundOn=false;tick();
 state.soundOn=true;state.gate='home';state.overlay=false;tick();
 assert.deepEqual(gains,[.27,0,0]);
 assert.equal(calls.length,1)
});
