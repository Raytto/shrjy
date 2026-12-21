// The lobby is a compact overlay over the existing court, never a second
// drawing surface. Remote names are text nodes, including on the join offer.
function markup(){
  const button=(id,txt)=>'<button type="button" id="'+id+'">'+txt+'</button>';
  return '<section id="tennisCourt" class="tcLobby"><div class="tcScore">'+
    '<div><span>'+tr('你','You')+'</span><strong id="tcScore"></strong><span id="tcName"></span></div><small id="tcGames"></small></div>'+
    '<div class="tcTop">'+button('tcReset',tr('重开 R','Restart R'))+button('tcExit',tr('退出 Esc','Exit Esc'))+'</div>'+
    '<div class="tcCue"><strong id="tcTip"></strong><span id="tcHelp"></span></div><div id="tcTalk" hidden></div>'+
    '<div id="tcRing" hidden><i></i><span></span></div><div class="tcPad">'+button('tcL','◀ A')+button('tcR','D ▶')+
    button('tcHit',tr('挥拍','Swing'))+'</div><aside id="tcMenu" aria-live="polite"></aside></section>'
}
const menuButtons=()=>[...$('tcMenu').querySelectorAll('button')];
function markButton(m){
  const buttons=menuButtons();
  buttons.forEach((el,i)=>el.classList.toggle('tcActive',m.selected===i));
  if(buttons.length&&padActive)buttons[m.selected].focus({preventScroll:true})
}
function menu(m){
  const {mode,c,n}=m,ping=c.table,open=mode==='open',join=mode==='join',wait=mode==='waiting';
  const stamp=[mode,n,m.host,padActive,window.parkLanguage.en].join('|');
  if(m.menuStamp===stamp)return;
  m.menuStamp=stamp;
  const el=$('tcMenu');
  el.hidden=false;$('tcReset').hidden=true;$('tennisCourt').classList.add('tcLobby');
  const title=ping?tr('乒乓球','Table tennis'):tr('单打网球','Singles tennis');
  const units=tr(n+' 局',n+' game'+(n===1?'':'s'));
  const who=ping?tr('和公园大爷打','Play a park regular'):tr('和路人 NPC 打','Play a local NPC');
  const heading=open?title:wait?tr('正在等玩家加入','Waiting for another player'):join?tr('有人在等你','Player waiting'):
     mode==='full'?tr('球场使用中','Court in use'):tr('正在连接球场…','Connecting…');
  const note=open?(ping?tr('每局 11 分，领先两分获胜。每两分换发，10 平后每分换发。','First to 11, win by two. Switch serve every two points, then every point at 10 all.'):
    tr('0 / 15 / 30 / 40，平分后须连得两分。发球失误可以再发一次。','0 / 15 / 30 / 40. Win by two after deuce. Two service attempts.')):
    wait?tr('另一位玩家在这片场地按提示即可加入。','Another player can join at this court.'):
    join?tr('对方已选好局数，加入后立即开打。','Join to start with the selected number of games.'):
    mode==='full'?tr('当前比赛结束后，可立即在这里开局。','You can start here when this match ends.'):'';
  const back=padActive?'B':touchUI?'×':'Esc';
  $('tcExit').textContent=tr('退出 ','Exit ')+back;
  el.innerHTML='<small></small><h2>'+heading+'</h2><p>'+note+'</p>'+
    (open?'<div class="tcRounds"><span>'+tr('打满','Play')+'</span>'+[1,2,3].map(v=>
       '<button data-count="'+v+'" aria-pressed="'+(n===v)+'">'+tr(v+' 局',String(v))+'</button>').join('')+'</div>'+
       '<small class="tcRule">'+(n===2?tr('两局允许打平','A draw is possible after two games'):padActive?tr('X 切换局数　A 确认','X games   A confirm'):tr('打满所选局数，随时可退出','Play all selected games. Leave at any time.'))+'</small>':'')+
    '<nav>'+(open?'<button id="tcSolo">'+who+'</button>'+(m.net?'<button id="tcWait">'+tr('等待玩家','Wait for player')+'</button>':''):
      join?'<button id="tcJoin">'+tr('加入','Join')+'</button>':'')+'</nav>';
  el.querySelector('small').textContent=(join?m.host+' · ':'')+c.title+(!open&&['waiting','join','full'].includes(mode)?' · '+units:'');
  if(open){
    el.querySelectorAll('[data-count]').forEach(btn=>btn.onclick=()=>{m.n=Number(btn.dataset.count);menu(m)});
    $('tcSolo').onclick=()=>select(m,'solo');
    if(m.net)$('tcWait').onclick=()=>select(m,'wait');
    m.selected=3
  }
  if(join){$('tcJoin').onclick=()=>select(m,'join');m.selected=0}
  markButton(m)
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
  const rows=s.phase==='over'?(s.result>0?['要得！你来守擂，我去续碗茶。','You take the table. I need more tea.']:
    s.result<0?['姜还是老的辣，豆花还是嫩的香。','Experience wins this round.']:['平手！走，喝盖碗茶。','All square. Time for tea.']):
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
  const s=m.s,p=m.you,q=r.cue(s,p),ready=s.phase==='ready',over=s.phase==='over',me=p.side===s.serve;
  const pair=a=>[a[m.i],a[1-m.i]].join('　∶　');
  const next=tr('第 '+s.round+' / '+s.n+' 局','Game '+s.round+' / '+s.n);
  const deuce=!s.table&&min(...s.score)>=3;
  const endgame=s.phase==='game'||over;
  const score=endgame&&!s.table?pair(s.games):pair(r.points(s));
  const leader=deuce?(s.score[0]===s.score[1]?tr('平分','Deuce'):tr('占先','Advantage')):'';
  const games=next+'　·　'+(endgame&&!s.table?tr('局分','Games'):leader||tr('局分 ','Games ')+pair(s.games));
  const name=m.guest.name,win=s.result===p.side;
  const who=s.last===p.side?tr('你','You'):name;
  const status=over?(s.result===0?tr('双方打平','Draw'):win?tr('你赢了','You win'):tr(name+' 获胜',name+' wins')):
    s.phase==='game'?tr(who+' 拿下本局',who+' won the game'):s.phase==='point'?
    tr(...reasons[s.reason])+(s.last?tr(' · '+who+'得分',' · '+who+' scores'):''):ready?
    me?(s.fault?tr('第二次发球','Second serve'):padActive?tr('按 A 发球','A to serve'):tr('点击发球','Tap to serve')):
    tr('对方发球','Opponent serves'):s.phase==='toss'?tr('抛球','Toss'):
    q&&q.t<(s.table?.43:.84)&&q.t>-.05?(q.reachable?(q.fore?tr('正手','Forehand'):tr('反手','Backhand'))+
      (q.close?tr(' · 挥拍！',' · Swing!'):''):q.x*p.side>p.x*p.side?tr('往右移 →','Move right →'):tr('← 往左移','← Move left')):
      tr('第 '+s.hits+' 拍','Rally '+s.hits);
  const help=over?tr('点击再来一局','Play again'):padActive?tr('左摇杆移动 · A 挥拍','Left stick · A swing'):
    touchUI?tr('左右移动 · 上划挥拍','Move · Swipe up'):s.table?tr('移鼠标走位 · 按住向上挥 · 空格挥拍','Move mouse · Swipe up or Space'):
    tr('A / D 移动 · 点击或上划挥拍','A / D move · Click or swipe up');
  const say=chatter(m);
  for(const [id,text] of [['tcScore',score],['tcGames',games],['tcTip',status],['tcHelp',help],['tcTalk',say]]){
    const el=$(id);if(el.textContent!==text)el.textContent=text
  }
  $('tcTalk').hidden=!say;$('tcTip').classList.toggle('strike',!!q?.close&&q.reachable)
}
