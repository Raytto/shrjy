  // Use the actual D East traffic, river surface, suspension and checkpoint
  // controller. No initial boost, emptied roads or teleports after boarding.
  function jinjiang(){
    function run(style,z,dt){
      beginGame(false,0,true);closeSheet(false);leaveLook(false);
      setHour(14,true);skyTime.weather=0;
      Object.assign(player,{x:17.9,y:0,z,a:PI,p:-.1,fly:false,swim:false,ground:true,stool:null});
      const c=addCar(16.8,z,PI,0xfc5328,style,false,false);
      c.y=contactY(c.x,z,0);c.grounded=true;board(c);modeCam=0;
      expect(vehicle===c&&abs(c.sp)<.1,'Cannot start in D East lane');
      pad.x=0;pad.y=-1;player.a=PI;player.p=-.13;
      for(let k=0;k<8;k++)viewCamera(1/24);
      const hp=c.hull;
      let peak=0,lip=0,land=0,wet=false,partial=false,panel=false;
      for(let k=0;k<ceil(19/dt)&&!c.dead;k++){
        stepGame(dt,false);viewCamera(dt);
        if(!partial&&c.z>176){partial=FlightPark.hint(c).includes('170');draw()}
        peak=max(peak,c.y);
        if(!lip&&c.z>=293&&c.y>6&&!c.grounded)lip=c.sp;
        if(c.z>323&&c.z<370&&c.y>4&&!panel){
          draw();panel=true;
          expect(!carWater(c)&&!hullInWater(c)&&!c.grounded,'Mid-air boat mode');
          expect($('learn').hidden,'Jump panel should not sit under the lesson')
        }
        if(hullInWater(c)){wet=true;break}
        if(!land&&c.grounded&&c.z>398){land=c.z;pad.y=1}
        if(land&&c.sp<.55)break
      }
      pad.x=pad.y=0;
      const log=FlightPark.report();
      expect(log.jumps===1&&lip>0,'Failed take-off '+style+' '+[z,c.x,c.z,round(lip*3.6),c.hull]);
      if(z<0){
        expect(partial&&panel&&peak>12,'No approach or airborne display');
        expect(!wet&&land>403&&land<440&&c.hull===hp,'Unsafe landing '+[style,land,c.hull,hp]);
        expect(log.won===1&&log.long>=114&&log.finished.includes(0),'No finish after the second gate');
        expect(c.grounded&&c.sp<1&&c.z<570,'No safe run-out')
      }else expect(wet&&!land&&!log.won,'Short approach must not clear the river');
      return [style,round(lip*3.6),round(land),round(log.long*10)/10,wet]
    }
    return {car:run(5,-75,1/60),bike:run(20,-75,1/30),short:run(5,174,1/60)}
  }
  function streetMeal(){
    beginGame(false,0,true);closeSheet(false);leaveLook(false);setHour(14,true);skyTime.weather=0;
    const p=Daylife.food.find(q=>q.mealId===1),g=guard;
    g.hp=49;g.teaChips=50;
    const energy=g.energy;
    function approach(d){
      const x=p.o.x+sin(p.a)*d,z=p.o.z+cos(p.a)*d;
      Object.assign(player,{x,z,y:floorAt(x,.34,z,.32),a:-p.a,p:-.05,fly:false,swim:false,ground:true,vx:0,vy:0,vz:0});
      modeCam=0;
      for(let k=0;k<12;k++)viewCamera(.032);
      draw()
    }
    function frames(n){for(let k=0;k<n;k++){stepGame(1/60,false);viewCamera(1/60)}draw()}
    approach(6.8);frames(60);
    expect(!$('speech').hidden&&$('speech').textContent.includes('肉蛋堡'),'No cart call');
    approach(2.16);frames(24);
    expect(nearestStop()===p&&stationPrompt().includes('8 金币'),'Missing price');
    tap('KeyE');frames(34);
    const first=player.stool?.line;
    expect(first&&!$('leisureCard').hidden&&$('leisureValue').textContent.includes('%'),'No eating activity');
    expect(g.hp===49&&Mahjong.money(g)===50,'Early heal or charge');
    tap('KeyE');frames(3);
    expect(!player.stool&&g.hp===49&&Mahjong.money(g)===50,'Cancel charged');
    tap('KeyE');frames(72);
    expect(player.stool?.line&&first!==player.stool.line,'Vendor did not vary reply');
    frames(80);
    expect(!player.stool&&g.hp===69&&Mahjong.money(g)===42,'Meal did not complete once');
    expect(g.energy===energy&&$('onToasts').innerText.includes('精力 +1'),'Cosmetic energy only');
    expect(!stationPrompt().includes('来一份')&&stationCD(p)>0,'No cooldown state');
    tap('KeyE');frames(2);
    expect(!player.stool&&g.hp===69&&Mahjong.money(g)===42,'Double order');
    return {stall:p.title,cash:Mahjong.money(g),health:g.hp}
  }
