// Local QA only. No URLs with parameters, credentials, player IDs or images
// are returned to the runner. The JPEG stays inside the temporary browser.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
function watch(){
 if(location.hostname!=='127.0.0.1')throw Error('Local test only');
 const stats=window.cameraAudit={png:0,count:0,max:0,http:0};
 function note(d){
   if(!d)return;
   stats.count++;
   const n=d.byteLength??d.size??d.length??0;
   stats.max=Math.max(stats.max,n);
   if(typeof d==='string'&&/image\/(?:png|jpeg|webp)|data:image|\/9j\/4|iVBORw0|park-camera|\.jpg/i.test(d))stats.png++
 }
 for(const proto of [WebSocket.prototype,window.RTCDataChannel?.prototype,XMLHttpRequest.prototype]){
   if(!proto)continue;
   const original=proto.send;
   proto.send=function(d){note(d);return original.call(this,d)}
 }
 const fetch0=window.fetch;
 window.fetch=function(url,opts){if(opts?.body){stats.http++;note(opts.body)}return fetch0.call(this,url,opts)};
 const beacon=navigator.sendBeacon;
 navigator.sendBeacon=function(url,data){if(data){stats.http++;note(data)}return beacon.call(this,url,data)};
 return !document.querySelector('.ios-extra [data-quick="jobs"]')
}
function inspect(expected){
 window.albumRead=false;
 const req=indexedDB.open('park-camera');
 req.onsuccess=()=>{
   const db=req.result,tx=db.transaction('shots'),rows=tx.objectStore('shots').getAll();
   rows.onsuccess=()=>{
     const list=rows.result,img=document.querySelector('.ios-detail img');
     const row=list[0];
     window.albumRead={checked:expected,records:list.length,valid:!expected?!list.length:
       !!(row?.user&&row.image?.startsWith('data:image/jpeg')&&row.image===img?.src&&img.naturalWidth===row.w&&img.naturalHeight===row.h),
       bytes:row?.image?.length||0,network:{...window.cameraAudit}};
     db.close()
   }
 };
 return true
}
const call=(fn,...args)=>'('+fn.toString().replace(/\r?\n/g,' ')+')('+args.join(',')+')';
export default async function({srv,work,launch,auth,streetPhone,exit,click,until,wait,snap,at,key}){
 const has=s=>until(at(s)),open=[key('P'),has('#onContent'),wait(420),call(watch),until('!'+at('.ios-extra [data-quick="jobs"]'))];
 const check=n=>[call(inspect,n),until('window.albumRead'),"window.albumRead"];
 const photo=[has('[data-photo="0"]'),click('[data-photo="0"]'),until(at('.ios-detail img')+'?.naturalWidth>0'),...check(1)];
 const close=[click('#onHang'),until(at('#sheet')+'.hidden'),wait(410),...exit];
 const events=[];
 const monitor=req=>{
    const u=req.url.split('?')[0];if(!u.startsWith('/online/'))return;
    const bytes=+req.headers['content-length']||0,mime=String(req.headers['content-type']||'');
    events.push({bytes,image:mime.startsWith('image/')||mime.includes('multipart')||/photo|album|camera/i.test(u)})
 };
 const server=srv.http;
 server.prependListener('request',monitor);
 try{
   const log=await launch('photos',[
     ...auth(7),...open,snap('home'),click('[data-app="camera"]'),has('#iosShoot'),wait(510),click('#iosShoot'),wait(910),
     click('#iosRoll'),...photo,snap('in-camera'),...close,wait(610),'location.reload()||true',wait(740),
     has('#joinOnline'),click('#joinOnline'),has('#onEdit'),click('#onGo'),...streetPhone(),...open,
     click('[data-app="photos"]'),...photo,snap('recalled'),click('#iosDrop'),has('#iosDrop[data-confirm]'),click('#iosDrop'),
     has('.ios-empty'),...check(0),...close]);
   const rows=log.split(/\r?\n/).filter(s=>s.startsWith('{')&&s.includes('"checked"')).map(s=>JSON.parse(s));
   assert.deepEqual(rows.map(o=>o.records),[1,1,0]);
   assert.ok(rows[0].bytes>10000&&rows[1].bytes===rows[0].bytes);
   for(const r of rows){assert.ok(r.valid);assert.equal(r.network.png,0);assert.ok(r.network.max<rows[0].bytes)}
   assert.ok(!events.some(o=>o.image||o.bytes>=rows[0].bytes));
   writeFileSync(join(work,'camera-audit.json'),JSON.stringify({rows,events},null,2));
   console.log('LOCAL_ALBUM_PASS',rows[0].bytes,events.length)
 }finally{server.removeListener('request',monitor)}
}
