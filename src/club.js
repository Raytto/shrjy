// Compact, isolated cabinet sessions. No city time, inventory or camera drift while playing.
const Club=(()=>{
 let v=null,c=null,s=null,held=new Set(),roof,score,tip;
 const ochre='#ffcf54',mist='#e8faff',jade='#69f5ce',red='#f46572',navy='#0a182d',W=920,H=500;
 const css=`<style>
 #sheet.club{padding:0;background:linear-gradient(#03101b99,#030d19bf);font-family:"Microsoft YaHei UI",sans-serif}
 .cL{background:#0d1b2a;width:min(94vw,105vh,960px);border:1px solid #4c6779;border-radius:17px;box-shadow:0 30px 90px #0009;overflow:hidden;user-select:none;pointer-events:auto;text-align:left}
 .cL *{box-sizing:border-box}.cL header,.cL footer,.cL nav{display:flex;align-items:center;gap:10px;padding:12px 18px}
 .cL header{background:linear-gradient(110deg,#18334c,#111e30);border-bottom:1px solid #b4c9eb24}
 .cL header .ch{flex:1}.cL small{font:800 clamp(10px,1.1vw,13px) Arial;letter-spacing:2px;color:#74e4d4}
 .cL h2{margin:2px 0 0;font-size:clamp(16px,2vw,24px);color:#fff;letter-spacing:1px}
 .cL strong{color:#ffdb70;font-size:clamp(15px,2vw,23px);font-weight:900;margin:0 10px 0 2px;font-variant-numeric:tabular-nums}
 .cL canvas{display:block;position:relative;inset:auto;cursor:crosshair;width:100%;height:auto;aspect-ratio:920/500;touch-action:none;outline:none}
 .cL p{margin:0;padding:12px 18px 4px;color:#b1c7d7;font-weight:500;font-size:clamp(12px,1.35vw,15px);line-height:1.45}
 .cL button{font:800 clamp(12px,1.4vw,16px) "Microsoft YaHei UI",sans-serif;padding:10px 15px;color:#f2f9ff;background:#203852;border:1px solid #547089;border-radius:8px;cursor:pointer;min-height:37px;touch-action:none;white-space:nowrap}
 #sheet.club .cL button{min-width:0;width:auto;letter-spacing:0}#sheet.club .cL output{line-height:1.3}#sheet.club .cL footer{justify-content:space-between}
 .cL button:hover,.cL button:focus-visible{filter:brightness(1.22);outline:1px solid #9febfc}.cL button:active{transform:scale(.965)}
 .cL #clubGo{background:#ffca4a;border-color:#ffdf80;color:#131823;padding-inline:25px}
 .cL output{flex:1;font-weight:800;color:#7af1d4;font-size:clamp(12px,1.4vw,16px)}
 .cL #clubPower{width:17%;accent-color:#ffcf54}.cL label{color:#efc667;font-size:13px;font-weight:bold}
 @media(max-width:690px),(max-height:530px){.cL{width:min(96vw,111vh)}.cL header,.cL footer{padding:6px 10px;gap:5px;flex-wrap:wrap}.cL header small{font-size:8px;letter-spacing:1px}.cL h2{font-size:15px}.cL button,.cL #clubGo{padding:4px 8px;min-height:31px;font-size:12px}.cL p{font-size:12px;padding:6px 8px}.cL strong{font-size:13px;margin:0}.cL output{flex-basis:28%}.cL label{display:none}}
 @media (orientation:portrait){.cL{width:98vw}.cL header,.cL footer{padding:12px;gap:8px}.cL footer output{flex-basis:100%;font-size:15px}.cL button,.cL #clubGo{padding:9px 10px}.cL p{padding:10px 12px}}
 </style>`;
 function box(x,y,w,h,paint,r=0){
   c.fillStyle=paint;if(!r)c.fillRect(x,y,w,h);else{c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
 }
 function disc(x,y,r,p){c.beginPath();c.arc(x,y,r,0,PI*2);c.fillStyle=p;c.fill()}
 function line(x,y,u,w,p,b=2){c.beginPath();c.moveTo(x,y);c.lineTo(u,w);c.lineWidth=b;c.strokeStyle=p;c.stroke()}
 function textAt(label,x,y,size,p=mist,align='center'){
   c.textAlign=align;c.textBaseline='middle';c.fillStyle=p;c.font='900 '+size+'px "Microsoft YaHei UI",sans-serif';c.fillText(label,x,y)
 }
 function sky(a,b){const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,a);g.addColorStop(1,b);box(0,0,W,H,g)}
 function hear(pitch=660,last=.085,amp=.052,type='sine'){tone(pitch,pitch*1.32,last,amp,type)}
 function say(a,b){if(score.textContent!==a)score.textContent=a;if(tip.textContent!==b)tip.textContent=b}
 function resume(){
   held.clear();s=null;v=c=null;closeSheet(true);prev=performance.now()
 }
 function begin(p){
   held.clear();s={p,mode:p.kind,end:'',t:0,live:false,flash:'',life:0,points:0,rounds:0,alt:!!p.hard};
   if(p.kind==='billiard')poolInit();
   else if(p.kind==='arcade')runnerInit();
   else pingInit();
   $('clubGo').textContent=s.mode==='billiard'?'出杆':s.mode==='arcade'?'出发':'发球';
   draw()
 }
 function message(label,t=1.12){s.flash=label;s.life=t}
 function finish(a,b){
   s.end=a;s.live=false;$('clubGo').textContent='再来一局';s.result=b;
   if(b){cityFeat(b);award(180,a);for(let i=0;i<3;i++)tone([440,554,659][i],880,.14,.043,'triangle',i*.116)}
   else tone(354,109,.35,.068,'triangle')
 }
 function open(p){
   const pool=p.kind==='billiard',arc=p.kind==='arcade',hint=pool?'鼠标瞄准，单击或空格出杆。A / D 微调方向，滑杆调力度，六颗彩球全部落袋即可。':arc?'A / D 或点左右换道，收集 7 张黄车票。避开红色加班单，赶上末班地铁。':'鼠标、触屏或 A / D 左右移拍，碰到球自动回击。用拍边打斜线，先得 5 分获胜。';
   openSheet('club',css+'<section class="cL" role="dialog" aria-label="'+p.title+'"><header><div class="ch"><small>D4　 /　'+(pool?'BILLIARDS':arc?'ARCADE':'PING PONG')+'</small><h2>'+p.title+'</h2></div><strong id="clubScore"></strong><button id="clubExit">返回　Esc</button></header><canvas width="920" height="500" tabindex="0" id="clubCanvas"></canvas><p>'+hint+'</p><footer><output id="clubTip"></output><button id="clubL">◀ A</button><button id="clubR">D ▶</button>'+(pool?'<label for="clubPower">力度</label><input id="clubPower" type="range" min="18" max="100" value="100">':'')+'<button id="clubGo"></button><button id="clubReset">重来 R</button></footer></section>');
   roof=$('clubGo');score=$('clubScore');tip=$('clubTip');v=$('clubCanvas');c=v.getContext('2d');
   begin(p);
   $('clubReset').onclick=()=>begin(p);$('clubExit').onclick=resume;roof.onclick=action;
   if(pool)$('clubPower').oninput=e=>s.power=+e.target.value;
   v.onpointermove=e=>{if(s&&!s.end&&e.pointerType!=='touch'||s?.mode==='ping')aim(e)};
   v.onpointerdown=e=>{
     if(!s||e.button!==0)return;e.preventDefault();v.focus({preventScroll:true});
     if(s.end)return action();
     if(arc){const r=v.getBoundingClientRect();if(!s.live)action();else side(e.clientX<r.left+r.width*.5?-1:1);return}
     aim(e);if(!(pool&&e.pointerType==='touch'))action()
   };
   for(let d of [-1,1]){
     const b=$(d<0?'clubL':'clubR'),code=d<0?'KeyA':'KeyD';
     b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);held.add(code);side(d)};
     b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>held.delete(code);
     b.onclick=e=>{if(!e.detail)side(d)}
   }
   v.focus({preventScroll:true});hear(523);return true
 }
 function side(d){
   if(!s||s.end)return;
   if(s.mode==='arcade'){if(!s.live)action();s.lane=clamp(s.lane+d,0,2);hear(278,.035,.02,'triangle')}
   if(s.mode==='ping')s.want=clamp(s.want+d*.115,-1,1);
   if(s.mode==='billiard'&&!s.live)s.angle+=d*.0068
 }
 function aim(e){
   if(!s||s.end)return;
   let b=v.getBoundingClientRect(),x=(e.clientX-b.left)/b.width*W,y=(e.clientY-b.top)/b.height*H;
   if(s.mode==='billiard'&&!s.live){let a=s.b[0];if(hypot(x-a.x,y-a.y)>9)s.angle=atan2(y-a.y,x-a.x)}
   if(s.mode==='ping')s.want=clamp((x-460)/336,-1,1)
 }
 function key(e,k){
   e.preventDefault();e.stopPropagation();
   if(!s||e.repeat)return true;
   if(k==='Escape')resume();
   else if(k==='KeyR')begin(s.p);
   else if(k==='Space'||k==='Enter')action();
   else if(['KeyA','ArrowLeft','KeyD','ArrowRight'].includes(k)){held.add(k);side(k==='KeyA'||k==='ArrowLeft'?-1:1)}
   else if(s.mode==='billiard'&&['ArrowUp','ArrowDown'].includes(k))$('clubPower').value=s.power=clamp(s.power+(k==='ArrowUp'?5:-5),18,100);
   return true
 }
 addEventListener('keyup',e=>held.delete(e.code),true);addEventListener('blur',()=>held.clear());
 function action(){
   if(!s)return;if(s.end)return begin(s.p);if(s.live)return;
   if(s.mode==='billiard')strike();
   else if(s.mode==='ping')serve();
   else{s.live=true;roof.textContent='奔跑中';hear()}
 }
 function step(dt){
   if(!s||gate!=='club')return;
   const d=(held.has('KeyD')||held.has('ArrowRight')?1:0)-(held.has('KeyA')||held.has('ArrowLeft')?1:0);
   s.t+=dt;if(s.life>0)s.life-=dt;
   if(!s.end){
      if(s.mode==='billiard'){if(s.live)moveBalls(dt);else s.angle+=d*dt*.86}
      else if(s.mode==='arcade')runShift(dt);
      else pingShift(dt,d);
   }
   draw()
 }
 function draw(){
   if(s.mode==='billiard')drawPool();else if(s.mode==='arcade')drawShift();else drawPing();
   if(s.end){
     box(0,0,920,500,'#0713249c');box(213,172,494,152,'#0e2138f7',15);box(299,172,322,4,s.result?ochre:red);
     textAt(s.end,460,228,36,s.result?ochre:mist);textAt('空格再来一局　 /　 Esc 返回街区',460,282,20,jade)
   }else if(s.life>0){box(288,39,344,45,'#071324df',9);textAt(s.flash,460,62,20,ochre)}
 }

