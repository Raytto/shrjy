// Anchor the call button to the empty spot across the net.
function markup(){
  const button=(id,txt)=>'<button type="button" id="'+id+'">'+txt+'</button>';
  const icon='<svg viewBox="0 0 32 32" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" fill="none" aria-hidden="true">'+
    '<circle cx="13" cy="10" r="5"/><path d="M3 26v-2a10 8 0 0 1 17-6M24 18v10M19 23h10"/></svg>';
  return '<section id="tennisCourt" class="tcWaiting"><span id="tcSelf" class="tcTag" hidden></span><span id="tcRival" class="tcTag" hidden></span><div class="tcScore">'+
    '<div><span id="tcPlayer"></span><strong id="tcScore"></strong><span id="tcName"></span></div><small id="tcGames"></small></div>'+
    '<div class="tcTop">'+button('tcReset',touchUI?tr('重开','Restart'):tr('重开 R','Restart R'))+button('tcExit',touchUI?tr('退出','Exit'):tr('退出 Esc','Exit Esc'))+'</div>'+
    '<div class="tcCue"><strong id="tcTip" aria-live="polite"></strong><span id="tcHelp"></span></div><div id="tcTalk" hidden></div>'+
    button('tcSolo',icon+'<span><kbd id="tcKey"></kbd><b id="tcCall"></b></span>')+
    '<div id="tcRing" hidden><i></i><span></span></div><div class="tcPad">'+button('tcL','◀ A')+button('tcR','D ▶')+
    button('tcHit',tr('挥拍','Swing'))+'</div></section>'
}
function waiting(m){
  const key=padActive?'X':touchUI?'':'F';
  if(m.legend===key&&m.busy===m.calling)return;
  m.legend=key;m.busy=m.calling;
  $('tcReset').hidden=true;$('tcSolo').disabled=!!m.calling;
  $('tcKey').hidden=!key||!!m.calling;$('tcKey').textContent=key;
  $('tcCall').textContent=m.calling?tr('正在邀请…','Calling…'):tr('召唤路人','Call a local');
  $('tcPlayer').textContent=Online.me?.name||tr('你','You');
  $('tcScore').textContent='0　∶　0';
  $('tcName').textContent=tr('空位','Open');
  $('tcGames').textContent=m.badminton?tr('四中羽毛球 · '+m.c.number+' 号场','Badminton · Court '+m.c.number):
    tr(m.c.title,m.c.table?'Table tennis':'Tennis');
  $('tcTip').textContent=m.net?tr('等待玩家加入','Waiting for a player'):tr('对面空着','Open spot');
  $('tcHelp').textContent=m.net?tr('另一位玩家可直接入场','Another player can join here'):tr('点空位就能约球','Tap the open spot to play')
}
function vacancy(m,x,y,z){
  const pt=world(x,y,z).project(camera),el=$('tcSolo');
  el.style.left=round(clamp((pt.x+1)*.5*innerWidth,78,innerWidth-78))+'px';
  const top=(1-pt.y)*.5*innerHeight-(m.badminton?24:0);
  el.style.top=round(clamp(top,94,innerHeight*.5))+'px'
}
const reasons={
  fault:['一发失误 · 二发','Fault · second serve'],double:['双误','Double fault'],net:['下网','Net'],let:['擦网重发','Let · replay'],
  twice:['二次落地','Double bounce'],miss:['未接到球','Missed return'],out:['出界','Out'],short:['未过网','Short'],
  box:['发球出界','Wrong box'],volley:['提前截击','Illegal volley'],delay:['发球超时','Time violation']
};
function chatter(m){
  const s=m.s;
  if(!s.cpu||!s.table)return '';
  const [a,b]=s.score;
  const rows=
    s.phase==='game'?['换你发球，我伸个懒腰。','New game. Let me stretch.']:
    s.phase==='point'?s.reason==='let'?['网子也想打，重来嘛！','The net wanted a turn. Replay!']:
    a===b&&a>=10?['这盘要赢两分，茶都要放冷咯。','Win by two. My tea is getting cold.']:
    s.reason==='net'?['网子拦得比小区门卫还严。','Even our gatekeeper lets more through.']:
    s.reason==='out'?['莫急到往天府广场打嘛！','Tianfu Square is the other way!']:
    s.reason==='volley'?['要等球落台哈，抢啥子嘛。','Let it bounce first.']:
    s.last===1?(a%2?['有两下子！咋个练的？','Nice one! Where did you learn that?']:['打得巴适，手上有活路。','That was a proper shot.']):
      (b%2?['脚底下动一哈，莫光看热闹。','Move those feet!']:['你挥早咯，球还在路上。','A little early there.']):
    s.phase==='ready'?(a+b===0&&s.serve>0?['来嘛，你先发，我看哈手艺。','Go on, you serve first.']:s.serve<0?['看好了，给你摆个弧线。','Watch this curve.']:null):
    s.hits>=8?['打快点嘛，锅头还煮起肉。','Make it snappy. Dinner is simmering.']:
    s.hits>=5?['这拍打得安逸！','Nice shot!']:null;
  return rows?tr(...rows):''
}
function ui(m){
  const s=m.s,p=m.you,q=r.cue(s,p),ready=s.phase==='ready',me=p.side===s.serve;
  const pair=a=>[a[m.i],a[1-m.i]].join('　∶　');
  const next=tr('第 '+s.round+' 局','Game '+s.round);
  const deuce=!s.table&&min(...s.score)>=3;
  const endgame=s.phase==='game';
  const score=endgame&&!s.table?pair(s.games):pair(r.points(s));
  const leader=deuce?(s.score[0]===s.score[1]?tr('平分','Deuce'):tr('占先','Advantage')):'';
  const games=next+'　·　'+(endgame&&!s.table?tr('局分','Games'):leader||tr('局分 ','Games ')+pair(s.games));
  const name=m.guest.name;
  const who=s.last===p.side?tr('你','You'):name;
  const status=
    s.phase==='game'?tr(who+' 拿下本局',who+' won the game'):s.phase==='point'?
    tr(...reasons[s.reason])+(s.last?tr(' · '+who+'得分',' · '+who+' scores'):''):ready?
    me?(s.fault?tr('第二次发球','Second serve'):padActive?tr('按 A 发球','A to serve'):touchUI?tr('点击发球','Tap to serve'):tr('空格发球','Space to serve')):
    tr('对方发球','Opponent serves'):s.phase==='toss'?tr('抛球','Toss'):
    q&&q.t<(s.table?.43:.84)&&q.t>-.05?(q.reachable?(q.fore?tr('正手','Forehand'):tr('反手','Backhand'))+
      (q.close?tr(' · 挥拍！',' · Swing!'):''):q.x*p.side>p.x*p.side?tr('往右移 →','Move right →'):tr('← 往左移','← Move left')):
      tr('第 '+s.hits+' 拍','Rally '+s.hits);
  const help=padActive?tr('左摇杆移动 · A 挥拍','Left stick · A swing'):
    touchUI?tr('左右移动 · 上划挥拍','Move · Swipe up'):s.table?tr('移鼠标走位 · 按住向上挥 · 空格挥拍','Move mouse · Swipe up or Space'):
    tr('A / D 移动 · 空格或上划挥拍','A / D move · Space or swipe up');
  const say=chatter(m);
  const hit=ready&&me?tr('发球','Serve'):tr('挥拍','Swing');
  for(const [id,text] of [['tcScore',score],['tcGames',games],['tcTip',status],['tcHelp',help],['tcTalk',say],['tcHit',hit]]){
    const el=$(id);if(el.textContent!==text)el.textContent=text
  }
  $('tcTalk').hidden=!say;$('tcTip').classList.toggle('strike',!!q?.close&&q.reachable)
}
