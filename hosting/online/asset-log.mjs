// Private economy audit, never part of a character login or field.bag.
// users remains the one latest save. The room controls the flush cadence.
export const assetTable='CREATE TABLE IF NOT EXISTS asset_log(player TEXT NOT NULL,seq INTEGER NOT NULL,at INTEGER NOT NULL,cash INTEGER NOT NULL CHECK(cash>=0),data TEXT NOT NULL,PRIMARY KEY(player,seq)) WITHOUT ROWID';
const span=128;

// Include current & reserve ammunition, the kit and worn equipment, combat,
// apartment and courier progress, the entire garage (condition and tuning),
// owned homes, work progress and outstanding entry/deposit entitlements.
// Exclude position, account credentials, social messages and popup receipts.
function inventory(encoded){
 const {field,motor,life,activity,campusEntry}=JSON.parse(encoded);
 return {field,motor,life,activity,campusEntry}
}
const record=v=>v&&typeof v==='object'&&!Array.isArray(v);
// Keep arrays intact. A one-element edit removes a key, while a second
// member explicitly sets its new value (including null, false and zero).
function changes(a,b,path,out){
 if(a===b)return;
 if(record(a)&&record(b)){
   for(const k of Object.keys(a))if(!Object.hasOwn(b,k))out.push([path.concat(k)]);
   for(const k of Object.keys(b))changes(Object.hasOwn(a,k)?a[k]:undefined,b[k],path.concat(k),out)
 }else if(Array.isArray(a)&&Array.isArray(b)&&JSON.stringify(a)===JSON.stringify(b))return;
 else out.push(b===undefined?[path]:[path,b])
}
function restore(data,edits){
 for(const edit of edits){
   const path=edit[0],key=path.at(-1);
   let into=data;
   for(let i=0;i<path.length-1;i++){
     if(!Object.hasOwn(into,path[i]))throw Error('Missing asset anchor');
     into=into[path[i]]
   }
   if(edit.length===1)delete into[key];
   else Object.defineProperty(into,key,{value:edit[1],writable:true,enumerable:true,configurable:true})
 }
 return data
}

export function assetStore(db){
 db.exec(assetTable);
 const prior=db.prepare('SELECT cash,data FROM users WHERE id=?');
 const tail=db.prepare('SELECT seq FROM asset_log WHERE player=? AND seq<? ORDER BY seq DESC LIMIT 1');
 const range=db.prepare('SELECT seq,at,cash,data FROM asset_log WHERE player=? AND seq BETWEEN ? AND ? ORDER BY seq');
 const append=db.prepare('INSERT INTO asset_log(player,seq,at,cash,data) VALUES(?,?,?,?,?)');
 const committed=new WeakMap();
 // Run under the same BEGIN IMMEDIATE as users, drops and balance_log.
 // Comparing with the committed row (not just a memory copy) also covers
 // a lost COMMIT reply, a competing writer and a room after restart.
 function stage(p,data,at){
   const prev=prior.get(p.id);
   if(!prev||prev.cash===p.cash&&prev.data===data)return;
   const before=inventory(prev.data),after=inventory(data),edits=[];
   changes(before,after,[],edits);
   if(prev.cash===p.cash&&!edits.length)return;
   const seq=1+(tail.get(p.id,Number.MAX_SAFE_INTEGER)?.seq||0);
   const last=committed.get(p),full=JSON.stringify(after);
   let payload=full;
   // The first change after a new login/legacy writer is self-contained.
   // Fixed anchors bound read cost even after years of play.
   if((seq-1)%span&&last?.seq===seq-1&&last.full===JSON.stringify(before)){
     const delta=JSON.stringify(edits);
     if(delta.length<full.length)payload=delta
   }
   append.run(p.id,seq,at,p.cash,payload);
   return {p,seq,full}
 }
 function commit(rows){
   for(const {p,seq,full} of rows)committed.set(p,{seq,full})
 }
 // Exclusive cursor. Return independent snapshots, newest first; never
 // mutate an earlier result while replaying the next entry in its block.
 function history(id,{before=Number.MAX_SAFE_INTEGER,limit=20}={}){
   if(!Number.isSafeInteger(before)||before<=1||!Number.isSafeInteger(limit)||limit<1)return [];
   const end=tail.get(id,before)?.seq;
   if(!end)return [];
   const start=Math.max(1,end-Math.min(50,limit)+1),anchor=start-(start-1)%span;
   const out=[];
   let current;
   for(const row of range.all(id,anchor,end)){
     const body=JSON.parse(row.data);
     current=Array.isArray(body)?restore(current,body):body;
     if(row.seq>=start)out.push({...row,data:structuredClone(current)})
   }
   return out.reverse()
 }
 return {stage,commit,history}
}
