// Exercise the actual settings markup and handlers with a deterministic
// game clock. WebView2 covers real layout, native scrolling and hit targets.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const source=readFileSync(new URL('../src/ui/settings.js',import.meta.url),'utf8');
const sky=readFileSync(new URL('../src/weather.js',import.meta.url),'utf8');
const skyPart=runInNewContext(sky.slice(sky.indexOf('function skyPart('),sky.indexOf('const sunHours='))+';skyPart');
function phone(now=11*60+24){
 const actions=[],timers=[],nodes={},sun=[],state={now,allowed:true,step:38,fail:false};
 const ctx={
   gate:'phone',touchUI:false,padActive:false,Online:{active:false,arena:false,hosted:false},
   SoloClock:{available:()=>state.allowed,minute:()=>state.now,advance(m){
     assert(Number.isInteger(m)&&m>=0&&m<1440);actions.push(m);
     if(state.fail)return false;
     state.now=m;return true
   }},
   guard:{},Controller:{settings:{look:1,dead:.1}},budget:{aa:2},soundOn:true,
   pauseOption:(key,label)=>'<button data-go="'+key+'">'+label+'</button>',sensitivity:1,
   budgetTitle:()=>'',renderMode:()=>'',antiAliasLabel:()=>'',renderReadout:()=>'',
   BasinRain:{title:()=>''},Tyres:{label:()=>''},ParkRadio:{panel:()=>''},
   round:Math.round,skyPart:(n=state.now/60)=>skyPart(n),skyTime:{frozen:false},hourNames:['晨曦','白昼','落日','夜幕'],
   document:{querySelector:()=>({outerHTML:'<button data-language></button>'})},
   window:{parkLanguage:{en:false}},setTimeout(fn){timers.push(fn)},$:id=>nodes[id]
 };
 const api=runInNewContext(source+';({PhoneClock,pauseSettings})',ctx);
 const element=()=>({
   isConnected:true,hidden:false,disabled:false,dataset:{},attrs:{},children:[],scrollTop:0,
   set innerHTML(s){
     this.children=[...s.matchAll(/<span aria-hidden="true">(\d\d)<\/span>/g)].map(m=>({
       textContent:m[1],classList:{add(){this.selected=true},remove(){this.selected=false}},
       get offsetHeight(){return state.step}
     }))
   },
   get firstElementChild(){return this.children[0]},
   getBoundingClientRect:()=>({top:0,height:state.step*5}),
   querySelectorAll:()=>sun,scrollIntoView(){},focus(){state.focus=this},classList:{add(){},remove(){}},
   addEventListener(type,fn){this['on'+type]=fn},
   setAttribute(k,v){this.attrs[k]=String(v)},click(){if(!this.disabled)this.onclick?.()}
 });
 const markup=api.pauseSettings(true);
 for(const [,key] of markup.matchAll(/id="(soloClock\w*)"/g))nodes[key]=element();
 nodes.phoneSettings=element();
 for(let i=0;i<4;i++){sun[i]=element();sun[i].dataset.go='sun'+i}
 const {soloClock:root,soloClockOpen:open,soloClockValue:value,soloClockApply:apply,soloClockCancel:cancel,
   soloClockPreview:hint,soloClockPanel:panel,soloClockHour:hh,soloClockMinute:mm}=nodes;
 panel.hidden=apply.disabled=true;open.children=[element()];
 api.PhoneClock.bind();
 const tick=()=>timers.splice(0).forEach(fn=>fn());
 const number=el=>Number(el.attrs['aria-valuenow']);
 function fire(el,type,extra={}){
   const event={target:el,type,preventDefault(){this.blocked=true},stopPropagation(){},...extra};
   el['on'+type]?.(event);
   if(type==='keydown'&&el!==panel)panel.onkeydown(event);
   return event
 }
 const key=(el,key)=>fire(el,'keydown',{key});
 const wheel=(el,deltaY)=>fire(el,'wheel',{deltaY});
 return {ctx,api,state,actions,timers,tick,markup,root,open,value,apply,cancel,hint,panel,hh,mm,sun,number,fire,key,wheel}
}

