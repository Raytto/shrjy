// A world cache on this device only. No identities, credentials, private
// property or currency. A cache miss can never prevent joining a room.
function createParkArchive(){
 let opening,retryAfter=0;
 function open(){
   if(opening)return opening;
   if(Date.now()<retryAfter)return Promise.resolve(null);
   const attempt=new Promise(resolve=>{
     let settled=false;
     function done(db){if(settled){db?.close();return}settled=true;clearTimeout(timer);resolve(db)}
     const timer=setTimeout(()=>done(null),2200);
     try{
       const req=indexedDB.open('shrjy-street',1);
       req.onupgradeneeded=()=>req.result.createObjectStore('views');
       req.onblocked=req.onerror=()=>done(null);
       req.onsuccess=()=>{
         const db=req.result;
         db.onclose=()=>{if(opening===attempt)opening=null};
         db.onversionchange=()=>{db.close();db.onclose()};
         done(db)
       }
     }catch{done(null)}
   });
   // A transient lock or a slow disk must not disable persistence for
   // the rest of a visit. Do not spin when storage is denied by policy.
   opening=attempt;
   attempt.then(db=>{
     if(!db&&opening===attempt){opening=null;retryAfter=Date.now()+1250}
   });
   return attempt
 }
 async function run(scope,value,write){
   const db=await open(),empty=write?false:null;
   // The graphics preference is independent of the 24-hour world cache.
   const preference=scope==='antialias',valid=v=>[-1,0,2,4].includes(v);
   if(!db||(preference?write&&!valid(value):!['traffic','rubble','encounters'].includes(scope)))return empty;
   return new Promise(resolve=>{
     try{
       const tx=db.transaction('views',write?'readwrite':'readonly'),obj=tx.objectStore('views'),
         req=write?obj.put({ver:1,saved:Date.now(),value},scope):obj.get(scope);
       tx.onabort=tx.onerror=()=>resolve(empty);
       tx.oncomplete=()=>{
         if(write)return resolve(true);
         const r=req.result;
         resolve(r?.ver===1&&(preference?valid(r.value):Date.now()-r.saved<86400000)?r.value:null)
       }
     }catch{db.close();db.onclose();resolve(empty)}
   })
 }
 async function digest(rows){
   if(!crypto?.subtle)return '';
   const bytes=new TextEncoder().encode(JSON.stringify(rows));
   const h=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
   return Array.from(h,b=>b.toString(16).padStart(2,'0')).join('')
 }
 return Object.freeze({digest,read:key=>run(key,null,false),write:(key,data)=>run(key,data,true)})
}
