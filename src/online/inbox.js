const letters=[
 {id:'kart',sender:'十陵 · 超音速卡丁车场',topic:'卡丁车',art:'race',preview:'新赛道开张，老板已经套了我两圈。',body:'新赛道开张！三圈，七台车，等你一个。老板已经套了我两圈，我还在看免责协议。',action:'在地图上标记赛场'},
 {id:'fish',sender:'锦江钓友群',topic:'河钓',symbol:'钓',tone:'#189ed6,#134ca2',preview:'有人在河里钓出了一张麻将桌。',body:'马蹄莲桥那边有人钓出了一张麻将桌。老板说，鱼可以放生，桌子给他留起。',action:'标记钓点'},
 {id:'hunt',sender:'软件园悬赏中心',topic:'悬赏',art:'boss',preview:'D 区绿道有动静，首领带了帮手。',body:'D 区绿道出没了一队异兽。它们现在还不知道你在哪儿。先看清赏金和掉落，再决定要不要走近。',title:'世界 Boss',detail:'查看 LV1–6 和游荡怪',action:'查看怪物地图'},
 {id:'home',sender:'蓉城看房团',topic:'找房',art:'homes',preview:'预算四十万，能不能买到顶楼？能。',body:'抚琴的老小区也有顶楼。想住得再高点，就来金融城看看。想省脚力，约个中介带你逛一圈。',title:'我的房子',detail:'中介带看 · 先看房，再决定',photo:'flat3',action:'打开在售房源'},
 {id:'pool',sender:'乐狗西厅球友会',topic:'台球',symbol:'8',tone:'#495970,#0a1021',preview:'一号桌空了。最后一杆，打了半个小时。',body:'说好打完这杆就回去。现在一号桌空了，白球进了三次，需求还没进排期。来不来？',action:'标记一号球桌'},
 {id:'tea',sender:'浣溪茶府',topic:'茶馆',symbol:'茶',tone:'#5ab97d,#006556',preview:'开业了！左边打麻将，右边斗地主。',body:'天府三街新店开张，进门左边血战到底，右边斗地主。今天开会的包间名叫「在路上」。',action:'标记茶府'},
 {id:'hire',sender:'蓉城营销招聘',topic:'招聘',art:'sell',preview:'每通 5 元。电话费公司出，尴尬自己扛。',body:'居家办公，名单现成。每打完一通挣 5 元。电话费公司出，尴尬自己扛。个人手机欠费也能用公司专线。',title:'电话销售',detail:'找工作 · 完成通话 +¥5',action:'打开公司专线'},
 {id:'gp',sender:'天府车友会',topic:'赛车',symbol:'GP',tone:'#ff8e51,#c32a26',preview:'3.264 公里，19 个弯，来跑两圈。',body:'天府国际赛道还差一位车手。两圈，八台车。在车友会报名，发车时直接到起点。',action:'标记天府赛场'}
]

