// The renderer needs a mesh per physical tile. Opponent hands and the wall
// arrive as counts only. Reuse previous hidden mesh IDs where possible to
// avoid reshuffling all three hands each time someone draws.
function hiddenMeshes(s,prior){
 const free=new Set(Array.from({length:108},(_,i)=>i)),slots=[];
 for(const [i,p] of s.ps.entries()){
   if(Array.isArray(p.hand))for(const id of p.hand)free.delete(id);
   else slots.push([p,'hand',p.hand,prior?.ps[i].hand||[]]);
   for(const id of p.river)free.delete(id);
   for(const m of p.melds)for(const id of m.tiles)free.delete(id)
 }
 slots.push([s,'wall',s.wall,prior?.wall||[]]);
 for(const [q,k,n,old] of slots){
   q[k]=[];
   for(const id of old)if(q[k].length<n&&free.delete(id))q[k].push(id)
 }
 const spare=[...free];
 for(const [q,k,n] of slots)while(q[k].length<n)q[k].push(spare.pop())
}
function receipt(){
 const {gain,fee}=network;
 const summary=fee?'实际收支　<strong class="'+(gain<0?'minus':'plus')+'">'+sign(gain)+' 元</strong>':'练习局，不计收支';
 const detail=fee?'<p>开局预留 ¥'+fee+'，结算退回 ¥'+(fee+gain)+'。积分按收支上限分摊。</p>':'';
 return '<div class="teaReceipt"><span>'+summary+'</span><span>余额 '+balance()+'</span></div>'+detail
}
function unseat(id){
 if(!network||id&&network.room!==id)return;
 game=null;finish()
}
function remote(m){
 const s=m.s;
 if(!network||network.room!==m.room||gate!=='mahjong'){
   unseat();Online.close();
   if(gate)closeSheet(true);
   const x=-700+2.49+3.5*(m.table%2),z=-707.67-2.39+4.23*floor(m.table/2);
   const o=Angling.tables.find(a=>a.mahjong&&a.houseTable&&!a.dead&&abs(a.x-x)<.15&&abs(a.z-z)<.15)||
     {x,z,y:.542,face:PI,houseTable:true,mahjong:true};
   open({o},true);
   if(!room)return false;
   view=TeaRoom.create(o);fast=false;elapsed=s.serial?1.7:0;dealAt=performance.now();
   tileSound('开打')
 }
 if(game&&s.serial<game.serial)return true;
 const changed=!game||s.serial!==game.serial;
 if(changed&&dialog==='rules'&&network?.waiting&&game?.phase==='turn'&&game.turn===0){
   const out=s.events.find(e=>e.name==='打出'&&e.who===0&&e.id!=null);
   if(out)autoDiscard='电脑代打 · '+B.label(out.id)
 }
 hiddenMeshes(s,game);
 game=s;network=m;deadline=performance.now()+m.left;
 names=s.ps.map((p,i)=>i?Online.esc(p.name)+(p.bot?' · AI':p.away?' · 重连中':''):'我');
 if(changed){
   chosen=s.phase==='missing'?s.received.slice():[];
   if(s.phase==='end')dialog='';
   view.hover(-1);
   const k=s.events[0]?.name;
   if(k&&k!=='定缺')tileSound(k)
 }
 delay=.4;ui();step(.001);
 return true
}
