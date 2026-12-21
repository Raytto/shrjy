import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {characterFields} from '../hosting/online/character.mjs';

// Exercise the real instance transforms and mesh vertices without a GL context.
const read=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8');
const {B,W,T,view}=Function([
  read('vendor/three.min.js'),'const min=Math.min;',
  read('src/people/catalog.js').replace('/*@character-fields*/{}',JSON.stringify(characterFields)),
  read('src/people/model.js'),read('src/people/view.js'),
  'return {B:BModel,W:WardrobeB,T,view:CharacterView}'
].join('\n'))();
const shapes=B.geometry(),origin=B.origin(0,0,0);
function parts(draw){
  const list=[];
  draw(B.render((i,m,c)=>{
    assert(shapes[i]&&m.elements.every(Number.isFinite)&&m.determinant()>0);
    assert(Number.isInteger(c)&&c>=0&&c<=0xffffff);
    list.push({i,m:m.clone(),c})
  }));
  return list
}
const style=(hat,fields={},extra={})=>B.style(W.identity({hat,cap:4,...fields}),{glove:true,...extra});
const head=(s,opts={},t=.35)=>parts(a=>a.head(s,origin,t,opts));
function box(list){
  const lo=new T.Vector3(Infinity,Infinity,Infinity),hi=lo.clone().multiplyScalar(-1),v=new T.Vector3();
  for(const {i,m} of list){
    const p=shapes[i].getAttribute('position');
    for(let j=0;j<p.count;j++){v.fromBufferAttribute(p,j).applyMatrix4(m);lo.min(v);hi.max(v)}
  }
  return {lo,hi}
}
function removeMatching(list,reference){
  return list.filter(p=>!reference.some(q=>q.i===p.i&&p.c===q.c&&p.m.equals(q.m)))
}

test('B1 hats change only the visible costume, retaining the original face and hairstyle',()=>{
  assert.equal(shapes.length,4);
  for(const hat of [4,5,6]){
    const standard=style(hat);
    for(let hair=0;hair<9;hair++){
      const raw=W.identity({hat,hair,sex:hair%2,glasses:hair%4,dye:hair%4,skin:hair%5,face:hair%6,cap:4});
      const row=W.encode(raw);
      assert.deepEqual(W.decode(row),raw);
      const s=Object.freeze({...B.style(W.decode(row),{glove:true}),elder:true});
      for(const lod of [0,1,2])assert.deepEqual(head(s,{lod}),head(standard,{lod}));
      const short={...s,hat:0,hairId:2};
      for(const opts of [{helmet:true},{covered:true,cap:0},{cap:1}])
        assert.deepEqual(head(s,opts),head(short,opts));
      for(const gear of [{helmet:1},{band:1}]){
        const covered={...s,...gear};
        assert.deepEqual(head(covered),head({...short,...gear}));
        assert.deepEqual(parts(a=>a.torso(covered,origin)),parts(a=>a.torso({...short,...gear},origin)))
      }
      assert.deepEqual(W.encode(W.decode(row)),row)
    }
  }
});

test('ears, snouts, eye reflections, blinking and speech use distinct animated geometry',()=>{
  for(const [hat,lower,upper,noseLo,noseHi] of [[4,.37,.42,.30,.32],[5,.50,.55,.27,.30],[6,.21,.25,.32,.34]]){
    const s=style(hat),idle=head(s);
    const {lo,hi}=box(idle);
    assert(lo.x<-.225&&hi.x>.225&&lo.x>-.36&&hi.x<.36);
    assert(lo.y>-.225&&lo.y<-.18&&hi.y>lower&&hi.y<upper);
    assert(lo.z>-.26&&hi.z>noseLo&&hi.z<noseHi);
    const glints=list=>list.filter(p=>p.c===0xfaffff).map(p=>p.m.elements[12]);
    const x=glints(idle);
    assert(x.length===2&&x[0]<0&&x[1]>0);
    assert.deepEqual(glints(head(s,{blink:true})),[]);
    assert.equal(glints(head(s,{expression:'wave'},.47)).length,1);
    assert.notDeepEqual(head(s,{expression:'talk'},.3),head(s,{expression:'talk'},.5));
    assert.notDeepEqual(idle,head(s,{},1.1));
    assert.notDeepEqual(idle,head({...s,cap:0x17a392}))
  }
});

