// node tests/pet-neighbours.mjs <previewHost.exe|--prepare> keys|touch|both [fetch|friends]
// Disposable packed build. Follow the actual game input path. Audio is rendered offline.
import {build,pack,unpack} from '../build.mjs';
import {mkdtempSync,mkdirSync,writeFileSync,statSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';

function petProbe(mode){
  const touch=mode==='touch',summary={mode,checks:[],errors:[],frames:[]};
  let o,q,disc,owner,shown=-Infinity;
  const ledger=()=>[Mahjong.money(guard),guard.emptyBottles||0,guard.kit?.rev||0,guard.xp||0];
  const check=(ok,label)=>{(ok?summary.checks:summary.errors).push(label)};
  const dump=CityLife.petTest;
  function start(){
    capturing=true;soundOn=false;beginGame(false,0,true);closeSheet(false);leaveLook(false);resumeUnlocked();
    Object.assign(guard,{touring:true,nextIn:null,learn:false});
    BasinRain.choose(1);setHour(13,true);clearButtons();modeCam=0;
    touchPinned=touchUI=touch;mouseMode=!touch;
    window.parkLanguage.set(touch);syncUI();daylight();display(.011);run(.13);
    q=StreetPlay.site('pet');summary.ledger=ledger();
    const gl=renderer.getContext(),info=gl.getExtension('WEBGL_debug_renderer_info');
    summary.renderer=info?gl.getParameter(info.UNMASKED_RENDERER_WEBGL):'masked';
    summary.viewport=[innerWidth,innerHeight];
    check(touch===!!window.parkLanguage.en&&touch===!!touchUI,'language and interface');
    check(touch?innerWidth===852&&innerHeight===393:innerWidth===1152&&innerHeight===648,'viewport');
    renderAudio().catch(err=>summary.errors.push('WebAudio '+err.message))
  }
  async function renderAudio(){
    const rate=44100,ctx=new OfflineAudioContext(1,36000,rate);
    dump.meow(ctx,ctx.destination,0,1,1);
    const signal=(await ctx.startRendering()).getChannelData(0);
    function hz(a,b){
      let up=0;
      for(let i=round(a*rate);i<round(b*rate);i++)if(signal[i]<0&&signal[i+1]>=0)up++;
      return round(up/(b-a))
    }
    let peak=0,tail=0,energy=0;
    for(let i=0;i<signal.length;i++){
      peak=max(peak,abs(signal[i]));energy+=signal[i]**2;
      if(i>.66*rate)tail=max(tail,abs(signal[i]))
    }
    const pitch=[hz(.075,.115),hz(.19,.27),hz(.48,.56)];
    summary.audio={rate,pitch,peak,tail,rms:Math.sqrt(energy/signal.length)};
    check(peak>.043&&peak<.26&&tail<.0001&&summary.audio.rms>.009,'short meow without clipping');
    check(pitch[0]>540&&pitch[0]<770&&pitch[1]>780&&pitch[1]<883&&pitch[2]<531,'rising and falling meow')
  }
  function run(s,until){
    for(let j=0;j<ceil(60*s);j++){simulate(1/60);if(until?.())break}
    viewCamera(.084)
  }
  function render(){
    if(sim!==shown){display(.016);shown=sim}
  }
  function move(x,z,b,p=-.42,y=.046){
    Object.assign(player,{x,z,y,a:atan2(b.x-x,z-b.z),p,ground:true,swim:false,fly:false,vx:0,vy:0,vz:0,speed:0});
    shadowDirty=reflectDirty=true;
    for(let i=0;i<180;i++){CDRoads.update(x,z,y);if(!CDRoads.stats().queued)break}
    CDPlaces.update(x,z,y);run(.075)
  }
  function visit(i){
    const b=dump.anchors[i+4];
    move(b.x+7.13,b.z+6.43,b,-.119);
    run(1.08);o=CityLife.playGroups().find(g=>g.petWalk&&g.key===b.key&&!g.gone);
    if(!o?.petGroup)throw Error('Missing group '+i+' at '+b.x+', '+b.z);
    check(o.people.every(n=>n.hound&&n.hound.mode===n.petType),'walker roles '+i);
    check(!!o.disc,'ground disc '+i);
    move(o.x+.67,o.z+4.88,o,-.208,o.y+.035);
    return o.people[1]
  }
  function key(k,down){
    dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{bubbles:true,cancelable:true,code:'Key'+k.toUpperCase(),key:k}))
  }
  function event(k,type){
    if(!touch)return key(k,type==='down');
    if(type==='down')render();
    const b=document.querySelector('#streetPlay button[data-action='+k+']');
    if(!b||b.hidden||$('streetPlay').hidden)throw Error('No touch button '+k);
    const r=b.getBoundingClientRect();
    check(r.height>=42&&document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('button')===b,'touch '+k+' '+type);
    b.dispatchEvent(new PointerEvent('pointer'+type,{bubbles:true,cancelable:true,pointerId:43,pointerType:'touch',button:0}))
  }
  function tap(k,hold=.052){
    event(k,'down');run(hold);event(k,'up');run(.068)
  }
  function pat(n,cat){
    const h=n.hound;
    move(h.x+.98*sin(h.a),h.z+.98*cos(h.a),h,-.812,n.y+.031);
    check(q.pet===h&&!h.carried&&h.cat===cat,'aim '+h.mode);
    tap('f');run(.19);render();
    check(q.pat===h&&q.touching>0&&h.patUntil>sim&&!!h.crown,'pat '+h.mode);
    if(cat){
      const eye=h.qaEyes.clone().project(camera);
      const x=(1+eye.x)*W*.5,y=(1-eye.y)*H*.5;
      const top=$('streetPlay').getBoundingClientRect().top;
      summary.catFace={x,y,top,pitch:player.p};
      check(eye.z<1&&x>7&&x<W-7&&y>42&&y<top-8,'cat eyes above interaction bar')
    }
  }
  function frame(name){
    render();
    const el=$('streetPlay'),gl=renderer.getContext().getError();
    const stage=q.chase?.phase||'',voice=CityLife.inspect().voice;
    const shells=moving.filter(b=>b.mesh.material.opacity===.193&&b.mesh.material.transparent).reduce((n,b)=>n+b.mesh.count,0);
    const r=el?.getBoundingClientRect();
    const item={name,gl,stage,shells,voice:voice&&[voice.k,voice.text],at:[player.x,player.y,player.z,player.a,player.p],
      view:[W,H],tier:budget.tier,calls:renderer.info.render.calls,roles:o?.people.map(n=>n.hound?.mode),
      hud:el&&!el.hidden?el.innerText:null,throws:q.throws,returns:q.returns};
    check(!gl,'GL '+name);
    if(!el?.hidden&&r)check(r.left>=-.51&&r.right<=W+.51&&r.top>=0&&r.bottom<=H+.51,'visible controls '+name);
    if(name==='catPack'||name==='dogPack')check(shells>=1,'shell '+name);
    summary.frames.push(item)
  }
  function ownerAt(i,kind){
    owner=visit(i);
    const h=owner.hound,d=kind==='hug'?1.7:-1.42;
    move(owner.x+d*sin(owner.a),owner.z+d*cos(owner.a),owner,kind==='hug'?-.438:-.598,owner.y+.036);
    check(h.mode===kind&&h.carried&&q.pet!==h&&!q.pets.some(v=>v.h===h),'carried, no petting '+kind);
    check(o.petSpeaker===owner&&CityLife.near()===o.stop,'speaker '+kind)
  }
  function talk(chat){
    const before=CityLife.inspect().utterances;
    if(touch){
      const b=$('streetPlay')?.querySelector('button[data-action=e]');
      if(b&&!b.hidden&&!$('streetPlay').hidden)tap('e');
      else{
        const target=[$('streetAction'),$('mobTalk')].find(b=>{
          if(!b||b.hidden||b.dataset.key==='F')return false;
          const r=b.getBoundingClientRect(),at=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
          return r.width>0&&r.height>0&&at&&b.contains(at)
        });
        if(!target)throw Error('No visible talk button for '+owner.hound.mode);
        target.click();run(.083)
      }
    }else tap('e');
    const {voice,utterances}=CityLife.inspect();
    check(utterances>before&&voice?.n===owner&&voice.priority===2&&(voice.k==='pet')===chat,
      (chat?'pet chat ':'ordinary chat ')+owner.hound.mode)
  }
  const tasks={
    group(){
      visit(0);check(o.people.length===3&&o.people.every(n=>n.hound.mode==='dog'),'three walkers')
    },
    meet(){
      let returnRun=false;
      run(17,()=>{
        if(o.people.some(n=>n.hound.returning))returnRun=true;
        return returnRun&&o.petMeet>.98&&o.people.some(n=>n.hound.sit)
      });
      if(!returnRun||o.petMeet<.98)run(16,()=>o.petMeet>.98&&o.people.some(n=>n.hound.sit));
      check(returnRun,'short run back to heel');
      check(o.petMeet>.98&&o.people.some(n=>n.hound.sit),'meet and sit')
    },
    dog(){pat(o.people[0],false)},
    pickup(){
      run(.98);disc=o.disc;
      move(disc.x,disc.z+.92,disc,-.924,o.y+.033);run(.095);
      check(q.pick===o&&StreetPlay.inspect().selected===q,'find disc');
      tap('f',.533);run(.239);
      check(q.disc===disc&&q.offerAt===o&&!q.flying,'pick up original disc')
    },
    windup(){
      player.a=.61;player.p=-.4;run(.44);
      if(touch){
        event('f','down');run(.12);event('f','cancel');run(.05);
        check(!q.lock&&q.disc===disc&&!q.flying&&!q.throws,'cancel touched throw')
      }
      event('f','down');run(.42);
      check(q.lock?.throwing&&StreetPlay.pose(),'winding up')
    },
    throw(){
      event('f','up');run(.148);
      check(q.flying&&q.chase?.phase==='out'&&q.followThrough>0&&q.throws===1,'throw and chase')
    },
    fetch(){
      run(2.95,()=>q.chase?.phase==='back');run(.22);render();
      const c=q.chase;
      check(c?.phase==='back'&&c.mouthAt===sim,'dog returns with disc');
      if(c)check(hypot(c.mouth.x-disc.x,c.mouth.z-disc.z)<.012&&abs(c.mouth.y-disc.y)<.012,'disc at muzzle')
    },
    again(){
      run(2.7,()=>q.returns>=1);player.p=-.671;run(.35);
      check(q.disc===disc&&q.returns===1&&q.chase?.phase==='wait','returned to hand');
      tap('f',.152);run(3.7,()=>q.returns===2);
      check(q.disc===disc&&q.returns===2&&q.throws===2,'same disc twice')
    },
    putDown(){
      tap('e');run(.25);
      check(!q.disc&&!q.flying&&o.disc===disc&&q.pick===o,'release disc');
      run(4.66);check(!q.chase,'dog goes back to walker')
    },
    cat(){pat(visit(1),true)},
    catPack(){ownerAt(2,'catPack')},
    catTalk(){talk(true)},
    localTalk(){run(.619);talk(false)},
    hug(){ownerAt(3,'hug')},
    dogPack(){ownerAt(4,'dogPack')},
    dogTalk(){talk(true)},
    mixed(){
      visit(5);check(o.people.map(n=>n.hound.mode).join(',')==='dog,cat,dog','mixed group')
    },
    leave(){
      move(o.x+51,o.z+19,o,-.078);run(.211);
      check(!q.disc&&!q.lock&&!q.touching&&!q.chase&&StreetPlay.inspect().selected!==q,'leave park');
      check(JSON.stringify(ledger())===JSON.stringify(summary.ledger),'unchanged ledger');
      summary.restored=ledger()
    }
  };
  function step(name){
    try{tasks[name]();frame(name);return name}
    catch(err){summary.errors.push(name+' '+String(err.stack||err).slice(0,340));return 'failed '+name}
  }
  window.petQA={step,summary};
  start();return 'ready'
}

