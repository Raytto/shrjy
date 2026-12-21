// Ground markers share the live interaction anchors. One instanced draw, no
// collision, no shadow or reflection pass, and no independently ticking state.
const InteractFX=(()=>{
 const batch=new Batch(new T.PlaneGeometry(1,1),10,true,false,false,new T.ShaderMaterial({
   uniforms:{clock:uniforms.clock},transparent:true,depthTest:true,depthWrite:false,
   polygonOffset:true,polygonOffsetUnits:-2,side:T.DoubleSide,
   vertexShader:`
    attribute vec4 detail;
    varying vec4 params;
    varying vec2 st;
    void main(){
      st=uv*2.-1.;params=detail;
      gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);
    }`,
   fragmentShader:`
    uniform float clock;
    varying vec4 params;
    varying vec2 st;
    float line(float d,float w,float aa){return 1.-smoothstep(w-aa,w+aa,abs(d));}
    void main(){
      float r=length(st);
      if(r>1.)discard;
      float t=clock*2.95+params.z;
      float a=clamp(.52*fwidth(r),.005,.097);
      float breathe=.5+.5*sin(t);
      vec3 hue=mix(vec3(.08,.95,.87),vec3(1.,.7,.17),params.y);
      vec3 white=mix(vec3(.76,1.,.96),vec3(1.,.97,.73),params.y);
      float split=smoothstep(.095,.15,min(abs(st.x),abs(st.y)));
      float band=line(r-.67,.04,a)*(.25+.75*split);
      float spread=fract(t*.15915);
      float pulse=line(r-.72-.24*spread,.022,a)*(1.-spread)*.72;
      float dotMark=line(r-.68,.076,a)*(1.-smoothstep(.03,.08,min(abs(st.x),abs(st.y))));
      float dx=abs(st.x);
      float y=st.y+.77*dx-.067*sin(t);
      float arrows=max(line(y-.245,.07,a),line(y+.017,.062,a))*(1.-smoothstep(.24,.31,dx));
      float tips=line(abs(st.x)-.51,.055,a)*(1.-smoothstep(.0,.135,abs(st.y)));
      float icon=mix(arrows,tips,params.w);
      float halo=(1.-smoothstep(.04,.19,abs(r-.67)))*.29;
      float ink=max(icon,max(band,dotMark));
      float fill=(1.-smoothstep(.66,.81,r))*.31;
      float alpha=max(fill,halo+pulse+ink)*(.86+.14*breathe);
      vec3 c=mix(vec3(.02,.115,.15),hue,min(1.,halo+pulse+band));
      c=mix(c,white,max(icon,max(dotMark,band*.65)));
      gl_FragColor=vec4(c,params.x*min(1.,alpha));
    }`
 }));
 batch.mesh.renderOrder=4;
 const mat=M(),queue=[],placed=[];
 // Yaw follows the player convention, with 0 pointing north.
 function spot(x,y,z,yaw,r,ready,alpha=1,ball=false){
   if(alpha<.015)return;
   batch.add(trs(mat,x,y+.036,z,2*r,2*r,1,-yaw,-HPI),0xffffff,alpha,ready?1:0,(x+z)*.34,ball?1:0)
 }
 function available(){
   return guard&&!guard.ended&&!paused&&!hudPause&&!gate&&!vehicle&&!director&&!viewer&&!race&&
     !player.fly&&!player.swim&&!player.stool&&!shootout&&!isPlacing(guard)
 }
 function ball(c){
   if(!available()||abs(player.y)>2.45||!c.hoops&&hypot(c.vx||0,c.vz||0)>2.8)return;
   const ready=c.hoops?activeCourt(.47)===c:c.poles?RiverSport.near()===c:nearPitchBall()?.b===c;
   const y=c.courtY??groundAt(c.x,c.z,.45);
   if(abs(y)<.5)spot(c.x,y,c.z,0,c.hoops?.96:.78,ready,clamp((34-blip(c,player))/11),true)
 }
 function offer(p,x,z,range,r,priority,face,ready=false){
   const d2=(player.x-x)**2+(player.z-z)**2;
   if(d2>range*range||!Number.isFinite(d2))return;
   const d=sqrt(d2);
   queue.push({p,x,z,r,face,ready,priority:priority-d,fade:clamp((range-d)/(range*.29))})
 }
 function collect(list){
   if(!list)return;
   for(const p of list){
     if(!liveStop(p)||abs(p.y-player.y-1)>1.67||stationCD(p)>0)continue;
     const k=p.kind,game=k==='arcade'||k==='ping'||k==='billiard',small=k==='bench'||k==='desk';
     if(typeof ArenaLoot!=='undefined'&&(k==='bench'||k==='arcade'||k==='ping'||k==='tread')){
       const d2=(p.o.x-player.x)**2+(p.o.z-player.z)**2;
       if(d2<32*32&&!ArenaLoot.hasSource(p.o))ArenaLoot.furnitureSpot(p,sqrt(d2),k==='ping'?2:1);
       continue
     }
     offer(p,p.px,p.pz,game?16:small?5.3:9.6,game?.53:small?.34:.43,game?18:small?0:7,-p.a)
   }
 }
 function draw(){
   if(!available())return;
   queue.length=placed.length=0;
   const {x,y,z}=player;
   if(D4Access.inside(x,z)||x>=-560&&x<=30&&z>=-225&&z<=285)collect(parkStops);
   collect(occupiedRoom(player)?.b?.indoorStops||guiStops);
   collect(streetSeats.get(floor(x/32)*8192+floor(z/32)));
   for(const o of Angling.tables){
     if(o.dead||o.falling||abs(y-o.y)>.91)continue;
     if(o.mahjong&&typeof ArenaLoot!=='undefined'){
       if(!ArenaLoot.hasSource(o))ArenaLoot.furnitureSpot({o,kind:'table'},hypot(x-o.x,z-o.z),2);
       continue
     }
     const a=o.face;
     offer(o,o.x+1.46*sin(a),o.z+1.46*cos(a),12,.52,17,-a)
   }
   if(abs(y)<1.2){
     const e=MetroMap.nearest(player);
     if(e.i>=0&&e.d<16){
       const exit=MetroMap.stops[e.i].exits[e.j];
       offer(exit,exit.x,exit.z,16,.74,12,exit.a,e.d<4.26)
     }
   }
   if(!queue.length)return;
   const focus=nearestStop();
   for(const m of queue)if(focus&&(m.p===focus||m.p===focus.o)){m.ready=true;m.priority+=40}
   queue.sort((a,b)=>b.priority-a.priority);
   for(const m of queue){
     if(placed.length===6||batch.mesh.count>=batch.cap)break;
     const {x:X,z:Z,r}=m;
     if(placed.some(o=>(o.x-X)**2+(o.z-Z)**2<(o.r+r+.11)**2))continue;
     const floorY=floorAt(X,y+.015,Z,.065);
     if(abs(floorY-y)>.56||!Number.isFinite(floorY))continue;
     spot(X,floorY,Z,m.face,r,m.ready,m.fade);
     placed.push(m)
   }
 }
 return {draw,spot,ball}
})();
