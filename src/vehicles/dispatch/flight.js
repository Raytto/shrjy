 function conflict(c,x,y,z,jet,si,co,far){
    const lift=jet?.208:.312;
    let hit=obAt(x,y-lift,z,jet?1.197:1.266,jet?1.574:2.34,.166);
    if(!hit&&far){
       const nose=c.sp>=0?(jet?2.649:1.748):(jet?-2.231:-3.22);
       hit=obAt(x+si*nose,y+.038,z-co*nose,.657,jet?.93:1.463,.061);
       if(!hit&&jet)for(let k of [-1,1]){
           hit=obAt(x+co*k*2.62-si*.6,y+.208,z+si*k*2.62+co*.6,.705,.918,.11);
           if(hit)break
       }
    }
    return hit||(!c.wyrm&&trafficAt(c,x,y,z,si,co))
 }
 function sky(c,s,t,gas,steer,up,down,boost,jet){
    motion(c,s,t,gas,up,down,boost,jet);
    const v=abs(c.sp),height=heel(c.support),was=s.ground,heli=helicopter(c);
    heading(c,s,t,steer,false,jet,v);
    const si=sin(c.a),co=cos(c.a);
    const dx=(si*c.sp+co*s.slide)*t,dz=(-co*c.sp+si*s.slide)*t;
    let x=clamp(c.x+dx,CDTerrain.left+1.86,CDTerrain.right-1.86),z=clamp(c.z+dz,CDTerrain.top+1.86,CDTerrain.bottom-1.86);
    if(abs(x-c.x-dx)+abs(z-c.z-dz)>.001){
       c.sp*=.64;s.slide*=.64;
       if(!s.tip){toast('城市边缘 · 请转向',1.33);s.tip=2.57}
    }
    const parking=guideToPad(c,s,x,z,t,down,up);
    if(parking){x=parking.X;z=parking.Z}
    let floor=support(x,z,c.y+.117);
    let gap=c.y-floor-height;
    if(s.ground&&gap>.678){
       s.settling=s.roof&&v<.9&&!c.wyrm;
       s.ground=false;s.raise=-1
    }
    // Only a parked, unsupported craft follows the lost floor. A deliberate
    // hover remains a hover, and throttle or climb cancels the descent.
    if(s.settling){
       if(up||abs(gas)>.06)s.settling=false;
       else down=true
    }
    const skim=surface.wet&&!s.auto&&v>7&&!s.ground;
    const low=skim?.81+.087*sin(sim*3.4+c.trip*.05):0;
    let rise=0;
    if(!s.ground){
       // A travelling dragon can sail down gently. Hover descent, fast dives
       // and automatic landings keep the full vertical range.
       const dive=c.wyrm&&down&&isDown('ShiftLeft','ShiftRight','turbo');
       const sail=c.wyrm&&down&&!dive&&!s.auto&&c.sp>0?clamp((c.sp-4)/14)*clamp((gap-1)/5):0;
       const vert=c.wyrm?mix(18,5.7,sail):jet?(down?20.8:24.7):down?15.3:18.4;
       const racing=guard?.free&&guard.ringIndex<12&&surface.wet&&z>=seaStart;
       // Release descent at the top of a sea gate and settle within the ring.
       if(!racing||up||down||c.y<8.6)s.glide=false;
       else if(c.vy<-.31&&c.y>9.2&&c.y<15.4)s.glide=true;
       if(down){
          s.raise=-1;
          const brake=max(0,gap-low);
          rise=s.auto?-min(s.limit,.86+brake*2.45):-min(vert,.71+brake*2.92)
       }else if(up)rise=vert;
       else if(s.glide)rise=-clamp((c.y-8.14)*2.62,.42,vert);
       else if(s.raise>0){
          rise=clamp((s.raise-c.y)*3.64,0,c.wyrm?18:jet?16.41:12.8);
          if(s.raise<c.y+.157)s.raise=-1
       }else if(c.vy<0&&gap<1.28&&!skim)rise=-min(3,.69+gap*2.31)
    }
    if(c.wyrm){
       const cruise=!s.ground&&!down&&!up&&!s.auto&&!parking&&!s.glide&&s.raise<0&&
          c.sp>16&&gas>.08&&s.agl>3.2&&abs(rise)<.01;
       rise=wingLift(c,s,t,rise,cruise,down)
    }
    if(parking?.hold)rise=clamp((parking.y-c.y)*3.76,-8.76,4.43);
    if(!jet&&rise>0)rise*=clamp((s.spin-.031)*1.27);
    // Arrest vertical drift promptly on release; retain the soft landing flare.
    c.vy=damp(c.vy,rise,heli?(down?10.8:rise?9.3:15.6):down?8.31:6.24,t);
    if(abs(c.vy)<.014)c.vy=0;
    let y=was&&s.ground?floor+height:min(510,c.y+c.vy*t);
    if(parking?.hold)y=max(y,min(c.y,parking.y));
    const impact=max(0,-c.vy),touch=y<=floor+height+.012&&gap>-.336;
    if(gap>-.336)y=max(y,floor+height+low);
    if(y>=510&&c.vy>0)c.vy=0;
    let hit=gap<-.336?terrainSolid:conflict(c,x,y,z,jet,si,co,v>.56||c.vy<-.125);
    if(hit){
       feedback(c,s,hit,t,v,x,y,z);if(vehicle!==c)return;
       x=c.x;z=c.z;c.sp*=v>3?.423:.17;s.slide*=.26;
       floor=support(x,z,c.y+.133);
       let yy=clamp(y,floor+height,510);
       if(conflict(c,x,yy,z,jet,si,co,false)){yy=c.y;c.vy=0}
       if(!s.ground&&!s.auto&&!down&&yy>=c.y-.02&&v>1.2)s.raise=max(s.raise,c.y+2.08);
       y=yy
    }else s.blocked=0;
    c.x=x;c.z=z;c.y=y;
    s.floor=floor;s.roof=surface.roof;s.wet=surface.wet;
    s.agl=max(0,y-floor-height);
    if(!s.ground&&s.agl<=.014&&c.vy<=0&&!skim&&!parking?.hold&&(touch||down))touchdown(c,s,impact,jet);
    if(s.ground){c.vy=0;c.y=s.floor+height;s.agl=0}
    s.gear=damp(s.gear,s.wet&&jet?0:clamp((5.62-s.agl)*.274),8.02,t);
    const side=parking?.hold?clamp((parking.x-c.x)*co+(parking.z-c.z)*si,-1,1)*.147:0;
    const bank=clamp(s.turn*(jet?.718:heli?.523:.589)+side,-1,1);
    const sway=clamp(s.agl*.464);
    const moving=clamp(abs(c.sp)/(jet?67:16));
    s.bank=damp(s.bank,bank,7.2,t);
    let pitch=jet?sway*(.023+.009*moving+.295*clamp(c.vy/22,-1,1))+.034*s.load:
       sway*(-.12*clamp(c.sp/16,-1,1)-.089*s.load+.029*c.vy*.1+.008*sin(sim*2.43));
    if(heli)pitch=sway*(-.174*clamp(c.sp/33,-1,1)-.103*s.load+.048*clamp(c.vy/18,-1,1)+.005*sin(sim*2.43));
    let roll=-s.bank*(jet?.368+.417*moving:heli?.078+.239*clamp(abs(c.sp)/28):.201)*sway;
    if(s.wet&&z>=seaStart&&s.agl<.94){
       // After splashdown the runners follow the local water slope, easing out
       // before the craft reaches its low-pass height. No camera shake applied.
       const k=1-s.agl/.94;
       pitch+=k*clamp((sea(x+si*1.51,z-co*1.51,floor)-sea(x-si*1.51,z+co*1.51,floor))/3.02,-.039,.039);
       roll+=k*clamp((sea(x+co,z+si,floor)-sea(x-co,z-si,floor))*.5,-.047,.047)
    }
    c.pitch=damp(c.pitch,pitch-.035*s.bump,jet?5.27:6.26,t);
    c.roll=damp(c.roll,roll,jet?5.52:6.81,t);
    s.stage=s.ground?v>1?'taxi':'park':s.agl<1.1&&skim?'skim':c.vy>.17?'climb':c.vy<-.17?'sink':'air'
 }
