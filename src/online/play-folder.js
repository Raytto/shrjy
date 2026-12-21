// Use the live travel catalogue, including destructible courts and tables.
// Selecting a venue always opens the same pin, route and live taxi quote.
const leisure={
  parkRides:[[1670,1672],'人民公园的两种开法。坐上小龙滑车绕一圈，或自己开碰碰车。','Ride the coaster or drive a bumper car in People’s Park.'],
  rowing:[[1673],'在少城码头挑一艘木船。四人船也能一个人划，记得左右换桨。','Find a raft or a wooden boat. You can row a four-seater solo, too.'],
  tennis:['tennis','走进球场按提示操作，可以和路人打，也能等另一名玩家加入。','Follow the court prompt. Play a local or wait for another player.'],
  beach:['beach','江滩双人沙排 · 在球边加入，空位由电脑补齐。移动接球，压进内圈打出好球。','Jiangtan doubles. Join at the ball. Bots fill open spots. Run into the small ring for a strong return.'],
  playFish:['fish','选一处水边，走近就能选钓鱼或打水漂。','Pick a waterside spot to fish or skip stones.'],
  pool:['pool','选一家球馆，进店靠近球桌，瞄准再出杆。','Choose a venue, approach a table and line up your shot.'],
  basket:['basket','到场捡球，试试五球挑战。','Pick up the ball and take five shots.'],
  ping:['ping','走到球台边，面朝球网发球。','Approach the table and face the net to serve.'],
  cards:['tea','约蓉姐和川哥练一把。也可以去浣溪茶府一楼右侧入座。','Practice against two local players, or visit the tables on the right inside Huanxi Teahouse.']
};
function chooseVenue(id){
  const [kind,cn,en]=leisure[id],o=vehicle||player,english=window.parkLanguage.en;
  AtlasPlaces.sync();
  const match=p=>Array.isArray(kind)?kind.includes(p.d.id):p.kind===kind;
  const venues=AtlasPlaces.all.filter(p=>match(p)&&AtlasPlaces.live(p)&&!p.d.blocked)
    .map(p=>({p,distance:hypot(p.d.a-o.x,p.d.b-o.z)})).sort((a,b)=>a.distance-b.distance||a.p.d.id-b.p.d.id);
  const available=id!=='cards'||Angling.tables.some(t=>t.cards&&!t.dead&&!t.falling);
  const content=phone(apps[id][0],'<section class="play-list"><div>'+face(id)+'<p>'+esc(english?en:cn)+'</p></div>'+
    (id==='cards'?'<button class="onBtn primary" type="button" data-quick-cards>'+ (english?'Practice · Free':'手机练一局 · 免费')+'</button>':'')+
    (available&&venues.length?venues.map(({p,distance})=>'<button type="button" data-venue="'+p.d.id+'">'+
       '<span><b>'+esc(p.d.short)+'</b><small>'+esc(id==='cards'?(english?'Card tables · 1F':'斗地主 · 一层右侧'):p.d.hint||p.d.name)+'</small></span>'+
       '<strong>'+esc(StreetNav.metres(distance))+' ›</strong></button>').join(''):
       '<p class="onNote">'+(english?'No venues are open right now.':'附近暂无开放场地。')+'</p>')+'</section>',home);
  content.onclick=e=>{
    if(e.target.closest('[data-quick-cards]')){
      if(!(me||soloUser())?.hp||vehicle||me?.ride||me?.activity||race||shootout||Subway.active()||player.swim||player.fly){
        phoneToast(english?'Exit your vehicle and finish your activity first.':'请先下车，在地面结束当前活动后再开局。');return
      }
      close();Landlord.open(null,true);return
    }
    const entry=e.target.closest('[data-venue]');
    if(!entry)return;
    const p=AtlasPlaces.get(+entry.dataset.venue);
    if(!p||!match(p)||!openMarkedSite(p))phoneToast(english?'This venue is unavailable.':'这个场地暂时用不了，换一个试试。')
  }
}
