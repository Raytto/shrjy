// Public geometry shared with single player. Main pool and island from
// r14163974 + w1343668195 © OpenStreetMap contributors (ODbL). Keep the
// survey vertex order in sync with places-peoples-park-water.js.
export function parkWater(){
 const outer=[-1658.5,-12785,-1662,-12784,-1664,-12779.5,-1654.5,-12757,-1654,-12747.5,-1658.5,-12728.5,-1657.5,-12721.5,-1646,-12705.5,-1639,-12701,-1618.5,-12692,-1612,-12692.5,-1606.5,-12695.5,-1557.5,-12704.5,-1533.5,-12715,-1532,-12731.5,-1535,-12745,-1551.5,-12769,-1572,-12769,-1596,-12763.5];
 const island=[-1569,-12764,-1552,-12758.5,-1545.5,-12740,-1545.5,-12728,-1558.5,-12713.5,-1563.5,-12710.5,-1573.5,-12709,-1590,-12715.5,-1594,-12719.5,-1597,-12728.5,-1597.5,-12742,-1595.5,-12749,-1587.5,-12757.5];
 // seats, mooring centre, heading in sixteenths, embarkation, deck height
 const docks=[[4,-1654.9,-12767,4,-1660,-12765,.14],[4,-1655,-12773,4,-1660,-12770,.14],
   [1,-1658,-12780,5,-1662,-12780,.14],[4,-1650,-12719,2,-1654,-12715],
   [1,-1644,-12714,2,-1649,-12709],[1,-1539,-12724,12,-1532.1,-12724],
   [1,-1541,-12742,4,-1533.84,-12742],[1,-1590,-12759,12,-1583.1,-12759],
   [1,-1650,-12754,4,-1654.5,-12754]].map(([seats,x,z,m,s,t,y=0],i)=>
     ({id:i+1,seats,x,z,a:m*Math.PI/8,kind:seats===1?'raft':'row',shore:{x:s,z:t,y},u:Math.cos(m*Math.PI/8+Math.PI/2),v:Math.cos(m*Math.PI/8)}));
 function inside(r,x,z){
   let hit=false;
   for(let i=0,j=r.length-2;i<r.length;j=i,i+=2){
     if((r[i+1]>z)!==(r[j+1]>z)&&x<r[i]+(r[j]-r[i])*(z-r[i+1])/(r[j+1]-r[i+1]))hit=!hit
   }
   return hit
 }
 function wet(x,z){
   if(!inside(outer,x,z)||inside(island,x,z))return false;
   // Neither of the low footbridges has headroom for a seated visitor.
   if(z< -12760&&Math.abs(x+1576.4-(z+12770)*.349)<2.2)return false;
   if(z> -12714&&Math.abs(x+1567.3-(z+12712.3)*.376)<2.2)return false;
   return !(x< -1658.1&&x> -1662&&z>=-12778&&z< -12763.4)
 }
 function clear(x,z,a,n){
   const si=Math.sin(a),co=Math.cos(a),r=n===1?.58:1.09;
   for(let i=-2;i<=2;i++){
     const t=i*(n===1?.75:1.205),X=x+t*si,Z=z-t*co;
     if(!wet(X,Z)||!wet(X+r*co,Z+r*si)||!wet(X-r*co,Z-r*si))return false
   }
   return true
 }
 return {docks,outer,island,wet,clear}
}

// The room owns each seat and checks the pilot's ordinary validated position;
// no new teleport, inventory or ownership channel. Stroke requests are signs.
export function parkboats(ctx,free){
 const {docks,clear}=parkWater(),byPlayer=new Map();
 const ships=docks.map(q=>({...q,home:q,crew:[],idle:0,stamp:0}));
 const near=p=>Math.abs(p.x+1600)<276&&Math.abs(p.z+12740)<267;
 const ready=p=>free(p)&&!p.ride&&near(p)&&p.y> -2.65&&p.y<1.13;
 const distance=(p,b)=>Math.hypot(p.x-b.x,p.z-b.z);
 let dirty=false,last=-Infinity;
 function send(t,only){
   const rows=[];
   for(const b of ships)if(b.crew.length||b.idle)rows.push([b.id,b.x,b.z,b.a,b.crew.map(p=>p.id),
     b.crew.map(p=>{const q=byPlayer.get(p);return t-q.at<=775?q.pull:0})]);
   const m={t:'field.parkBoat',rows};
   if(only)return ctx.send(only,m);
   for(const p of ctx.players.values())if(p.started&&!p.disconnected&&near(p))ctx.send(p,m);
   dirty=false;last=t
 }
 function assign(b){
   b.crew.forEach((p,i)=>{p.stance=8400+4*b.id+i});
   dirty=true
 }
 function leave(p){
   const b=byPlayer.get(p)?.b;if(!b)return;
   byPlayer.delete(p);b.crew.splice(b.crew.indexOf(p),1);p.stance=0;
   if(!b.crew.length)b.idle=ctx.clock()+60000;
   assign(b)
 }
 function action(p,m,t){
   const q=byPlayer.get(p);
   if(m.op==='out'){if(q?.b.id===m.id)leave(p);return}
   if(!ready(p))return;
   if(m.op==='pull'){
     if(!q||q.b.id!==m.id||![-1,0,1].includes(m.pull)||t-q.at<58)return;
     dirty||=q.pull!==m.pull;q.pull=m.pull;q.at=t;return
   }
   if(m.op!=='in'||!Number.isInteger(m.id))return;
   const b=ships[m.id-1];if(!b||q||distance(p,b)>7.65||b.crew.length>=b.seats){
     if(b&&!q)ctx.notice(p,b.crew.length>=b.seats?'船已坐满':'请在岸边或浮到水面后登船');
     return send(t,p)
   }
   byPlayer.set(p,{b,pull:0,at:-Infinity,since:t});b.crew.push(p);b.idle=0;
   if(b.crew.length===1)b.stamp=t;
   assign(b);send(t)
 }
 function stance(p,value){
   const b=byPlayer.get(p)?.b;
   if(!b&&!(Number.isInteger(value)&&value>=8404&&value<=8439))return false;
   p.stance=b?8400+4*b.id+b.crew.indexOf(p):0;return true
 }
 function tick(t){
   for(const [p,q] of byPlayer){
     const b=q.b;
     if(!ready(p)||distance(p,b)>9||t-q.since>2500&&(p.y>-.32||p.y< -1.84)){
       leave(p);continue
     }
     if(b.crew[0]!==p||p.y>-.32||p.y< -1.84||!Number.isFinite(p.a))continue;
     const d=distance(p,b);
     if(d>Math.min(7,.72+(t-b.stamp)*.005)||!clear(p.x,p.z,p.a,b.seats)){
       if(t-b.stamp>2250&&d>.86)leave(p);
       continue
     }
     if(d>.001||Math.abs(b.a-p.a)>.001)dirty=true;
     b.x=p.x;b.z=p.z;b.a=p.a;b.stamp=t
   }
   for(const b of ships)if(b.idle&&t>b.idle&&!ships.some(o=>b!==o&&distance(o,b.home)<4.45)){
     Object.assign(b,b.home);b.idle=0;dirty=true
   }
   if(dirty||t-last>1050)send(t)
 }
 return {stance,action,tick,leave}
}
