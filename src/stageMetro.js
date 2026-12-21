// A registered child of the city. The bundled Three subset exposes Scene
// as its generic transform container. Both sides use the normal cameraPass,
// including its depth test, city camera, player and antialiasing.
const MetroArt=(()=>{
 let kit,lastNear=0;
 function build(){
   const S=new T.Scene(),assets=new Set(),units=[];
   S.name='成都地铁 · 1 号线';S.visible=false;scene.add(S);
   const keep=x=>(assets.add(x),x),geo={box:keep(new T.BoxGeometry(1,1,1)),tube:keep(new T.CylinderGeometry(.5,.5,1,10)),panel:keep(new T.PlaneGeometry(1,1))};
   const light=keep(new T.MeshBasicMaterial()),glass=keep(new T.MeshBasicMaterial({transparent:true,opacity:.152,depthWrite:false,side:T.DoubleSide})),mist=keep(new T.MeshBasicMaterial({transparent:true,opacity:.062,depthWrite:false,side:T.DoubleSide}));
   /* @include city/metro/materials-and-batches.js */
   /* @include city/metro/signs-and-screens.js */
   /* @include city/metro/station-art.js */
   let hall,island,passengers,phase=0,primed=false;
   function loadHall(){
     /* @include city/metro/hall-art.js */
     return ticketHall
   }
   function loadIsland(){
     /* @include city/metro/platform.js */
     return {station,gateSides}
   }
   function loadTrain(dir){
     /* @include city/metro/train.js */
     train(dir)
   }
   function loadPassengers(){
     /* @include city/metro/passengers.js */
     for(const part of [shadows,people,...riders])part.layers.enable(9);
     return {orb,crowd}
   }
   function more(){
     if(!phase)hall=loadHall();
     if(phase===1)island=loadIsland();
     if(phase===2)loadTrain(-1);
     if(phase===3)loadTrain(1);
     if(phase===4)passengers=loadPassengers();
     phase++
   }
   /* @include city/metro/door-view.js */
   function clear(){scene.remove(S);S.clear();for(const a of assets)a.dispose?.();assets.clear()}
   return {clear,show,root:S,get phase(){return phase},get primed(){return primed}}
 }
 function peek(){
   const s=Subway.area(),time=performance.now();
   const door=uniforms.metroMouth.value;door.set(0,0,0,0);
   if(!s){
     const allowed=guard&&!guard.ended&&!gate&&!viewer&&!vehicle&&!director&&!race&&!player.fly&&!player.swim&&!player.stool&&abs(player.y)<=1.12&&!Online.arena;
     const near=allowed&&MetroMap.nearest(player);
     if(!near||near.i<0||near.d>48){
       if(kit&&time-lastNear>90000)clear();
       return
     }
     lastNear=time;
     // Spread the scaffolding, concourse buffers and sign canvases over
     // separate approach frames. A direct spawn at the doors still gets
     // the complete entrance on its first visible frame.
     if(!kit){kit=build();if(near.d>24)return}
     if(near.d>24){if(!kit.primed)kit.show(null,near,true);return}
     return kit.show(null,near)
   }
   lastNear=time;
   return (kit||(kit=build())).show(s,s)
 }
 function clear(){
   if(kit){kit.clear();kit=null}
   uniforms.metroMouth.value.set(0,0,0,0)
 }
 return {clear,peek,stats:()=>({phase:kit?.phase||0,primed:!!kit?.primed,attached:kit?.root.parent===scene})}
})();
