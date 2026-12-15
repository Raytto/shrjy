// Line 1. The street world is held while the player is below it. Local tunnel coordinates
// wrap midway between stations with both trains and their passengers in the same frame.
const Subway=(()=>{
 const span=20,dwell=9,mid=14.5,half=5.5,keys=new Set();
 const dirName=d=>d===1?'华府大道':'孵化园';
 const soft=v=>{const t=clamp(v);return t*t*(3-2*t)};
 let s=null,panel=null,drag=null;
 function index(){
  if(districts.some(d=>d.metro!=null))return;
  MetroMap.stops.forEach(({x,z,a,name,exits},i)=>{
   const id=districts.length,sx=sin(a),sz=-cos(a),u=invU(x),v=invV(z);
   districts.push({id,metro:i,name:name+'站 · '+exits[0].code+'口',short:name+'站',x,z,h:2.27,a:x-sx*3.16,b:z-sz*3.16,side:i%2?1:-1,u,v,shot:[x-sx*18+sz*7,z-sz*18-sx*7,5.5,x+sx*3,z+sz*3,2,49],hint:'地铁 1 号线 · 走到蓝色站口按 E 进站'})
  })
 }
 function near(){
   if(!guard||vehicle||player.stool||s||player.fly&&player.y>3||abs(player.y)>3.9)return null;
   const e=MetroMap.nearest(player);if(e.i<0||e.d>4.26)return null;
   const r=MetroMap.stops[e.i];return {...e,name:r.name+'站 '+r.exits[e.j].code+'口'}
 }
 function choose(d){
   if(!s||s.ride||s.auto)return;
   if(!s.names[s.i+d])d=-d;
   s.focus=d;s.aim=true;s.wish=0;s.note='';s.headed=false;
 }
 function mountUI(){
   if(panel)return;
   panel=document.createElement('section');panel.id='metroPanel';
   panel.innerHTML='<header><em>1</em><div><small>成都地铁　 LINE 1</small><strong id="metroName"></strong></div></header><button id="metroExit">Q　出站 ↑</button><div id="metroDeck"><div id="metroTrace"></div><div id="metroWays"><button id="metroNorth"></button><button id="metroSouth"></button></div><div id="metroAct"><span id="metroHint"></span><button id="metroGo"></button></div></div>';
   document.body.appendChild(panel);
   $('metroExit').onclick=exit;$('metroNorth').onclick=()=>choose(-1);$('metroSouth').onclick=()=>choose(1);$('metroGo').onclick=act;
   panel.onpointerdown=e=>{if(!s||e.target.closest('button'))return;drag=[e.clientX,e.clientY];panel.setPointerCapture(e.pointerId)};
   panel.onpointermove=e=>{if(!s||!drag||s.auto)return;s.a+=(e.clientX-drag[0])*.0051;s.p=clamp(s.p-(e.clientY-drag[1])*.0044,-1.18,1.2);s.aim=false;drag=[e.clientX,e.clientY]};
   panel.onpointercancel=panel.onpointerup=()=>drag=null
 }
 function boardTime(train){return train.q>.79&&train.q<dwell-1.08}
 function enter(){
   const e=near();if(!e)return false;
   if(playing(guard)||race){toast('本轮结束后可搭乘地铁');return true}
   cancelInput();leaveLook(true);keys.clear();mountUI();
   const focus=e.i>=3?-1:1;
   s={names:MetroMap.stops.map(v=>v.name),t:15.68,i:e.i,j:e.j,x:0,y:4.5,z:-30,a:PI,p:-.227,ride:null,auto:null,focus,aim:true,wish:0,elapsed:0,actors:[],trains:[focus,-focus].map((dir,k)=>({dir,q:0,old:-1,z:0,open:0,offset:k*10})),note:'',mark:''};
   document.body.classList.add('underground');panel.hidden=false;drag=null;
   tone(783,790,.12,.052);tone(1046,1046,.19,.04,'sine',.13);
   sync(0);status();return true
 }
 function exit(){
   if(!s)return;
   if(s.ride){act();return}
   const st=MetroMap.stops[s.i],j=MetroMap.live(s.i,s.j)?s.j:st.exits.findIndex((e,k)=>MetroMap.live(s.i,k)),e=st.exits[max(0,j)];
   let x=e.x-sin(e.a)*1.11,z=e.z+cos(e.a)*1.11;
   if(obAt(x,terrainDeck(x,z)+.05,z,.42,1.78))[x,z]=clearSpot(x,z,.43);
   Object.assign(player,{x,z,a:e.a+PI,p:.025,fly:false,swim:false,y:terrainDeck(x,z)+.042,vx:0,vy:0,vz:0,ground:true});
   for(let v of districts)if(v.metro===s.i)atlasLog.add(v.id);
   s=null;keys.clear();panel.hidden=true;drag=null;document.body.classList.remove('underground');
   cancelInput();leaveLook(false);if(mouseMode&&!touchUI)playMouse();syncUI();prev=performance.now();shadowDirty=reflectDirty=true;
   tone(985,1318,.19,.043);toast(st.name+'站　'+e.code+' 口　·　已出站',2.4)
 }
 function sync(dt){
  for(let tr of s.trains){
    const d=tr.dir,q=(s.t+tr.offset)%span,old=tr.old;
    tr.q=tr.old=q;
    tr.open=soft((q-.26)/.64)*soft((dwell-.22-q)/.7);
    tr.z=q<dwell?0:q<mid?d*123*(1-cos((q-dwell)*HPI/half)):-d*123*(1-cos((span-q)*HPI/half));
    if(old<0)continue;
    const own=s.ride===tr,vol=own?.05:.024;
    if(q<old){tone(523,523,.24,vol);tone(784,784,.3,vol,'sine',.21);hiss(920,330,.83,vol*.53,.25,true);
      if(own){s.leave=!!s.skip||!s.names[s.i+d];s.skip=false;s.note='';s.arrived=true}}
    if(old<7.12&&q>=7.12)for(let l=0;l<3;l++)tone(1120,1120,.118,vol*.6,'sine',.24*l);
    if(old<dwell&&q>=dwell){hiss(159,440,2,vol*.85);tone(78,189,2.4,vol*.71,'triangle');if(own){s.arrived=false;s.note=''}}
    if(old<mid&&q>=mid&&own){
       s.i=clamp(s.i+d,0,s.names.length-1);s.j=0;
       if(!MetroMap.live(s.i,0))s.j=max(0,MetroMap.stops[s.i].exits.findIndex((e,k)=>MetroMap.live(s.i,k)));
       s.arriving=true;s.note=''
    }
    if(old<17.25&&q>=17.25){hiss(480,159,2.9,vol);tone(183,48,2.63,vol*.82,'triangle')}
  }
 }
 function act(){
   if(!s||s.auto)return;
   if(s.ride){
     if(boardTime(s.ride))beginWalk(false,s.ride);else{s.skip=!s.skip;s.note=s.skip?'到站自动下车':'继续乘车'}
     return
   }
   if(abs(s.x)<1.88&&s.z< -29&&s.elapsed>2.3&&cos(s.a)>.5){exit();return}
   const tr=s.trains.find(r=>r.dir===s.focus);
   if(boardTime(tr))beginWalk(true,tr);
   else{s.wish=s.wish?0:tr.dir;s.note=s.wish?'已候车 · 开门自动上车':'自行候车'}
 }
 function beginWalk(on,tr){
   s.wish=0;s.skip=false;s.leave=false;s.note='';s.aim=false;
   const d=tr.dir,door=clamp(round(s.z/8),-2,2)*8;
   s.auto={on,d,door,x:s.x,z:s.z,a:s.a,p:s.p,t:0,duration:min(on?1.22:.94,max(.31,8.68-tr.q)),tr}
 }
 function step(t){
   const m=s;if(!m||document.hidden&&!capturing)return;
   m.elapsed+=t;m.t+=t;sync(t);
   let tr=m.ride||m.trains.find(r=>r.dir===m.focus),d=tr.dir;
   if(!m.auto&&m.wish===d&&boardTime(tr))beginWalk(true,tr);
   if(!m.auto&&m.ride&&m.leave&&tr.q>1.42&&boardTime(tr))beginWalk(false,tr);
   if(m.auto){
      const b=m.auto,u=clamp((b.t+=t)/b.duration),e=soft(u),f=b.on?1:-1;
      m.x=mix(b.x,d*(b.on?6.46:3.61),e);m.z=mix(b.z,b.door,soft(u*1.66));
      m.a=b.a+ang(b.a,d*f*HPI)*soft(u*2.5)+ang(d*f*HPI,b.on?(b.door<=0?PI-.094*d:.094*d):-d*HPI)*soft((u-.69)/.31);
      m.p=mix(b.p,-.02,e);m.y=1.65;
      if(u>=1){m.auto=null;m.ride=b.on?tr:null;m.local=b.door;m.aim=false;m.arriving=false;m.arrived=false;
        if(!m.ride){m.focus=m.names[m.i+d]?d:-d;m.note=m.names[m.i]+'站 · 可按 Q 出站'}
        else m.note='已上车 · '+dirName(d)+'方向'}
      return
   }
   const axis=(a,b)=>Number(keys.has(a))-Number(keys.has(b)),f=axis('KeyW','KeyS')||axis('ArrowUp','ArrowDown'),r=axis('KeyD','KeyA'),v=t*(keys.has('ShiftLeft')?6.1:3.97)/max(1,hypot(r,f));
   const turn=axis('ArrowRight','ArrowLeft');
   if(turn||f||r)m.aim=false;m.a+=turn*1.86*t;
   const dx=(sin(m.a)*f+cos(m.a)*r)*v,dz=(-cos(m.a)*f+sin(m.a)*r)*v;
   if(m.ride){
      m.local=clamp(m.local+dz,-26.8,26.8);m.x=d*clamp(m.x*d+dx,5.66,7.44);
      m.z=m.local+tr.z;m.y=1.66+.014*sin(m.t*20)*min(1,abs(tr.z)/25)
   }else{
     if(m.aim){
       if(m.elapsed<2.13)m.z=mix(-30,-20.86,soft(m.elapsed/2.13));
       const look=atan2(6.28*d-m.x,m.z-clamp(round((m.z+4)/8)*8,-24,24));
       m.a+=ang(m.a,look)*min(1,t*3.7*soft((m.elapsed-1.15)/1.2));
       m.p=damp(m.p,m.elapsed<1.45?-.236:-.022,4.9,t)
     }
     const blocked=(x,z)=>abs(abs(x)-2.36)<.61&&abs(z)<20.58&&abs((z+36)%8)<.62||abs(abs(x)-2.36)<.61&&abs(z)<20.58&&abs((z+36)%8-8)<.62||z<-23&&abs(abs(x)-1.88)<.25;
     const x=clamp(m.x+dx,-4.53,4.53),z=clamp(m.z+dz,-30.5,31.4);
     if(!blocked(x,m.z))m.x=x;
     if(!blocked(m.x,z))m.z=z;
     if(abs(m.x)>3.21&&!m.wish&&m.names[m.i+Math.sign(m.x)]&&(dx||dz))m.focus=Math.sign(m.x);
     m.y=1.65+(abs(m.x)<1.89?clamp((-m.z-23)/7)*2.85:0);
     if(m.z< -30.38&&abs(m.x)<1.88&&dz<0&&m.elapsed>2.1)exit()
   }
 }
 function actors(){
   const a=s.actors;a.length=0;
   for(const tr of s.trains){
     const d=tr.dir,q=tr.q;
     const add=(id,x,z,yaw,move)=>a.push({id:id+(d<0?43:0),x:x*d,z,y:0,a:yaw,walk:move?s.t*8.4+id:0});
     for(let j=0;j<7;j++){
       const door=j*8-24;
       if(abs(tr.z)<70){
          add(7+j,7.22,door+tr.z+1.85,-d*HPI,false);
          if(j%2===1)add(24+j,6.06,door+tr.z-1.52,d*HPI,false)
       }
       add(30+j,3.34,door+1.64+j%2,d*HPI+.12*j,false);
       const u=soft((q-2.33-j%3*.24)/2.91),leave=soft((q-.82)/2.68);
       if(u<1||abs(tr.z)<70)add(j,mix(3.71,6.89,u),door-.44+tr.z*u,d*HPI-u*1.23,u>0&&u<1);
       if(leave>0||abs(tr.z)<70)add(15+j,mix(6.36,1.36,leave),door+.35+tr.z*(1-leave)-max(0,q-3.51)*1.93,-d*HPI*(1-leave),q>.82)
     }
   }
 }
 function status(){
   const m=s,ride=m.ride,tr=ride||m.trains.find(v=>v.dir===m.focus),d=tr.dir,q=tr.q;
   const ni=ride&&q>dwell&&q<mid?m.i+d:m.i;
   const onboard=ride&&q>dwell;
   const stamp=[m.i,m.focus,!!ride,ni,onboard,m.wish,m.auto?.on,!!m.skip,!!m.leave,round(q*6),m.note].join('/');
   if(stamp===m.mark)return;m.mark=stamp;
   $('metroName').textContent=(onboard?'下一站　':'')+m.names[ni];
   $('metroTrace').innerHTML=m.names.map((name,j)=>'<span class="'+(j===ni?'here':'')+'">'+name+'</span>').join('');
   $('metroWays').hidden=!!ride;$('metroExit').hidden=!!ride;
   for(let r of m.trains){
      const b=$(r.dir>0?'metroSouth':'metroNorth'),yes=!!m.names[m.i+r.dir];
      b.disabled=!yes;b.classList.toggle('picked',r.dir===m.focus);
      b.textContent=(r.dir<0?'← ':'')+dirName(r.dir)+(r.dir>0?' →':'')+'　'+(!yes?'区间终点':boardTime(r)?'已开门':r.q<.8?'到站':r.q<dwell?'关门中':ceil(span-r.q)+' 秒')
   }
   $('metroGo').textContent=m.auto?(m.auto.on?'上车中':'下车中'):'E　'+(ride?boardTime(tr)?'下车':m.skip?'取消下车':'到站下车':boardTime(tr)?'上车':m.wish?'取消候车':'候车');
   $('metroGo').disabled=!!m.auto;
   $('metroHint').textContent=ride?(m.leave?'终点到了，请下车':m.skip?'到站自动下车':'开往 '+dirName(d)+'　·　拖动环顾车厢'):(m.wish?'开往 '+dirName(d)+' · 开门后自动上车':m.note||'WASD 移动　·　拖动环顾　·　1 / 2 选方向')
 }
 function paint(){
   if(!s)return;
   actors();status();MetroArt.draw(s)
 }
 for(const type of ['keydown','keyup'])window.addEventListener(type,e=>{
   if(!s||e.ctrlKey||e.metaKey||e.altKey)return;
   const k=e.code;e.preventDefault();e.stopImmediatePropagation();
   if(type==='keyup'){keys.delete(k);return}
   if(e.repeat)return;
   keys.add(k);
   if(k==='KeyE'||k==='Enter'||k==='KeyF')act();
   if(k==='Digit1')choose(-1);if(k==='Digit2')choose(1);
   if(k==='Escape'||k==='KeyQ'){
      if(!s.ride)exit();else if(boardTime(s.ride))act();else{s.skip=true;s.note='到站自动下车'}
   }
 },true);
 addEventListener('blur',()=>{keys.clear();drag=null});
 return {active:()=>!!s,index,near,enter,exit,act,step,paint}
})();
