// Fixed local performances. No player/NPC lease, map relocation or shared RNG.
const ParkBits=(()=>{
 const A=V(),B=V(),C=V();
 function setup(id,x,z,spec){
   const q=register({id,x,y:0,z,a:0,r:2.65,range:32,reserve:2.8,hands:true,...spec,
     reset(q){
       q._cast=[];q.person=null;q.motion=0;q.playing=false;q.last=-1;
       spec.init(q)
     },
     update(q,dt,p){
       q.motion=max(0,q.motion-dt);
       if(q.person)q.person.wave=max(0,q.person.wave-dt);
       spec.update?.(q,dt,p)
     },
     draw(q,d){
       spec.draw(q,d);
       for(const n of q._cast)if(!n.streetDown&&!n.playAway)personMesh(n)
     }
   });
   q.reset(q);return q
 }
 function host(q,x,z,a,id,color,child=false){
   const n=q.person=npc(q,x,z,a,id,color,child?0:4);
   if(child){n.playScale=.7;n.variant=3;n.pants=0x356483;n.skin=0xf6bc8a;n.hair=0x321e1a}
   return n
 }
 function talk(q,pair){
   if(!q.person||q.person.streetDown||q.person.playAway||blip(player,q.person)>9)return;
   say(q,q.person,pair)
 }
 function arm(side,m,body,style,lod,x,y,z,bend=.17){
   A.set(.354*side,.358,0);C.set(x,y,z);
   B.lerpVectors(A,C,.5);B.x+=side*.054;B.y-=bend;B.z-=.062;
   body.arm(style,m,side,A,B,C,lod);
   return true
 }
 // Project a local hand target back onto the ground for ordinary batch props.
 function hand(q,n,x,y,z){
   const a=n===player?PI-(n.stool?.yaw??n.a):n.a,k=n.playScale||1,u=cos(a),v=sin(a);
   const hip=(n.stool||n.courtSit) ? .588 : .84;
   return [(n.x-q.x)+(x*u+z*v)*k,(n.y-q.y)+(hip+y)*k,(n.z-q.z)+(z*u-x*v)*k]
 }
 function disk(q,x,y,z,w,h,d,color,yaw=0,pitch=0,roll=0){
   box(q,x,y,z,w,h,d,color,yaw,pitch,roll,wheel)
 }
 function oval(q,x,y,z,w,h,d,color,yaw=0,pitch=0,roll=0){
   box(q,x,y,z,w,h,d,color,yaw,pitch,roll,loose)
 }
 // The two lobes and fine stalk stay readable from a standing position.
 function fan(q,x,y,z,a,k,c,close=true){
   const s=sin(a),u=cos(a);
   for(const i of [-1,1]){
     const v=a+i*.43;
     box(q,x+sin(v)*.041*k,y,z+cos(v)*.041*k,.106*k,.009*k,.137*k,c,v,0,i*.16,frag)
   }
   if(close){
     rod(q,[x-.13*k*s,y,z-.13*k*u],[x+.06*k*s,y+.009,z+.06*k*u],.008*k,0xb88231);
     for(const i of [-1,1])rod(q,[x,y+.009,z],[x+.09*k*sin(a+i*.67),y+.014,z+.09*k*cos(a+i*.67)],.004*k,0xffdd79)
   }
 }
 function rain(){
   const w=uniforms.shower.value;
   return w.z<.4&&(w.x>.045||BasinRain.mode()===2)
 }
 return {setup,host,talk,arm,hand,disk,oval,fan,rain}
})();
