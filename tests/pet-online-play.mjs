// Run against the private loopback room only. The fixture supplies the
// starting positions. The animals, clock, labels, inputs and replies are live.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {inspectedRoom} from './homes-hosted.mjs';
import {touchVisit} from './touch-visit.mjs';

function inspect(){
  const connected=()=>Online.active&&Online.connected&&!Online.arena&&!gate&&!paused;
  const send=data=>Online.send({t:'field.qaPet',...data});
  let target,held=false,result=null;
  function visit(i){
    if(!connected())return false;
    if(i===0){
      BasinRain.choose(1);window.parkLanguage.set(false);
      if(followBack)$('camToggle').click()
    }
    target=null;return send({i,stage:'park'})
  }
  function approach(i,kind,talk=false){
    if(target?.i===i&&target.talk===talk)return true;
    const o=CityLife.playGroups().find(t=>t.petGroup&&!t.gone&&t.outing===i);
    const n=o?.people.find(p=>p.hound?.mode===kind),h=n?.hound;
    if(!connected()||!h||blip(o,player)>12)return false;
    const a=h.carried?n.a:h.a,d=kind.endsWith('Pack')?-1.09:1.09;
    const X=h.headX??h.x,Z=h.headZ??h.z;
    const x=X+d*sin(a),z=Z+d*cos(a);
    if(!send({i,stage:talk?'talk':'pet',x,z,a:atan2(X-x,z-Z)}))throw Error('Unable to approach '+kind);
    target={i,kind,talk,h,n,o,x,z};result=null;return true
  }
  function press(){
    if(held||result)return true;
    const {h,n,o,x,z,talk,kind}=target,q=StreetPlay.site('pet');
    if(!connected()||hypot(player.x-x,player.z-z)>.26)return false;
    player.p=h.carried?-.32:-.76;
    const id=talk?'main':'play-f',key=touchUI?'':SceneKeys.label(id);
    const badge=$('petHello'),button=$('streetPlay')?.querySelector('[data-action='+(talk?'e':'f')+']');
    if(q?.pet!==h||StreetPlay.inspect().selected!==q||!badge||badge.hidden||badge.disabled||badge.pet!==h||
      !button||button.hidden||$('streetPlay').hidden||!button.offsetHeight)return false;
    if(talk&&(!StreetPlay.nativeAction()||o.petSpeaker!==n||CityLife.near()!==o.stop))return false;
    if(!touchUI&&(!/^[EFRTG]$/.test(key)||button.firstElementChild.textContent!==key))return false;
    const face=button.getBoundingClientRect(),cx=face.x+face.width/2,cy=face.y+face.height/2;
    const visible=face.top>=0&&face.left>=0&&face.right<=innerWidth&&face.bottom<=innerHeight&&
      (!touchUI||face.height>=42&&button.contains(document.elementFromPoint(cx,cy)));
    const title=badge.querySelector('span').innerText,verb=button.lastElementChild.textContent;
    const initial=CityLife.inspect().utterances,line=n.petLine,until=h.patUntil,disc=q.disc;
    const expected=(touchUI?'':SceneKeys.label('play-f')+' ')+(h.cat?'摸摸猫':'摸摸狗');
    const emit=down=>touchUI?
      button.dispatchEvent(new PointerEvent(down?'pointerdown':'pointerup',{pointerId:8,pointerType:'touch',
        button:0,clientX:cx,clientY:cy,bubbles:true,cancelable:true})):
      window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code:'Key'+key,key:key.toLowerCase(),bubbles:true,cancelable:true}));
    held=true;const start=sim;emit(true);
    function release(){
      if(sim-start<.051){requestAnimationFrame(release);return}
      emit(false);
      const end=sim;
      function observe(){
        if(sim-end<.17){requestAnimationFrame(observe);return}
        const {voice,utterances}=CityLife.inspect();
        const accepted=talk?voice?.n===n&&voice.k==='pet'&&voice.priority===2&&utterances>initial:
          q.pat===h&&q.touching>0&&h.patUntil>sim&&!!h.crown&&Number.isFinite(h.crown.y);
        result={petQA:1,kind,talk,key:touchUI?'tap':key,verb,title,expected,visible,active:connected(),
          touch:touchUI,accepted:!!accepted,distinct:talk?until===h.patUntil:line===n.petLine,disc:q.disc===disc&&!q.lock};
        held=false
      }
      requestAnimationFrame(observe)
    }
    requestAnimationFrame(release);return true
  }
  window.petNet={visit,approach,press,report:()=>result,finish:()=>send({stage:'done'})}
}