const [host,mode='keys',suite='all']=process.argv.slice(2);
assert(host&&['touch','keys','both'].includes(mode)&&['all','fetch','friends'].includes(suite));
const fetch=['group','meet','dog','pickup','windup','throw','fetch','again','putDown'];
const friends=['cat','catPack','catTalk','localTalk','hug','dogPack','dogTalk','mixed'];
const names=[...(suite==='friends'?[]:fetch),...(suite==='fetch'?[]:friends),'leave'];
const dir=process.env.CWW_JOB_RUNTIME||tmpdir();mkdirSync(dir,{recursive:true});
const dest=mkdtempSync(join(dir,'pet-'+mode+'-'));
const release=build(),code=unpack(release),end='\n})();</script>';
const page=code.replace('return {tick,draw,reset,cheer,near,use,','return {petTest:StreetPets,tick,draw,reset,cheer,near,use,')
 .replace('if(action.patUntil>sim)(action.crown??=V())','if(action.patUntil>sim)(action.qaEyes??=V()).set(0,H,D+.013).applyMatrix4(head);if(action.patUntil>sim)(action.crown??=V())')
 .replace('return {reset,draw,lead,shadows,place,label,chat,farewell,tick}', 'return {meow,anchors,lines,yards,reset,draw,lead,shadows,place,label,chat,farewell,tick}')
 .replace(end,()=>'\nwindow.petProbe='+petProbe.toString()+';'+end);
