// A passer-by at the bank, never a replicated player or capturable NPC.
// Prefer a real, visible spectator. Keep the same person between throws.
const StoneWatch=(()=>{
 let fan=null,extra=false,sequence=0;
 const lines=[
   ['牛逼！这石头会跑！','Whoa! That stone can run!'],
   ['真棒！再来一个！','Amazing! Again!'],
   ['好安逸，水上跳格子！','Hopscotch on water!'],
   ['数慢了！再漂一回！','I lost count! Go again!'],
   ['你这石头赶地铁嗦？','Is it late for the train?'],
   ['鱼都起身给你鼓掌了！','Even the fish are clapping!'],
   ['石头借我，我过个河！','Can I borrow it to cross?']
 ];
 function quiet(){
   if(!fan)return;
   if(voice?.n===fan&&voice.k==='skip'){voice=null;voices.hidden=true}
   applause.delete(fan)
 }
 function clear(){
   if(!fan)return;
   quiet();
   if(extra){heard.delete(fan);fan.dead=true}
   fan=null;extra=false
 }
 function ready(t,water){
   clear();
   if(!alive())return;
   const p=player,fisher=RiverUncle.person();
   const resident=neighbors(p,6.6).find(({n,d})=>d>4.5&&!n.lie&&!n.courtSit&&!n.panic&&!n.speed&&
     !n.gathering?.vendor&&abs(n.y-p.y)<.94&&visibleFrom(p,n)&&
     abs(ang(n.a,atan2(p.x-n.x,p.z-n.z)))<1.05);
   if(resident){fan=resident.n;return}
   for(const radius of [3.17,4.04,2.59,5.12,2.06,6.24])for(const sign of [1,-1])
   for(const offset of [0,.31,-.21,.62,.95,1.27,1.57,-.52]){
     const lateral=sign*radius*cos(offset),behind=radius*sin(offset);
     const x=p.x-t.Z*lateral-t.X*behind,z=p.z+t.X*lateral-t.Z*behind;
     const y=floorAt(x,p.y+.18,z,.3),wet=water(x,z);
     if(!Number.isFinite(y)||abs(p.y-y)>1.12||wet!==null&&wet>y-.16||
        obAt(x,y+.055,z,.339,1.96,.05)||!visibleFrom(p,{x,y,z})||
        fisher&&spotDistance(fisher,{x,z})<2.1**2||
        crowd.some(n=>!n.dead&&abs(y-n.y)<1&&spotDistance(n,{x,z})<1.7)||
        groups.some(o=>!o.gone&&spotDistance(o,{x,z})<(o.r+.48)**2)||
        cars.some(c=>!c.dead&&abs(c.y-y)<2&&spotDistance(c,{x,z})<3.08**2))continue;
     const id=104725+floor(unit(round(x*29+z*79))*143);
     fan={x,y,z,id,styleId:id,type:'citizen',a:atan2(p.x-x,p.z-z),pose:'watch',jobStyle:id%3,
       variant:id%6,palette:tints[id%tints.length],step:0,speed:0,phase:unit(id)*TAU,tilt:0,wave:0,down:0,look:0};
     extra=true;return
   }
 }
 function cheer(){
   if(!fan||!alive()||!able(fan))return false;
   if(!speak(fan,lines[sequence%lines.length],'skip',4))return false;
   sequence++;cheers++;
   reaction(fan,player,true);
   // The last few skips can happen before the camera turns back to shore.
   const a=applause.get(fan);if(a)a.end=sim+6.45;
   voice.end=sim+5.78*1.5;
   return true
 }
 function draw(){if(fan&&extra&&gate==='angling')personMesh(fan)}
 function shadow(blob){if(fan&&extra&&gate==='angling')blob(fan.x,fan.y,fan.z,1,.73,-fan.a)}
 return {ready,clear,quiet,draw,shadow,cheer,person:()=>fan}
})();
