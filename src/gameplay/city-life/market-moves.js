// A mobile event uses one reversible clock. Neighbour groups have no
// vehicle lease. Only an outgoing vendor who actually found a safe bay
// can hand his fully loaded cargo trike to the street fleet.
const MarketMoves=(()=>{
 const duration=9.68,park=3.32;
 const smooth=MarketGear.smooth,seen=new Map(),inverse=M();
 const equipped=o=>!o.fixed&&!o.parkTea&&!o.solo&&(o.vendor||o.tiles||['tent','mat','sun','work','river'].includes(o.kind));
 const clock=()=>Online.active&&Number.isFinite(Online.serverNow)?Online.serverNow*.001:sim;
 const key=o=>(o.kind==='laneCart'?'lane:':'site:')+(o.key??o.id);
 function remember(o,value){
   const id=key(o);seen.delete(id);seen.set(id,value);
   if(seen.size>256)seen.delete(seen.keys().next().value)
 }
 // A client entering an already established street sees it in progress;
 // no "arrive" message is broadcast by every observer. Slot boundaries
 // also determine the scene seed for two players with different sim ages.
 function slot(at,stage){
   const time=clock(),id=at.key;
   if(Online.active&&Number.isFinite(Online.serverNow)){
     const length=102+floor(unit(id+59)*32),offset=unit(id+41)*length;
     const cycle=floor((time+offset)/length),age=time+offset-cycle*length;
     return {online:true,stage,age,start:time-age,until:time-age+length-duration,
        spice:id+Math.imul(cycle,3571),key:id}
   }
   const recent=seen.get(key(at));
   if(recent&&recent.stage===stage&&time<recent.until+duration)return {...recent,age:time-recent.start};
   const spice=id+epoch*13+floor(sim/67)*3571;
   return {stage,start:time,age:0,until:time+62+67*unit(spice+81)+duration,spice,key:id}
 }
 function open(o,lease=null){
   if(!equipped(o)){
     if(o.lawn&&lease?.online){o.start=sim-lease.age;o.marketUntil=lease.until+duration}
     return
   }
   const time=clock();
   if(!lease){
     // Permanent shop sites follow their published business hours; a
     // customer returning to a busy counter may order immediately.
     const age=max(0,o.shiftAge??0);
     lease={start:time-age,age,until:time+360}
   }else{
     o.marketUntil=lease.until;
     o.expiry=sim+lease.until-time;
     if(!lease.online)remember(o,{...lease,kind:o.kind,tiles:o.tiles})
   }
   o.start=sim-lease.age;
   if(lease.until<=time){close(o,false,time-lease.until);return}
   if(lease.age>=duration)return;
   begin(o,false,lease.age);step(o)
 }
 function route(o,trike){
   const right=unit((o.key??o.id)+77)>.5?1:-1;
   const stop=trike?2.83:2.35,radius=trike?.73:.59;
   let best=null;
   // Scout a few metres of dry, level pavement once. Use the narrow
   // handcart when no full-width trike can fit between shop and kerb.
   for(const side of [right,-right,2,0,right*.5,-right*.5,right*1.5,-right*1.5]){
     const out=o.a+side*HPI,X=sin(out),Z=cos(out);
     let free=0;
     for(let d=stop-.5;d<=stop+5.86;d+=.8){
       const x=o.x+d*X,z=o.z+d*Z;
       if((x+165)**2+(z-191)**2<(48+radius+2.1)**2||roadOrWater(x,z)||
          o.parkLawn&&!CDPlaces.parkLawn(x,z,radius)||
          obAt(x,o.y+.1,z,radius,1.87,.08)||abs(floorAt(x,.34,z,.14)-o.y)>.16)break;
       free=d
     }
     const span=min(4.47,free-stop-(trike?1.2:.68));
     if(!best||span>best.span)best={out,X,Z,stop,span};
     if(best.span>=3.3)break
   }
   if(best.span<.81&&trike)return route(o,false);
   best.span=max(0,best.span);best.trike=trike;
   if(best.span<.56){best.stop=min(1.84,o.r-.39);best.span=0}
   return best
 }
 function begin(o,leaving,age=0){
   const list=o.people.filter(n=>!n.captured&&!n.streetDown);
   const lead=o.host&&!o.host.captured&&!o.host.streetDown?o.host:list.at(-1);
   if(!lead)return;
   const path=o.marketPath??=route(o,!!o.vendor);
   const a=path.out+(leaving?0:PI);
   const q={...path,at:clock()-age,lead,a,leaving,age,cargo:({tea:1,sugar:2,cake:3})[o.kind]||4,
     origin:o.people.map(n=>({...local(o,n.u,n.v),a:n.rest})),walk:0,complete:false};
   if(leaving)o.pack=q;else o.entry=q
 }
 function close(o,wet=false,age=0){
   if(o.pack)return;
   if(o.entry){age=max(age,duration-o.entry.age);o.entry=null}
   o.gone=sim||.001;o.stop.o.dead=true;
   const pre=seen.get(key(o));if(pre)pre.until=clock()-age;
   begin(o,true,age);
   if(!o.pack)return;
   if(o.vendor||o.tiles)MarketTalk.announce(o,o.pack.lead,true,wet);
   step(o)
 }
 function board(o,q){
   if(q.tried||!q.trike||!q.leaving||q.t>9.01||q.t<park||q.lead.captured||q.lead.streetDown)return;
   q.tried=true;
   const id=100000000+(o.key??o.id);
   q.car=StreetTrikes.vendor({id,x:q.x,z:q.z,a:PI-q.a,driver:q.lead,cargo:q.cargo});
   if(!q.car&&Online.active)q.watch='ctv.'+q.cargo+'.'+id.toString(36)
 }
 function step(o){
   const q=o.pack||o.entry;if(!q||q.complete)return;
   q.age=max(q.age,clock()-q.at);
   const t=q.t=clamp(q.leaving?duration-q.age:q.age,0,duration);
   const a=q.a,c=cos(a),s=sin(a);
   q.walk=q.span*(1-smooth(t/park));
   q.x=o.x+q.X*(q.stop+q.walk);q.z=o.z+q.Z*(q.stop+q.walk);
   q.load=1-smooth((t-4.29)/1.55);
   q.mobile=t<9.01;
   board(o,q);
   // The fleet lease may arrive after another observer has already begun
   // loading this stall. Drop the local preview as soon as the mirror exists.
   if(q.watch&&!q.sent&&(!q.scan||q.age>=q.scan)){
     q.scan=q.age+.18;
     q.mirror=cars.find(c=>c.streetId===q.watch&&!c.dead&&c.streetMirror);
     if(q.mirror?.trikeRoute?.kind===2)q.sent=true
   }
   if(q.car&&!q.sent){
     if(q.car.dead||q.car.motorId||q.car.lastTaken!=null||q.car.streetMirror)q.car=null;
     else{
       q.car.cargoLevel=q.load;
       if(t<=park){
         q.sent=!q.lead.streetDown&&!q.lead.captured&&StreetTrikes.depart(q.car,q.lead);
         if(q.sent){q.lead.onTrike=true;q.mobile=false}
         else{StreetTrikes.cancel(q.car);q.car=null}
       }
     }
   }
   if(q.sent)q.mobile=false;
   const release=smooth((t-park)/1.33),arrange=smooth((t-6.96)/1.96);
   const transfer=smooth((t-4.12)/1.69);
   for(const [i,n] of o.people.entries()){
     const start=q.origin[i],front=n===q.lead;
     const u=front?(q.trike?0:-.217):i%2?-.56:.56;
     const v=front?(q.trike?.39:1.38):-1.19-floor(i/2)*.88;
     const x=q.x+u*c+v*s,z=q.z-u*s+v*c;
     const edge=front?1.49:-.61+i*.59;
     const lateral=front?-.33:(i%2?.84:-.91);
     const hereX=o.x+edge*q.X+lateral*q.Z,hereZ=o.z+edge*q.Z-lateral*q.X;
     const put=front?.41*transfer:.3;
     const tx=mix(hereX,start.x,put),tz=mix(hereZ,start.z,put);
     const h=atan2(o.x-tx,o.z-tz);
     n.x=mix(mix(x,tx,release),start.x,arrange);n.z=mix(mix(z,tz,release),start.z,arrange);
     n.a=a+ang(a,h)*release+ang(h,start.a)*arrange;
     n.speed=(t<park&&q.span>.1)?q.span*6*t*(park-t)/park**3:
       t>=park&&t<4.64||t>7&&t<8.88?.95:0;
     n.step=(q.leaving?duration-t:t)*6.12+i;
     n.bringStool=false;n.courtSit=n.pose==='sit'&&t>9.06&&!(o.brokenSeats&(1<<(11+n.index)));
     n.lie=n.pose==='lie'&&t>8.75;n.rising=n.lie?1-smooth((t-8.75)/.84):0;
     n.tilt=clamp((t-4.15)*3)*clamp((8.68-t)*2)*(.12+.132*sin((t-4.3)*5+i));
     n.onTrike=front&&q.trike&&(t<park+.19||!!q.sent)&&!n.streetDown&&!n.captured;
   }
   if(o.impactSet&&typeof StreetImpacts!=='undefined')StreetImpacts.progress?.(o,q);
   if(q.age<duration)return;
   q.complete=true;
   if(q.leaving)return;
   o.entry=null;
   for(const n of o.people)Object.assign(n,{x:n.x0,z:n.z0,a:n.rest,speed:0,tilt:0,step:0,onTrike:false,bringStool:false});
   if(o.impactSet&&typeof StreetImpacts!=='undefined')StreetImpacts.progress?.(o,null);
   if(groups.includes(o)&&o.bottle)publish();
   if(o.vendor||o.tiles)MarketTalk.announce(o,q.lead,false)
 }
 function pose(n,f){
   const q=n.gathering.pack||n.gathering.entry;
   const t=q.t,hold=!q.trike&&q.lead===n&&t<park+.39;
   if(!hold&&(t<4.22||t>8.69))return 0;
   const style=People.of(n),lod=People.detail(n);
   if(hold){
     // The grip is a point on the towing bar. Undo torso lean and walking
     // bob for this hand only; let the other arm complete its normal swing.
     const tip=V(q.x+.129*cos(q.a)+1.05*sin(q.a),n.y+.804,q.z-.129*sin(q.a)+1.05*cos(q.a));
     const grip=tip.applyMatrix4(inverse.copy(f).invert()),sweep=.241*sin(n.step)*clamp(n.speed);
     People.art.arm(style,f,1,V(.354,.358,0),V(.401,.166,-.223),grip,lod);
     People.art.arm(style,f,-1,V(-.354,.358,0),V(-.409,.096,sweep*.48),V(-.386,-.16+.038*cos(n.step),.055+sweep),lod)
   }else for(const side of [-1,1]){
     const reach=.044*sin((t-4.3)*5+n.index+side*.3);
     People.art.arm(style,f,side,V(.354*side,.358,0),V(.38*side,.11,.23),
       V(.245*side,.028+reach,.476+reach),lod)
   }
   return 2
 }
 function draw(o,d,show=furnishings){
   const q=o.pack||o.entry;
   MarketGear.draw(o,q,d,show);
   for(const n of o.people)if(!n.onTrike&&!n.streetDown&&!n.captured){
     if(n.lie)lieDown(n);else personMesh(n)
   }
 }
 function retire(o){
   MarketTalk.forget(o);
   if(o.pack?.car&&!o.pack.sent)StreetTrikes.cancel(o.pack.car)
 }
 return {open,close,step,draw,pose,retire,slot,equipped,clock,reset(){seen.clear()},phase:MarketGear.phase,scatter:MarketGear.scatter}
})();
