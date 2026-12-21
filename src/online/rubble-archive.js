// A private device cache of accepted geometry only. Never replay a stale
// timer, object list or simulator assignment from device storage. The room must
// confirm both the revision and SHA-256 before an old mesh can be mounted.
const SiteArchive=(()=>{
 const format='chengdu-south-3';
 const store=()=>typeof window==='undefined'||Online.arena?null:window.parkOnline?.archive;
 let read=null,version=0,changed=false,next=0,hits=0,bytes=0,writes=0;
 function reset(){version++;read=null;changed=false;next=hits=bytes=writes=0}
 function modify(){changed=true}
 async function save(force=false){
   if(!changed||!network||!force&&clock<next)return false;
   const db=store();if(!db?.write)return false;
   const list=[],gen=version;
   let length=0;
   for(const j of [...jobs.values()].reverse()){
     if(!j.cached||!j.shared||!j.s||!j.g||j.end<=clock||j.queue.length||j.unsettled?.size)continue;
     if(length+j.cached.length>786432||list.length>=56)continue;
     list.push([j.k,j.s,j.v,j.g,j.cached]);
     length+=j.cached.length
   }
   changed=false;next=clock+4;
   try{
     const ok=await db.write('rubble',{format,list});
     if(gen===version){if(ok)writes++;else changed=true}
     return ok
   }catch{if(gen===version)changed=true;return false}
 }
 async function offer(j,m){
   const db=store(),gen=version;
   if(!db?.read||!db.digest||m.ver!==format||typeof m.hash!=='string')return;
   j.ask=clock+.19;
   try{
     const cached=await (read??=db.read('rubble'));
     if(!network||gen!==version||cached?.format!==format||!Array.isArray(cached.list))return;
     const row=cached.list.slice(0,56).find(r=>Array.isArray(r)&&r[0]===m.k&&r[1]===m.s&&r[2]===m.v&&r[3]===m.g);
     if(!row||row.length!==5||typeof row[4]!=='string'||row[4].length!==m.bytes||row[4].length>262144)return;
     if(await db.digest([format,...row])!==m.hash||gen!==version||jobs.get(m.k)!==j)return;
     if(j.cached||j.s!==m.s||j.v!==m.v||j.g!==m.g||j.queue.length||j.unsettled?.size)return;
     j.localMesh=row[4]
   }catch{}
 }
 function used(body){hits++;bytes+=body.length}
 return {offer,modify,save,reset,used,stats:()=>({hits,bytes,writes})}
})();