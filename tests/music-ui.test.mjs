// No browser or system audio. Replay the real score and clock against a
// recording Web Audio graph; music-scenes.mjs checks the rendered waveform.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {runInNewContext} from 'node:vm';

const read=name=>readFileSync(new URL('../src/'+name+'.js',import.meta.url),'utf8');
const [music,radio]=read('scorebeat').split('const ParkRadio=');
const score=runInNewContext(music+';JinScore');
const loop=read('run').split('function loop(stamp){')[1].split('window.siegeBoot(90')[0];
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' != '+b);
const target=a=>a.events.filter(e=>e[0]==='target').at(-1);

function scene(random=.3){
 const sources=[],gains=[],listeners={},bars=[],nums={},button={firstChild:{},lastChild:{},blur(){}};
 const param=()=>({value:0,events:[],
   setTargetAtTime(v,t,d){this.value=v;this.events.push(['target',v,t,d])},
   setValueAtTime(v,t){this.value=v;this.events.push(['set',v,t])},
   linearRampToValueAtTime(v,t){this.value=v;this.events.push(['ramp',v,t])},
   cancelAndHoldAtTime(t){this.events.push(['hold',t])}});
 const output={connect(v){this.out=v}};
 const ac={state:'running',currentTime:0,
   createGain(){const g={...output,gain:param()};gains.push(g);return g},
   createStereoPanner:()=>({...output,pan:param()}),
   createBuffer:(_,length,rate)=>({duration:length/rate,getChannelData:()=>new Float32Array(length)}),
   createBufferSource:()=>({...output,playbackRate:param(),start(t){sources.push(this);this.when=t},stop(t){this.until=t}})
 };
 let calls=0;
 const on=(k,cb)=>{listeners[k]=cb};
 const state={ac,master:{},waterMix:{},guard:{phase:'ready'},player:{},director:null,initVolume:.27,soundOn:true,
   gate:'',paused:false,hudPause:false,cursorPanel:false,shaking:0,cascades:[],vehicle:null,race:null,slow:false,
   focus:true,Online:{writingChat:false,arena:false},ArenaFlight:{choosing:false},skyPart:()=>state.part||0,
   BasinRain:{noise:()=>state.noise||0},playing:g=>g&&!g.free&&['swarm','alarm','duel','infinite'].includes(g.phase),
   JinScore:{...score,bar(k,n){bars.push([k,n]);return score.bar(k,n)}},Math:{random(){calls++;return random}},
   document:{hidden:false,hasFocus:()=>state.focus,addEventListener:on,querySelector:()=>button},
   window:{parkLanguage:{en:false},addEventListener:on},$:k=>(nums[k]??={}),...Object.fromEntries(['round','min','max'].map(k=>[k,Math[k]]))};
 const app=runInNewContext('const ParkRadio='+radio+';ParkRadio',state);
 const pump=t=>{ac.currentTime=t;app.pump();return app.read()};
 const span=(a,b)=>{for(let t=a;t<=b;t+=.15)pump(t)};
 const click=()=>button.onclick({stopPropagation(){}});
 return {ac,state,pump,app,span,click,sources,gains,bars,button,nums,listeners,calls:()=>calls}
}

test('six existing scores are unchanged note for note, new 64-bar score has a separate theme',()=>{
 const digest=createHash('sha256');
 for(const name of ['garden','neon','road','chase','titan','ride']){
   for(let i=0;i<64;i++)digest.update(JSON.stringify(score.bar(name,i)));
 }
 assert.equal(digest.digest('hex'),'fd46d87edf367d3f89d6d3669ee573ae3aa0395880108d845401fa77d40879d4');
 const leads=new Set();
 for(let n=0;n<64;n++){
   const {out,dur}=score.bar('river',n);
   close(dur,2.5);
   assert.ok(out.every(e=>e.t>=0&&e.v>0&&e.d>0&&e.fade>0&&Number.isFinite(e.m)));
   leads.add(out.filter(e=>['bamboo','silk'].includes(e.k)&&e.v>.1).map(e=>e.m).join('/'))
 }
 assert.ok(leads.size>=16);
 assert.match(read('ui/language/transport'),/锦江晚风\|Jinjiang Breeze/)
});

for(const first of ['garden','river'])test(first+' may start, next two changes coincide with bar boundaries',()=>{
 const w=scene(first==='garden'?.06:.88),other=first==='garden'?'river':'garden';
 const a=w.pump(0),start=a[6]-2.5;
 assert.equal(a[0],first);
 w.span(.1,321);
 assert.equal(w.calls(),1);
 assert.equal(w.bars.length,129);
 for(let n=0;n<129;n++)assert.deepEqual(w.bars[n],[n>=64&&n<128?other:first,n%64]);
 const [bus,...tracks]=w.gains.filter(g=>g.out===w.state.waterMix||g.out===w.gains[0]);
 assert.equal(bus,w.gains[0]);
 assert.equal(tracks.length,3);
 for(let n=0;n<2;n++){
    const cut=target(tracks[n].gain),up=tracks[n+1].gain.events.find(e=>e[0]==='ramp');
    assert.equal(cut[1],0);close(cut[2],start+160*(n+1));assert.ok(cut[3]>.1);
    assert.equal(up[1],1);assert.ok(up[2]>cut[2]&&up[2]<cut[2]+.5);
 }
 assert.ok(w.sources.every(s=>s.until>s.when&&s.playbackRate.value>0));
 close(w.app.read()[6],start+322.5)
});

