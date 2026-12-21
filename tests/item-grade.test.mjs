import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {gearCatalog} from '../hosting/online/gear-catalog.mjs';
import {catalog} from '../hosting/online/motor-market.mjs';

const source=file=>readFileSync(new URL('../src/'+file+'.js',import.meta.url),'utf8');
const env={OutfitData:{catalog:gearCatalog},parkLanguage:{en:false}};
const {G,A}=runInNewContext(source('ui/item-grade')+'\n'+source('ui/item-art')+
  '\n;({G:ItemGrade,A:ItemArt})',env);
const arsenal=runInNewContext(source('loot').split('const bountyGrade=')[0]+';arsenal');
const tier={pulse:1,rapid:2,fan:2,bolt:2,storm:3,rail:3,arc:3,glaze:3,shell:4,rift:4,orbit:4};
function svg(id){
 const markup=A.svg(id);
 assert.match(markup,/^<svg .*data-art="[\w-]+" .*viewBox="0 0 112 66"/,id);
 assert.match(markup,/currentColor/,id);
 assert.match(markup,/<(path|circle|ellipse|rect)\b/,id);
 assert.doesNotMatch(markup,/undefined|NaN|<image|<script|\bhref=/,id);
 return markup.replace(/data-art=".*?"/,'')
}

