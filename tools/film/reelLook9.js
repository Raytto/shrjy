
// Vector titling exported on the WebView composition plane at capture resolution.
const TrailerLook=(()=>{
 const cv=document.createElement('canvas');
 cv.width=1080;cv.height=1920;
 cv.setAttribute('style','position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:2147483000');
 document.body.appendChild(cv);
 const css=document.createElement('style');css.textContent=`
  body #releaseGuide,body #escapeText{display:none!important}
  body.underground #metroPanel{display:none!important}
  body.onClub #sheet.club{background:radial-gradient(ellipse at center,#08142813,#020f22c9)}
  body.onClub .cL{border-radius:16px;box-shadow:0 18px 85px #0008}
  body.onClub .cL footer{display:none}
  body.onClub .cL header{padding:2.3vw 3vw}
  body.onClub .cL h2{font-size:4.7vw}
  body.onClub .cL header small{font-size:2.6vw;letter-spacing:.8vw}
  body.onClub .cL p{display:none}
  body.onClub .cL strong{font-size:4.6vw}
  body.onClub #clubExit{display:none}
 `;document.head.appendChild(css);
 const c=cv.getContext('2d'),gold='#ffce45',paper='#f6fbff',navy='#0b1929',aqua='#80ffdf',coral='#ff6650',mask=new Path2D('MASK9');
 const ease=(v,a,b)=>{let u=clamp((v-a)/(b-a));return 1-(1-u)**3};
 const smooth=(v,a,b)=>{let u=clamp((v-a)/(b-a));return u*u*(3-2*u)};
 function wash(y,H,a,b){
   const g=c.createLinearGradient(0,y,0,y+H);g.addColorStop(0,a);g.addColorStop(1,b);rect(0,y,1080,H,g)
 }
 function rect(x,y,w,h,f,r=0){
   c.fillStyle=f;
   if(r){c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}else c.fillRect(x,y,w,h)
 }
 function bar(x,y,w,h,g,skew=-.18){
    c.save();c.translate(x,y);c.transform(1,0,skew,1,0,0);rect(0,0,w,h,g);c.restore()
 }
 function type(t,x,y,size,fg=paper,align='left',italic=true,w=950,shadow=1){
    c.save();c.translate(x,y);if(italic)c.transform(1,0,-.103,1,0,0);
    c.textBaseline='middle';c.textAlign=align;c.font='900 '+size+'px "Microsoft YaHei UI","Arial Black","Microsoft YaHei",sans-serif';
    if(shadow){c.fillStyle='#091120d1';c.shadowColor='#09112091';c.shadowBlur=size*.201;c.fillText(t,0,4*shadow,w)}
    c.shadowColor='transparent';c.fillStyle=fg;c.fillText(t,0,0,w);c.restore()
 }
 function glyph(x,y,size,fg=gold){
    c.save();c.translate(x,y);c.scale(size/32,size/32);c.fillStyle=fg;c.fill(mask,'evenodd');c.restore()
 }
 function line(x1,y1,x2,y2,color,width=4){
   c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.strokeStyle=color;c.lineWidth=width;c.stroke()
 }
 function rotor(x,y,r,k,active){
    c.save();c.translate(x,y);c.rotate(.04*k);c.strokeStyle=active?gold:paper;c.lineWidth=3.4;
    for(let i=0;i<4;i++){c.beginPath();c.arc(0,0,r,.21,1.16);c.stroke();c.rotate(HPI)}
    c.restore()
 }
 function aim(v){
    c.save();c.translate(540,960);
    const pulse=max(0,1-(v.k-(v.extra?.lastStrike??-40))/4);
    for(let i=0;i<4;i++){
       c.rotate(HPI);line(11+pulse*11,0,26+pulse*10,0,'#05101a94',7);line(11+pulse*11,0,26+pulse*10,0,paper,3.2)
    }
    rect(-3,-3,6,6,gold);c.restore()
 }
 function title(k,end=false){
   const a=ease(k,0,12);
   if(a<=0)return;
   c.save();
   c.globalAlpha=a;
   if(end)wash(0,951,'#071825e6','#04101d00');else wash(0,806,'#051423c9','#04101d00');
   const y=end?472:390;
   c.translate(540-24*(1-a),y+55*(1-a));const scale=1+.066*(1-a)+min(k,72)*.00023;c.scale(scale,scale);
   c.save();c.transform(1,0,-.12,1,0,0);
   paintLogo(c,-54,-205,108);
   type('守护',-78,0,148,paper,'right',false,363,2);
   type('软件园',-72,0,148,gold,'left',false,468,2);
   c.restore();
   bar(-322,118,95,7,gold);bar(228,118,95,7,gold);
   type('P A R K    G U A R D I A N S',0,122,32,paper,'center',true,413);
   if(end){
     if(k>15){
       c.globalAlpha*=ease(k,15,30);
       bar(-302,176,616,79,'#061828dc');
       type('shrjy.pangruitao.com',0,216,47,gold,'center',false,590,0);
       type('电脑浏览器游玩   ·   推荐 Chrome',0,303,30,paper,'center',false,666);
     }
   }else type('成 都　 /　 天 府 软 件 园',0,201,39,paper,'center',false);
   c.restore()
 }
 function signature(k,top,section){
    c.save();c.globalAlpha=.93;
    bar(79,top,59,56,gold);stamp(c,79,top+3,49);
    bar(143,top,260,56,'#071627df');
    type('守护软件园',157,top+29,32,paper,'left',true,148,0);
    type(section,320,top+30,21,gold,'left',false,79,0);c.restore()
 }
 function slug(k,label,sub,section,stopK=95,y=1370){
    const a=ease(k,0,13)*(1-smooth(k,stopK-11,stopK));if(!a)return;
    c.save();c.globalAlpha=a;c.translate(-49*(1-a),0);
    wash(y-246,584,'#040e1a00','#041022ba');
    wash(y+338,1920-y-338,'#041022ba','#04102257');
    const cap=section||'天府软件园';
    bar(101,y-99,44+min(cap.length*36,615),56,gold);
    type(cap,116,y-68,32,navy,'left',false,610,0);
    type(label,79,y+20,81,paper,'left',true,873);
    if(sub)type(sub,81,y+111,43,aqua,'left',false,805);
    c.restore()
 }
 function preBoss(k,total,name,seq,finale){
    const a=min(1,.42+ease(k,0,8))*(1-smooth(k,total-6,total));
    if(a<=0)return;
    c.save();c.globalAlpha=a;
    rect(0,0,1080,1920,'#020f1d68');
    wash(0,540,'#071321dc','#07132100');wash(1340,580,'#050f1c00','#050f1cb0');
    c.translate((1-ease(k,0,10))*-100,0);
    c.transform(1,-.037,0,1,0,14);
    const x=540;
    bar(-20,769,1170,360,'#091321da');
    const v=20*(1+.05*sin(.49*k)),tint=finale?gold:coral;
    bar(-10,762,1120,7,tint);bar(-10,1129,1120,7,tint);
    for(let i=-2;i<17;i++){
       bar(-150+i*99+(k*2.3%99),777,52,19,'#f5e5e568',-.9);
       bar(-150+i*99-(k*2.3%99)+110,1099,52,19,'#f5e5e568',-.9)
    }
    glyph(482,661,116,tint);type(seq,x,847,36,tint,'center',true,780,0);
    type(name,x,946,107,paper,'center',true,883,0);
    type('即 将 出 现',x,1046,51,tint,'center',false,480,0);
    for(let i of [-1,1]){
       const z=540+i*(245+v);line(z,1046,z+i*130,1046,tint,4);
       line(z,1046,z+i*25,1032,tint,4);line(z,1046,z+i*25,1060,tint,4)
    }
    c.restore()
 }
 function bossBar(name,h,t,k,seq,crown,fade=1){
   const y=217;
   c.save();c.globalAlpha=fade;
   wash(0,419,'#05101fc7','#05101f00');
   bar(120,y-7,856,126,'#071429c9');glyph(138,y+14,56,crown?gold:coral);
   type(name,214,y+42,45,paper,'left',true,502,0);
   type(seq,924,y+43,28,crown?gold:aqua,'right',false,252,0);
   const r=clamp(h/max(1,t));bar(122,y+80,810,17,'#223041');bar(122,y+80,810*r,17,crown?gold:coral);
   for(let j=1;j<10;j++)bar(122+81*j,y+80,5,17,'#081624');
   c.restore()
 }
 function subtitle(text,y=1409,span=806,fg=paper){
    const w=min(span,76+text.length*47);
    bar(540-w*.5+8,y-45,w,89,'#0a1a2bea',-.09);
    type(text,540,y,46,fg,'center',false,w-44,0);
 }
 function carDial(n,s,k,low=false){
   const x=83,y=low?1476:299;
   bar(x+15,y-36,288,100,'#061520cd');
   type(''+round(abs(n)),x+25,y+12,67,paper,'left',true,124,0);
   type('KM/H',x+173,y+25,27,gold,'left',true,93,0);
   for(let i=0;i<16;i++)bar(x+i*17,y+68,14,8,i<abs(n)/13?i>11?coral:gold:'#ffffff4c');
 }
 function makeClock(hr){
    const q=floor(hr*60);
    return String(floor(q/60)%24).padStart(2,'0')+':'+String(q%60).padStart(2,'0')
 }

 function draw(v,take){
    c.clearRect(0,0,1080,1920);c.save();
    const [m,n,d,name,sub]=take,u=v.k,i=v.i,R=v.extra;
    const scene= i<8?'园区':i<18?'探索':i<25?'改造':'守城';
    if(v.hand)aim(v);
    if(m==='tease'){
       if(u<45)preBoss(u,45,name==='终局预警'?sub:name,'终 局 预 警',true);
       if(u>44&&u<55)rect(0,0,1080,1920,'rgba(255,246,211,'+(.38*(55-u)/10)+')');
       if(u>=54&&u<131){c.save();c.globalAlpha=smooth(u,54,62)*(1-smooth(u,115,131));subtitle('成都  ·  环球中心上空',1440,890);c.restore()}
       if(u>181)wash(0,1920,'#fc761500','rgba(255,117,22,'+smooth(u,181,201)+')')
    }else if(m==='map'){
       if(u<105){title(u);if(u<6)rect(0,0,1080,1920,'rgba(255,206,87,'+(1-u/6)+')');slug(u-21,'天府软件园 C 区','认出来了吗？','成都  /  高新区',84,1410)}
       else slug(u-105,'天府软件园 D 区','从 D4 西门出发','出生点',108,1410)
    }else if(m==='entry'){
       signature(u,206,'园区');
       if(u>66&&u<138)slug(u-66,'西门打卡','沿拱廊右转，穿过旋转门','D4    西门',71);
    }else if(m==='pool'||m==='ping'||m==='arcade'){
       const a=m==='pool'?'一楼台球室':m==='ping'?'花坛旁边，来一局':'街机 · 下班突围';
       const b=m==='pool'?'一杆进袋':m==='ping'?'左右移拍，先得五分赢':'抢车票，躲加班';
       if(v.gate!=='club')slug(u,a,'',m==='ping'?'D4    中庭':'D4    休闲区',m==='pool'?48:43);
       else{
          signature(u,206,'园区');
          type(a,540,412,75,paper,'center',true,899);
          type(m==='pool'?'B I L L I A R D S':m==='ping'?'P I N G   P O N G':'L A S T   T R A I N',540,499,29,gold,'center',true,620);
          if(m!=='pool'||u>123)subtitle(m==='pool'?b+'！':b,1388,860,m==='pool'?gold:paper)
       }
    }else if(m==='snack'){
       if(u<67)slug(u,'零食自取',u>28?'生命 +16     护盾 +8':'','D4    补给站',66,1401);
       else slug(u-67,'再来杯咖啡',u>=90?'移速 +28%     持续 30 秒':'','D4    补给站',61,1401)
    }else if(m==='chatter'){
       if(u<36)slug(u,'离开公司前','', '门口的同事',36,1324);
       const q=v.dialog.at(-1);
       if(q&&u>q[0]&&u<min(q[0]+79,110))subtitle('“'+q[1]+'”',1412,878);
       if(u>=110)subtitle('先溜了。',1412,680,gold);
    }else if(m==='depart'){
       if(u>31)slug(u-31,'D4 西门取车','楔光 GT','天府软件园',109);
       if(u>=50)carDial(v.kmh,'',u)
    }else if(m==='drive'){
       const names=['天府大道 · 夜','远大双馆','西岭雪线','南湾 · 跳台'];
       carDial(R.kmh,'',u);
       if(n===0){
          if(u>14&&u<108)slug(u-14,'按 X 切换视角','','驾驶舱',93,1265);
          if(u>125)slug(u-125,names[n],R.car||sub,'跟车视角',99,1435)
       }else if(n===2){
          if(u>=79)slug(u-79,names[n],R.car||sub,'盘山公路',94)
       }else if(n===3){
          if(u<119)slug(u,names[n],R.car||sub,'跨海飞跃',93);
          if(u>=165)subtitle('直接开进海里！',1421,800,gold)
       }else slug(u,names[n],R.car||sub,'华府大道',91)
    }else if(m==='under')slug(u,'水面之下','遇见一群鱼','南湾',99);
    else if(m==='fly'){
       if(n==='wake')slug(u,'沿海岸出发',sub,'海上漫游',92);
       if(n==='lift')slug(u,'从海面起飞',sub,'飞行俱乐部',91);
       if(n==='axis')slug(u,'一路向北',sub,'天府大道',81);
    }else if(m==='land'){
       if(u<94)slug(u,'成都 SKP','生机之塔','锦城广场',88);
       else if(u<135)subtitle('环球中心',1445,650);
       else subtitle('世纪城新国际会展中心',1445,812);
    }else if(m==='small'){
       if(u<105)slug(u,'手枪也能拆墙','', '微光手枪   /   01',102,1334);
       if(u>=100)subtitle('换一把试试？',1344,700,gold)
    }else if(m==='big'){
       if(u<85)slug(u,'裂隙重炮','开局送 20 发','D4   /   连锁破坏',84,1392);
       if(v.toppled&&u>=108&&u<194)subtitle('整栋楼都在倒！',1397,836,gold);
       if(u>201)type('连锁破坏   × '+v.breaks,540,1442,56,gold,'center',true,866);
    }else if(m==='stage'){
       if(n!==4){
         if(u<92)slug(u,name,sub,'地标挑战   /   '+('0'+(n+1)).slice(-2),83,1390);
         if(!R.hand&&u>194&&u<313){
            signature(u,197,'改造');
            const a=makeClock(v.clock);
            type(a,945,228,42,paper,'right',true,230);
            if(u>=223&&u<309){
              c.save();c.globalAlpha=1-smooth(u,296,309);
              type('破坏构件',103,1407,35,paper,'left',false);
              type('× '+R.broken.toLocaleString('en-US'),91,1488,74,gold);
              c.restore()
            }
         }
       }else{
         if(u<68)slug(u,'最后，去一趟大坝。','','北岸   /   都江堰',67);
         if(u>181&&u<241)subtitle('我的车！',1402,745,gold);
         if(u>=450)title(u-450,true);
         if(u>=521){c.globalAlpha=smooth(u,521,541);rect(0,0,1080,1920,'#040911')}
       }
    }else if(m==='build'){
       if(u<51)subtitle('拆完了，还能建回来。',1311,844);
       else{if(u<65)rect(0,0,1080,1920,'rgba(177,255,241,'+(.3*(65-u)/14)+')');slug(u-48,'皇庭国际中心','滨河空地  ·  可重复搭建','建造蓝图',120,1346)}
    }else if(m==='challenge'){
       if(u<95)slug(u,'按 J 挑战兽潮','', '第一波',94,1350);else if(u>=105&&u<178)slug(u-105,'按 X 切换视角','', '第三人称',72,1350)
    }else if(m==='boss'){
       const finale=n===5;
       if(u<60)preBoss(u,60,R.name,finale?'最 终 首 领':'第 '+(n+1)+' 波    /    B O S S',finale);
       else{
         if(u<68)rect(0,0,1080,1920,'rgba(255,243,199,'+(.275*(68-u)/8)+')');
         if(u>=109&&R.hp>0){
            const tag=R.phase>1?'狂 暴':finale?'终  局':'BOSS  0'+(n+1);
            bossBar(R.name,R.hp,R.top,u,tag,finale,ease(u,109,122));
            if(R.hand&&u<213&&v.gear)type(v.gear,103,1469,39,gold,'left',true,560)
         }
         if(R.kill>=0&&u>R.kill+1)subtitle(finale?'守城成功':'击退  '+name,1380,850,gold);
       }
    }else if(m==='reward'){
       if(v.gate==='level'&&u>84&&u<126){
         const el=document.querySelector('[data-go=pick0]');
         if(el){let r=el.getBoundingClientRect();c.save();c.strokeStyle=gold;c.lineWidth=6;c.beginPath();c.roundRect(r.left*1080/innerWidth,r.top*1920/innerHeight,r.width*1080/innerWidth,r.height*1920/innerHeight,23);c.stroke();c.restore()}
       }
    }else if(m==='subway'){
       if(u<111)slug(u,'地铁 1 号线','世纪城站','成都地铁',101,1410);
       if(u>125&&u<221)subtitle('车来了，上车！',1410,751,gold);
       if(u>=280)slug(u-280,'天府三街','下一站，软件园','1 号线',61,1421)
    }else if(m==='rider'){
       if(u<91)slug(u,'烬羽成为了坐骑','按 G 再按 5 召唤，靠近按 F 骑乘','终局奖励',90,1423);
       if(u>=105&&u<179)subtitle('这次，换我飞。',1391,743,gold);
       if(u>=191&&u<270)slug(u-191,'龙息扫过天府大道','', '按住左键喷火',78)
    }else if(m==='air'){
       const a=R.boss;
       if(a&&a[2]>0)bossBar(a[0],a[2],a[3],u,a[4]>1?'狂 暴':'空中迎击',false);
       if(u<100)slug(u,name,n===0?'悬停迎击':'飞出软件园，转弯返场','载具支援',93,1406);
       if(n===1&&u>=143&&u<238)subtitle('在园区外掉头',1407,755);
       if(n===1&&u>309&&u<398)subtitle('返场命中',1391,580,gold)
    }
    c.restore()
 }
 return {draw}
})();