const visibleLetter=m=>!!m;
// A live street thread has no catalogue index or permanent read bit.
let siegeLetter=null,feedbackUnread=0;
const unreadCount=()=>cityMail.count()+(siegeLetter?.unread?1:0)+feedbackUnread;
function mailIcon(m){
 if(m.art)return face(m.art);
 return '<span class="ios-avatar" style="background:linear-gradient(140deg,'+m.tone+')">'+m.symbol+'</span>'
}
function mailStamp(d){
 return d?.minute==null?'':String(Math.floor(d.minute/60)).padStart(2,'0')+':'+String(d.minute%60).padStart(2,'0')
}
function groupInvitation(open=false){
 const en=globalThis.parkLanguage?.en;
 const subject=en?'Join our new WeChat group':'加入新建的微信玩家群';
 const text=en?'Scan to join us! We’d love your feedback, suggestions and wildest ideas.':'扫码进群，一起聊聊天府 GTA！欢迎提出反馈和建议，也欢迎分享你的脑洞。';
 if(!open)return '<button type="button" class="ios-thread" data-thread="group">'+
   '<i class="ios-new"'+(cityMail.group==='read'?' hidden':'')+'></i>'+face('feedback')+
   '<span><strong>'+subject+'</strong><small>'+text+'</small></span></button>';
 cityMail.readGroup();
 phone(en?'Tianfu GTA':'天府 GTA','<div class="ios-letter" id="groupLetter"><strong>'+subject+'</strong>'+
   '<img class="playerGroupQr" alt="微信玩家群二维码">'+
   '<div class="ios-bubble">'+text+'</div></div>',()=>messages());
 $('groupLetter').querySelector('img').src=playerGroupQr
}
function messages(events=false){
 const post=cityMail.delivered();
 const group=!events&&cityMail.group;
 const picks=(events?letters.map((_,i)=>({i})):post).filter(d=>letters[d.i]&&visibleLetter(letters[d.i]));
 const el=phone(events?'同城活动':'信息','<div class="ios-inbox">'+
  '<div class="ios-inboxhead"><b>'+(events?'周末有空吗？':'收件箱')+'</b><span>'+(events?'地图速达':unreadCount()+' 条未读')+'</span></div>'+
  (siegeLetter?.row()||'')+(group&&group!=='read'?groupInvitation():'')+(events?'':'<div id="feedbackMail"></div>')+
  (events?'<button type="button" class="ios-thread" data-saturday><span class="ios-avatar" style="background:#bc4935">六</span><span>'+
   (globalThis.parkLanguage?.en?'<strong>Take Saturday Back</strong><time>City</time><small>Truck chase · Twin Towers · Street games</small>':
   '<strong>把星期六抢回来</strong><time>同城</time><small>追调休车 · 双塔开奖 · 街头偶遇</small>')+'</span></button>':'')+
  (picks.length||siegeLetter||group?'':'<p class="sms-empty">还没有新短信。<br>附近有活动时会收到消息。</p>')+
  picks.map(d=>{
    const m=letters[d.i];
    return '<button class="ios-thread" type="button" data-thread="'+m.id+'">'+
     '<i class="ios-new"'+(events||cityMail.seen(d.i)?' hidden':'')+'></i>'+mailIcon(m)+
     '<span><strong>'+m.sender+'</strong><time>'+mailStamp(d)+'</time><small>'+esc(mailPreview(m))+'</small></span></button>'
  }).join('')+(group==='read'?groupInvitation():'')+(events?'':'<button type="button" class="sms-catalog">浏览全部活动</button>'+
   '<button type="button" id="smsCompose" class="onBtn primary">写短信</button>')+'</div>',events&&title==='信息'?()=>messages():null);
 if(!events&&typeof phoneFeedback!=='undefined')phoneFeedback.inbox();
 el.onclick=e=>{
   if(e.target.closest('#smsCompose'))return phoneFeedback.open(()=>messages(),'write');
   if(e.target.closest('#feedbackOlder'))return phoneFeedback.inbox(true);
   if(e.target.closest('[data-saturday]'))return Saturday.open(()=>messages(true));
   if(e.target.closest('.sms-catalog'))return messages(true);
   const id=e.target.closest('[data-thread]')?.dataset.thread;
   if(id)thread(id,events)
 }
}
function thread(id,events){
 if(id==='group'&&cityMail.group)return groupInvitation(true);
 if(id==='siege')return siegeLetter?.open(events);
 if(id.startsWith('feedback:'))return phoneFeedback.thread(id);
 const i=letters.findIndex(m=>m.id===id),m=letters[i];if(!m||!visibleLetter(m))return;
 const d=cityMail.delivered().find(s=>s.i===i);
 if(d&&!cityMail.seen(i)){
   if(!me||send({t:'life.read',i}))cityMail.mark(i);
   updateLip(true)
 }
 const special=id==='sat';
 const app=m.job||({hire:'sell',hunt:'boss',home:'buyHome',sat:'weekend'})[id];
 const action=app?'前往 · 跟随箭头':m.action;
 const detail=special?'追上调休车，送回星期六':id==='home'?'购物 → 买房 → 查看房源':
   app?(window.parkLanguage.en?'Jobs → '+UI.text(apps[screens[app]||app][0]):'赚钱 → '+apps[screens[app]||app][0]):'直接打开地图，选择出行方式';
 phone(m.sender,
  '<div class="ios-letter">'+mailIcon(m)+'<small>'+(mailStamp(d)||m.topic)+'</small><div class="ios-bubble">'+m.body+'</div>'+
  '<button type="button" id="iosLink" data-link="'+id+'"><small>'+m.topic+'</small><strong>'+(m.title||m.sender)+'</strong>'+
  '<span>'+detail+'</span><b>'+action+'　›</b></button></div>',()=>messages(events));
 $('iosLink').onclick=()=>{
   if(app)return mailGuide.start(app);
   cityMail.map(m,d)
 }
}
