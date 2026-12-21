import {strict as assert} from 'node:assert';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {Script} from 'node:vm';

const script=new Script(readFileSync(new URL('../src/gameplay/studio-gate.js',import.meta.url),'utf8')+'\nStudioGate');
function hallway(a=Math.PI){
  const b={x:-117.6,z:191.2,active:5},o={x:-133.645,z:199.106};
  const door={b,o,a,kind:'checkin',title:'D4 · 南楼闸机打卡'};
  const player={ground:true,y:.038};
  const scene={
    player,houses:[null,null,b],gate:'',vehicle:null,
    parkStops:[{...door,b:{...b},o:{x:0,z:0}},{...door,title:'北楼',o:{x:-90,z:164}},door],
    abs:Math.abs,cos:Math.cos,sin:Math.sin,liveStop:p=>p&&!p.o.dead&&!p.o.falling
  };
  const {update,reset}=script.runInNewContext(scene);
  function step(across,depth){
    player.x=o.x+across*Math.cos(a)+depth*Math.sin(a);
    player.z=o.z-across*Math.sin(a)+depth*Math.cos(a);
    return update()
  }
  return {step,reset,b,o,scene,player}
}

test('D4 south gate counts every crossing of either lane in both directions, without a timer',()=>{
  for(const a of [Math.PI,.65])for(const x of [-.582,.582]){
    const {step}=hallway(a);
    const walk=ds=>ds.filter(z=>step(x,z));
    assert.deepEqual(walk([1.4,1,.7,.4,.13,.005,-.02,-.1,-.24,-.5]),[-.1]);
    assert.deepEqual(walk([-.19,-.04,0,.03,.13,.08,-.12,-.06,.09]),[.13,-.12,.09])
  }
});

test('Entering the lobby, skirting a post, stopping on the line, changing lanes or teleporting does not scan',()=>{
  const {step,reset}=hallway();
  for(const x of [0,.12,.582,1.164,2.5,10]){
    reset();
    for(const z of [2,1,.6,.2,.02,-.02,.02,.15,.5])assert.equal(step(x,z),false);
    if(x!==.582)for(const z of [.2,-.2,-.5])assert.equal(step(x,z),false)
  }
  reset();
  for(const [x,z] of [[.582,.13],[-.582,-.13],[-.582,-.5],[-.582,.5]])assert.equal(step(x,z),false);
  reset();assert.equal(step(-.582,-.2),false)
});

test('Reset, leaving the ground and a disabled gate discard an incomplete passage',()=>{
  const {step,reset,player,o,b,scene}=hallway();
  for(const [obj,key,temp] of [
    [player,'ground',false],[player,'y',7.6],[player,'stool',{}],[player,'fly',true],[player,'swim',true],
    [scene,'vehicle',{}],[scene,'gate','deskPC'],[o,'dead',true],[o,'falling',true],[b,'fall',true],[b,'active',0]
  ]){
    reset();
    const saved=obj[key];
    assert.equal(step(.582,.15),false);
    obj[key]=temp;
    assert.equal(step(.582,-.05),false,key);
    obj[key]=saved;
    assert.equal(step(.582,-.15),false,key);
    assert.equal(step(.582,.15),true,key)
  }
  reset();assert.equal(step(.582,-.15),false)
});
