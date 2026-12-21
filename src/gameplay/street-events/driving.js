// Close two actual tyre arcs. Angle of travel, length and overlapping
// contact patches all matter; a spin in place or a straight skid can't win.
function contact(c,g){
 // A real handbrake slip primes this tyre with dye. On soft ground keeping
 // the brake held stops the car, so follow the same grounded patch even
 // after release. Never bridge across water, jumps or an axle change.
 const wheels=c.wheels;
 if(!wheels?.length)return null;
 if(g.tyre===undefined){
   if(!c.dynamics?.hand||abs(c.sp)<1.16)return null;
   const eligible=w=>w.mark&&w.ground>0&&w.kind!=='water'&&Number.isFinite(w.X+w.Z);
   const wheel=wheels.find(w=>eligible(w)&&!w.front&&w.x<0)||wheels.find(w=>eligible(w)&&!w.front)||wheels.find(eligible);
   if(!wheel)return null;
   g.tyre=wheels.indexOf(wheel)
 }
 const w=wheels[g.tyre];
 if(!w||!w.ground||w.kind==='water'||!Number.isFinite(w.X+w.Z)){delete g.tyre;g.broken=true;return null}
 return {x:w.X,z:w.Z,a:c.a,stamp:sim}
}
function overlap(a,b,threshold=1.12){
 let hits=0;
 for(const p of b)if(a.some(q=>(p.x-q.x)**2+(p.z-q.z)**2<threshold**2))hits++;
 return round(100*hits/max(1,b.length))
}
const skid={
 start(g){
   g.first=[];g.second=[];g.lap=1;g.arc=g.meters=0;g.started=0;
   g.text=tr('拉手刹画第一圈，保洁六十秒后来。','Handbrake a circle. Cleaner due in 60 s.')
 },
 step(g,c){
   const trail=g.lap===1?g.first:g.second,p=contact(c,g);
   if(g.started&&g.age-g.started>60)return finish('miss','保洁先到了。想要黑一点，再开一圈。','The cleaner won. Try another lap.');
   if(dist(c,ink)>35)return finish('miss','调色盘在场里头，莫开去上班。','Keep your tyres inside the palette.');
   if(g.started){
     const progress=min(99,round(100*abs(g.arc)/TAU));
     g.text=(g.lap===1?tr('第一圈','Outline'):tr('第二圈 · 压回旧印','Trace again'))+'  '+progress+
       '%  ·  '+max(0,ceil(60-g.age+g.started))+' s'
   }
   if(!p||abs(c.sp)<.51)return;
   const last=trail.at(-1),d=last?dist(p,last):0;
   if(last&&d<.43)return;
   if(last&&(g.broken||d>4.5||sim-last.stamp>4.5)){
     g.broken=false;trail.length=0;g.meters=g.arc=0;note('这条印断了，从这里重画。','Broken line. Start this lap here.')
   }else if(last){
     g.arc+=ang(last.a,p.a);g.meters+=d
   }
   if(!g.started){g.started=g.age;note('沾上墨了，松手刹！转弯压回起点。','Tyre inked. Release the brake and turn back.',2.4)}
   if(trail.length>=420)return finish('miss','画到纸外头了，下回转小点。','Off the page. Try a tighter turn.');
   trail.push(p);
   if(g.meters<17||abs(g.arc)<5.75||dist(p,trail[0])>max(3.8,g.meters*.096)||trail.length<15)return;
   if(g.lap===1){
     g.lap=2;g.firstTurn=g.arc;g.arc=g.meters=0;g.second.push(p);
     note('郭美术「还不够黑！照原样再来一圈。」','Guo: “Darker. Go around again!”',1.3);
     tone(725,812,.096,.047);return
   }
   const score=g.overlap=overlap(g.first,g.second);
   const cross=g.firstTurn*g.arc<0&&score<59;
   if(cross)finish('eight','郭美术「莫动，这个叫无限可能！再开一遍。」','“Infinity! Now draw it in vector.”',10);
   else if(score>=48)finish('black','两层黑重合 '+score+'%！郭美术终于收了色卡。',score+'% overlap. Guo puts the swatches away.',13);
   else finish('shadow','重合 '+score+'%。“这叫投影，给我留个透明底。”',score+'% overlap. “Nice drop shadow.”',8)
 },
 draw(g){
   const {x,z}=ink;
   extra(1,x+3,z+1.1,-1.76,0,true);chair(x+3,z+1.1,navy);
   extra(4,x+4.22,z+1.3,-1.57);
   prop(x+2.57,1.03,z+1.22,-1.21);
   if(g?.result==='eight'){
     prop(x+2.55,1.24,z+1.113,-1.21,0,ease(due()/.62)*HPI);
     box(0,0,0,.186,.345,.05,navy);box(0,0,.027,.156,.295,.01,mint,7)
   }else for(let j=0;j<4;j++)box(j*.13,0,0,.123,.24,.034,[0x233543,0x152632,0x13171c,0x06070a][j],0,0,0,.12*j);
   flag(x+5,z+1,gold);
   if(!g)return;
   for(const path of [g.first,g.second]){
     const stride=max(1,ceil(path.length/130));
     for(let i=stride;i<path.length;i+=stride){
       const a=path[i-stride],b=path[i],dt=sim-b.stamp;
       if(dt>60)continue;
       const dark=path===g.second&&(g.overlap>47||g.first.some(v=>(a.x-v.x)**2+(a.z-v.z)**2<1.23));
       const tint=dark?0x0a0f13:dt<15?0x20262d:dt<31?0x37434a:0x4b575b;
       paintLine(a.x,a.z,b.x,b.z,tint,dark?.366:.235,path===g.second?.048:.041)
     }
   }
 },
 paint(g){badge(ink.x+3,2.15,ink.z+1,g.result==='eight'?tr('无限可能','Infinity'):tr('郭美术','Guo · Art'))}
};
// Local shared kayaks alone can surf. Only speed changes, and only while a
// real wake passes under a released paddle. All actual movement, steering,
// braking and collision tests remain in JinjiangBoats and navigation.
const buoys=[point(-46,390.04),point(-25.5,386.8),point(-5.2,383.74)];
function wave(i,t){
 const d=t-1.35-i*10.8;
 if(d< -1.6||d>18.8)return null;
 const x=-64.31+d*4.42,z=393.22-.168*(x+64.31);
 if(!overWater(x,z))return null;
 return {x,z,age:d}
}
function allyWake(c){
 if(!Online.active)return false;
 for(const p of Online.peers.values()){
   if(!p.hp||p.ride||p.activity||!JinjiangBoats.peerKind(p.pose)||p.pose===8208||
     performance.now()-p.at>660||abs(c.y-p.y)>1.6)continue;
   const x=p.x-c.x,z=p.z-c.z,lead=x*sin(c.a)-z*cos(c.a),side=abs(x*cos(c.a)+z*sin(c.a));
   if(lead>1.6&&lead<13.5&&side<8.7&&abs(ang(c.a,p.a))<1.29){
     const old=boatPeers.get(p);
     if(!old||sim-old.at>.23){
       boatPeers.set(p,{at:sim,x:p.x,z:p.z,fast:!!old&&sim-old.at<.78&&dist(old,p)>1.1})
     }
     if(boatPeers.get(p).fast)return true
   }
 }
 return false
}
const boatPeers=new WeakMap();
const river={
 start(g,c){
   g.gate=0;g.strokes=0;g.lastStroke=c.stroke;g.nextStroke=0;g.surf=0;
   g.lastX=c.x;g.lastZ=c.z;
   g.text=tr('朝东，松开桨。白浪过来就能借力。','Face east and rest your paddle on the white wake.')
 },
 step(g,c,t){
   const delta=abs(c.stroke-g.lastStroke);g.lastStroke=c.stroke;
   if(delta>.0001){
     if(g.nextStroke<.0001){g.strokes++;g.nextStroke=PI}
     g.nextStroke=max(0,g.nextStroke-delta)
   }else if(!c.paddle)g.nextStroke=0;
   const ready=abs(c.paddle)<.01&&c.sp>-.13&&!isDown('Space')&&abs(ang(c.a,1.402))<.7;
   let surf=false;
   if(ready){
     for(let i=0;i<3;i++){
       const v=wave(i,g.age);
       if(v&&abs(v.x-c.x)<5.42&&abs(v.z-c.z)<5.2){surf=true;break}
     }
     if(!surf&&allyWake(c)){surf=true;g.team=true}
   }
   if(surf){
     const target=g.team?5.66:4.76;
     c.sp=min(5.9,c.sp+min(t*6.8,max(0,target-c.sp)));g.surf+=t
   }
   g.relax=surf;
   const target=buoys[g.gate];
   if(g.lastX<target.x&&c.x>=target.x){
     const z=mix(g.lastZ,c.z,(target.x-g.lastX)/max(.0001,c.x-g.lastX));
     if(abs(z-target.z)<=5.32){
       g.gate++;tone(557+g.gate*147,773,.14,.047,'sine');
       if(g.gate>=3){
         if(!g.strokes&&g.surf>0)finish('zero','零桨！横幅翻面「善于调动跨部门资源」。','Zero strokes! A master of delegation.',10);
         else finish('finish',g.strokes+' 桨到岸！'+(g.team?'隔壁组的浪，借得好！':'盖碗还没凉。'),g.strokes+' strokes. Tea’s still warm.',8);
         return
       }
     }else note('漏了一道！从浮标西边重新穿。','Missed gate! Cross from the west again.')
   }
   g.lastX=c.x;g.lastZ=c.z;
   if(g.age>=43)return finish('miss','最后一班快艇喊你「我们部门也下班了！」','Last launch: “Our shift ends too!”');
   const mark=buoys[g.gate];
   g.text=(g.gate+1)+'/3 · '+g.strokes+tr(' 桨　',' strokes · ')+(surf?tr('正在借浪','Surfing'):
     c.x>=mark.x?tr('回浮标西侧','Back west'):tr('朝东，松桨借浪','East. Rest your paddle.'))+' · '+ceil(43-g.age)+'s'
 },
 draw(g){
   for(let i=0;i<3;i++){
     const a=buoys[i];
     if(!g&&i>0)break;
     const color=g?.gate>i?mint:gold;
     for(const q of [-1,1]){
       const z=a.z+q*5.47,h=currentAt(a.x,z).h+.075+.054*sin(sim*2.9+q);
       prop(a.x,h,z);
       box(0,.16,0,.66,.42,.66,color);box(0,.33,0,.462,.21,.462,paper);
       box(0,.62,0,.103,.649,.103,navy);box(.25,.931,0,.641,.293,.077,color,7)
     }
   }
   if(!g)return;
   for(let i=0;i<3;i++){
     const q=wave(i,g.age);if(!q)continue;
     const x=q.x+5.1,z=q.z-7.35;
     if(overWater(x,z)){
       const h=currentAt(x,z).h;
       prop(x,h+.19,z,-1.402);
       box(0,0,0,1.68,.665,4.78,0x377497);box(0,.33,0,1.76,.153,5.02,paper);
       box(0,.62,-.53,1.64,.641,1.39,navy);box(0,.96,-.49,1.696,.061,1.41,gold);
       box(0,.45,1.6,.935,.27,.61,coral)
     }
     for(let k=0;k<4;k++){
       const X=q.x+.97*k,Z=q.z-.48*k;
       for(let j=0;j<4;j++){
         const xx=X-j*.86,zz=Z+j*1.24;
         if(overWater(xx,zz))paintLine(xx,zz,xx-.864,zz+1.25,paper,.158-.023*k,currentAt(xx,zz).h+.073+.024*sin(sim*8+j))
       }
     }
   }
   if(g.relax&&vehicle){
     const c=vehicle;
     teaCup(c.x+.43*sin(c.a)+.15*cos(c.a),c.y+.58+.041*sin(sim*4),c.z-.43*cos(c.a)+.15*sin(c.a))
   }
   if(g.gate===3){
     prop(-2.6,.99,383.3,-HPI,0,PI*ease(due()/.78));
     box(0,0,0,7.92,.66,.056,g.result==='zero'?mint:gold,7)
   }
 },
 paint(g){
   for(let i=g.gate;i<3;i++)badge(buoys[i].x,.91,buoys[i].z,String(i+1));
   if(g.gate===3)badge(-2.6,1.33,383.3,g.result==='zero'?tr('善于调动跨部门资源','Master of delegation'):tr('到岸！','Finish!'))
 }
};
