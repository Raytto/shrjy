// The wall belongs only to this viewing. A clean crossing is judged from
// the path, never by editing a real building, physics mesh or player's blocks.
const desk=point(-20,1100),wall=1116;
function remember(g,p){
 const previous=g.path.at(-1),d=previous?dist(previous,p):0;
 if(previous&&d<.37)return;
 if(previous)g.length+=d;
 g.path.push({x:p.x,y:p.y,z:p.z,s:g.length})
}
function traceCustomer(g){
 const a=g.path;
 while(g.walked<a.length-1&&a[g.walked+1].s<=g.distance)g.walked++;
 const from=a[g.walked],to=a[g.walked+1]||from;
 const k=clamp((g.distance-from.s)/max(.001,to.s-from.s));
 return {x:mix(from.x,to.x,k),y:mix(from.y,to.y,k),z:mix(from.z,to.z,k),
    a:atan2(to.x-from.x,to.z-from.z)}
}
const viewing={
 start(g,p){
   g.path=[];g.walked=g.length=g.distance=0;
   g.lastZ=p.z;g.lastX=p.x;g.lastY=p.y;g.door=false;
   remember(g,p);
   g.text=tr('办公桌在北边。绕过样板墙，或走近拆一格。','Desk to the north. Go around or open a panel.')
 },
 offer(g,p){
   if(!g.replay&&!g.door&&abs(p.z-wall)<3&&abs(p.x-flat.x)<2.45)return tr('拆一格样板墙','Open panel')
 },
 act(g){
   g.door=true;g.opened=g.age;
   tone(288,107,.27,.044,'triangle');
   note('中介把户型图改成了「南北通透」。','New listing: excellent ventilation.')
 },
 step(g,p,dt){
   if(g.replay){
     g.distance=min(g.length,g.distance+dt*4.7);
     g.buyer=traceCustomer(g);
     const pc=round(g.distance/max(.001,g.length)*100);
     g.text=tr('看房人端着豆浆回放你的路线','Buyer following your route')+'  '+pc+'%';
     if(g.leap&&g.distance>=g.leap){
       g.spilled=true;
       finish('leap','豆浆过了，人没过。中介标了「业主专享通道」。','The soy milk made it. The buyer didn’t.')
     }else if(g.distance>=g.length){
       finish(g.route,g.route==='door'?'南北通透！豆浆一滴都没洒。':g.route==='ramp'?'豆浆也能走的坡，写进看房路线。':
          '豆浆还是热的。中介决定明天带队走这条。','Still hot! This route goes in the brochure.',14)
     }
     return
   }
   if(g.age>180||g.length>260){finish('miss','三分钟到了。你走的是建筑面积哇？','Three minutes! Are you measuring floor area?');return}
   if(g.lastZ>=wall&&p.z<wall){
     const t=(g.lastZ-wall)/(g.lastZ-p.z),x=mix(g.lastX,p.x,t),y=mix(g.lastY,p.y,t);
     if(abs(x-flat.x)>8.72){g.route='around';g.leap=0}
     else if(g.door&&abs(x-flat.x)<.79){g.route='door';g.leap=0}
     else if(y>.65){
       const ground=floorAt(x,y+.14,wall,.21);
       g.route=ground>.57&&p.ground?'ramp':'leap';
       if(g.route==='leap')g.leap=g.length
     }else{
       g.route='';g.blocked=true;
       note('鞋子穿不过墙。回南边，拆一格或绕行。','Step back south. Open a panel or go around.',3)
     }
   }
   // Reject a pass through the decorative wall instead of moving a network
   // character. A step back gives the buyer a new route to follow.
   if(g.blocked&&p.z>wall+.21){
     g.blocked=false;g.path.length=g.length=0
   }
   g.lastX=p.x;g.lastZ=p.z;g.lastY=p.y;
   if(!g.blocked)remember(g,p);
   g.text=g.blocked?tr('回到样板墙南边再出发。','Return to the south side.'):
     tr('向北到工位','Desk north')+' '+ceil(dist(desk,p))+' m · '+g.age.toFixed(1)+' s';
   if(g.route&&dist(p,desk)<2.22){
     g.replay=true;g.record=g.age;g.noteEnd=0;
     g.buyer=traceCustomer(g);tone(816,652,.092,.046);
     note('你用了 '+g.record.toFixed(1)+' 秒。现在换皮鞋走。','Your time: '+g.record.toFixed(1)+' s. Try dress shoes.',1.6)
   }
 },
 draw(g){
   const x=flat.x;
   extra(10,x+1.58,flat.z,-1.54,0,false,.87);
   prop(x+1.29,1.282,flat.z+.24);
   box(0,0,0,.153,.182,.068,navy);box(0,.012,.041,.113,.119,.031,gold,7);
   if(!g)return;
   const open=g.door?ease((g.age-g.opened)/.49):0;
   for(let i=-5;i<=5;i++){
     const middle=abs(i)<=.5;
     if(middle&&open===1)continue;
     prop(x+i*1.564,.44-(middle?open*.8:0),wall);
     box(0,0,0,1.54,.89,.22,i===0?0xe99646:0xc6d5c9);
     box(0,.453,0,1.54,.061,.247,i===0?gold:navy);
     for(const q of [-1,1])box(.717*q,0,0,.048,.884,.26,navy)
   }
   flag(x-9.41,wall,coral);flag(x+9.41,wall,coral);
   smallDesk(desk.x,desk.z,2.38);
   prop(desk.x,0,desk.z);box(0,1.127,0,.783,.412,.064,navy);
   box(0,1.127,.035,.71,.351,.012,mint,7);
   box(0,.872,0,.07,.224,.071,navy);box(.03,.786,.25,.456,.032,.125,navy);
   chair(desk.x,desk.z-.89,navy);flag(desk.x+1.58,desk.z,mint);
   if(g.replay)for(let j=1;j<g.path.length;j+=6){
     const k=g.path[j],h=g.path[min(g.path.length-1,j+2)];
     paintLine(k.x,k.z,h.x,h.z,k.s<=g.distance?mint:gold,.067,max(.043,k.y+.04))
   }
   const p=g.buyer||{x:x-1.58,y:0,z:flat.z,a:1.44};
   extra(11,p.x,p.z,p.a,g.replay&&g.done===undefined?sim:0,false,0,p.y);
   const xx=p.x+.42*cos(p.a)+.113*sin(p.a),zz=p.z-.42*sin(p.a)+.113*cos(p.a);
   prop(xx,p.y+.586-(g.spilled?.39:0),zz,0,0,g.spilled?1.14:0);
   box(0,0,0,.139,.234,.137,paper);box(0,.118,0,.15,.022,.149,coral);
   box(.042,.18,0,.016,.136,.017,navy);
   if(g.spilled){prop(xx,.044,zz);box(0,0,0,.592,.02,.237,paper)}
 },
 paint(g){
   badge(desk.x,2.18,desk.z,tr('样板工位','Desk'));
   if(!g.replay)badge(flat.x,1.47,wall,g.door?tr('南北通透','Airy'):tr('近前拆一格','Open middle panel'));
   else if(g.buyer)badge(g.buyer.x,g.buyer.y+2.2,g.buyer.z,g.spilled?tr('皮鞋遭了！','My shoes!'):tr('慢点，豆浆！','Careful with the cup!'))
 }
};
// A visible lunch box is the clue. Do not draw the café or its name on the
// map. Only someone who followed the driver can hear the kitchen and sit.
const kitchen=point(-2978.2,-14472.2);
const rides=[
 [-14465.8,-2951,-14463.6,1.3],
 [-14473.41,-2954,-14480.1,2.84],
 [-14469.6,-2973.9,-14472,4.48]
];
function taxiAt(index,age){
 const [startZ,endX,endZ,start]=rides[index];
 const width=-2937-endX,raw=max(0,age-start)*3.29;
 const u=clamp(raw/width),turn=ease((u-.54)/.46);
 return {x:-2937-raw+max(0,raw-width),z:mix(startZ,endZ,turn),u,a:-HPI-
   clamp((u-.55)/.18)*clamp((1-u)/.18)*(endZ-startZ)*.071}
}
const meal={
 start(g){
   g.follow=0;g.lastSound=0;
   g.text=tr('看副驾，哪个把饭盒带起的？','Whose front seat has a lunch box?')
 },
 offer(g,p){
   if(!g.arrived||dist(p,kitchen)>3.4||vehicle)return '';
   return p.z<kitchen.z?tr('喊同事拼桌','Call the team'):tr('坐下吃饭','Take the last seat')
 },
 act(g,p){
   if(p.z<kitchen.z)finish('invite','本来有特色菜。你喊来的那拨人吃完了！','Specials? Your team finished the lot!',10);
   else{
     const x=kitchen.x,z=kitchen.z+.86;
     if(obAt(x,0,z,.29,1.75)||cars.some(c=>!c.dead&&abs(c.y)<2&&blip(c,{x,z})<1.32)){
       note('凳子遭挡住咯，先把车挪一下。','The stool is blocked. Move the vehicle first.');return
     }
     finish('seat','嬢嬢给你添了半勺。「莫声张，就这一份。」','An extra scoop. “Shh. Last one.”',8);
     sitDown({kind:'bench',title:tr('最后一份','Last serving'),lunchSeat:true,caption:g.text,o:{x,z,y:.22,h:.44},
       x,z,seatOffset:0,seatY:0,a:PI});
     // Use ordinary seat controls. This is a scene, not a meal purchase or a
     // rest reward, so suppress the periodic bench recovery.
     player.stool.next=Infinity;player.p=-.38;g.seated=true
   }
 },
 step(g,p,dt){
   const right=taxiAt(2,g.age),gap=dist(p,right);
   if(right.u>0&&right.u<1&&gap<12.6&&p.x>=right.x-3.9)g.follow+=dt;
   if(g.age<16){
     for(let i=0;i<2;i++){
       const a=taxiAt(i,g.age);
       if(a.u>.94&&dist(p,a)<4.4&&!g['saw'+i]){
         g['saw'+i]=true;
         if(i===0)note('师傅换班去了。找副驾有饭盒的。','Shift change. Find the lunch box.',1.8);
         else note('洗车的泡沫，吃不得。再看副驾！','Car wash. Not lunch. Find the lunch box!',1.8)
       }
     }
   }
   if(right.u>=1&&gap<12&&g.follow>=2.06)g.arrived=true;
   if(g.arrived){
     if(g.age>g.lastSound&&dist(p,kitchen)<13){
       for(const j of [0,.12,.31])tone(142,67,.063,.061,'triangle',j);
       g.lastSound=g.age+1.6
     }
     g.text=vehicle?tr('听见菜刀没得？停车下来吃。','Hear that chopping? Park and walk.'):
       tr('桌南头自己坐，北头喊同事来。','South seat: eat. North side: call friends.')
   }else if(right.u>0)g.text=tr('跟到暂停服务的车。饭盒在副驾。','Follow the off-duty cab. Look for the lunch box.');
   if(g.age>(g.arrived?68:28))finish('miss',g.arrived?'嬢嬢收摊了。明天早点来！':'跟丢咯。等下一拨师傅收车。','Lost the lunch rush. Try the next shift.')
 },
 draw(g){
   const age=g?.age||0;
   for(let i=0;i<3;i++){
     const a=taxiAt(i,age);
     if(!g&&i<2||g&&a.u===1&&i<2&&age>18)continue;
     cab(11+i,a.x,a.z,a.a,[0x367992,0x268059,0x297a6d][i],a.u>0&&a.u<1?3:0);
     prop(a.x,0,a.z,-a.a);
     box(0,1.892,.241,.82,.224,.052,a.u>0?coral:mint,7);
     if(i===2){
       box(.58,1.097,-.06,.438,.269,.396,gold);
       box(.58,1.251,-.06,.462,.053,.406,paper);
       box(.58,1.312,-.073,.22,.1,.044,coral)
     }
   }
   if(!g?.arrived)return;
   const {x,z}=kitchen;
   smallDesk(x,z);chair(x,z+.86);chair(x,z-.86,navy);
   // The late-shift cook rolls out a canopy only after the driver stops.
   const open=ease((age-15.4)/.82);
   prop(x-.31,0,z-1.88);
   for(const q of [-1,1])box(1.87*q,1.17,0,.071,2.37,.071,navy);
   for(let i=0;i<9;i++){
     const color=i%2===0?coral:paper;
     box((i-4)*.443,2.42,.91*open,.443,.062,1.89*open+.02,color,0,0,.067);
     box((i-4)*.443,2.27,1.84*open,.443,.214,.037,color)
   }
   for(let j=0;j<3;j++)box(.42*j-.43,1.78,.09,.337,.53,.067,[gold,coral,gold][j]);
   extra(12,x-1.28,z,HPI,0,false,.6);
   for(const j of [-1,1])teaCup(x+.34*j,.771,z);
   if(g.result==='seat'){
     prop(x,.819,z);box(0,0,0,.366,.123,.295,paper);box(0,.07,0,.287,.037,.215,coral)
   }
   if(g.result==='invite'){
     for(let i=0;i<4;i++){
       const u=ease((due()-i*.31)/1.72),tx=x-4.52+i*.85,tz=z+1.32;
       if(i===0&&u>0)smallDesk(x-3,z+.42,3.6);
       if(!u)continue;
       extra(2+i,mix(x+2,tx,u),mix(z+6,tz,u),PI,u<1?sim:0,u>.95);
       if(u>.95)chair(tx,tz,coral)
     }
   }
 },
 paint(g){
   for(let i=0;i<3;i++){
     const p=taxiAt(i,g.age);
     if(i===2&&g.age<12&&dist(who(),p)<11.7)badge(p.x-.15,1.55,p.z-.76,tr('副驾 · 饭盒','Lunch box'), '#9effd6',12);
     else if(p.u>0&&p.u<1)badge(p.x,2.5,p.z,tr('暂停服务','Off duty'))
   }
   if(g.arrived)badge(kitchen.x,2.42,kitchen.z,g.result==='invite'?tr('特色菜没咯！','Sold out!'):tr('还剩一桌','One table left'))
 }
};