for(const fragment of ['petTest:StreetPets','return {meow,anchors,lines','action.qaEyes','window.petProbe='])assert(page.includes(fragment),fragment);
writeFileSync(join(dest,'game.html'),pack(page));
const modes=mode==='both'?['keys','touch']:[mode],steps=[];
const picture=(m,n)=>(mode==='both'?m+'-':'')+n+'.png';
for(const m of modes){
  if(m==='touch'&&mode==='both')steps.push(':viewport 852 393');
  steps.push('window.petProbe("'+m+'")',...names.flatMap(n=>['petQA.step("'+n+'")',':wait 92',':grab '+picture(m,n)]),'JSON.stringify(petQA.summary)')
}
writeFileSync(join(dest,'steps.txt'),steps.join('\n'));
const hash=createHash('sha256').update(release).digest('hex');
console.log('Pets',dest,hash);
if(host!=='--prepare'){
  const size=mode==='touch'?['852','393']:['1152','648'];
  const timeout=Number(process.env.PET_TEST_TIMEOUT_MS)||(mode==='both'?143000:83000);
  const t=spawnSync(resolve(host),['game.html','steps.txt',...size,'profile'],{cwd:dest,encoding:'utf8',windowsHide:true,timeout,maxBuffer:3e6});
  writeFileSync(join(dest,'run.log'),t.stdout+'\n'+t.stderr);
  if(t.error||t.status)throw t.error||Error(t.stdout.slice(-1120));
  const results=t.stdout.split(/\r?\n/).filter(s=>s.startsWith('"{')&&s.includes('frames')).map(s=>JSON.parse(JSON.parse(s)));
  writeFileSync(join(dest,'evidence.json'),JSON.stringify({hash,results},null,2));
  assert.deepEqual(results.map(q=>q.mode),modes);
  assert(!t.stdout.includes('ERROR')&&t.stdout.includes('Check [[],0]'),t.stdout.slice(-430));
  for(const result of results){
    console.log('Renderer',result.renderer);
    assert.deepEqual(result.errors,[]);
    assert(result.audio?.rms>0);
    assert.deepEqual(result.frames.map(q=>q.name),names);
    for(const name of names)assert(statSync(join(dest,picture(result.mode,name))).size>1024);
    console.log('PASS',result.mode,result.checks.length,'checks',names.length,'WebGL frames')
  }
}
