import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
import test from 'node:test';

const read=file=>readFileSync(new URL('../src/'+file+'.js',import.meta.url),'utf8');
const source=read('gameplay/leisure/closeup');
const pan=read('input/mouse-camera').split('function useMouseLayout')[0];
function make(yaw){
  const stool={mode:'bench',p:{},yaw};
  const ctx={modeCam:0,player:{a:yaw,p:-.044,stool},current:()=>stool,
    director:null,paused:false,aiming:false,vehicle:null,sensitivity:1,
    PI:Math.PI,clamp:(x,l,h)=>Math.max(l,Math.min(h,x))};
  runInNewContext(source+'\nconst Leisure={seatLook};\n'+pan+';this.first=seatFirst',ctx);
  return ctx;
}
test('Seat look clamps raw deltas in both directions for mouse, touch and pad',()=>{
  for(const yaw of [-7,-3.12,.39,3.13,7.8]){
    const c=make(yaw);
    assert.ok(c.first());
    for(const [touch,gain] of [[true,1],[false,1],[false,1.9]]){
      for(const dir of [1,-1]){
        c.pan(4000*dir,3900*dir,touch,gain);
        assert.ok(Math.abs(c.player.a-yaw-dir*78*Math.PI/180)<1e-6);
        assert.equal(c.player.p,dir>0?-1.08:.86);
        c.pan(-dir*10,0,touch,gain);
        assert.ok(Math.abs(c.player.a-yaw)<78*Math.PI/180);
      }
    }
    const head=c.player.a;
    c.modeCam=1;c.pan(7120,0);assert.ok(!c.first());
    const orbit=c.player.a;
    assert.ok(orbit>yaw+Math.PI*2);
    c.modeCam=0;c.seatLook(c.current());assert.equal(c.player.a,head);
    c.modeCam=1;c.seatLook(c.current());assert.equal(c.player.a,orbit);
  }
});
test('Standing, exercise, home and work keep their current cameras',()=>{
  for(const value of [null,{mode:'curl'},{mode:'bench',p:{home:1}},{mode:'bench',p:{lunchSeat:true}},{mode:'bench',p:{},office:true}]){
    const c=make(0);
    Object.assign(c.current(),value||{mode:'none'});
    if(!value)c.player.stool=null;
    c.pan(2000,0);assert.ok(!c.first());assert.equal(c.player.a,5.6);
  }
});