test('only a live solo phone offers fast-forward, leaving pause and the four sky presets intact',()=>{
 const w=phone(),{api,ctx,state}=w;
 assert.equal((w.markup.match(/role="spinbutton"/g)||[]).length,2);
 assert(!api.pauseSettings().includes('soloClock'));
 for(let i=0;i<=4;i++)assert(w.markup.includes('data-go="sun'+i+'"'));
 for(const k of ['active','arena']){
   ctx.Online[k]=true;assert(!api.pauseSettings(true).includes('soloClock'));ctx.Online[k]=false
 }
 state.allowed=false;assert(!api.pauseSettings(true).includes('soloClock'));
 delete ctx.SoloClock;assert(!api.pauseSettings(true).includes('soloClock'))
});
test('unchanged and cancelled drafts cannot advance a running game, even when their minute has passed',()=>{
 const w=phone(720);w.open.click();
 assert(w.apply.disabled);assert.equal(w.hint.dataset.day,'now');
 w.state.now=722;w.tick();w.apply.click();assert(w.apply.disabled);
 assert.equal(w.number(w.mm),0);
 w.wheel(w.mm,100);w.wheel(w.mm,100);assert(w.apply.disabled);
 w.state.now=723;w.tick();w.apply.click();assert(w.apply.disabled);
 w.wheel(w.hh,100);assert(!w.apply.disabled);w.cancel.click();w.apply.click();
 assert(w.panel.hidden);assert.deepEqual(w.actions,[]);
 w.open.click();assert.equal(w.number(w.mm),3);assert(w.apply.disabled)
});
test('midnight wraps independently, prompts once, applies once, updates the sun and keeps the chosen time visible',()=>{
 const w=phone(1439);w.open.click();
 assert.equal(w.hh.attrs['aria-valuetext'],'23');assert.equal(w.mm.attrs['aria-valuetext'],'59');
 assert(w.wheel(w.hh,120).blocked);assert(w.wheel(w.mm,120).blocked);
 assert.equal(w.hint.dataset.day,'tomorrow');assert.match(w.hint.textContent,/次日 00:00/);
 w.apply.click();w.apply.click();
 assert.deepEqual(w.actions,[0]);assert(w.panel.hidden);
 assert.equal(w.value.textContent,'已设 00:00');assert.equal(w.sun[3].attrs['aria-pressed'],'true');
 assert.equal(w.sun.filter(b=>b.attrs['aria-pressed']==='true').length,1);
 w.state.now=2;w.tick();assert.equal(w.value.textContent,'已设 00:00');
 w.open.click();assert.equal(w.number(w.mm),2);
 w.wheel(w.hh,-100);assert.equal(w.number(w.hh),23);assert.equal(w.hint.dataset.day,'today')
});
test('all 1,440 times can be selected with continuous scrolling, including repeated minute wraps',()=>{
 const w=phone(0);w.open.click();
 for(let i=0;i<1440;i++){
   assert.equal(w.number(w.hh),Math.floor(i/60));assert.equal(w.number(w.mm),i%60);
   assert.equal(w.apply.disabled,i===0);
   assert.equal(w.hint.dataset.day,i?'today':'now');
   w.wheel(w.mm,100);
   if(i%60===59)w.wheel(w.hh,100)
 }
 assert(w.apply.disabled);assert.deepEqual(w.actions,[]);
 for(const axis of [w.hh,w.mm]){
   axis.scrollTop=0;w.fire(axis,'scroll');
   assert.equal(w.number(axis),0);assert(axis.scrollTop>0);
   axis.scrollTop-=w.state.step;w.fire(axis,'scroll')
 }
 assert.equal(w.number(w.hh),23);assert.equal(w.number(w.mm),59)
});
test('a late clock tick between the preview, pointer press and release cannot silently change days',()=>{
 for(const press of [false,true]){
   const w=phone(628);w.open.click();w.key(w.mm,'ArrowDown');
   assert.equal(w.hint.dataset.day,'today');
   if(press)w.fire(w.apply,'pointerdown');
   w.state.now=630;if(press)w.tick();
   w.apply.click();assert.deepEqual(w.actions,[]);
   assert.equal(w.hint.dataset.day,'tomorrow');
   w.apply.click();assert.deepEqual(w.actions,[629])
 }
 const same=phone(628);same.open.click();same.key(same.mm,'ArrowDown');
 same.state.now=629;same.apply.click();assert.deepEqual(same.actions,[]);assert(same.apply.disabled)
});
test('mouse, pen and touch drags snap to the same row after a resize and recover on cancellation',()=>{
 const w=phone(59);w.open.click();
 for(const [type,step] of [['touch',27],['mouse',38],['pen',33]]){
   w.state.step=step;w.tick();
   const drag=(dy,end='pointerup')=>{
     const pointer={button:0,pointerId:12,isPrimary:true,pointerType:type};
     w.fire(w.mm,'pointerdown',{...pointer,clientY:2.5*step});
     w.fire(w.mm,'pointermove',{...pointer,clientY:(2.5-dy)*step});
     w.fire(w.mm,end,{...pointer,clientY:(2.5-dy)*step});
     assert.equal(w.mm.scrollTop%step,0);
     assert.equal(w.mm.children.filter(c=>c.classList.selected).length,1)
   };
   drag(1.2);assert.equal(w.number(w.mm),0);
   drag(1.8,'pointercancel');assert.equal(w.number(w.mm),0);
   drag(-1.3);assert.equal(w.number(w.mm),59)
 }
 assert.deepEqual(w.actions,[])
});
test('keyboard focus, live language changes, teardown and an unavailable clock never leak a pending commit',()=>{
 const w=phone(625);w.open.click();
 w.key(w.hh,'Home');w.fire(w.hh,'keydown',{code:'ArrowDown'});
 w.key(w.hh,'ArrowRight');assert.equal(w.state.focus,w.mm);
 w.key(w.mm,'End');w.key(w.mm,'ArrowUp');
 w.ctx.window.parkLanguage.en=true;w.tick();
 assert.equal(w.hh.attrs['aria-label'],'Hour');assert.equal(w.mm.attrs['aria-label'],'Minute');
 assert.equal(w.hint.textContent,'Tomorrow 01:58');assert.equal(w.cancel.textContent,'Cancel');
 w.state.fail=true;w.key(w.mm,'Enter');
 assert.deepEqual(w.actions,[118]);assert(!w.panel.hidden);assert.equal(w.hint.dataset.day,'unavailable');
 w.state.allowed=false;w.apply.click();assert(w.root.hidden&&w.panel.hidden);
 w.state.allowed=true;w.tick();assert(!w.root.hidden);assert(w.panel.hidden);
 w.open.click();w.key(w.hh,'End');w.root.isConnected=false;w.apply.click();
 assert.deepEqual(w.actions,[118]);w.tick();assert.equal(w.timers.length,0)
});
