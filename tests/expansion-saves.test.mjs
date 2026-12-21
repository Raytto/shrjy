import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {mkdtempSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {openAccounts} from '../hosting/online/accounts.mjs';
import {oldCatchment} from '../hosting/online/legacy-catchment.mjs';

// Measured in the original 2.5.0 WebView2 build using Longquan.land.
// Non-integer samples also exercise both triangles across each 4 m cell.
test('saved coast vs reservoir agrees with the 2.5.0 playable terrain',()=>{
 let digest=0,count=0;
 for(let x=196.04;x<1080;x+=2.971)for(let z=1880.09;z<2860;z+=3.736){
   const land=oldCatchment(x,z);if(land)count++;
   digest=(Math.imul(31,digest)+Number(land))|0
 }
 assert.deepEqual({count,digest},{count:43179,digest:-11997783})
})

test('2.5.0 positions and dropped objects move once, lowering obsolete raised ground and preserving current southern saves and wallets',t=>{
 const root=mkdtempSync(join(process.env.CWW_JOB_RUNTIME||tmpdir(),'map-save-'));
 t.after(()=>rmSync(root,{recursive:true,force:true,maxRetries:3}));
 openAccounts(root,{}).close();
 const raw=new DatabaseSync(join(root,'players.sqlite'));
 const old=raw.prepare('INSERT INTO users VALUES(?,?,?,?,?,?,?,?,?)');
 const rows=[
   [[-1771,.72,2947],[-1771,.72,19947]],[[188,2.1,2162],[188,2.1,19162]],[[543,.29,2492],[543,.29,19492]],
   [[22,.22,1875],[22,.22,18875]],[[12,-.28,2478],[12,-1.565,19478]],
   [[441,55.44,2015],[441,.046,2015]],[[444,51,2336],[444,51,19336]],[[415,.11,1920]],[[540,184,2350],[540,184,19350]],[[441,51,2064],[441,.046,2064]],[[600,60.3,2163],[600,.046,2163]],
   [[-601,.046,1750]],[[19100,1.52,-1946]],[[21890,89,-1519],[4626,.046,607.2]],
   [[21600,.046,-1198.2],[4336,.046,928]],[[5010,.046,0],[4330,.046,928]],
   [[22519,.14,2465],[4330,.046,928]],
   [[128,.046,1812]],[[225,.046,1825],[225,.046,18825]],
   [[-311,.046,1808],[-311,.046,18808]],[[4487,.046,-1038]],
   [[450,-1.87,1893],[450,-3.155,18893]],[[661,.046,2621],[661,.046,19621]],
   [[450,.046,1887],[450,.046,18887]],[[710,76,2220],[710,.046,2220]]
 ];
 const item={id:'loot-a',x:23,y:.22,z:1876,qty:7,kind:'cash'};
 const drop={id:'test',x:22,y:.22,z:1875,items:[item],until:5000};
 const data={activity:{pending:{kind:'race',paid:100,v:1,home:[-311,.05,1847,-.91]}},field:{lastFall:{id:drop.id,x:22,y:.22,z:1875}},garage:[{id:4}]};
 for(const [i,[[x,y,z]]] of rows.entries())old.run('p'+i,'i'+i,'n'+i,'原名',1,390,JSON.stringify({x,y,z,a:.53}),JSON.stringify(data),40);
 old.run('orphan','io','no','中断',2,173,null,JSON.stringify(data),41);
 raw.prepare('INSERT INTO checkpoints VALUES(?,?,?)').run('street_drops',JSON.stringify([drop]),5);
 raw.close();
 const migrated=openAccounts(root,{}),players=[];
 const interrupted=migrated.load('orphan');
 assert.equal(interrupted.pos,null);
 assert.deepEqual(interrupted.data.activity.pending.home,[-311,.05,18847,-.91]);
 assert.equal(interrupted.data.field.lastFall.z,18875);
 for(const [i,[before,after=before]] of rows.entries()){
   const p=migrated.load('p'+i);
   assert.equal(p.cash,390);
   assert.equal(p.name,'原名');
   assert.deepEqual(p.data.garage,data.garage);
   assert.equal(p.data.field.lastFall.z,18875);
   assert.deepEqual(p.data.activity.pending,{...data.activity.pending,home:[-311,.05,18847,-.91]});
   for(const [j,n] of ['x','y','z'].entries())assert.ok(Math.abs(p.pos[n]-after[j])<.00001,JSON.stringify(p.pos));
   assert.equal(p.pos.a,.53);
   players.push({...p,...p.pos,ledger:[]})
 }
 const drops=migrated.loadWorld('street_drops');
 assert.deepEqual(drops,[{...drop,z:18875,items:[{...item,z:18876}]}]);
 migrated.flush(players,drops);
 migrated.close();
 const next=openAccounts(root,{});
 for(const p of players){
   const loaded=next.load(p.id);
   assert.deepEqual(loaded.pos,p.pos);
   assert.deepEqual(loaded.data,p.data)
 }
 assert.deepEqual(next.loadWorld('street_drops'),drops);
 const current={...players[0],x:-160,y:.1,z:2100};
 next.flush([current],[drop]);
 next.close();
 const saved=openAccounts(root,{});
 assert.equal(saved.load(current.id).pos.z,2100);
 assert.deepEqual(saved.loadWorld('street_drops'),[drop]);
 saved.close()
});

test('3.1 spatial migration respects the old deck, preserves unaffected saves and changes each SQLite row only once',t=>{
 const root=mkdtempSync(join(process.env.CWW_JOB_RUNTIME||tmpdir(),'save310-'));
 t.after(()=>rmSync(root,{recursive:true,force:true,maxRetries:3}));
 openAccounts(root,{}).close();
 const db=new DatabaseSync(join(root,'players.sqlite'));
 const insert=db.prepare('INSERT INTO users VALUES(?,?,?,?,?,?,?,?,?)');
 const rows=[
   [[-708,15.979,1943],[34433,8.046,5363]], // Grandstand
   [[-204,.706,342],[8133,.326,-11660]],   // Kart apron
   [[-708,.05,1943]], [[-204,0,342]], [[-74,2,2112]],
   [[4421,2.5,-1100]], [[5066,82.16,2022],[5066,.046,2022]],
   [[5066,436,2022]],[[710,-2,2220],[710,.046,2220]],[[660,.4,21001]]
 ];
 const items=[{id:'spare',kind:'cash',qty:30,x:-707.75,y:16.2,z:1942.8}];
 const data={field:{lastFall:{x:-708,y:15.979,z:1943,id:'road'}},
    activity:{pending:{kind:'race',paid:120,home:[-204,.706,342,.4]}},garage:[{id:'z',model:'rt'}]};
 for(const [i,[[x,y,z]]] of rows.entries())insert.run('e'+i,'phone'+i,'code'+i,'老车手',1,550,
    JSON.stringify({mapEpoch:1,x,y,z,a:.2}),JSON.stringify(data),97);
 db.prepare('INSERT INTO checkpoints VALUES(?,?,?)').run('street_drops',JSON.stringify([
   {mapEpoch:1,id:'road',x:-708,y:15.979,z:1943,items,until:3300}]),74);db.close();
 const save=openAccounts(root,{}),group=[];
 for(const [i,[pos,dest=pos]] of rows.entries()){
   const p=save.load('e'+i),home=p.data.activity.pending.home;
   assert.deepEqual([p.pos.x,p.pos.y,p.pos.z],dest);
   assert.equal(p.cash,550);assert.deepEqual(p.data.garage,data.garage);
   assert.deepEqual(p.data.field.lastFall,{x:34433,y:8.046,z:5363,id:'road'});
   assert.deepEqual(home.slice(0,3),[8133,.326,-11660]);assert.ok(Math.abs(home[3]-.4-Math.PI/2)<1e-6);
   group.push({...p,...p.pos,ledger:[]})
 }
 const d=save.loadWorld('street_drops'),[drop]=d;
 assert.equal(drop.items[0].qty,30);assert.equal(drop.items[0].x,drop.x+.25);
 assert.ok(Math.abs(drop.items[0].y-drop.y-.221)<1e-6);
 save.flush(group,d);save.close();
 const saved=openAccounts(root,{});
 for(const a of group){const p=saved.load(a.id);assert.deepEqual(p.data,a.data);assert.deepEqual(p.pos,a.pos);assert.equal(p.cash,550)}
 assert.deepEqual(saved.loadWorld('street_drops'),d);saved.close()
});
