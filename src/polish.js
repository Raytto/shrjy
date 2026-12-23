// ─── polish.js ───
const previewGhost=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(1.52,1.52,1.52)),new T.LineBasicMaterial({color:0xb6ffda,transparent:true,opacity:.96,depthTest:true}));
previewGhost.renderOrder=7;scene.add(previewGhost);fxLayers.push(previewGhost);
function guideBlock(){
 if(guard)towerRibbons();
 previewGhost.scale.setScalar(.00001);
 if(tool!==2||vehicle||director||viewer||freeCursor||paused)return;
 if(isPlacing(guard))return previewBuild(placementRay(guard));
 let ray=centerSight();
 previewGhost.rotation.y=0;previewGhost.material.color.setHex(0xffde9c);
 let p=adjacent(ray);
 if(p){previewGhost.position.copy(p);previewGhost.scale.setScalar((blockUnit+.021)/1.52)}
}
function say(o,s,t=2){
 if(!o||director)return;
 sayWho=o;talkLine=s;talkEnd=now+t;
 // Walking, assistance, task handoffs and explicitly interrupted lines use
 // the original clock. Only the readable caption gets the extra half.
 talkScheduledEnd=talkEnd;talkVisibleEnd=now+t*1.5;
 put('speech',s);
}
let sayWho=null,talkEnd=-1,talkLine='',talkScheduledEnd=-1,talkVisibleEnd=-1;
function actorSpeech(){
 let n=sayWho,el=$('speech');
 el.hidden=true;
 if(director||paused)return;
 const until=talkEnd===talkScheduledEnd?talkVisibleEnd:talkEnd;
 if(!n||now>=until||n.seated||n.pooled||n.dead||vehicle&&blip(n,vehicle)>11){
   n=typeof Partners!=='undefined'&&Partners.speaker?.();
   if(!n&&typeof CityGym!=='undefined')n=CityGym.speaker();
   if(!n)return;
   put('speech',n.flyer||n.partner.line)
 }else put('speech',talkLine);
 if(guard&&blip(n,vehicle||player)>23)return;
 if(typeof CityLife!=='undefined'&&CityLife.anchor(el,n,n===sayWho?until:now))return;
 delete el.dataset.edge;
 const p=V(n.x,n.y+(guard?2.91:2.29)-.58*(n.tilt||0),n.z).project(camera);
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
   // Only lift loose rubble here. Static and actor hits follow moving parts.
   if(i===1)affected(p,9,10);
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

