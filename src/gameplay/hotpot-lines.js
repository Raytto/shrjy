// Shopkeepers from the restaurant and cart share a voice. On a park
// blanket the neighbour who brought the stove takes over.
const potMenu={
 tripe:['毛肚','Tripe'],beef:['肥牛','Fatty beef'],
 1:['香油','Sesame oil'],2:['香菜','Cilantro'],4:['蚝油','Oyster sauce'],
 raw:['还生','Raw'],tender:['刚好！','Tender!'],tough:['涮老了','Tough'],
 badge:['七上八下','Seven up, eight down'],
 paired:['油碟合拍','Perfect pairing']
};
const potName=k=>lang(...potMenu[k]);
function recipe(q){
 const names=[1,2,4].filter(i=>q.sauce&i).map(potName);
 return names.join(lang('、',', '))||lang('原味','Plain')
}
function potReview(last){
 if(last.badge)return lang('七上八下，隔壁桌都在跟你学！','Eight dips! The next table is taking notes.');
 if(last.mark==='raw')return lang('这片还生，搁一边。再来！','Still raw. Set that one aside.');
 if(last.mark==='tough')return last.food==='beef'?
   lang('这肥牛，嚼起像在练下巴。','That beef gave my jaw a workout.'):
   lang('这一口怕是要嚼到下班哟。','We’ll be chewing until closing time.');
 if(last.paired)return last.food==='beef'?
   lang('香油加蚝油，这口牛肉滑得很！','Sesame and oyster sauce, silky beef!'):
   lang('香菜香油，毛肚脆得能打拍子！','Sesame, cilantro and a crackly crunch!');
 return last.food==='beef'?lang('轻轻一抿，肉香全出来咯！','Soft beef with a rich, savoury finish.'):
   lang('咔嚓！脆得隔壁桌都听到了。','They heard that crunch next door!')
}
function potCue(q,picnic,pad,touch){
 const last=q.plate.at(-1),beef=q.food==='beef',grade=Scald.grade(q),green=grade==='tender';
 const host=picnic?lang('街坊说','Neighbour'):lang('老板说','Host');
 const now=potName(grade),sauce=recipe(q),badge=Scald.secret(q);
 const resume=lang('继续','Resume'),lift=lang('提起','Lift');
 const eat=lang('吃掉','Eat'),again=lang('再涮','Dip again');
 const tip=lang('游戏火候仅供娱乐，现实食材请煮熟。','Game timing only. Cook real food thoroughly.');
 const match=Scald.match(q);
 const feedback=()=>[last.badge?potName('badge'):potName(last.mark),potReview(last)];
 if(q.pause)return [lang('玩法 · 已暂停','How to play · Paused'),'',resume,'',tip];
 switch(q.phase){
   case 'ready':{
     const hint=beef?lang('肥牛慢点涮，香油加蚝油最配。','Beef takes longer. Try sesame and oyster sauce.'):
       picnic?lang('我带了小锅，你来涮！香菜油碟要得不？','I brought the stove. Fancy some cilantro?'):
       lang('毛肚七上八下，配香菜香油，巴适！','Try eight dips with sesame and cilantro.');
     const prior=last&&last.food===q.food?feedback():[host,hint];
     return [...prior,lang('下锅','Dip'),'',lang('按住下锅，绿格松开 · 也可点两次','Hold, release in green or tap twice')]
   }
   case 'dip':{
     const title=green?lang('捞！','Lift now!'):grade==='tough'?lang('老咯！','Getting tough!'):host;
     const line=green?badge?lang('这筷子有功夫！','That’s the trick!'):
       beef?lang('肉卷舒展了，正嫩！','Just right. Look at that curl!'):lang('脆嫩就在这格！','Catch that crunch!'):
       grade==='tough'?lang('再涮就能当鞋垫咯！','A little more and it’ll be leather!'):
       beef?lang('别急，牛肉比毛肚多涮一会儿。','Give the beef a little longer.'):
       lang('反复涮一涮，七上八下有彩蛋。','Lift and dip again. Eight dips unlock a bonus.');
     const steer=pad?lang('左摇杆摆筷','Stir with stick'):touch?lang('拖动摆筷','Drag to stir'):lang('拖动或方向键摆筷','Drag or use arrows');
     return [title,line,lift,'',steer+' · '+(q.held?lang('绿格松开','Release in green'):lang('绿格再点','Tap in green'))]
   }
   case 'lift':
     if(grade==='raw')return [now,q.dips<2?lang('才打个照面嗦？再下锅！','Barely a hello! Back in the pot.'):
       lang('这口还得涮，莫慌哈。','Not yet. One more dip!'),again,lang('换片','Skip'),
       lang('仍需加热 · 可反复提起、下锅','Dip again to build heat')];
     return [badge?potName('badge')+' +25':now,
       badge?lang('提七回、下八回，脆得很！','Seven lifts between eight dips!'):
       green?match?lang('火候正好，油碟也配齐了！','Right on time, with the perfect sauce!'):
         lang('好火候！蘸点啥子呢？','Just right. Which sauce?'):
         lang('好有嚼劲，牙齿准备好没？','Plenty of chew. Ready for it?'),
       q.sauce?lang('蘸油碟','Dip in sauce'):lang('吃原味','Eat plain'),
       green?again:'',sauce+(green&&match?' · '+potName('paired')+' +5':'')]
   case 'sauce':return [host,lang('油碟打个转，裹一层香。','Swirl it once to coat both sides.'),lang('蘸一蘸','Coating'),'',sauce];
   case 'taste':return [now,lang('稳住，别落回锅里哈！','Steady. Don’t drop it back in!'),eat,'',sauce];
   case 'eat':return [now,beef?lang('啊呜！','Mmm!'):lang('咔嚓！','Crunch!'),lang('开吃','Eating'),'',sauce];
   case 'discard':return [now,lang('先放一边，换片新的。','Leave that one. Try a fresh slice.'),lang('换片','Skip'),'',lang('没入口 · 不计分','Not eaten · No points')];
   case 'serve':return [...feedback(),'+'+last.score,'',last.paired?potName('paired')+' +5':potName(last.food)];
   case 'done':{
     const perfect=q.marks.filter(k=>k==='tender').length;
     const text=q.plate.some(p=>p.badge)?lang('筷法宗师 · 七上八下','Chopstick master · Eight dips'):
       perfect===3?lang('三片都嫩，下回你掌勺！','Three perfect bites. Next time, you’re the chef!'):
       perfect?lang('给你留张凳子，下盘再比！','I’ll save you a stool for the rematch!'):
         lang('火锅没跑，慢慢练哈。','The broth is still bubbling. Try again!');
     return [lang('脆嫩 ','Tender ')+perfect+' / 3',text,lang('再来一盘','Again'),'',tip]
   }
 }
}
