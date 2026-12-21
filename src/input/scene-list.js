// Physical key, logical verb and target have separate lifetimes. Never
// resolve a button by its position after the user has already pressed it.
function sceneList(provide,available,audio){
 const letters='EFRTG',held=new Map();
 let cached=null,shown=null;
 function scan(){
   const rows=[],seen=new Set();
   function add(id,priority,invoke,identity,release,title){
     if(seen.has(id))return;
     seen.add(id);rows.push({id,priority,invoke,identity,release,title,key:''})
   }
   provide(add);
   rows.sort((a,b)=>a.priority-b.priority);
   for(let i=0;i<rows.length;i++)rows[i].key=letters[i]||'';
   return rows
 }
 function current(){return available()?cached??=scan():[]}
 function label(id,fallback=''){
   return available()?current().find(a=>a.id===id)?.key||'':fallback
 }
 const same=(a,b)=>a&&b&&a.id===b.id&&a.identity===b.identity&&a.title===b.title;
 function dispatch(a,e){
   if(!a)return false;
   if(e.repeat||held.has(e.code))return true;
   audio();
   // Some actions open a menu synchronously. Register first so the
   // menu's cancelInput can retire this hold before it gains focus.
   if(a.release)held.set(e.code,a);
   cached=null;
   const acted=a.invoke(e);
   if(acted===false&&held.get(e.code)===a)held.delete(e.code);
   return true
 }
 function handle(e){
   if(e.scenePad||!/^Key[EFRTG]$/.test(e.code)||!available())return false;
   if(e.altKey||e.ctrlKey||e.metaKey||e.isComposing||e.keyCode===229||e.target?.isContentEditable||
      /^(INPUT|SELECT|TEXTAREA)$/.test(e.target?.tagName))return false;
   const key=e.code[3],was=(shown||cached)?.find(a=>a.key===key);
   if(held.has(e.code))return true;
   const fresh=cached=scan(),next=fresh.find(a=>a.key===key);
   // A changed prompt must be drawn once before it can take over a
   // previously assigned key. In particular a ride cannot become a theft.
   if(was&&!same(was,next)||shown&&!was&&next)return true;
   if(next)return dispatch(next,e);
   // Do not let an unassigned F fall through to legacy boarding while E
   // is the only choice. R/T/G keep their usual shortcuts when unclaimed.
   return fresh.length>0&&(key==='F'||key==='E')
 }
 function invoke(id){
   if(!available())return false;
   const was=(shown||current()).find(a=>a.id===id);
   const a=(cached=scan()).find(q=>q.id===id);
   if(!same(was,a))return false;
   const code='Click:'+id;
   if(!dispatch(a,{code,repeat:false}))return false;
   up({code});return true
 }
 function up(e){
   const item=held.get(e.code);
   if(!item)return false;
   held.delete(e.code);
   item.release(available()?e:null);return true
 }
 function cancel(){
   const list=[...held.values()];
   held.clear();cached=shown=null;
   for(const a of list)a.release(null)
 }
 function painted(){
   if(!available()){if(held.size||cached||shown)cancel();return []}
   return shown=current()
 }
 return {label,handle,invoke,up,cancel,painted,current,enabled:available,invalidate(){cached=null}}
}