await inspectedRoom(import.meta.url,inspect);
export default async function fixture({srv,origin,work,auth,until,wait,snap,launch,exit,sms,at,click,faults}){
  assert.equal(new URL(origin).hostname,'127.0.0.1');
  const touch=process.env.SHRJY_PLAY_TOUCH==='1';
  const begin=touch?touchVisit({srv,auth,until,wait,at,click},3):auth(3);
  const spots=[[-1624,-12869],[-1812,-12901],[-1482,-12718],[-587.83,-2467.34],[-708.63,-2496.14]];
  const modes=['dog','cat','catPack','hug','dogPack'];
  const {ctx}=srv.r,{field}=ctx.modules,handle=field.handle,records=[];
  field.handle=(p,m)=>{
    if(m.t!=='field.qaPet')return handle(p,m);
    const {i,stage}=m;
    records.push({stage,i,cash:p.cash,kit:p.data.field.kit.rev});
    if(stage==='done')return true;
    if(!Number.isInteger(i)||!spots[i])return false;
    const [x,z]=spots[i];
    if(stage==='park')return ctx.teleport(p,x+7.13,.046,z+6.43,0,true);
    if(!['pet','talk'].includes(stage)||![m.x,m.z,m.a].every(Number.isFinite)||Math.hypot(m.x-x,m.z-z)>6)return false;
    return ctx.teleport(p,m.x,.046,m.z,m.a,true)
  };
  const steps=begin.filter(s=>!s.startsWith(':grab '));
  function action(i,talk=false){
    steps.push(until('petNet.approach('+i+',"'+modes[i]+'",'+talk+')'),until('petNet.press()'),
      until('!!petNet.report()'),'petNet.report()',snap('pets-'+(talk?'talk':modes[i])))
  }
  for(let i=0;i<modes.length;i++){steps.push('petNet.visit('+i+')');action(i)}
  steps.push(wait(1100));action(4,true);
  steps.push('petNet.finish()',wait(190),faults,...exit);
  try{
    const log=await launch('pets',steps,...(touch?[852,393]:[1152,648]));
    const rows=log.split(/\r?\n/).filter(s=>s.startsWith('{')&&s.includes('"petQA":1')).map(s=>JSON.parse(s));
    writeFileSync(join(work,'pets-actions.json'),JSON.stringify(rows,null,2));
    assert.deepEqual(rows.map(s=>s.talk?'talk':s.kind),[...modes,'talk']);
    for(const row of rows){
      assert(row.touch===touch&&row.active&&row.visible&&row.accepted&&row.distinct&&row.disc,JSON.stringify(row));
      assert.equal(row.title,row.expected);
      assert.equal(row.verb,row.talk?'搭话':row.kind==='dog'||row.kind==='dogPack'?'摸摸狗':'摸摸猫');
      assert(touch?row.key==='tap':/^[EFRTG]$/.test(row.key))
    }
    assert.deepEqual(records.map(r=>r.stage),[...modes.flatMap(()=>['park','pet']),'talk','done']);
    assert.equal(new Set(records.map(r=>r.cash)).size,1,'unchanged cash');
    assert.equal(new Set(records.map(r=>r.kit)).size,1,'unchanged kit');
    assert.equal(sms.sent,1);assert.equal(srv.r.players.size,0);
    console.log('PASS loopback petting and owner chat',touch?'touch':'keyboard',rows.length)
  }finally{
    field.handle=handle;
    writeFileSync(join(work,'pets-positions.json'),JSON.stringify(records,null,2))
  }
}
