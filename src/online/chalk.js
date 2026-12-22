// Coordinates on the blackboard are pairs of 12-bit integers. The same
// read API serves the classroom renderer and the close-up writing pad.
const chalk=(()=>{
 const empty=Object.freeze([]),boards=new Map();
 const messages={
   away:['请站到黑板前','Stand in front of the blackboard'],
   invalid:['请检查笔画和文字，最多 30 个字','Check your stroke or enter up to 30 characters'],
   long:['最多写 30 个字','Use up to 30 characters'],
   blocked:['请换一句话','Please rephrase your message'],
   full:['黑板暂时写满了，稍后再试','The board is full. Try again later.'],
   empty:['没有自己的笔画可撤销','You have no strokes to undo'],
   rate:['写得太快了，稍等一下','Please slow down a little'],
   offline:['正在连接街区，请稍后再试','Reconnecting. Please try again.']
 };
 let owner=null,sequence=0,version=0,until=Infinity,issue=null,last=0,tokens=12,room=0,lookAt=0;
 const now=()=>me?netNow():performance.now();
 function reset(){
   owner=null;sequence=room=lookAt=last=0;tokens=12;until=Infinity;issue=null;boards.clear()
 }
 function session(){
   const current=me||guard;
   if(owner!==current){reset();owner=current}
 }
 function fail(id,reason){
   issue={id,reason,end:performance.now()+3500};
   return false
 }
 function error(id){
   session();
   if(issue?.id!==id||performance.now()>=issue.end)return '';
   return (messages[issue.reason]||messages.invalid)[window.parkLanguage.en?1:0]
 }
 function store(id,rows){
   if(!rows.length){boards.delete(id);return}
   boards.set(id,{rows:Object.freeze(rows),v:++version});
   until=Math.min(until,rows[0].until)
 }
 function prune(){
   if(until===Infinity)return;
   const at=now();
   if(at<until)return;
   until=Infinity;
   for(const [id,b] of boards){
     if(b.rows[0].until<=at)store(id,b.rows.filter(r=>r.until>at));
     else until=Math.min(until,b.rows[0].until)
   }
 }
 function tick(){
   if(!me&&!owner)return;
   session();prune();
   if(!me||!connected||inArena||me.activity||me.ride||!me.hp||document.hidden)return;
   const t=performance.now();
   if(t<lookAt)return;
   lookAt=t+320;
   const here=SchoolRooms.at(player)?.id||0;
   // Direct peer movement can otherwise leave the room five seconds
   // behind a first-time visitor. Send only an actual doorway crossing.
   if(here!==room){room=here;position(true)}
 }
 function get(id){session();prune();return boards.get(id)}
 const read=id=>get(id)?.rows||empty;
 const revision=id=>get(id)?.v||0;
 const canUndo=id=>read(id).some(s=>s.mine);
 function stroke(v){
   const {pts,color,size=2,text}=v||{};
   if(!Array.isArray(pts)||pts.length<2||pts.length>256||pts.length%2||
      !Number.isInteger(color)||color<0||color>5||!Number.isInteger(size)||size<1||size>5)return;
   for(const n of pts)if(!Number.isInteger(n)||n<0||n>4095)return;
   const s={pts:Object.freeze(pts.slice()),color,size};
   if(text!==undefined){
     if(pts.length!==2||typeof text!=='string'||!text.trim()||text.length>60||Array.from(text).length>30)return;
     s.text=text.trim()
   }
   return s
 }
 function apply(id,op,value){
   session();prune();issue=null;
   if(inArena||!SchoolRooms.byId.has(id))return fail(id,'away');
   const data=op==='add'?stroke(value):null;
   if(op==='add'&&!data)return fail(id,'invalid');
   const t=performance.now();
   tokens=Math.min(12,tokens+Math.max(0,t-last)/200);last=t;
   if(tokens<1)return fail(id,'rate');
   tokens--;
   if(me){
     if(!connected)return fail(id,'offline');
     position(true);
     return send({t:'chalk.'+op,room:id,req:++sequence,...data})||fail(id,'offline')
   }
   if(!soloUser())return fail(id,'away');
   const rows=read(id);
   if(op==='undo'){
     if(!rows.length)return fail(id,'empty');
     store(id,rows.slice(0,-1))
   }else{
     if(rows.length>=128)return fail(id,'full');
     store(id,[...rows,Object.freeze({...data,id:++sequence,until:t+900000,mine:true})])
   }
   return true
 }
 function decode(row){
   if(!Number.isSafeInteger(row?.id)||!Number.isFinite(row.until))return;
   const data=stroke(row);
   if(data)return Object.freeze({...data,id:row.id,until:row.until,mine:row.mine===true})
 }
 function receive(m){
   if(!me||!connected||inArena)return;
   session();
   const id=m.room;
   if(m.t==='chalk.sync'){
     boards.clear();until=Infinity;
     if(SchoolRooms.byId.has(id)&&Array.isArray(m.rows)&&m.rows.length<=128)
       store(id,m.rows.map(decode).filter(Boolean))
   }else if(SchoolRooms.byId.has(id)){
     if(m.t==='chalk.error')return fail(id,m.reason);
     const rows=read(id);
     if(m.t==='chalk.put'){
       const row=decode(m.row);
       if(row&&rows.length<128&&row.id>(rows.at(-1)?.id??0))store(id,[...rows,row])
     }else if(m.t==='chalk.drop'&&Array.isArray(m.ids)){
       const gone=new Set(m.ids);
       store(id,rows.filter(r=>!gone.has(r.id)))
     }
   }
 }
 return {read,revision,canUndo,error,add:(id,s)=>apply(id,'add',s),undo:id=>apply(id,'undo'),receive,tick,reset}
})();
