// Local Web Audio cues share the street mixer and respect the sound switch.
// A short polyphonic "woo!" and staggered handclaps, no speech service.
const FlipSound=(()=>{
 function whoop(f,at,len){
   const voice=ac.createOscillator(),vol=ac.createGain();
   voice.type='sawtooth';
   voice.frequency.setValueAtTime(f,at);
   voice.frequency.exponentialRampToValueAtTime(f*1.7,at+len*.34);
   voice.frequency.exponentialRampToValueAtTime(f*1.57,at+len*.67);
   voice.frequency.exponentialRampToValueAtTime(f*1.21,at+len);
   for(const [freq,q,level] of [[602,3.9,1],[1180,3.6,.62],[2380,3.4,.18]]){
     const filter=ac.createBiquadFilter(),amp=ac.createGain();
     filter.type='bandpass';filter.frequency.setValueAtTime(freq,at);
     filter.frequency.linearRampToValueAtTime(freq*.8,at+len*.63);
     filter.Q.value=q;amp.gain.value=level;
     voice.connect(filter);filter.connect(amp);amp.connect(vol)
   }
   vol.gain.setValueAtTime(.0001,at);vol.gain.linearRampToValueAtTime(.176,at+.081);
   vol.gain.linearRampToValueAtTime(.126,at+len*.66);
   vol.gain.exponentialRampToValueAtTime(.0001,at+len);
   vol.connect(master);voice.start(at);voice.stop(at+len+.019)
 }
 function cheer(take){
   if(!ac||!master||!soundOn)return;
   for(let i=0;i<4;i++)whoop([214,273,231,315][(take+i)%4],ac.currentTime+.052*i,.452+i*.065);
   for(let i=0;i<12;i++){
     const t=.041+.15*floor(i/2)+.044*(i%2)+.012*sin(i*7.5+take);
     hiss(1700+262*(i%4),882,.091,.511,t,true);
     hiss(3810,2034,.063,.271,t+.011);
     tone(542+i*7,246,.086,.064,'triangle',t)
   }
 }
 function hit(b){
   if(!b.impact)return;
   const v=clamp(b.impact*.235),tin=b.kind==='can';
   hiss(tin?3150:1840,675,.104,v*.442);
   tone(tin?671:281,111,.139,v*.226,'triangle');
   if(tin)tone(1290,1188,.147,v*.069);
   else if(b.quarters)hiss(628,186,.208,v*.303,.029);
   b.impact=0
 }
 function sip(){
   hiss(1088,454,.22,.22);
   for(let i=0;i<3;i++)tone(411+i*63,223,.117,.139,'sine',.096*i+.071)
 }
 return {cheer,hit,sip}
})();
