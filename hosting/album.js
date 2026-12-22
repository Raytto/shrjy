// Local snapshots only. A player's image bytes never enter an API call, WebSocket
// message, device cookie, service log or the shared world archive.
function createParkAlbum(){
 let pending=null;
 function open(){
   if(!pending)pending=new Promise((ok,bad)=>{
     const req=indexedDB.open('park-camera',1);
     req.onupgradeneeded=()=>{
       const box=req.result.createObjectStore('shots',{keyPath:'file'});box.createIndex('user','user')
     };
     req.onblocked=req.onerror=()=>bad(Error('album unavailable'));
     req.onsuccess=()=>{const db=req.result;db.onversionchange=()=>{db.close();pending=null};ok(db)}
   }).catch(e=>{pending=null;throw e});
   return pending
 }
 async function update(user,item=null,drop=''){
   if(!user)throw Error('No album');
   const db=await open();
   return new Promise((ok,bad)=>{
     const tx=db.transaction('shots',item||drop?'readwrite':'readonly'),store=tx.objectStore('shots');
     const req=store.index('user').getAll(user,60);
     let list=[];
     req.onsuccess=()=>{
       list=req.result;
       if(item){
         if(list.length>=60){tx.abort();return}
         const record={...item,user,file:crypto.randomUUID()};
         store.add(record);list.push(record)
       }
       if(drop&&list.some(p=>p.file===drop)){
         store.delete(drop);list=list.filter(p=>p.file!==drop)
       }
     };
     tx.onabort=tx.onerror=()=>bad(Error(list.length>=60?'album full':'album unavailable'));
     tx.oncomplete=()=>ok(list.sort((a,b)=>b.at-a.at))
   })
 }
 return Object.freeze({list:user=>update(user),add:(user,x)=>update(user,x),drop:(user,id)=>update(user,null,id)})
}
