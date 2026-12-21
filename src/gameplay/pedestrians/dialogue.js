 // A single pre-existing speech bubble, with a pause between the lines.
 // An invitation, rescue or other gameplay message immediately wins the slot.
 const chat=[
   ['老板说今天就改一行。','哪行？下班时间那行？'],
   ['今天能提测吗？','能提，别测。'],
   ['改完了吗？','嗯，文件名改成最终版了。'],
   ['环球中心能装下多少人？','我们群里的人，除了正在输入的。'],
   ['一会儿去哪吃？','跟着工牌走，排最长的那家。'],
   ['这只熊猫有编制吗？','它有固定工位。'],
   ['你把闹钟调到几点了？','从七点半，每五分钟一个。'],
   ['这版终于能下班了吗？','你先别问，把电脑合上。'],
   ['锦江边的晚霞巴适得很。','走嘛，去桥上吹会儿风。'],
   ['我给需求文档加了个目录。','目录也能搜吗？'],
   ['咖啡还是老样子？','今天少一份冰，多一份觉。'],
   ['那个问题又复现了。','先等一哈，我开个录屏。'],
   ['地铁口怎么走？','跟着蓝色的牌子走嘛。'],
   ['等下去哪儿吃？','你上次说的那家小面。'],
   ['这个光刚刚好。','你拍吧，我帮你挡一下。']
 ];
 const d4Chat=[
   ['你的工牌呢？','借给咖啡了。它先到的。'],
   ['老板说今天就改一行。','哪行？下班时间那行？'],
   ['你也在等电梯下班？','不，我在等老板先走。']
 ];
 const shaken=['我就改了一行 CSS 啊！','这个需求，真落地了。','糟了，忘按录像了！','必现。我就不复现了哈。','消防演练没说要动真格的！','楼塌了，居家办公哈！','地址没了，餐放哪儿？','我奶泡都吓散了！','啥子动静？午休结束了？'];
 const calm=['总算安静了。','还好，东西没掉。','缓口气，再赶路。','刚才多亏你提醒。'];
 const viewOK=n=>{
    if(abs(n.y-player.y)>2.87||square(n,player)>18.5**2)return false;
    const p=projected(n.x,n.y+2.91,n.z);
    if(!p.in||abs(p.x-W*.5)>.397*W||p.y<H*.218||p.y>H*.727||
       abs(p.x-W*.5)<min(W*.21,115)&&abs(p.y-H*.5)<.071*H)return false;
    const d=V(n.x,n.y+1.48,n.z).sub(camera.position),l=d.length();
    return l>2.5&&scanRay(camera.position,d.normalize(),l,false).d>=l-.61
 };
 function radio(){
    return !gate&&!paused&&!player.fly&&!player.swim&&!director&&!viewer&&!mutedUI&&!race&&!vehicle&&!guard.ended&&!guard.alarmTime&&!playing(guard)&&
      !(typeof CityLife!=='undefined'&&CityLife.occupied?.())
 }
 function voice(n,line,d=2.26){
    say(n,line,d);locals.quote=line;locals.who=n;locals.lead=sim;
    n.stayQuiet=max(n.stayQuiet||0,sim+13);locals.talk=max(locals.talk,6.2);
    n.rn.chat=sim+11.3;n.rn.said=line;n.rn.ownUntil=now+d
 }
 function lineOfSight(a,b,rim=false){
    const from=V(a.x,a.y+1.42,a.z),d=V(b.x,rim?a.y+1.07:b.y+1.4,b.z).sub(from),l=d.length();
    return scanRay(from,d.normalize(),l,false).d>l-.32
 }
 function exchange(){
    if(reply){
       const {a,b,stateA,stateB,at,line}=reply;
       if(a.rn!==stateA||b.rn!==stateB||sayWho!==a||!free(a)||!free(b)||!radio()||
          a.rn.act!=='chat'||b.rn.act!=='listen'||a.rn.alarm>sim||b.rn.alarm>sim){reply=null;return}
       if(sim<at||now<talkEnd+.27)return;
       if(viewOK(b)){
          pose(a,'listen',2.18,b);pose(b,'chat',2.22,a);voice(b,line,2.05)
       }
       reply=null;return
    }
    if(chatAt>sim||now<talkEnd+1.7||!radio())return;
    chatAt=sim+1.21;
    let speakerA=null,listener=null,lines=null,rank=1e6;
    for(const n of nearby){
       const r=n.rn;
       if(!free(n)||r.chat>sim||r.alarm>sim||square(n,player)>18.5**2)continue;
       if(r.share>sim){
          const line=r.say;
          if(line&&viewOK(n)){
             voice(n,line);r.share=0;chatAt=sim+6;return
          }
       }
       const first=n.id===8&&r.act==='photo'&&sim<resetAt+5.5;
       if(n.stayQuiet>sim||r.act&&!first||n.wave||n.look||r.wary>sim||inWay(n))continue;
       for(const u of nearby){
          if(n===u||!free(u)||u.stayQuiet>sim||u.rn.chat>sim||u.rn.wary>sim||u.rn.act||u.wave||u.look)continue;
          const d=square(n,u),intro=n.id===8&&u.id===0&&sim<resetAt+6.3;
          if(d<1.42**2||d>(intro?6.15:4.1)**2||abs(n.y-u.y)>.49||inWay(u))continue;
          const v=intro?-1:square(n,player)+d*1.8;
          if(v>=rank||!viewOK(n)||!lineOfSight(n,u))continue;
          speakerA=n;listener=u;rank=v;
          lines=intro||n.x< -148&&n.x> -172&&abs(n.z-191)<23&&sim<resetAt+9?d4Chat[inGameTime()<11?0:inGameTime()<17?1:2]:
             chat[(story*5+(n.role*3+u.role)+floor(inGameTime()/3))%chat.length]
       }
    }
    if(!speakerA)return;
    const a=speakerA,b=listener;
    story++;chatAt=sim+14.9+story%4;
    pose(a,'chat',3.06,b);pose(b,'listen',3.06,a);
    const ask=rank>=0&&/你|帮我|走嘛|吃啥|怎么走|哪儿|一会儿/.test(lines[0]);
    voice(a,ask?NeighTalk.exchange([lines[0],'',lines[1]],a,b)[0]:lines[0],2.21);
    b.stayQuiet=max(sim+8,b.stayQuiet||0);b.rn.chat=sim+11.3;
    reply={a,b,stateA:a.rn,stateB:b.rn,at:sim+2.52,line:lines[1]}
 }
 function share(r,line,d=4){
    r.say=line;r.share=sim+d
 }
