// World coordinates, in metres. Open courtyards and ground-floor porticos are outdoors.
function parkRoom(b,x,y,z){
 if(!b||!/^软件园 D[2-7]$/.test(b.name)||b.active<1||y<-.39||y>b.active*b.step+1.54)return null;
 const u=(x-b.x)*b.co-(z-b.z)*b.si,v=abs((z-b.z)*b.co+(x-b.x)*b.si);
 const l=max(0,floor((y+.072)/b.step));
 if(/[234]$/.test(b.name)){
   if(abs(u)>(l?32.401:30.031)||v>(l?36.401:34.166)||u>(l?-11.598:-13.406)&&v<(l?15.012:17.215))return null
 }else{
   if(v>(l?11.577:9.521)||u>(l?27.601:24.224)||u<(l>=3&&l<=7?-22.031:l?-27.602:-24.226))return null
 }
 if(l>=b.active&&b.active<b.levels)return null;
 return {b,l,tag:b.name+' · '+(l>=b.levels?'RF':(l+1)+'F')}
}

// Reuse three of the fixed street pedestrians. Walking, reactions, damage,
// car boarding, following the player and culling stay with the town simulation.
const parkCourtyard=(()=>{
 const props=parkEstate.courtProps,people=[];
 const live=o=>o&&!o.dead&&!o.falling;
 const routes=[
   // The two directions of the arcade leave its centreline and stairs open.
   [[1504.5,668.45],[1477.35,668.14,'north'],[1461,668.8],[1451.15,669.36],[1460.8,669.04],
    [1497.1,669.11],[1514.8,668.41],[1516.41,665.29],[1516.17,660.35,'corner'],[1514.8,668.29]],
   // Delivery through the north aisle, passing the central medallion on its north side.
   [[1516.42,689.84],[1516.32,692.11,'turn'],[1516.55,676.46],[1514.73,668.39],[1490.23,668.12],
    [1460.43,667.58],[1451.13,668.10],[1443.88,667.31,'locker'],[1451.15,668.14],[1461,667.63],
    [1509.36,668.23],[1516.83,674.18],[1516.66,681.12,'corner'],[1516.61,676.17],[1516.62,658.8,'corner'],[1516.32,675.63]],
   [[1485.41,671.71],[1477.44,671.9,'south'],[1462.67,671.34],[1457.36,671.11,'corner'],
    [1466.48,671.66],[1491.43,671.04],[1510.08,671.05],[1516.66,673.29,'corner'],[1509.78,672.36]]
 ];
 function reset(){
   people.length=0;
   if(guard?.free||!props.block)return;
   const group=crowd.filter(n=>n.id>=10&&n.id<=15&&n.path?.length===4&&!n.seated&&!n.extra&&!n.roadWalk&&!n.follow&&n.x< -77&&n.z>188);
   for(let i=0;i<min(3,group.length);i++){
      const n=group[i],path=routes[i].map(([u,v,action])=>[...gp(27,u,v),action]);
      const [x,z]=path[0],[X,Z]=path[1],a=atan2(X-x,Z-z);
      if(obAt(x,.04,z,.34,1.62))continue;
      const delivery=i===1;
      Object.assign(n,{x,z,a,y:0,heading:a,path,goal:1,wait:0,look:0,courtPass:true,courtSit:false,
        role:delivery?6:i===2?2:0,courier:delivery,variant:delivery?0:i===2?2:4,
        work:!delivery,palette:[0x647393,0xf5a929,0x358b80][i],card:delivery?0:0x42bedd,
        carry:delivery?0:i?4:1});
      people.push({n,i,path,next:1,act:'',until:0,carry:n.carry,last:props.block.last})
   }
 }
 function leave(s,unsafe=false){
   const n=s.n;
   if(s.act){
     if(n.courtSit&&!n.seated){
       // Step off the furniture before restoring ordinary collision checks.
       const z=n.z+(s.act==='north'?.64:-.64);
       if(!obAt(n.x,.03,z,.29,1.56))n.z=z;
       if(n.y<.6&&abs(n.vy)<.22)n.y=.017
     }
     n.courtSit=false;n.carry=s.carry;n.wait=0;s.act='';
     if(unsafe)n.look=0
   }
 }
 function stop(s,act,h){
   const {n}=s,lunch=h>=11.3&&h<14.2,day=h>=6.3&&h<21.5;
   let len=0;
   if(act==='north'||act==='south'){
      if(!live(props[act])||act==='north'&&!lunch&&h<16)return;
      len=lunch?(act==='north'?13.82:19.36):day?(act==='north'?6.2:9.46):4.1;
      n.carry=act==='north'||!lunch?2:4
   }else if(act==='locker'){
      if(!live(props.locker))return;
      len=lunch?5.16:3.73;n.carry=2
   }else if(act==='corner'){
      len=day?1.46:7.08;
      if(!n.courier)n.carry=2
   }
   if(len){
      s.act=act;s.until=sim+len;s.start=sim;s.x=n.x;s.z=n.z;
      n.wait=.24;n.look=0;n.wave=0
   }
 }
 function rest(s,t){
    const {n,act}=s,bench=act==='north'||act==='south';
    const seat=bench?props[act]:null;
    if(sim>=s.until){leave(s);return}
    n.wait=.24;
    if(!bench&&act!=='locker')return;
    const a=bench?(act==='north'?0:PI):atan2(props.locker.x-n.x,props.locker.z-n.z);
    if(!bench)n.heading=a;
    n.a+=ang(n.a,a)*min(1,t*12);
    if(bench){
       const k=clamp((sim-s.start)*2.93),u=k*k*(3-2*k);
       n.x=mix(s.x,seat.x+(act==='north'?-.137:.211),u);
       n.z=mix(s.z,seat.z+.143*cos(a),u);
       n.y=mix(0,.077,u);n.speed=0;n.vy=0;n.courtSit=u>.52
    }else if(sim-s.start<.31)n.wave=.45
 }
 function tick(t){
   parkEstate.stairHint();
   const b=props.block;
   if(!b||!people.length)return;
   for(let i=people.length-1;i>=0;i--){
     const s=people[i],{n,path}=s;
     const outside=n.seated||n.follow||n===buddy||n.mate||n.guest||n.streetTask||n.roadWalk||n.overtime>sim||n.path!==path;
     const hit=b.last&&b.last!==s.last&&blip(b.last,n)<39,fall=!!b.fall||b.active<b.levels;
     const missing=s.act&&s.act!=='corner'&&!live(props[s.act]);
     s.last=b.last;
     if(outside||hit||missing||fall||n.panic||n.angry||n.down||n.strike||n.swim||n.rescuedDown||abs(n.vx)+abs(n.vz)>.68){
       leave(s,true);
       // Never steer a companion, passenger, displaced actor or responder back
       // through damaged walls. A released citizen stays in the ordinary pool.
       if(!outside&&!n.panic&&(hit||missing||fall)&&!n.down&&!n.angry){
         const src=hit?b.last:b;
         n.heading=atan2(n.x-src.x,n.z-src.z);n.panic=2.71;n.wait=n.look=0
       }
       n.courtPass=false;if(n.path===path)n.path=null;
       people.splice(i,1);continue
     }
     if(s.act){rest(s,t);continue}
     if(n.sleep||n.stuck>0)continue;
     const [x,z,act]=path[s.next];
     if(n.goal===s.next&&(n.x-x)**2+(n.z-z)**2>.68**2)continue;
     const h=inGameTime();
     s.next=(s.next+1)%path.length;
     // Outside the daytime delivery hours, return along the pavement instead.
     if(act==='turn'&&(h<7.1||h>=21.6||!live(props.locker)))s.next=13;
     else if(s.i===1&&s.next===13)s.next=0;
     n.goal=s.next;
     if(act)stop(s,act,h)
   }
 }
 return {reset,tick}
})();
