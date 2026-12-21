// Enter through each actual entrance and walk up and down, without teleporting indoors.
  function playAtStation(p){
    const pool=p.kind==='billiard',a=player.a;
    player.a=atan2(p.x-player.x,player.z-p.z);
    const spot=nearestStop();
    expect(spot===p,'Wrong table at '+p.title+' '+[spot?.title,player.x,player.y,player.z]);
    streetKey(true);
    if(!pool){
      expect(gate==='tennis'&&$('tcSolo')&&!$('clubCanvas'),'Cannot open '+p.title);
      click(point($('tcSolo')).el);
      $('tcHit').click();
      for(let i=0;i<32;i++)Tennis.step(1/60,false);
      expect(Tennis.state().s.table&&Tennis.state().s.hits===1,'No serve '+p.title);
      click(point($('tcExit')).el);
      expect(!gate&&!paused,'Stuck at '+p.title);player.a=a;return
    }
    expect(gate==='club'&&$('clubGo').textContent==='出杆','Cannot open '+p.title);
    click(point($('clubGo')).el);
    for(let i=0;i<8;i++)Club.step(1/60);
    expect($('clubGo').textContent==='走球中','No play '+p.title);
    click(point($('clubExit')).el);
    expect(!gate&&!paused,'Stuck at '+p.title);player.a=a
  }
  function basketballShot(d){
    // The desktop fixture leaves the cursor free after map/club overlays.
    leaveLook(false);
    const c=activeCourt();
    expect(!!c,'No active hoop '+d.name);
    streetKey(true);
    expect(shootout?.c===c,'Court interaction blocked '+d.name);
    chargeBall('KeyE');
    for(let i=0;i<50;i++)courtTick(1/60);
    releaseBall('KeyE');
    expect(shootout?.b&&shootout.tries===1,'Failed to launch '+d.name+' '+[gate,paused,hudPause,freeCursor,director,shootout?.hold]);
    for(let i=0;i<240&&shootout?.b;i++)courtTick(1/60);
    expect(shootout&&!shootout.b,'Ball never returned '+d.name);shotReset()
  }
  function walkClub(d){
    const q=SportsHalls.halls.find(s=>s.id===d.id),c=cos(q.a),s=sin(q.a);
    const tick=()=>{sim+=1/60;controlHero(1/60)};
    function go(u,v,y){
       const x=q.x+c*u+s*v,z=q.z-s*u+c*v;
       pressed.add('KeyW');
       for(let i=0;i<310;i++){
         if(hypot(x-player.x,z-player.z)<.17)break;
         player.a=atan2(x-player.x,player.z-z);
         tick()
       }
       pressed.clear();for(let i=0;i<27;i++)tick();
       expect(hypot(x-player.x,z-player.z)<.55&&abs(player.y-y)<.09,'Club inaccessible '+d.name+' to '+[u,v,y]+' at '+[player.x,player.z,player.y])
    }
    expect(q.tables.length===2&&!nearestStop(),'Invalid entrance '+d.name);
    go(0,4.29,.04);go(4.784,4.29,.04);go(4.784,-4.558,3.64);
    go(1.117,-4.558,3.64);
    for(let i=0;i<2;i++){
      const v=i?4.328:.172;
      go(1.117,v,3.64);go(-1.448,v,3.64);
      playAtStation(q.tables[i]);go(1.117,v,3.64)
    }
    go(1.117,-4.558,3.64);go(4.784,-4.558,3.64);
    go(4.784,4.29,.04);go(0,4.29,.04);go(0,8.65,0);
    go(0,4.29,.04);go(0,8.65,0)
  }
