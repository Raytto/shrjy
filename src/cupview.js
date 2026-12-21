// The cup borrows the normal driving pad and handbrake. Everything else,
// including the route overlay, lives in a single non-interactive layer.
const CupView=(()=>{
 const css=`
body.cup-driving #hud>:not(#mobile):not(#releaseNote),
body.cup-driving :is(#battle,#marks,#atlasQuick,#mapTarget,#postcard),
body.cup-driving #hud #mobile>:not(#stick):not(#leap){display:none!important}
body.cup-driving #hud.touch #mobile{bottom:0!important;left:0;right:0;position:absolute}
body.cup-driving #hud.touch #mobile #stick{left:max(15px,env(safe-area-inset-left));bottom:max(16px,env(safe-area-inset-bottom));width:clamp(84px,25vh,118px);height:clamp(84px,25vh,118px);background:#08132283;box-shadow:inset 0 0 0 2px #ffffff8c,0 2px 8px #0516254d}
body.cup-driving #hud.touch #mobile #leap{right:calc(max(14px,env(safe-area-inset-right)) + 85px);bottom:max(17px,env(safe-area-inset-bottom));width:56px;height:56px;color:#fff;font-size:14px;background:#101d2edd;box-shadow:inset 0 0 0 2px #ffffff84}
#cupView{
 --acid:#edff50;--sky:#70f8f5;--night:#081423;--glass:linear-gradient(115deg,#0a1729f2,#0d1c32d6);
 --edge:clamp(13px,2.15vmin,29px);--l:max(var(--edge),env(safe-area-inset-left));--r:max(var(--edge),env(safe-area-inset-right));--t:max(var(--edge),env(safe-area-inset-top));--b:max(var(--edge),env(safe-area-inset-bottom));
 position:fixed;inset:0;z-index:4;pointer-events:none;overflow:hidden;
 color:white;font:700 14px/1.12 var(--num),"Microsoft YaHei UI",sans-serif;font-variant-numeric:tabular-nums;
 background:linear-gradient(180deg,#02102b3b,transparent 17%,transparent 77%,#03112a33)}
#cupView *{box-sizing:border-box}
#cupView .cp-left,#cupView .cp-clock,#cupView .cp-map,#cupView .cp-dial,#cupView .cp-keys,#cupView .cp-start,#cupView .cp-ops,#cupGas{position:absolute}
#cupView .cp-left{top:var(--t);left:var(--l)}
#cupView .cp-header{display:flex;gap:3px;filter:drop-shadow(0 4px 5px #06112647)}
#cupView .cp-rank,#cupView .cp-lap{height:68px;display:flex;align-items:center;gap:5px;position:relative;background:var(--glass);clip-path:polygon(12px 0,100% 0,calc(100% - 12px) 100%,0 100%)}
#cupView .cp-rank{background:linear-gradient(120deg,#faff89,var(--acid) 60%,#c4ec39);color:var(--night);padding:2px 24px 0 20px}
#cupView .cp-rank b,#cupView .cp-lap b,#cupView .cp-kph{font:italic 900 52px/.96 var(--num);letter-spacing:-2px}
#cupView .cp-header small{display:grid;gap:3px;margin-left:6px;font:800 12px/1 "Microsoft YaHei UI",sans-serif;letter-spacing:1px}
#cupView .cp-header em{font:italic 800 18px/1 var(--num);letter-spacing:0;opacity:.82}
#cupView .cp-lap{margin-left:-10px;padding:2px 25px 0 19px;gap:9px}
#cupView .cp-lap b{font-size:41px}
#cupView .cp-lap small{color:#d5e3ef}
#cupView .cp-lap i{position:absolute;bottom:0;left:0;right:8px;height:4px;background:#ffffff35}
#cupView .cp-lap u{display:block;width:100%;height:100%;background:var(--sky);transform-origin:left}
#cupView .cp-table{display:grid;gap:3px;margin-top:9px;width:206px;filter:drop-shadow(0 2px 2px #08101742)}
#cupView .cp-row{height:27px;background:linear-gradient(100deg,#071426ed,#0c1b30ba);display:flex;align-items:center;gap:10px;border-left:3px solid #dae7fe7d;clip-path:polygon(0 0,100% 0,calc(100% - 6px) 100%,0 100%);padding:0 15px 0 9px}
#cupView .cp-row strong{font:italic 900 17px/1 var(--num);width:14px}
#cupView .cp-row span{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px}
#cupView .cp-row em{font:700 13px var(--num);color:#b0cadb}
#cupView .cp-row.cp-me{color:var(--night);background:var(--acid);border-color:#fff}
#cupView .cp-row.cp-me em{color:inherit}
#cupView .cp-clock{right:var(--r);top:var(--t);padding:10px 15px 8px 23px;min-width:194px;text-align:right;background:var(--glass);clip-path:polygon(12px 0,100% 0,100% 100%,0 100%);border-right:4px solid var(--sky)}
#cupView .cp-clock div{display:flex;justify-content:flex-end;gap:8px;align-items:center}
#cupView .cp-clock svg{color:var(--sky);width:18px;height:18px;stroke-width:2.6}
#cupView .cp-clock b{font:italic 900 31px/1 var(--num);letter-spacing:-.7px}
#cupView .cp-clock small{display:block;margin-top:4px;color:#cce0ee;font-size:12px}
#cupView .cp-clock small i{display:inline-block;width:25px;height:10px;transform:skew(-15deg);margin-right:8px;background:repeating-conic-gradient(#deecf7 0 25%,transparent 0 50%) 0 0/10px 10px}
#cupView .cp-map{left:var(--l);bottom:var(--b);width:clamp(155px,24vmin,236px);aspect-ratio:176/142;
 background:radial-gradient(ellipse,#071427ab 18%,#08172c78 54%,transparent 72%)}
#cupView .cp-map svg,#cupView .cp-dial svg{display:block;width:100%;height:100%;stroke:none}
#cupView .cp-map svg{filter:drop-shadow(0 2px 3px #0511288a)}
#cupView .cp-dial{right:var(--r);bottom:var(--b);width:clamp(165px,25vmin,238px);aspect-ratio:1/1;filter:drop-shadow(0 3px 6px #06152a5c)}
#cupView .cp-readout{position:absolute;inset:27% 0 auto;text-align:center;display:flex;flex-direction:column;align-items:center}
#cupView .cp-kph{font-size:clamp(52px,8vmin,74px);letter-spacing:-2px;padding-right:5px}
#cupView .cp-unit{font:bold italic 12px/1 var(--num);color:var(--acid);letter-spacing:2px;margin:3px 0 11px}
#cupView .cp-best{font-size:12px;color:#d6e4f0}
#cupView .cp-keys{bottom:var(--b);left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:14px;background:#061426c7;clip-path:polygon(9px 0,100% 0,calc(100% - 9px) 100%,0 100%);padding:7px 18px;color:#ebf5ff;font-size:12px;white-space:nowrap}
#cupView .cp-keys kbd{color:var(--acid);margin-right:5px}
#cupView .cp-start{top:34%;left:50%;transform:translate(-50%,-50%);text-align:center;filter:drop-shadow(0 4px 3px #06102672);white-space:nowrap}
#cupView .cp-start strong{font:italic 900 clamp(66px,15vmin,148px)/1 var(--num);padding-right:.12em;color:#fff;text-shadow:0 3px #172337,0 6px #081426}
#cupView .cp-start.cp-go strong{color:var(--acid)}
#cupView .cp-lights{display:flex;gap:7px;padding:6px 12px;background:#0b1424ee;transform:skew(-13deg);margin:6px auto 0;width:max-content}
#cupView .cp-lights i{width:23px;height:6px;background:#3e4b5e}
#cupView .cp-lights i.on{background:#ff5c53;box-shadow:0 0 10px #ff544c88}
#cupView .cp-go .cp-lights i{background:var(--acid);box-shadow:0 0 10px #ecff5999}
#cupView .cp-ops,#cupGas,#cupView.cp-hand .cp-keys,#cupView.cp-hand .cp-table{display:none}
#cupView.cp-hand .cp-ops{display:flex;gap:6px;top:calc(var(--t) + 77px);right:var(--r)}
#cupView .cp-ops button{font-size:13px;height:40px;min-width:58px;padding:0 8px;color:#fff;background:#0a182dda;border-radius:7px;box-shadow:inset 0 0 0 1px #ffffff49}
#cupView .cp-ops svg{width:17px;height:17px}
#cupView.cp-hand .cp-map{top:calc(var(--t) + 77px);bottom:auto;width:clamp(118px,26vmin,196px)}
#cupView.cp-hand .cp-dial{left:50%;transform:translateX(-50%);right:auto;width:clamp(90px,19vmin,150px)}
#cupView.cp-hand .cp-kph{font-size:clamp(30px,6vmin,48px);letter-spacing:-1px}
#cupView.cp-hand .cp-unit{font-size:10px;margin-top:2px}
#cupView.cp-hand .cp-best{display:none}
#cupView.cp-hand #cupGas{display:flex;flex-direction:column;gap:4px;width:74px;height:100px;right:var(--r);bottom:var(--b);font-size:16px;color:#0b1628;background:var(--acid);border-radius:19px;box-shadow:0 4px 0 #9ab92b,inset 0 0 0 2px #fff8;touch-action:none}
#cupView button{pointer-events:auto}
#cupBrake{display:none;position:absolute}
#cupView.cp-hand #cupBrake{display:flex;right:calc(var(--r) + 83px);bottom:var(--b);height:61px;width:69px;touch-action:none;border-radius:17px;background:#dc4b42;color:white;font-size:15px;box-shadow:0 4px 0 #972d27,inset 0 0 0 2px #fff7}
body.cup-driving #hud.touch #mobile #leap{bottom:calc(max(15px,env(safe-area-inset-bottom)) + 69px);height:47px}
#cupGas svg{width:30px;height:30px;stroke-width:3}
#cupGas.active,#cupBrake.active{transform:translateY(3px);filter:brightness(1.14);box-shadow:none!important}
@media(max-width:850px),(max-height:520px){
 #cupView .cp-keys,#cupView .cp-table{display:none}
 #cupView .cp-rank,#cupView .cp-lap{height:49px;padding:1px 16px 0;gap:4px}
 #cupView .cp-header b{font-size:34px;letter-spacing:-1px}
 #cupView .cp-header small{font-size:10px;letter-spacing:0}
 #cupView .cp-header em{font-size:14px}
 #cupView .cp-clock{padding:6px 8px 5px 16px;min-width:131px;border-right-width:3px}
 #cupView .cp-clock div{gap:4px}
 #cupView .cp-clock b{font-size:21px}
 #cupView .cp-clock svg{width:14px;height:14px}
 #cupView .cp-clock small{font-size:10px}
 #cupView.cp-hand .cp-map,#cupView.cp-hand .cp-ops{top:calc(var(--t) + 56px)}
 #cupView .cp-ops button{height:37px;min-width:55px;gap:4px;font-size:12px}
 #cupView .cp-ops svg{width:14px;height:14px}
}
@media(max-width:540px){
 #cupView{--edge:9px}
 #cupView .cp-keys{display:none}
 #cupView.cp-hand .cp-map{width:107px}
 #cupView .cp-dial{width:139px}
 #cupView .cp-kph{font-size:44px}
 #cupView.cp-hand .cp-dial{left:46%;width:84px}
 #cupView.cp-hand .cp-kph{font-size:28px}
 #cupView.cp-hand #cupBrake{right:calc(var(--r) + 68px);height:50px;width:51px;font-size:12px}
 #cupView.cp-hand #cupGas{width:62px;height:88px;font-size:14px}
 body.cup-driving #hud.touch #mobile #leap{right:calc(max(10px,env(safe-area-inset-right)) + 71px);bottom:calc(max(10px,env(safe-area-inset-bottom)) + 56px);width:45px;height:42px;font-size:12px}
 body.cup-driving #hud.touch #mobile #stick{left:max(10px,env(safe-area-inset-left));width:86px;height:86px}
}
@media(max-width:350px){
 #cupView .cp-lap,#cupView .cp-rank{padding:0 14px}
 #cupView .cp-header b{font-size:30px}
 #cupView .cp-clock{min-width:118px}
 #cupView .cp-clock b{font-size:19px}
 #cupView.cp-hand .cp-dial{left:45%;width:76px}
}
@media(max-height:340px){#cupView.cp-hand .cp-map{width:94px}#cupView .cp-start{top:39%}}
#cupView .cp-nav{position:absolute;left:50%;top:var(--t);transform:translateX(-50%);text-align:center;background:var(--glass);border-bottom:3px solid var(--sky);border-radius:6px;padding:8px 20px;white-space:nowrap}
#cupView .cp-nav b{font-size:clamp(18px,2vw,30px);color:var(--sky)}
#cupView .cp-nav small{display:block;margin-top:4px;font-size:13px}
#cupView .cp-nav.warn b{color:#ffca57}
#cupView .cp-nav.good{background:#0b6357ee;border-color:#affff4}
#cupView .cp-nav.good b{color:white}
@media(max-width:860px){#cupView .cp-nav{padding:5px 10px}#cupView .cp-nav small{font-size:11px}}
@media(max-width:600px){
 #cupView .cp-nav{top:calc(var(--t) + 108px)}
 #cupView.cp-hand .cp-nav{top:calc(var(--t) + 105px);left:64%;padding:5px 7px}
 #cupView .cp-nav b{font-size:15px}
 #cupView .cp-header .cp-lap{padding:0 12px;gap:4px}
 #cupView .cp-header .cp-lap b{font-size:24px}
}
`;
 let host,ui,rows,dots,route,session,gasID=null,brakeID=null,hand,lastMap,lastTable;
 const text=(node,value)=>{if(node.textContent!==value)node.textContent=value};
 const t2=n=>String(n).padStart(2,'0');
 // Board, laps and receipts share one rounded hundredth. Work from
 // integral milliseconds first, including at a minute boundary.
 const hundredths=t=>Math.max(0,Math.floor((Math.round((t||0)*1000)+5)/10));
 function resultTime(t){
   const v=hundredths(t);
   return Math.floor(v/6000)+'′'+t2(Math.floor(v/100)%60)+'.'+t2(v%100)+'″'
 }
 function clockTime(t){
   const v=hundredths(t);
   return t2(Math.floor(v/6000))+':'+t2(Math.floor(v/100)%60)+'.'+t2(v%100)
 }
 function release(e){
   if(brakeID!==null&&(e?.pointerId==null||e.pointerId===brakeID)){
     brakeID=null;pressed.delete('reverse');ui.brake.classList.remove('active');
     if(e?.pointerId!=null&&gasID!==null)pressed.add('gas')
   }
   if(gasID===null||e?.pointerId!=null&&e.pointerId!==gasID)return;
   gasID=null;pressed.delete('gas');
   ui.gas.classList.remove('active')
 }
 function mount(){
   const style=document.createElement('style');
   style.textContent=css;
   document.head.appendChild(style);
   host=document.createElement('section');
   host.id='cupView';host.setAttribute('aria-label','环球飞环比赛');
   const marks=Array.from({length:26},(_,i)=>{
     const color=i>21?'#ff905c':i%5?'#97aabd':'#edf6ff';
     return '<path stroke="'+color+'" stroke-width="'+(i%5?1.5:2.4)+'" d="M100 21v'+(i%5?4:8)+'" transform="rotate('+(-125+i*10)+' 100 100)"/>'
   }).join('');
   host.innerHTML=`
    <div class="cp-left">
      <div class="cp-header">
        <div class="cp-rank"><b data-ref="rank"></b><small>名次<em data-ref="total"></em></small></div>
        <div class="cp-lap"><b data-ref="lap"></b><small><span data-ref="unit">圈数</span><em data-ref="limit">/ 2</em></small><i><u data-ref="bar"></u></i></div>
      </div>
      <div class="cp-table">${'<div class="cp-row"><strong></strong><span></span><em></em></div>'.repeat(3)}</div>
    </div>
    <div class="cp-nav" data-ref="nav" hidden><b data-ref="turn"></b><small data-ref="goal"></small></div>
    <div class="cp-clock">
      <div><svg><use href="#i-time"/></svg><b data-ref="clock"></b></div>
      <small><i></i><span data-ref="split"></span></small>
    </div>
    <div class="cp-map">
      <svg viewBox="0 0 176 142" role="img" aria-label="赛道和实时车位">
        <path id="cupLoop" data-ref="path" pathLength="1" fill="none"/>
        <use href="#cupLoop" stroke="#051329" stroke-width="8"/>
        <use href="#cupLoop" stroke="#e9f5ff" stroke-width="4.2"/>
        <use href="#cupLoop" data-ref="trace" stroke="#61f4ec" stroke-width="4.2" stroke-dasharray="1" stroke-dashoffset="1"/>
        <g data-ref="flag" stroke="#0b1422" stroke-width="1.2"><path fill="#fff" d="M-4-13h12v8H-4zM-4-13V0"/><path fill="#122135" stroke="none" d="M-4-13h4v4h-4zM4-13h4v4H4zM0-9h4v4H0z"/></g>
        <g data-ref="rivals"></g><circle data-ref="checkpoint" r="5.5" stroke="#fff" stroke-width="2" fill="#fa882b"/>
        <path data-ref="arrow" d="M0-9 7 7 0 4-7 7Z" fill="#edff50" stroke="#051324" stroke-width="2"/>
      </svg>
    </div>
    <div class="cp-dial">
      <svg viewBox="0 0 200 200" aria-hidden="true">
        <defs><radialGradient id="cupDialShade"><stop stop-color="#071223" stop-opacity=".94"/><stop offset=".86" stop-color="#0c1b30" stop-opacity=".83"/><stop offset="1" stop-color="#071122" stop-opacity=".56"/></radialGradient></defs>
        <circle cx="100" cy="100" r="96" fill="url(#cupDialShade)" stroke="#ffffff38" stroke-width="1.3"/>
        <g transform="rotate(145 100 100)" stroke-linecap="butt">
         <circle cx="100" cy="100" r="87" pathLength="360" stroke="#ffffff38" stroke-width="9" stroke-dasharray="250 360"/>
         <circle cx="100" cy="100" r="87" pathLength="360" stroke="#edff50" stroke-width="9" data-ref="power" stroke-dasharray="0 360"/>
        </g>
        ${marks}
        <g data-ref="needle"><path fill="#fcfdff" d="M96 5h8l-4 19Z"/></g>
        <path d="M86 177h7l-4 8h-7zm11 0h7l-4 8h-7zm11 0h7l-4 8h-7z" fill="#edff50"/>
      </svg>
      <div class="cp-readout"><b class="cp-kph" data-ref="speed"></b><span class="cp-unit">KM/H</span><span class="cp-best" data-ref="best"></span></div>
    </div>
    <div class="cp-keys"><span><kbd>W / ↑</kbd>加速</span><span><kbd>X</kbd>视角</span><span><kbd>R</kbd>复位</span><span><kbd>U</kbd>菜单</span></div>
    <div class="cp-start" data-ref="start"><strong data-ref="count"></strong><div data-ref="model"></div><div class="cp-lights"><i></i><i></i><i></i></div></div>
    <div class="cp-ops"><button type="button" data-ref="camera">视角</button><button type="button" data-ref="reset"><svg><use href="#i-reset"/></svg>复位</button><button type="button" data-ref="menu"><svg><use href="#i-menu"/></svg>菜单</button></div>
    <button id="cupBrake" type="button" data-ref="brake" aria-label="刹车或倒车">刹车</button>
    <button id="cupGas" type="button" data-ref="gas" aria-label="按住油门冲刺"><svg><use href="#i-up"/></svg>油门</button>`;
   ui=Object.fromEntries(Array.from(host.querySelectorAll('[data-ref]'),el=>[el.dataset.ref,el]));
   rows=Array.from(host.querySelectorAll('.cp-row'));
   ui.lights=Array.from(host.querySelectorAll('.cp-lights i'));
   ui.reset.onclick=()=>{release();GrandPrix.recover()};
   ui.menu.onclick=()=>{release();GrandPrix.menu()};
   ui.camera.onclick=()=>cycleCamera();
   ui.brake.onpointerdown=e=>{
      e.preventDefault();
      if(brakeID!==null||!session||session.finished)return;
      brakeID=e.pointerId;
      try{ui.brake.setPointerCapture(brakeID)}catch{}
      pressed.delete('gas');pressed.add('reverse');ui.brake.classList.add('active')
   };
   ui.brake.onpointerup=ui.brake.onpointercancel=ui.brake.onlostpointercapture=release;
   ui.gas.onpointerdown=e=>{
      e.preventDefault();
      if(gasID!==null||!session||session.finished)return;
      gasID=e.pointerId;
      try{ui.gas.setPointerCapture(gasID)}catch{}
      if(brakeID===null)pressed.add('gas');ui.gas.classList.add('active')
   };
   ui.gas.onpointerup=ui.gas.onpointercancel=ui.gas.onlostpointercapture=release;
   document.body.appendChild(host)
 }
 // Resample the centreline only on entry. Move the markers in viewBox
 // coordinates, independently of the phone's orientation and pixel ratio.
 function buildMap(r){
   const track=r.course||r.circuit||GlobalTrack,length=track.length,points=[],n=512;
   let loX=Infinity,hiX=-Infinity,loZ=Infinity,hiZ=-Infinity;
   for(let i=0;i<n+(r.course?1:0);i++){
     const {x,z}=track.at(i*length/n);
     loX=Math.min(loX,x);hiX=Math.max(hiX,x);loZ=Math.min(loZ,z);hiZ=Math.max(hiZ,z);
     points.push({x,z})
   }
   const s=Math.min(148/Math.max(1,hiX-loX),112/Math.max(1,hiZ-loZ));
   const X=x=>88+(x-(loX+hiX)*.5)*s,Z=z=>72+(z-(loZ+hiZ)*.5)*s;
   const finish=r.course?points.at(-1):points[0];
   ui.path.setAttribute('d','M'+points.map(p=>X(p.x).toFixed(2)+' '+Z(p.z).toFixed(2)).join('L')+(r.course?'':'Z'));
   ui.flag.setAttribute('transform','translate('+X(finish.x)+' '+Z(finish.z)+')');
   ui.checkpoint.style.display=r.course?'':'none';
   const dot=fill=>'<circle r="3.6" stroke="#081325" stroke-width="1.55" fill="'+fill+'"/>';
   ui.rivals.innerHTML=r.course?.water?r.riders.filter(t=>!t.me).map(t=>dot('#'+t.car.color.toString(16).padStart(6,'0'))).join(''):
     dot('#f8fcff').repeat(Math.max(0,r.riders.length-1));
   dots=Array.from(ui.rivals.children);
   return {points,length,X,Z}
 }
 function markers(r,me,f){
   const {X,Z}=route;
   if(r.course){
     const g=r.course.gates[me.next];
     ui.checkpoint.setAttribute('cx',X(g.x));ui.checkpoint.setAttribute('cy',Z(g.z))
   }
   let j=0;
   for(const t of r.riders){
     const c=t.car,x=clamp(X(c.x),9,167),z=clamp(Z(c.z),9,133);
     const tr='translate('+x.toFixed(2)+' '+z.toFixed(2)+')';
     if(t===me){
        const angle=c.a*180/Math.PI;
        ui.arrow.setAttribute('transform',tr+'rotate('+angle.toFixed(1)+')')
     }else dots[j++].setAttribute('transform',tr)
   }
   ui.trace.setAttribute('stroke-dashoffset',1-f);
   ui.bar.style.transform='scaleX('+f+')'
 }
 function leaderboard(r,me,pos){
    const ahead=r.riders.filter(t=>t!==me).sort((a,b)=>(a.finish??Infinity)-(b.finish??Infinity)||b.progress-a.progress||a.bib-b.bib);
    ahead.splice(pos-1,0,me);
    const offset=Math.max(0,Math.min(pos-2,ahead.length-3));
    rows.forEach((row,i)=>{
      const t=ahead[i+offset];
      row.hidden=!t;if(!t)return;
      const diff=Math.round(t.progress-me.progress);
      row.classList.toggle('cp-me',t===me);
      text(row.children[0],String(i+offset+1));
      text(row.children[1],t===me?'你':t.name);
      text(row.children[2],t.finish!=null?'完赛':t===me?'':(diff>0?'+':'')+diff+' m')
    })
 }
 function clear(){
   if(!session)return;
   release();session=null;route=null;hand=null;
   window.removeEventListener('blur',release);window.removeEventListener('pointerup',release);
   window.removeEventListener('pointercancel',release);
   document.body.classList.remove('cup-driving');host.hidden=true
 }
 function paint(r){
   if(!r?.cup||r.finished){clear();return}
   const me=r.riders.find(t=>t.me);
   if(!me||!(r.course||r.circuit||GlobalTrack).length){clear();return}
   if(!host)mount();
   if(session!==r){
     clear();session=r;route=buildMap(r);PadHud.cup();
     host.setAttribute('aria-label',r.row.name+'比赛');
     ui.nav.hidden=!r.course&&!r.circuit;
     ui.lights=Array.from(ui.start.querySelectorAll('.cp-lights i'));
     const lamps=r.circuit?5:3;
     if(ui.lights.length!==lamps){
        ui.start.querySelector('.cp-lights').innerHTML='<i></i>'.repeat(lamps);
        ui.lights=Array.from(ui.start.querySelectorAll('.cp-lights i'))
     }
     text(ui.unit,r.course?'过门':'圈数');
     text(ui.limit,'/ '+(r.course?r.course.gates.length:r.laps||2));
     lastMap=lastTable=-Infinity;
     window.addEventListener('blur',release);
     window.addEventListener('pointerup',release);
     window.addEventListener('pointercancel',release);
     document.body.classList.add('cup-driving')
   }
   if(hand!==touchUI){
     release();hand=touchUI;host.classList.toggle('cp-hand',hand)
   }
   const hide=typeof mutedUI!=='undefined'&&mutedUI;
   if(host.hidden!==hide)host.hidden=hide;
   if(hide||typeof paused!=='undefined'&&paused){release();return}
   if(brakeID!==null)pressed.add('reverse');else if(gasID!==null)pressed.add('gas');
   const time=r.time||0,lap=r.lap||1,pos=r.place||1;
   const speed=speedKmh(Math.abs(me.speed??r.car.sp));
   const f=Math.max(0,Math.min(1,me.progress/route.length-(lap-1)));
   text(ui.rank,String(pos));text(ui.total,'/ '+r.riders.length);
   text(ui.lap,String(r.course?me.next:lap));text(ui.clock,clockTime(time));
   text(ui.split,me.offRoute?r.course?.water?'折返补门 · '+(hand?'点复位':'R 复位'):(hand?'偏离赛道 · 点复位':'偏离赛道 · R 复位'):(r.online||r.course?.water)&&Number.isFinite(r.left)?
      '剩余 '+floor(ceil(r.left/1000)/60)+':'+String(ceil(r.left/1000)%60).padStart(2,'0'):r.lastLap?'上圈 '+clockTime(r.lastLap):r.row.name);
   if(r.course){
     const info=RouteCup.nav(r),g=r.course.gates[me.next];
     ui.nav.classList.toggle('warn',!!info.warning);
     ui.nav.classList.toggle('good',r.flash>0);
     text(ui.turn,info.cue+'　'+info.distance+' m');
     text(ui.goal,(r.flash>0?'✓ 已通过　':'')+(r.course.water?(me.next===r.stations-1?'⚑ 终点门':'第 '+(me.next+1)+' 门')+' · '+round(r.course.length-me.progress)+' m 至终点':'第 '+(me.next+1)+' 门 · '+round(blip(r.car,g))+' m'))
   }
   if(r.circuit){
     const q=r.circuit,info=Circuits.profile(q,r.car.def).guide(me.progress,me.speed),en=window.parkLanguage.en;
     const backwards=abs(ang(q.at(me.progress).a,r.car.a))>1.84&&me.speed>1;
     const missed=me.offRoute;
     const turn=missed?(en?'Reset to resume':'偏离赛道 · 请复位'):backwards?(en?'Wrong way':'逆向行驶'):
       !info.bend?(en?'Straight':'直道'):((info.bend>0?'↱ ':'↰ ')+(info.warning?(en?'Brake ':'制动 '):'')+info.dist+' m');
     ui.nav.classList.toggle('warn',missed||backwards||info.warning);
     ui.nav.classList.toggle('good',false);
     text(ui.turn,turn);
     const state=r.car.dynamics;
     const effect=state?.effect||'',label=state?.hand?(en?'Handbrake':'手刹拉起'):en?effect:({SPIN:'烧胎',PUSH:'推头',LOCK:'抱死',DRIFT:'漂移'})[effect]||effect;
     const gear=r.car.sp<-.19?'R':r.car.def.gears===1?(r.car.def.ev?'EV':'D'):'D'+(state?.gear||1);
     text(ui.goal,(info.bend&&!missed?(en?'Target ':'建议 ')+info.target+' km/h　':'')+gear+'　'+(label||r.car.def.layout))
   }
   text(ui.brake,r.car.sp<-.19?'倒车':'刹车');
   if(hand&&r.started&&time>1&&pressed.has('gas')&&abs(r.car.sp)<.65){
     r.blockedAt??=time;
     if(time-r.blockedAt>.65){
       text(ui.turn,'长按刹车倒车');text(ui.goal,'或点复位');ui.nav.hidden=false
     }
   }else{
     r.blockedAt=null;
     if(!r.course&&!r.circuit)ui.nav.hidden=true
   }
   text(ui.model,r.course?.water?'锦江快艇':r.online?(carNames[r.car.style]||''):'');
   text(ui.best,'极速 '+speedKmh(r.best));
   if(ui.speed.textContent!==String(speed)){
     text(ui.speed,String(speed));
     const a=Math.min(1,speed/max(100,r.car.def.top*3.6))*250;
     ui.power.setAttribute('stroke-dasharray',a.toFixed(1)+' 360');
     ui.needle.setAttribute('transform','rotate('+(a-125).toFixed(1)+' 100 100)')
   }
   const count=Math.max(0,Math.ceil(r.countdown)),cue=count?String(count):time<.83?'GO!':'';
   if(cue&&r.circuit){
     const lit=min(5,1+floor((3-r.countdown)*5/3));
     ui.lights.forEach((e,i)=>e.classList.toggle('on',i<lit))
   }
   if(ui.count.textContent!==cue||ui.start.hidden===!!cue){
     text(ui.count,cue);ui.start.hidden=!cue;
     ui.count.classList.toggle('beat',!!(count%2));
     ui.start.classList.toggle('cp-go',!count);
     if(!r.circuit)ui.lights.forEach((e,i)=>e.classList.toggle('on',i<4-count))
   }
   if(time-lastMap>=.04||time<lastMap){
     lastMap=time;markers(r,me,f)
   }
   if(!hand&&(time-lastTable>=.117||time<lastTable)){
     lastTable=time;leaderboard(r,me,pos)
   }
 }
 return {paint,clear,release,resultTime}
})();
