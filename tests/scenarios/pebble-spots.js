// Use real ground paint and the same structure failure/compaction as play.
function pebblespots(){
  const start=()=>{stand(-122.00569335,0,75.68148354);player.p=-.69;sim+=.15;draw()};
  start();
  const grass=nearestStop(),visible=()=>!$('streetAction').hidden&&$('streetAction').dataset.action==='main';
  expect(grass?.kind==='pebble'&&!grass.rubble&&visible()&&stationLabel()==='抓石子','D3 grass prompt '+stationPrompt());
  const list=PebbleSpots.around(),id=list.find(p=>blip(p,grass)<.05)?.key;
  expect(Number.isFinite(id)&&list.every(p=>p.rocks.length>=5&&p.rocks.length<=8&&!overWater(p.x,p.z)&&!ranStep(p.x,p.z)&&
    !CDRoads.onRoad(p.x,p.z)&&abs(p.y-floorAt(p.x,p.y,p.z,.2))<.03),'Invalid lawn or count');
  expect(!list.some(p=>abs(p.x+161.42319)<.05&&abs(p.z-210.01477)<.05),'D4 paved plaza passed lawn check');
  const stock=()=>[rubble.length,houses.length,RubbleNet.stats().sites,RubbleNet.stats().volume].join(',');
  const before=stock();
  const listener={x:grass.x-.96,y:grass.y,z:grass.z+.12,id:713};
  crowd.push(listener);
  expect(PebbleSpots.react('good',grass)?.length>0,'Bystander did not acknowledge first catch');
  tap('KeyE');expect(PebbleGame.active(),'KeyE did not enter from D3');
  expect(!$('pbVoice').hidden&&$('pbVoice').textContent.trim(),'No caption in close-up');
  crowd.pop();
  expect(!PebbleSpots.near(),'Entry offered during the round');
  PebbleGame.step(.06);draw();tap('Escape');start();
  expect(!PebbleGame.active()&&visible()&&stock()===before&&PebbleSpots.around().some(p=>p.key===id),'Leaving changed the pile');
  click($('streetAction'));expect(PebbleGame.active(),'Touch offer did not enter');
  PebbleGame.leave();start();
  player.a=PI;expect(!PebbleSpots.near(),'Behind player');player.a=0;
  for(const key of ['ground','fly','swim']){
    player[key]=!player[key];expect(!PebbleSpots.near(),key+' invalid pose');player[key]=!player[key]
  }
  const saved=neighbor;
  neighbor={x:player.x-.5,z:player.z,rescuedDown:1};
  expect(!PebbleSpots.near(),'Rescue must take priority');
  neighbor.rescuedDown=0;player.p=0;expect(!PebbleSpots.near(),'Greeting must take priority');
  neighbor=saved;
  const tower=houses.find(b=>b.name==='环球时代中心 B 座');
  const hit=(u,y,v,r)=>{const [x,z]=worldPair(tower,u,v);strain(V(x,y,z),r,14.3,false);Interior.flush()};
  function settle(){
    for(let i=0;i<160;i++){
      sim+=.033;Interior.flush();updateFalls(.033);runDebris(.033);runEffects(.033);RubbleNet.tick(.033)
    }
  }
  const [X,Z]=worldPair(tower,0,26);
  stand(X,0,Z);player.p=-.64;draw();
  hit(0,7.6,20.2,6.36);settle();hit(11,3,13.6,8.2);hit(-2.6,2,15,8.2);settle();
  expect(!tower.active&&RubbleNet.any,'Building did not fall');
  let site;
  for(let j=0;j<104&&!site;j++){
    const a=j/104*TAU;
    for(let d=37;d>=3;d-=.72){
      const x=tower.x-sin(a)*d,z=tower.z+cos(a)*d,y=floorAt(x,.09,z,.29);
      if(abs(y)>.17)continue;
      stand(x,y,z,a);player.p=-.64;
      const p=nearestStop();
      if(p?.rubble&&RubbleNet.surface(x+2.4*sin(a),z-2.4*cos(a),y,y,true)>y+.066){site=p;break}
    }
  }
  expect(site&&abs(site.y-player.y)<.03&&abs(hypot(site.x-site.px,site.z-site.pz)-.74)<.001,'No adjacent flat building site');
  draw();expect(visible()&&stationPrompt().includes('倒楼碎石'),'Rubble prompt');
  const volume=stock();
  click($('streetAction'));expect(PebbleGame.active(),'Did not enter rubble game');
  PebbleGame.leave();expect(stock()===volume&&!PebbleGame.active(),'Changed the actual debris');
  return {grass:id,rubbleX:site.x,rubbleZ:site.z,cells:RubbleNet.stats().cells}
}
