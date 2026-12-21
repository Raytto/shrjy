  function ahead(){
    beginGame(false,0,true);closeSheet(false);leaveLook(false);guard.nextIn=240;guard.learn=false;
    const r=CDRoads.traffic,car=vehicle=addCar(player.x,player.z,0,0x127580,2,false,false);
    const sections=CDRoads.segments.filter(s=>s.k>=0&&s.k<3&&s.len>28&&!s.r.link&&s.r.oneway&&!s.inside&&
      s.r.lanes>=2&&s.z< -4800&&s.y<40&&CDTerrain.plain(s.x,s.z));
    const all=[],focus=sections.filter(s=>/三环|绕城|二环|天府大道|人民南路/.test(s.r.name));
    expect(sections.length>300&&focus.length>40,'Not enough road samples '+[sections.length,focus.length]);
    const cases=[];
    for(const n of ['三环','绕城','二环','天府大道','人民南路']){
      const group=focus.filter(s=>s.r.name.includes(n));
      for(let i=0;i<Math.min(group.length,10);i++)cases.push(group[floor(group.length*(i+.5)/10)])
    }
    for(let i=0;i<15;i++)cases.push(sections[floor(sections.length*(i+.5)/15)]);
    const profiles=[];
    try{
      for(const speed of [38,65,96]){
        let births=0,far=0,connected=0,missing=0,back=0,nearest=Infinity,maxDistance=0,front=0;
        for(const s of cases){
          r.reset();
          const a=atan2(s.co,-s.si);
          Object.assign(car,{x:s.a[0]+s.co*s.len*.5,y:s.y+s.dy*.5,z:s.a[1]+s.si*s.len*.5,a,sp:speed,slip:0});
          TrafficLead.update(car);const p=TrafficLead.local;
          expect(!!p&&p.display>=speed*4&&p.spawn>p.display+58,'Reaction horizon too short at '+speed);
          for(let j=0;j<9;j++)r.tick(.1);
          let count=0;
          for(const c of cars){
            if(c===car||!c.metroLane)continue;
            const dx=c.x-car.x,dz=c.z-car.z,d=hypot(dx,dz),u=dx*s.co+dz*s.si;
            if(abs(c.y-car.y)>max(7,d*.18))continue;
            count++;births++;nearest=min(nearest,d);maxDistance=max(maxDistance,d);
            if(u<0)back++;
            if(u>p.display-6)front++;
            if(d>p.display-6)far++;
            if(c.metroLane.s.r.name===s.r.name&&s.r.name)connected++;
            if(u>0&&d<p.display-28)all.push([s.r.id,round(d),round(p.display),speed])
          }
          if(!count)missing++;
          expect(!TrafficLead.safe(p.x-s.co*140,p.z-s.si*140,p.y),'New car behind at speed');
          expect(!TrafficLead.safe(p.x+s.co*62,p.z+s.si*62,p.y),'New car in stopping path');
        }
        expect(births>cases.length&&front>0&&back<births*.1,'No leading traffic or rear spike '+[speed,births,front,back,cases.length]);
        profiles.push({speed,samples:cases.length,births,connected,back,nearest:round(nearest),farthest:round(maxDistance),far,front,missing});
      }
      expect(!all.length,'Close births '+JSON.stringify(all.slice(0,3)));
      car.sp=-64;TrafficLead.update(car);const p=TrafficLead.local;
      expect(p.dx*sin(car.a)-p.dz*cos(car.a)<-.9,'Reversing must follow velocity, not the view');
      car.sp=8;TrafficLead.update(car);expect(!TrafficLead.local&&TrafficLead.safe(car.x,car.z,car.y),'Slow traffic should use its old radius');
      r.reset();
      Object.assign(car,{x:1322.13,y:0,z:-2338.19,a:0,sp:0});
      TrafficLead.update(car);r.tick(.05);
      const street=cars.filter(c=>c.metroLane&&!c.metroLane.s.r.oneway&&hypot(c.x-car.x,c.z-car.z)<180);
      const near=street.map(c=>[c.metroLane.s.r.name,round(c.x),round(c.z),c.metroLane.s.netIndex]);
      const against=street.find(c=>c.metroLane.s.original);
      expect(street.length>=2&&against,'Hospital traffic '+JSON.stringify(near));
      for(const c of street){
        const {s,u,side,speed}=c.metroLane;
        expect((c.z-s.a[1])*s.co-(c.x-s.a[0])*s.si>1,'Wrong side of centre line '+s.netIndex);
        r.untrack(c);
        expect(r.restore(c,s.netIndex,u,side,speed)&&c.metroLane.s===s,'Direction lost on handover')
      }
      return {range:budget.carRange,sections:sections.length,near,profiles}
    }finally{r.reset();vehicle=null;cars.splice(cars.indexOf(car),1);TrafficLead.update(player)}
  }
