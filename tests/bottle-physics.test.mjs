import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const source=name=>readFileSync(new URL('../src/gameplay/bottle-'+name+'.js',import.meta.url),'utf8');
const F=runInNewContext(source('physics')+';FlipPhysics');
const kinds=Object.keys(F.types),fills=[0,1,2,3,4];
const near=(x,y,tol=1e-8)=>assert.ok(Math.abs(x-y)<tol,x+' vs '+y);
const flight=(name,q,p)=>F.advance(F.launch(name,q,p),4);

test('charge changes height and spin continuously, then saturates',()=>{
 near(F.strength(-1),0);near(F.strength(1.32),1);near(F.strength(3),1);
 for(let i=1;i<132;i++)assert.ok(F.strength(i/100)>F.strength((i-1)/100));
 for(const kind of kinds)for(const q of fills){
   const a=F.launch(kind,q,.2),b=F.launch(kind,q,.8);
   assert.ok(a.w<b.w&&a.vy<b.vy);
   assert.ok(F.advance(a,2).peak<F.advance(b,2).peak);
 }
});
test('water mass, centre and inertia vary with each sip',()=>{
 for(const kind of kinds){
   const t=F.types[kind],states=fills.map(q=>F.mass(kind,q));
   near(states[0].total,t.shell);near(states[4].total,t.shell+t.drink);
   assert.ok(states[1].com<states[2].com&&states[2].com<states[3].com&&states[3].com<states[4].com);
   assert.ok(states[0].com>states[1].com);
   for(let i=0;i<4;i++){
     near(states[i+1].total-states[i].total,t.drink/4);
     assert.notEqual(states[i].I,states[i+1].I);
   }
   for(const q of [1,2,3]){
     const b=F.launch(kind,q,.5),L=b.I*b.w,w=b.w;
     F.advance(b,.29);
     near(b.I*b.w,L);
     assert.ok(!b.hit&&b.w<w&&b.spread>.25&&b.com>b.base.com);
     near(F.mass(kind,q,b.spread).total,b.base.total)
   }
 }
});
test('cap balances are rare, tipping still falls and base success stays unchanged',()=>{
 let cap=0,multi=0,inverted=0;
 // Number of upright outcomes in the preceding 5 x 501 power sweep.
 const counts={},previous={water:256,lime:268,cola:285,can:341};
 for(const kind of kinds)for(const q of fills){
   let wins=0;
   for(let i=0;i<=500;i++){
     const b=flight(kind,q,i/500);
     assert.ok(b.hit&&b.settled&&b.rest>=.089&&b.t<4);
     assert.ok(b.hit.vy<0&&b.contacts>0);
     near(b.y+F.lowest(b).ry,0);
     if(b.inverted){
       inverted++;
       assert.ok(b.stood&&b.capTouch&&!F.types[kind].can&&Math.cos(b.hit.a)<-.974);
       near(b.y,b.height-b.com);
     }else if(b.stood){
       wins++;
       assert.ok(b.hit.a>Math.PI&&Math.cos(b.a)>.999);
       if(b.a>3*Math.PI)multi++;
     }
     near(Math.cos(b.a),b.inverted?-1:Number(b.stood));
     assert.ok(!b.roll&&!b.w&&!b.vx&&!b.vy);
     if(b.capTouch&&!b.inverted){cap++;assert.ok(!b.stood)}
   }
   assert.ok(wins>10&&wins<170,kind+' '+q+' wins '+wins);
   counts[kind]=(counts[kind]||0)+wins;
   assert.equal(flight(kind,q,.1).stood,false);
   assert.equal(flight(kind,q,1).stood,false,'holding forever should not guarantee a win');
   const sweet=q===0?.371:q===4?.458:.5;
   assert.equal(flight(kind,q,sweet).stood,true,kind+' '+q);
 }
 for(const kind of kinds)assert.ok(counts[kind]<previous[kind]*.95,kind+' should require more precision');
 assert.ok(counts.water<counts.cola&&counts.cola<counts.lime&&counts.lime<counts.can);
 assert.ok(cap>0&&multi>0&&inverted>5&&inverted<180)
});
test('a full orange can at 43% rolls off its rim before the result appears',()=>{
 const b=F.advance(F.launch('can',4,.430),1.20);
 assert.ok(b.hit&&b.roll&&!b.settled&&!b.stood);
 assert.ok(Math.abs(Math.cos(b.a))>.7&&Math.abs(Math.cos(b.a))<.95);
 let frames=0;
 while(!b.settled&&frames++<400){
   const previous=b.a;
   F.advance(b,F.dt);
   near(b.y+F.lowest(b).ry,0);
   assert.ok(Math.abs(b.a-previous)<.07,'no snap');
 }
 assert.ok(frames>18&&b.settled&&!b.stood);near(Math.cos(b.a),0);
 const upright=flight('can',4,.432);
 assert.ok(upright.stood);near(Math.cos(upright.a),1)
});
test('narrow water bottle, wider lime drink and higher arc fit the protected space',()=>{
 const {water,lime,cola,can}=F.types;
 assert.ok(water.r<cola.r&&cola.r<lime.r&&water.h>cola.h&&cola.h>lime.h&&lime.h>can.h);
 assert.ok(lime.neck>water.neck);
 for(const kind of kinds)for(const q of fills){
   const t=F.types[kind];
   near(t.hull[1][0],t.r*t.foot);
   assert.ok(flight(kind,q,.46).peak>1.20);
   assert.ok(flight(kind,q,1).peak>2.0);
   for(const power of [0,.43,.46,.5,.76,.94,1]){
     const b=F.launch(kind,q,power);
     while(!b.settled&&b.t<4){
       F.advance(b,1/60);
       for(const [u,v] of t.hull){
         const x=b.x+u*Math.cos(b.a)+(v-b.com)*Math.sin(b.a);
         const y=b.y-u*Math.sin(b.a)+(v-b.com)*Math.cos(b.a);
         assert.ok(x>=-.48&&x<=.84&&y<2.62)
       }
     }
   }
 }
});
test('floor contacts and outcomes match across refresh rates',()=>{
 for(const kind of kinds)for(const q of fills)for(const p of [.01,.37,.411,.414,.430,.432,.46,.50,.83,1]){
   const first=flight(kind,q,p);
   for(const fps of [24,30,60,90,120,144]){
     const b=F.launch(kind,q,p);
     for(let i=0;i<fps*4&&!b.settled;i++){
       F.advance(b,1/fps);
       assert.ok(b.y+F.lowest(b).ry>=-1e-8);
     }
     assert.equal(b.stood,first.stood);assert.equal(b.capTouch,first.capTouch);
     near(b.t,first.t);near(b.x,first.x);near(b.a,first.a)
   }
 }
});
test('scene unloads keep the fill level per bottle and never change existing items',()=>{
 const S=runInNewContext(source('sites')+';FlipSites',{FlipPhysics:F,houses:[],abs:Math.abs,round:Math.round});
 const owner={};const p={id:'one',kind:'water',x:0,y:0,z:0,owner},q={...p,id:'two',kind:'can'};
 S.sites([p,p,q,{id:'bad',x:NaN,y:0,z:0}]);
 const [a,b]=S.nearby();
 assert.equal([...S.nearby()].length,2);
 for(let n=4;n>0;n--){assert.equal(S.fill(a),n);S.sip(a)}
 S.sip(a);assert.equal(S.fill(a),0);assert.equal(S.fill(b),4);
 S.sites([]);S.sites([q,p]);assert.equal(S.fill([...S.nearby()][1]),0);
 assert.equal(S.fill({kind:'empty'}),0);
 assert.deepEqual(owner,{});
 owner.dead=true;assert.equal([...S.nearby()].length,0);
 owner.dead=false;S.reset();S.sites([p]);assert.equal(S.fill([...S.nearby()][0]),4)
});
