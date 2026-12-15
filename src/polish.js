// ─── polish.js ───
// Keep the highlighted repair area and the actual click on the same ray.
let gatePreview=null;
function bySpillway(c){
 return c&&c.z>=DZ-71&&c.z<DZ+81&&abs(c.x)<101&&c.y<82
}
function sealPlane(x,y,r){
 const dir=V(x/W*2-1,1-y/H*2,.15).unproject(camera).sub(camera.position).normalize();
 if(dir.z>=-.09)return null;
 const t=(DZ-59.7-camera.position.z)/dir.z;
 if(t<0||t>105||(t>r.d+1.34&&r.o?.type!=='car'&&r.o?.type!=='citizen'))return null;
 const p=camera.position.clone().addScaledVector(dir,t);
 return abs(p.x)<=37.5&&p.y>=-.28&&p.y<=20?p:null
}
const inSeal=(o,p)=>p&&abs(o.x-p.x)<=5.31&&abs(o.y-p.y)<=3.32;
// One cue per patchable group. Reuse it while only camera and water move.
let sealMap=null;
function sealTargets(holes,p){
 const hot=holes.filter(o=>!inSeal(o,p));
 if(sealMap&&hot.length===sealMap.hot.length&&hot.every((o,i)=>o===sealMap.hot[i]))return sealMap.targets;
 const key=o=>16*(o.col.i+10)+o.l,index=new Set(hot.map(key)),targets=[];
 const rank=hot.map(o=>{
    const k=key(o),adj=[];
    for(let dx=-16;dx<=16;dx+=16)for(let l=-1;l<=1;l++)if(index.has(k+dx+l))adj.push(k+dx+l);
    return {o,k,adj}
 });
 rank.sort((a,b)=>b.adj.length-a.adj.length);
 for(const q of rank)if(index.has(q.k)){
   targets.push(q.o);
   for(let k of q.adj)index.delete(k)
 }
 sealMap={hot,targets};return targets
}
function inspectGates(r){
 const a=camera.position;
 if(a.z<=DZ-59.7||a.z>DZ+45.3||abs(a.x)>123||a.y>125||stats.fixed>=stats.holes)return null;
 const p=sealPlane(W*.5,H*.5,r),holes=[];
 if(!p&&(abs(player.p)>1.26||abs(ang(player.a,atan2(-a.x,a.z-DZ+59.7)))>1.49))return null;
 let count=0;
 for(const o of piers)if(o.dead){
    holes.push(o);if(inSeal(o,p))count++
 }
 return holes.length?{holes,p,count,targets:sealTargets(holes,p),pins:[]}:null
}
function patchDam(x,y,r){
 let marked=false;
 // Shift a touch cue out from under a thumb control, keeping the actual
 // repair behind the same line-of-sight, range and dam-face checks.
 if(touchUI&&gatePreview?.pins.length&&hypot(x-W*.5,y-H*.5)>18){
   let pin=null,best=18*18;
   for(const q of gatePreview.pins){
      const m=(x-q.x)**2+(y-q.y)**2;if(m<best){best=m;pin=q}
   }
   if(pin){
      const v=projected(pin.o.x,pin.o.y,DZ-59.7);
      if(v.in){x=v.x;y=v.y;r=sight(x,y);marked=true}
   }
 }
 const p=sealPlane(x,y,r);
 if(!p){if(marked)toast("靠近缺口，绕开遮挡",.95);return marked}
 let n=0;
 for(let o of piers){
   if(!o.dead||!inSeal(o,p))continue;
   o.dead=false;o.col.holes.delete(o.l);
   for(const piece of o.draw){
     piece.B.mesh.setMatrixAt(piece.k,piece.m);
     if(piece.t===48)piece.B.mesh.setColorAt(piece.k,col.setHex(0x8eb9b1,T.LinearSRGBColorSpace));
     piece.B.dirty=true;
   }
   n++;
   if(!o.col.holes.size){o.col.age=0;o.col.a=[]}
   for(let i=0;i<6;i++)spark(V(o.x,o.y,DZ-59.18),rr(1.6,6),0x68ffdc);
 }
 if(!n)return false;
 stats.fixed+=n;award(115*n,'闸门修复');sfx('place');ring(p,10,0x53ffd1,.63);
 bedDirty=shadowDirty=reflectDirty=true;
 const left=piers.filter(o=>o.dead).length;sealMap=null;
 toast(left?'已补 '+n+' 块'+(touchUI?'':' · 还缺 '+left+' 块'):touchUI?'补齐 · 退水中':'坝面补齐 · 下游正在退水',1.48);
 return true;
}
const previewGhost=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(1.52,1.52,1.52)),new T.LineBasicMaterial({color:0xb6ffda,transparent:true,opacity:.96,depthTest:true}));
previewGhost.renderOrder=7;scene.add(previewGhost);fxLayers.push(previewGhost);
function guideBlock(){
 gatePreview=null;
 if(guard)towerRibbons();
 previewGhost.scale.setScalar(.00001);
 if(tool!==2||vehicle||director||viewer||freeCursor||paused)return;
 if(isPlacing(guard))return previewBuild(placementRay(guard));
 let ray=centerSight();
 gatePreview=inspectGates(ray);if(gatePreview?.count)return;
 previewGhost.rotation.y=0;previewGhost.material.color.setHex(0xffde9c);
 let p=adjacent(ray);
 if(p){previewGhost.position.copy(p);previewGhost.scale.setScalar((blockUnit+.021)/1.52)}
}
function say(o,s,t=2){
 if(!o||director)return;
 sayWho=o;talkLine=s;talkEnd=now+t;put('speech',s);
}
let sayWho=null,talkEnd=-1,talkLine='';
function actorSpeech(){
 let n=sayWho,el=$('speech');
 el.hidden=true;
 if(!n||now>talkEnd||n.seated||director||paused||vehicle&&blip(n,vehicle)>11)return;
 if(guard&&blip(n,vehicle||player)>23)return;
 const p=V(n.x,n.y+(guard?2.91:2.29)-.58*n.tilt,n.z).project(camera);
 if(p.z>1||p.z<0||abs(p.x)>.81||abs(p.y)>.62)return;
 el.hidden=false;el.style.left=clamp((1+p.x)*50,min(42,11300/W),100-min(42,11300/W))+'%';el.style.top=(1-p.y)*50+'%';
}
const fires=[];
function drawFires(){
 for(let f of fires){
   const p=f.p,h=f.rad*clamp(f.life*1.2)*(.26+.74*sqrt(f.heat)),time=sim*2.16+f.seed;
   billboard(p.x,p.y+.44*h,p.z,2.56*h,0xff8d1d,.81,3,0,0,1.25);
   billboard(p.x,p.y+.823*h,p.z,1.76*h,0xff6c24,.865,7,f.seed,time,1.458);
    for(let j=0;j<7;j++){
      const k=(time+j*.23)%1,a=j*3.71,b=.29*h*(1-k);
      const x=p.x+h*(.29*sin(a)+.08*cos(time*3)),z=p.z+h*.23*cos(a),y=p.y+(k*1.04+.13)*h;
      frag.add(trs(m1,x,y,z,b,.19*h+b*1.76,b,a,.11,.24*cos(k*5)),k>.62?0xff7321:k>.31?0xffa029:0xffec86,7);
   }
 }
}
function impactWave(a){
 const v=a.v,h=a.b.H-a.l*(a.b.step||storey);
 for(let i=0;i<3;i++){
   const k=h*(.18+i*.28),f=a.bays[floor((.13+i*.348)*a.bays.length)];
   const x=a.mast?a.pivot.x+v.x*k:f.x,z=a.mast?a.pivot.z+v.z*k:f.z;
   const p=V(x,.82,z);
   const nearby=[];
   region(x,z,4.72,o=>{
    if(o.b===a.b||o.falling||o.type==='dam'||o.type==='pave'||o.type==='block'&&i===2)return;
    if(pointGap(p,o)<4.11)nearby.push(o)
   });
   for(let o of nearby)explodePiece(o,p,6.84,false,true);
   hitActors(p,5.86,9.72);
   if(i===1){affected(p,9,10);if(h>8.6)kindle(p,true)}
   for(let j=0;j<12;j++){
    const a=j*2.4,u=rr(.42,5.07);
    smoke(x+sin(a)*u,rr(.48,2.03),z+cos(a)*u,rr(-5.1,5.1),rr(1.61,3.78),rr(-5,5),rr(4.6,9.77),rr(1.57,3.66),pick([0xc9bca6,0xb6ab9d,0xa2988b]),.49)
   }
 }
 bedDirty=shadowDirty=true;
}


