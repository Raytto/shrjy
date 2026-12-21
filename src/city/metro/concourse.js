// One continuous island, ticket hall, and two flights to the pavement.
// The platform stays at y=0 so rolling stock, doors, clocks and passengers
// retain their original world coordinates. Increasing z means walking in.
const concourseTop=-68.65,hallFloor=4.95,streetFloor=8.85;
const walkingKeys=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ShiftLeft','ShiftRight'];
const fareX=[-4.08,-2.57,0,2.57,4.08],fareZ=-42.8,scannerZ=-52.4;
function levelAt(x,z){
 if(z< -62.45)return hallFloor+1.95+1.95*clamp((-z-62.45)/4.55);
 if(z< -61.15)return hallFloor+1.95;
 if(z< -56.6)return hallFloor+1.95*clamp((-z-56.6)/4.55);
 if(z< -33)return hallFloor;
 const u=clamp(-z-21,0,12);
 return abs(x)<1.88?.45*(u-clamp(u-16/3)):0
}
function zoneAt(m){
 if(m.ride)return 'train';
 if(m.z< -67)return 'entry';
 if(m.z< -56.6)return 'stairs';
 if(m.z< -51)return 'security';
 if(m.z< -46)return 'tickets';
 if(m.z< -41)return 'gates';
 if(m.z< -32.94)return 'hall';
 if(m.z< -21&&abs(m.x)<1.88)return 'down';
 return 'platform'
}
function hallWall(x,z){
 const u=abs(x);
 if(z< -56.24)return u>2.34;
 if(z< -33.31){
   if(u>6.69)return true;
   // Ticket machines, enquiries desk, X-ray belts and a screening arch.
   if(z< -47.08&&z> -50.47&&u>5.6)return true;
   if(z< -35.47&&z> -39.18&&x< -4.71)return true;
   if(abs(z-scannerZ)<1.76&&u>1.59&&u<3.97)return true;
   if(abs(z-scannerZ)<.64&&u>5.08)return true;
   if(abs(z-fareZ)<1.24){
     // The wider central gate is shared by both entrance lanes. The
     // others allow walking around another passenger in either direction.
     if(u>4.39||u>1.47&&u<2.24||u>2.90&&u<3.75)return true;
     if(abs(z-fareZ)<.27&&s.gates[fareLane(x)]<.79)return true
   }
   if(abs(u-4.87)<.57&&(abs(z+45.9)<.57||abs(z+34.81)<.57))return true;
   if(abs(u-6.17)<.93&&abs(z+37.34)<1.94)return true;
   return false
 }
 if(z< -32.54)return u>1.53;
 if(z< -20.7&&abs(u-1.85)<.32)return true;
 return z>=-20.7&&(u>4.53||abs(u-2.36)<.61&&abs(z)<20.58&&abs((z+32)%8-4)<.62)
}
function fareLane(x){return x< -3.3?0:x< -1.84?1:x<1.84?2:x<3.3?3:4}
function vending(m){
 return !m.ride&&!m.checked&&abs(m.z+48.78)<1.57&&abs(m.x)>3.69&&sin(m.a)*Math.sign(m.x)>.76
}
// Single-ride paper tickets are optional. The ordinary pedestrian lane
// remains contactless, and the server's transit token is never replaced.
function issue(m){
 if(!vending(m))return false;
 const z=-48.78+clamp(round((m.z+48.78)/.981),-1,1)*.981;
 m.ticket={x:Math.sign(m.x),z,at:m.elapsed};m.guide=false;
 tone(785,790,.094,.052);tone(1180,1175,.151,.036,'sine',.099);hiss(1582,629,.238,.112,.12);
 tell('已取单程票 · 直行过闸');return true
}
function scan(t,m){
 const close=abs(m.z-fareZ)<2.65,lane=fareLane(m.x);
 for(let i=0;i<fareX.length;i++){
   const seeing=close&&i===lane&&abs(m.x-fareX[i])<(i===2?1.53:.77)||
      i===2&&!m.ride&&m.z< -27&&[0,1].some(j=>abs(walkerZ(m,j)-fareZ)<2.1);
   m.gates[i]=damp(m.gates[i],seeing?1:0,seeing?14:5.6,t)
 }
}
function walkerZ(m,j){
 const d=(m.t*1.22+j*28)%56;
 return j?-15-d:-71+d
}
function hallWalkers(m,list){
 if(m.ride||m.z> -19)return;
 const add=(id,x,z,a,walk=0)=>{
   if(hypot(m.x-x,m.z-z)<.92)return;
   list.push({id,x,y:levelAt(x,z),z,a,walk})
 };
 for(let i=0;i<2;i++){
   const z=walkerZ(m,i),lane=i?.78:-.78,dx=lane-m.x;
   const avoid=max(0,1.19-abs(dx))*soft((4.23-abs(z-m.z))/2.92);
   const x=clamp(lane+(dx>0?avoid:-avoid),-1.41,1.41);
   add(147+i,x,z,i?0:PI,m.t*7.2+i*3)
 }
 add(150,5.38,-48.78,HPI);add(151,-5.41,-47.79,-HPI);
 add(154,4.35,-50.94,-2.7);add(155,-5.94,-37.15,HPI)
}
function crossHall(m,previous){
 if(m.z< -33.3||m.z< -20.82&&abs(m.x)<1.53){
   if(abs(m.z-previous)>.00001&&m.guide!==(m.z<previous)){
     m.guide=m.z<previous;m.message=''
   }
 }
 if((previous<scannerZ)!==(m.z<scannerZ)&&m.elapsed-m.securityAt>1){
   m.securityAt=m.elapsed;
   if(m.z>previous){tone(592,790,.081,.034);tell('安检通过 · 请向前走')}
 }
 if((previous<fareZ)!==(m.z<fareZ)){
   if(m.elapsed-m.fareAt>1){
     m.fareAt=m.elapsed;
     tone(921,1220,.087,.043);tone(1318,1318,.132,.026,'sine',.09)
   }
   m.checked=m.z>previous;
   tell(m.checked?m.ticket?'单程票验票通过 · 前方下楼到站台':'验票通过 · 前方下楼到站台':'已出闸 · 沿黄色标志上楼');
   if(!m.checked)m.ticket=null
 }
 if(m.z> -50.8&&m.message==='安检通过 · 请向前走')m.message='';
 if(m.z< -30&&m.z>=-32.94&&abs(m.x)<1.88)m.message='';
 if(m.z<=m.outside&&m.z<previous)exit()
}
function entryPose(e){
 const mouth=MetroMap.stops[e.i].exits[e.j];
 const dx=player.x-mouth.x,dz=player.z-mouth.z,u=sin(mouth.a),c=cos(mouth.a);
 const lateral=dx*c+dz*u,{side,threshold}=MetroMap.portal(e.i);
 const x=e.walk?clamp(-lateral-side,-2.34,2.34):-side;
 const a=e.walk?PI+ang(mouth.a,player.a):PI;
 const offset=e.walk?clamp(dx*u-dz*c-threshold,-.012,1.53):0;
 return {x,y:streetFloor+1.65,z:concourseTop+offset,a,p:e.walk?player.p||0:-.106,
   outside:concourseTop-threshold-1.11,pending:!!e.provisional,
   gates:fareX.map(()=>0),securityAt:-2,fareAt:-2,guide:false,slope:0}
}
// A normal crossing carries the exact lane, view and held input across
// the pavement. Forced exits and emergency reroutes use the confirmed
// safe position instead. No mouse lock request, focus change or fade.
function surfaceStep(i,j){
 if(!s||s.ride||s.i!==i||s.j!==j||s.z>s.outside+.003)return;
 const e=MetroMap.stops[i]?.exits[j];if(!e)return;
 const b=s.world,a=b.a+s.a-PI,p=s.p;
 const x=b.x-s.x*b.c+s.z*b.u,z=b.z-s.x*b.u-s.z*b.c;
 const y=terrainDeck(x,z,1.6)+.061;
 const keep=!obAt(x,y+.04,z,.32,1.72);
 const vx=player.vx,vz=player.vz,gait=player.gait;
 return ()=>{
   if(keep)Object.assign(player,{x,y,z,vx,vz,gait});
   Object.assign(player,{a,p,ground:true,vy:0});
   if(typeof CityLife!=='undefined')CityLife.signal?.('metro')
 }
}
function aimAt(x,z){
 const dx=x-s.x,dz=z-s.z;
 if(dx*dx+dz*dz>.01)s.a=atan2(dx,-dz);
 s.p=-.078;s.aim=false;s.message='';s.note='';placeWalker(s,0)
}
function route(out){
 const {x,z}=s;
 s.guide=out;s.wish=0;
 if(out){
   // From either platform shoulder, clear the balustrade before turning.
   if(z< -20.47&&z> -33&&abs(x)>1.54){
     if(abs(x)<3.06)return aimAt(Math.sign(x)*3.67,z);
     return aimAt(x,-18.13)
   }
   if(z>=-20.47&&abs(x)>1.35){
     if(abs(x)>2.97&&abs(z)<=20.68&&abs(z-doorAt(z))>3.31)return aimAt(x,doorAt(z));
     return aimAt(0,z)
   }
   if(z< -33.3&&abs(x)>1.48)return aimAt(0,z);
   aimAt(abs(x)<1.48?x:0,-72)
 }else if(abs(x)>1.48&&z< -33.3)aimAt(0,z);
 else aimAt(abs(x)<1.48?x:0,-16)
}
function boardReady(m,d){
 return m.x*d>=2.82&&abs(m.z-doorAt(m.z))<.9&&!!m.names[m.i+d]
}
function floorUI(m,z,platform){
 const en=window.parkLanguage?.en,action=padActive?'A　':touchUI?'':'E　';
 const exitKey=padActive?'B　':touchUI?'':'Q　';
 const floor=platform||z==='train'?'B2':z==='entry'?'1F':z==='stairs'?m.guide?'B1 ↑ 1F':'1F ↓ B1':z==='down'?m.guide?'B2 ↑ B1':'B1 ↓ B2':'B1';
 panel.dataset.zone=z;panel.dataset.aisle=abs(m.x)<=1.35?'center':'shoulder';panel.classList.toggle('metroHall',!platform&&!m.ride);
 $('metroLevel').textContent=(en?'LINE 1':'地铁 1 号线')+'　'+floor;
 const atMouth=z==='entry';
 $('metroExit').textContent=exitKey+(en?atMouth?'Exit':'Face exit':atMouth?'出站 ↑':'看向出口');
 $('metroGate').disabled=!!m.auto||m.pending||m.z< -56.6;
 if(platform||m.ride)return;
 const inward={
    entry:['沿楼梯下到站厅','Walk down to the concourse'],
    stairs:['下一层 · 安检与售票','Next level · Security & tickets'],
    security:['直行通过安检门','Walk through the security arch'],
    tickets:['两侧自助售票 · 直行验票','Ticket machines · Gates ahead'],
    gates:['靠近绿灯闸机即可通行','Approach a green fare gate'],
    hall:['前方下楼到站台','Take the stairs to the platform'],
    down:['下楼后沿站台寻找车门','Find a boarding arrow below']
 };
 const outward=m.z> -33.3?['沿黄色出口标志上楼','Follow yellow exit signs upstairs']:
    m.z>fareZ?['穿过闸机，再上楼','Walk through the gate, then upstairs']:['沿楼梯返回地面','Walk upstairs to the street'];
 const vendingHere=vending(m);
 const hint=vendingHere?(m.ticket?['已取票 · 请过闸','Ticket ready · Walk to the gates']:['可取单程票或直接过闸','Take a ticket or walk through']):m.guide?outward:inward[z];
 $('metroHint').textContent=m.message?UI.text(m.message):hint[en?1:0];
 $('metroGo').textContent=action+(vendingHere&&!m.ticket?en?'Free ticket':'免费取票':en?'Face platform':'看向站台');
 $('metroGo').disabled=false
}
function locateFloor(){
 if(!s)return null;
 return {x:s.x,y:s.y,z:s.z,a:s.a,p:s.p,zone:zoneAt(s),i:s.i,j:s.j,ride:s.ride?.dir||0,
    focus:s.focus,local:s.local,wait:s.wish,guide:s.guide,doors:s.gates.slice(),ticket:!!s.ticket,checked:!!s.checked,
    trains:s.trains.map(t=>({dir:t.dir,q:t.q,open:t.open,z:t.z}))}
}
