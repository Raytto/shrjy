// node tests/pet-neighbours.mjs <previewHost.exe|--prepare> keys|touch|both [all|fetch|friends] [--html=game.html]
// Disposable packed build. Follow the actual game input path. Audio is rendered offline.
import {build,pack,unpack} from '../build.mjs';
import {mkdtempSync,mkdirSync,readFileSync,writeFileSync,statSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';

function petProbe(mode){
  const touch=mode==='touch',summary={mode,checks:[],errors:[],frames:[],prompts:[],inputs:[]};
  let o,q,disc,owner,loose,shown=-Infinity;
  const ledger=()=>[Mahjong.money(guard),guard.emptyBottles||0,guard.kit?.rev||0,guard.xp||0];
  const check=(ok,label)=>{(ok?summary.checks:summary.errors).push(label)};
  const dump=CityLife.petTest;
  function start(){
    capturing=true;soundOn=false;beginGame(false,0,true);closeSheet(false);leaveLook(false);resumeUnlocked();
    Object.assign(guard,{touring:true,nextIn:null,learn:false});
    BasinRain.choose(1);setHour(13,true);clearButtons();
    touchPinned=touchUI=touch;mouseMode=!touch;
    // Both passes share one profile. Return via the actual camera control
    // so the follow preference and the active street camera stay in sync.
    if(followBack)$('camToggle').click();
    check(!followBack&&modeCam===0,'start on foot in first person');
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
  let physical;
  function event(k,type){
    // A teleport or a simulated step can select a new animal. Let the
    // game paint its full input snapshot before sampling the visible key.
    if(type==='down')render();
    const b=document.querySelector('#streetPlay button[data-action='+k+']');
    const shown=b&&!b.hidden&&!$('streetPlay').hidden;
    if(!touch){
      if(type==='down'){
        const id=StreetPlay.active(k)?'play-'+k:'main';
        const label=SceneKeys.label(id);
        if(k==='f'&&(!shown||id!=='play-f'))throw Error('No pet button');
        if(!/^[EFRTG]$/.test(label)||shown&&(b.firstElementChild.hidden||b.firstElementChild.textContent!==label))
          throw Error('Unpainted '+id+' shortcut '+label);
        physical=label.toLowerCase();
        summary.inputs.push([sim,id,label,shown?b.lastElementChild.textContent:''])
      }
      key(physical,type==='down');
      if(type!=='down')physical=null;
      return
    }
    if(!shown)throw Error('No touch button '+k);
    const r=b.getBoundingClientRect();
    check(r.height>=42&&document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('button')===b,'touch '+k+' '+type);
    if(type==='down')summary.inputs.push([sim,k,'touch',b.lastElementChild.textContent]);
    b.dispatchEvent(new PointerEvent('pointer'+type,{bubbles:true,cancelable:true,pointerId:43,pointerType:'touch',button:0,
      clientX:r.x+r.width/2,clientY:r.y+r.height/2}))
  }
  function tap(k,hold=.052){
    event(k,'down');run(hold);event(k,'up');run(.068)
  }
  const location=h=>({x:h.headX??h.X??h.x,z:h.headZ??h.Z??h.z});
  const species=h=>h.mode||(h.cat?'looseCat':'looseDog');
  function hello(h,near){
    render();
    const box=$('petHello'),span=box?.querySelector('span'),r=span?.getBoundingClientRect();
    const verb=touch?(h.cat?'Pet cat':'Pet dog'):(h.cat?'摸摸猫':'摸摸狗');
    const code=near&&!touch?SceneKeys.label('play-f'):'';
    const expected=near?(touch?'':code+' ')+verb:(touch?'Move closer · ':'靠近')+verb;
    const title=span?.innerText.trim(),d=blip(location(h),player);
    const label=species(h)+(near?' near':' approach');
    summary.prompts.push({label,d,expected,title,code,cam:modeCam,at:r&&[r.left,r.top,r.right,r.bottom]});
    check(near?d<=1.9:d>1.9&&d<=2.6,'range '+label);
    check(box?.matches('button')&&box.pet===h&&box.disabled===!near&&!box.hidden&&r?.width>0&&r.height>0&&r.top>=-.5&&r.bottom<=H+.5&&r.left>=-.5&&r.right<=W+.5&&
      getComputedStyle(span).visibility!=='hidden'&&title===expected,'visible '+label+' '+expected+' got '+title);
    if(near){
      const b=$('streetPlay')?.querySelector('button[data-action=f]');
      check(q.pet===h&&q.pets.some(v=>v.h===h)&&StreetPlay.inspect().selected===q&&StreetPlay.active('f'),'selected '+label);
      check(b&&!b.hidden&&!$('streetPlay').hidden&&b.lastElementChild.textContent===verb&&
        (touch||/^[EFRTG]$/.test(code)&&b.firstElementChild.textContent===code),'button matches '+label);
      if(!touch&&StreetPlay.nativeAction())check(SceneKeys.label('main')&&SceneKeys.label('main')!==code,'distinct talk and pet '+label)
    }else check(q.pet!==h,'distant pet waits for approach '+label)
  }
  function stroke(h,n,badge=false){
    const before=[n?.petLine,n?.smallTalk,q.disc,q.throws,q.returns];
    hello(h,true);
    const id=species(h)+(badge?' by label':'');
    if(badge){
      const b=$('petHello'),r=b.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;
      const hit=document.elementFromPoint(x,y);
      if(!b.contains(hit)||b.disabled)throw Error('Unreachable pet label '+id+' at '+[x,y]);
      const args={pointerId:53,pointerType:touch?'touch':'mouse',clientX:x,clientY:y,button:0,bubbles:true,cancelable:true,detail:1};
      for(const type of ['pointerdown','pointerup','click'])hit.dispatchEvent(new PointerEvent(type,args));
      summary.inputs.push([sim,'petHello',args.pointerType,b.innerText]);
      run(.12)
    }else tap('f');
    run(.19);render();
    check(q.pat===h&&q.touching>0&&h.patUntil>sim&&!!h.crown&&
      Number.isFinite(h.crown.x+h.crown.y+h.crown.z)&&h.crown.y>player.y+.16,'pat '+id);
    check(n?.petLine===before[0]&&n?.smallTalk===before[1]&&q.disc===before[2]&&q.throws===before[3]&&q.returns===before[4],
      'no chat or disc while petting '+id);
    if(h.carried)check(!h.fetch&&h.crown?.y>n.y+.75&&blip(h.crown,location(h))<.37,'carried head position '+id)
  }
  function pat(n,cat){
    const h=n.hound;
    move(h.x+.98*sin(h.a),h.z+.98*cos(h.a),h,-.812,n.y+.031);
    check(q.pet===h&&!h.carried&&h.cat===cat,'aim '+h.mode);
    stroke(h,n);
    if(cat){
      if(!h.qaEyes)throw Error('cat eyes missing after pat');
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
      hud:el&&!el.hidden?el.innerText:null,hello:$('petHello')&&!$('petHello').hidden?$('petHello').innerText:null,
      throws:q.throws,returns:q.returns};
    check(!gl,'GL '+name);
    if(!el?.hidden&&r)check(r.left>=-.51&&r.right<=W+.51&&r.top>=0&&r.bottom<=H+.51,'visible controls '+name);
    if(name==='catPack'||name==='dogPack')check(shells>=1,'shell '+name);
    summary.frames.push(item)
  }
  function ownerAt(i,kind){
    owner=visit(i);
    const h=owner.hound,d=kind==='hug'?1.7:-1.42;
    move(owner.x+d*sin(owner.a),owner.z+d*cos(owner.a),location(h),kind==='hug'?-.438:-.598,owner.y+.036);
    const side=(player.x-owner.x)*sin(owner.a)+(player.z-owner.z)*cos(owner.a);
    check(h.mode===kind&&h.carried&&side*d>0&&Number.isFinite(h.headX+h.headZ),'carried side '+kind);
    check(o.petSpeaker===owner&&CityLife.near()===o.stop,'speaker '+kind);
    stroke(h,owner)
  }
  function talk(chat){
    const before=CityLife.inspect().utterances,until=owner.hound.patUntil,disc=q.disc;
    render();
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
      (chat?'pet chat ':'ordinary chat ')+owner.hound.mode);
    check(owner.hound.patUntil===until&&q.disc===disc,'chat did not pet or take disc '+owner.hound.mode)
  }
  // Search ordinary yards, never inject an animal or its interaction.
  // Pick a dry, clear approach before looking at which actions are offered.
  function yard(cat){
    const stops=[null,...dump.anchors.slice(4).map(b=>[b.x+8,b.z+7]),[-531,-2589],[-961,-4468],
      [-182,-271],[-1130,-9529],[-2104,-14002],[-169,298],[-1624,-12790],[-1652,-12829],[-725,-2418]];
    for(const stop of stops){
      if(stop){
        const [x,z]=stop;
        move(x,z,{x,z:z-1});run(1.87)
      }
      for(const h of dump.yards){
        if(h.cat!==cat||h.fetch||h.patUntil>sim)continue;
        const {x,z}=location(h);
        for(let i=0;i<12;i++){
          const a=i*TAU/12,dx=sin(a),dz=cos(a);
          let clear=true;
          for(const t of [.3,.6,.9,1.2,1.5,1.8,2,2.27]){
            const X=x+t*dx,Z=z+t*dz,y=floorAt(X,h.y+.34,Z,.26);
            if(!Number.isFinite(y)||abs(y-h.y)>.12||overWater(X,Z)||obAt(X,y+.06,Z,.31,1.79,.08)){clear=false;break}
          }
          if(!clear)continue;
          CityLife.pet.each(other=>{
            if(other!==h&&blip(location(other),{x:x+2.27*dx,z:z+2.27*dz})<2.86)clear=false
          });
          if(clear)return {h,dx,dz}
        }
      }
    }
    throw Error('Missing clear approach to a real loose '+(cat?'cat':'dog'))
  }
  function approachLoose(cat){
    const third=!cat;
    if(!!modeCam!==third){
      if(touch)$('camToggle').click();else{key('x',true);key('x',false)}
      run(.4)
    }
    check(modeCam===+third&&followBack===third,'camera for loose '+(cat?'cat':'dog'));
    loose=yard(cat);o=null;
    const {h,dx,dz}=loose,b=location(h);
    move(b.x+2.27*dx,b.z+2.27*dz,b,-.498,h.y+.035);
    check(dump.yards.includes(h)&&!h.carried,'real yard '+species(h));
    hello(h,false);
    const before=h.patUntil;
    $('petHello').click();
    check(h.patUntil===before&&q.pat!==h&&!q.lock&&!q.disc,'distant label cannot pat or pick up '+species(h))
  }
  function patLoose(){
    const {h,dx,dz}=loose,b=location(h);
    move(b.x+.83*dx,b.z+.83*dz,b,-.881,h.y+.034);
    check(dump.yards.includes(h),'same yard '+species(h));
    stroke(h,null);
    run(.97);
    const again=location(h);
    move(again.x+.83*dx,again.z+.83*dz,again,-.881,h.y+.034);
    check(dump.yards.includes(h)&&!q.pat&&!(h.patUntil>sim),'previous pat ended '+species(h));
    stroke(h,null,true)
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
      check(q.disc===disc&&q.offerAt===o&&!q.flying,'pick up original disc');
      render();check(!$('petHello')||$('petHello').hidden,'no pet label while holding disc')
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
    catApproach(){approachLoose(true)},
    looseCat:patLoose,
    dogApproach(){approachLoose(false)},
    looseDog:patLoose,
    leave(){
      const last=o||loose.h;
      move(last.x+51,last.z+19,last,-.078);run(.211);render();
      check(!q.disc&&!q.lock&&!q.touching&&!q.chase&&StreetPlay.inspect().selected!==q,'leave park');
      check(!$('petHello')||$('petHello').hidden,'no pet label after leaving');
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

const [host,mode='keys',suite='all']=process.argv.slice(2).filter(s=>!s.startsWith('--html='));
const file=process.argv.find(s=>s.startsWith('--html='))?.slice(7);
assert(host&&['touch','keys','both'].includes(mode)&&['all','fetch','friends'].includes(suite));
const fetch=['group','meet','dog','pickup','windup','throw','fetch','again','putDown'];
const friends=['cat','catPack','catTalk','localTalk','hug','dogPack','dogTalk','mixed','catApproach','looseCat','dogApproach','looseDog'];
const names=[...(suite==='friends'?[]:fetch),...(suite==='fetch'?[]:friends),'leave'];
const dir=process.env.CWW_JOB_RUNTIME||tmpdir();mkdirSync(dir,{recursive:true});
const dest=mkdtempSync(join(dir,'pet-'+mode+'-'));
const release=file?readFileSync(file,'utf8'):build(),code=unpack(release),end='\n})();</script>';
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
