// 9:16 portrait developer QA. No recorder, release inclusion or automatic play.
// Inject after test.js, inside the game closure on a frozen, private QA copy.
window.rdxFlyVertical=(()=>{
 // key, class, berth x/z, steer first tick/duration (+right), in, length, light
 const cuts=[
   ['wake',1,20,1896,228,-10,2.5,5.2,15.4],
   ['arch',1,20,1896,228,-10,12.5,5.5,14.65],
   ['lift',2,-125,1865,176,-22,.4,5.5,16.65],
   ['fan',2,-125,1865,176,-22,19.7,5.4,16.1],
   ['skim',3,99,1708,136,-90,12.2,5.6,14.65],
   ['d4',3,99,1708,214,84,29.7,7.2,15.6],
   ['landing',2,-125,1865,52,6,11.7,5,16.5],
   ['pilot',3,99,1708,214,84,1.1,5.6,16.62],
   ['flyby',3,99,1708,214,84,32.4,8,14.72],
   ['axis',3,99,1708,844,84,34.3,10,16.38],
   ['skyline',3,99,1708,1009,84,109.8,8.9,9.45]
 ];
 let cut,id,car,at,inTick,offset;
 const progress=(a,b,t)=>{const n=clamp((t-a)/(b-a));return n*n*(3-2*n)};
 function start(which=0,opt={}){
    id=typeof which==='number'?which:cuts.findIndex(c=>c[0]===which);
    cut=cuts[id];if(!cut)throw Error('unknown shot');
    const [name,model,x,z,,,from,duration,hour]=cut;
    at=0;offset=-1;inTick=round(60*(opt.from??from));
    const eye=opt.cab??(name==='pilot');
    capturing=true;denied=true;pressed.clear();pad.x=pad.y=0;mutedUI=true;
    qa.start();armed=true;freeCursor=false;gate='';director=viewer=null;touchUI=false;
    setHour(opt.hour??hour,true);if(typeof BasinRain!=='undefined')BasinRain.choose(opt.weather??1);adjustBudget(opt.tier??4,'take');syncUI();
    car=parkedRigs.find(r=>r.support===model&&hypot(r.x-x,r.z-z)<2);
    if(!car)throw Error('berth changed '+x+', '+z);
    const a=car.a,px=car.x-sin(a)*3.91,pz=car.z+cos(a)*3.91;
    Object.assign(player,{x:px,z:pz,y:terrainDeck(px,pz)+.08,a,p:-.117,vx:0,vz:0,vy:0,swim:false,fly:false,ground:true});
    qa.run(.136);closestActors();qa.tap('KeyF');qa.run(.085);
    if(vehicle!==car)throw Error('boarding failed');
    if(eye!==!!modeCam)qa.tap('KeyX');
    mutedUI=opt.hud===false;syncUI();
    // Feed the wake history gradually during the silent lead-in.
    if(model===1)for(let i=36;i>=6;i-=6)if(inTick>=i){advance(inTick-i);display(.1)}
    advance(inTick);display(1/30);
    return [id,name,inTick/60,duration,round(car.x),round(car.z),car.hull,renderer.getContext().getError()]
 }
 function advance(target){
    const [name,k,,,first,turn]=cut,end=first+abs(turn);
    for(;at<target;at++){
       if(vehicle!==car||paused||gate)throw Error('shot interrupted '+at);
       pressed.clear();pressed.add('KeyW');pressed.add('ShiftLeft');
       if(at>=first&&at<end)pressed.add(turn<0?'KeyA':'KeyD');
       if(name==='d4'||name==='pilot'||name==='flyby'){
          if(at>=214&&at<(name==='flyby'?611:790))pressed.add('Space');
          if(name==='flyby'){
             if(at>=1770&&at<2116)pressed.add('KeyC');
             if(at>=1930)pressed.delete('ShiftLeft')
          }
       }else if(name==='axis'||name==='skyline'){
          if(at>=156&&at<(name==='axis'?527:1048))pressed.add('Space')
       }else if(name==='skim'){
          if(at>=142&&at<235)pressed.add('Space');
          if(at>=428)pressed.add('KeyC')
       }else if(name==='landing'){
          if(at<286)pressed.add('Space');
          if(at>=608)pressed.add('KeyC')
       }
       simulate(1/60);
       if((at&1)===1){
          // Only ordinary mouse yaw and pitch below. The engine computes the
          // actual camera, surface normals, collisions, wake, control and speed.
          let t=(at+1)/60,b=0,p=k===1?-.157:-.245;
          if(name==='wake'){b=.699-.771*progress(2.67,7.45,t);p=-.254-.195*progress(2.64,6.67,t)}
          if(name==='lift'){b=-.62+.621*progress(.71,5.7,t);p=-.286}
          if(name==='fan'){p=-.233;b=.186-.199*progress(19.75,24.14,t)}
          if(name==='skim'){p=-.146;b=-.033}
          if(name==='d4'){
             p=-.398-.796*progress(29.7,36.63,t);
             b=.171*(1-progress(30.22,35.32,t))
          }
          if(name==='flyby'){
             p=-.236-.243*progress(33.3,36.75,t)-.34*progress(36.74,37.9,t)+.61*progress(37.94,39.9,t);
             b=-.035-.597*progress(34.86,37.63,t)+.701*progress(37.64,40.4,t)
          }
          if(name==='axis'){
             p=-.26+.176*progress(34.8,38.96,t)-.3*progress(40.6,44.3,t);
             b=.039+.884*progress(37.6,41.84,t)-.84*progress(41.92,44.43,t)
          }
          if(name==='skyline'){
             p=-.366-.226*progress(110.2,117.9,t);
             b=-.425-.961*progress(110.28,118.2,t)
          }
          if(name==='landing'){p=-.353;b=-.643*progress(11.85,16.1,t)}
          if(modeCam&&name!=='flyby'&&name!=='d4')p=k===1?-.077:-.08;
          driveCam=car.a+b;player.a=driveCam;player.p=p;viewCamera(1/30)
       }
    }
    pressed.clear()
 }
 function frame(index){
    if(!car||!Number.isInteger(index)||index<offset||index<0)throw Error('call start then frame in ascending order');
    offset=index;advance(inTick+index*2);display(1/30);
    return [id,index,+(at/60).toFixed(3),+car.x.toFixed(2),+car.y.toFixed(2),+car.z.toFixed(2),car.hull,renderer.getContext().getError()]
 }
 return {cuts,start,frame}
})();