const pockets=[[56,53],[460,48],[864,53],[56,447],[460,452],[864,447]],R=13.55;
 function poolInit(){
   s.b=[];s.angle=-.016;s.power=+($('clubPower')?.value||100);s.penalty=false;s.scratch=false;
   let colors=['#f6f6ed','#ffbb2c','#4886ff','#ee4c50','#9956de','#ff873b','#34ba80'];
   for(let [i,x,y] of [[0,252,250],[1,609,250],[2,633,236],[3,633,264],[4,657,222],[5,657,250],[6,657,278]]){
     s.b.push({i,x,y,u:0,w:0,p:colors[i],away:false})
   }
 }
 function strike(){
   const b=s.b[0];if(b.away)return;
   s.live=true;s.poolAccumulator=0;s.penalty=false;s.before=s.points;s.rounds++;roof.textContent='走球中';
   const p=214+s.power*13.53;b.u=p*cos(s.angle);b.w=p*sin(s.angle);
   hear(249,.055,.1,'triangle');hiss(3600,670,.044,.066)
 }
 function moveBalls(dt){
   s.poolAccumulator+=dt*300;const m=floor(s.poolAccumulator+1e-8),t=1/300;if(!m)return;s.poolAccumulator-=m;let tap=0,moving=0;
   for(let k=0;k<m;k++){
     moving=0;
     for(let b of s.b){
       if(b.away)continue;
       b.x+=b.u*t;b.y+=b.w*t;
       if(pockets.some(([x,y])=>hypot(x-b.x,y-b.y)<31.5)){
         b.away=true;
         if(b.i){
            s.points++;message('进球！　'+s.points+' / 6');hear(545);
            if(s.points===1)cityFeat('pot');
         }else{s.scratch=true;message('白球落袋 · 稍后自动复位');tone(295,123,.2,.04)}
         continue
       }
       const ox=b.x,oy=b.y;
       b.x=clamp(b.x,55+R,865-R);b.y=clamp(b.y,51+R,449-R);
       if(b.x!==ox){tap=max(tap,abs(b.u)*.61);b.u*=-.86}
       if(b.y!==oy){tap=max(tap,abs(b.w)*.61);b.w*=-.86}
       for(let i=0;i<b.i;i++){
         const a=s.b[i];if(a.away)continue;
         const dx=b.x-a.x,dy=b.y-a.y,r=hypot(dx,dy);if(r>=2*R||r<.0001)continue;
         const nx=dx/r,ny=dy/r,shift=R-r*.5,imp=((a.u-b.u)*nx+(a.w-b.w)*ny)*.977;
         if(imp>0){a.u-=nx*imp;a.w-=ny*imp;b.u+=nx*imp;b.w+=ny*imp;tap=max(tap,imp)}
         a.x-=shift*nx;a.y-=shift*ny;b.x+=shift*nx;b.y+=shift*ny
       }
       const v=hypot(b.u,b.w),fr=v>4.6?max(0,1-t*(.79+93/v)):0;
       b.u*=fr;b.w*=fr;if(fr)moving++
     }
   }
   if(tap>37&&s.t>=(s.click||0)){s.click=s.t+.045;hear(340+min(tap*.49,405),.04,min(.062,tap*.00024),'triangle')}
   if(!moving){
      s.live=false;roof.textContent='出杆';const b=s.b[0];
      if(s.scratch){
        for(let i=0;i<25;i++){
          const x=250+i%5*33,y=250+floor(i/5)*33;
          if(!s.b.some(q=>q.i&&!q.away&&hypot(q.x-x,q.y-y)<30)){Object.assign(b,{x,y,u:0,w:0,away:false});break}
        }
        s.scratch=false;s.penalty=true
      }
      if(s.points===6)return finish('清台！  共 '+s.rounds+' 杆','pot');
      let target=s.b.filter(q=>q.i&&!q.away).sort((a,b)=>a.x-b.x)[0];s.angle=atan2(target.y-b.y,target.x-b.x)
   }
 }
 function drawPool(){
    sky('#152133','#091321');box(12,7,896,486,'#774123',30);
    box(18,14,884,472,'#ad6334',25);box(24,18,872,463,'#683925',22);
    box(38,34,844,432,'#165145',10);
    const g=c.createRadialGradient(450,180,3,460,250,470);g.addColorStop(0,'#238e72');g.addColorStop(1,'#0f6754');
    box(55,51,810,398,g);
    line(252,52,252,448,'#bcf7e048');disc(252,250,4,'#cef8e47a');
    for(let i=1;i<=7;i++)if(i!==4)for(let y of [26,474])disc(56+i*101,y,3,'#f4d489');
    for(let x of [30,890])for(let i=1;i<4;i++)disc(x,50+100*i,3,'#f4d489');
    for(let [x,y] of pockets){disc(x,y,29,'#332322');disc(x,y,26,'#040d17')}
    textAt('D4　 /　 AFTER HOURS',460,354,21,'#a9ffde35');
    let b=s.b[0];if(!s.live&&!s.end&&!b.away){
       const dx=cos(s.angle),dy=sin(s.angle);let x=b.x,y=b.y,q=null;
       for(let i=0;i<1010;i++){
         x+=dx;y+=dy;if(x<=55+R||x>=865-R||y<=51+R||y>=449-R)break;
         q=s.b.find(z=>!z.away&&z.i&&hypot(x-z.x,y-z.y)<2*R);if(q)break
       }
       c.setLineDash([6,7]);line(b.x,b.y,x,y,'#ffffffb5',2);c.setLineDash([]);
       disc(x,y,R,'#eefbff58');if(q)line(q.x,q.y,q.x+(q.x-x)*2.14,q.y+(q.y-y)*2.14,'#ffed98cb',3);
       const p=R+6+s.power*.21;
       line(b.x-dx*(p+200),b.y-dy*(p+200),b.x-dx*p,b.y-dy*p,'#ffd196',7);
       line(b.x-dx*(p+207),b.y-dy*(p+207),b.x-dx*(p+134),b.y-dy*(p+134),navy,9);
       line(b.x-dx*(p+8),b.y-dy*(p+8),b.x-dx*p,b.y-dy*p,'#9ceaff',7)
    }
    for(let b of s.b)if(!b.away){
      disc(b.x+2,b.y+4,R+1,'#0a24369c');disc(b.x,b.y,R,b.p);
      if(b.i){disc(b.x,b.y,8,'#fff8de');textAt(''+b.i,b.x,b.y+1,12,navy)}
      disc(b.x-5,b.y-7,3,'#fff9')
    }
    say(s.points+' / 6　·　'+s.rounds+' 杆',s.end?'全部落袋':s.live?'正在走球':s.penalty?'白球已复位':('力度 '+s.power+' %'))
 }

