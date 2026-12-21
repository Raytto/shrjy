 // One clock drives the mount's altitude, wing joints and sound. The adult
 // dragon keeps its own flight model. Work in simulation seconds (including
 // the smaller collision steps at speed), never in display frames.
 function wingLift(c,s,t,rise,cruising,down){
    const f=s.wing||(s.wing={at:1.23,glide:0,wait:0,pulse:false,coast:false});
    const span=1.62,rest=3.18,sink=1.08;
    // Stop just after recovery, with both arms extended. A complete
    // downstroke replaces the altitude lost during one slow glide.
    const room=clamp((s.agl-3.2)/8)*clamp((509.7-c.y)/4);
    if(cruising&&!f.coast){
       f.level=c.y+clamp(c.vy*.148,-.91,1.21);
       f.wait=1.13
    }
    if(!cruising)f.wait=0;
    f.coast=cruising;
    const held=f.wait>0;
    const stretch=held||down&&c.vy<-.15&&s.agl>.38;
    f.glide=damp(f.glide,stretch?1:0,stretch?6.4:7.1,t);
    const start=f.at;
    if(held){
       f.wait=max(0,f.wait-t);
       // The tucked wrist can finish its recovery before the next beat.
       if(!f.wait)f.at=0
    }else{
       const rate=cruising?TAU/span:(3.34+1.46*clamp(rise/15)+.37*clamp(abs(c.sp)/60))*(1-.64*f.glide);
       f.at+=t*rate;
       if(f.at>=TAU){
          f.at-=TAU;
          if(cruising)f.wait=rest
       }
       if(start<2.43&&f.at>=2.43&&f.glide<.26&&s.agl>.61)f.pulse=true
    }
    const stroke=held?0:max(0,-cos(f.at-.3))**2;
    if(cruising){
       // Integral of a positive half of cos² over a period is exactly 1/4.
       // Gentle trim corrects partial cycles after a manual input. Never
       // descend automatically toward the ground, a roof or the water.
       const trim=clamp((f.level-c.y)*.08,-.22,.22);
       return room*(sink*(4*(span+rest)/span*stroke-1)+trim)
    }
    if(!down&&rise>4)return rise*(1+room*.33*(stroke-.25));
    return rise
 }
