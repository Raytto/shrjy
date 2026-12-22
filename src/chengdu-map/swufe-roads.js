// A shortened Wenjiang approach, starting at the two existing carriageways
// of Guanghua Avenue. Keep every earlier traffic handoff in its original slot.
function* swufeRoads(){
  function road(id,name,line,oneway=true,lanes=oneway?4:2){
    connect({id,name,kind:oneway?'primary':'tertiary',lanes,width:!oneway?12.4:lanes===2?7.9:15.6,
      oneway,bridge:false,tunnel:false,link:false,pts:line.map(([x,z])=>[x,z,0])},false)
  }
  const guanghua='光华大道三段',nanxun='南熏大道三段',liulang='柳浪湾北一街';
  // Branch off the outer arc of the existing two-lane turnback. Drawing
  // over its approaches would double the lane stripes and lose their taper.
  const turn=fine.get(cell(-14516,-14708)).ways.find(s=>s.r.id===30129).r.pts;
  const out=[-14586,-14717],back=[-14586,-14654];
  const northbound=[-14707,-14792],southbound=[-14729,-14792];
  const east=[-14707,-14910],west=[-14729,-14910],ne=[-14707,-15028],nw=[-14729,-15028];
  road(64000,guanghua,[turn[13],[-14553,-14715],out],true,2);
  road(64001,guanghua,[out,[-14632,-14717],[-14661,-14723],[-14685,-14739],[-14701,-14763],northbound]);
  road(64002,guanghua,[southbound,[-14718,-14739],[-14688,-14694],[-14643,-14665],back]);
  road(64003,guanghua,[back,[-14556,-14654],turn[23]],true,2);
  road(64004,nanxun,[northbound,east]);
  road(64005,nanxun,[east,ne]);
  road(64006,nanxun,[nw,west]);
  road(64007,nanxun,[west,southbound]);
  // Median openings line up with the gate and the two ends of the side
  // street. Split at all junctions so driving, taxis and foot routes agree.
  road(64008,nanxun,[east,west],false);
  road(64009,nanxun,[ne,nw],false);
  road(64010,liulang,[ne,[-14618,-15028],[-14602,-15024],[-14590,-15012],[-14586,-14996],out],false);
  road(64011,liulang,[out,back],false);
  yield
}
