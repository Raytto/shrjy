// Street-level wayfinding and deck-mounted details. Z increases towards Huayang.
// Everything except pulse signals lives on an existing destructible piece or on
// a dependent support. Long-distance ornaments never block a live vehicle lane.
const LaneArt=(()=>{
 const stops=[
   '地铁锦城广场东站','环球中心','锦城广场','桂溪生态公园',
   '天府大道世纪城路口','世纪城路口南','地铁世纪城站','天府大道天府二街口',
   '地铁天府三街站','天府软件园','天府大道天华二路口','地铁天府五街站',
   '天府大桥','天府一街东','世纪城路东','天府二街吉泰路口',
   '天府二街中','天府二街东','世纪城南路','新会展中心',
   '天府三街东','天华一路','天府四街东','天华二路'
 ];
 const axial=[0,0,1,2,3,4,4,5,6,6,6,6,7,8,9,10,10,11,12];
 const cross=[13,14,15,16,17,18,18,18,19,6,20,20,8,21,22,23,23,11,11,11];
 const names=[
   ['天府大桥','TIANFU BRIDGE'],['桂龙大桥','GUILONG BRIDGE'],['世纪城路府河大桥','SHIJICHENG RD BRIDGE'],
   ['海洋公园下穿隧道','OCEAN PARK TUNNEL'],['新会展中心下穿隧道','EXHIBITION CENTRE TUNNEL'],
   ['桂溪 · 月牙桥','CRESCENT BRIDGE']
 ];
 const turns=[
   ['G4202','绕城高速','RING EXPRESSWAY','↑'],
   ['出口','锦城广场','JINCHENG PLAZA','↗'],
   ['G4202','成雅高速','CHENGDU — YA’AN','↑'],
   ['G4202','成龙大道','CHENGLONG AVE','↑'],
   ['汇入','绕城高速','RING EXPRESSWAY','↖'],
   ['出口','天府大道','TIANFU AVENUE','↗']
 ];
 // Atlas offsets are in shader texels of the packed 64x64 selector.
 const cell=(id,i,n=6,m=1)=>[id+((i%m)*64+n-1-floor(i/m))/8192,1/m,1/n];
 const label=(site,code)=>{
   const i=site.labelKey??(site.id?cross[RoadReal.streetStops.indexOf(site)]:axial[RoadReal.stations.indexOf(site)]);
   if(i==null)return code;
   site.title=stops[i];
   return cell(414+floor(i/12),i%12,6,2)
 };
 function skin(id,g){
   if(id<414||id>417)return false;
   g.save();g.textAlign='center';g.textBaseline='middle';
   function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
   function text(s,x,y,w,h,c,wt=800){
      g.save();g.translate(x,y);g.fillStyle=c;g.font=wt+' 92px "Microsoft YaHei UI","Microsoft YaHei",Arial,sans-serif';
      g.scale(w/Math.max(1,g.measureText(s).width),h/92);g.fillText(s,0,0);g.restore()
   }
   const bus=id<416,heading=id===416,w=bus?256:512,H=512/6,white='#fffcf0';
   for(let i=0;i<(bus?12:6);i++){
     const r=bus?floor(i/2):i;
     g.save();g.translate(bus?(i%2)*256:0,r*H);g.scale(w/512,H/100);
     const col=bus?'#07584e':heading?'#0b654c':'#12538c';
     box(0,0,512,101,col);box(5,4,502,92,'#f2f6df');box(10,8,492,84,col);
     if(bus){
       const name=stops[i+(id-414)*12];
       box(18,18,9,64,'#ffc42f');box(485,18,9,64,'#ffc42f');
       text(name,256,50,Math.min(429,name.length*94),62,white)
     }else if(heading){
       const [road,name,en,arrow]=turns[i];
       box(17,18,113,64,white);box(20,21,107,58,col);
       box(20,21,107,12,road[0]==='G'?'#c33b32':'#ffbd2c');
       text(road,73,57,92,35,white);
       text(name,273,37,226,46,white);text(en,273,74,245,21,white,680);text(arrow,452,46,70,72,white)
     }else{
       const [name,en]=names[i];
       for(let x of [25,436]){
         box(x,62,51,5,white);box(x+9,45,5,14,white);box(x+37,45,5,14,white);
         for(let k=0;k<7;k++)box(x+k*7,30+Math.abs(k-3)*2,9,8,white)
       }
       text(name,256,37,Math.min(name.length*68,339),48,white);text(en,256,75,295,19,'#dff3ff',700)
     }
     g.restore()
   }
   g.restore();return true
 }
 const white=0xfff7e4,alloy=0xacc5c6,steel=0x325464,stone=0xbfc3bb,gold=0xffb142,green=0x138379;
 const both=[-1,1],pulses=[],dim=[0,0,0];
 let detail={},shots=0,firstPart=0,labelCount=0;
 function count(group,n=1){detail[group]=(detail[group]||0)+n}
 function draft(o,x,y,z,w,h,d,c,t=0,a=0,p=0,g=0,B=street){
   const uv=Array.isArray(t);
   dim[B===stat?1:B===greens?2:0]++;
   return form(o,x,y,z,w,h,d,c,uv?t[0]:t,a,p,g,uv?t[1]:1,uv?t[2]:1,1,B)
 }
 function stepAt(b,s){
   let a=0,k=b.steps.length-1;
   while(a<k){const i=(a+k+1)>>1;if(b.points[i][3]>s)k=i-1;else a=i}
   return a
 }
 function at(b,s){
   const i=stepAt(b,s),r=b.steps[i],u=s-b.points[i][3]-r.half;
   return {x:r.x+u*r.co,y:r.y+u*r.grade,z:r.z+u*r.si,co:r.co,si:r.si,width:r.width,panels:r.panels,grade:r.grade,half:r.half,ext:r.ext}
 }
 function point(r,v,h,u=0){return [r.x+u*r.co-v*r.si,r.y+h+u*r.grade,r.z+u*r.si+v*r.co]}
 function owner(r,v){
   const p=r.panels;return p[clamp(floor((v/r.width+.5)*p.length),0,p.length-1)]
 }
 function mount(parent,o){
   if(parent)(parent.footRails||(parent.footRails=[])).push(o);return o
 }
 function support(r,v,h,w,l,d,c,solid=false,o=owner(r,v),type='trim'){
   const a=abs(r.co),b=abs(r.si);
   const item=mount(o,anchor(null,type,...point(r,v,h),w*b+d*a,l,w*a+d*b,c,0,solid));
   if(type==='trim'&&!solid)item.roadPiece='fitting';
   return item
 }
 /* @include city/bridges/span.js */
 /* @include city/bridges/rails-and-walkways.js */
 /* @include city/bridges/intersections.js */
 /* @include city/bridges/parks.js */
 function init(){
   pulses.length=0;dim.fill(0);detail={};shots=0;firstPart=parts.length;
   for(const b of viaRoutes){
      const r=b.route;
      if(r.id==='magnolia')continue;
      if(r.kind==='tunnel'){underpass(b);continue}
      if(r.id==='ring'||r.id==='kehua')span(b,r.id==='ring');
      if(r.id==='expo')flame(b);
      railings(b);
      if(r.id==='tianfu')petals(b)
   }
   interchange();parkland();airline();
   labelCount=parts.length-firstPart
 }
 function draw(){
   if(!pulses.length)return;
   const t=uniforms.clock.value,p=camera.position;
   shots=0;
   for(const a of pulses){
      if(a.o.dead||a.o.falling||(a.x-p.x)**2+(a.z-p.z)**2>170*170||sin(t*5.18-a.phase)<.287)continue;
      drops.add(a.m,a.c,7);shots++
   }
 }
 function report(){return {anchors:labelCount,forms:dim.slice(),pulses:pulses.length,visible:shots,detail:{...detail}}}
 return {skin,label,init,draw,report}
})();
