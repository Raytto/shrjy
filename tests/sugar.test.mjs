import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const source=id=>readFileSync(new URL('../src/gameplay/city-life/'+id+'.js',import.meta.url),'utf8');
const {floor,hypot,abs,min,max,sin,cos,atan2,PI}=Math;
const math={floor,hypot,abs,min,max,sin,cos,atan2,PI,TAU:2*PI,clamp:x=>max(0,min(1,x))};

test('All six drawings grow under the spoon, fit the hand and can be eaten',()=>{
  const {draw,tip}=runInNewContext(source('sugar-sketch')+';SugarSketch',math);
  for(let k=0;k<6;k++){
    let count=0;
    for(let i=0;i<=200;i++){
      const p=i/200,lines=[],pen=tip(k,p);
      draw(k,p,(...row)=>lines.push(row));
      assert.ok(lines.length>=count);
      count=lines.length;
      assert.ok(abs(pen.x)<6&&abs(pen.y)<6&&pen.lift>=0&&pen.lift<=1);
      if(p>0&&pen.lift===0){
        const [x,y,l,w,a]=lines.at(-1),r=(l-w*.59)*.5;
        assert.ok(hypot(x+r*cos(a)-pen.x,y+r*sin(a)-pen.y)<1e-7);
      }
    }
    const wheel=[],left=[];
    draw(k,1,(...row)=>wheel.push(row),true);
    draw(k,1,(...row)=>left.push(row),false,1);
    assert.ok(count>12&&count*3<560&&wheel.length>5&&wheel.length<=count);
    assert.ok(left.length<count*.1);
  }
});

function setup(index=0,sex='帅哥'){
  const elements=[],speech=[],noop=()=>{},off=()=>false;
  const createElement=()=>{
    const e={dataset:{},classList:{toggle:noop},setAttribute:noop,append:noop,
      addEventListener(name,fn){this[name]=fn}};
    elements.push(e);return e;
  };
  const base={...math,document:{createElement,body:{append:noop,classList:{toggle:noop,remove:noop}}},
    player:{x:0,z:0,y:0,a:0,p:0},guard:{hp:89,teaChips:126},Online:{active:true,connected:true,me:{id:1,hp:89}},
    alive:()=>true,able:()=>true,english:off,playSoundNow:off,playing:off,
    Leisure:{current:off},Takeover:{active:off},OrbTeam:{held:off},CampusCS:{active:off},
    sim:0,topicSeed:0,modeCam:0,spotDistance:()=>1,ang:(a,b)=>a-b,unit:()=>(index+.5)/6,
    speak:(n,line)=>speech.push(line[0]),NeighTalk:{title:()=>sex,addressed:x=>x},
    tone:noop,hiss:noop,bootSound:noop};
  for(const k of 'vehicle gate paused hudPause cursorPanel race shootout aiming handFire fireKey punchTime busyScene mutedUI padActive touchUI'.split(' '))base[k]=false;
  const game=runInNewContext(source('sugar')+';Sugar',base);
  const site={key:8,stop:{o:{dead:false},reach:2},y:0,people:[{}]};
  game.spin(site);
  const s=site.spin;
  const run=t=>{base.sim=t;game.tick();game.paint()};
  return {base,game,site,s,run,speech,elements};
}
test('Single order, one reveal, one handoff and one bite, with no effect on health or wallet',()=>{
 for(let k=0;k<6;k++){
  const {game,base,site,s,run,speech,elements:[panel,label,button]}=setup(k);
  assert.equal(s.index,k);
  assert.ok(s.end<s.pour&&s.pour<s.set&&s.set<s.lift&&s.lift<s.give&&s.give<s.take&&s.take<s.done);
  game.spin(site);assert.equal(site.spin,s);
  run(s.end-.01);assert.equal(speech.length,0);
  run(s.end);run(s.lift);run(s.done-.01);
  assert.equal(speech.length,1);assert.equal(game.eat(),false);
  assert.ok(!panel.hidden&&button.hidden);
  run(s.done);run(s.done+.1);assert.equal(game.info().held,k);
  game.spin(site);assert.equal(site.spin,s);
  base.modeCam=1;game.cancel(site);site.gone=true;run(s.done+.2);
  assert.equal(game.info().held,k);
  assert.equal(button.textContent,'C　吃掉');
  assert.ok(label.textContent.endsWith('糖画'));
  const event={code:'KeyC',preventDefault(){},stopPropagation(){}};
  assert.equal(game.key({...event,target:{tagName:'INPUT'}}),false);
  assert.equal(game.key({...event,ctrlKey:true}),false);
  if(k%2)assert.ok(game.key(event));else button.click(event);
  assert.equal(game.eat(),false);assert.ok(game.info().eating);
  run(s.done+.9);assert.equal(game.info().held,null);assert.ok(panel.hidden);
  assert.deepEqual(base.guard,{hp:89,teaChips:126});
 }
});
test('Dragon addresses the character and the mobile button needs no keyboard',()=>{
 for(const sex of ['帅哥','美女']){
   const {base,run,s,speech,elements}=setup(0,sex);
   base.touchUI=true;run(s.end);run(s.done);
   assert.ok(speech[0].includes('哦哟，转到龙了，'+sex+'可以啊'));
   assert.equal(elements[2].textContent,'吃掉');
 }
});
test('Interrupted or retired stall never delivers. Loss of character clears the held piece',()=>{
 for(const interrupt of [
   b=>b.vehicle={},b=>b.player.x=.9,b=>b.player.a=1.2,b=>b.gate='phone',
   b=>b.handFire=true,b=>b.Online.connected=false,b=>b.Online.me.id=2,
   (b,o)=>o.stop.o.dead=true,(b,o)=>o.gone=true
 ]){
   const {base,site,game,run,s}=setup();
   run(s.pour);interrupt(base,site);run(s.take);run(s.done);
   assert.ok(s.canceled&&!s.delivered&&!game.info().pending&&!game.visible());
 }
 for(const change of [b=>b.Online.me.id=2,b=>b.Online.connected=false,b=>b.guard.hp=0,b=>b.player={...b.player}]){
   const {base,game,run,s}=setup();
   run(s.done);base.vehicle={};run(s.done+.2);
   assert.equal(game.eat(),false);base.vehicle=null;assert.ok(game.visible());
   change(base);run(s.done+.4);assert.equal(game.info().held,null);
 }
});
