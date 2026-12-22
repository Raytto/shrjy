const seatButtons=[];
function seatsOff(){for(const b of seatButtons)if(b&&b.owner){b.hidden=true;b.owner=null}}
function showSeats(q){
 const s=q.s;
 for(const a of s.team){
   const i=a.i;
   let b=seatButtons[i];
   const w=rules.world(s.c,a.u,a.v),p=projected(w.x,1.12,w.z);
   if(!rules.vacant(a)||!p.in){if(b)b.hidden=true;continue}
   if(!b){
     b=seatButtons[i]=document.createElement('button');b.type='button';
     b.className='beachVacancy';b.translate=false;b.dataset.slot=String(i);
     b.onclick=()=>{if(!b.hidden&&b.owner===current)invite(i)};
     document.body.append(b)
   }
   b.owner=q;b.hidden=false;b.style.left=Math.round(p.x)+'px';b.style.top=Math.round(p.y)+'px';
   const t=q.calls.get(i)>performance.now()?lang('正赶来…','On the way…'):
     (touchUI?'':padActive?'X  ':'F  ')+lang('＋ 叫路人','＋ Invite');
   if(b.textContent!==t)b.textContent=t
 }
}
function draw(){
 const time=performance.now();
 for(const c of sand){
   if(blip(camera.position,c)>91||!netOn(c))continue;
   const g=games.get(c.idx),mine=c===current?.c;
   if(!g){
     paintBall(c.x,groundAt(c.x,c.z,.28)+.155,c.z,.4);
     if(!current&&guard&&blip(player,c)<42)ringFloorCross(c);
     continue
   }
   const s=g.s,delta=Online.active?clamp((time-g.at)*.001,0,.15):0;
   for(const a of s.team){
     if(a.id!=null||s.open&&!a.bot)continue;
     const p=rules.world(s.c,a.u,a.v);
     personMesh({...p,y:0,a:a.i<2?PI+A:A,id:7350+s.c*4+a.i,variant:a.i+1,volley:a,
       hair:a.i%2?0x30201b:0x76462e,pants:0x17324b,skin:skins[a.i],
       speed:a.run,step:a.dist*2.6,tilt:0,palette:a.i<2?0x0cbcc0:0xff733d})
   }
   const b=s.ball;
   if(!b){
     const a=s.team[s.server],o=rules.world(s.c,a.u,a.v-.38*rules.sign(a.i));
     paintBall(o.x,1.48,o.z,.5);
   }else{
     const time=b.t+delta,q=rules.position(b,time),o=rules.world(s.c,q.u,q.v);
     const bounce=s.phase==='point'?.52*abs(sin(max(0,1.37-s.wait)*6.9))*max(0,s.wait/1.37):0;
     paintBall(o.x,q.y+bounce,o.z,time*6.467);
     if(mine){
       ring(o.x,.05,o.z,.17,0x805339,9);
       if(rules.visible(s,current.i,time)){
         const p=rules.world(s.c,b.u,b.v);
         ring(p.x,.066,p.z,rules.outer,0xffdb54,32,sim*.41);
         ring(p.x,.078,p.z,rules.inner,0x2cfcd8,16,-sim*.62);
         ring(p.x,.065,p.z,.1,0xfcfff8,6)
       }
     }
   }
   if(mine)ring(player.x,.095,player.z,.372,0xf8fff9,12,sim*.817)
 }
}
function hud(){
 if(!current||current.s.phase!=='waiting'||gate||director||mutedUI)seatsOff();
 if(!guard||vehicle||guard.ended||director||!sand.length||abs(player.x-sand[0].x)>119||gate)return;
 const q=current;
 if(!q){
   let n=0;
   for(const c of sand){
      if(blip(player,c)>32||!netOn(c))continue;
      const p=projected(c.x,1.119,c.z);
      if(p.in){
        const size=games.get(c.idx)?.s.team.filter(a=>a.id!=null).length||0;
        worldText(entry(c)?hint():lang('双人沙排','Beach 2v2')+(size?'  '+size+'/4':''),p.x,p.y-10,'#ffda7d',13);
        if(++n>=2)break
      }
   }
   return
 }
 const {s,i}=q,side=rules.side(i),mine=s.score===side,b=s.ball;
 if(s.phase==='waiting'&&!mutedUI)showSeats(q);
 const text=s.phase==='waiting'?lang('等球友入场，或逐个叫路人','Wait or invite one at a time'):
 s.win>=0?(s.win===side?lang('赢下比赛！','You won!'):lang('下次再战','Match over')):
 s.phase==='point'?(mine?lang('好球！我方得分','Point for us'):lang('对方得分','Point for them')):
 s.phase==='serve'?(s.server===i?lang('移动选方向 · 自动发球','Move to aim · Auto serve'):lang('移动准备接球','Get in position')):
 b.to!==side?(s.last===i&&s.quality===1?lang('漂亮反击！','Perfect return!'):lang('回到防守位置','Cover your side')):
 rules.visible(s,i,b.t)?lang('跑进内圈 · 自动回击','Reach the inner ring'):lang('看球预判落点','Read the flight');
 const w=W*.5,small=H<510,d=small?30:42;
 const title=lang('我方','Us')+'    '+s.pts[side]+'   –   '+s.pts[1-side]+'    '+lang('对方','Them');
 pen.save();
 pen.fillStyle='rgba(10,32,49,.9)';
 const width=small?224:264;
 pen.beginPath();pen.roundRect(w-width/2,d-22,width,small?73:85,13);pen.fill();
 pen.fillStyle='#49e4cb';pen.fillRect(w-width/2+15,d-8,6,12);
 pen.fillStyle='#ff9554';pen.fillRect(w+width/2-21,d-8,6,12);
 worldText(title,w,d,0===side?'#aaffee':'#ffd196',small?16:18);
 worldText(text,w,d+(small?19:23),'#fff3bf',small?12:14);
 const end=hint(),num=s.team.filter(a=>a.id!=null).length;
 const status=s.rally?s.rally+lang(' 次触球',' contacts'):s.open?(s.phase==='waiting'?lang('空位 ','Open ')+s.team.filter(rules.vacant).length:lang('自由赛','Open play')):lang('先到 7 分','First to 7');
 worldText(end+'   ·   '+status+'   ·   '+lang('玩家','Players')+' '+num+'/4',w,d+(small?44:57),'#d2e7f2',small?11:12);
 pen.restore()
}
