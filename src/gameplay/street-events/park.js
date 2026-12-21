// D6's turnstiles, the morning fare and the garage rehearsal share no
// completion criteria with workday check-in, taxi orders or vehicle ownership.
const photo={
 start(g){g.text=tr('退两步，把天龙的角和 D6 一起拍进去。','Step back. Get both horns and D6 in the frame.')},
 frame(){
   const {x,z}=dragon;
   const points=[[x-.38,2.18,z+.89],[x+.38,2.18,z+.89],[x+1.66,2.99,z+1.55],[x+1.66,2.19,z+1.55]];
   const visible=points.every(([x,y,z])=>{
     const p=projected(x,y,z);
     if(!p.in||p.x<W*.07||p.x>W*.93||p.y<H*.09||p.y>H*.87)return false;
     const d=V(x,y,z).sub(camera.position),r=d.length();
     return scanRay(camera.position,d.normalize(),r,false).d>=r-.28
   });
   return visible&&dist(player,dragon)>2.13
 },
 step(g,p){
   g.ready=this.frame();g.tail=p.x<dragon.x-3.1&&p.z<dragon.z-.48;
   if(!g.punched&&g.age>=5.8){g.punched=true;tone(916,1340,.137,.072,'sine')}
   g.text=!g.ready?tr('退到闸机侧面，把龙角和门牌都框住。','Step to the side. Frame both horns and the sign.'):
     g.tail&&g.punched?tr('尾巴还在排队！再拍一张。','The tail is still in line. Shoot!'):
     g.punched?tr('滴！它先打了卡。','Beep! The dragon just clocked in.'):
     tr('现在拍！它还挡在门口。','Now! It’s still blocking the gate.');
   if(g.age>33)finish('miss','人家都下班了，你还在调焦。','The shift ended while you focused.')
 },
 offer(){return tr('按快门','Shutter')},
 act(g){
   if(!this.frame()){note('再退两步，D6 和龙角都要露出来。','Back up until both horns and D6 fit.',1.1);return}
   tone(730,261,.064,.057,'square');
   if(g.tail&&g.punched){
     tone(1060,570,.12,.052,'sine',.26);
     finish('tail','尾巴又刷了一次。请勿重复打卡！','The tail clocked in too. Duplicate scan!')
   }else if(g.punched)finish('punched','同样的路，天龙已到岗。','Same commute. The dragon made it on time.')
   else finish('proof','迟到备注「不可抗力」 · 龙角拍得清清楚楚。','Late due to “force majeure.” Horns in full view.')
 },
 draw(g){
   const {x,z}=dragon,age=g?.age||0;
   const dip=ease((age-5.02)/.77)*(1-ease((age-5.85)/1.02));
   const skin=0x237875,belly=0xffbc5c,fin=0xd34c31;
   // A palm-sized access card on a young, local visitor. Deliberately
   // independent of DragonArt's boss and mount instance slots.
   prop(x,0,z);
   for(let i=0;i<12;i++){
     const t=i/11,w=.42-.29*t,tx=-2.12*t*t,tz=-.23-1.25*sin(1.95*t);
     box(tx,.62-.34*t+.083*sin(t*8+sim*3),tz,w,w,.38,skin,0,1.47*t);
     if(i%2===0)box(tx,.88-.49*t+.082*sin(t*8+sim*3),tz,.089,.174,.181,fin,0,.96*t,-.45)
   }
   box(0,.816,-.03,.861,.796,1.247,skin,0,0,-.13);
   box(0,.638,.265,.7,.642,.756,belly);
   for(const q of [-1,1]){
     box(.32*q,.36,-.196,.253,.6,.32,skin);
     box(.32*q,.126,-.068,.349,.189,.529,belly);
     box(.42*q,1.02,.052,.12,.612,.684,fin,0,0,-.69,-q*(.5+.083*sin(3*sim)));
     box(.39*q,.94,.559,.208,.452,.26,skin,0,0,-.93)
   }
   const hy=1.54+.037*sin(sim*2.6)-dip*.325;
   box(0,hy-.237,.475,.478,.718,.54,skin,0,0,.51);
   box(0,hy,.811,.834,.668,.829,skin);
   const roar=typeof Saturday==='undefined'?0:Saturday.dragonRoar?.()||0;
   const jaw=roar*(.53+.47*sin(sim*19));
   box(0,hy-.082,1.29,.66,.194,.479,belly);
   box(0,hy-.203-.058*jaw,1.267,.584,.066+.15*jaw,.386,0x722e29);
   box(0,hy-.26-.132*jaw,1.29,.637,.097,.464,belly,0,0,.49*jaw);
   for(const q of [-1,1]){
     box(q*.34,hy+.062,1.16,.136,.159,.14,paper,7);
     box(q*.35,hy+.05,1.229,.062,.106,.027,navy);
     box(q*.272,hy+.461,.691,.108,.485,.11,gold,0,0,-.49,-.34*q);
     box(q*.356,hy+.527,.692,.207,.101,.107,gold,0,0,.15,-.52*q);
     box(q*.142,hy+.035,1.399,.083,.044,.103,skin)
   }
   box(-.056,hy-.384,1.496,.334,.209,.04,0xb4f9fe,7);
   box(-.106,hy-.394,1.521,.18,.05,.012,navy);
   // Two-faced D6 placard next to the original reader.
   prop(x+1.66,.7,z+1.55);
   box(0,.689,0,.053,2.8,.067,navy);box(0,1.89,0,.101,.824,1.19,navy);
   for(const side of [-1,1]){
     const XX=.058*side;
     for(const h of [-1,1])box(XX,1.9+h*.209,side*.246,.027,.074,.347,paper,7);
     for(const w of [.095,.405])box(XX,1.9,side*w,.027,.396,.071,paper,7);
     for(const h of [-1,0,1])box(XX,1.9+h*.221,-.25*side,.027,.07,.34,gold,7);
     box(XX,1.9,-.103*side,.027,.46,.068,gold,7);
     box(XX,1.792,-.399*side,.027,.22,.068,gold,7)
   }
   box(0,1.416,0,.116,.051,1.193,g?.punched?mint:gold,7);
   const side=ease(age/.86);
   extra(4,x-2.9,z-.97-.35*side,1.42,0,false,age<2?.72:0);
   if(!g||age<1){
     prop(x-2.43,1.42-.44*side,z-.76-.35*side,1.42);
     box(0,0,0,.128,.236,.037,navy);
     box(0,0,-.022,.108,.208,.014,mint,7)
   }
   extra(2,x+.72,z-1.45,-.25)
 },
 paint(g){
   if(g.done!==undefined){
     const strength=clamp(1-due()*4);
     if(strength){pen.fillStyle='rgba(255,255,242,'+strength*.77+')';pen.fillRect(0,0,W,H)}
     return
   }
   pen.strokeStyle=g.ready?'#8bf0ce':'#fff1cc';pen.lineWidth=2;
   for(const i of [-1,1])for(const j of [-1,1]){
     const x=W*(.5+i*.43),y=H*(.48+j*.39);
     pen.beginPath();pen.moveTo(x-i*19,y);pen.lineTo(x,y);pen.lineTo(x,y-j*19);pen.stroke()
   }
 }
};
const pickup=point(nine.x,nine.z+15.8);
const fare={
 start(g){g.wait=8.8;g.stop=0;g.text=tr('往南滑进黄框，九点才报得到！','South into the box. Paid rides start at nine!')},
 step(g,c,t){
   const inside=abs(c.x-pickup.x)<=1.87&&abs(c.z-pickup.z)<=2.67;
   g.stop=inside&&abs(c.sp)<.72?g.stop+t:0;
   const left=g.wait-g.age,stamp=left>0?'08:59:'+(floor((60-left)*10)/10).toFixed(1):'09:00:0'+(-left).toFixed(1);
   g.text=stamp+'  '+(inside?tr('稳到，等乘客上车。','Stop and hold.'):tr('往南进框，九点才报得到。','South into the box at nine.'));
   if(g.age>g.wait+2.6||c.z>pickup.z+9)finish('late','隔壁车先接走了。下个乘客等九点半。','Next cab got them. New fare: 9:30.');
   else if(g.stop>=.32){
     if(left>.02)finish('early','电脑包先上。人要等到九点才算出差。','Laptop first. I’m off the clock till nine.');
     else finish('onTime','九点整！人和电脑终于同一张发票了。','Nine! The laptop and I share one receipt now.')
   }
 },
 draw(g){
   const {x,z}=pickup,t=due(),late=g?.result==='late',early=g?.result==='early',ok=g?.result==='onTime';
   const u=ease(t/1.49),target=late?x+3.43:x+1.12;
   square(x,z,3.83,5.6,ok?mint:gold);
   prop(x,0,z-4.5);
   for(const i of [-1,1])box(i*.343,.055,0,.121,.03,.95,gold,7,-i*.75);
   // Rival cabs pull out only during an opted-in take, never join traffic.
   if(g){
     cab(2,x-3.73,z+min(12,g.age*1.7),PI,0x2f7592,3);
     cab(3,x+3.39,z+(late?max(0,t-1.47)*2.49:0),PI,0x258a73,late&&t>1.47?2:0,late?.94*sin(u*PI):0)
   }
   const px=late||ok?mix(x+2.24,target,u):x+2.24;
   if(!(late||ok)||u<1)extra(5,px,z-.78,-1.36,u>0&&u<1?g.age:0,false,u?0:1);
   if(!(late||ok)||u<1)caseBag(early?mix(x+2.08,x+.765,u):px-.24,.61+.25*u,z-.43,-1.42,gold)
 },
 paint(g){
   badge(pickup.x,2.42,pickup.z,g.done!==undefined?g.result==='early'?tr('包先上车','Bag first'):tr('下一位','Next fare'):
     g.age<g.wait?tr('莫进来！','Wait!'):tr('到点了！','Now!'))
 }
};
const pulses=[0,.6,1.2,2.4];
function honking(g){
 if(g.reverse||g.age<g.next)return;
 g.next=g.age+.24;
 if(!g.beat){g.startBeat=g.age;g.beat=1}
 else{
   const miss=g.age-g.startBeat-pulses[g.beat];
   if(abs(miss)>.26){
     g.startBeat=g.age;g.beat=1;note(miss<0?'莫抢拍，刚才这声算第一声。':'慢了一拍，从刚才那声重来。','Restart from that last honk.',.59)
   }else g.beat++
 }
 g.replyAt=g.age+.22;
 if(g.beat===4){
   g.reverse=true;g.played=g.age;g.noteEnd=0;
   g.text=tr('全员刷卡！挂倒挡，听下班铃。','Everyone punched in! Reverse for the outro.');
   for(let i=0;i<4;i++)tone([523,659,784,1046][i],784,.184,.036,'triangle',i*.16)
 }
}
const meeting={
 offer(g){return !g.reverse?tr('鸣笛拍点','Honk'):''},
 act(){greet()},
 start(g){g.beat=0;g.next=0;g.text=tr('鸣笛起拍。短、短、长，横杆抬起再响。','Honk to start. Short, short, long, then the barrier.')},
 step(g,c){
   if(g.replyAt&&g.age>=g.replyAt){
     g.replyAt=0;tone(393,329,g.beat===3?.47:.138,.049,'triangle')
   }
   if(g.reverse){
     if(c.sp<-.51&&g.age-g.played>.57){
       for(let i=0;i<4;i++)tone([1046,784,659,523][i],523,.186,.04,'triangle',i*.16);
       finish('rewind','倒回去了！工牌收好，早会明天再开。','Rewound! Badges away. See you tomorrow.')
     }else if(g.age-g.played>10)finish('punch','这辆车现在是全组唯一的考勤机。','That van is our new time clock.');
     return
   }
   if(g.beat){
     const left=g.startBeat+pulses[g.beat]-g.age;
     if(left<-.26){g.beat=0;g.text=tr('道闸抬完了，按喇叭再来一轮。','Missed the beat. Honk to restart.')}
     else g.text=(g.beat===3?tr('等道闸抬起再鸣笛','Wait for the barrier'):tr('跟着回声再按','Echo the honk'))+'  '+max(0,left).toFixed(1)+' s'
   }
 },
 draw(g){
   const {x,z}=hornSite,t=due(),st=g?.reverse?ease((g.age-g.played)/1.17):0,u=g?.result==='rewind'?1-ease(t/1.19):st;
   const progress=g?.reverse?u:g?.beat===3?ease((g.age-g.startBeat-1.29)/1.1):0;
   cab(6,x+2.3,z-3.57,-HPI,0xc7c3ab,0,0,false);
   prop(x+1.19,0,z-3.6);
   for(let j=0;j<10;j++){
     const a=j%5,b=floor(j/5),h=1.23+.067*sin(sim*17+j)*(u||0);
     box(.36*b,h,(a-2)*.289,.191,.215,.187,j<round(10*progress)?mint:gold,7);
     box(.36*b-.101,h,(a-2)*.289,.025,.135,.138,paper,7);
     box(.36*b-.118,h,(a-2)*.289,.015,.078,.018,navy)
   }
   const p=ease((g?.beat||0)/4),angle=1.38*progress;
   prop(x+6.54,.97,z-1.13,0,angle);
   box(0,0,.99,.13,.121,2.03,paper);
   for(let j=0;j<5;j++)box(0,0,.22+.377*j,.138,.129,.152,coral,7);
   prop(x+6.54,0,z-1.13);box(0,.5,0,.235,1,.226,navy);box(0,1.13,0,.18,.18,.18,p>.65?mint:gold,7);
   for(let j=0;j<4;j++){
     const a=x+1.44+j*1.01,b=z-5.67+.81*u;
     extra(4+j,a,b,0,u>0&&u<1?sim:0,false,u);
     if(u>.06){
       prop(a+.28,.87+.59*u,b+.21+.134*u);
       box(0,0,0,.187,.247,.035,paper);box(0,.049,.025,.145,.064,.018,0x318ba6)
     }
   }
 },
 paint(g){
   const left=g.beat&&!g.reverse?g.startBeat+pulses[g.beat]-g.age:2;
   const w=min(196,W*.37),x=(W-w)*.5,y=H*.32;
   pen.fillStyle='#081c32dc';pen.beginPath();pen.roundRect(x-9,y-11,w+18,26,10);pen.fill();
   for(let i=0;i<4;i++){
     const start=x+w*i/4;
     pen.fillStyle=i<g.beat?'#88efce':i===g.beat&&left<=.26?'#ffd174':'#4f6271';
     pen.fillRect(start,y,i===2?w*.207:w*.135,5)
   }
 }
};
