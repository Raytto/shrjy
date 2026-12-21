  function leisure(){
    beginGame(false,0,true);closeSheet(false);leaveLook(false);
    const g=guard, outside=[...new Set([...streetSeats.values()].flat())];
    const gym=k=>parkStops.filter(p=>p.kind===k&&p.title.includes('D4'));
    const controls=(code,down)=>window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code,bubbles:true,cancelable:true}));
    const go=p=>{
      expect(liveStop(p),'Missing '+p?.title+' at '+[p?.x,p?.z,p?.o?.dead,p?.o?.falling,p?.o?.type,p?.o?.id]);
      if(player.stool)standUp(true);
      stand(p.px,p.py??.04,p.pz,atan2(p.x-p.px,p.pz-p.z));
      player.p=-.16;cool=0;viewCamera(.2);
      expect(nearestStop()===p,'Cannot reach '+p.title+' at '+[p.px,p.pz]+' got '+nearestStop()?.title)
    };
    const use=p=>{
      go(p);draw();tap('Key'+SceneKeys.label('main','E'));stepGame(.08);
      expect(player.stool?.p===p,'Did not start '+p.title)
    };
    const leave=()=>{draw();tap('Key'+SceneKeys.label('main','E'));expect(!player.stool,'Leave with E')};
    const drive=(k,n)=>{
      const pts=gym(k);
      expect(pts.length===n,'D4 '+k+' count');
      for(const p of pts)go(p);
      use(pts[1]);const q=player.stool,shots=g.shots;
      stepGame(.73);const slow=q.speed;
      controls('Space',true);stepGame(1.15);const fast=q.speed;
      expect(fast>slow*1.75,'Hold to speed up '+k);
      stepGame(1.91);controls('Space',false);stepGame(.82);
      expect(q.speed<fast*.76&&q.done===1&&g.shots===shots&&!fireKey&&!handFire,'Release and award '+k);
      leave()
    };
    drive('tread',5);drive('spin',3);
    expect(g.fitness===2&&g.mood===2,'Two sets, two rewards');
    for(const k of ['yoga','curl']){
      expect(gym(k).length===3,'D4 '+k+' count');
      for(const p of gym(k))go(p);
      use(gym(k)[1]);
      controls('Space',true);stepGame(1.34);controls('Space',true);stepGame(1.28);
      const q=player.stool;
      expect(q.effort===1,'A held key cannot farm reps');
      controls('Space',false);tap('Space');stepGame(1.04);tap('Space');stepGame(1.04);
      expect(q.effort===0&&q.done===1&&!q.stroke,'Three presses complete one set '+k);
      leave()
    }
    expect(g.fitness===4&&g.mood===4,'Fitness and mood persistent');
    const rest=gym('bench').find(p=>p.recline),couch=gym('bench').find(p=>p.sofa);
    g.hp=g.maxHP-18;
    use(rest);stepGame(2.14);
    expect(g.mood===5&&g.fitness===4&&g.hp>=g.maxHP-12,'Recliner rest');
    leave();use(couch);controls('KeyW',true);stepGame(.09);controls('KeyW',false);
    expect(!player.stool,'Stand up by walking');
    const list=k=>outside.filter(p=>p.kind===k).sort((a,b)=>hypot(a.x+165,a.z-192)-hypot(b.x+165,b.z-192));
    const seats=list('bench'),water=list('vending'),bins=list('bin');
    expect(seats.length>620&&water.length>=90&&bins.length>=145,'Usable street furniture');
    for(const p of [...water,...bins.filter(p=>p.o.ow)])go(p);
    use(seats[0]);expect(player.stool.mode==='bench','Street bench');leave();
    const coins=Mahjong.money(g);
    use(gym('vending')[0]);expect(Mahjong.money(g)===coins-2,'Bottle reserve');leave();
    expect(Mahjong.money(g)===coins&&!g.energy&&!Leisure.loose(),'Early cancellation refunds');
    const buy=water[0];
    use(buy);stepGame(1.51);
    expect(g.energy===1&&Mahjong.money(g)===coins-2&&!Leisure.loose(),'Drink in hand');
    stepGame(2.07);
    expect(!player.stool&&Leisure.loose()===1&&nearestStop()?.kind==='empty','Bottle lands and has priority');
    draw();tap('Key'+SceneKeys.label('main','E'));stepGame(.03);
    expect(g.emptyBottles===1&&!Leisure.loose(),'Pick up once');
    go(bins[0]);draw();tap('KeyE');tap('KeyE');
    expect(!g.emptyBottles&&Mahjong.money(g)===coins-1,'One return, no duplication');
    // A normal wave remains live while the player uses city activities.
    go(gym('tread')[2]);acceptChallenge(true);
    const mob=spawnMob('pup',player.x+15,player.z+5);
    expect(playing(g)&&monsters.includes(mob)&&!mob.dead,'Wave with a real creature');
    draw();tap('KeyE');stepGame(.09);
    expect(player.stool?.mode==='tread'&&playing(g),'Exercise in active wave');leave();
    const court=courts.find(c=>c.hoops.some(h=>!h.pole.dead));
    stand(court.x,.05,court.z);cool=0;draw();
    expect(activeCourt()===court&&stationPrompt().includes('开球'),'Basketball hint during wave');
    controls('KeyE',true);stepGame(.51);controls('KeyE',false);
    expect(shootout?.b&&shootout.tries===1&&playing(g),'Release shot during wave');
    shotReset();stand(-242,.05,340,PI);cool=0;draw();
    expect(nearestStop()?.kind==='fish'&&stationPrompt().includes('钓鱼'),'Shore and hint during wave');
    tap('KeyE');expect(gate==='angling'&&playing(g)&&!mob.dead,'Start fishing during wave');
    tap('Escape');expect(!gate&&playing(g),'Back to same wave');
    return {seats:seats.length,water:water.length,bins:bins.length,sets:g.fitness,energy:g.energy}
  }