test('wearable clothing and original hand anchors remain under the paws, scarf and tail',()=>{
  for(const hat of [4,5,6])for(let top=0;top<7;top++){
    const s=style(hat,{top,sex:top%2,coat:top,legs:top%5,pants:top,shoes:top}),plain={...s,hat:0};
    const clothing=v=>parts(a=>{
      a.torso(v,origin);
      for(const q of [-1,1]){
        a.upper(v,origin);a.lower(v,origin);
        a.thigh(v,origin,q);a.shin(v,origin,q);a.shoe(v,origin,q)
      }
    });
    const outfit=clothing(s),base=clothing(plain);
    assert.deepEqual(removeMatching(base,outfit),[]);
    assert(outfit.length>base.length);
    for(const q of [-1,1]){
      const paw=parts(a=>a.palm(s,origin,q)),human=parts(a=>a.palm(plain,origin,q));
      assert.deepEqual(paw.slice(0,2).map(p=>p.m),human.map(p=>p.m));
      assert.equal(paw.length,6);
      const {lo,hi}=box(paw);
      assert(lo.x>-.104&&hi.x<.104&&lo.z>-.095&&hi.z<.101)
    }
  }
});

test('tail follows the belt below a large pack and retracts on seats and at distance',()=>{
  for(const [hat,minLength,maxLength] of [[4,.50,.58],[5,.30,.35],[6,.35,.42]]){
    const s=Object.freeze({...style(hat,{},{bag:1}),large:true});
    const bag=box(parts(a=>a.backpack(s,origin)));
    const draw=(lod,tucked,t)=>parts(a=>a.torso(s,origin,origin,lod,tucked,t));
    for(const lod of [0,1]){
      const seat=draw(lod,true,0);
      assert(box(seat).lo.z>-.20);
      for(const t of [.23,1.3,2.15]){
        const tail=removeMatching(draw(lod,false,t),seat),{lo,hi}=box(tail);
        assert(tail.length>=1&&tail.length<=3);
        assert(-lo.z>=minLength&&-lo.z<=maxLength);
        assert(hi.y<bag.lo.y-.02&&hi.z>=-.162&&hi.z<-.07)
      }
    }
    assert.deepEqual(draw(2,false,1),draw(2,true,0))
  }
});

test('car clearance, steering contacts and instance budgets hold across all three LODs',()=>{
  for(const hat of [4,5,6]){
    const s=style(hat),driver={driver:true,legs:true,wheel:.56,shock:.4,lean:.6};
    for(const lod of [0,1,2]){
      const mask=head(s,{lod,tucked:true}),{lo,hi}=box(mask);
      assert(hi.y<.31&&lo.z>-.26);
      assert(mask.length<=[40,20,7][lod]);
      const seated=v=>parts(a=>a.seated(v,origin,.88,{lod,...driver}));
      const car=seated(s),plain=seated({...s,hat:0});
      assert(car.length<=[102,60,14][lod]);
      const b=box(car);
      assert(b.hi.y<1.04&&b.lo.z>-.26);
      if(lod<2){
        const contact=list=>list.filter(p=>p.m.elements[14]>.41&&p.m.elements[13]>-.2)
          .filter(p=>Math.abs(p.m.elements[12])<.3);
        const palms=contact(plain).filter(p=>p.c===0x14273c);
        assert.equal(palms.length,2);
        for(const p of palms)assert(contact(car).some(q=>p.m.equals(q.m)))
      }
    }
    for(const action of ['idle','walk','wave'])for(const t of [.3,.59,1.25]){
      const list=parts(a=>view.mannequin(a,{...s,bag:1,large:true,top:6},0,t,action));
      assert(list.length<=140);
      for(const i of shapes.keys())assert(list.filter(p=>p.i===i).length<=106);
      const {lo,hi}=box(list);
      assert(hi.y<2.17&&lo.y>-.1&&lo.z>-.61&&hi.z<.6)
    }
  }
});

test('all costume, top and leg combinations fit the B1 triangle budget even with a large pack',()=>{
  const cost=shapes.map(g=>(g.index||g.getAttribute('position')).count/3);
  for(const hat of [4,5,6])for(const top of characterFields.top.values.keys())
    for(const legs of characterFields.legs.values.keys())for(const action of ['idle','wave']){
      const s={...style(hat,{top,legs,hair:8,glasses:1},{bag:1}),large:true};
      const mesh=parts(a=>view.mannequin(a,s,.21,1.225,action));
      const count=mesh.reduce((sum,p)=>sum+cost[p.i],0);
      assert(count>=1400&&count<4850,[hat,top,legs,action,count].join(' / '))
    }
});
