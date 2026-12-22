// The stall is a street job, independent of the public trial griddle.
// The scene is local. Only a confirmed handoff can change the wallet.
const CakeCart=(()=>{
 /* @include gameplay/cake-guests.js */
 /* @include gameplay/cake-art.js */
 /* @include gameplay/cake-panel.js */
 const times={setup:.88,wait:.86,walk:1.9,pour:.8,bake:3.84,fill:.78,fold:.82,give:1.06,leave:1.54,close:.76};
 const next={setup:'wait',wait:'walk',walk:'greet',pour:'bake',fill:'turn',fold:'serve'};
 let game=null;
 function show(s,phase){
   s.phase=phase;s.t=0;s.progress=0;s.tip='';s.choice=0;
   if(phase==='ready'||phase==='pour'){s.heat=0;s.filling=-1}
   if(phase==='pour'){hiss(750,3230,.7,.148);hiss(8600,3530,1.4,.062,.49,true)}
   if(phase==='walk'){tone(752,651,.22,.06);tone(933,848,.26,.055,'sine',.15)}
   if(phase==='turn'||phase==='order')tone(577,824,.103,.07);
   if(phase==='fold'){
     tone(1586,1092,.086,.085,'triangle');tone(1846,1003,.118,.067,'triangle',.29);
     hiss(1200,520,.155,.184,.36)
   }
   if(phase==='fill')hiss(940,555,.4,.17,.14);
   if(phase==='give')hiss(2400,1140,.17,.074,.56);
   if(phase==='setup'||phase==='close')sfx('place',.37);
   if(phase==='paid')sfx('chime',.44);
   if(phase==='burn')hiss(4730,718,.45,.13);
   paint(s)
 }
 function open(site){
   const s=game={site,guard,player,local:Online.solo,home:{x:player.x,y:player.y,z:player.z},anim:0,id:'',look:0,order:0,
     filling:-1,heat:0,count:0,waitFor:'',retry:'',tip:'',last:null,progress:0,phase:'pack',t:0};
   bootSound();openSheet('cake',frameHTML());bind(s);
   show(s,'pack');reflectDirty=true;viewCamera(.016)
 }
 function clear(){
   game=null;
   if(gate!=='cake')return;
   closeSheet();cool=max(.21,cool);reflectDirty=true;viewCamera(.016)
 }
 function close(s){
   if(s!==game||s.phase==='close')return;
   if(!s.local&&s.id&&!s.waitFor&&Online.connected)Online.lifeSend('cake',{id:s.id,cmd:'close'});
   if(s.phase==='pack'||s.phase==='fault'){clear();return}
   show(s,'close')
 }
 if(typeof MiniExit!=='undefined')MiniExit.bind('cake',()=>{
   const s=game;
   return s&&s.phase!=='close'&&{title:['收起蛋烘糕摊？','Close the cake stall?'],
     valid:()=>game===s&&s.phase!=='close',leave:()=>close(s)}
 });
 function send(s,cmd){
   if(s!==game||s.waitFor)return;
   if(s.local){
     if(s.local!==Online.solo||s.guard!==guard||!s.local.hp||vehicle||gate!=='cake')return clear();
     // act() checks the chosen filling and the same bake window in both
     // modes. Advancement is synchronous so a second tap cannot pay twice.
     const fresh=cmd==='start'||cmd==='next';
     if(cmd==='give'&&(s.phase!=='give'||!Online.spendSolo(-5,'摆摊 · 蛋烘糕')))return show(s,'fault');
     const draw=(key,n,last)=>{
       if(!s[key]?.length)s[key]=Array.from({length:n},(_,i)=>i);
       const pool=s[key],i=floor(Math.random()*pool.length);
       return pool.splice(pool.length>1&&pool[i]===last?(i+1)%pool.length:i,1)[0]
     };
     s.waitFor=cmd;
     return confirm({action:'cake',cake:{id:'solo-'+s.count,count:s.count+(cmd==='give'?1:0),
       flavour:fresh?draw('stock',6,s.order):s.order,guest:fresh?draw('lineup',24,s.look):s.look,
       step:fresh?'queue':cmd==='give'?'paid':cmd==='redo'?'retry':cmd}})
   }
   if(!Online.lifeSend('cake',{cmd,id:s.id,flavour:s.order})){
     s.tip=say('暂时连不上，等会儿再试。','Check the connection and try again.');
     s.retry=cmd
   }else{s.waitFor=cmd;s.retry='';s.tip=''}
   paint(s)
 }
 function confirm(m){
   const s=game;if(!s||gate!=='cake'||s.phase==='close')return;
   const v=m.cake,cmd=s.waitFor;s.waitFor='';s.retry='';
   if(!v){
     show(s,'fault');s.tip=UI.text(m.text||'摊位已更新，请重新核对订单');paint(s);return
   }
   if(m.action==='error'){
     if(v.id!==s.id||!cmd){show(s,'fault')}
     else s.retry=cmd;
     s.tip=UI.text(m.text);paint(s);return
   }
   // A sync following a lost acknowledgement returns the server's
   // current stage. It must not send the payment command a second time.
   const first=!s.id;
   s.id=v.id;s.count=v.count;s.order=v.flavour;s.look=v.guest;
   if(v.step==='queue'){
     if(!first&&cmd!=='next'&&cmd!=='start'){show(s,'ready');return}
     s.filling=-1;s.heat=0;
     const k=s.order,j=1+s.look%2;
     s.choices=[k,(k+j)%6,(k+3+s.look%3)%6];
     const rotation=(s.look+2*k+s.count)%3;
     s.choices.push(...s.choices.splice(0,rotation));
     show(s,first?'setup':'wait')
   }else if(v.step==='pour'){
     if(cmd==='redo'||cmd==='fill'){show(s,'burn');return}
     show(s,'pour')
   }else if(v.step==='retry'){
     show(s,cmd==='redo'?'ready':'burn')
   }else if(v.step==='fill'){s.filling=s.order;show(s,'fill')}
   else if(v.step==='fold')show(s,'fold');
   else if(v.step==='paid')show(s,'paid')
 }
 function act(s,cmd,index=0){
   if(s!==game||gate!=='cake')return;
   if(cmd==='close'){close(s);return}
   if(s.waitFor||s.phase==='close')return;
   if(s.retry){if(cmd==='retry')send(s,s.retry);return}
   if(s.phase==='pack'&&cmd==='start')send(s,'start');
   else if(s.phase==='greet'&&cmd==='order')show(s,'order');
   else if(s.phase==='order'&&cmd==='pick'){
     if(s.choices[index]!==s.order){
       s.tip=say('等哈，我要的是','Wait, I ordered ')+taste(s.order)+say('。','.');
       s.choice=index;paint(s);tone(278,193,.13,.064);return
     }
     show(s,'ready')
   }else if(s.phase==='ready'&&cmd==='pour')send(s,'pour');
   else if(s.phase==='bake'&&cmd==='fill'){
     if(s.t<2){s.tip=say('还在冒泡，再等一下。','Still bubbling. Give it a moment.');note(s);return}
     if(s.t>3.45){show(s,'burn');return}
     send(s,'fill')
   }else if(s.phase==='burn'&&cmd==='redo')send(s,'redo');
   else if(s.phase==='turn'&&cmd==='fold')send(s,'fold');
   else if(s.phase==='serve'&&cmd==='give')show(s,'give');
   else if(s.phase==='paid'&&cmd==='next')show(s,'leave')
 }
 function tick(dt){
   const s=game;if(!s)return;
   const user=s.local?Online.solo:Online.me;
   if(gate!=='cake'||!user||s.local&&user!==s.local||guard!==s.guard||s.player!==player||vehicle||
      !user.hp||user.activity||blip(player,s.home)>2.51||abs(player.y-s.home.y)>1.15){
      clear();return
   }
   if(!s.local&&!Online.connected&&s.phase!=='close'){
     if(s.phase!=='fault'){s.waitFor=s.retry='';show(s,'fault')}
     return
   }
   if(typeof MiniExit!=='undefined'&&MiniExit.active('cake'))return;
   s.anim+=dt;
   if((s.waitFor||s.retry)&&s.phase!=='close')return;
   const len=times[s.phase];
   s.t+=dt;
   if(!len)return;
   s.progress=clamp(s.t/len);
   if(s.phase==='bake'){
     s.heat=s.progress;
     if(s.t>=2&&s.t-dt<2){s.tip='';tone(705,912,.127,.089);hiss(3750,2510,.256,.1)}
     meter(s)
   }
   if(s.t<len)return;
   if(next[s.phase])show(s,next[s.phase]);
   else if(s.phase==='bake')show(s,'burn');
   else if(s.phase==='give')send(s,'give');
   else if(s.phase==='leave')send(s,'next');
   else if(s.phase==='close')clear()
 }
 function choose(d){
   const s=game;if(!s||s.phase!=='order')return;
   s.choice=(s.choice+3+d)%3;mark(s)
 }
 function primary(){
   const s=game;if(!s)return;
   const btn=$('cakeBar').querySelectorAll('button:not(:disabled)')[s.choice];
   if(btn)btn.click()
 }
 function pad(tap,step){
   if(!game)return;
   if(tap(1)||tap(9))close(game);
   else if(tap(0))primary();
   else if(step)choose(step==='Left'||step==='Up'?-1:1)
 }
 function key(e){
   if(gate!=='cake'||!game)return false;
   const k=e.code;
   if(e.metaKey||e.ctrlKey||e.altKey)return false;
   if(k==='Tab')return true;
   e.preventDefault();e.stopImmediatePropagation();
   if(e.repeat)return true;
   if(k==='Escape'||k==='KeyP')close(game);
   else if(k==='Enter'&&document.activeElement?.closest('#cakeStage button'))document.activeElement.click();
   else if(k==='KeyE'||k==='Space'||k==='Enter')primary();
   else if(['KeyA','ArrowLeft','ArrowUp'].includes(k))choose(-1);
   else if(['KeyD','ArrowRight','ArrowDown'].includes(k))choose(1);
   else if(/^Digit[123]$/.test(k))act(game,'pick',Number(k[5])-1);
   return true
 }
 return {open,confirm,tick,key,pad,drawShop:CakeArt.shop,
   draw(){if(game&&gate==='cake')CakeArt.draw(game)},
   eye(dt){return game&&gate==='cake'&&CakeArt.eye(game,dt)},
   busy(x,z,r){return !!game&&hypot(x-game.site.x,z-game.site.z)<r+5.4}}
})();
