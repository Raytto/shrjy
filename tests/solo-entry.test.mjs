import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';

const source=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
const bridge=source('hosting/bridge.js'),inventory=source('src/inventory.js');
const storageCode=bridge.slice(bridge.indexOf(' soloBoost('),bridge.indexOf(' album:createParkAlbum('));
const entryCode=inventory.slice(inventory.indexOf('let soloBoostChoice;'),inventory.indexOf('function toggleRampage('));
function tab(localStorage){
 const s={window:{},localStorage,Online:{hosted:true,active:false,arena:false},gate:'',guard:{},starts:[],
    toggleRampage(automatic){s.starts.push(automatic);s.guard.rushMode=true}};
 vm.runInNewContext('window.parkOnline={'+storageCode+'};'+entryCode,s);
 return s
}

test('the hosted solo option defaults to enabled, reads an explicit off across visits and preserves other data',()=>{
 const keys=new Map([['other','untouched']]);
 const storage={getItem:k=>keys.get(k),setItem:(k,v)=>keys.set(k,v)};
 const a=tab(storage);
 a.enterSoloBoost();a.enterSoloBoost();
 assert.deepEqual(a.starts,[true]);assert.equal(keys.size,1,'default is read-only');
 a.setSoloBoost(false);
 const b=tab(storage);
 b.enterSoloBoost();assert.deepEqual(b.starts,[]);
 b.setSoloBoost(true);
 const c=tab(storage);c.enterSoloBoost();assert.deepEqual(c.starts,[true]);
 assert.equal(keys.size,2);assert.equal(keys.get('other'),'untouched')
});
test('storage-disabled users can still change the option during play',()=>{
 const a=tab({getItem(){throw Error('blocked')},setItem(){throw Error('blocked')}});
 assert.equal(a.soloBoostEnabled(),true);
 a.setSoloBoost(false);a.enterSoloBoost();assert.deepEqual(a.starts,[]);
 a.setSoloBoost(true);a.enterSoloBoost();assert.deepEqual(a.starts,[true])
});
test('terrain preparation, online streets, arena and standalone builds never enter the automatic solo loadout',()=>{
 for(const options of [{Online:{active:true,hosted:true}},{Online:{arena:true,hosted:true}},{Online:{hosted:false}},
   {gate:'auth'},{gate:'pause'},{guard:null},{guard:{awaitStart:true}},{guard:{rushMode:true}}]){
   let reads=0;
   const a=tab({getItem(){reads++}});
   Object.assign(a,options);a.enterSoloBoost();
   assert.equal(reads,0);assert.deepEqual(a.starts,[])
 }
});
test('free roam suspends the ordinary challenge timer until the player chooses to leave it',()=>{
 const code=source('src/challenge.js');
 const begin=code.indexOf('function countChallenge(');
 const tick=vm.runInNewContext('('+code.slice(begin,code.indexOf('function challengeLabel(',begin))+')');
 const g={touring:true,nextIn:30,phase:'ready'};
 tick(g,90);assert.equal(g.nextIn,30)
});
