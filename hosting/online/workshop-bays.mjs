// Shared 1:1 driveway in game metres. The station address remains the
// original, paid service area. The marked approach leads into the open
// shutter on the right with tangent-continuous quarter-circle waypoints.
const {sin,cos,PI}=Math;
export function front(site){
 const i=site.id,origin=site.a,si=sin(origin),co=cos(origin);
 const radius=i===17?3.62:i===0?4.5:4.32;
 // Signed setbacks along the curb keep the lane clear of fixed lamps,
 // tree trunks and plaza edges represented by the client scenery.
 const offset=({14:1.9,26:-3.65,72:5.8,74:-1.65})[i]??0;
 const depth=i===17?7.18:i===30?8.9:i===0||i===14?8.42:9.74;
 const x0=site.x+si*offset,z0=site.z-co*offset;
 const a=origin+PI*.5;
 const doorX=x0+si*radius+co*radius,doorZ=z0-co*radius+si*radius;
 return {x:x0+si*radius+co*(radius+depth*.5),z:z0-co*radius+si*(radius+depth*.5),
   y:0,a,x0,z0,doorX,doorZ,radius,depth}
}
export function approach(site){
 const f=site.front??front(site);
 return {x:f.x0,y:0,z:f.z0,a:site.a}
}
export function bay(site){return site.front??front(site)}
export function waypoints(site){
 const f=bay(site),out=[approach(site)];
 for(let i=1;i<8;i++){
   const step=PI*i/16,a=site.a+step;
   out.push({x:f.x0+f.radius*(cos(site.a)-cos(a)),z:f.z0+f.radius*(sin(site.a)-sin(a)),y:0,a})
 }
 out.push({x:f.doorX,y:0,z:f.doorZ,a:f.a},{x:f.x,y:0,z:f.z,a:f.a});
 return out
}
