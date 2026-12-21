  function comfort(){
    beginGame(false,0,true);closeSheet(false);leaveLook(false);
    const mode=modeCam,clock=sim,realTime=now,oldGuard=guard;
    const samples=[];
    try{
      guard=null;modeCam=0;shaking=kick=stun=0;
      for(const rate of [30,60,120]){
         const t=1/rate,x=avenueX(-955)+7.9,z=-955;
         vehicle=null;stand(x,groundAt(x,z),z);
         player.gait=null;walkingView.reset();camera.fov=64;
         sim=now=1;pressed.clear();pressed.add('KeyW');pressed.add('ShiftLeft');
         let low=1e3,high=-1e3;
         for(let i=0;i<rate*5;i++){
            sim=now=1+(i+1)*t;controlHero(t);viewCamera(t);
            if(i>=rate){
               const eye=camera.position.y-player.y;
               low=min(low,eye);high=max(high,eye)
            }
         }
         const travel=hypot(player.x-x,player.z-z);
         expect(abs(travel-28.05)<.18&&player.gait?.strikes>=18&&player.gait.strikes<=22,'Camera damping changed the running pace');
         expect(high-low<.009&&abs((high+low)*.5-1.727)<.005,'Foot strike in the running camera');
         pressed.delete('ShiftLeft');
         const c=vehicle={rig:true,support:2,wyrm:true,x:-108,y:246,z:-3199,a:PI,sp:0,
           turn:0,trip:0,locked:0,hull:232,hullMax:232,drawIn:sim-15,airMix:1,fireEnd:-1,
           body:{mount:true,ridden:true,height:DragonArt.flightSize,phase:1}};
         const s=RigRide.mount(c,true);
         driveCam=player.a=PI;player.p=-.19;
         let peak=c.y,base=c.y,descent=0,strokes=0,lifting=0,lag=0,peakLag=0;
         const next=()=>{
            sim=now=now+t;RigRide.update(c,t);
            if(s.wing?.pulse)strokes++;
            Firefriend.update(c,t);Firefriend.lens(c,t);
            const offset=camera.position.y-c.y;
            if(lag)peakLag=max(peakLag,abs(offset-lag));lag=offset
         };
         for(let i=0;i<rate*15;i++){
            next();
            if(i<rate)continue;
            if(c.body.flight.glide>.93&&c.vy<-.52)descent++;
            if(c.body.flight.glide<.18&&c.vy>4)lifting++;
            peak=max(peak,c.y);base=min(base,c.y)
         }
         const gap=peak-base;
         expect(abs(c.sp-78)<.05&&strokes===3,'Cruise speed or cadence '+[rate,c.sp,strokes]);
         expect(gap>3.35&&gap<5.45&&descent>7*rate&&lifting>.41*rate,'Cruise needs a distinct lift and glide '+[gap,descent,lifting]);
         expect(abs(c.body.flight.at-s.wing.at)<1e-6,'Art and lift out of phase');
         pressed.add('KeyC');const y=c.y;
         for(let i=0;i<2*rate;i++)next();
         expect(c.sp>137&&c.sp<=138&&y-c.y>9&&y-c.y<12,'Manual glide');
         pressed.delete('KeyC');pressed.add('Space');
         for(let i=0;i<rate;i++)next();
         expect(!s.wing.coast&&c.vy>8,'User climb suppressed by cruise');
         expect(peakLag<12.8*t,'Sudden camera displacement relative to the rider '+peakLag);
         samples.push({rate,travel,bob:high-low,gap,strokes,peakLag})
      }
      return samples
    }finally{
      pressed.clear();vehicle=null;guard=oldGuard;modeCam=mode;sim=clock;now=realTime;
      beginGame(false,0,true);closeSheet(false);leaveLook(false)
    }
  }
