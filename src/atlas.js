// A local atlas, with no online tiles or external place service. All sites use the exact simulation coordinates.

const districts=[
 ["天府软件园 · D4 西门","软件园 D4",-147.775,191.2,courtStart.x,courtStart.z,4.7,1,[-198.3,215,26,-131,190,7,57],"旋转门 · 休闲区 · 路边停车"],
 ["天府软件园 C 区 · 折线长楼","C 区 W 楼",-426,57,-410,92,13,-1,[-402,87,364,-402,64,0,59],"航拍看白色折线屋顶"],
 ["中国—欧洲中心 · 云端塔","中欧中心",-475,352,-447,381,10,1,[-239,548,99,-472,351,88,53],"旋转门旁  ·  到前台右侧乘直梯"],
 ["天府软件园 E 区","软件园 E 区",-660,203,-618,239,15,-1,[-516,331,96,-670,207,15,60],"白墙、悬空连廊与庭院"],
 ["D 区南岸 · 锦江绿道","锦江绿道",-96,267,-59.2,267,3.63,1,[-169,369,87,-29,243,7,60],"沿江向西  ·  驾车飞跃跳台"],
 ["天府软件园 B 区","软件园 B 区",-448,-494,-436,-547,8,-1,[-305,-311,125,-445,-525,6,61],"空中步道旁的绿地与球场"],
 ["腾讯成都大厦","腾讯大厦",-1171,-824,-1112,-729,29,-1,[-1056,-690,112,-1183,-802,29,60],"围合院落  ·  空中连廊"],
 ["成都希尔顿酒店 · 希顿国际广场","希尔顿",-726,-1001,-688,-974.4,5.41,-1,[-587,-764,112,-732,-966,82,52],"沿水晶连廊到前台  ·  睡到日出或黄昏"],
 ["天府软件园 A 区","软件园 A 区",-483,-1048,-536,-1068,8,1,[-520,-861,129,-446,-1010,12,58],"天府大道东侧  ·  园区连廊"],
 ["成达综合楼","成达综合楼",-520,-1314,-598,-1266,36,1,[-635,-1205,78,-514,-1315,58,62],"天府大道  ·  成达与广电双楼"],
 ["成都地铁大厦","地铁大厦",-746,-1673,-675,-1649,24,-1,[-601,-1490,93,-749,-1674,70,54],"世纪城站  ·  转角广场"],
 ["皇庭国际中心 · 皇庭里","皇庭国际",-885,-1658,-841,-1671,7.82,-1,[-715,-1500,139,-884,-1658,110,58],"看门前叠水  ·  乘梯或步行上 41 楼"],
 ["世纪城新国际会展中心","新国际会展",204,-1762,90,-1765,9,1,[369,-1845,393,-20,-1760,0,62],"天鹅湖畔  ·  九座扇形展馆"],
 ["世纪城国际会议中心","会议中心",-200,-2082,-146,-2080,8,1,[-47,-2005,67,-231,-2086,18,58],"会议中心与宴会厅"],
 ["桂溪生态公园 · 绕城高架","桂溪公园",-502,-2450,-531,-2589,2,-1,[-489,-2236,274,-685,-2692,6,52],"绿道、草坪和绕城高架"],
 ["新世纪环球中心","环球中心",-1006,-3151,-771.83,-3163.34,65,-1,[-513,-3088,117,-1125,-3155,49,51],"从东广场看完整波浪屋顶"],
 ["成都 SKP · 生机之塔","成都 SKP",-517.43,-2942.51,-474.23,-2900.14,15,1,[-464,-2878,32,-521,-2941,13,48],"南侧水景 · 六根生机之塔"],
 ["都江堰 · 北岸七号大坝","都江堰大坝",0,-4849,-5.43,-4826.06,8.8,1,[49,-4778,32,0,-4847,8,52],"击穿坝面看洪峰  ·  木块可补洞"],
 ["南湾灯塔港 · 开放海域","南湾码头",19.8,1896,18,1872,1.48,1,[147,2025,79,8,1884,3,63],"沿栈桥上艇  ·  解锁后可调度快艇"],
 ["天府三街 · 软件园大牌","天府三街",-552,-724.8,-566,-736,2.26,1,[-565,-747,7.5,-551,-724,3.6,51],"地铁口旁  ·  国家软件产业基地"],
 ["交子大道 · 天府双塔","天府双塔",-1025,-4643,-890,-4551,73,-1,[-815,-4371,154,-1030,-4646,116,50],"城北金融城  ·  夜景"],
 ["桂龙公园 · 街头投篮","桂龙球场",-118.4,-336.8,-117,-333.6,1.1,1,[-191,-359,49,-126,-337,2,58],"靠近篮球互动  ·  连续命中得分"],
 ["马蹄莲人行桥","马蹄莲桥",144.416,350.285,136.83,350.18,6.25,1,[246,343,46,143,394,4,55],"北圆台朝西 · 面向欧洲中心，按 E 钓鱼"],
 ["远大海湾云锦 · 北区","海湾云锦",184,607,188,528,39,1,[51,455,111,196,613,49,56],"锦江南岸  ·  临江住宅与运动场"],
 ["远大购物中心 · A 馆","远大 A 馆",-430,1023,-513,1037,24,-1,[-627,1257,123,-444,1035,96,54],"湾岸高楼与商业连廊"],
 ["远大购物中心 · B 馆","远大 B 馆",-444,1340,-503,1362,14,1,[-611,1431,76,-449,1333,12,53],"商场门口  ·  金色圆环"],
 ["蓝润置地广场","蓝润置地",-669,1489,-582,1441,39,-1,[-456,1259,149,-689,1502,118,60],"华府大道  ·  塔楼和市集"],
 ["西岭 · 山脚发车区","西岭山道",-2174,-1223,-2131,-1223,1.9,-1,[-2093,-1074,122,-2314,-1295,46,63],"调度越野车上山  ·  入弯前减速"],
 ["西岭 · 雪峰观景台","雪峰观景台",-2300,-1383,-2294,-1386,77.1,-1,[-2097,-1498,133,-2300,-1358,61,60],"看雪岭和山亭  ·  转身远眺城区"],
 ["江滩公园 · 沙滩排球","江滩排球",523.51,-1431.93,520.87,-1422.52,1.2,1,[440,-1311,87,540,-1400,5,57],"走到球边发球  ·  试试连续得分"],
 ["南湾飞行俱乐部","飞行俱乐部",99,1708,108,1714,1.2,-1,[231,1636,69,35,1723,2,55],"跑道、机库与停放的飞机"],
 ["外海 · 海崖机场","海崖机场",-1771,2947,-1783,2957,1.4,-1,[-1577,3038,92,-1814,2959,3,51],"海岛跑道  ·  出海环游"],
 ["远大北侧 · 滨河空地","滨河空地",-20,1132,-107,1111,3.35,1,[104,986,121,-47,1118,18,57],"可建皇庭国际或软件园 D4"],
 ["锦城广场 · 金融城演艺中心","演艺中心",-539,-3789,-529,-3696,14,1,[-400,-3648,99,-539,-3789,18,54],"银色弧顶与金融岛河湾"],
 ["锦城湖 · 湖畔步道","锦城湖",-1872,-2844,-1751,-2794,1,-1,[-1550,-2715,189,-1956,-3051,15,57],"湖边散步 · 可以潜水摸鱼"],
 ["皇庭里 · 露台夜市","露台夜市",-911,-1596,-911,-1601,1.2,-1,[-888,-1625,18,-897,-1596,1.2,61],"摊前补血、护盾或加速"]
].map(([name,short,x,z,a,b,h,side,shot,hint],id)=>({name,short,x,z,a,b,h,side,shot,hint,id,u:invU(x),v:invV(z)}));
const libre={free:true,rides:[true,true,true,true],ready:[0,0,0,0],trips:[0,0,0,0],level:10,tipLeft:0,safe:0};
const atlasLog=new Set();
let lastArrival=0,pin=-1,atlasChoice=0,atlasTime=-1,travelLog=false,viewer=null,fromAtlas=false;
const stampBoard=()=>atlasLog.size+' / '+districts.length;
function getNearest(x,z){
 let low=Infinity,index=0;
 for(let k of districts){let d=min(hypot(x-k.x,z-k.z),hypot(x-k.a,z-k.b));if(d<low){low=d;index=k.id}}
 return index
}
function updateSites(){
 const n=$('atlasQuick'),nav=$('mapTarget'),c=vehicle||player;
 const on=!gate&&!director&&!viewer&&!paused&&!mutedUI;
 n.hidden=!on;n.classList.toggle('clip',mouseMode&&armed&&!touchUI);n.classList.toggle('compact',touchUI);
 if(!on||!c){nav.hidden=true;return}
 if(sim-atlasTime>.21||sim<atlasTime){
   atlasTime=sim;
   const nearest=getNearest(c.x,c.z),d=districts[nearest];
   if(hypot(c.x-d.a,c.z-d.b)<12||hypot(c.x-d.x,c.z-d.z)<(nearest===15?39:16)){
     if(!atlasLog.has(nearest)){
       atlasLog.add(nearest);
       if(atlasLog.size===districts.length){toast('天府足迹已集齐 · '+stampBoard());sfx('chime')}
       else if(!guard&&nearest!==0&&now>=until){toast('已到访 '+d.short+'  ·  '+stampBoard(),1.75)}
     }
     if(pin===nearest){pin=-1;toast('已抵达 · '+d.name);sfx('chime')}
   }
 }
 const dst=districts[pin];
 if(!dst||StreetNav.blocked()){nav.hidden=true;return}
 const plan=RouteLine.update(),dx=plan.dx,dz=plan.dz,ang=atan2(dx,-dz)-(vehicle?driveCam:player.a);
 nav.hidden=false;
 nav.querySelector('b').textContent=dst.short;
 nav.querySelector('em').textContent=plan.dist>=1000?(plan.dist*.001).toFixed(1)+' km':round(plan.dist)+' m';
 const turn=nav.lastElementChild;
 turn.hidden=!vehicle||!!race||!plan.turn&&(!!plan.pts.length||plan.dist>80||c.rig);
 if(!turn.hidden)turn.textContent=plan.turn?StreetNav.guide(plan,c):'附近停车 · 步行抵达';
 nav.firstElementChild.style.transform='rotate('+ang+'rad)';
}
const travelScale=.104;
const mapEast=x=>385+(x-(worldLeft+east)*.5)*travelScale,mapSouth=z=>26+(z-north)*travelScale;
function atlasCanvas(){
 const m=$('atlasCanvas');if(!m)return;
 const w=770,h=925,ctx=m.getContext('2d'),c=vehicle||player,X=mapEast,Z=mapSouth,s=travelScale;
 const px=X(c.x),pz=Z(c.z),font=' "Microsoft YaHei UI",sans-serif';
 ctx.setTransform(2,0,0,2,0,0);ctx.save();
 const bg=ctx.createLinearGradient(0,0,0,925);bg.addColorStop(0,'#0d2235');bg.addColorStop(1,'#0b3048');ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
 function line(points,col,sw){
    ctx.beginPath();for(let [a,b] of points)ctx.lineTo(a,b);ctx.strokeStyle=col;ctx.lineWidth=sw;ctx.stroke()
 }
 const xs=X(worldLeft),ze=Z(south),xn=X(east);
 ctx.save();ctx.beginPath();ctx.roundRect(xs,26,xn-xs,ze-26,8);ctx.clip();
 ctx.fillStyle='#16516b';ctx.fillRect(xs,26,xn-xs,ze-26);
 ctx.save();ctx.translate(X(0),Z(0));ctx.scale(s,s);
 ctx.drawImage(chartTexture,west,north,mapW,mapH);
 Peak.radar(ctx);
 ctx.fillStyle='#184e65';ctx.fillRect(-46,north,92,32);
 ctx.fillStyle='#aec6c6';ctx.fillRect(-35,DZ-61.3,70,3.63);
 drawCityRadar(ctx,-635,-758,0);ctx.restore();
 ctx.fillStyle='#0b254541';ctx.fillRect(0,0,w,h);
 for(let x=-2500;x<east;x+=500)line([[X(x),0],[X(x),h]],'#d2e8f619',1);
 for(let z=-4500;z<south;z+=500)line([[xs,Z(z)],[xn,Z(z)]],'#d2e8f619',1);
 const axis=RoadReal.roads[0].pts.map(([x,z])=>[X(x),Z(z)]);
 line(axis,'#68533190',4.6);line(axis,'#ffcd70c2',2.36);
 ctx.textAlign='center';ctx.font='bold 14px Arial';ctx.fillStyle='#b4e2efb3';ctx.fillText('S O U T H   B A Y',X(-315),Z(3012));
 ctx.save();ctx.translate(X(avenueX(-2510)),Z(-2480));ctx.rotate(-PI/2+.023);ctx.font='800 13px'+font;
 ctx.fillStyle='#1e302dcc';ctx.fillRect(-39,-11,78,21);ctx.fillStyle='#ffe5a7';ctx.fillText('天 府 大 道',0,5);ctx.restore();
 ctx.restore();
 ctx.lineWidth=1.24;ctx.strokeStyle='#91c5d54c';ctx.beginPath();ctx.roundRect(xs,26,xn-xs,ze-26,8);ctx.stroke();
 ctx.fillStyle='#e3edf5';ctx.font='bold 17px Arial';ctx.fillText('N',120,44);
 ctx.beginPath();ctx.moveTo(120,52);ctx.lineTo(129,79);ctx.lineTo(120,73);ctx.lineTo(111,79);ctx.closePath();ctx.fill();
 ctx.font='bold 14px Arial';ctx.fillStyle='#acc6d6';ctx.fillText('500 m',654,879);
 line([[628,886],[628,891],[628+s*500,891],[628+s*500,886]],'#acc6d6',2.4);
 for(const direction of [-1,1]){
   const side=districts.filter(d=>d.side===direction).sort((a,b)=>a.z-b.z);
   // Preserve north-south order. Merge adjacent runs until each run has space for all its labels.
   const spans=[],spacing=min(43,floor((direction===1?794:764)/max(1,side.length-1))),low=direction===1?45:115,high=(direction===1?839:879)-(side.length-1)*spacing;
   for(let i=0;i<side.length;i++){
      const pt=side[i],aim=Z(pt.z)-i*spacing;
      spans.push({start:i,end:i,mid:aim,n:1});
      while(spans.length>1&&spans[spans.length-2].mid>spans[spans.length-1].mid){
         const b=spans.pop(),a=spans[spans.length-1];
         a.mid=(a.mid*a.n+b.mid*b.n)/(a.n+b.n);a.n+=b.n;a.end=i
      }
   }
   for(let group of spans)for(let i=group.start;i<=group.end;i++){
      const j=side[i],y=Math.round(clamp(group.mid,low,high)+i*spacing),x=direction===1?594:16;
      const rh=min(37,spacing-2);j.rect=[x,y-rh/2,160,rh];j.mapX=X(j.x);j.mapY=Z(j.z)
   }
 }
 if(districts[atlasChoice]?.metro!=null){
    const track=districts.filter(d=>d.metro!=null).map(d=>[d.mapX,d.mapY]);
    line(track,'#061b39',7);line(track,'#23c5ff',4)
 }
 if(atlasChoice>=0){
   const d=districts[atlasChoice],path=RouteLine.path(c,d);
   if(path.pts.length){ctx.save();ctx.translate(X(0),Z(0));ctx.scale(s,s);RouteLine.stroke(ctx,s,path,true,d);ctx.restore()}
   else{ctx.setLineDash([6,5]);line([[px,pz],[X(d.a),Z(d.b)]],'#ffe455',2.7);ctx.setLineDash([])}
 }
 for(let n of monsters){
   if(n.dead)continue;ctx.fillStyle=n.kind==='king'?'#ffb159':'#ff6159';ctx.beginPath();ctx.arc(X(n.x),Z(n.z),n.kind==='king'?8:3.5,0,TAU);ctx.fill()
 }
 const order=districts.filter(j=>j.id!==atlasChoice).concat(districts[atlasChoice]);
 ctx.textBaseline='middle';
 for(const j of order){
    const sel=j.id===atlasChoice,yes=atlasLog.has(j.id),[x,yt,width,hh]=j.rect,y=yt+hh/2,dir=j.side;
    const end=x+(dir>0?0:width),v=j.mapX,t=j.mapY,col=sel?'#ffce44':yes?'#73efcb':j.metro!=null?'#6ddaff':'#deecf4';
    line([[v,t],[v+dir*7,t],[end-dir*13,y],[end,y]],sel?'#ffcf47':yes?'#66dbcbbf':'#a7c8da98',sel?2.8:1.3);
    ctx.beginPath();ctx.arc(v,t,sel?8.8:4.28,0,TAU);ctx.fillStyle=sel?'#fcab24':yes?'#26bb91':'#112839';ctx.fill();ctx.lineWidth=sel?2.8:1.92;ctx.strokeStyle=col;ctx.stroke();
    ctx.beginPath();ctx.roundRect(x,yt,width,hh,6);ctx.fillStyle=sel?'#ffcf47':yes?'#113840':j.metro!=null?'#0c375d':'#0b1f32';ctx.fill();ctx.strokeStyle=sel?'#ffeaae':yes?'#6df1c575':'#97b5c641';ctx.lineWidth=1;ctx.stroke();
    ctx.fillStyle=sel?'#503b10':yes?'#63e6be':'#84a4ba';ctx.font='bold 15px Arial';ctx.fillText(String(j.id+1).padStart(2,'0'),x+21,y+1);
    ctx.font='700 18px'+font;ctx.textAlign='left';ctx.fillStyle=sel?'#152238':col;ctx.fillText(j.short,x+40,y+.4,width-45);ctx.textAlign='center'
 }
 ctx.translate(clamp(px,xs,xn),clamp(pz,26,ze));ctx.rotate(vehicle?driveCam:player.a);
 ctx.beginPath();ctx.moveTo(0,-13);ctx.lineTo(8.6,9);ctx.lineTo(0,5);ctx.lineTo(-8.6,9);ctx.closePath();ctx.fillStyle='#fff';ctx.strokeStyle='#102636';ctx.lineWidth=3;ctx.stroke();ctx.fill();
 ctx.restore()
}
function openAtlas(index=null,home=false){
 if(director||guard?.ended||gate&&!['pause','map','home'].includes(gate))return;
 if(gate==='home'){beginGame(false,0,true);fromAtlas=true;home=true}
 $('hud').hidden=true;if(guard){$('battle').hidden=$('marks').hidden=true}
 const c=vehicle||player;
 atlasChoice=index??(pin>=0?pin:getNearest(c.x,c.z));
 const tabs=[
   ['全部',null],['地标',[0,1,2,6,7,9,10,11,12,13,15,16,19,20,22,23,24,25,26,33,...districts.filter(d=>d.eastCourt).map(d=>d.id)]],
   ['载具',[0,2,4,18,27,30,31]],['玩法',[0,2,4,7,11,17,18,21,27,29,30,31,32,34,35]],
   ['地铁',districts.filter(d=>d.metro!=null).map(d=>d.id)],['未到访',districts.filter(d=>!atlasLog.has(d.id)).map(d=>d.id)]
 ];
 const filters='<div id="atlasTabs" role="group" aria-label="筛选地点">'+tabs.map(([name,ids],idx)=>'<button data-filter="'+idx+'" aria-pressed="'+(idx===0)+'"'+(ids&&!ids.length?' disabled':'')+'>'+name+'</button>').join('')+'</div>';
 const list=districts.map(d=>'<button data-site="'+d.id+'" class="placeRow"><span>'+String(d.id+1).padStart(2,'0')+'</span><strong>'+d.name+'</strong><small>'+(atlasLog.has(d.id)?'✓　':'')+round(hypot(c.x-d.a,c.z-d.b))+' m</small></button>').join('');
 openSheet('map','<div class="citySheet"><div class="chart"><canvas id="atlasCanvas" width="1540" height="1850" aria-label="锦江与天府大道地标图"></canvas><div class="chartFoot"><span>▲  所在位置</span><span>●  已到访</span><span>◆  目的地</span></div></div>'+
 '<div class="indexPlaces"><div class="atlasTop"><div class="atlasHeading"><div><div class="eyebrow">CHENGDU　 /　 探索 '+stampBoard()+'</div><h2>天府导览</h2></div><button class="dismiss" id="atlasClose">关闭　×</button></div>'+filters+'</div><div id="siteRows">'+list+'</div>'+
 '<div class="atlasActions"><div class="selectedRow"><strong id="placeTitle"></strong><span id="placeDist"></span></div><div id="siteHint"></div><button class="launch" id="travelBtn">前往街面</button><div class="otherModes"><button id="pinBtn">地图标记</button><button id="canFly"></button></div><div class="mapFine" id="mapFine"></div></div></div></div>');
 let category=0;
 function applyCategory(idx){
   if(!tabs[idx])return;
   const ids=tabs[idx][1];
   if(ids&&!ids.length)return;
   category=idx;
   for(const b of $('atlasTabs').children)b.setAttribute('aria-pressed',String(Number(b.dataset.filter)===idx));
   for(const b of $('siteRows').children)b.hidden=!!(ids&&!ids.includes(Number(b.dataset.site)))
 }
 $('atlasTabs').onclick=e=>{
   const b=e.target.closest('[data-filter]');if(!b||b.disabled)return;
   applyCategory(Number(b.dataset.filter));
   const ids=tabs[category][1];select(!ids||ids.includes(atlasChoice)?atlasChoice:ids[0],true)
 };
 function select(i,scroll=false){
   if(category&&!tabs[category][1].includes(i)){applyCategory(0);scroll=true}
   atlasChoice=i;const d=districts[i],inFight=playing(guard)&&!guard.rushMode;
   for(let b of document.querySelectorAll('[data-site]')){
      let selected=Number(b.dataset.site)===i;b.classList.toggle('picked',selected);b.setAttribute('aria-pressed',String(selected));
      if(selected&&scroll){const list=$('siteRows');list.scrollTop=b.offsetTop-list.offsetTop-list.clientHeight*.43}
   }
   put('placeTitle',d.name);const run=RouteLine.path(c,d);
   put('placeDist',(run.pts.length?'沿路 ':'直线 ')+StreetNav.metres(run.dist));
   put('pinBtn',pin===i?'清除标记':'路线指引');put('siteHint',d.hint);put('canFly','航拍视角');
   const cd=inFight&&guard.tripCD>0;put('travelBtn',cd?'移动冷却  '+ceil(guard.tripCD)+' s':'前往'+d.short+'  →');$('travelBtn').disabled=!!cd;
   put('mapFine',inFight?'战斗已暂停 · 移动后冷却 8 秒':touchUI?'点选地标  ·  虚线为最后一段步行':'方向键切换  ·  M 返回  ·  虚线为最后一段步行');
   atlasCanvas()
 }
 $('siteRows').onclick=e=>{let b=e.target.closest('[data-site]');if(b)select(Number(b.dataset.site))};
 $('atlasCanvas').onclick=e=>{
    let box=e.currentTarget.getBoundingClientRect(),x=(e.clientX-box.left)/box.width*770,y=(e.clientY-box.top)/box.height*925;
    let hit=districts.find(o=>{const [a,b,c,h]=o.rect;return x>a&&x<a+c&&y>b&&y<b+h});
    if(!hit){let dist=22;for(let d of districts){let m=hypot(x-d.mapX,y-d.mapY);if(m<dist){hit=d;dist=m}}}
    if(hit)select(hit.id,true)
 };
 $('pinBtn').onclick=()=>{pin=pin===atlasChoice?-1:atlasChoice;RouteLine.reset();exitAtlas(true);toast(pin<0?'已清除目的地':(vehicle&&!vehicle.rig?'循路面箭头前往 ':'目的地 · ')+districts[pin].short)};
 $('travelBtn').onclick=()=>{exitAtlas(true);warpDistrict(atlasChoice)};
 $('canFly').onclick=()=>{previewDistrict(atlasChoice)};
 $('atlasClose').onclick=()=>exitAtlas(false);
 select(atlasChoice,true)
}
function exitAtlas(enter=true){
 if(!enter&&fromAtlas){fromAtlas=false;showHome();return}
 fromAtlas=false;closeSheet(enter);updateSites()
}
// A new player can walk onto a berthed boat before unlocking the summon.
// Choose the other jetty if the first skiff has left or the deck is broken.
const landingZ=x=>coast-(x&&W<H?8:3.36);
function bayLanding(){
 for(const side of [1,-1]){
   const x=side*15;
   if(!parkedRigs.some(o=>o.support===1&&!o.dead&&o.hull>0&&abs(o.x-side*20)<1.3&&abs(o.z-coast-16)<3.5))continue;
   let open=true;
   for(let j=W<H?-8:-4;j<=16;j+=2){
      const z=coast+j;
      if(overWater(x,z)||obAt(x,terrainDeck(x,z)+.046,z,.36,1.72)){open=false;break}
   }
   if(open)return x
 }
 return 0
}
function portAdvice(g,x){
 if(!x&&g.rides[1]&&g.ready[1]<=0)return touchUI?'南湾码头 · 点调度选快艇':'南湾码头 · G 调度快艇';
 if(x)return touchUI?'沿栈桥直走 · 靠近点上艇':x>0?'南湾码头 · 东栈桥':'南湾码头 · 西栈桥';
 return touchUI?'南湾码头 · 越野车也能下水':'南湾码头 · G 调越野车也能下水'
}
function warpDistrict(i){
 const d=districts[i],g=guard;
 if(playing(g)&&!g.rushMode&&g.tripCD>0){toast('移动冷却 · '+ceil(g.tripCD)+' 秒');return}
 if(race)endRace(false);standUp(true);
 if(vehicle?.rig)returnRig();else if(vehicle)board();
 cancelInput();let x=d.a,z=d.b;
 if(i===18){x=bayLanding();z=landingZ(x)}
 if(d.metro!=null&&!MetroMap.live(d.metro,0)){
   const st=MetroMap.stops[d.metro],e=st.exits.find((v,j)=>MetroMap.live(d.metro,j));
   if(e){x=e.x-sin(e.a)*3.16;z=e.z+cos(e.a)*3.16}
 }
 if(overWater(x,z)&&bridgeTop(x,z)<=0||obAt(x,terrainDeck(x,z)+.05,z,.4,1.79))[x,z]=clearSpot(x,z,.45);
 const feet=max(terrainDeck(x,z)+.046,currentAt(x,z).h-.21);
 for(let car of cars)if(!car.dead&&hypot(x-car.x,z-car.z)<4.2)car.stop=max(car.stop||0,1.2);
 const tx=i===7?-711:i===11?-866:d.x,tz=i===7?-974.4:i===11?-1658.25:d.z;
 const far=hypot(tx-x,tz-z),angle=atan2(tx-x,z-tz);
 Object.assign(player,{x,z,y:feet,a:i===0?courtStart.a:angle,p:i===0?courtStart.p:i===18?-.11:clamp(atan2(d.h-1.72-feet,far)*.83,-.23,.71),fly:false,swim:false,vx:0,vy:0,vz:0,ground:true});
 if(d.metro!=null){const e=MetroMap.stops[d.metro].exits.find((v,j)=>MetroMap.live(d.metro,j));if(e){player.a=e.a;player.p=.13}}
 if(d.eastCourt)player.p=-.3;
 if(i===17){player.a=.26;player.p=.168}
 if(i===18)player.a=PI;
 if(i===22){player.a=-HPI;player.p=-.15}
 if(i===28){player.a=W<H?-1.008:-1.192;player.p=.193}
 // Aim the blueprint at the plot itself. The reticle stays free to move after arrival.
 if(i===32&&g?.slot===5){player.speed=0;player.p=atan2(-feet-1.727-.011*sin(sim*1.52),far)}
 if(g){g.safe=max(g.safe,2.36);g.tripCD=playing(g)&&!g.rushMode?8:0;if(g.phase==='alarm')g.bossPos=championSpot(g.activeChampion,vehicle||player)}
 if(pin===i)pin=-1;
 driveCam=player.a;restorePerspective(null);mutedUI=false;shaking=stun=0;if(!g)tool=0;reflectDirty=shadowDirty=true;cool=.1;atlasTime=-9;
 lastArrival=i;atlasLog.add(i);RouteLine.reset();sfx('chime');toast(d.name+'　·　'+stampBoard(),2);
 closestActors();viewCamera(.06);syncUI();display(.016)
}
function previewDistrict(i){
 const d=districts[i];
 viewer={index:i,t:0,prev:viewer?.prev||[camera.fov,sim],pos:d.shot};
 gate='photo';paused=true;leaveLook(false);cancelInput();$('sheet').hidden=true;$('hud').hidden=true;$('marks').hidden=$('battle').hidden=true;
 $('postcard').hidden=false;put('postIndex','CHENGDU  /  '+String(i+1).padStart(2,'0')+'    ·    '+districts.length);put('postName',d.name);
 reflectDirty=shadowDirty=true;camera.fov=d.shot[6];updateSites();display(.015)
}
function lookAtPlace(){
 const [a,b,y,u,v,h,f]=viewer.pos,dx=a-u,dz=b-v;
 const d=hypot(dx,dz),k=sin(viewer.t*.164)*clamp(14/(d+.01),.033,d<80?.041:.11);
 camera.position.set(u+dx*cos(k)+dz*sin(k),y+sin(viewer.t*.21)*min(.8,d*.006),v+dz*cos(k)-dx*sin(k));
 camera.lookAt(u,h,v);camera.fov=f;camera.updateProjectionMatrix();camera.updateMatrixWorld()
}
function exitPost(warp=false){
 const id=viewer.index;camera.fov=viewer.prev[0];sim=viewer.prev[1];camera.updateProjectionMatrix();viewer=null;
 gate='';$('postcard').hidden=true;shadowDirty=reflectDirty=true;viewCamera(.1);
 if(warp){exitAtlas(true);warpDistrict(id)}else openAtlas(id)
}
function tourNav(k){
 const left=k==='ArrowLeft'||k==='KeyA',right=k==='ArrowRight'||k==='KeyD';
 if(gate==='photo'){
   if(left||right)previewDistrict((viewer.index+(left?-1:1)+districts.length)%districts.length);
   else if(k==='KeyM'||k==='Tab'||k==='Escape')exitPost();
   else if(k==='Enter'||k==='Space')exitPost(true);
   return true
 }
 return false
}
$('postPrev').onclick=()=>tourNav('ArrowLeft');$('postNext').onclick=()=>tourNav('ArrowRight');
$('postAtlas').onclick=()=>exitPost();$('postVisit').onclick=()=>exitPost(true);
$('atlasQuick').onclick=()=>openAtlas();
$('map').onclick=()=>openAtlas();
