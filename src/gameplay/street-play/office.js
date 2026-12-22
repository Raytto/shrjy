// Life inside the existing D4. Anchor each paper, parcel and caster to
// the original furniture or floor so demolition removes the interaction.
{
 const pale=0xfff6de,ink=0x324455,red=0xe14032,honey=0xffb534,foam=0xa2e0e3;
 const intact=o=>!!o&&!o.dead&&!o.falling&&!o.b?.fall;
 const xy=(q,p)=>[(p.x-q.x)*cos(q.a)-(p.z-q.z)*sin(q.a),(p.x-q.x)*sin(q.a)+(p.z-q.z)*cos(q.a)];
 const bump=(q,n,words,duration=2.4)=>{
   if(!n||n.streetDown||n.playAway||!say(q,n,words))note(q,words,duration)
 };
 const canSee=(q,p)=>abs(q.y-p.y)<1.32&&blip(q,p)<12;
 const alive=q=>q.block.active>q.level&&!q.block.fall&&(!q.source||intact(q.source));
 function staff(q,n,d){
   if(d<23&&!n.playAway&&!n.dead&&!n.streetDown&&!n.captured)personMesh(n)
 }
 function react(n,p,wave=.65){
   n.wave=wave;
   n.a=atan2(p.x-n.x,p.z-n.z)
 }
 function coworker(n,t){
   n.wave=max(0,n.wave-t);n.strike=max(0,(n.strike||0)-t)
 }
 const grasp=M();
 function point(q,x,y,z,side,m,art,style,lod){
   const spot=local(q,x,y,z);
   const hand=V(spot.x,spot.y,spot.z).applyMatrix4(grasp.copy(m).invert());
   art.arm(style,m,side,V(.354*side,.358,0),V(.391*side,.064,.213),hand,lod);
   return true
 }
 // A paper dart made from tapered strips on two independently folded
 // wings. The correction mark belongs to the sheet, also on its way back.
 const paperFrame=M();
 function planeMesh(q,x,y,z,a,p,r,open){
   const pos=local(q,x,y,z);
   const m=trs(paperFrame,pos.x,pos.y,pos.z,1,1,1,q.a+a,p,r);
   const dihedral=.13+.092*q.trim,span=.219,tip=.258;
   if(open<.08){
     model(m,0,0,0,.39,.006,.497,pale);
     for(let i=0;i<4;i++)model(m,-.021,.005,-.114+i*.046,.225-(i===3?.083:0),.003,.011,0x728795);
     if(q.stage==='catch'&&q.clock>.49){
       model(m,.041,.012,.011,.023,.01,.133,red);
       if(q.clock>.608)for(const s of [-1,1])model(m,.041+s*.024,.012,.042,.024,.01,.074,red,0,-s*.694)
     }
     model(m,.075,.005,.121,.126,.003,.02,red,0,-.28);return
   }
   model(m,0,-.025,0,.014,.062,.469,0x8ba5b7);
   for(const s of [-1,1]){
     const tilt=s*(dihedral+.92*(1-open));
     for(let i=0;i<11;i++){
       const len=.495*(1-(i+.5)/11),u=(i+.5)*span/11;
       model(m,s*u*cos(tilt),s*u*sin(tilt),len*.5-.244,span/11+.003,.008,len,
        i===0?0xc0daea:i===10?0x56adba:s<0?0xfffdf0:0xe6edf1,0,0,0,tilt)
     }
     // Rear folded tabs also show the physical trim between throws.
     model(m,s*.148,.014+dihedral*.147,-.224,.112,.011,.063,0x68bbce,0,0,.17*q.trim,tilt);
     model(m,s*.022,-.009,tip-.055,.019,.009,.118,ink,0,-s*.335,.02,tilt)
   }
   if(q.marked&&(q.stage!=='catch'||q.clock>.63)){
     for(const side of [-1,1]){
       const h=.019+.083*dihedral;
       model(m,side*.083,h,-.083,.025,.014,.164,red);
       for(const s of [-1,1])model(m,side*.083+s*.024,h,-.034,.024,.016,.087,red,0,-s*.666)
     }
   }
 }
 function idlePlane(q){
   Object.assign(q,{stage:'draft',clock:0,trim:0,marked:false,review:null,far:false,travel:0,over:false,tooHigh:false})
 }
 const wings=[['压低翼尖','Tips down'],['翼尖平放','Level tips'],['翼尖上抬','Tips up'],['再抬一点','A little higher']];
 const review=['整体没问题，能不能再往上提一点？','Looks good overall. Could you raise it a little?'];
 function planeNear(q,p){
   const [side,front]=xy(q,p);
   if(abs(side)>1.21||front>.16)return;
   if(q.stage==='draft')return {f:['折纸飞机','Fold a plane'],hint:['废稿《下班按钮 · 第一版》','Clock-out button · Draft one']};
   if(q.stage==='rest')return {f:['再折一架','Another plane'],hint:q.finalCopy?['带着红批稿，还能到 C7 折纸船','Try folding the red draft into a boat at C7']:['落在隔壁组的工位上了','It landed on the next team’s desk']};
   if(q.stage==='ready')return {space:true,e:['投出去','Launch'],f:['调机翼','Trim wings'],hint:q.marked&&q.trim<=q.review?
     ['红箭头朝上，抬一点试试','Red arrow points up. Lift the tips.']:wings[q.trim+1]};
   return {hint:q.tooHigh?['机头太高，扎进了键盘','Too steep! Into the keyboard.']:q.over?['还是第一版好。','The first draft was better.']:q.stage==='fold'?['沿中线压紧，折出两翼','Crease the spine and fold the wings']:
       q.stage==='return'||q.stage==='catch'?review:q.far?['这次越过了两排工位','Beyond the second row this time']:q.title}
 }
 function planeAction(q,k,p){
   if(q.stage==='draft'||q.stage==='rest'){
     focus(q,-.294);
     idlePlane(q);q.stage='fold';
     const tray=site('draft');if(tray)tray.taken=false;
     hiss(1750,5400,.17,.105);hiss(2200,650,.16,.113,.193);
     return
   }
   if(q.stage!=='ready')return;
   if(k==='f'){
     q.trim=q.trim===2?-1:q.trim+1;q._until=0;
     hiss(1150,3380,.171,.116);
     note(q,wings[q.trim+1],1.11);return
   }
   q._until=0;q.stage='send';q.clock=0;
   q.over=q.marked&&q.trim>q.review+1;
   q.tooHigh=!q.marked&&q.trim>1;
   q.far=q.marked&&q.trim===q.review+1;
   q.span=q.far?14.51:7.49;
   q.duration=q.far?3.21:1.94;
   q.startY=1.405;
   p.wave=.28;hiss(2480,590,.491,.186)
 }
 function fly(q,t,p){
   const n=q.editor;
   coworker(n,t);
   if(q.stage==='draft')return;
   q.clock+=t;
   if(!canSee(q,p)&&q.clock>5)return idlePlane(q);
   if(q.stage==='fold'&&q.clock>.54){q.stage='ready';q.clock=0;return}
   if(q.stage==='ready'){if(q.clock>52)idlePlane(q);return}
   if(q.stage==='rest'){if(q.clock>12)idlePlane(q);return}
   if(q.stage==='catch'){
     if(q.clock>1.13){
       q.stage='return';q.clock=0;
       n.strike=.52;hiss(2180,650,.43,.124)
     }
     return
   }
   if(q.stage==='return'&&q.clock>=1.89){
     q.stage='ready';q.clock=0;q.trim=q.review;
     note(q,q.finalCopy?['带着红批稿，还能到 C7 折纸船','Take the red draft to C7 and fold a boat']:q.over?
       ['还是第一版好，翼尖只抬一档。','Back to draft one. Lift by just one notch.']:
       ['红批退回了，机翼往上折？','A red edit. Bend the tips up?'],2.61);
     q.over=false;
     return
   }
   if(q.stage!=='send')return;
   const u=clamp(q.clock/q.duration);
   if(q.tooHigh){
     if(q.clock>.88){
       q.stage='ready';q.tooHigh=false;q.clock=0;
       tone(170,55,.12,.07,'triangle');
       note(q,['键盘打了一排空格，机翼压低点。','A row of spaces. Lower those wings.'])
     }
     return
   }
   q.travel=q.span*u;
   if(q.far){
     if(q.travel>6.7&&q.travel<8.88)n.tilt=.19*sin((q.travel-6.7)*PI/2.18);
     else n.tilt=0;
     if(u>=1){
       q.stage='rest';q.clock=0;q.finalCopy=true;
       react(n,p);hiss(1100,310,.2,.076);
       bump(q,n,['过了过了！这回直接给隔壁组了。','Approved! It went straight to the next team.'])
     }
   }else if(u>=1){
     q.stage='catch';q.clock=0;n.strike=.57;n.a=q.a+PI;
     if(!q.marked)q.review=q.trim;
     q.marked=true;q.reviews++;
     if(q.reviews>=3)q.finalCopy=true;
     tone(550,481,.146,.043,'triangle');
     bump(q,n,q.over?['还是第一版好。','The first draft was better.']:review,3.2)
   }
 }
 function paper(q,d){
   staff(q,q.editor,d);
   if(d>18)return;
   box(q,0,.797,0,.412,.026,.367,ink);
   box(q,0,.817,0,.386,.021,.349,pale,.077);
   box(q,-.167,.848,.014,.024,.023,.237,red,.147);
   if(d>10&&q.stage==='draft')return;
   const c=q.clock;
   if(q.stage==='draft')return planeMesh(q,0,.839,0,.069,0,0,0);
   if(q.stage==='rest')return planeMesh(q,.02,.919,q.span,.16,.095,-.036,1);
   if(q.stage==='fold'||q.stage==='ready'){
     const v=q.stage==='ready'?1:clamp(c/.53);
     planeMesh(q,.057,.84+.566*v+.012*sin(sim*3)*v,-.52*v,.07,-.505*v,.031,v);
     return
   }
   let x=0,y=1.325,z=7.49,a=0,p=-.17,r=.18;
   if(q.tooHigh){
     const u=clamp(c/.71);
     return planeMesh(q,-.536*u,mix(1.31,.879,u)+.75*sin(PI*u),mix(-.52,.01,u),-.42,1.14*(2*u-1),.21*u,1)
   }
   if(q.stage==='send'){
     const v=clamp(c/q.duration),curve=sin(PI*v);
     z=-.52+(q.span+.52)*v;
     // Lift before the first screen and settle onto the fourth desktop.
     y=mix(q.startY,q.far?.92:1.325,v)+(.81+.12*q.trim+(q.far?.62:0))*curve+.323*sin(PI*min(1,v*5));
     x=.057*(1-v)+.163*sin(v*TAU);
     p=-.244*cos(v*PI)+.015;r=.171*sin(v*TAU*1.44);
     if(q.over){y+=.83*curve-.23*v;p-=.662*cos(PI*v)}
   }else if(q.stage==='return'){
     const v=clamp(c/1.89);
     z=mix(7.49,-.52,v);x=-.21*sin(TAU*v);y=mix(1.325,1.405,v)+.702*sin(PI*v);
     a=PI+.109*sin(TAU*v);p=-.221*cos(PI*v);r=.218*sin(TAU*v)
   }else{
     a=PI*clamp(c/.98);
     r=.086*sin(c*6);
     if(c>.32&&c<.82){
       const dx=.031*sin(c*29);
       rod(q,[x+dx,y+.047,z-.024],[x+.157+dx,y+.25,z+.127],.026,red)
     }
   }
   const fold=q.stage==='catch'?clamp(max(.32-c,c-.809)/.281):1;
   planeMesh(q,x,y,z,a,p,r,fold)
 }
 // The film leans against the parcel locker. Popping a dome flattens it
 // permanently for the lifetime of this sheet; a roll stops at the last one.
 function unwrap(q){
   Object.assign(q,{left:28,pushed:0,flash:0,twist:0,wait:0,handover:0,popped:new Float32Array(28),again:0})
 }
 function bubbleNear(q,p){
   const [u,v]=xy(q,p);
   if(abs(u)>1.17||v<.24)return;
   if(q.handover)return {hint:['他伸出了一根指头……','One finger, very carefully…']};
   if(!q.left)return {f:['拆另一张','New sheet'],hint:q.given?['最后一颗，给他了','He got the very last one']:['只剩平平的一张膜','Every bubble is flat']};
   if(q.left===1)return {space:true,e:['自己按','Pop it'],f:['递给旁边的人','Offer it'],hint:['还剩最后一颗','One bubble left']};
   return {space:q.left<28,e:['按泡泡','Pop'],f:['双手拧','Twist'],hint:['点一颗，按住划一排','Tap for one, hold to run down a row']}
 }
 function pop(q,all=false){
   if(!q.left)return;
   const i=28-q.left--;
   q.flash=.181;q.pushed=i;q.popped[i]=sim;
   if(!all||!(i%3)){
     const f=762+(13*i%10)*103;
     tone(f,241,.043,.081,'sine');hiss(3400,821,.047,.098,0,true)
   }
   if(q.left===1){
     const n=q.neighbor;react(n,player,.15);n.strike=.41;
     bump(q,n,['这最后一颗……我来？','Mind if I get the last one?'])
   }else if(!q.left){
     q.again=sim+19;
     if(q.given){
       q.neighbor.tilt=0;hiss(1300,370,.44,.063,.18);
       bump(q,q.neighbor,['呼。这个快递，值。','Phew. Worth waiting for.'])
     }
   }
 }
 function pressBubble(q,k,p){
   if(!q.left||q.left===28)focus(q,touchUI?-.637:-.508);
   if(!q.left){q.given=false;unwrap(q);hiss(560,2640,.29,.141);return}
   if(q.twist||q.handover)return;
   if(k==='f'&&q.left===1){
     q.given=true;q.handover=.76;q.neighbor.strike=.42;q.neighbor.a=q.a+2.14;return
   }
   if(k==='f'){q.twist=.348;q.wait=0;hiss(790,2420,.351,.11);return}
   q.wait=.214;pop(q)
 }
 function rollingPin(q,dt,p){
   coworker(q.neighbor,dt);q.flash=max(0,q.flash-dt);
   if(q.again&&q.again<sim&&blip(q,p)>4){q.given=false;unwrap(q)}
   if(q.handover){
     q.handover=max(0,q.handover-dt);q.neighbor.tilt=.187*sin(PI*q.handover/.76);
     if(!q.handover)pop(q);
     return
   }
   if(q.twist){
     q.twist=max(0,q.twist-dt);
     while(q.left>1&&q.left>1+floor(q.twist*27/.348))pop(q,true);
     return
   }
   if(q.left>1&&held(q,'e')>=0){
     q.wait-=dt;
     if(q.wait<=0){q.wait+=.089;pop(q)}
   }
 }
 function wrapMesh(q,d){
   const n=q.neighbor;staff(q,n,d);
   if(d>11)return;
   if(q.left!==1&&!q.given){
     const phone={x:n.x,y:n.y,z:n.z,a:n.a};
     box(phone,-.24,1.031,.41,.124,.211,.034,ink,0,-.432);
     box(phone,-.24,1.04,.391,.102,.167,.009,foam,0,-.432)
   }
   for(const side of [-1,1])box(q,.253*side,.454,0,.215,.028,.417,0xc88a48,0,0,.547*side);
   const lean=-.353,r=.36*sin(q.twist*PI/.348);
   const give=q.handover?sin(q.handover*PI/.76):0;
   const x0=-.378*give,y0=.719+.126*give,z0=.036+.288*give;
   box(q,x0,y0,z0,.63,.557,.022,0x71a7b5,0,lean,r);
   for(const s of [-1,1])box(q,x0+s*.316*cos(r),y0+s*.316*sin(r),z0,.015,.562,.035,foam,0,lean,r);
   if(d>5)return;
   for(let i=0;i<28;i++){
     const row=floor(i/7),u=(i%7-3)*.081*(row%2?-1:1),v=.171-.114*row;
     const x=x0+u*cos(r)-v*sin(r),y=y0+v*cos(lean)*cos(r)+u*sin(r),z=z0+v*sin(lean);
     const flat=i<28-q.left,push=flat?1-clamp((sim-q.popped[i])/.126):0;
     box(q,x,y,z+.017,.076,.093,flat?.007:.071,flat?0x578c9d:i===28-q.left?honey:foam,0,lean,0,frag);
     if(!flat)box(q,x-.009,y+.02,z+.047,.039,.031,.013,pale,0,lean,.3,frag);
     else if(push)box(q,x,y+.009,z+.02,.086+.03*push,.117,.014,pale,0,lean,.3,frag)
   }
 }
 // A six-place runner on the long side of a real meeting-room table.
 // A falling tent card pivots around its foot. Contact depends on the
 // next foot's actual gap and on how far Friday has turned away.
 const dayStrokes=[
   [[-3,0,3,0]],
   [[-2,1.8,2,1.8],[-3,-1.8,3,-1.8]],
   [[-2.5,2,2.5,2],[-1.8,0,1.8,0],[-3,-2,3,-2]],
   [[-3,-2.51,-3,2.51],[-3,2.51,3,2.51],[3,-2.51,3,2.51],[-3,-2.51,3,-2.51],[-1,2.51,-1.6,-.6],[1,2.51,1,.1],[1,.1,2.5,.1]],
   [[-2,2.3,2,2.3],[-.4,2.3,-1.5,-2.4],[-2,.4,1.74,.4],[1.74,.4,1.74,-2.41],[-3,-2.4,3,-2.4]],
   [[0,2.8,.5,1.91],[-3,1.12,3,1.12],[-1,.006,-2.67,-2.51],[1,.004,2.47,-2.56]]
 ];
 const spots=(q,i)=>-.472+i*.164+(!q.tight&&i>=2?.098:0);
 function weekNear(q,p){
   const [x,z]=xy(q,p);if(abs(x)>1.13||z<1.55)return;
   if(!q.count)return {f:['立起桌牌','Set up the cards'],hint:q.title};
   if(q.moving)return {hint:q.count===5&&q.saturday?['有人偷偷摆上了星期六','Someone just added Saturday']:q.title};
   if(q.fallen>=5)return {e:['全立起来','Stand them up'],f:['收好桌牌','Pack away'],
      hint:q.fallen===6?['星期六也倒了……','Saturday fell too…']:q.turn?['周六安稳地站着','Saturday is still standing']:['最后多了一块桌牌','One more card at the end']};
   return {space:true,e:q.fallen?['再推一把','Push the next']:['推星期一','Push Monday'],
      f:q.saturday?['转动星期五','Turn Friday']:q.tight?['拉开间距','Widen gap']:['靠近一点','Close the gap'],
      hint:q.fallen?['中间断了，间距有点远','The gap is too wide']:q.turn?['星期五斜着摆了','Friday is turned aside']:q.title}
 }
 function standWeek(q){
   q.count=q.saturday?6:5;q.fallen=0;q.moving=false;q.turn=false;
   q.falls=Array(q.count).fill(-1);
   tone(317,615,.085,.041,'triangle')
 }
 function weekAction(q,k,p){
   if(!q.count){focus(q,-.49);return standWeek(q)}
   if(q.fallen>=5){
     if(k==='f'){q.count=0;return}
     return standWeek(q)
   }
   if(k==='f'){
     if(q.saturday)q.turn=!q.turn;
     else {q.tight=!q.tight;if(q.fallen)standWeek(q)}
     hiss(782,1572,.112,.057);return
   }
   q.falls[q.fallen]=0;q.moving=true
 }
 function topple(q,dt,p){
   coworker(q.host,dt);
   if(!q.count||!q.moving)return;
   for(let i=q.count-1;i>=0;i--){
     let t=q.falls[i];if(t<0||t>=1)continue;
     t=q.falls[i]=min(1,t+dt*3.59);
     const dx=spots(q,i+1)-spots(q,i);
     if(i+1<q.count&&q.falls[i+1]<0&&.214*sin(HPI*t*t)*(i===4&&q.turn?.24:1)>=dx)
       q.falls[i+1]=0;
     if(t===1){
       q.fallen=i+1;tone(443+i*84,168,.064,.061,'triangle');
       if(i<q.count-1&&q.falls[i+1]>=0)continue;
       q.moving=false;
       if(q.fallen<5)bump(q,q.host,['礼拜二跟礼拜三中间，隔了个假？','A holiday between Tuesday and Wednesday?']);
       else if(!q.saturday&&q.tight){
         q.saturday=true;q.falls.push(-1);q.count=6;q.host.strike=.54;
         bump(q,q.host,['等一下。再加个星期六。','Hold on. Add Saturday.'])
       }else if(q.saturday){
         react(q.host,p);bump(q,q.host,q.fallen===5?['周五转个弯，周末就保住了。','Turn Friday aside and save the weekend.']:
          ['哪个把周六也推倒了？','Who took Saturday down too?'])
       }
     }
   }
 }
 const cardMatrix=M();
 function weekDraw(q,d){
   staff(q,q.host,d);
   if(d>9)return;
   box(q,0,.809,.57,1.192,.019,.379,ink);
   if(!q.count){
     for(let i=0;i<5;i++)box(q,0,.826+i*.01,.57,.222,.009,.178,i===4?honey:pale,i*.075);
     return
   }
   for(let i=0;i<q.count;i++){
     const angle=q.falls[i]<0?0:-1.416*q.falls[i]**2,X=spots(q,i),a=i===4&&q.turn?-1.317:0;
     const pos=local(q,X,.826+i*.0008,.57);
     const m=trs(cardMatrix,pos.x,pos.y,pos.z,1,1,1,q.a+a,0,angle);
     const color=i===5?0xd64c36:i===4?0xe8a521:0x277687;
     for(const s of [-1,1])model(m,0,.109,.024*s,.124,.22,.009,pale,0,0,-.19*s);
     model(m,0,.212,.012,.137,.03,.038,color);
     if(d>4)continue;
     for(const [x,y,u,v] of dayStrokes[i]){
       model(m,(x+u)*.007,.121+(y+v)*.007,.045,.014*hypot(u-x,v-y)+.006,.013,.009,color,0,0,0,atan2(v-y,u-x))
     }
     model(m,0,.037,.056,.089,.009,.01,color)
   }
 }
 // A caster run along the clear strip between the desks and the glass.
 // The bench owns the usual stand-up / camera behaviour. Each short step
 // retests both the floor and the standing capsule, including the exit.
 function openFloor(q,x,z){
   return abs(floorAt(x,q.y+.124,z,.225)-q.y)<.127&&!obAt(x,q.y+.019,z,.325,1.73,.171)
 }
 function takingSeat(q,p){
   if(q.ride){
     q.ride.scoot=sim+.302;q.ride.scootPhase=(q.ride.scootPhase||HPI)+PI;
     q.speed=min(6.8,q.speed+2.41);q.lastKick=sim;
     tone(167,61,.127,.065,'triangle');return
   }
   if(!openFloor(q,q.x,q.z))return;
   const o={x:q.x,z:q.z,y:q.y+.23,h:.46};
   sitDown({kind:'bench',title:lang(q.title),o,x:q.x,z:q.z,seatOffset:0,seatY:q.y,a:q.a,rollSeat:q});
   q.ride=p.stool;q.ride.next=Infinity;q.yaw=q.a;
   q.speed=q.brake=q.drag=0;
   syncRide(q,p);q._until=0
 }
 function syncRide(q,p){
   const r=q.ride;if(!r||r!==p.stool)return;
   const {x,y,z,yaw}=q,a=PI-yaw;
   for(const o of [r,r.p,r.p.o,p]){o.x=x;o.z=z}
   if(!modeCam)p.a+=a-r.yaw;
   if(r.views)r.views[0].a+=a-r.yaw;
   r.yaw=a;r.face=r.p.a=yaw;
   r.back[0]=x;r.back[1]=z;r.back[2]=y
 }
 function chairReset(q,p){
   if(!q.ride){
     if(q.parked&&sim-q.parked>19&&blip(q,p)>14&&alive(q)&&openFloor(q,q.startX,q.startZ)){
       q.x=q.startX;q.z=q.startZ;q.pos=0;q.dir=1;q.parked=0
     }
     return
   }
   if(p.stool===q.ride){
     if(alive(q)&&openFloor(q,q.x,q.z))return;
     standUp(true)
   }
   q.ride=null;q.speed=q.brake=q.drag=0;q.yaw=q.a;
   q.signing=q.signed=q.waitRelease=false;q.signUntil=0;
   // Keep the chair where the rider stopped. Walking out of the office
   // returns it to its actual desk on the next visit.
   q.parked=sim
 }
 // The meeting is just a visual gag. The clipboard, chair and mark
 // belong to this interaction only, not the workday or the account.
 const hasClerk=q=>!q.scribe.streetDown&&!q.scribe.dead&&!q.scribe.captured&&!q.scribe.playAway;
 const canSign=q=>q.ride&&!q.signed&&!q.speed&&q.signUntil>sim&&hasClerk(q)&&blip(q.scribe,q)<1.22;
 function bringSheet(q,dt,p){
   const n=q.scribe;
   if(!hasClerk(q)){q.signUntil=0;q.signing=false;return}
   if(q.signing&&q.ride)q.signUntil=max(q.signUntil,sim+1.4);
   const offer=q.ride&&q.signUntil>sim;
   const c=cos(q.a),s=sin(q.a);
   const x=offer?q.x-.934*s+.16*c:q.clerkX;
   const z=offer?q.z-.934*c-.16*s:q.clerkZ;
   let dx=x-n.x,dz=z-n.z;
   // His place is between two desks. Step out of that gap first,
   // then follow the aisle. Reverse the order on the way back.
   const across=dx*c-dz*s,along=dx*s+dz*c;
   if(offer&&abs(across)>.017){dx=across*c;dz=-across*s}
   else if(!offer&&abs(along)>.017){dx=along*s;dz=along*c}
   const d=hypot(dx,dz);
   n.speed=0;
   if(d>.017){
     const step=min(.098,dt*2.28,d),u=n.x+dx*step/d,v=n.z+dz*step/d;
     // Walk only where a standing coworker can fit on this floor.
     if(openFloor(q,u,v)){
       n.x=u;n.z=v;n.a=atan2(dx,dz);
       n.speed=step/max(.001,dt);n.step+=step*3.71
     }
   }
   if(offer&&(!n.speed||blip(n,q)<1.22))react(n,p,0);
   else if(d<=.017)n.a=q.a-HPI
 }
 function chairAction(q,k,p){
   if(k==='e'&&q.ride)return standUp();
   if(canSign(q)){
     q.signing=true;q._until=-1;return
   }
   q.signUntil=0;takingSeat(q,p)
 }
 function chairRelease(q,k,p,t){
   if(k!=='f')return;
   q.waitRelease=false;
   if(!q.signing)return;
   q.signing=false;
   if(t<0||!canSign(q)||p.stool!==q.ride)return;
   if(t<.56){q.signUntil=0;takingSeat(q,p);return}
   q.signed=true;q.signUntil=sim+2.78;
   hiss(910,1443,.141,.056);
   bump(q,q.scribe,['签到，签退，一笔勾了。','Signed in and out with one tick.'])
 }
 function chairNear(q,p){
   if(!q.ride){
     const [side,front]=xy(q,p);
     if(abs(side)>.85||!openFloor(q,q.x,q.z))return;
     return {f:['坐上滑椅','Sit on casters'],hint:['这条过道刚好够滑','An empty stretch between desks'],hands:true}
   }
   if(canSign(q))return {e:['起身','Stand up'],f:['蹬一下 · 长按签到','Push · Hold to sign'],
     hint:q.signing?(held(q,'f')>=.56?['松手交表','Release to hand it back']:['笔借你了','Here’s the pen']):
       ['同事把签到表推了过来','A coworker offers the sign-in sheet'],hands:true};
   return {e:['起身','Stand up'],f:['蹬一下','Push off'],hint:q.speed>.22?
     ['左右脚分别刹车，长按可以连蹬','Brake left or right. Hold to keep kicking.']:
     ['脚尖蹬地，滑到空桌边','Push off and coast to the next desk'],hands:true}
 }
 function rolling(q,dt,p){
   const n=q.clerk; coworker(n,dt);
   bringSheet(q,dt,p);
   if(!q.ride)return;
   if(!q.signing&&!q.waitRelease&&held(q,'f')>.51&&sim-q.lastKick>.51)takingSeat(q,p);
   const brake=abs(q.brake);
   q.drag=damp(q.drag,q.brake,6,dt);
   const speed=q.speed;
   q.speed=max(0,speed-dt*(.41+speed*.111+brake*4.76));
   q.yaw=damp(q.yaw,q.a+(q.dir<0?PI:0)-q.drag*.72,6,dt);
   let travel=(speed+q.speed)*.5*dt;
   while(travel>.00001){
     const offset=min(travel,.108),next=q.pos+offset*q.dir;
     const x=q.startX+next*sin(q.a),z=q.startZ+next*cos(q.a);
     if(next<-.81||next>26.94||!openFloor(q,x,z)){
       q.dir=-q.dir;q.speed=0;hiss(1680,381,.16,.123);
       note(q,['脚轮一歪，转了个半圈','The casters spun you round']);
       const m=q.scribe;
       if(q.dir<0&&blip(m,p)<4.4&&!m.streetDown&&!m.dead&&!m.captured&&!m.playAway){
         q.waitRelease=held(q,'f')>=0;q.signed=false;q.signUntil=sim+4.8;react(m,p,0);
         bump(q,m,['都滑进来了，顺便签个到嘛！','Since you rolled in, sign the sheet!'])
       }
       break
     }
     q.pos=next;q.x=x;q.z=z;travel-=offset
   }
   if(speed>1.74&&q.pos>4.46&&q.pos<8&&sim>q.hello){
     q.hello=sim+8;react(n,p);bump(q,n,['慢点，前头在开会！','Easy! There’s a meeting ahead.'])
   }
   if(speed>0&&q.speed===0&&q.pos>2.5){
     const slot=abs((q.pos-1.63)/4.836-round((q.pos-1.63)/4.836));
     if(slot<.136)note(q,['正好，停在了空桌前','Right by the empty desk'])
   }
   if(speed>.4&&sim>=q.nextWheel){
     q.nextWheel=sim+.374/max(1,speed*.47);
     tone(119+speed*14,88+speed*14,.078,.013+.002*speed,'triangle')
   }
   syncRide(q,p)
 }
 function pen(q){
   const f=q.signed?1:q.signing?clamp(held(q,'f')/.56):0;
   const a=clamp(f/.38),b=clamp((f-.38)/.62);
   return {x:-.077+.048*a+.093*b,z:clipboard(q)+.059+.045*a-.079*b,f}
 }
 function chairDraw(q,d){
   staff(q,q.clerk,blip(q.clerk,player));
   const n=q.scribe;
   staff(q,n,blip(n,player));
   if(q.signUntil>sim&&!n.playAway&&!n.dead&&!n.streetDown&&!n.captured){
     const z=clipboard(q);
     box(n,0,1.071,z,.288,.028,.382,ink);
     box(n,0,1.089,z,.262,.009,.349,pale);
     box(n,0,1.097,z-.145,.124,.014,.048,honey);
     for(let i=0;i<4;i++)box(n,-.03,1.098,z-.071+i*.055,.163,.008,.008,ink);
     const tip=pen(q);
     if(tip.f>0){
       if(tip.f<.38)rod(n,[-.077,1.101,z+.059],[tip.x,1.101,tip.z],.012,red);
       else{
         rod(n,[-.077,1.101,z+.059],[-.029,1.101,z+.104],.012,red);
         rod(n,[-.029,1.101,z+.104],[tip.x,1.101,tip.z],.012,red)
       }
     }
     if(q.signing)rod(n,[tip.x,1.103,tip.z],[tip.x-.04,1.242,tip.z+.038],.018,red);
     else box(n,.092,1.105,z,.017,.017,.216,red,.09)
   }
   if(d>18)return;
   for(let i=0;i<5;i++){
     const a=i*TAU/5,x=.287*sin(a),z=.287*cos(a);
     rod(q,[0,.17,0],[x,.118,z],.044,ink);
     box(q,x,.086,z,.046,.079,.047,0x485963);
     for(const s of [-1,1])box(q,x+.031*s,.047,z,.092,.025,.092,0x202729,0,0,HPI,wheel)
   }
   const a=q.yaw-q.a,back=(y,z,w,h,d,c,p=0)=>box(q,z*sin(a),y,z*cos(a),w,h,d,c,a,p);
   back(.255,0,.093,.267,.093,0x96abb5);
   back(.416,0,.598,.106,.511,ink);
   back(.482,.016,.571,.057,.507,0x43818b);
   back(.717,-.247,.088,.481,.066,ink,.09);
   back(.889,-.279,.537,.511,.074,0x26363e,.115);
   for(let i=0;i<6;i++)back(.738+i*.065,-.28-i*.006,.468,.038,.095,0x41616b,.103);
   back(1.167,-.297,.429,.116,.108,0x1e3e4e);
   for(const s of [-1,1]){
     box(q,.302*s*cos(a),.56,-.302*s*sin(a),.034,.298,.054,ink,a);
     box(q,.302*s*cos(a),.714,-.302*s*sin(a),.062,.037,.288,0xdab272,a)
   }
 }
 const clipboard=q=>.32+.185*clamp(min(q.signUntil-sim,4.8-q.signUntil+sim)*2.92);
 // Only the floor-side doorway is animated; E continues to call the
 // real lift menu. Neither the shaft nor its service state is moved.
 function doorNear(q,p){
   const [u,v]=xy(q,p);
   if(v<.26||v>2.48||abs(u)>1.32||parkLiftNear()!==q.lift)return;
   return {f:['按住开门','Hold the door'],hint:q.friend?['我按到起，你先走','I’ve got the door. After you!']:
     held(q,'f')>=0?['先别松，他就快到了','Hold on, he’s nearly here']:['跑过来的人还差几步','Someone’s running for this lift']}
 }
 function holdDoor(q,k,p){
   if(q.friend){react(q.runner,p);q.leave=sim+4.24;return}
   if(q.open<.05)tone(819,822,.181,.047,'sine');
   q.called=true;q.released=false
 }
 function usher(q,dt,p){
   const n=q.runner;
   coworker(n,dt);
   if(!q.called)return;
   const pressed=held(q,'f')>=0;
   if(q.friend&&blip(q,p)>2.56)q.stepped=true;
   if(q.friend&&q.stepped&&blip(q,p)<2.22){
     q.stepped=false;q.leave=sim+3.5;react(n,p,.78);
     bump(q,n,['回来啦？还给你留到起。','Back already? Still holding it for you.'])
   }
   if(pressed)q.leave=sim+4.24;
   if(q.friend&&sim>q.leave){q.friend=false;n.wave=.47}
   const stay=q.friend||pressed;
   q.open=clamp(q.open+(stay?2.37:-1.42)*dt);
   const old=q.approach;
   q.approach=clamp(old+(stay?.56:-.31)*dt);
   if(!stay&&q.approach>0&&!q.released){
     q.released=true;bump(q,n,['哎，等一哈！','Wait for me!'])
   }
   const u=q.approach,v=1-(1-u)**1.36;
   // End beside the jamb so the runner can reach the actual button
   // without standing across the player's view of the open doors.
   const pos=local(q,mix(-5.82,1.153,v),0,mix(2.232,.736,v*v));
   const dx=pos.x-n.x,dz=pos.z-n.z;
   n.x=pos.x;n.z=pos.z;n.speed=hypot(dx,dz)/max(.001,dt);n.step+=n.speed*dt*4.82;
   if(n.speed>.01)n.a=atan2(dx,dz);
   if(q.approach===1&&!q.friend&&pressed){
     q.friend=true;q.turns++;n.strike=.391;
     n.a=q.a+PI;
     bump(q,n,['谢谢哈！换我按到起。','Thanks! My turn to hold the door.'])
   }
   if(!q.open&&q.approach===0){
     q.called=false;q.stepped=false;n.speed=0;n.a=q.a+HPI;
     tone(648,528,.175,.032,'sine')
   }
 }
 function entrance(q,d){
   staff(q,q.runner,d);if(d>12)return;
   if(q.open>.01){
     const w=q.open*1.394;
     // The existing 3F plaque and switches project 27 cm from the wall.
     // An inset front, two sliding edges and ceiling light sit beyond it.
     box(q,0,1.148,.288,w,2.216,.023,0x18282f);
     box(q,0,.995,.309,w*.963,1.778,.019,0x2f4d59);
     box(q,0,2.097,.319,w*.85,.059,.026,0xf6eac5);
     box(q,0,.107,.316,w,.146,.244,0x647483);
     for(const s of [-1,1]){
       box(q,w*.5*s,1.148,.331,.041,2.221,.048,0xbee1d9);
       box(q,w*.411*s,1.105,.323,.023,1.966,.026,0x0a1922)
     }
     box(q,0,1.026,.327,w*.871,.047,.033,0x97aca9);
     for(let i=0;i<3;i++)box(q,-w*.272,1.746-i*.098,.328,w*(i===1?.111:.186),.046,.017,pale)
   }
   box(q,.866,1.287,.184,.218,.441,.113,ink);
   box(q,.866,1.318,.258,.175,.124,.054,q.open?0x70ffb4:foam);
   for(const s of [-1,1])for(const t of [-1,1])
     rod(q,[.866+s*.062,1.318,.292],[.866+s*.021,1.318+t*.038,.292],.012,ink)
 }
 // The optional pose only replaces an unoccupied arm while handling a prop.
 const fore=M(),upper=M(),arm=M();
 function reach(s,root,art,style,lod){
   const q=current?.q;
   if(q?.signing&&s===1){
     const h=pen(q);
     return point(q.scribe,h.x-.02,1.157,h.z+.018,s,root,art,style,lod)
   }
   if(!q||q.ride)return false;
   const both=q.id==='bubble'||q.id==='plane';
   if(!both&&s<0)return false;
   const lift=q.id==='plane'?q.stage==='ready'?1.34:q.stage==='send'?1.11+.79*clamp(1-q.clock*3):.74:
     q.id==='holdLift'?.17+(held(q,'f')>=0?1.21:0):q.id==='bubble'?.53+q.flash:.77;
   upper.multiplyMatrices(root,trs(arm,s*.354,.358,0,1,1,1,0,-lift,-s*.226));
   fore.multiplyMatrices(upper,trs(arm,0,-.263,0,1,1,1,0,-.423));
   art.upper(style,upper,lod);art.lower(style,fore,lod);
   art.palm(style,BModel.frame(fore,0,-250,0),s,lod);
   return true
 }
 onReady(()=>{
   const b=parkEstate.courtProps.block;
   if(!b)return;
   const anchor=(u,v,h)=>{
     const [x,z]=worldPair(b,u,v);
     return b.all.find(o=>abs(o.x-x)<.028&&abs(o.z-z)<.028&&abs(o.y-h)<.028)
   };
   const room=(id,u,v,a,level,r,title,props)=>{
     const [x,z]=worldPair(b,u,v);
     return register({id,x,z,y:level?b.step*level:.038,a:b.rot+a,r,level,block:b,indoor:true,range:23,
       height:1.3,altitude:2.93,enabled:alive,hands:true,title,pose:()=>reach,...props})
   };
   const Y=b.step*2,desk=anchor(-8.875,18.429,Y+.627);
   if(desk){
     const q=room('plane',-9.47,17.52,HPI,2,2.68,['纸飞机也要过审','A paper plane in review'],{
       source:desk,reviews:0,near:planeNear,act:planeAction,update:fly,draw:paper
     });
     idlePlane(q);q.editor=npc(q,-.313,7.93,PI,78617,0x3e8680);
     q.editor.playArms=(s,m,a,style,lod)=>q.stage==='catch'&&
       point(q,s<0?.017:-.118,1.313,7.49,s,m,a,style,lod);
     const tray=anchor(-12.916,8.073,Y+.554);
     if(tray)room('draft',-12.916,8.073,-HPI,2,2.36,['打印机上的废稿','The printer tray'],{
       source:tray,hands:false,
       near:(t,p)=>xy(t,p)[1]>.23&&(t.taken?{hint:['去南侧第一排工位折飞机','Fold it at the first south desk']}:
         {f:['取废稿','Take draft'],hint:['《下班按钮 · 第一版》','Clock-out button · Draft one']}),
       act(t){t.taken=true;hiss(671,2544,.181,.072);
         note(t,['转过楼梯，去南侧第一排工位折飞机','Past the stairs, fold it at the first south desk'],4)
       },
       draw(t,d){
         if(t.taken||d>7)return;
         box(t,-.067,.903,.54,.427,.011,.312,pale);
         box(t,-.067,.913,.654,.234,.007,.021,red)
       }
     })
   }
   const parcel=anchor(-17.333,-3.197,.219);
   if(parcel){
     const q=room('bubble',-17.333,-3.197,0,0,2.33,['最后一颗泡','The last bubble'],{
       source:parcel,near:bubbleNear,act:pressBubble,update:rollingPin,draw:wrapMesh
     });unwrap(q);q.neighbor=npc(q,-.84,.53,.69,75719,0x7563a1);
     q.neighbor.playArms=(s,m,a,style,lod)=>{
       if(q.handover&&s<0)return point(q,-.58,.694,.378,s,m,a,style,lod);
       if(s>0||q.left===1||q.given)return false;
       a.arm(style,m,s,V(-.354,.358,0),V(-.38,.027,.163),V(-.23,.147,.406),lod);
       return true
     }
   }
   const seat=room('chair',-10.51,21.915,HPI,2,2.37,['滑椅入库','Coast to a desk'],{
     speed:0,dir:1,pos:0,yaw:HPI+b.rot,nextWheel:0,hello:0,
     near:chairNear,act:chairAction,release:chairRelease,follow:chairReset,update:rolling,draw:chairDraw,
     enabled:q=>alive(q)&&(!!q.ride||openFloor(q,q.x,q.z))
   });
   seat.startX=seat.x;seat.startZ=seat.z;
   seat.clerk=npc(seat,1.43,4.09,-.86,75821,0x4677a5);
   seat.scribe=npc(seat,.985,23.41,-HPI,71891,0x587867);
   seat.clerkX=seat.scribe.x;seat.clerkZ=seat.scribe.z;
   seat.signUntil=0;seat.signing=seat.signed=seat.waitRelease=false;
   seat.scribe.playArms=(s,m,a,style,lod)=>seat.signUntil>sim&&
     point(seat.scribe,.126*s,1.054,clipboard(seat)-.08,s,m,a,style,lod);
   const table=anchor(-10.12,24.67,Y+.712);
   if(table){
     const q=room('week',-10.12,24.67,HPI,2,3.17,['推倒这一周','Topple the week'],{
       source:table,count:0,near:weekNear,act:weekAction,update:topple,draw:weekDraw
     });q.host=npc(q,1.149,-1.163,-HPI,71872,0x9c5258);q.host.courtSit=true
   }
   const lift=parkLifts.find(t=>t.b===b&&t.shaft===2&&t.level===3);
   if(lift){
     const q=room('holdLift',-19.7,22.145,PI,2,2.5,['帮忙按到起','Hold the lift'],{
       lift,source:lift.o,open:0,turns:0,approach:0,
       enabled:q=>alive(q)&&(!lift.deck||intact(lift.deck)),
       near:doorNear,act:holdDoor,update:usher,draw:entrance
     });
     q.runner=npc(q,-5.82,2.232,HPI,79919,0xc99036);
     q.runner.playArms=(s,m,a,style,lod)=>q.friend&&s>0&&
       point(q,.866,1.318,.317,s,m,a,style,lod)
   }
 })
}
