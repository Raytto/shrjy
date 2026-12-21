// A north-up tactical view. Clicking a marker only steers the compass and the
// initial facing on jump. It cannot change the avatar's world coordinates.
const districtsAir=[[-477,-1051,'A'],[-464,-502,'B'],[-403,31,'C'],[-147,143,'D'],[-640,211,'E']];
let projection=null,wasAir=false;
function init(){
 if(ui)return;
 const root=document.createElement('aside');
 root.id='parkFlight';root.hidden=true;
 root.innerHTML='<div class="pfTint"></div>'+
 '<section class="pfBar"><div><i></i><b id="pfAlive"></b><small id="pfTotal"></small></div><span id="pfPhase"></span><strong id="pfCountdown"></strong></section>'+
 '<div class="pfGuide"><b id="pfWarning"></b><span id="pfRoute"><i id="pfArrow">↑</i><em id="pfDistance"></em></span></div>'+
 '<section id="pfBoard"><div class="pfLabel"><span id="pfPlace">天府软件园</span><b id="pfAlt"></b></div><h2 id="pfTitle"></h2><p id="pfGuideText"></p><button type="button" id="pfJump"></button></section>'+
 '<button type="button" id="pfShade" aria-label="收起战术地图"></button>'+
 '<section id="pfChart"><header><span>天府软件园</span><span>吃鸡战场</span></header><canvas id="pfMap" width="640" height="640" tabindex="0" aria-label="打开地图并标记位置" role="button"></canvas>'+
 '<div id="pfMapHint"></div><div id="pfMapTips">点选落点或目的地，跟随金色箭头前进</div>'+
 '<footer><button type="button" id="pfRemove">清除标记</button><button type="button" id="pfClose">收起地图</button></footer></section>';
 document.body.appendChild(root);
 ui={root};
 for(const n of ['Alive','Total','Phase','Countdown','Warning','Route','Arrow','Distance','Board','Place','Alt','Title','GuideText','Jump','Shade','Chart','Map','MapTips','MapHint','Remove','Close'])ui[n]=$('pf'+n);
 radar=UI.canvas(ui.Map.getContext('2d'));
 ui.Shade.onclick=ui.Close.onclick=()=>toggleMap(false);
 ui.Remove.onclick=()=>{marked=null;lastRadar=0;toggleMap(false)};
 ui.Jump.onclick=()=>{ui.Jump.blur();action()};
 ui.Map.addEventListener('click',choose);
 ui.Map.addEventListener('keydown',e=>{
   if(e.code==='Enter'){e.preventDefault();toggleMap(!expanded)}
 });
 addEventListener('keyup',e=>held.delete(e.code),true);
 addEventListener('blur',()=>held.clear())
}
function toggleMap(value,restore=true){
 if(expanded===value||!ui)return;
 expanded=value;lastRadar=0;
 document.body.classList.toggle('parkPlan',value);
 if(value){
   held.clear();cancelInput();hadLook=mouseMode&&!freeCursor&&!padActive&&!touchUI;
   if(hadLook)leaveLook(true);
   ui.Map.focus({preventScroll:true})
 }else{
   ui.Map.blur();
   if(restore&&hadLook&&!paused&&!gate&&!document.hidden)playMouse(true);
   hadLook=false
 }
 if(route&&zone&&Online.me)paintRadar(at(),local(),circle(at()))
}
function choose(e){
 if(!expanded){toggleMap(true);return}
 if(!projection)return;
 const b=ui.Map.getBoundingClientRect(),{x,z,s}=projection;
 const X=x+((e.clientX-b.left)/b.width-.5)*640/s,Z=z+((e.clientY-b.top)/b.height-.5)*640/s;
 if(hypot(X-park.x,Z-park.z)>park.r){
   ui.MapTips.textContent='请选在初始安全区内';
   return
 }
 marked={x:round(X),z:round(Z)};
 if(local()?.jump!=null)player.a=atan2(X-player.x,player.z-Z);
 ui.MapTips.textContent='点选落点或目的地，跟随金色箭头前进';
 lastRadar=0;toggleMap(false)
}
function key(e){
 if(!route||gate||paused||!Online.me)return false;
 const k=e.code;
 if(k==='KeyM'||expanded&&k==='Escape'){
   if(!e.repeat)toggleMap(!expanded);
   return true
 }
 if(expanded&&['Space','KeyF','KeyE'].includes(k)&&local()){
   if(!e.repeat){toggleMap(false);action()}
   return true
 }
 if(expanded)return true;
 if(!local())return false;
 if(k==='KeyW'||k==='KeyS'||k==='KeyA'||k==='KeyD'){
   held.add(k);return false
 }
 if(!['Space','KeyF','KeyE'].includes(k))return false;
 if(!e.repeat)action();return true
}
function paintRadar(t,row,c){
 lastRadar=t;
 const g=radar,localMap=!expanded&&!row;
 const centre=localMap?player:park;
 const s=localMap?clamp(290/(c.r+25),1.03,3.2):.337;
 projection={x:centre.x,z:centre.z,s};
 const X=x=>320+(x-centre.x)*s,Z=z=>320+(z-centre.z)*s;
 const wide=expanded||!!row;
 const line=expanded?2.8:5.7;
 const title=(label,x,z,color,size,weight=800)=>{
   g.font=weight+' '+size+'px "Microsoft Yahei", sans-serif';g.textAlign='center';g.textBaseline='middle';
   g.strokeStyle='#04121c';g.lineWidth=expanded?4:8;
   g.strokeText(label,x,z);g.fillStyle=color;g.fillText(label,x,z)
 };
 g.clearRect(0,0,640,640);g.fillStyle='#153342';g.fillRect(0,0,640,640);
 g.save();g.translate(320,320);g.scale(s,s);g.translate(-centre.x,-centre.z);
 CityChart.draw(g,centre.x,centre.z,320/s,320/s,s);
 g.restore();g.fillStyle='#051d32a4';g.fillRect(0,0,640,640);
 if(wide){
   g.beginPath();g.strokeStyle='#b5ffff21';g.lineWidth=1.35;
   for(let i=1;i<8;i++){
     g.moveTo(i*80,0);g.lineTo(i*80,640);g.moveTo(0,i*80);g.lineTo(640,i*80)
   }
   g.stroke()
 }
 g.beginPath();g.rect(0,0,640,640);g.arc(X(c.x),Z(c.z),max(.02,c.r*s),0,TAU);
 g.fillStyle='#614add65';g.fill('evenodd');
 function drawCircle(q,stroke,dashes){
   g.setLineDash(dashes);g.beginPath();g.arc(X(q.x),Z(q.z),q.r*s,0,TAU);
   g.strokeStyle=stroke;g.lineWidth=line;g.stroke();g.setLineDash([])
 }
 drawCircle(c,'#a7c7ff',[]);
 if(zone.to.r>0)drawCircle(zone.to,'#83ffdc',expanded?[10,6]:[19,10]);
 if(wide)for(const [x,z,name] of districtsAir){
   title(name+(expanded?' 区':''),X(x),Z(z),'#d9e8ec',expanded?17:32)
 }
 const pin=marked||zone.to;
 if(marked||!wide&&hypot(pin.x-player.x,pin.z-player.z)>5){
   const dx=X(pin.x)-X(player.x),dz=Z(pin.z)-Z(player.z);
   const ratio=wide?1:max(1,max(abs(dx),abs(dz))/290);
   const x=X(player.x)+dx/ratio,z=Z(player.z)+dz/ratio;
   g.strokeStyle=marked?'#ffcc51':'#90f9e6';g.lineWidth=line;
   g.setLineDash([9,8]);g.beginPath();g.moveTo(X(player.x),Z(player.z));g.lineTo(x,z);g.stroke();g.setLineDash([]);
   g.save();g.translate(x,z);g.rotate(PI/4);
   const r=expanded?7:15;
   g.fillStyle=g.strokeStyle;g.fillRect(-r,-r,r*2,r*2);
   g.lineWidth=expanded?2:3;g.strokeStyle='#192132';g.strokeRect(-r,-r,r*2,r*2);g.restore()
 }
 if(wide&&t<route.until){
   const a=point(route.start),b=point(route.until),u=point(t);
   g.beginPath();g.moveTo(X(a.x),Z(a.z));g.lineTo(X(u.x),Z(u.z));
   g.lineWidth=line;g.strokeStyle='#b8cede84';g.stroke();
   g.beginPath();g.moveTo(X(u.x),Z(u.z));g.lineTo(X(b.x),Z(b.z));
   g.setLineDash([15,11]);g.strokeStyle='#fff9df';g.stroke();g.setLineDash([]);
   g.save();g.translate(X(u.x),Z(u.z));g.rotate(route.heading);g.scale(expanded?1:1.65,expanded?1:1.65);
   g.beginPath();g.moveTo(0,-17);
   for(const [x,z] of [[3,-11],[3,-3],[16,3],[16,6],[3,3],[2,12],[7,15],[7,17],[0,15],[-7,17],[-7,15],[-2,12],[-3,3],[-16,6],[-16,3],[-3,-3],[-3,-11]])g.lineTo(x,z);
   g.closePath();g.strokeStyle='#0a1a2a';g.lineWidth=3;g.stroke();g.fillStyle='#ffe08b';g.fill();g.restore()
 }
 if(!row||row.jump!==null||t>=route.until){
   g.save();g.translate(clamp(X(player.x),12,628),clamp(Z(player.z),12,628));g.rotate(player.a);
   const m=expanded?1:row?1.62:2.8;g.scale(m,m);
   g.beginPath();g.moveTo(0,-12);g.lineTo(9,10);g.lineTo(0,5);g.lineTo(-9,10);g.closePath();
   g.lineWidth=3;g.strokeStyle='#152332';g.stroke();g.fillStyle='#ffe074';g.fill();g.restore()
 }
 title('N',expanded?30:55,expanded?25:54,'#f4fbff',expanded?21:49);
 if(expanded){
   title('实线为当前安全区　虚线为下一圈',320,617,'#d9fffa',17);
   ui.Remove.disabled=!marked
 }
}
function write(el,value){
 UI.write(el,value)
}
function paintUi(t,row){
 const info=Arena.state;
 const show=info?.phase==='playing'&&!info.dead&&!paused&&!gate&&!mutedUI;
 if(!show){
   if(expanded)toggleMap(false,false);
   ui.root.hidden=true;return
 }
 ui.root.hidden=false;
 const air=!!row,c=circle(t),meters=hypot(player.x-c.x,player.z-c.z)-c.r;
 const outside=!air&&(meters>.1||!c.r);
 document.body.classList.add('parkFlight');document.body.classList.toggle('parkAir',air);
 document.body.classList.toggle('parkDanger',outside);
 ui.root.classList.toggle('pfTouch',!!touchUI);
 const moving=t>=zone.begin,seconds=max(0,ceil(((moving?zone.end:zone.begin)-t)/1000));
 const nowText=String(floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');
 write(ui.Alive,String(info.alive));write(ui.Total,'/ '+info.total+' 存活');
 write(ui.Phase,zone.to.r?('第 '+zone.index+' 圈 · '+(moving?'缩小中':'等待收缩')):c.r?'决胜圈':'全域侵蚀');
 write(ui.Countdown,nowText);
 const toNext=hypot(player.x-zone.to.x,player.z-zone.to.z)-zone.to.r;
 const run=outside||!air&&toNext>0&&moving;
 const goal=outside?c:marked||zone.to;
 const gap=hypot(player.x-goal.x,player.z-goal.z);
 ui.Warning.hidden=!outside;
 if(outside)write(ui.Warning,(c.r?'圈外':'全域侵蚀')+' · 每秒 −2% 生命');
 ui.Route.hidden=!c.r||(!marked&&!run);
 if(!ui.Route.hidden){
   const turn=atan2(goal.x-player.x,player.z-goal.z)-player.a;
   ui.Arrow.style.transform='rotate('+turn+'rad)';
   const label=outside?'回圈':marked?'标记':'进圈';
   write(ui.Distance,label+' '+ceil(max(0,gap-(label==='标记'?0:goal.r)))+' m')
 }
 const jump=row?.jump==null,chute=!jump&&t>=row.open;
 ui.Board.hidden=!air;
 if(air){
   const left=clamp(ceil((route.until-t)/1000),0,60),height=max(0,round(player.y-(jump?0:floorY)));
   write(ui.Alt,'离地 '+height+' m');
   write(ui.Place,jump?'天府软件园 · 南 → 北':chute?'滑翔中':'自由落体');
   write(ui.Title,jump?'选好落点，准备跳机':chute?'找一片空地着陆':'提前开伞，滑得更远');
   write(ui.GuideText,jump?(touchUI?'点地图看航线选点，跳机开伞，落地搜物资迎战。':'M 看航线选点，跳机开伞，落地搜物资迎战。'):chute?(touchUI?'左摇杆滑行，右手转向。':'WASD 滑行，鼠标转向，触地自动收伞。'):(touchUI?'摇杆控制方向，低空会自动开伞。':'WASD 控制姿态，低空会自动开伞。'));
   ui.Jump.hidden=chute;
   const hint=touchUI?'':padActive?'X　':'空格　';
   write(ui.Jump,intent?.op==='jump'?(Online.connected?'跳机中…':'重连后跳机…'):hint+(jump?'跳机 · '+left+'s':'开伞'))
 }
 write(ui.MapHint,expanded?'选择地图位置':touchUI?'点按地图标记':'M　地图选点');
 if(t-lastRadar>(air?66:120)||t<lastRadar||air!==wasAir)paintRadar(t,row,c);
 wasAir=air
}
