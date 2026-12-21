import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const read=name=>readFileSync(new URL('../src/'+name+'.js',import.meta.url),'utf8');
const rain=read('shower'),day=Number(read('weather').match(/const daySeconds=(\d+)/)[1]);
const pieces=[read('online').match(/function roomWeatherSeconds[\s\S]*?\n \}/)[0],
  rain.match(/function rainPhase[\s\S]*?\n \}/)[0],rain.slice(rain.indexOf('function update(){'),rain.indexOf('   snow=smooth'))+
  '   return [power,dampness]\n }'];
const g={daySeconds:day,max:Math.max,sin:Math.sin,clamp:n=>Math.max(0,Math.min(1,n)),camera:{},
  sim:0,gate:'',director:false,viewer:false,mode:0,Online:{active:false}};
const [phase,stamp,update]=runInNewContext(pieces.join('\n')+'\n;[rainPhase,roomWeatherSeconds,update]',g);

test('Automatic showers visit half as often while each retained wave keeps its timing',()=>{
  for(const room of [false,true]){
    let previous=false,next=false,was=0,now=0,wet=0,priorWet=0;
    // Count complete events and wet seconds separately. Discard the
    // sub-second tail near 08:00 which the original room clock truncated.
    for(let t=0;t<(room?day:267)*100;t+=.25){
      const s=room?t%day:t,wave=s+8*Math.sin(s*.02);
      const a=room?wave:wave%267,b=phase(room?stamp(1000*t,0,false):t,room);
      const old=a>98&&a<146,fresh=b>98&&b<146;
      if(old){if(!previous)was++;priorWet++}
      if(fresh){if(!next)now++;wet++;assert(old);assert(Math.abs(a-b)<1e-8)}
      previous=old;next=fresh
    }
    assert.equal(was,100);assert.equal(now,50);
    assert(Math.abs(wet/priorWet-.5)<.004)
  }
});
test('Synchronized wall time survives midnight, late joins, preflight and reconnects',()=>{
  const start=1000000;
  assert.equal(stamp(start,null,true),0);assert.equal(stamp(start-10,start,false),0);
  for(const offset of [0,116,122.3,239,240,359.9]){
    const now=start+offset*1000;
    assert.equal(phase(stamp(now,start,false),true),0);
    assert.equal(stamp(now,start,false),stamp(now+day*2000,start,false));
    assert.equal(stamp(now+day*1000,start,false),stamp(now+1000,start+1000,true));
    assert.equal(stamp(now,start,false),stamp(now,start,true))
  }
  assert(phase(stamp(start+(day+115)*1000,start,false),true)>100)
});
test('Clear, rain and menu overrides affect both the sky and ground in either mode',()=>{
  for(const room of [true,false]){
    g.Online.active=room;
    for(const [s,wet] of [[121,false],[room?day+121:385,true]]){
      g.Online.weatherSeconds=g.sim=s;g.gate='';g.mode=0;
      const [sky,ground]=update();
      assert.equal(sky>.6,wet);assert.equal(ground>.9,wet);
      g.mode=1;assert.deepEqual([...update()],[0,0]);
      g.mode=2;assert.deepEqual([...update()],[1,1]);
      g.gate='home';assert.deepEqual([...update()],[0,0])
    }
  }
});
