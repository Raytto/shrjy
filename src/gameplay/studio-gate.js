// D4's south turnstiles share a reader on the middle post. Its interaction
// marker is in front of the post, so measure crossings from the solid itself.
const StudioGate=(()=>{
 const spacing=1.164; // post centres in d4access.js
 let reader=null,lane=0,side=0,lastDepth=0;
 function reset(){
   reader=null;side=0
 }
 function update(){
   const b=houses[2];
   if(!b?.active||b.fall||gate||vehicle||!player.ground||player.fly||player.swim||player.stool||
      player.y<-.1||player.y>.45||abs(player.x-b.x)>21||abs(player.z-b.z)>21){
     side=0;return false
   }
   if(reader?.b!==b){
     reader=parkStops.find(p=>p.b===b&&p.kind==='checkin'&&p.title==='D4 · 南楼闸机打卡');
     side=0
   }
   if(!liveStop(reader)){side=0;return false}
   const dx=player.x-reader.o.x,dz=player.z-reader.o.z,co=cos(reader.a),si=sin(reader.a);
   const across=dx*co-dz*si,depth=dx*si+dz*co;
   // Only count continuous steps in one passage, never an arrival, a lane
   // change through the centre post or a teleport onto the other side.
   if(abs(across)<.2||abs(across)>spacing-.2||abs(depth)>1.15){
     side=0;return false
   }
   const nextLane=Math.sign(across);
   if(nextLane!==lane||abs(depth-lastDepth)>.45)side=0;
   lane=nextLane;lastDepth=depth;
   // A narrow dead band suppresses collision jitter without a cooldown.
   if(abs(depth)<.04)return false;
   const nextSide=Math.sign(depth),crossed=side===-nextSide;
   side=nextSide;
   return crossed
 }
 return {update,reset}
})();
