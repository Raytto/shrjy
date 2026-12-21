// Keep device access and first-input work testable without touching a
// workstation's mixer. tests/audio.mjs exercises actual WebView2 audio.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const src=file=>readFileSync(new URL('../src/'+file+'.js',import.meta.url),'utf8');
test('street prewarm respects mute, visibility, activation, and cancelled loading',async()=>{
 let opened=0,closed=0,idle=null;
 const devices=[],ready=[];
 class AudioContext{
   constructor(config){this.sinkId=config.sinkId;opened++}
   setSinkId(name){devices.push(name);return new Promise(r=>ready.push(r))}
   close(){closed++;return Promise.resolve()}
   createGain(){return {gain:{}}}
 }
 const requestIdleCallback=f=>idle=f;
 const env={soundOn:true,window:{AudioContext,requestIdleCallback},requestIdleCallback,
   StreetStart:{loading:true},document:{hidden:false},navigator:{userActivation:{hasBeenActive:false}}};
 const [warm,boot]=runInNewContext(src('sound')+'\n;[warmStreetAudio,bootSound]',env);
 warm('online');assert.equal(idle,null);
 env.navigator.userActivation.hasBeenActive=true;
 warm('offline');assert.equal(idle,null);
 env.soundOn=false;warm('online');assert.equal(idle,null);
 env.soundOn=true;env.document.hidden=true;warm('online');assert.equal(idle,null);
 env.document.hidden=false;warm('resume');env.StreetStart.loading=false;idle();assert.equal(opened,0);
 env.StreetStart.loading=true;warm('arena');idle();boot();idle();
 assert.equal(opened,1);assert.deepEqual(devices,['']);
 env.soundOn=false;ready.shift()();await Promise.resolve();
 assert.equal(closed,1)
});
test('muted input never opens or resumes audio, re-enable reuses the context',()=>{
 let opened=0,resumed=0,prepared=0;
 const node=()=>({gain:{},frequency:{},Q:{},threshold:{},ratio:{},attack:{},release:{},connect(){},start(){}});
 class AudioContext{
   constructor(){opened++;this.state='suspended';this.sampleRate=100}
   createGain(){return node()}
   createDynamicsCompressor(){return node()}
   createBiquadFilter(){return node()}
   createBufferSource(){return node()}
   createOscillator(){return node()}
   createBuffer(c,n){return {getChannelData:()=>new Float32Array(n)}}
   resume(){resumed++;return Promise.resolve()}
 }
 const env={soundOn:false,window:{AudioContext},AudioContext,FieldAudio:{prepare(){prepared++}}};
 const boot=runInNewContext(src('sound')+'\n;bootSound',env);
 boot();boot();assert.equal(opened,0);
 env.soundOn=true;boot();assert.equal(opened,1);assert.equal(prepared,1);
 env.soundOn=false;boot();assert.equal(resumed,0);
 env.soundOn=true;boot();assert.equal(resumed,1);assert.equal(opened,1)
});
test('all original packed samples have identical bytes with and without native decoding',()=>{
 for(const native of [false,true]){
   class Bin extends Uint8Array{}
   Bin.fromBase64=native?base=>Bin.from(Buffer.from(base,'base64')):undefined;
   const {bytes,SoundClips}=runInNewContext(src('audioBank').replace('return {complete:','return {bytes,SoundClips,complete:')+'\n;FieldAudio',{atob,Uint8Array:Bin});
   assert.ok(Object.keys(SoundClips).length>=11);
   for(const base of Object.values(SoundClips)){
     assert.deepEqual(Buffer.from(bytes(base).buffer),Buffer.from(base,'base64'))
   }
 }
});