function flameBurst(p,r){
 const s=clamp(r,.63,8.64);
 for(let i=0;i<12;i++){
    let a=i*2.39,d=i?s*rr(.11,.531):0;
    const u=sin(a),v=cos(a);
    smoke(p.x+d*u,p.y+s*rr(.019,.358),p.z+d*v,u*4.11,rr(1.12,4.92),v*4.11,s*rr(1.24,2.04),rr(.284,.691),0xffb433,.872,6)
 }
}
function dustOnHit(p,o,n,a){
 if(overWater(p.x,p.z)&&p.y<.51){ring(V(p.x,.15,p.z),1.261,0x9ad7f6,.25);return}
 const k=min(7,2+ceil(sqrt(n)));
 for(let i=0;i<k;i++){
   const angle=i*2.4,dx=sin(angle),dz=cos(angle);
   const f=o.type==='wall'?0xb4c1c9:o.type==='tree'?0xbed88b:0xbca88a;
   smoke(p.x+dx*.21,p.y+.18,p.z+dz*.21,dx*1.71,rr(.52,1.97),dz*1.76,rr(.83,1.51),rr(.25,.81),f,.373)
 }
 if(a.rank>4&&n>3){ring(p,2.38,a.color,.25);glow(p,1.85,a.color,.198)}
}

