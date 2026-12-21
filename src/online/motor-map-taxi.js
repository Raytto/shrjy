// The map sells the standard ride. Keep the single-use server plan as the source
// of truth: changing a pin invalidates callbacks, never submits a second order.
let mapTicket=null,mapRef=0,lastMapAt=-Infinity;
// Retain the user's pin. Only adjust the vehicle endpoint. First try
// the normal lane (which includes the entrance walk); for a blocked,
// wet or isolated destination try nearby connected streets instead.
function mapRoute(origin,d,ticket){
  const goal={x:d.tapX??d.a,z:d.tapZ??d.b};
  function clear(p){
    if(!Number.isFinite(p.y)||obAt(p.x,p.y+.11,p.z,1.02,1.96,.38))return false;
    if(overWater(p.x,p.z)&&p.y<.08&&!CDRoads.inTube(p.x,p.y,p.z))return false;
    return !cars.some(c=>c!==vehicle&&!c.dead&&abs(c.y-p.y)<2.3&&blip(c,p)<4.9)
  }
  function routed(target){
    const line=RouteLine.cab(origin,target);
    if(!line?.pts||line.pts.length<2)return;
    const pts=cabLane(line.pts);
    if(pts.length<2||blip(pts[0],origin)>119)return;
    if(clear(pts.at(-1)))return pts;
    // A vehicle or bollard at the stop should not invalidate a street.
    let left=90,step=4;
    for(let i=pts.length-2;i>=0&&left>0;i--){
      const a=pts[i],b=pts[i+1],len=blip(a,b);
      while(len>=step&&left>0){
        const f=step/len,p={x:mix(b.x,a.x,f),y:mix(b.y,a.y,f),z:mix(b.z,a.z,f)};
        if(clear(p)&&blip(origin,p)>23){
          ticket.adjusted=true;pts.length=i+1;pts.push(p);return pts
        }
        left-=4;step+=4
      }
      step-=len
    }
  }
  let pts=routed(d);
  if(pts)return pts;
  for(const p of CDTrip.cabStops(goal.x,goal.z)){
    pts=routed(p);
    if(pts){ticket.adjusted=true;ticket.curbGoal=[p.a,p.feet,p.b];return pts}
  }
}
function clearMapTicket(){
  if(mapTicket)clearTimeout(mapTicket.timer);
  mapTicket=null
}
function mapStop(ticket){
  const d=ticket?.d;
  if(!d||gate!=='map'||mapTicket!==ticket)return;
  let id=d.id;
  if(d.blocked&&ticket.quote?.stop){
    const {x,z}=ticket.quote.stop;
    const p=MapLanding.mark(x,z);
    if(!p||p.d.blocked)return;
    id=p.d.id
  }
  if(Number.isInteger(id)&&AtlasPlaces.site(id)){
    pin=id;MapLanding.save(pin);RouteLine.reset()
  }
}
function mapFare(d,cb){
  clearMapTicket();
  if(!Online.active&&Online.solo)Solo.prepare();
  const ticket=mapTicket={ref:++mapRef,street:Curb.waiting(),d,quote:null,cb(q){
    if(mapTicket!==ticket||gate!=='map')return;
    if(q&&!q.error){
      const end=q.stop||ticket.stop;
      q.valet=!!ticket.valet;q.reason=ticket.reason;q.skip=skipFee;
      q.walk=end?round(hypot(end.x-(d.tapX??d.a),end.z-(d.tapZ??d.b))):0;
      q.adjusted=!!(ticket.adjusted||d.blocked||d.swim||q.walk>=16||end&&ticket.stop&&blip(end,ticket.stop)>1);
      q.stop=end;ticket.quote=q
    }
    cb(q)
  },taxiInstead(reason){
    if(mapTicket!==ticket||gate!=='map')return;
    ticket.reason=reason;ticket.park=ticket.street;ticket.street=ticket.valet=ticket.curbGoal=null;
    ticket.timer=setTimeout(request,1)
  }};
  function request(){
    if(mapTicket!==ticket||gate!=='map')return;
    const delay=420-(performance.now()-lastMapAt);
    if(pending?.mapTicket||delay>0){
      ticket.timer=setTimeout(request,Math.max(80,delay));return
    }
    if(pending)return ticket.cb({error:'车辆服务繁忙，请再试一次'});
    if(!ticket.street&&!ticket.park&&vehicle){
      const data=mine()?.data,spec=catalog.get(data?.style);
      if(busy()||race||data?.cab||data?.valet||rideInfo?.seat>0||vehicle.motorRemote||vehicle.rig||data?.weekend||
        data?.rescue&&!data.rescue.done||DriverDesk.job||FieldNet.streetOrder)
        return ticket.cb({error:'请先结束当前行程或活动'});
      if(Online.active&&abs(vehicle.sp)>1.6)return ticket.cb({error:'停稳后可预约代驾'});
      const range=spec?.range&&!(data.fuel>0);
      if(Valet.available(data)&&spec&&!spec.flight&&data.hp&&!range&&!data.coasting&&
        !data.people.slice(1).some(Boolean)&&abs(vehicle.roll||0)<=1){
        ticket.street=vehicle;ticket.valet={map:true}
      }else{
        ticket.park=vehicle;ticket.reason=range?'range':'vehicle'
      }
    }
    lastMapAt=performance.now();
    destination(d,ticket)
  }
  ticket.timer=setTimeout(request,90);
  return ()=>{if(mapTicket===ticket)clearMapTicket()}
}
function bookMap(quote,cb){
  const reject=error=>queueMicrotask(()=>cb({error}));
  if(gate!=='map'||!quote||mapTicket?.quote!==quote)return reject('报价已变更，请重新选点');
  const {street,park,valet}=mapTicket;
  if(park&&park!==vehicle||valet&&(street!==vehicle||!Valet.available(mine()?.data))||
     street&&!valet&&Curb.waiting()!==street)return reject('行程已结束，请重新选点');
  if(!street&&(!park&&blocked()||booked()))return reject('请先结束当前行程或活动');
  if(pending)return reject('请稍后再试');
  if(!Online.active&&mapTicket.local)return Curb.start(mapTicket,cb);
  if(!ready||!Online.active&&!valet)return reject('车辆服务正在连接');
  if(valet)wait('valet',{id:quote.id,site:null,mapRef:mapTicket.ref,token:quote.token,price:quote.price});
  else wait('book',{tier:0,token:quote.token,...(street?{street:street.motorId}:{}),...(park?{park:park.motorId}:{})});
  if(pending?.cmd!==(valet?'valet':'book'))return reject('连接恢复后再试');
  pending.mapOrder=cb;
  pending.rideTicket=mapTicket
}
function mapFinish(error,reason){
  const done=pending?.mapOrder,ticket=pending?.mapTicket||pending?.rideTicket,reply=pending?.mapTicket?.cb;
  if(!done&&!reply)return false;
  pending=null;
  if(error){
    if(reason==='range'&&!done&&ticket?.valet){ticket.taxiInstead('range');return true}
    if(done&&gate!=='map')note(error);
    (done||reply)({error});
  }else if(done){
    mapStop(ticket);
    const s=mine();
    if(s?.data.cab?.street&&s.data.cab.paid){
      rememberStop(s);CityLife.taxiHello(s.c)
    }
    if(gate==='map')resumeGame();
    done({ok:true})
  }
  return true
}
function showQuote(m){
  // A late map quote must never reopen the phone or consume a newer order.
  if(m.mapRef!=null){
    const t=pending?.mapTicket;
    if(!t||t.ref!==m.mapRef)return;
    pending=null;
    const valet=m.t==='motor.valetQuote';
    if(!!t.valet!==valet)return t.cb({error:'报价已变更，请重新选点'});
    t.cb({price:valet?m.fee:m.fares[0],token:m.token,id:m.id,stop:m.stop,distance:m.distance,street:!!t.street&&!valet});
  }else if(pending?.cmd==='plan'&&!pending.mapTicket){
    pending=null;showFares(m)
  }
}
