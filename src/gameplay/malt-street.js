// The old cart faces +Z. Add one street collision piece only after the
// initial town has assigned every legacy address. The bowls, vendor, menu
// and prompt all disappear and reappear with that same counter.
const carts=new Map();
const live=p=>!!p?.o&&!p.o.dead&&!p.o.falling;
const available=id=>live(carts.get(id));
const validApproach=(p,v,extra=0)=>{
 const x=v.x-p.x,z=v.z-p.z;
 return x*x+z*z<(p.reach+extra)**2&&x*p.s+z*p.c>.13&&abs(v.y)<.64
};
function near(extend=0){
 if(!ready()||!player.ground||player.stool||player.fly||player.swim)return null;
 for(const p of carts.values()){
   if(!live(p)||!validApproach(p,player,extend))continue;
   const x=p.x-player.x,z=p.z-player.z;
   if(x*sin(player.a)-z*cos(player.a)<.35*hypot(x,z)||!stationClear(p))continue;
   return p
 }
 return null
}
function mount(extra){
 for(const p of patches){
   const title=()=>name()+' · '+lang(p.name,p.en);
   const hint=()=>lang('草地上的青白篷小摊。红绿两盆，¥5 买一份，双签搅一搅、拉一拉。',
     'Look for the green cart on the lawn. Buy red or green candy for ¥5. Twist and stretch with two sticks.');
   const d=extra(p.id,'food',title(),title(),p.x,p.z,p.x+2*p.s,p.z+2*p.c,hint(),()=>available(p.id));
   Object.defineProperties(d,{name:{get:title},short:{get:title},hint:{get:hint}});
   d.yaw=-p.dir*HPI;d.pitch=-.22;
   d.shot=[p.x+p.s*5,p.z+p.c*5,2.55,p.x,p.z,1.3,52]
 }
}
function build(){
 for(const p of carts.values())if(p.sign)scene.remove(p.sign);
 carts.clear();
 for(const patch of patches){
   const {x,z,s,c,id,dir}=patch,a=dir*HPI,C=abs(c),S=abs(s);
   const green=0x147c67,teal=0x114d46,cream=0xffedbd,wood=0xa96339,cherry=0xc7362a;
   const o=anchor(null,'bench',x-.245*s,.423,z-.245*c,C*1.95+S*1.39,.846,S*1.95+C*1.39,wood);
   o.fracture='wood';
   const put=(u,y,v,w,h,d,color,tex=0,batch=stat,rot=0)=>
     form(o,x+u*c+v*s,y,z-u*s+v*c,w,h,d,color,tex,a,0,rot,1,1,1,batch);
   put(0,.49,0,1.78,.6,.75,green);
   put(0,.79,0,1.96,.108,.924,wood,51);
   put(0,.712,0,1.86,.055,.826,cream);
   put(0,.439,.381,1.51,.437,.086,teal);
   for(let i=-3;i<=3;i++)put(i*.197,.455,.432,.174,.373,.018,i%2?green:0x2b967c);
   for(const side of [-1,1]){
     // Flush brass hubs and two lacquered uprights.
     put(side*.811,.206,.273,.185,.409,.254,0x332d33);
     put(side*.811,.185,.403,.132,.133,.02,0xf4b454);
     put(side*.915,1.52,-.29,.06,1.745,.06,teal);
     put(side*.915,1.583,-.29,.069,.13,.07,0xfac66b);
     put(side*.809,2.15,.479,.232,.414,.061,side<0?cherry:green);
     put(side*.809,1.969,.48,.235,.037,.065,cream);
     put(side*.809,1.885,.48,.053,.137,.053,0xfaaf3a)
   }
   // Two sides of a shallow pitched green-and-cream awning.
   for(let i=-4;i<=4;i++){
     const u=i*.239,sign=i<0?1:-1,rise=(4-abs(i))*.041;
     put(u,2.465+rise,-.14,.248,.079,1.48,i%2?cream:green,0,stat,i?sign*.168:0);
     put(u,2.352+rise,.569,.24,.175,.066,i%2?cream:green)
   }
   put(0,2.174,.538,1.335,.396,.085,teal);
   const host={id:id+78000,styleId:id+78000,type:'citizen',jobStyle:2,palette:id%2?cherry:0x258775,
      x:x-.735*s,y:.012,z:z-.735*c,a,variant:id%6,phase:id*.772,
      step:0,speed:0,wave:0,tilt:0,down:0,look:0};
   carts.set(id,{...patch,o,host,a,y:1.011,kind:'malt',reach:2.72,
     get title(){return name()+'  ¥'+price}})
 }
}
let signPlane,signPaint;
const cartFrame=M();
function stamp(){
 if(!signPaint){
   const tile=document.createElement('canvas');tile.width=576;tile.height=156;
   const g=tile.getContext('2d');
   g.fillStyle='#115044';g.fillRect(0,0,576,156);
   g.strokeStyle='#ffcf72';g.lineWidth=5;g.strokeRect(4,4,568,148);
   g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff4ca';
   g.font='900 93px "STKaiti","KaiTi","Microsoft YaHei",sans-serif';
   g.fillText('搅 搅 糖',215,57,367);
   g.font='800 30px "Microsoft YaHei",sans-serif';g.fillText('P U L L E D    C A N D Y',214,124,359);
   g.beginPath();g.arc(477,78,62,0,TAU);g.fillStyle='#ba372b';g.fill();
   g.fillStyle='#fff1b3';g.font='900 73px sans-serif';g.fillText('¥5',476,79,103);
   const map=new T.CanvasTexture(tile);map.colorSpace=T.NoColorSpace;
   signPaint=new T.MeshBasicMaterial({map,toneMapped:false});
   signPlane=new T.PlaneGeometry(1.324,.366)
 }
 return new T.Mesh(signPlane,signPaint)
}
function draw(){
 const eye=camera.position;
 for(const p of carts.values()){
   const dx=eye.x-p.x,dz=eye.z-p.z,d=dx*dx+dz*dz+(eye.y-p.y)**2;
   if(d>72**2||!live(p)){
     if(p.sign)p.sign.visible=false;
     continue
   }
   if(!p.sign){
     p.sign=stamp();scene.add(p.sign);
     p.sign.rotation.y=p.a;
     p.sign.position.set(p.x+p.s*.586,2.174,p.z+p.c*.586)
   }
   p.sign.visible=true;signPaint.color.setScalar(.68+.32*uniforms.cycle.value.x);
   if(d>45**2)continue;
   const host=p.host;
   host.wave=d<9**2&&sin(sim*1.59+p.id)>.72?.38:0;
   host.tilt=.017+.015*sin(sim*1.94);
   personMesh(host);
   const frame=trs(cartFrame,p.x,.845,p.z,1,1,1,p.a);
   const plate=(u,y,v,w,h,color)=>model(frame,u,y,v,w,h,w,color,0,0,0,0,wheel);
   for(const side of [-1,1]){
     const u=side*.341;
     plate(u,.059,.053,.461,.118,0x8ca6a5);
     plate(u,.122,.053,.519,.033,0xfdf2cd);
     plate(u,.142,.053,.474,.019,side<0?0xec2a33:0x30c875);
     if(d>22**2)continue;
     plate(u-.048,.154,.092,.194,.006,side<0?0xec5938:0x40df8d);
     for(let n=0;n<5;n++){
       const a=.55+n*.27;
       model(frame,u+.177*cos(a),.155,.053+.177*sin(a),.009,.005,.043,0xffe8ae,7,-a)
     }
   }
   plate(-.76,.11,-.025,.15,.22,0xc03d32);
   if(d>22**2)continue;
   for(let n=0;n<13;n++){
     const angle=2.39996*n,r=.045*sqrt(n/13);
     model(frame,-.76+r*cos(angle),.232,-.025+r*sin(angle),.009,.343,.009,0xffdc93,51,0,r*sin(angle)*2,-r*cos(angle)*2)
   }
   plate(.764,.033,.043,.248,.066,0xffefcc);
   plate(.764,.077,.043,.208,.027,0xdca858)
 }
}
