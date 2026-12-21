// Pin the original app inventory to the real tile renderer, page slicer
// and router. tests/phone-all-apps.mjs additionally drives a WebView.
import {strict as assert} from 'node:assert';
import test from 'node:test';
import {runInNewContext} from 'node:vm';
import {readFileSync} from 'node:fs';
import {inventory,work} from './phone-expected.mjs';
const src=name=>readFileSync(new URL('../src/online/'+name+'.js',import.meta.url),'utf8');
const solo=src('solo');
const script=[src('phone-icons'),src('phone-apps'),src('phone-pages'),solo.slice(solo.indexOf('function soloCommands(')),
 'globalThis.api={phoneShelf,folderApps,appClick,tile,pageLayout}'].join('\n');

function phone(mode){
 const log=[],record=method=>(...args)=>log.push([method,...args]);
 const world={me:mode==='online'?{}:null,gate:'phone',drawer:'',backHome:null,guard:{phase:'ready'},innerHeight:720,
   playing:()=>false,unreadCount:()=>0,home(){},document:{querySelector:()=>null},close(){},
   soloWork(id){if(!work.includes(id))return false;record('soloWork')(id);return true}};
 for(const name of ['MotorNet','ActivityNet','FieldNet','CampusCS','Saturday','PhoneTower'])world[name]={open:record(name)};
 world.BoardNet={shop:record('BoardNet')};
 for(const name of ['showFolder','openPhoneSettings','openAtlas','friends','messages','chooseVenue','homeList',
   'wallet','localWallet','arrears','photoRoll','cameraApp','openBossMap','salesList','commute','cakeShop',
   'openActivityMap','startRace'])world[name]=record(name);
 runInNewContext(script,world);
 return {world,log,...world.api}
}

for(const mode of ['solo','online']){
 const expected=inventory(mode);
 test(mode+' keeps every app, in order, with no duplicate tiles or hidden pages',()=>{
   const view=phone(mode),shelf=view.phoneShelf();
   for(const [section,apps] of Object.entries(expected)){
     assert.deepEqual([...shelf[section]],apps,section);
     assert.equal(new Set(apps).size,apps.length);
     if(['work','mall'].includes(section))assert.deepEqual([...view.folderApps(section)],apps);
     for(const id of apps){
       const html=view.tile(id,section==='dock');
       assert.match(html,new RegExp('data-app="'+id+'"'));
       assert.match(html,/<svg[^>]+>/);assert.doesNotMatch(html,/undefined|null|aria-label=""/)
     }
   }
   const ids=Object.values(expected).flat();
   // World Boss has always had a second shortcut on the online desktop.
   assert.deepEqual(ids.filter((v,i)=>ids.indexOf(v)!==i),mode==='online'?['boss']:[]);
   for(const [h,capacity] of [[320,12],[664,12],[665,16],[810,16]]){
     view.world.innerHeight=h;
     const pages=view.pageLayout(shelf.grid).split('<div class="ds-grid">').slice(1)
       .map(p=>[...p.matchAll(/data-app="([^"]+)"/g)].map(m=>m[1]));
     assert.equal(pages.length,Math.ceil(expected.grid.length/capacity));
     assert.deepEqual(pages.flat(),expected.grid);
     for(const p of pages)assert(p.length&&p.length<=capacity)
   }
   assert.match(view.tile('settings'),/aria-label="设置"/);
   assert.match(view.tile('homes'),/aria-label="我的房产"/);
   assert.match(view.tile('food'),/aria-label="饿了爸"/);
   assert.match(view.tile('tower'),/aria-label="叠到天外"/)
 });
 test(mode+' routes every visible app exactly once to the intended feature',()=>{
   const v=phone(mode);
   const target={work:'showFolder',mall:'showFolder',settings:'openPhoneSettings',garage:'MotorNet',
     homes:'homeList',food:'openAtlas',city:'openAtlas',taxi:'MotorNet',service:'MotorNet',
     race:'ActivityNet',friends:'friends',boss:'openBossMap',events:'messages',tower:'PhoneTower',
     mahjong:'ActivityNet',playRace:'ActivityNet',campusCS:'CampusCS',weekend:'Saturday',dialer:'arrears',
     messages:'messages',photos:'photoRoll',camera:'cameraApp',sell:'salesList',dev:'commute',cake:'cakeShop',
     driver:'MotorNet',takeout:'FieldNet',jobs:'FieldNet',kit:'FieldNet',shop:'MotorNet',buyHome:'homeList',
     boards:'BoardNet',wallet:'wallet'};
   for(const id of ['pool','playFish','cards','basket','ping','beach','tennis','parkRides','rowing'])target[id]='chooseVenue';
   if(mode==='solo'){
     for(const id of work)target[id]='soloWork';
     Object.assign(target,{race:'startRace',playRace:'startRace',mahjong:'openActivityMap',wallet:'localWallet'})
   }
   for(const id of [...Object.values(expected).flat(),'wallet']){
     v.log.length=0;v.appClick(id);
     assert.equal(v.log.length,1,id);
     const [method,...args]=v.log[0];
     assert.equal(method,target[id],id);
     if(['chooseVenue','soloWork','MotorNet','FieldNet','showFolder'].includes(method))assert.deepEqual(args,[id]);
     if(id==='food')assert.deepEqual(args,[null,false,false,false,'food']);
     if(id==='city')assert.deepEqual(args,[]);
     if(method==='homeList')assert.deepEqual(args,[id==='buyHome']);
     if(method==='messages')assert.deepEqual(args,id==='events'?[true]:[])
   }
   v.log.length=0;v.appClick('missing');
   if(mode==='solo')for(const id of ['boards','taxi','service','friends','campusCS'])v.appClick(id);
   assert.deepEqual(v.log,[])
 })
}
