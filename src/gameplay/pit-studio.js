// A still photograph of the actual game model. Share the main renderer and
// geometry. Draw only when the selected car or viewing angle changes.
const PitStudio=(()=>{
 const w=560,h=270,pixels=new Uint8Array(w*h*4),cache=new Map();
 let angle=0,target,livery=0;
 const paints=[[0x05d6c6,'碧潮','Lagoon'],[0xfe3844,'熔岩','Lava'],[0xffcb19,'向阳','Sun'],[0xf7f7fa,'冰川','Ice'],[0x3c61fb,'深蓝','Cobalt'],[0xa970e8,'紫电','Violet']];
 function palette(){
    const f=drivingProfiles[22];
    const paintName=i=>words(paints[i][1],paints[i][2]);
    return '<div class="pitFormula">'+act('ride22','<span>F1　/　'+f.kg+' kg</span><span>'+f.limit+' rpm</span>')+
      '<div class="pitColours"><div>'+words('车身涂装','Livery')+'　<b>'+paintName(livery)+'</b></div><div>'+
      paints.map(([col],i)=>'<button type="button" aria-label="'+paintName(i)+'" aria-pressed="'+(i===livery)+'" data-cup="paint'+i+'" style="--hue:#'+col.toString(16).padStart(6,'0')+'"></button>').join('')+'</div></div></div>'
 }
 function select(i){if(paints[i])livery=i}
 function apply(c){if(c.style===22)c.color=paints[livery][0];return c}
 const studio=new T.Scene(),lens=new T.OrthographicCamera(-1,1,1,-1,.03,32);
 const swatch=id=>id===22?paints[livery][0]:drivingProfiles[id].color??[0x326493,0xffbe32,0xe62e32,0xdb7b34][id]??0x5ab6bc;
 function capture(id){
    const key=id*32+angle+(id===22?livery*4:0);
    if(cache.has(key))return cache.get(key);
    const f=drivingProfiles[id],Y=632;
    const c={style:id,def:f,x:0,y:Y,z:0,a:0,sp:0,steer:0,turn:0,spinSteer:0,heave:0,brakePitch:0,
      pitch:0,roll:0,slip:0,susp:[0,0,0,0],door:0,hull:f.hull,hullMax:f.hull,color:swatch(id),trip:0,tyrePhase:0,
      light:1,grounded:true,brake:0,wobble:0,soak:0,studio:true};
    const counts=moving.map(o=>o.mesh.count);
    const before=renderer.getRenderTarget(),alpha=renderer.getClearAlpha(),background=renderer.getClearColor(new T.Color()).clone();
    const origin=camera.position.clone(),ambient=uniforms.cycle.value.clone(),eye=uniforms.eye.value.clone(),auto=renderer.autoClear;
    const x=[-.824,-1.54,-2.263][angle],height=f.motorbike?f.h*.477:f.kart?.482:f.h*.472;
    const span=max(f.d*abs(sin(x))+f.w*abs(cos(x)),f.h*2.22+f.d*.35)*(f.motorbike?1.025:1.066);
    lens.left=-span*.5;lens.right=span*.5;lens.top=h/w*span*.5;lens.bottom=-lens.top;
    lens.position.set(9*sin(x),Y+height+(angle===1?.682:f.open?2.806:1.719),-9*cos(x));
    lens.lookAt(0,Y+height,0);lens.updateProjectionMatrix();
    try{
       // MSAA is confined to this small, on-demand still. Never
       // increase the live scene's pixel ratio or number of passes.
       target??=new T.WebGLRenderTarget(w,h,{minFilter:T.LinearFilter,magFilter:T.LinearFilter,
          samples:Math.min(renderer.capabilities.maxSamples||0,touchUI?2:4)});
       uniforms.cycle.value.set(1,0,0,0);uniforms.eye.value.copy(lens.position);
       camera.position.copy(lens.position);
       // Keep all live instances in place. New previews are appended well
       // above the city and clipped by a short camera far plane.
       carMesh(c);
       for(let i=0;i<moving.length;i++){
          const b=moving[i];
          if(b.mesh.count<=(counts[i]||0))continue;
          b.flush();studio.children.push(b.mesh)
       }
       renderer.autoClear=false;renderer.setRenderTarget(target);
       renderer.setClearColor(0x000000,0);renderer.clear(true,true,true);renderer.render(studio,lens);
       renderer.readRenderTargetPixels(target,0,0,w,h,pixels)
    }finally{
       renderer.setRenderTarget(before);renderer.setClearColor(background,alpha);renderer.autoClear=auto;
       camera.position.copy(origin);uniforms.eye.value.copy(eye);uniforms.cycle.value.copy(ambient);
       studio.children.length=0;
       for(let i=0;i<moving.length;i++)moving[i].mesh.count=counts[i]||0
    }
    const image=new ImageData(w,h),data=image.data;
    for(let i=0;i<h;i++)data.set(pixels.subarray(i*w*4,(i+1)*w*4),(h-i-1)*w*4);
    cache.set(key,image);
    if(cache.size>6)cache.delete(cache.keys().next().value);
    return image
 }
 function paint(id,turn=false){
    const box=$('pitPreview');if(!box)return;
    if(turn)angle=(angle+1)%3;
    const ctx=box.getContext('2d');
    ctx.putImageData(capture(id),0,0);
    const btn=box.parentElement;
    btn.dataset.angle=angle;
    btn.setAttribute('aria-label',words('切换展示角度','Change view'));
    btn.querySelector('em').textContent=words(['前侧','侧面','后侧'][angle],['Front','Side','Rear'][angle])+'　↻'
 }
 const notes={
   0:['直六旅行车 · 弯中收放油门调整车尾','Straight-six estate · balanced handling'],
   1:['混动出租车 · 平顺起步，入弯先收油','Hybrid cab · lift before turning in'],
   2:['后置水平对置六缸 · 后轮起步抓地强','Rear flat-six · strong launch traction'],
   3:['双排皮卡 · 后轴轻，滑地小心给油','Pickup · easy on the throttle in rain'],
   4:['短前悬越野 · 长行程悬挂可慢爬花坛','Trail 4×4 · long-travel suspension'],
   5:['中置 V12 · 高转速，四驱出弯','Mid V12 · high revs and corner exit grip'],
   6:['W16 四驱 · 直线极速，制动翼联动','W16 · high top speed and active aero'],
   7:['性能 SUV · 强劲四驱，重刹前倾','Sport SUV · punchy with a higher centre of gravity'],
   20:['高转直四 · 轻盈倾侧，弯前降挡','Inline four · light and quick to bank'],
   21:['巡航双缸 · 低转发力，长轴距','Twin cruiser · low revs and a long wheelbase'],
   22:['单座方程式 · 高速下压力强，低挡轻给油','Single-seater · speed builds downforce'],
   23:['竞速直驱 · 后轴连动，窄弯利落','Direct drive · quick turn-in and live axle'],
   24:['长轴行政轿车 · 直六与细密九挡','Executive six · smooth nine-speed'],
   25:['长车头 V12 · 后驱与柔软悬挂','Long-bonnet V12 · soft ride and rear drive'],
   26:['四电机越野 · 低速攀坎，稳重缓震','Quad-motor 4×4 · settles over kerbs'],
   27:['单电机轿车 · 松电门回收减速','Single motor · lift-off regeneration'],
   28:['双电机轿跑 · 起步扭矩大，低重心','Dual motors · instant torque and low centre of gravity'],
   29:['中置 V8 · 后驱短轴，油门控制车尾','Mid V8 · short wheelbase and agile tail'],
   30:['流线 MPV · 安静，长轴距，缓回弹','Electric MPV · quiet and softly sprung'],
   31:['双色长轴轿车 · 柔顺换挡，动力充足','Two-tone limousine · gentle shifts'],
   32:['电动直驱 · 即时扭矩，收油即减速','Electric · instant torque and regeneration'],
   33:['俱乐部入门车 · 线性油门，易于控弯','Club kart · gentle and predictable'],
   41:['轻型踏板 · 窄弯轻松掉头','Touring scooter · nimble in tight turns'],
   42:['重型巡航 · 低沉双缸，长轴距','Heavy cruiser · deep twin and long wheelbase'],
   43:['双缸街车 · 中段提速，快速变向','Street twin · midrange punch and quick turn-in'],
   44:['三缸仿赛 · 轻量车身，赛道定风翼','Track triple · light chassis and aero wings'],
   45:['跨界踏板 · 长行程减震，可装全地形胎','ADV scooter · long travel and optional all-terrain tyres'],
   46:['V4 仿赛 · 高转快排，双层定风翼','V4 superbike · quickshifter and biplane wings'],
   40:['轻量后驱 · 轻拉手刹，反打收尾','Light RWD · tap the handbrake, then countersteer'],
   48:['纯电双座无方向盘 Robotaxi · 蝴蝶门与全城自动驾驶','Driverless electric robotaxi · butterfly doors and autonomous cruising']
 };
 function panel(id){
   const f=drivingProfiles[id];
   return '<div class="pitStudio"><button type="button" data-cup="rotate"><canvas width="'+w+'" height="'+h+'" id="pitPreview"></canvas><em></em></button>'+
      '<div><strong>'+UI.text(trimName(id))+'</strong><span>'+specText(id)+'</span><small>'+words(...notes[id])+'</small></div></div>'
 }
 return {panel,paint,swatch,select,palette,apply}
})();
