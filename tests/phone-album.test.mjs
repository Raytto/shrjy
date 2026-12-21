// Drive the real camera and roll callbacks with local substitutes for the
// framebuffer, DOM and IndexedDB adapter. No photos or network access needed.
import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const source=readFileSync(new URL('../src/online/lens.js',import.meta.url),'utf8');
const flush=()=>new Promise(resolve=>setImmediate(resolve));
function device(album,en=false){
 let stamp=0,frame=0,page;
 const keys={},notes=[],downloads=[];
 const $=id=>keys[id]??={dataset:{}};
 const finder=$('iosFinder');
 Object.assign(finder,{isConnected:true,getContext:()=>({drawImage(){}}),
   getBoundingClientRect:()=>({width:120,height:160,top:100,bottom:260,left:90}),
   toDataURL:()=>`data:image/jpeg;base64,shot${++frame}`});
 const ctx={
   $,
   window:{parkLanguage:{en},parkOnline:album?{album}:null},
   hosted:!!album,me:album?{id:'account'}:null,soloUser:()=>({}),player:{},gate:'phone',
   phone(title,innerHTML){
     ctx.api.endLens();
     if(page)page.isConnected=false;
     for(const k of Object.keys(keys))if(k!=='iosFinder')delete keys[k];
     return page={title,innerHTML,isConnected:true,parentElement:{classList:{add(){}}},
       querySelectorAll:()=>[],querySelector:()=>({})}
   },
   esc:s=>s,face:()=>'',phoneTime:()=>'11:44',sfx(){},placeName:()=>'Riverside',
   phoneToast:text=>notes.push(text),canvas:{width:640,height:360,
     getBoundingClientRect:()=>({width:640,height:360,top:0,left:0,bottom:360})},
   min:Math.min,round:Math.round,clamp:(n,a,b)=>Math.max(a,Math.min(n,b)),
   Date:class extends Date{static now(){return ++stamp}},performance:{now:()=>stamp*100},
   document:{createElement(type){
     assert.equal(type,'a');
     return {click(){downloads.push([this.href,this.download])}}
   }}
 };
 ctx.api=runInNewContext(source+'\n;({cameraApp,photoFrame,photoRoll,endLens,shots:()=>localShots,reset(){endLens();localShots=[]}})',ctx);
 ctx.api.cameraApp();
 return {ctx,notes,downloads,$,...ctx.api,
   get html(){return page.innerHTML},
   async shoot(n=1){for(let i=0;i<n;i++){$('iosShoot').onclick();ctx.api.photoFrame();await flush()}},
   detail(index){page.onclick({target:{closest:()=>({dataset:{photo:String(index)}})}})}
 }
}

test('offline camera refuses an extra shot, keeps the oldest JPEG and resumes after explicit cleanup',async()=>{
 const d=device();
 await d.shoot(60);
 const original=[...d.shots()];
 await d.shoot();
 assert.deepEqual([...d.shots()],original);
 assert.match(d.notes.at(-1),/临时相册已满/);
 await d.photoRoll();assert.match(d.html,/60 \/ 60/);
 assert.equal(d.downloads.length,0);
 d.detail(59);d.$('iosGet').onclick();
 assert.deepEqual(d.downloads,[[original[59].image,'成都街景-1.jpg']]);
 await d.$('iosDrop').onclick();assert.equal(d.shots().length,60);
 await d.$('iosDrop').onclick();assert.equal(d.shots().length,59);
 d.$('iosMore').onclick();await d.shoot();
 assert.equal(d.shots().length,60);assert.equal(d.shots()[59],original[58])
});

test('full device storage has its own bounded temporary roll and can recover when a permanent slot opens',async()=>{
 const records=Array.from({length:60},(_,i)=>({file:'local-'+i,at:-i,place:'City',time:'08:10',image:'jpeg'+i}));
 const d=device({
   async add(user,row){
     assert.equal(user,'account');
     if(records.length>=60)throw Error('album full');
     records.unshift({...row,file:'replacement'})
   },
   async list(){return records.slice()},
   async drop(user,id){assert.equal(user,'account');records.splice(records.findIndex(r=>r.file===id),1)}
 },true);
 await d.shoot(60);const originals=[...d.shots()];await d.shoot();
 assert.equal(records.length,60);assert.deepEqual([...d.shots()],originals);
 assert.match(d.notes.at(-1),/Temporary album full/);
 await d.photoRoll();assert.match(d.html,/Temporary[^<]*60 \/ 60/);
 d.detail(60);await d.$('iosDrop').onclick();await d.$('iosDrop').onclick();
 assert.equal(records.length,59);d.$('iosMore').onclick();await d.shoot();
 assert.equal(records[0].file,'replacement');assert.equal(records.length,60);
 assert.deepEqual([...d.shots()],originals)
});

test('a failed read is not an empty album and still permits downloading a temporary shot',async()=>{
 let fail=true;
 const d=device({async add(){throw Error('storage unavailable')},async list(){if(fail)throw Error();return []}});
 await d.shoot();await d.photoRoll();
 assert.match(d.html,/暂时无法读取/);assert.doesNotMatch(d.html,/还没有照片/);
 fail=false;await d.$('iosRetry').onclick();
 assert.doesNotMatch(d.html,/暂时无法读取/);
 d.detail(0);d.$('iosGet').onclick();assert.equal(d.downloads[0][0],d.shots()[0].image)
});

test('the roll waits for an outstanding save, but a late failure cannot enter a new game',async()=>{
 let reject;
 const d=device({add(){return new Promise((_,bad)=>{reject=bad})},async list(){return []}});
 await d.shoot();
 const first=d.photoRoll();await flush();reject(Error('offline'));await first;await flush();
 assert.match(d.html,/data-photo="0"/);
 d.cameraApp();await d.shoot();d.reset();
 reject(Error('offline'));await flush();
 assert.equal(d.shots().length,0)
});

test('switching accounts retires old download and deletion controls, including a pending confirmation',async()=>{
 const records=[{file:'local',at:1,time:'08:14',image:'jpeg',place:'River'}];
 const d=device({async list(){return records},async drop(){records.pop()}});
 await d.photoRoll();d.detail(0);
 const drop=d.$('iosDrop').onclick,get=d.$('iosGet').onclick;
 await drop();d.ctx.me={id:'other'};
 get();await drop();
 assert.equal(d.downloads.length,0);assert.equal(records.length,1)
});
