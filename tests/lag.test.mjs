import test from 'node:test';
import assert from 'node:assert/strict';
import {remember,contact,onTime,spend} from '../hosting/online/lag.mjs';
test('recent sidestep can be hit only inside the interpolation window and current floor',()=>{
 const p={x:0,y:1,z:5,shift:7};
 const m={x:0,y:2,z:5};
 for(let i=0;i<8;i++){p.x=i*.46;remember(p,10000+i*50)}
 assert.ok(contact(p,m,10351));
 // The last point inside the 1.03 m target radius is at 10100.
 assert.ok(contact(p,m,10490));
 assert.ok(!contact(p,m,10491));
 assert.ok(!contact(p,{...m,y:6.2},10351));
 p.shift++;assert.ok(!contact(p,m,10351));
 p.shift--;p.ride={id:12};assert.ok(!contact(p,m,10351));
 p.ride=null;p.y+=8;assert.ok(!contact(p,m,10351));
 for(let i=8;i<600;i++)remember(p,10000+i*50);
 assert.ok(p.trail.length<=9)
});
test('server cadence accepts two legitimate bunched inputs but no indefinite stream with invented timestamps',()=>{
 const p={};
 spend(p,{cast:100},1000,230);
 assert.equal(onTime(p,{cast:123},1090,65),false);
 assert.equal(onTime(p,{cast:330},1090,65),true);
 spend(p,{cast:330},1090,230);
 assert.equal(onTime(p,{cast:560},1090,65),false);
 for(let i=0;i<200;i++)assert.equal(onTime(p,{cast:560+i*20},1090,65),false);
 assert.equal(onTime(p,{cast:560},1460,65),true)
});
