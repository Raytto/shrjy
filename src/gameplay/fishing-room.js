// The room owns catches and personally placed tables. No inventory is
// changed on a button press. A bag receipt can also arrive after closing.
let castRequest=0;
function castRoom(s){
 const {x,y,z}=s.target;
 s.req=++castRequest;s.waiting=true;s.deadline=performance.now()+8500;
 s.inputs='';s.accum=0;
 if(!Online.send({t:'field.cast',req:s.req,x,y,z}))fail(s,'正在重连，请重新抛竿')
}
function fail(s,text){
 s.waiting=s.settling=s.awarded=false;s.phase='lost';s.time=0;
 $('fishHold').hidden=$('fishBand').hidden=true;
 $('fishHow').textContent=text;$('fishActions').hidden=false;$('fishLeave').textContent='收竿'
}
function response(m){
 const s=game;
 if(!s||gate!=='angling'||s.stone)return;
 if(m.t==='field.float'){
   if(m.req!==s.req||!s.waiting)return;
   if(m.error)return fail(s,m.error);
   Object.assign(s,{seq:m.seq,id:m.id,easy:m.easy,half:m.easy?.174:.147,seed:m.seed,waiting:false});
   $('fishZone').style.height=s.half*200+'%';
   return
 }
 if(m.seq!==s.seq||!s.settling||m.id!==s.id)return;
 s.settling=false;
 if(m.error)return fail(s,m.error);
 awardCatch(s,m)
}
function roomStep(s,t){
 if((s.waiting||s.settling)&&performance.now()>s.deadline)return fail(s,'连接中断，请重新抛竿');
 if(s.waiting)return;
 s.accum+=t;
 while(s.accum>=1/90){
   s.accum-=1/90;
   if(s.phase==='bite')s.inputs+=s.held||s.pointer!==null?'1':'0';
   tick(s,1/90)
 }
}
function syncNet(g,bag){
 if(bag.species!=null&&g.seenSpecies!==bag.species){
   g.seenSpecies=bag.species;
   g.creel=new Set(catalog.flatMap((v,i)=>bag.species&1<<i?[i]:[]))
 }
 if(bag.tables===undefined&&g.tableState===undefined)return;
 if(g.tableState===bag.tables)return;
 const before=g.tableState,entries=bag.tables||[];
 g.tableState=entries;
 let added=false,removed=false;
 for(let i=tables.length-1;i>=0;i--){
   const o=tables[i];
   if(!o.tableId||entries.some(q=>q.id===o.tableId))continue;
   setHidden(o);tables.splice(i,1);removed=true
 }
 for(const q of entries){
   if(tables.some(o=>o.tableId===q.id))continue;
   install({...q,theta:q.rot*HPI}).tableId=q.id;added=true
 }
 if(added&&g.slot===5&&g.planPick===2){
   g.planPick=0;g.placements++;beltPick(0,true);cool=.23;cityFeat('tableSet');
   sfx('chime');toast('麻将桌已摆好，靠近后可以组局或收回',2.2)
 }else if(before&&removed){sfx('chime');toast('麻将桌已收回背包',1.85)}
}
