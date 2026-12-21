// The directory, pins and drop preview use the same room catalog. Snapshot
// positions are streamed separately and never become permanent map points.
const BossAtlas=(()=>{
 let sites=[],ammo={},kills=0,painted='',focus=null,showAdvice=false;
 const en=()=>window.parkLanguage.en;
 const id=i=>950+i;
 function reset(){
   sites=[];ammo={};kills=0;painted='';focus=null
 }
 function init(m){
   // Reconnect may deliver field.init while the map is still open. Keep
   // its markers and selected detail bound to the same room objects.
   const catalog=m.bounties||[];
   if(sites.length&&sites.length===catalog.length&&sites.every((s,i)=>s.id===catalog[i].id))
     sites.forEach((s,i)=>Object.assign(s,catalog[i]));
   else sites=catalog;
   ammo=m.guns||{};painted='';
   update(m.states||[])
 }
 function update(rows){
   for(const [i,mode,stamp,until,wave,round] of rows){
     const s=sites[i];
     if(!s)continue;
     Object.assign(s,{mode,stamp,until,wave,round});
     const marker=gate==='map'&&$('bossWait'+i);
     if(marker)marker.hidden=mode!==3
   }
   refresh()
 }
 function mount(extra){
   for(const s of sites){
     const title='LV.'+s.lv+' '+s.name;
     const d=extra(id(s.id),'monster',title,title,s.x,s.z,s.x,s.z,s.place);
     d.bounty=s;d.feet=.06;
     const u=(s.a-s.x)/115,v=(s.b-s.z)/115;
     d.shot=[s.x+u*41,s.z+v*41,21,s.x,s.z,s.count?4:.9,55]
   }
 }
 function countdown(s){
   // Network clock estimates can lag a freshly received defeat by a few ms.
   const seconds=ceil((s.until-max(s.stamp,Online.serverNow))/1000);
   return seconds>0?String(floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0'):''
 }
 function badge(s){
   if(s.mode===3){
     const left=countdown(s);
     return left?(en()?'Respawns in '+left:left+' 后重生'):(en()?'Respawning…':'重生中…')
   }
   if(s.mode===2&&s.rage){
     const left=ceil(s.rage-(Online.serverNow-s.stamp)/1000);
     return left>0?(en()?'Rage in ':'狂暴倒计时 ')+left+'s':(en()?'Rage · heals':'狂暴回血')
   }
   if(s.mode===2)return en()?'In combat':'交战中';
   if(s.mode===1)return en()?'Siege':'破坏中';
   if(s.rage)return en()?'Rage at '+s.rage+'s':s.rage+' 秒后狂暴回血';
   return s.count?'BOSS':en()?'Roamer':'游荡'
 }
 function listMark(s){
   return '<small class="bossWait" id="bossWait'+s.id+'"'+(s.mode===3?'':' hidden')+'>'+(en()?'Defeated':'已被击杀')+'</small>'
 }
 function price(s){
   const n=kills+1,rate=n===3?1.5:n%10===0?2.5:1;
   return min(1000,round(s.base*rate))
 }
 function caption(s){
   if(s.mode===3)return countdown(s)||'…';
   return '¥'+price(s)
 }
 function describe(s){
   const labels=en()?['Easy','Normal','Hard','Danger','Extreme','Dragon']:['轻松','普通','困难','高危','极难','天龙'];
   const advice=s.lv===5?(en()?'1–2 AKs':'1–2 人 AK'):s.lv===6?(en()?'3 AKs':'3 人 AK'):'';
   const info=labels[s.lv-1]+(s.count?' · '+s.count+(en()?' guards':' 护卫'):'')+(advice?' · '+advice+(en()?' · 280 rds':' · 280 发/人'):'');
   const gun=(s.drop==='storm'?'AK · ':'')+arsenal[s.drop].names[0]+' × '+ammo[s.drop][2];
   const extra=kills===0?(en()?' + Canvas pack':' ＋ 轻行背包'):(kills+1)%4===0?(en()?' + Random gear':' ＋ 随机装备'):'';
   const earnings=(en()?'Bounty ':'赏金 ')+'¥'+price(s).toLocaleString()+(price(s)>s.base?(en()?' incl. bonus':' 含加成'):'');
   const label=badge(s);
   if(painted===s.id+':'+label+':'+kills+':'+info)return;
   painted=s.id+':'+label+':'+kills+':'+info;
   const hint=$('siteHint');
   hint.replaceChildren();
   const down=s.mode===3;
   if(showAdvice)$('mapFine').textContent=down?(en()?'You can still mark the route and wait nearby.':'可提前标记路线，到附近等候重生。'):
     s.rage?(en()?'Sprint out of the red zones · Light arms resisted':'手枪和冲锋枪伤害衰减 · 冲刺躲开红圈'):s.count?(en()?'Attack or approach within 28 m to engage the pack':'靠近至 28 米或先手攻击会引来整群怪物'):(en()?'One target · 13 m alert range':'单只游荡 · 警戒范围 13 米');
   const where=en()?['Jinjiang Greenway · Block D','Century City','Global Center · East','Financial City','Riverside Road','Tianfu Square · SE','Block A · Greenway','South Station','Taikoo Li'][s.id]||s.place:s.place;
   const lines=down?
     [['bossDefeated',en()?'Defeated':'已被击杀',label],
      ['bossChallenge',where,(en()?'Next bounty ':'下轮赏金 ')+'¥'+price(s).toLocaleString()],
      ['bossDrop',en()?'Next drop':'下轮掉落',gun+extra]]:
     [['bossWhere',where,label],['bossChallenge',info,earnings],['bossDrop',en()?'Drops':'掉落',gun+extra]];
   for(const [type,left,right] of lines){
     const line=document.createElement('div'),a=document.createElement('span'),b=document.createElement('strong');
     line.className=type;a.textContent=left;b.textContent=right;line.append(a,b);hint.append(line)
   }
 }
 function refresh(){
   if(gate!=='map'||!focus||!$('siteHint'))return;
   describe(focus)
 }
 function select(s,working){
   focus=s;painted='';showAdvice=!working;
   $('siteHint').classList.toggle('bossDetails',!!s);
   if(!s)return;
   describe(s);
   if(pin!==id(s.id))$('pinBtn').textContent=en()?'Navigate':'标记路线';

 }
 function taxi(d){
   const s=d?.bounty;
   return s?{...d,x:s.a,z:s.b,a:s.a,b:s.b,short:s.name+(en()?' · Nearby':' · 外围')}:d
 }
 function overview(list){
   if(!list.length)return;
   const {w,h}=atlasView.view;
   const xs=list.map(p=>p.x),zs=list.map(p=>p.z),lo=min(...zs),hi=max(...zs);
   const scale=max(.004,min((h-118)/max(500,hi-lo),(w-128)/max(500,max(...xs)-min(...xs))));
   atlasView.center((min(...xs)+max(...xs))/2,(hi+lo)/2,scale)
 }
 function controls(){
   const names=en()?['All','BOSS','Roamers']:['全部悬赏','首领','游荡小怪'];
   return '<div id="bossModes" translate="no" role="group" hidden>'+names.map((word,i)=>'<button data-hunt="'+i+'" aria-pressed="'+!i+'">'+word+'</button>').join('')+'</div>'
 }
 return {init,update,reset,mount,select,refresh,controls,overview,taxi,id,price,caption,listMark,get sites(){return sites},inventory(m){kills=m.kills||0;refresh()}}
})();
function canOpenMarker(){
 return (Online.active||!!Online.solo)&&!Online.arena&&!director&&!guard?.ended&&(!gate||['phone','map','pause'].includes(gate))
}
function openBossMap(index=null){
 if(!canOpenMarker()||!BossAtlas.sites.length)return false;
 AtlasPlaces.sync();
 openAtlas(Number.isInteger(index)&&BossAtlas.sites[index]?BossAtlas.id(index):null,false,true);
 return gate==='map'
}
function openMarkedSite(p,quote=false){
 if(!AtlasPlaces.live(p)||p.d.blocked)return false;
 pin=p.d.id;MapLanding.save(pin);RouteLine.reset();openAtlas(pin,false,false,quote);
 return gate==='map'
}
function openNamedPoint(x,z,label){
 if(!canOpenMarker()||![x,z].every(Number.isFinite))return false;
 AtlasPlaces.sync();
 const p=MapLanding.mark(x,z);
 if(!p||p.d.blocked)return false;
 if(label)p.d.name=p.d.short=String(label).slice(0,48);
 return openMarkedSite(p)
}
function openActivityMap(key){
 if(!canOpenMarker())return false;
 AtlasPlaces.sync();
 const i={kart:Circuits.kart.pin,legou:Circuits.legou.pin,gp:Circuits.gp.pin,fish:1000}[key]??key;
 const p=Number.isInteger(i)?AtlasPlaces.get(i):AtlasPlaces.all.find(q=>q.kind===i&&AtlasPlaces.live(q));
 return openMarkedSite(p)
}
