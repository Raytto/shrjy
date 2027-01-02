// CampusLife owns visibility, actor reuse and the shared 13-second dialogue cooldown.
const SwunLife=(()=>{
 const origin=[-10075,-2565,-.218],c0=Math.cos(-.218),s0=Math.sin(-.218);
 const near=p=>!!p&&(p.x-origin[0])**2+(p.z-origin[1])**2<=820**2;
 const worldXZ=(u,v)=>[origin[0]+u*c0-v*s0,origin[1]+v*c0+u*s0];
 const open=key=>{const lot=typeof CDPlaces!=='undefined'&&CDPlaces.frontages?.get(key)?.lots?.[0];return !!lot&&!lot.down};
 const groundY=(u,v)=>{
   if(typeof floorAt!=='function')return .112;
   const [x,z]=worldXZ(u,v),y=floorAt(x,1.5,z,.2);
   return Number.isFinite(y)&&y>.02&&y<3?y+.02:.112
 };
 // D8 Yingyue Pond zigzag bridge centerline (deck y=0.36).
 const bridgeSegs=[[74,-142],[90,-142],[97,-149],[111,-149],[118,-142],[136,-142]];
 const bridgeLens=[0];
 for(let i=1;i<bridgeSegs.length;i++){
   const [ax,az]=bridgeSegs[i-1],[bx,bz]=bridgeSegs[i];
   bridgeLens.push(bridgeLens[i-1]+Math.hypot(bx-ax,bz-az))
 }
 const bridgeTotal=bridgeLens[bridgeLens.length-1];
 function bridgePoint(dist){
   const d=((dist%bridgeTotal)+bridgeTotal)%bridgeTotal;
   for(let i=1;i<bridgeSegs.length;i++){
     if(d<=bridgeLens[i]||i===bridgeSegs.length-1){
       const [ax,az]=bridgeSegs[i-1],[bx,bz]=bridgeSegs[i];
       const seg=bridgeLens[i]-bridgeLens[i-1]||1,t=(d-bridgeLens[i-1])/seg;
       return [ax+(bx-ax)*t,az+(bz-az)*t,(bx-ax)/seg,(bz-az)/seg]
     }
   }
   return [74,-142,1,0]
 }
 function inWater(u,v){
   // Central island of Mengyun Lake and the 3 straight bridges are dry.
   if(Math.hypot(u+55.5,v-138.7)<=8.5)return false;
   if(v>=137.2&&v<=140.2&&u>=-55.5&&u<=-9)return false;
   if(v>=137.2&&v<=140.2&&u>=-101&&u<=-55.5)return false;
   if(u>=-57&&u<=-54&&v>=94&&v<=138.7)return false;
   // Yingyue Pond zigzag bridge deck (half-width 1.8 m -> safe corridor +-1.1 m).
   for(let i=1;i<bridgeSegs.length;i++){
     const [ax,az]=bridgeSegs[i-1],[bx,bz]=bridgeSegs[i];
     const dx=bx-ax,dz=bz-az,l2=dx*dx+dz*dz,t=Math.max(0,Math.min(1,((u-ax)*dx+(v-az)*dz)/l2));
     if(Math.hypot(u-ax-t*dx,v-az-t*dz)<=1.1)return false
   }
   // Mengyun Lake + margin.
   if(u>=-105&&u<=-6.5&&v>=81.8&&v<=195.6)return true;
   // Yingyue Pond (D8: 105, -139, 56x54 -> u in [77,133], v in [-166,-112] + 2m margin).
   if(u>=75&&u<=135&&v>=-168&&v<=-110)return true;
   // Little Lake (D8: 25, -82, 30x14 -> u in [10,40], v in [-89,-75] + 2m margin).
   if(u>=8&&u<=42&&v>=-91&&v<=-73)return true;
   // 50 m outdoor pool (u in [-327.5,-277.5], v in [203.5,228.5] + 2.5m margin).
   if(u>=-330&&u<=-275&&v>=201&&v<=231)return true;
   // Zhiyuan twin pools north of Zhiyuan plaza.
   if(v>=1&&v<=5.6&&((u>=-106&&u<=-66)||(u>=-56&&u<=-16)))return true;
   // South Gate creeks.
   if(v>=287&&v<=293&&((u>=156&&u<=188)||(u>=263&&u<=295)))return true;
   return false
 }
 const talks=[
   ['外卖小哥找南门，认的就是这道银弧。','Delivery riders find the south gate by that silver arc.'],
   ['银杏一黄，来拍照的比来上课的还准时。','When the ginkgos turn gold, the photographers beat the students to class.'],
   ['下坡慢点骑，叶子湿了滑得很。','Easy on the brakes. Wet leaves are slippery.'],
   ['回纹地砖走直线，走着走着就绕晕了。','Try walking the key-pattern tiles in a straight line. You’ll get dizzy.'],
   ['毕业照都在校训石前拍，书总算是翻开的。','Everyone takes grad photos at the motto stone. At least that book is open.'],
   ['弧形玻璃那边晒得到太阳，座位得早点来占。','The curved glass side gets the sun. Come early for a seat.'],
   ['闭馆音乐一响，楼梯上全是人。','The closing music plays and the stairs fill up.'],
   ['锦鲤比我先知道哪个手里有面包。','The koi know who has bread before I do.'],
   ['博知堂今晚有讲座，提前半小时去占位。','Talk at Bozhi Hall tonight. Get there half an hour early.'],
   ['补办校园卡就在一楼服务中心，十分钟搞定。','Replacing my campus card at the service centre took ten minutes.'],
   ['小组作业都约在和立方，晚上也开着。','Every group project meets at He Lifang. It’s open late.'],
   ['今天食堂有牦牛肉粉，去晚了就没了。','The canteen has yak beef noodles today. Go early.'],
   ['六姨又在银杏道上巡逻了，莫挡它的路。','Liuyi is on ginkgo patrol again. Don’t block her way.'],
   ['想摸猫就蹲下来，慢慢伸手，它们都认得人。','Crouch and reach out slowly. They know people here.']
 ];
 function draw({use,nearby,person,bike,track,portrait,oval,reading,phone,say},time,reach,day){
   use(origin);
   function flow(id,cx,cz,r,h,count,speed,ride=false,horizontal=false){
     if(!nearby(cx,cz,reach+h+r))return;
     const length=4*h+2*PI*r;
     for(let i=0;i<count;i++){
       const [u,v,a,b]=oval(r,h,time*speed+(i+.27)*length/count);
       const x=cx+(horizontal?v:u),z=cz+(horizontal?-u:v);
       if(!nearby(x,z)||inWater(x,z))continue;
       const dx=horizontal?b:a,dz=horizontal?-a:b,y=groundY(x,z);
       if(ride)bike(id+i,x,z,atan2(dx,-dz),speed,i%3?0x519bab:0xedb95a,y);
       else person(id+i,x,z,atan2(dx,dz),speed,y)
     }
   }
   // Runners on South and North 400 m tracks.
   if(track){
     track(-368,100,0,36.5,42.2,61400);
     track(-273,-301,-PI/2,36.5,42.2,61420)
   }
   // South Gate -> Tengfei approach.
   flow(61000,223.2,228,3.2,52,day?10:3,1.28);
   // Walkers strolling on top of Tengfei raised stone disc.
   if(nearby(223.2,144,reach+18)){
     for(let i=0;i<(day?4:1);i++){
       const ang=time*.11+i*PI*.5+.35,u=223.2+10.2*Math.cos(ang),v=144+10.2*Math.sin(ang);
       person(61014+i,u,v,atan2(-Math.sin(ang),Math.cos(ang)),1.12,groundY(u,v))
     }
   }
   // Bikes along Ginkgo Avenue.
   flow(61020,82,62.7,2.4,95,day?8:2,4.05,true,true);
   // Strollers on Pomegranate Seed Plaza north of tunnel.
   flow(61040,128,-20,8,14,day?6:2,1.18,false,true);
   // Yingyue Pond zigzag bridge walkers strictly inside deck centerline.
   if(nearby(105,-145,reach+34)){
     const count=day?5:2;
     for(let i=0;i<count;i++){
       const dir=i%2?1:-1,lane=dir*.52;
       const raw=time*(.95+.08*(i%3))+i*(bridgeTotal/count);
       const dist=dir>0?raw:bridgeTotal-raw;
       const [bx,bz,dx,dz]=bridgePoint(dist);
       const u=bx-dz*lane,v=bz+dx*lane;
       if(!nearby(u,v))continue;
       const onDeck=bx>=74&&bx<=136;
       person(61060+i,u,v,atan2(dir*dx,dir*dz),.98,onDeck?.36:groundY(u,v))
     }
   }
   // Strollers along Chunhui Plaza.
   flow(61080,232,-168,4.2,30,day?5:2,1.08,false,true);
   // Relocated West Gym north forecourt plaza.
   flow(61100,-426,215,2.4,20,day?7:2,1.26,false,true);
   // Jinxing Avenue sidewalk south of Mengyun Lake.
   flow(61120,-60,209,1.5,46,day?6:2,1.14,false,true);
   if(!day)return;
   portrait(61200,233.2,290.5,PI,n=>say(n,...talks[0]));
   say(person(61210,206,144,2.9,0,groundY(206,144),{playArms:reading,playPitch:.22}),...talks[5]);
   say(person(61220,104,-149.0,PI,0,.36,{playArms:phone,playPitch:.46}),...talks[7]);
   say(person(61230,196,-65,0,0,groundY(196,-65)),...talks[9]);
   person(61231,197.8,-64.4,.1,0,groundY(197.8,-64.4),{playArms:phone,playPitch:.14});
   const at=(i,x,z,a,y,extra)=>{
     if(inWater(x,z))return;
     const [wx,wz]=worldXZ(x,z),fy=y??groundY(x,z);
     if(typeof obAt==='function'&&obAt(wx,fy+.05,wz,.32,1.6,.2))return;
     const p=person(61300+i,x,z,a,0,fy,extra);
     if(talks[i])say(p,...talks[i])
   };
   at(1,232,150,1.3);
   at(2,7,194,PI);
   at(3,214,-165,-1.2);
   at(4,144,-34,-2.1);
   at(6,-179,-151,2.9);
   at(8,182,-54,.6);
   at(10,66,-74,0);
   at(11,64,47,1.5);
   at(12,20.5,104,.9);
   at(13,194,-175,-2.1);
   // Natural S-tier indoor visitors (guarded by lot integrity and collision check).
   if(open('a210041')){at(14,107,26,PI,.10,{playArms:reading,playPitch:.2});at(15,124,20,1.4,.10,{playArms:phone,playPitch:.18})}
   if(open('a210008')){at(16,223.2,104,0,.10,{playArms:phone,playPitch:.16})}
   if(open('a210224')){at(17,66,-86,PI,.12,{playArms:reading,playPitch:.24});at(18,70,-86,-1.5,.12,{playArms:phone,playPitch:.15})}
   if(open('a210077')){at(19,-238,224,0,.12,{playArms:phone,playPitch:.16})}
 }
 return {near,draw}
})();
