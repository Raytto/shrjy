import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const factory=vm.runInNewContext(readFileSync(new URL('../src/input/scene-list.js',import.meta.url),'utf8')+'\nsceneList');
const key=(c,extra={})=>({code:'Key'+c,...extra});
function harness(){
 const actions=[],releases=[],s={enabled:true,effects:0,choices:[]};
 const k=factory(add=>{
   for(const [id,priority,identity=id,title=id,hold,run] of s.choices)
     add(id,priority,e=>{actions.push([id,e.code]);return run?.(e)},identity,hold?e=>releases.push([id,e?.code??null]):null,title)
 },()=>s.enabled,()=>s.effects++);
 const draw=()=>{k.invalidate();return Array.from(k.painted(),a=>[a.id,a.key])};
 return {k,s,actions,releases,draw}
}

test('desktop prompts assign five distinct keys in priority order, with a clickable sixth choice',()=>{
 const {k,s,draw,actions}=harness();
 s.choices=[['ride',60],['chat',85],['main',25],['drink',30],['chat',10],['pet',29],['sign',34]];
 assert.deepEqual(draw(),[['main','E'],['pet','F'],['drink','R'],['sign','T'],['ride','G'],['chat','']]);
 for(const c of 'EFRTG')assert(k.handle(key(c,{shiftKey:true})));
 assert(k.invoke('chat'));
 assert.deepEqual(actions.map(r=>r[0]),['main','pet','drink','sign','ride','chat']);
 s.choices=[['ride',60]];draw();
 assert.equal(k.label('ride','F'),'E');
 for(const c of 'RTG')assert.equal(k.handle(key(c)),false);
 assert(k.handle(key('F')));assert.equal(actions.length,6);
 s.enabled=false;assert.equal(k.label('ride','F'),'F');assert.equal(k.invoke('ride'),false)
});

test('a new or repriced operation must be visible before a press can accept it',()=>{
 const {k,s,draw,actions}=harness();
 draw();s.choices=[['cab',1,'a|28','Pay 28']];
 assert(k.handle(key('E')));assert.deepEqual(actions,[]);
 draw();s.choices.push(['jack',2,'a','Take over']);
 assert(k.handle(key('F')));assert(!k.invoke('jack'));
 draw();s.choices[0][3]='Pay 38';
 assert(k.handle(key('E')));assert(!k.invoke('cab'));
 draw();s.choices[0][2]='b|38';assert(k.handle(key('E')));assert(!k.invoke('cab'));
 draw();s.choices.shift();assert(k.handle(key('E')));assert.deepEqual(actions,[]);
 draw();assert(k.handle(key('E')));assert.deepEqual(actions,[['jack','KeyE']])
});

test('holds release the original verb exactly once across reordering, blur, synchronous menus and failed actions',()=>{
 const {k,s,draw,releases,actions}=harness();
 s.choices=[['cast',1,1,'Throw',true],['pet',2]];
 draw();assert(k.handle(key('E')));assert(k.handle(key('E',{repeat:true})));
 s.choices.shift();draw();assert(k.handle(key('E')));
 assert(k.up(key('E')));assert(!k.up(key('E')));assert.equal(actions.length,1);
 s.choices=[['pitch',1,2,'Hold',true]];draw();
 k.handle(key('E'));s.enabled=false;draw();assert(!k.up(key('E')));s.enabled=true;
 s.choices=[['board',1,3,'Menu',true,()=>k.cancel()]];draw();k.handle(key('E'));k.cancel();
 s.choices=[['ball',1,4,'Miss',true,()=>false]];draw();k.handle(key('E'));assert(!k.up(key('E')));
 s.choices=[['hoop',1,5,'Shoot',true]];draw();assert(k.invoke('hoop'));
 assert.deepEqual(releases,[['cast','KeyE'],['pitch',null],['board',null],['hoop','Click:hoop']])
});

test('typing, IME, controller and browser shortcuts never reach a street offer',()=>{
 const {k,s,draw,actions}=harness();s.choices=[['cab',1]];draw();
 for(const props of [{isComposing:true},{keyCode:229},{altKey:true},{ctrlKey:true},{metaKey:true},{scenePad:true},
    {target:{isContentEditable:true}},...['INPUT','SELECT','TEXTAREA'].map(tagName=>({target:{tagName}}))])
   assert.equal(k.handle(key('E',props)),false);
 assert(k.handle(key('E',{repeat:true})));assert.equal(s.effects,0);assert.deepEqual(actions,[])
});