test('panel-only frames still play once per bar; UI ducks the existing bus and restores without restarting',()=>{
 const w=scene(),s=w.state;
 w.pump(0);
 const bus=w.gains[0],base=target(bus.gain)[1];
 close(base,57*.0103*.27);assert.equal(bus.out,s.waterMix);assert.notEqual(bus.out,s.master);
 const scenes=['phone','map','pause','settings','pack','fleet','trophy','receipt','workshop','mahjong','tennis','club','angling','pebble'];
 let n=0;
 for(const tab of scenes){
   s.gate=tab;s.paused=true;
   w.span(n+.1,n+3);n+=3;
   close(target(bus.gain)[1],base*.48)
 }
 const down=target(bus.gain);assert.ok(down[3]>0);
 s.gate='';s.paused=false;w.pump(n+.1);
 const up=target(bus.gain);close(up[1],base);assert.ok(up[3]>down[3]);
 // 42.1 s plus 457 ms of lookahead includes the attack at 42.542 s.
 assert.deepEqual(w.bars,Array.from({length:18},(_,i)=>['garden',i]));
 assert.equal(w.gains.filter(g=>g.out===bus).length,1);
 for(const [o,k] of [[s,'paused'],[s,'hudPause'],[s,'cursorPanel'],[s.Online,'writingChat'],[s.ArenaFlight,'choosing']]){
   s.Online.arena=o===s.ArenaFlight;
   o[k]=true;w.pump(++n);close(target(bus.gain)[1],base*.48);
   o[k]=false;w.pump(++n);close(target(bus.gain)[1],base)
 }
 assert.ok(loop.indexOf('ParkRadio.pump()')>=0&&loop.indexOf('ParkRadio.pump()')<loop.indexOf('Controller.poll(t)'));
 assert.doesNotMatch(read('sound'),/ParkRadio\.(tick|pump)\(/)
});

test('mute, music slider, home, background, blur and suspended contexts take precedence over UI',()=>{
 const w=scene(),s=w.state;
 w.pump(0);w.app.connect();
 const bus=w.gains[0],volume=v=>{w.nums.musicRange.value=v;w.nums.musicRange.oninput()};
 s.paused=true;s.gate='pause';
 volume(25);close(target(bus.gain)[1],.27*25*.0103*.48);
 volume(0);w.span(0,5);assert.equal(w.bars.length,1);assert.equal(target(bus.gain)[1],0);
 volume(55);assert.equal(w.bars.length,2);
 s.soundOn=false;w.pump(5.02);assert.equal(target(bus.gain)[1],0);
 s.soundOn=true;w.pump(5.2);assert.ok(target(bus.gain)[1]>0);
 s.focus=false;w.listeners.blur();assert.equal(target(bus.gain)[1],0);w.span(5.3,11);
 s.focus=true;w.pump(11.1);assert.equal(w.bars.length,3);
 s.document.hidden=true;w.listeners.visibilitychange();assert.equal(target(bus.gain)[1],0);
 w.span(12,20);s.document.hidden=false;s.ac.state='suspended';w.pump(21);
 s.ac.state='running';s.gate='home';w.pump(22);
 s.gate='pause';s.guard.awaitStart=true;w.pump(23);assert.equal(w.bars.length,3);
 s.guard.awaitStart=false;w.pump(24);
 assert.equal(w.bars.length,4);assert.equal(w.gains.filter(g=>g.out===bus).length,1)
});

test('battle, race, weather and driving select original cues, then continue the earlier walk',()=>{
 const w=scene(.83),s=w.state,track=t=>w.pump(t)[0];
 assert.equal(track(0),'river');
 s.guard.phase='swarm';assert.equal(track(.3),'chase');
 s.guard.phase='alarm';assert.equal(track(.5),'titan');
 s.guard.phase='duel';assert.equal(track(1),'titan');
 s.guard.phase='infinite';assert.equal(track(2),'titan');
 s.race={};s.guard.phase='loot';assert.equal(track(3),'ride');
 s.race=null;s.part=3;assert.equal(track(4),'neon');
 s.part=1;s.noise=.68;assert.equal(track(5),'neon');
 s.vehicle={style:6};track(6);assert.equal(track(6.6),'road');
 s.vehicle={style:15};s.noise=0;track(7);assert.equal(track(8.05),'river');
 assert.deepEqual(w.bars.at(-1),['river',1]);assert.equal(w.calls(),1)
});

test('manual selections stay pinned beyond 64 bars and are restored after combat',()=>{
 const w=scene(),s=w.state;
 w.pump(0);s.gate='pause';s.paused=true;w.app.connect();
 w.click();w.click();assert.equal(w.app.read()[0],'river');
 assert.match(w.button.lastChild.textContent,/锦江晚风/);
 w.span(.1,162);assert.equal(w.app.read()[0],'river');
 assert.equal(w.bars.filter(([k])=>k==='garden').length,1);
 s.guard.phase='duel';w.pump(163);assert.equal(w.app.read()[0],'titan');
 assert.ok(w.button.disabled);
 s.guard.phase='ready';w.pump(164);assert.equal(w.app.read()[0],'river');
 assert.equal(w.button.disabled,false);
 for(const name of ['neon','road','chase','garden']){
    w.click();assert.equal(w.app.read()[0],name)
 }
 assert.equal(w.app.read()[3],0)
});
