// Tests for the original commute, newcomer, convention and neighborhood lines.
// Keep the production selector and hash. Fixtures only choose the public actor,
// location, time and weather, and observe what the dialogue actually emits.
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../src/'+p,import.meta.url),'utf8');
const part=f=>read('gameplay/city-life/'+f+'.js');
const text=part('locals-lines')+'\n'+part('locals-city-lines');
const {residentSpeech,extraResidentSpeech,farewellSpeech}=Function(text+';return {residentSpeech,extraResidentSpeech,farewellSpeech}')();
const pairs=rows=>rows.flatMap(r=>r.slice(2));
const entries=[...extraResidentSpeech,...farewellSpeech];
const roles=['dev','plan','art','qa','admin','pm','rider','coffee','office'];
const styles=['dev','office','rider','vendor','tourist','sport','passenger','worker','student','medic','driver','clerk'];
const sites={park:[-100,12],expo:[40,-1580],peoplesPark:[-1682,-12870],south:[-773,-7224],
  finance:[-953,-4552],square:[-665,-12812],chunxi:[393,-12558],huaxi:[-700,-10866],
  alley:[-2110,-14000],yulin:[-1350,-9500],old:[-2905,-14481],east:[4593,-14174],
  lake:[-380,8520],river:[-64,397],garden:[750,751],town:[1450,1220],metro:[4200,911],zoo:[2834,-18726]};
const times={am:8,mid:12,pm:16,eve:18,night:22};
const kinds=new Set(['*','aunt','uncle','sis','boss','local',...roles,...styles]);
const known=new Set(['at','sky','incident','when','task','name','mode']);
const cn=pairs(extraResidentSpeech).map(p=>p[0]),end=pairs(farewellSpeech).map(p=>p[0]);

test('every added Chinese and English line fits its limits and differs from the existing set',()=>{
  assert.ok(end.length>=245&&cn.length>=150);
  const found=[0,1].map(i=>new Set(pairs(residentSpeech).map(p=>p[i])));
  for(const [job,filter,...items] of entries){
    assert.ok(kinds.has(job)&&items.length>0,job);
    for(const k of Object.keys(filter))assert.ok(known.has(k),k);
    if(filter.at)assert.ok(sites[filter.at]);
    if(filter.when)assert.ok(times[filter.when]);
    for(const p of items){
      assert.equal(p.length,2);assert.match(p[0],/\p{Script=Han}/u);
      assert.match(p[1],/[A-Za-z]/);assert.doesNotMatch(p[1],/\p{Script=Han}/u);
      assert.ok(p[0].length<=26&&p[1].length<=76,p[0]);
      for(const i of [0,1]){
        assert.ok(p[i].trim()===p[i]&&!found[i].has(p[i]),p[i]);
        found[i].add(p[i])
      }
    }
  }
  assert.deepEqual(new Set(farewellSpeech.filter(r=>!Object.keys(r[1]).length).map(r=>r[0])),kinds);
  assert.deepEqual(new Set(farewellSpeech.map(r=>r[1].at).filter(Boolean)),new Set(Object.keys(sites)))
});

function actor(job,i,place){
  const [x,z]=sites[place],n={x,z,y:0,id:i,walkId:i,type:'citizen'};
  if(job==='boss')Object.assign(n,{work:true,role:5,boss:true});
  else if(['aunt','uncle','sis'].includes(job))n.folk=job;
  else if(roles.includes(job))Object.assign(n,{work:true,role:roles.indexOf(job)});
  else if(styles.includes(job))n.jobStyle=styles.indexOf(job);
  return n
}
function testTalk(){
  const core=read('core.js').split(/\r?\n/);
  const city=read('citylife.js');
  const unit=city.slice(city.indexOf('function unit('),city.indexOf('let lastMonster'));
  const config=[
    core.find(l=>l.startsWith('const {sin,')),
    core.find(l=>l.startsWith('const clamp=')),unit,part('neighbours'),text,
    'let sim=0,voice=null,answer=null,nextLine=0,log="",lang=false,task="",hour=15,sun=false;',
    'const window={parkLanguage:{get en(){return lang}}},heard=new WeakMap(),player={},alive=()=>true,visibleFrom=()=>true,voices={},say=(n,t)=>log=t;',
    'const busyScene=false,paused=false,gate="",shootout=false,race=false,mutedUI=false,director=null,viewer=null,guard={};',
    'const english=()=>lang,MetroMap={stops:[{x:4200,z:911}]},guixi=(x,z)=>x===750&&z===751;',
    'const Online={active:true},FieldNet={get streetOrder(){return task}},BasinRain={mode:()=>1};',
    'const uniforms={shower:{value:{}}},bossAtWork=n=>n.boss,isBright=()=>sun,inGameTime=()=>hour;',
    part('locals'),
    'return {talk:DistrictTalk,advance:()=>sim+=4.7,line:()=>log,configure(n,f,h,en){',
    'task=f.task||"";hour=h;lang=en;sun=f.sky==="sun";uniforms.shower.value={x:["rain","snow"].includes(f.sky)?1:0,z:f.sky==="snow"?1:0};',
    'if(f.incident)DistrictTalk.mark(n,f.incident,20)}}'
  ].join('\n');
  return Function(config)()
}

test('both languages reach the new lines through real greetings, then the same walker stops',()=>{
  const api=testTalk(),talk=api.talk;
  let conversations=0;
  const heard=new Set();
  for(const en of [false,true]){
    const sampled=new Set();
    for(const [job,filter,...items] of entries){
      talk.reset();
      const expected=new Set(items.map(p=>p[+en]));
      const site=filter.at||'town',matched=job==='*'?'medic':job;
      for(let j=0;j<320&&expected.size;j++){
        const id=2000+j*(job==='*'?2:1);
        const n=actor(matched,id,site);
        api.configure(n,filter,times[filter.when||'pm'],en);
        const length=2+id%2;
        for(let step=1;step<=length;step++){
          assert.ok(talk.canGreet(n)&&talk.hello(n));
          const state=talk.inspect();
          assert.equal(state.closing,step===length);
          assert.equal(state.job,matched);
          assert.equal(state.tags.at,site);
          assert.equal(state.text,api.line());
          assert.equal(talk.hello(n),false);
          assert.equal(talk.finished(n),step===length);
          expected.delete(state.text);sampled.add(state.text);api.advance()
        }
        assert.equal(talk.canGreet({...n,id:-1}),false);
        assert.equal(talk.hello(n),false);
        conversations++
      }
    }
    const selected=pairs(entries).filter(p=>sampled.has(p[+en]));
    const missed=pairs(entries).filter(p=>!sampled.has(p[+en]));
    console.log(en?'EN':'ZH',selected.length,'of',pairs(entries).length,'unheard',missed.slice(0,5).map(p=>p[0]));
    for(const p of selected)heard.add(p[0]);
    assert.equal(selected.length,pairs(entries).length,'every line must be reachable')
  }
  console.log('conversations',conversations,'heard',heard.size,'of',pairs(entries).length)
});
