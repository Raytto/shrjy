// The dressing room is authenticated but has no seat until Start is pressed.
 let survey=null,history=null,chosen=null,write=null,quit=null,forget=null,results=null;
 // Faceted cups are vector art. The roof variant uses a single reflective
 // facet so its metal still reads at nameplate size.
 const medals=[
   ['铁','#505d6a','#9eabb9','#ecf3f8'],['铜','#7e3826','#dc854e','#ffdfac'],
   ['银','#5e80a2','#ccedff','#ffffff'],['金','#ac6013','#ffbb24','#fff6b4'],
   ['翡翠','#076756','#47d9b4','#caffd6'],['紫晶','#5c34ac','#bb87ff','#f6e4ff'],
   ['赤金','#a0212b','#ff6552','#ffe47a']
 ];
 function trophy(tier=0,stars=1,tiny=false){
   const [label,dark,mid,light]=medals[tier]||medals[0];
   const n=clamp(stars,1,5),glint=tiny?'':'<path d="M30 32h40L50 56z" fill="'+dark+'" opacity=".48"/><path d="M50 32l4 7 8 1-6 6 1 7-7-4-7 4 1-7-6-6 8-1z" fill="'+light+'"/>';
   const star=Array.from({length:n},(_,i)=>{const x=i-(n-1)*.5;return '<path transform="translate('+(50+15*x)+' '+(10+x*x*1.5)+')" d="M0-7 2-2.5 7-2 3.6 1.4 4.3 6.3 0 4-4.3 6.3-3.6 1.4-7-2-2-2.5z"/>'}).join('');
   return '<svg class="arCup" role="img" aria-label="'+label+'杯 '+n+' 星" viewBox="0 0 100 96">'+
     '<g fill="#ffe28a" stroke="#643910" stroke-width=".65">'+(tiny?'':star)+'</g>'+
     '<g'+(tiny?' transform="translate(-6 -20) scale(1.12)"':'')+'><path fill="none" d="M32 32H13Q13 53 40 55M68 32h19Q87 53 60 55" stroke="'+mid+'" stroke-width="6"/>'+
     '<path d="M43 56h14v15l12 6H31l12-6zM28 76h44v13H28z" fill="'+dark+'"/><path d="M47 58h5v13l8 4H37l10-5zM29 78h42v4H29z" fill="'+mid+'"/>'+
     '<path d="M23 24H77L71 48Q50 78 29 48z" fill="'+dark+'"/><path d="M25 24h45L64 48 49 61 31 48z" fill="'+mid+'"/>'+
     '<path d="M29 25h10l4 25-10-7zM21 21h58v5H21zM36 82h28v3H36z" fill="'+light+'"/>'+glint+'</g></svg>'
 }
 const hatNames={none:'不戴帽',cap:'棒球帽',bucket:'渔夫帽',sport:'运动发带'};
 const tools={katana:'武士刀',plank:'破木板',branch:'粗树枝',trunk:'树干',chair:'椅子',laptop:'笔记本电脑'};
 const safe=s=>Online.esc(s);
 const mm=n=>floor(n/60)+':'+String(n%60).padStart(2,'0');
 const delta=n=>n>0?'+'+n:String(n);
 const escBtn=()=>'<button type="button" id="arBack">‹　返回</button>';
 const head=(title,info='天府软件园')=>'<header>'+escBtn()+'<h2>'+title+'</h2><span>'+info+'</span></header>';
 function profile(m,post,back,signOut){
   history=m.history;
   if(!m.name){logbook();return}
   write=post;quit=back;forget=signOut;
   survey={name:m.name,avatar:m.avatar,look:m.look};chosen={...history.outfit};lockerView()
 }
 function leaveLocker(){survey=null;chosen=null;history=null;write=quit=forget=null;results=null}
 function rankBox(h){
   return '<div class="arRank">'+trophy(h.tier,h.stars)+'<div><strong>'+safe(h.title)+'　'+h.stars+' 星</strong><small>'+(h.crowned?'巅峰满星':(h.stars===5&&h.tier<h.tiers.length-1?'晋段':'升星')+'进度 '+h.progress+'%')+'</small></div>'+
     '<div class="arMeter"><i style="width:'+h.progress+'%"></i></div><small>'+h.wins+' 胜 / '+h.played+' 场'+(h.shield?'　·　晋级保护':'')+'</small></div>'
 }
 function lockerView(){
   const h=history;
   const list=(label,kind,a,labels)=>'<div class="arPick"><b>'+label+'</b><div class="arGroup ar'+kind+'">'+a.map((id,i)=>
    '<button type="button" data-part="'+kind+'" data-look="'+id+'"'+(labels?'':' style="--dye:'+id+'" aria-label="上衣颜色 '+(i+1)+'"')+'>'+(labels?labels[id]:'')+'</button>').join('')+'</div></div>';
   openSheet('auth','<section class="arPanel" id="arLocker">'+head('吃鸡战场','单排　/　30 人')+
     '<div class="arColumns"><div class="arHero"><div class="arAvatar" id="arModel"></div><b>'+safe(survey.name)+'</b><button id="arForget" type="button">切换账号</button></div><div class="arBuild">'+
     rankBox(h)+list('上衣','shirt',h.shirts)+list('帽子','hat',h.hats,hatNames)+list('开局武器','weapon',h.starters,tools)+'</div></div>'+
     '<footer><div class="arCopy">匹配后到乐狗楼顶集合。2 人开始倒计时，满 30 人立即起飞。</div>'+
     '<button type="button" id="arRecord">个人战绩</button><button type="button" id="arStart" class="arGold">开始匹配</button></footer></section>');
   const paint=()=>{
     $('arModel').innerHTML=ArenaKit.portrait({...chosen,avatar:survey.avatar,look:survey.look});
     for(const b of $('arLocker').querySelectorAll('[data-part]'))b.setAttribute('aria-pressed',String(chosen[b.dataset.part]===b.dataset.look))
   };
   for(const b of $('arLocker').querySelectorAll('[data-part]'))b.onclick=()=>{chosen[b.dataset.part]=b.dataset.look;paint()};
   paint();
   $('arForget').onclick=forget;$('arBack').onclick=quit;$('arRecord').onclick=logbook;
   $('arStart').onclick=()=>{
     $('arStart').disabled=true;$('arStart').textContent='进入天台…';
     write({t:'arena.match',outfit:chosen})
   };
   $('arStart').focus({preventScroll:true})
 }
 const opponents=v=>v.humanKills==null?'':'真人 '+v.humanKills+' · AI '+(v.kills-v.humanKills);
 function logbook(){
   if(!history)return;
   const h=history,ranked=h.rows.map(v=>{
     const date=new Date(v.at);
     return '<li'+(v.won?' class="arWin"':'')+'><b>#'+v.place+'<small> / '+v.total+'</small><em>'+(v.won?'已吃鸡':'未吃鸡')+'</em></b><span>'+(v.won?'最后生还':safe(v.cause))+'<small>'+date.toLocaleDateString('zh-CN')+'　'+date.toTimeString().slice(0,5)+'</small></span>'+
      '<span>淘汰 '+v.kills+' · 异兽 '+v.monsters+'<small>'+opponents(v)+'</small><small>存活 '+mm(v.seconds)+'</small></span>'+
      '<strong>'+delta(v.points)+'<small>'+safe(v.reason)+'</small></strong></li>'
   }).join('');
   openSheet('auth','<section class="arPanel" id="arHistory">'+head('个人战绩','单排 · '+h.total+' 场')+
    rankBox(h)+'<div class="arTiers">'+h.tiers.map((s,i)=>'<span'+(h.tier===i?' class="here"':'')+'>'+trophy(i,h.tier===i?h.stars:1,true)+safe(s)+'</span>').join('')+'</div>'+
    '<p>前 15 名加分，名次越高加分越多。每段 5 星。前 5 场或前两个段位失利不扣分。首次晋级到锦江游侠及以上，获得一次保段机会。提前退出按弃赛结算。</p>'+
    '<ul>'+ (ranked||'<li class="arEmpty">完成首场比赛后，在这里查看名次与积分。</li>')+'</ul>'+
    '<footer><button id="arPrev" '+(h.page?'':'disabled')+'>上一页</button><span>'+(h.page+1)+' / '+max(1,ceil(h.total/10))+'</span><button id="arNext" '+((h.page+1)*10<h.total?'':'disabled')+'>下一页</button></footer></section>');
   $('arBack').onclick=results?scoreScreen:lockerView;
   const page=n=>(results?Online.send:write)({t:'arena.history',page:n});
   $('arPrev').onclick=()=>page(h.page-1);$('arNext').onclick=()=>page(h.page+1)
 }
 function scoreScreen(){
   const v=results;if(!v)return;
   const type=/^被(斑点蛛|棘背兽|电翅蜂|泡沫妖|铸角犀)击败/.exec(v.cause)?.[1];
   const hint=type&&({斑点蛛:'留意脚下，后退拉开距离',棘背兽:'边退边打，别被围住',电翅蜂:'抬高准星，留意空中',泡沫妖:'绕开近身范围再换弹',铸角犀:'侧移拉开距离，避免贴身'})[type];
   openSheet('auth','<section id="arScores" class="arPanel"><header><b>天府软件园</b><span>吃鸡战场 · 单排</span></header>'+
    '<div class="arMedal"><strong>#'+v.place+'<small> / '+v.total+'</small></strong><div><h2>'+(v.won?'成功吃鸡':safe(v.cause))+'</h2><b>'+delta(v.points)+' 分　·　'+safe(v.reason)+'</b></div></div>'+
    '<p>'+(hint?hint+'<br>':'')+'存活（含飞行） '+mm(v.seconds)+'　 /　 淘汰 '+v.kills+'　 /　 清剿异兽 '+v.monsters+'<br><small>'+opponents(v)+'</small></p>'+rankBox(history)+
    (Online.rememberLogin?'':'<small>再来一局需重新短信登录</small>')+'<footer><button id="arReturn">模式选择</button><button id="arRecord">个人战绩</button><button id="arAgain" class="arGold">再来一局</button></footer></section>');
   $('arReturn').onclick=Online.logout;$('arRecord').onclick=logbook;
   $('arAgain').onclick=()=>{Online.logout();Online.login(true)}
 }
 function pause(refresh){
   if(refresh)return;
   const pre=!state.startedAt;
   return '<header class="pauseTop"><h2>吃鸡战场 · 单排</h2><span>'+safe(Online.me.name)+'</span></header>'+
    '<button type="button" id="playNow" data-go="resume">返回'+(pre?'天台':'比赛')+'</button><div class="lockTip">'+
    (pre?(Online.rememberLogin?'天台只能跑跳，离开将取消匹配。':'取消匹配后再进入需重新短信登录。'):'比赛仍在进行，离开将按当前名次结算弃赛。')+'</div><div class="pauseGrid"><button data-go="page-controls">操作说明</button><button data-go="page-settings">游戏设置</button></div>'+
    '<div class="pauseExtras"><button class="pauseIdea" data-go="disconnect">'+(pre?'取消匹配':'退出本局')+'</button></div>'
 }
