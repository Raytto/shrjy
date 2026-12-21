// node tests/school-hoops-live.mjs [previewHost.exe] [--html=offline.html] [--prepare]
// Only the isolated copy receives this test bridge. The score always comes
// from the shipped input handlers and the real descending ball crossing.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {mkdirSync,mkdtempSync,readFileSync,statSync,writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {build,pack,unpack} from '../build.mjs';

export function installHoops(){
  const need=(ok,msg)=>{if(!ok)throw Error(msg)};
  const list=()=>courts.filter(c=>c.courtY!=null).flatMap(c=>c.hoops.map(h=>({c,h,id:1200+courts.indexOf(c)})));
  let heldCode='';
  const send=(down,code)=>document.body.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',
    {code,key:code[3].toLowerCase(),bubbles:true,cancelable:true}));
  function key(down){
    if(down){
      const letter=SceneKeys.label('main');
      need(!heldCode&&SceneKeys.enabled()&&/^[EFRTG]$/.test(letter),'Missing basketball action');
      heldCode='Key'+letter
    }
    send(down,heldCode);
    if(!down)heldCode=''
  }
  const mouse=down=>(down?canvas:window).dispatchEvent(new MouseEvent(down?'mousedown':'mouseup',
    {button:0,bubbles:true,cancelable:true}));
  const touch=down=>$('mobTalk').dispatchEvent(new PointerEvent(down?'pointerdown':'pointerup',
    {pointerId:32,pointerType:'touch',bubbles:true,cancelable:true}));
  const pad={connected:true,index:0,mapping:'standard',axes:[0,0,0,0]};
  function packet(index){
    pad.buttons=Array.from({length:17},(_,i)=>({pressed:index===i,value:Number(index===i)}));
    Controller.poll(1/60)
  }
  function paint(){
    syncUI();for(let i=0;i<5;i++)viewCamera(.067);
    display(.016);need(renderer.getContext().getError()===0,'WebGL')
  }
  let current;
  function init(net=false){
    soundOn=false;
    if(net)need(Online.active&&Online.connected&&!Online.arena,'Expected a connected street');
    else{
      capturing=true;
      beginGame(false,0,true);closeSheet(false);leaveLook(false);
      guard.awaitStart=false;guard.touring=true;guard.nextIn=null;
      BasinRain.choose(1);setHour(12.25,true);modeCam=0;
      // Background WebViews need synthetic device snapshots for the native
      // Gamepad API. Leave all controller bindings and latches in the game.
      Object.defineProperty(document,'hasFocus',{configurable:true,value:()=>true});
      Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});
      Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[pad]});
      let cur=null;
      const lock=v=>{cur=v;document.dispatchEvent(new Event('pointerlockchange'))};
      Object.defineProperty(document,'pointerLockElement',{configurable:true,get:()=>cur});
      document.exitPointerLock=()=>lock(null);canvas.requestPointerLock=()=>lock(canvas);
      packet()
    }
    AtlasPlaces.sync();
    const all=list();need(all.length===8&&new Set(all.map(o=>o.id)).size===6,'School court count');
    return {tag:'init',net,ids:all.map(o=>o.id)}
  }
  function ready(i){
    return Online.connected&&Online.active&&!gate&&!paused&&!hudPause&&activeCourt()===list()[i]?.c
  }
  function aim(i,method){
    shotReset();
    const {c,h,id}=list()[i],pin=AtlasPlaces.get(id);
    need(pin?.kind==='basket'&&AtlasPlaces.live(pin),'Missing court '+id);
    if(!Online.active){
      leaveLook(false);touchUI=touchPinned=method==='touch';mouseMode=method==='mouse';
      warpDistrict(id);need(activeCourt()===c,'Map arrival '+id);GameTips.reset();
      Object.assign(player,{x:c.x,z:c.z});
      need(SchoolSafety.active()&&SchoolSafety.inside(player.x,player.z),'School protection inactive');
      if(mouseMode)playMouse(true)
    }else need(ready(i),'No server arrival '+i);
    player.a=atan2(h.x-player.x,player.z-h.z);player.p=0;
    closestActors();StreetPlay.tick(.016);paint();
    const prompt=stationPrompt(),shots=guard.shots,clip=guard.clip;
    need(stationLabel()==='开球'&&prompt.includes('五球挑战'),'No prompt '+i+' '+prompt);
    need(!obAt(player.x,player.y+.01,player.z,.29,1.7,.39),'Obstructed court '+i);
    if(method==='touch'){
      const button=$('mobTalk'),r=button.getBoundingClientRect();
      need(r.width>0&&r.height>0&&button.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)),
        'Touch button hidden '+i);
      button.click()
    }else if(method==='controller'){packet();packet(15);packet()}
    else{key(true);key(false)}
    const q=shootout;
    need(q?.c===c&&stationLabel()==='投篮'&&!q.hold&&!q.b,'Cannot start '+i+' '+method);
    paint();
    need(!$('promptBar').textContent,'Score covered by '+$('promptBar').textContent);
    if(method==='touch')need($('mobTalk').textContent===(window.parkLanguage.en?'Shoot':'投篮'),'Shoot button label');
    const press=method==='touch'?touch:method==='mouse'?mouse:method==='controller'?v=>packet(v?7:-1):key;
    press(true);
    const source=q.hold;
    if(method==='KeyE'){
      need(heldCode===method&&source&&typeof source==='object'&&q.clock===0,'No key charge '+i);
      // Releasing another physical key must not end a shot.
      send(false,heldCode==='KeyF'?'KeyE':'KeyF');
      need(q.hold===source&&!q.b&&q.tries===0,'Unrelated key released shot '+i)
    }else need(source===(method==='touch'?'pad32':method),'No charge '+i+' '+source);
    let t=0;
    while(q.clock<2.17){
      const b=courtLaunch(q);need(b.h===h,'Wrong hoop '+i);
      t=hypot(h.x-b.x,h.z-b.z)/hypot(b.vx,b.vz);
      if(arcPoint(b,t).y>h.y-.01)break;
      courtTick(.001)
    }
    need(q.clock<2.17,'Arc out of range '+i);
    current={i,id,c,h,q,method,press,shots,clip,source};
    paint();
    return {tag:'aim',i,id,method,en:window.parkLanguage.en,prompt,seconds:q.clock,flight:t}
  }
  function release(){
    const {i,id,c,h,q,method,press,shots,clip}=current;
    need(shootout===q&&q.hold===current.source&&!q.b,'Lost charge '+i);
    press(false);const b=q.b;
    need(b?.h===h&&q.tries===1&&!q.hold,'No release '+i);
    for(let j=0;j<260&&!b.resolved;j++)courtTick(1/60);
    need(b.hit&&q.hits===1&&q.score===(c.hoops.length===1?2:3),'No score '+i+' '+q.report);
    if(window.parkLanguage.en)need(q.report.endsWith(' pts'),'English score unit');
    need(guard.shots===shots&&guard.clip===clip&&!handFire&&!fireKey,'Weapon leak '+i);
    paint();
    return {tag:'goal',i,id,method,side:h.s,name:c.title,score:q.score,report:q.report,
      net:Online.connected&&Online.active,protected:SchoolSafety.active(),gl:renderer.getContext().getError()}
  }
  function damage(){
    shotReset();
    let restored=0;
    for(const {c,h,id} of list()){
      const pin=AtlasPlaces.get(id);Object.assign(player,{x:c.x,z:c.z});
      const other=c.hoops.find(o=>o!==h);
      CityProps.hide(h.pole);
      try{
        need(!!activeCourt()===!!other&&AtlasPlaces.live(pin)===!!other,'Broken court '+id);
        if(other)need(hoopChoice(c)===other,'Broken target '+id)
      }finally{CityProps.hide(h.pole,false)}
      need(activeCourt()===c&&AtlasPlaces.live(pin),'Failed repair '+id);
      restored++
    }
    return {tag:'damage',restored}
  }
  window.hoopQA={init,aim,ready,release,damage,shoot(i){aim(i,'KeyE');return release()}}
}