test('five grades retain a muted HUD and a brighter matching ground palette in both languages',()=>{
 const ids=[0,1,2,3,4];
 assert.deepEqual(ids.map(G.hud),['#d4dbe4','#96d5b2','#94bee8','#c5a7e5','#e7b48b']);
 assert.deepEqual(ids.map(G.glow),[0xd7e2ed,0x53e69d,0x56baff,0xbe83ff,0xffa45f]);
 assert.deepEqual(ids.map(G.name),['普通','精制','稀有','史诗','传说']);
 env.parkLanguage.en=true;
 try{assert.deepEqual(ids.map(G.name),['Common','Fine','Rare','Epic','Legendary'])}
 finally{env.parkLanguage.en=false}
 assert.equal(G.of('toString'),0);
 assert.equal(A.svg('unknown'),'');
});
test('each street weapon and its reserve keep one grade from ground to backpack',()=>{
 assert.deepEqual(Object.keys(arsenal).sort(),Object.keys(tier).sort());
 const marks=new Set();
 for(const [id,n] of Object.entries(tier)){
    marks.add(svg(id));
    assert.equal(G.of(id),n,id);
    assert.equal(G.cargo({k:'gear',val:id}),n,id);
    assert.equal(G.pack('path-'+id,id),n,id);
    assert.equal(G.pack('reserve-'+id,'reserve'),n,id);
    assert.equal(G.dropGrade({kind:'gun',key:id}),n,id);
    assert.equal(G.dropGrade({kind:'ammo',key:id}),n,id);
    assert.equal(G.dropArt({kind:'gun',key:id}),G.streetWeapon(id),id);
    svg(G.dropArt({kind:'ammo',key:id}))
 }
 marks.add(svg('nova'));
 assert.equal(marks.size,Object.keys(tier).length+1);
 assert.equal(G.of('nova'),4);
});
test('shared controls and all wearable items preserve their individual grades',()=>{
 for(const [id,n] of Object.entries({fist:0,orb:1,block:0,swirl:4,crown:3,d4:2,mahjong:2,pact:4,food:0,firstAid:1,med:1})){
   assert.equal(G.pack('slot-4',id),n,id);svg(id)
 }
 assert.notEqual(svg('fist'),svg('orb'));
 assert.equal(G.cargo({k:'crown'}),4); // Reward chest, distinct from tower blueprint
 assert.equal(G.dropGrade({kind:'plate',key:'vest'}),2);
 assert.equal(G.dropGrade({kind:'cash',key:'cash'}),4);
 for(const [id,{slot}] of Object.entries(gearCatalog)){
   const n=G.outfit(id),art='wear'+slot;
   svg(art);
   assert.equal(G.pack('wear-'+id,art),n,id);
   assert.equal(G.cargo({k:'outfit',val:id}),n,id);
   assert.equal(G.dropGrade({kind:'gear',key:id}),n,id);
   assert.equal(G.dropArt({kind:'gear',key:id}),slot==='aid'?'med':slot==='bag'?'bag':'street/'+id,id)
 }
});
test('street weapon aliases never change battle royale weapon IDs or server armor tiers',()=>{
 assert.equal(G.streetWeapon('rapid'),'street/smg');
 assert.equal(G.streetWeapon('storm'),'street/ak');
 assert.equal(G.streetWeapon('bolt'),'street/bow');
 assert.equal(G.arenaArt('rapid'),'storm');
 assert.equal(G.arena('rapid',1),3);
 assert.equal(G.arenaArt('bolt'),'sniper');
 assert.notEqual(svg(G.arenaArt('bolt')),svg('bolt'));
 for(const n of [0,1,2,3,4])for(const item of ['vest','bag','helmet'])assert.equal(G.arena(item,n),n);
});
test('exploration vehicle keys and showroom style IDs use different namespaces',()=>{
 const rideGlyph=runInNewContext(source('design').match(/const rideGlyph=.*$/m)[0]+';rideGlyph');
 const styles=[2,0,3,2,0,1,3,1,1,2,1,3,1,1,2,0,1,2,3,4,2,2,3,1,3,4,3,2,2,3,3,1,0,0,4,1,0,0,0];
 assert.equal(G.vehicle(36),0);assert.equal(G.vehicle(37),0);assert.equal(G.vehicle(38),0);
 for(const {style} of catalog)assert.equal(G.vehicle(style),styles[style],String(style));
 for(let i=4;i<=17;i++){
   const n=i<15?styles[i]:[2,3,4][i-15],art=rideGlyph(i);
   svg(art);
   assert.equal(G.ride(i),n);
   assert.equal(G.pack('car-'+i,art),n);
   assert.equal(G.cargo({k:'planV',val:i}),n);
   if(i>=15)assert.equal(G.cargo({k:'support',val:i-14}),n)
 }
 assert.equal(G.vehicle(15),0);
 assert.equal(G.ride(15),2)
});
test('nearby drop geometry has finite, positive shape dimensions and unique profiles',()=>{
 const art=source('arena/loot-art'),arms=source('arena/loot-firearm');
 const code=[
   'const colour=ItemGrade.glow;',
   art.slice(art.indexOf('const ivory='),art.indexOf('function reward(')),
   arms.slice(arms.indexOf('const firearms='),arms.indexOf('const muzzlePoint=')),
   arms.slice(arms.indexOf('function firearm('),arms.indexOf('function atGun(')),
   source('arena/loot-street'),';shape'
 ].join('\n');
 const render=runInNewContext(code,{...env,ItemGrade:G,OutfitTone:{},PI:Math.PI,TAU:2*Math.PI,
    HPI:Math.PI/2,cos:Math.cos,sin:Math.sin,frag:{},min:Math.min,max:Math.max});
 function profile(key){
   const boxes=[];
   render(key,2,(...v)=>{
     assert.ok(v.slice(0,7).every(Number.isFinite),key+' invalid coordinate');
     assert.ok(v.slice(3,6).every(d=>d>0),key+' invalid size');
     boxes.push(v.slice(0,6))
   });
   assert.ok(boxes.length>=3,key+' empty geometry');
   return JSON.stringify(boxes)
 }
 const shapeList=Object.keys(arsenal).map(k=>profile(G.streetWeapon(k)));
 assert.equal(new Set(shapeList).size,shapeList.length);
 assert.equal(profile('street/ak'),profile('rapid'));
 assert.notEqual(profile('street/bow'),profile('bolt'));
 for(const k of Object.keys(gearCatalog))profile(G.streetWear(k));
 for(const k of ['orb','vest','helmet','cell','light','heavy','shells','rocket'])profile(k)
});

test('an automatic reserve is not dimmed as spent when it has rounds left',()=>{
 const spent=runInNewContext(source('pack').match(/const spent=.*$/m)[0]+';spent');
 const detail=n=>['cell','spare',n,'#c5a7e5','','',false];
 assert.equal(spent('reserve-glaze',detail(6)),false);
 assert.equal(spent('reserve-glaze',detail(0)),true);
 assert.equal(spent('slot-2',detail(0)),true);
 assert.equal(spent(null,null),false)
});
