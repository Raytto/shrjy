 function routePaint(j){
    const {p,c}=j,warn=j.watch>sim;
    if(!p.actual&&!j.loading&&j.d>14&&j.offset<29){
       const blink=sim*5.4;
       for(let i=1;i<j.line.length;i+=2){
          const a=j.line[i],r=a.u-j.arc;
          if(r<4||r>87||a.u>=p.u-7||dist(a,c)>83)continue;
          // Elevate the paint only as high as the deck it actually belongs to.
          const y=a.x<west?a.y:terrainDeck(a.x,a.z,max(1,c.y+1.1));
          if(abs(y-c.y)>8.22||y<-.29)continue;
          const t=sin(blink-r*.164),lite=t>.28;
          const scale=lite?1.1:.86;
          const pitch=a.x<west?atan2(a.y-j.line[i-1].y,6):0;
          trs(mark,a.x,y+.073,a.z,scale,1,scale,-a.a,pitch);
          for(let k of [-1,1]){
             b(.297*k,.014,0,.257,.049,.982,warn?(lite?0xffaf37:0xff7936):lite?mint:0x5dd5c9,7,k*.739);
             if(lite)b(.297*k,.019,.59,.174,.041,.821,ivory,7,k*.739)
          }
       }
    }
    if(j.d>118)return;
    const hot=j.k==='fire'||j.k==='medic'&&!j.i||j.k==='rescue',paint=j.loading?ivory:hot?0xff974f:gold;
    if(!p.actual){
       const dx=clamp(c.def.w*.5+.932,1.71,2.32),dz=clamp(c.def.d*.5+1.77,3.13,5.93);
       basis(p,1,p.a,.059);
       for(let sx of [-1,1])for(let sz of [-1,1]){
          b((dx-.51)*sx,0,dz*sz,1.189,.074,.168,paint,7);
          b(dx*sx,0,(dz-.571)*sz,.168,.076,1.271,paint,7)
       }
       for(let sx of [-1,1])for(let i of [-1,0,1]){
          b(dx*sx,.014,dz*.44*i,.11,.046,.594,j.loading?mint:gold,7)
       }
    }
    if(p.actual||j.k==='fire')return;
    const q=p.curb;
    const high=j.k==='bus'&&p.site?4.07:2.71;
    basis(q,1,driveCam,high+.147*sin(sim*3.7));
    for(let sx of [-1,1]){
       b(sx*.169,0,0,.519,.132,.124,paint,7,0,0,sx*.763);
       b(sx*.169,.335,0,.469,.085,.089,ivory,7,0,0,sx*.763)
    }
 }
 function draw(){
    if(!guard||viewer||director)return;
    if(shelters.length)transitDraw();
    if(dyn.mesh.count<dyn.cap-420)for(const n of retired)if(dist(n,vehicle||player)<51)personMesh(n);
    const j=trip;if(!j||j.c!==vehicle||!can()||dyn.mesh.count>=dyn.cap-417)return;
    routePaint(j);cabin(j);
    if(j.k==='coffee'||j.k==='cargo')parcels(j);
    if(j.d>76)return;
    if(j.d<61)sideStand(j);
    for(const list of [j.staff,j.queue,j.loading?j.out:[]])for(const n of list){
       if(!n.hide&&dyn.mesh.count<dyn.cap-89)personMesh(n)
    }
 }
 function hint(j){
    const {k,i,c,p,d}=j,call=touchUI?'点准星':'按 K',stop=touchUI?'点手刹':'空格手刹';
    if(j.loading)return k==='fire'?'已扑灭':k==='bus'?(i===2?'乘客下车':i?'下客 · 上客':'乘客上车'):
       k==='cab'?(i?'乘客下车':'乘客上车'):k==='coffee'?(i?'递上咖啡':'正在打包'):k==='cargo'?(i?'交接补给':'装车中'):
       k==='show'?'拍摄中':k==='medic'?(i?'移交医护':'转运上车'):k==='works'?'清理路面':'正在协助';
    if(j.watch>sim)return j.turnAt&&j.turnAt<14?'留意前车 · '+j.nextTurn:'前车较慢 · 注意减速';
    if(k==='fire'&&dist(c,p.curb)<38)return touchUI?'对准火点按住准星':'瞄准火点 · 按住左键';
    if(k==='medic'&&!i||k==='rescue'){
       const limit=k==='medic'?11.72:8.85,near=dist(c,p.curb)<limit;
       if(near&&!j.act){
          const cd=max(cool,(c.specialReady||0)-sim);
          if(cd>.14)return '恢复中 '+cd.toFixed(1)+'s';
          return call+(k==='medic'?' 急救':' 救援脉冲')
       }
       if(near||j.act&&d<p.radius)return stop+' · 停稳交接'
    }
    if(k==='beacon'&&d<12&&!c.siren)return cool>.14?'恢复中 '+cool.toFixed(1)+'s':call+' 开警示灯';
    if(d<=p.radius&&k!=='fire')return speed(c)>1.83?stop+' · 停稳':'正在停靠';
    if(d<20&&k!=='fire')return '驶入黄框 · 停稳';
    if(j.turnAt)return j.turnAt<8?'现在'+j.nextTurn:round(j.turnAt)+' m 后'+j.nextTurn;
    if(j.nextTurn)return j.nextTurn+'  '+round(j.rem)+' m';
    return jobLine(j)+'  '+round(j.rem)+' m'
 }
 function tags(){
    const j=trip;if(!j||j.c!==vehicle||!can()||mutedUI||gate)return;
    const {p,c}=j;
    const far=j.d>70&&j.offset<30,q=far?j.nav:j.d>15?p:p.curb;
    const u=projected(q.x,q.y+(far?3.51:p.actual?2.47:p.site?4.94:3.29),q.z);
    const a=ang(driveCam,atan2(q.x-c.x,c.z-q.z)),back=!u.in,offset=back?sin(a):0;
    const col=j.watch>sim?'#ffb456':j.k==='fire'||j.k==='medic'&&!j.i?'#ffd17b':'#85fbea';
    const txt=hint(j);
    const g=pen,size=W<760||H<520?11:13,h=size+14;
    g.save();g.font='800 '+size+'px "Microsoft YaHei UI",Arial,sans-serif';
    const w=ceil(g.measureText(txt).width)+44;
    const left=w*.5+11,right=W-w*.5-11;
    const y0=H<491?max(64,H*.185):min(H*.299,max(121,H*.212));
    const x=clamp(back?W*.5+offset*min(W*.313,H*.334):u.x,left,right);
    const y=back?y0+min(H*.104,65):clamp(u.y-h-3,y0,H*.3);
    g.translate(x,y);
    g.fillStyle='#0a2230ee';g.lineWidth=1.31;g.strokeStyle=col;
    g.beginPath();
    if(g.roundRect)g.roundRect(-w*.5,-h*.5,w,h,7);else g.rect(-w*.5,-h*.5,w,h);
    g.fill();g.stroke();
    g.fillStyle=col;g.textAlign='center';g.textBaseline='middle';g.fillText(txt,10,.45);
    const x0=-w*.5+14;
    g.save();g.translate(x0,.18);g.rotate(a);
    if(j.loading){
       g.fillStyle=col;g.fillRect(-3.2,-3.2,6.4,6.4)
    }else{
       g.beginPath();g.moveTo(0,-7.21);g.lineTo(-5.55,5.28);g.lineTo(0,2.29);g.lineTo(5.55,5.28);g.closePath();g.fill()
    }
    g.restore();
    const f=j.loading?j.t/j.duration:j.k==='fire'&&j.fire?1-clamp(j.fire.heat):j.wait/(j.k==='beacon'?.86:.287);
    if(f>.008){g.fillStyle='#194649';g.fillRect(-w*.5+5,h*.5-3,w-10,2.7);g.fillStyle=col;g.fillRect(-w*.5+5,h*.5-3,(w-10)*clamp(f),2.7)}
    if(j.k==='show'&&j.flash>sim){g.globalAlpha=clamp((j.flash-sim)/.161)*.168;g.fillStyle='white';g.fillRect(-W,-H,2*W,2*H)}
    g.restore()
 }
 function map(dot){
    const j=trip;if(!j||!can()||j.c!==vehicle)return;
    const g=mapC,p=j.p;
    g.save();g.lineJoin='round';g.lineCap='round';g.strokeStyle='#55efed';g.lineWidth=3.48;
    g.beginPath();g.moveTo(j.c.x,j.c.z);
    for(const v of j.line)if(v.u>=j.arc+.5)g.lineTo(v.x,v.z);
    g.lineTo(p.x,p.z);g.stroke();g.restore();
    dot(p.x,p.z,8,'#ffce4b')
 }
 const call=document.createElement('button'),skin=document.createElement('style');
 call.id='rideCall';call.type='button';call.hidden=true;
 $('rest').appendChild(call);
 skin.textContent='#battle #rideCall{font-size:13px;font-weight:800;color:#ffe898;background:#112631e8;border:1px solid #f5cb6180;border-radius:10px;padding:9px 12px;white-space:nowrap;pointer-events:auto}'+
    '#battle #rideCall:hover{background:#324a49}#battle #rideCall.routeOn{border-color:#8ffbdf94;color:#a5ffe0}#battle #rideCall.wantsEnd{border-color:#ffac86;color:#ffc099}'+
    '#battle:has(#rideCall.routeOn:not([hidden])) #waveProgress{background:#65f0d1}'+
    '@media(max-width:950px){#battle #rideCall{padding:7px 9px;font-size:12px}}@media(max-height:530px),(max-width:650px){#battle #rideCall{font-size:11px;padding:6px 10px}}';
 document.head.appendChild(skin);
 bind('rideCall',()=>touchUI||padActive?action():SceneKeys.invoke('ride-job'));
 function hud(){
    const role=can(),j=trip;
    const show=!!role&&!gate&&!paused&&!mutedUI;
    call.hidden=!show;if(!show)return;
    const live=j&&vehicle===j.c,want=live&&j.confirm>sim;
    const letter=padActive?'→':touchUI?'':SceneKeys.label('ride-job','');
    const v=letter?letter+' ':'';
    call.classList.toggle('routeOn',!!live);call.classList.toggle('wantsEnd',!!want);
    put('rideCall',v+jobLabel(role));
    if(!live)return;
    const seats=j.people.length;
    const number=(j.i+1)+' / '+j.route.length;
    const party=j.k==='cab'?(j.people[0]||j.queue[0])?.name:'';
    const line=j.role.title+(j.k==='bus'&&seats?' · 在车 '+seats+' 人':party?' · '+party:' · '+jobLine(j));
    put('roundLabel',line);put('roundName',j.p.title);put('killcount',number);put('record',round(j.dist)+' m');
    fillID('waveProgress',(j.i+(j.loading?.86+.14*j.t/j.duration:.86*clamp(1-j.rem/max(1,j.length))))/j.route.length);
    if(!freeCursor&&!rescuePrompt())put('promptBar',j.loading?hint(j)+'　交接后出发':j.k==='fire'?'瞄准火点持续喷水　'+(touchUI?'':v+jobLabel(role)):touchUI?'到点手刹停稳':'空格停稳　'+v+jobLabel(role)+(typeof SceneKeys==='undefined'?'　F 下车':SceneKeys.label('ride','F')?'　'+SceneKeys.label('ride','F')+' 下车':''))
 }
