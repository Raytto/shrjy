// Optional camera driver for QA / recordings, excluded from the shipped game.
// This only supplies controls. The caller must advance the normal simulation.
function rallyPilot(route,car,t=1/60,state=null,opts={}){
 if(!state){
    const memory=rallyPilot.memory||(rallyPilot.memory=new WeakMap());
    state=car&&memory.get(car)||{};if(car)memory.set(car,state)
 }
 const clear=()=>{for(const key of ['KeyW','KeyS','KeyA','KeyD','ShiftLeft'])pressed.delete(key);pad.x=pad.y=0};
 if(!route||!car||car.dead||car.rig){
    if(opts.apply!==false)clear();state.done=true;return state
 }
 const p=route.guide,N=p.length,cl=(x,a,b)=>Math.max(a,Math.min(b,x)),distance=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
 const angle=(a,b)=>Math.atan2(b[0]-a[0],a[1]-b[1]),diff=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
 const pace=cl(opts.pace??1,.43,1.6),top=(opts.top||car.def.speed*.93)*pace;
 const event=typeof race!=='undefined'&&race?.row===route&&race.car===car?race:null;
 const dy=opts.lateral??11.46,bk=opts.brake??10.7;
 if(state.path!==p||state.car!==car||state.pace!==pace||state.top!==top||state.dy!==dy||state.bk!==bk||opts.restart||state.event!==event){
    let s=route.mark,v=[];
    if(!s){s=[0];for(let j=1;j<N;j++)s.push(s[j-1]+distance(p[j],p[j-1]))}
    for(let j=0;j<N;j++){
       const a=cl(j-2,0,N-1),b=cl(j+2,0,N-1),bend=j===a||j===b?0:Math.abs(diff(angle(p[a],p[j]),angle(p[j],p[b])))*2/(s[b]-s[a]);
       const liquid=typeof coast!=='undefined'&&p[j][1]>coast-6&&bend>.003;
       v.push(Math.min(top,pace*Math.sqrt(dy/Math.max(bend,.0001)),liquid?Math.sqrt(4.8/bend):1e3))
    }
    for(let j=N-2;j>=0;j--)v[j]=Math.min(v[j],Math.sqrt(v[j+1]*v[j+1]+2*bk*(s[j+1]-s[j])));
    Object.assign(state,{path:p,car,event,pace,top,dy,bk,s,v,j:event?.k||0,elapsed:0,progress:0,done:false,idle:0,peakError:0,rewinds:event?.rewinds})
 }
 let {j,s,v}=state;
 if(event&&state.rewinds!==event.rewinds){state.rewinds=event.rewinds;j=event.k;state.idle=0;state.progress=0}
 let foot=1e5,f=0,from=Math.max(0,j-4),end=Math.min(N-2,j+17);
 if(distance([car.x,car.z],p[j])>25){from=0;end=N-2}
 for(let k=from;k<=end;k++){
    const a=p[k],b=p[k+1],x=b[0]-a[0],z=b[1]-a[1],q=cl(((car.x-a[0])*x+(car.z-a[1])*z)/(x*x+z*z||1),0,1);
    const d=Math.hypot(car.x-a[0]-x*q,car.z-a[1]-z*q);
    if(d<foot){foot=d;j=k;f=q}
 }
 const u=s[j]+(s[j+1]-s[j])*f;
 const at=d=>{
   let k=j;while(k<N-2&&s[k+1]<d)k++;
   let a=p[k],b=p[k+1],f=cl((d-s[k])/(s[k+1]-s[k]||1),0,1);
   return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]
 };
 const water=typeof coast!=='undefined'&&car.z>=coast;
 const speed=Math.max(0,car.sp),ahead=cl(2.23+(water?.41:.211)*speed+Math.min(1,foot)*.38,2.8,water?17:12.8);
 let goal=at(u+ahead),yaw=angle([car.x,car.z],goal),err=diff(car.a,yaw);
 let target=v[j]+(v[j+1]-v[j])*f;
 const remain=s[N-1]-u;
 if(Math.abs(err)>.65)target=Math.min(target,6);
 if(foot>2.74)target=Math.min(target,7.86);
 const slip=Math.atan2(car.slip||0,Math.max(3,speed*(1-.51*(car.soak||0))));
 const wheel=cl(3.84*(err-(water?.724:.414)*slip)-.12*(car.spinSteer||0),-1,1);
 const gas=target-speed,turbo=!!opts.turbo&&target>car.def.speed;
 const endPoint=route.points.at(-1),done=remain<endPoint[2]&&Math.hypot(endPoint[0]-car.x,endPoint[1]-car.z)<endPoint[2]&&(endPoint[3]==null||Math.abs(endPoint[3]-car.y)<2.7);
 let power=0;
 if(!done){
    const acc=car.def.accel*(turbo?1.34:1)*(1-.23*cl(speed/(car.def.speed*(turbo?1.34:1)),0,1));
    const drive=gas*6.7+speed*.095+Math.sin(car.roadAngle||0)*7;
    power=cl(drive/(drive<0?25.4:acc),-1,1)
 }else if(speed>.92&&opts.stop!==false)power=-1;
 if(opts.apply!==false){
    clear();if(turbo&&!done)pressed.add('ShiftLeft');
    if(opts.keyboard){
       if(!done&&gas>.031)pressed.add('KeyW');
       if(!done&&gas<-.93||done&&power<0)pressed.add('KeyS');
       if(!done&&wheel>.079)pressed.add('KeyD');
       if(!done&&wheel<-.079)pressed.add('KeyA')
    }else{pad.x=done?0:wheel;pad.y=-power}
 }
 state.idle=u>state.progress+.024?0:state.idle+t;
 state.elapsed+=t;state.j=j;state.progress=u;state.gap=foot;state.peakError=Math.max(state.peakError,foot);
 state.wheel=wheel;state.throttle=power;state.goal=goal;state.target=target;state.remaining=remain;state.done=done;return state
}
