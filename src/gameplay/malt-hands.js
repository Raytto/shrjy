// Local hand coordinates point outward from each grip. Thumb pads oppose
// the curled index fingers. The remaining fingers stack along the handle.
function candyHands(skin,stick,cloth,bead){
 const palm=0xf2b079,light=0xffc18e,warm=0xe99c69,nail=0xffd6b1;
 const pool=Array.from({length:50},()=>V()),along=V();
 const flex=V(),cuff=V();
 function hand(q,side,tip,grip){
   const roll=side*q.lift*sin(q.angle)*.41;
   const s=sin(roll),c=cos(roll),w=q.lift*cos(q.angle);
   grip.set(side*(q.gap*.5+.067+.01*w),tip.y-.078+side*.007*w,tip.z+.124+.009*w);
   along.subVectors(tip,grip).normalize();
   let index=0;
   const pt=(u,v,z)=>pool[index++].set(grip.x+side*(u*c-v*s),grip.y+v*c+u*s,grip.z+z);
   const pad=(p,d,color=palm)=>bead(p.x,p.y,p.z,d,d,d,color);
   const limb=(a,b,d,color)=>{skin.line(a,b,d,color);pad(b,d,color)};
   // The grip and the caramel share the very same tip transform.
   const top=pool[index++].copy(tip).addScaledVector(along,.023);
   const bottom=pool[index++].copy(grip).addScaledVector(along,-.057);
   stick.line(bottom,top,.0065,0xf5c877);
   pad(top,.0063,0xffdf9c);pad(bottom,.0065,0xd69756);
   const start=pt(.04,-.021,.031),wrist=pt(.079,-.038,.076);
   const sleeve=pt(.266,-.145,.304);
   flex.copy(wrist).lerp(start,.24);cuff.copy(wrist).lerp(sleeve,.015);
   skin.line(start,wrist,.062,warm);
   cloth.line(wrist,sleeve,.105,player.palette||0x164955);
   cloth.line(flex,cuff,.099,0xffe8b9);
   const center=pt(.031,-.013,.022);
   bead(center.x,center.y,center.z,.084,.078,.073,palm,.24*side,.12,side*(roll-.21));
   // Index finger behind the stick. Three diminishing bent fingers follow.
   for(let i=0;i<4;i++){
     const d=.0198-i*.00117,v=.015-i*.0164,z=-.005+i*.0093;
     const base=pt(.047-i*.001,v,.001+i*.009);
     const knuckle=pt(.027,v+.002,z-.008);
     const mid=pt(.003+i*.0015,v,z-.013);
     const end=pt(-.009+i*.003,v-.005,z+.002);
     pad(base,d,light);limb(base,knuckle,d,light);limb(knuckle,mid,d,palm);
     limb(mid,end,d*.96,i===0?light:palm)
   }
   const root=pt(.033,.002,.039),joint=pt(.01,.015,.024),end=pt(-.006,.012,.0035);
   pad(root,.028,palm);limb(root,joint,.0255,light);limb(joint,end,.0225,light);
   const bed=pt(-.003,.0213,.009);
   bead(bed.x,bed.y,bed.z,.012,.004,.016,nail,.62*side,.07,side*roll)
 }
 return hand
}
