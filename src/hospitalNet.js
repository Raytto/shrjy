/* @include city/metro/road-services.js */
// A street service can disappear on switching mode. Keep its original
// slots reserved without leaving visible geometry or phantom blockers.
// On re-entry restore only the members we put away, never broken ones.
function serviceShell(b){
 const index=houses.indexOf(b);
 for(const o of b.all)Members.register(o);
 let mask=null,level;
 return active=>{
   if(houses[index]!==b||active===!mask)return;
   b.serviceHidden=!active;
   if(!active){
     level=b.active;b.active=0;mask=b.all.filter(o=>!o.dead);
     for(const o of mask)setHidden(o)
   }else{
     b.active=level;
     for(const o of mask){
       o.dead=false;
       for(const r of o.draw){r.B.mesh.setMatrixAt(r.k,r.m);r.B.dirty=true}
     }
     mask=null
   }
   shadowDirty=reflectDirty=true
 }
}
// Online respawn pavilions. The campus and awning have independent
// collision boxes. The street-facing pavement in front stays traversable.
const HospitalNet=(()=>{
 let sites=[],board=null,current=null;
 const world=(s,u,v)=>[s.x+u*s.co-v*s.si,s.z+u*s.si+v*s.co];
 // Respawn, doorway, canopy and pedestrian access stay intact. Upper
 // wards are ordinary addressable city structures. Reserve every site in
 // id order, including the ten online sites, so joining never reorders a
 // member and a disconnected session has no floating roof or collision.
 const wards=new Map(),base=4.84;
 function syncWards(){
   for(const q of wards.values()){
     const s=visible.find(s=>s.id===q.id&&abs(q.x-s.x)<.001&&abs(q.z-s.z)<.001&&abs(q.a-s.a)<.0001);
     if(s){
       s.ward=q.b;
       const lobby=s.boxes[0];lobby.y=base*.5;lobby.h=base
     }
     q.show(!!s)
   }
 }
 function* build(){
   wards.clear();
   for(const q of AvenueServices.doors){
     const [x,z]=world(q,0,10.7),top=13.82,step=(top-base)/3;
     const b=site(q.name,x,z,20.36,10.6,top,3,-q.a,'ward');
     b.step=step;b.basement=base;b.ward=q.id;
     const wall=0xe7e2d8,tile=q.id===12?0xc56432:q.id===11?0x326f91:0x337b78;
     for(let l=0;l<3;l++){
       const low=base+l*step,height=step-.30,glass=1.84,sill=height-glass;
       function bay(u,v,w,turn,blade=false,lit=false){
         const part=(y,h,c,t)=>blockAt(b,l,'wall',u,low+y,v,w,h,.42,c,t,turn);
         if(blade){
           const sign=part(height*.5,height,tile,4);
           if(l===2){
             for(const side of [-1,1])band(b,sign,u+side*.59,low+1.35,v-.254,.33,1.81,.1,0x8ef6e3,7);
             band(b,sign,u,low+1.35,v-.254,.97,.29,.1,0x8ef6e3,7)
           }
           return
         }
         part(sill*.5,sill,wall,4);
         const y=sill+glass*.5;
         const pane=part(y,glass,lit?0xe2ba7b:0x426878,lit?7:6);
         if(!turn&&v<0)band(b,pane,u-w*.5+.045,low+y,v-.241,.088,glass,.085,wall,4)
       }
       for(let i=0;i<10;i++)bay(-9+2*i,4.95,2,0);
       for(const side of [-1,1])for(let i=0;i<5;i++)bay(side*9.79,(i-2)*1.896,1.896,HPI);
       for(let i=0;i<3;i++)bay(-9+2*i,-4.95,2,0,i===1);
       for(let i=0;i<9;i++)bay(-4+(i+.5)*14/9,-4.95,14/9,0,false,(l*13+q.id+i*7)%5===0);
       horizontalSlab(b,l,low+step-.15,20.36,10.6,l===2?tile:0x9dc5bf,48,5.32,.30)
     }
     // The city has already indexed its original members. Register each
     // added group before potentially hiding it for an offline client.
     wards.set(q.id,{id:q.id,x:q.x,z:q.z,a:q.a,b,show:serviceShell(b)});
     yield
   }
   syncWards()
 }
 function init(){}
 function reset(){
   if(sites.some(q=>pin===q.pin)){pin=-1;MapLanding.save(-1);RouteLine.reset()}
   sites=[];visible=local;syncWards();
   if(board)scene.remove(board);
   current=null
 }
 function set(list){
   const next=(Array.isArray(list)?list:[]).filter(q=>Number.isInteger(q.id)&&typeof q.name==='string'&&
      [q.x,q.y,q.z,q.a].every(Number.isFinite));
   if(sites.length===next.length&&next.every((q,i)=>sites[i].id===q.id&&
      sites[i].x===q.x&&sites[i].gap===q.gap&&sites[i].z===q.z&&sites[i].a===q.a&&sites[i].name===q.name))return;
   reset();
   sites=next.map(entrance);visible=sites.length?sites:local;syncWards()
 }
 function entrance(q){
     const s={...q,pin:89000+q.id,co:cos(q.a),si:sin(q.a),gap:clamp(q.gap||7,5,17),lit:0,boxes:[]};
     const box=(u,y,v,w,h,d)=>{
       const [x,z]=world(s,u,v);
       s.boxes.push({type:'wall',landmark:true,solid:true,x,y,z,color:0xd8dfda,
          w:abs(s.co)*w+abs(s.si)*d,h,d:abs(s.si)*w+abs(s.co)*d,
          oc:s.co,os:-s.si,ow:w,od:d,draw:[],dead:false})
     };
     box(0,6.91,10.7,20.36,13.82,10.6);
     box(0,4.27,3,11.93,.68,4.98);
     for(const side of [-1,1])box(5*side,2,1.55,.57,4,.57);
     box(5.82,1.52,-2.64,1.16,3.04,.44);
     return s
 }
 const local=AvenueServices.clinics.map(entrance);
 let visible=local;
 function nearby(s,x,z,r){return abs(x-s.x)<r+22&&abs(z-s.z)<r+22}
 function overlaps(b,x,z,r){
   const dx=x-b.x,dz=z-b.z;
   return abs(dx*b.oc-dz*b.os)<b.ow*.5+r&&abs(dx*b.os+dz*b.oc)<b.od*.5+r
 }
 function blocked(x,y,z,r,h,step){
   if(y+h<0||y+step>=13.82)return false;
   for(const s of visible)if(nearby(s,x,z,r))for(const b of s.boxes)
     if(y+step<b.y+b.h*.5&&y+h>b.y-b.h*.5+.02&&overlaps(b,x,z,r))return true;
   return false
 }
 function roof(x,y,z,r){
   if(y<2.54)return -Infinity;
   let top=-Infinity;
   for(const s of visible)if(nearby(s,x,z,r))for(const b of s.boxes){
     const h=b.y+b.h*.5;
     if(y+.47>=h&&overlaps(b,x,z,r))top=max(top,h)
   }
   return top
 }
 function scan(x,z,d,box){
   for(const s of visible)if(nearby(s,x,z,d))for(const b of s.boxes)box(b,b.x,b.y,b.z,b.w,b.h,b.d)
 }
 function tick(dt){
   if(!sites.length)return;
   const p=vehicle||player;
   for(const s of sites){
     const near=nearby(s,p.x,p.z,0)&&abs(p.y)<3&&hypot(s.x-p.x,s.z-p.z)<11;
     s.lit=clamp(s.lit+(near?2:-1.3)*(dt||0),0,1)
   }
 }
 function plaque(s){
   if(s===current)return;
   current=s;
   if(!s){if(board)scene.remove(board);return}
   if(!board){
     const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=128;
     const map=new T.CanvasTexture(canvas);map.colorSpace=T.NoColorSpace;
     board=new T.Mesh(new T.PlaneGeometry(11.65,1.38),new T.MeshBasicMaterial({map}));
     board.name='急诊入口 · 游戏复活点'
   }
   const tex=board.material.map,g=tex.image.getContext('2d');
   g.fillStyle='#073943';g.fillRect(0,0,1024,128);
   g.fillStyle='#0a736e';g.fillRect(0,0,117,128);
   g.fillStyle='#45dbc8';g.fillRect(117,0,5,128);
   g.font='900 88px Arial';g.textAlign='center';g.fillStyle='#f4fffa';g.fillText('H',58,96);
   g.textAlign='left';g.font='800 47px "Microsoft YaHei",sans-serif';g.fillText(s.name,148,67,578);
   g.font='700 23px "Microsoft YaHei",sans-serif';g.fillStyle='#94f1e5';g.fillText(sites.length?'游戏复活点   /   RESPAWN':'医院入口   /   ENTRANCE',151,104);
   g.fillStyle='#ffd279';g.fillRect(756,19,243,90);
   g.fillStyle='#46341d';g.textAlign='center';g.font='900 47px "Microsoft YaHei",sans-serif';g.fillText(s.id>12?'院区入口':'急诊入口',878,80,221);
   tex.needsUpdate=true;
   const [x,z]=world(s,0,.463);
   board.position.set(x,4.65,z);board.rotation.y=PI-s.a;
   scene.add(board)
 }
 function exterior(s,dist){
   const near=dist<128*128;
   const wall=0xe7e2d8,tile=s.id===12?0xc56432:s.id===11?0x326f91:0x337b78,ink=0x203e4a,glass=0x426878,trim=0x9dc5bf;
   const emit=0x8ef6e3,amber=0xffce7d,ground=0xbcb9ac;
   const block=(u,y,v,w,h,d,color,t=0)=>{
      dyn.add(trs(m1,s.x+s.co*u-s.si*v,y,s.z+s.si*u+s.co*v,w,h,d,-s.a),color,t)
   };
   const letter=(u,y,v,size,depth)=>{
     for(const side of [-1,1])block(u+side*size*.32,y,v,.18*size,size,depth,emit,7);
     block(u,y,v,size*.52,.16*size,depth,emit,7)
   };
   if(s.ward)block(0,base*.5,10.7,20,base,10.32,wall);
   else{
     block(0,6.76,10.7,20,13.52,10.32,wall);
     block(0,13.67,10.7,20.36,.3,10.6,tile);
     block(0,13.863,10.7,20.12,.084,10.42,trim);
     block(-7,8.44,5.37,3.44,10.49,.54,tile);
     letter(-7,11.47,5.056,1.96,.09)
   }
   block(0,2.12,5.43,19.96,4.22,.31,ink);
   block(0,4.27,3,11.93,.68,4.98,tile);
   block(0,4.64,1.12,11.92,1.53,1.19,ink);
   block(0,3.94,3,11.7,.132,4.87,trim);
   for(let side of [-1,1])block(side*5,2,1.55,.57,4,.57,wall);
   if(!s.ward)for(let k=0;k<3;k++){
     const y=6.42+k*2.64;
     block(2.01,y,5.48,14.1,1.84,.22,glass);
     block(0,y,15.92,19.86,1.76,.15,glass);
     for(const side of [-1,1])block(side*10.05,y,10.7,.14,1.84,9.24,glass);
     if(!near)continue;
     block(2.01,y-.98,5.33,14.22,.15,.51,trim);
     for(let i=0;i<9;i++){
       const u=-4.26+i*1.57;
       block(u-.77,y,5.337,.087,1.92,.092,wall);
       if((k*13+s.id+i*7)%5===0)block(u,y,5.358,1.39,1.73,.035,0xe2ba7b,7)
     }
   }
   block(0,.016,2.13,20.4,.041,6.82,ground);
   block(0,.018,-(s.gap+1.22)*.5,7.84,.041,s.gap-1.22,ground);
   block(5.82,1.52,-2.64,1.16,3.04,.44,ink);
   for(const side of [-1,1])letter(5.82,2.42,-2.64+side*.23,.87,.035);
   block(5.82,1.66,-2.64,1.21,.16,.483,amber,7);
   if(!near)return;
   // Recessed sliding doors, tactile paving and a thin strip of warm light
   // distinguish the entrance from the upper wards at night.
   block(0,1.83,5.21,5.13,3.65,.24,tile);
   block(0,1.62,5.064,4.68,3.22,.076,glass);
   block(0,1.62,5,.088,3.26,.073,trim);
   block(0,3.59,4.91,4.8,.122,.27,amber,7);
   for(let side of [-1,1]){
     block(side*1.17,1.26,5,2.26,.129,.03,trim);
     block(side*5.0,.384,1.55,.693,.768,.693,tile);
     block(side*5.0,1.26,1.55,.62,.151,.62,amber,7);
     block(side*2.74,3.851,2.86,2.37,.066,.16,0xfedbaa,7);
     for(let i=0;i<4;i++)block(side*(3.74+i*1.8),1.76,5.23,1.57,2.86,.12,glass);
     for(let i=0;i<(s.gap+3.28)/1.4;i++){
       const a=4.02-i*1.4;
       block(side*3.33,.052,a,.103,.029,1.08,amber,s.lit>0&&a<s.lit*(s.gap+5)-s.gap?7:0)
     }
     block(side*8.3,.26,4.26,2.49,.51,.97,tile);
     block(side*8.3,.634,4.25,2.28,.256,.789,0x56875e)
   }
 }
 function draw(){
   const p=camera.position;
   let name=null;
   for(const s of visible){
     const d=(s.x-p.x)**2+(s.z-p.z)**2;
     if(d>555*555)continue;
     exterior(s,d);if(d<224*224)name=s
   }
   plaque(name)
 }
 return {init,set,reset,tick,draw,blocked,scan,local,build,floor:roof,get sites(){return sites}}
})();