function runnerInit(){Object.assign(s,{lane:1,lx:1,items:[],dist:0,since:-.14,seq:0,hp:3,ouch:0})}
 function runShift(dt){
   if(!s.live)return;
   s.ouch-=dt;s.lx=damp(s.lx,s.lane,19,dt);s.since-=dt;
   let sp=(s.alt?1.27:1)+min(.35,s.points*.035);
   s.dist+=sp*dt;
   if(s.since<=0){
      const j=s.seq++;
      let b=[1,0,1,2,2,1,0,2,1,0,1,2][j%12];
      s.items.push({i:b,y:0,good:true});
      if(j>0&&j%5!==2)s.items.push({i:(b+(j%2?1:2))%3,y:0,good:false});
      s.since+=.935/sp
   }
   for(let a of s.items){
      a.y+=dt*sp*.64;
      if(a.y>=.851&&a.y<=.995&&abs(s.lx-a.i)<.40){
        a.y=2;
        if(a.good){s.points++;hear(469+s.points*42,.117,.034,'square');if(s.points>=7)return finish('挤上末班地铁！','clockout')}
        else if(s.ouch<=0){s.hp--;s.ouch=.52;message('加班申请已通过',.52);tone(244,64,.11,.038,'sawtooth');if(s.hp<=0)return finish('错过末班车了','')}
      }
   }
   s.items=s.items.filter(a=>a.y<1.15)
 }
 function drawShift(){
   sky('#202455','#f65a73');disc(460,122,87,'#ffb958');
   for(let j=0;j<6;j++)box(350,102+j*12,220,2+j*.7,'#be4e71');
   for(let i=0;i<42;i++)box((i*149)%919,9+i*31%115,3,3,'#fff9');
   for(let i=0;i<24;i++){
     const x=i*40,y=127-((i*43)%111)*min(1,abs(x-460)/230);
     box(x,y,38,196-y,'#221f49');box(x+4,y-5,29,6,'#242650');
     for(let j=0;j<5;j++)for(let k=0;k<3;k++)if((j+i+k*3)%4!==2)box(x+6+k*10,y+10+j*14,5,6,(i+j)%3?'#4a537b':'#efab7c')
   }
   box(0,160,920,340,'#120e2c');
   for(let x of [-1,1])for(let i=0;i<2;i++){
     const X=x===-1?15+80*i:752+80*i;box(X,119+6*i,71,104,'#30225c');box(X+4,124+6*i,63,92,'#5d3673');
     textAt(['天','府'][i],X+35,170+i*6,40,'#ffcb71')
   }
   for(let j=0;j<12;j++){
     const h=(j/12+s.dist*.55)%1;
     line(460-410*h,160+h*h*345,460+410*h,160+h*h*345,'#472758',1+h*7)
   }
   for(let i of [-1.5,-.5,.5,1.5]){
     let x=i*78+460;line(x,160,460+i*267,500,abs(i)>1?jade:'#6c5397',abs(i)>1?6:4);
   }
   box(344,112,232,55,'#c4efec',5);box(348,121,224,29,'#243657');box(343,152,234,8,'#4cccbb');
   for(let j=0;j<5;j++)box(360+j*43,125,26,20,'#568495');
   const ax=(x,y)=>(460+(x-1)*(78+189*y));
   for(let a of [...s.items].reverse()){
     const h=a.y,x=ax(a.i,h),y=165+285*h*h,w=20+h*47;
     c.save();c.translate(x,y);c.scale(w/64,w/64);
     if(a.good){
       box(-38,-22,76,44,'#af6925',4);box(-38,-26,76,44,ochre,4);
       box(-33,-18,43,8,'#ad5e25');box(-33,0,29,8,'#ad5e25');box(21,-21,7,36,'#fffbce')
     }else{
       box(-24,-31,48,60,'#ff5368');box(-18,-25,36,48,'#801e42');textAt('班',0,1,30,'#ffb9a6')
     }
     c.restore()
   }
   const x=ax(s.lx,.939);
   c.save();c.translate(x,422+(s.live?sin(s.t*18)*4:0));
   if(s.ouch>0)c.globalAlpha=.47;
   box(-39,21,78,10,'#080922');
   for(let j of [-1,1]){
      const h=(s.live?sin(s.t*19)*j*8:0);
      box(j*13-9,0+h,18,24,'#2b4674');box(j*13-11,17+h,22,10,'#e3ffff');box(j*25-7,-25-h,14,28,ochre)
   }
   box(-25,-34,50,42,ochre);box(-23,-28,46,36,'#1a2c45');textAt('D4',0,-8,19,jade);
   box(-26,-75,52,44,'#ffd3a0');box(-27,-76,55,33,'#151629');box(-32,-68,65,11,jade);
   c.restore();
   for(let i=0;i<3;i++)textAt('♥',63+36*i,44,32,i<s.hp?red:'#1f314d');
   textAt('23  59',832,44,29,ochre);if(floor(s.t*2)%2)textAt('∶',832,43,25,ochre);
   if(!s.live&&!s.end){box(251,221,418,97,'#150e36ec',9);textAt('末 班 车 倒 计 时',460,251,28,ochre);textAt('空格出发  ·  黄色拿票，红色加班',460,292,19,jade)}
   say('车票　'+s.points+' / 7',s.end?(s.hp?'准点下班':'明天再战'):s.live?'还有 '+(7-s.points)+' 张':'赶上地铁 1 号线')
 }
 function pingInit(){Object.assign(s,{px:0,want:0,cpu:0,bx:0,by:.94,vx:0,vy:0,left:0,rally:0,best:0,side:1})}
 function serve(){
   s.live=true;s.rally=0;s.side=-1;s.bx=s.px;s.by=.94;s.vx=-s.px*.72+sin(s.t*3.65)*.26;s.vy=-.86;
   roof.textContent='对打中';hear(688,.065)
 }
 function point(win){
   if(win)s.points++;else s.left++;
   if(win)hear(867,.19);else tone(437,146,.24,.049);
   s.by=.94;s.live=false;s.bx=s.px;s.vy=s.vx=0;roof.textContent='发球';
   if(s.points>=5||s.left>=5)return finish(win?'今天的球王是你！':'同事抢先拿到 5 分',win?'rally5':'');
   message(win?'好球！  +1':'对手得分',1.05)
 }
 function pingShift(dt,d){
   s.want=clamp(s.want+dt*d*2.56,-1,1);s.px=damp(s.px,s.want,20,dt);
   if(!s.live){s.bx=s.px;s.cpu=damp(s.cpu,0,4,dt);return}
   const m=ceil(dt*120),t=dt/m;
   for(let i=0;i<m;i++){
      let drift=.109*sin(8*s.t)+.061*sin(21*s.t),goal=s.vy<0?s.bx+drift:.28*s.bx,skill=.97+.119*s.left;
      s.cpu+=clamp(goal-s.cpu,-t*skill,t*skill);
      s.bx+=s.vx*t;s.by+=s.vy*t;
      if(abs(s.bx)>1){s.bx=Math.sign(s.bx)*.9999;s.vx*=-1;hear(425,.038,.028)}
      const me=s.vy>0;
      if(me?s.by>=.96:s.by<=.04){
         const offset=s.bx-(me?s.px:s.cpu);
         if(abs(offset)>(me?.255:.225))return point(!me);
         s.by=me?.957:.043;s.rally++;s.best=max(s.best,s.rally);s.side*=-1;
         s.vy=s.side*min(1.68,.89+s.rally*.075);
         s.vx=clamp(me?offset*5.66+s.px*.44+clamp((s.want-s.px)*9,-.53,.53):(.79*sin(s.rally*1.78+s.left*.79)-s.bx)*abs(s.vy)*1.02,-1.7,1.7);
         hear(me?720:550,.049,.072,'triangle');hiss(3811,928,.026,.026)
      }
   }
 }
 function drawPing(){
   sky('#142b48','#0a172b');
   const q=(x,y)=>[460+x*(202+y*134),55+y*382];
   for(let i=-5;i<=5;i++)line(...q(i*.5,-.14),...q(i*.5,1.18),'#88a6bc1d',2);
   for(let i=0;i<12;i++)line(0,20+i*45,920,20+i*45,'#88a6bc1d',2);
   box(124,437,672,14,'#071731',4);
   for(let k of [0,1]){
     const y=k*.5;
     c.fillStyle=k?'#207bb3':'#17618f';c.strokeStyle='#d1fafc';c.lineWidth=4;
     c.beginPath();c.moveTo(...q(-1,y));c.lineTo(...q(1,y));c.lineTo(...q(1,y+.5));c.lineTo(...q(-1,y+.5));c.closePath();c.fill();c.stroke()
   }
   line(...q(0,0),...q(0,1),'#dcf9ffb0',3);
   for(let i=0;i<13;i++)line(...q(-1,i/12),...q(-.96,i/12),'#d9fdff99');
   textAt('D4',534,312,39,'#aef5ff36');textAt('中 庭 球 场',538,349,17,'#aef5ff4a');
   box(175,222,570,25,'#031834b0');for(let j=0;j<94;j++)box(177+j*6,222,1,25,'#d2eaff61');
   for(let j=0;j<4;j++)box(176,224+j*6,568,1,'#d2eaff55');
   box(171,219,578,4,mist);for(let x of [167,746])box(x,214,8,43,navy);
   for(let m of [false,true]){
     let [x,y]=q(m?s.px:s.cpu,m?.98:.02),w=m?71:43;
     box(x-w,y+2,2*w,19,'#03142d80',10);box(x-8,m?y:y-39,16,38,'#ce9356',4);
     box(x-w,y-14,w*2,25,m?jade:red,12);box(x-w+6,y-9,w*2-12,5,'#ffffffaa',4)
   }
   const [x,y]=q(s.bx,s.by),r=9+s.by*6,h=s.live?14+abs(sin((s.by-.22)*PI*1.81))*41:21;
   disc(x+4,y,r*.89,'#07152f75');disc(x,y-h,r,'#ffb039');disc(x-2,y-h-3,r*.73,'#ffe763');disc(x-3,y-h-5,r*.4,'#ffffd0');
   textAt('同事',79,89,23,red);textAt('你',79,388,23,jade);textAt(''+s.left,79,136,44);textAt(''+s.points,79,343,44);
   textAt('回合',837,142,20,'#bfeafa');textAt(''+s.rally,837,184,36,ochre);
   if(!s.live&&!s.end&&s.life<=0){box(289,258,342,58,'#0b1c37e8',9);textAt('单击或空格发球',460,287,24,ochre)}
   say(s.points+'　∶　'+s.left,s.end?'最长回合　'+s.best:s.live?'左右移拍 · 自动回球':'五分制　·　你发球')
 }
 return {open,step,key}
})();