if(resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const rt=process.env.CWW_JOB_RUNTIME||tmpdir(),base=join(rt,'qa-street','hoops');
  const opts=process.argv.slice(2),host=resolve(opts.find(s=>!s.startsWith('--'))||join(rt,'host','previewHost.exe'));
  const path=opts.find(s=>s.startsWith('--html='))?.slice(7);
  const html=path?readFileSync(resolve(path),'utf8'):build(),raw=unpack(html),end=raw.lastIndexOf('})();</script>');
  assert(end>0&&raw.includes('basketCourts'),'Missing basketball build');
  const sha256=createHash('sha256').update(html).digest('hex');
  mkdirSync(base,{recursive:true});const dir=mkdtempSync(join(base,'live-'));
  console.log('School hoops',dir,sha256);
  const steps=['hoopQA.init()'],methods=['KeyE','touch','KeyE','mouse','touch','KeyE','controller','controller'];
  for(const [i,m] of methods.entries()){
    if(m==='touch')steps.push(':viewport 852 393',':wait 150');
    if(i===2||i===5)steps.push(':viewport 1152 648',':wait 150');
    if(i===4)steps.push('window.parkLanguage.set(true)||true',':wait 150');
    steps.push('hoopQA.aim('+i+',"'+m+'")');
    if(i===1||i===3||i===4)steps.push(':wait 120',':grab aim-'+m+(i===4?'-en':'')+'.png');
    steps.push('hoopQA.release()');
    if(i===0||i===6)steps.push(':wait 120',':grab score-'+m+'.png')
  }
  steps.push('hoopQA.damage()');
  const test=pack(raw.slice(0,end)+'('+installHoops+')();\n'+raw.slice(end));
  writeFileSync(join(dir,'steps.txt'),steps.join('\n'));
  writeFileSync(join(dir,'test.html'),test);
  if(!opts.includes('--prepare')){
    const p=spawnSync(host,['test.html','steps.txt','1152','648','profile'],
      {cwd:dir,encoding:'utf8',windowsHide:true,timeout:150000,maxBuffer:5e6});
    const out=(p.stdout||'')+'\n'+(p.stderr||'');writeFileSync(join(dir,'host.log'),out);
    assert.equal(p.status,0,p.error?.message||out.slice(-800));
    const lines=out.trim().split(/\r?\n/),rows=lines.filter(s=>s.startsWith('{')).map(JSON.parse);
    writeFileSync(join(dir,'report.json'),JSON.stringify({sha256,rows},null,2));
    assert.deepEqual(lines.filter(s=>s.includes('ERROR')).slice(0,2),[]);
    assert.equal(lines.at(-1),'Check [[],0]');
    const scores=rows.filter(r=>r.tag==='goal');
    assert.deepEqual(scores.map(r=>r.method),methods);
    assert(rows.filter(r=>r.tag==='aim').every(r=>r.en===(r.i>=4)));
    assert(scores.every(r=>r.protected&&r.gl===0&&!r.net));
    assert.equal(scores.reduce((n,r)=>n+r.score,0),20);
    assert.equal(rows.at(-1).restored,8);
    for(const s of steps)if(s.startsWith(':grab '))assert(statSync(join(dir,s.slice(6))).size>3000);
    console.log('PASS',scores.map(r=>[r.id,r.side,r.score]))
  }
}
