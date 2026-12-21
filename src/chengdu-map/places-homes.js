// All homes are walk-in public show flats. Ownership only enables
// a shortcut and payment is handled by the online account, never here.
const {PI,cos,sin,abs,hypot,min,max}=Math;
const lobby=.16;
const config=Object.freeze([
 ['fuqin','抚琴北一巷',-2905,-14481,22.84,8,0,'a7501'],
 ['xiangnian','香年广场',-900,-522,132.76,35,1,'a7502'],
 ['yuanda','远大海湾云锦',184,619,127.84,39,2,'a7503'],
 ['yintai','银泰中心 · 华悦府',-474,-4950,168.91,46,-1,'a7504'],
 ['luhu','麓湖 · 鸿鹄岸',425,8659,89.08,27,0,'a7505'],
 // Annexes sit inland from the three original public map / rest pins.
 ['parkc','园区公寓 · C 区',-422,78,25.36,8,0,'a7506'],
 ['xidun','希顿公馆 · 城景套间',-690,-1025,71.86,20,0,'a7507'],
 ['royal','皇庭国际 · 观景公寓',-901,-1690,84.16,25,1,'a7508']
].map(([id,name,x,z,y,floors,quarter,key])=>{
 const a=quarter*PI/2;
 return Object.freeze({id,name,x,z,y,floors,key,a,c:Math.round(cos(a)),s:Math.round(sin(a)),rise:(y-lobby)/(floors-1)})
}));
const get=id=>config.find(h=>h.id===id);
const down=h=>Avenue.plots.get(h.key)?.lots[0].down;
const fixed=n=>+n.toFixed(6);
function position(h,u,v,y,yaw=0){
 if(!h)return null;
 const a=h.a+yaw;
 return {x:fixed(h.x+h.c*u-h.s*v),y:fixed(y),z:fixed(h.z+h.s*u+h.c*v),yaw:fixed(Math.atan2(sin(a),cos(a)))}
}
function arrival(id,top=true){
 const h=get(id);
 if(top&&id==='xiangnian')return position(h,-1.2,3.13,h.y+.046);
 if(top&&id==='yintai')return position(h,-16.2,1.45,h.y+.046,4.22);
 return !h?null:top?position(h,0,-1.25,h.y+.046,-2.45):position(h,5.5,10.5,lobby+.046)
}
function lift(id,top=true){
 const h=get(id);
 return h?position(h,3.5,3.8,(top?h.y:lobby)+.046,top?-PI/2:2.84):null
}
function theatre(h){
 const pent=h.id==='yintai',studio=h.id==='xiangnian';
 const seat=pent?planPoint(h,1368,2144):studio?planPoint(h,1.984,.619):[.77,.55];
 const screen=pent?planPoint(h,769,2144):studio?planPoint(h,.747,3.277):[-3.882,.55];
 const ux=studio?-1:pent?0:1,uz=pent?1:0;
 return {seat,screen,ux,uz,width:studio?1.36:2.754,angle:Math.atan2(ux,uz)-h.a}
}
function status(id){
 const h=get(id);
 if(!h)return null;
 const home=arrival(id);
 return {...h,entry:arrival(id,false),home,
   available:!down(h)&&!blocked(home.x,home.y,home.z,.32,1.72,.39)&&Math.abs(floor(home.x,home.y,home.z)-h.y)<.08}
}
function build(){
 for(const h of config){
   begin(h.name+' · '+h.floors+'F',104.073+h.x/95540,30.5425-h.z/109600,20,23,h.a,h.y+5.4,187,h.floors>10?1650:820);
   model.infill=true;
   Avenue.estate(h.key,()=>{
     tower(h);
     fine(()=>{stairs(h);apartment(h)})
   })
 }
 in99()
}
function nearby(){
 if(!guard||guard.ended||!player||vehicle||player.fly||player.swim||player.stool||Online.arena)return null;
 for(const h of config){
   const x=player.x-h.x,z=player.z-h.z;
   if(abs(x)>24||abs(z)>24||down(h))continue;
   const u=x*h.c+z*h.s,v=z*h.c-x*h.s;
   const top=abs(player.y-h.y)<.95;
   if((top||abs(player.y-lobby)<.95)&&v>2.35&&u>2.05&&hypot(u-3.5,v-3.8)<=2.25)
     return {h,top,action:'lift',verb:'乘电梯 · 1F / '+h.floors+'F'};
   if(!top||u>=2)continue;
   const {seat,screen}=theatre(h),studio=h.id==='xiangnian';
   if(hypot(u-seat[0],v-seat[1])<(studio?1.26:2.08))return {h,action:'sofa',verb:'坐下看电视'};
   if(hypot(u-screen[0],v-screen[1])<(studio?1.32:2.21))return {h,action:'tv',verb:playingTV.has(h.id)?'关掉电视':'打开电视'}
 }
 return guided?{h:guided.h,action:'stop',verb:'结束带看'}:null
}
function prompt(){
 const p=nearby();
 return p?(touchUI?'点击 ':padActive?'→ ':'E ')+p.verb:''
}
function elevator(p){
 const h=p.h,b={levels:h.floors};
 const stops=[false,true].map(top=>{
   const q=lift(h.id,top);
   return {o:{},b,title:h.name,level:top?h.floors:1,label:top?'顶层住宅':'一层大堂',
     px:q.x,py:q.y,pz:q.z,a:q.yaw,top}
 });
 parkLiftMenu(stops[+p.top],{stops,choose(q){
   const here=nearby();
   closeSheet();
   if(!here||here.action!=='lift'||here.h!==h||here.top===q.top)return;
   if(Online.active){
     if(!Online.send({t:'life.lift',id:h.id,top:q.top}))Online.notice('网络不稳，电梯请求未发送');
     return
   }
   Object.assign(player,{x:q.px,y:q.py,z:q.pz,a:q.a,p:-.055,vy:0,vx:0,vz:0,speed:0,ground:true,swim:false,depth:null});
   viewCamera(.08);closestActors();syncUI();sfx('click');
   toast(h.name+'　'+q.level+'F · '+q.label)
 }})
}
function interact(){
 const p=nearby();
 if(!p||gate||paused)return false;
 const h=p.h;
 if(p.action==='lift')elevator(p);
 else if(p.action==='sofa'){
   const q=theatre(h),seat=position(h,...q.seat,h.y+.27);
   playingTV.add(h.id);
   sitDown({kind:'bench',title:h.name+' · 沙发',sofa:true,home:h.id,
     seatOffset:0,seatY:h.y+.036,a:q.angle-PI,o:{...seat,h:.52}});
   tick(0)
 }else if(p.action==='stop'){
   endTour();toast('带看结束，您慢慢参观')
 }else{
   if(playingTV.has(h.id))playingTV.delete(h.id);else playingTV.add(h.id);
   sfx('click');tick(0)
 }
 return true
}
