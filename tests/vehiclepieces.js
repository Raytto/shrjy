// Independent replay through the normal car renderer. The collision batches
// and the visible original triangles are compared before a single step.
function checkVehiclePieces({draw,expect,stand}){
 const old=budget.tier,dt=1/60,X=-875,Z=-3050;
 const step=()=>{sim+=dt;now+=dt;GarageWear.step(dt);runDebris(dt);runEffects(dt)};
 const n=x=>+x.toFixed(4),v=V(),a=V(),b=V(),c=V(),m=M(),color=new T.Color();
 function stage(tier=3){
   restart(true);adjustBudget(tier,'test',true);setHour(13,true);
   stand(X+9,4,Z+7);player.fly=true;
   director={cam:V(X+9,4,Z+7),tar:V(X,1,Z),cinema:true,label:'',fov:55,t:0};viewCamera(dt)
 }
 function area(g,front=Infinity){
   const pos=g.attributes.position,idx=g.index.array;
   let s=0;
   for(let i=0;i<idx.length;i+=3){
     if(max(idx[i],idx[i+1],idx[i+2])>=front)continue;
     a.fromBufferAttribute(pos,idx[i]);b.fromBufferAttribute(pos,idx[i+1]).sub(a);
     c.fromBufferAttribute(pos,idx[i+2]).sub(a);s+=b.cross(c).length()*.5
   }
   return s
 }
 function originals(car){
   const first=moving.map(B=>B.mesh.count),result=[],old=seed;
   let rows=0,surface=0,triangles=0;
   carMesh(car);
   for(let i=0;i<moving.length;i++){
      const B=moving[i],g=B.g;
      for(let j=first[i]||0;j<B.mesh.count;j++){
         if(B===drops||B.mesh.renderOrder===2||g.type==='PlaneGeometry')continue;
         rows++;
         if(!g.attributes.lacquer)continue;
         const mat=M();B.mesh.getMatrixAt(j,mat);B.mesh.getColorAt(j,color);
         result.push({m:mat,g,mat:B.mesh.material,color:color.getHex(T.LinearSRGBColorSpace),
            hp:B.a.getX(j),extra:B.a.getW(j)});
         surface+=area(g);triangles+=g.index.count/3
      }
      B.mesh.count=first[i]||0
   }
   seed=old;
   return {result,rows,surface,triangles}
 }
 function replay(id){
    stage();
    const car=addCar(X,Z,.09,0x528fd5,id,false,false);
    if(id===0){
       const at=V(X+.46,car.y+1.31,Z-.34);
       hitCar(car,car.hull*.38,false,at);GarageWear.roof(car,at,car.hullMax*.38);
       expect(GarageWear.compression(car),'Missing pre-existing roof dent')
    }
    draw();
    const src=originals(car),p=V(X+.88,car.y+.86,Z-.71),dir=V(0,-1,0),start=V(X,car.y+6,Z);
    expect(StreetDamage.carRay(car,start,dir,8),'Missing live vehicle');
    const t=performance.now();
    hitCar(car,car.hull,false,p);GarageWear.step(dt);
    const cost=performance.now()-t,bits=rubble.slice(),stats=VehiclePieces.report().last;
    expect(car.dead&&!StreetDamage.carRay(car,start,dir,8),'Destroyed car retained collision');
    expect(stats&&stats.sources===src.rows&&stats.triangles===src.triangles,'Lost vehicle geometry '+JSON.stringify(stats));
    expect(stats.glass>1&&stats.panels>8&&stats.cuts===bits.length,'No glass, no cuts or generic debris');
    expect(bits.every(q=>q.rigid&&q.source&&q.vehiclePart&&q.hull.length>=9&&q.part.g.attributes.position),
       'Missing support geometry on a vehicle component');
    let error=0,paint=0,detached=0,surface=0,thickness=0,probes=0,roofError=0,compression=0;
    for(const q of bits){
       const {part,source}=q,g=part.g;
       SourceCut.transform(q,1,m);
       for(let j=0;j<16;j++)error=max(error,abs(m.elements[j]-source.elements[j]));
       const original=part.batches[0]?.g;
       if(!original?.attributes.lacquer)continue;
       const row=src.result.find(r=>r.m.equals(source)&&r.mat===part.batches[0].mesh.material&&
          r.color===q.col&&r.hp===q.id&&r.extra===q.ao);
       if(row)paint++;
       detached++;surface+=area(original,part.front);
       if(g!==original){
          const before=original.attributes.position.array,after=g.attributes.position.array;
          for(const i of g.index.array)compression=max(compression,before[i*3+1]-after[i*3+1])
       }
       if(part.caps){
          const j=g.index.array[0],pos=g.attributes.position;
          if(a.fromBufferAttribute(pos,j).distanceTo(b.fromBufferAttribute(pos,j+part.front))>.012)thickness++
       }
       // Compare the bounded support query with an exhaustive triangle scan.
       const pos=g.attributes.position,idx=g.index.array;
       let x=q.x,z=q.z,top=-100;
       for(let i=0;i<idx.length;i+=3){
          a.fromBufferAttribute(pos,idx[i]).applyMatrix4(m);
          b.fromBufferAttribute(pos,idx[i+1]).applyMatrix4(m).sub(a);
          c.fromBufferAttribute(pos,idx[i+2]).applyMatrix4(m).sub(a);
          const det=b.x*c.z-b.z*c.x;
          if(abs(det)<1e-7)continue;
          const u=((x-a.x)*c.z-(z-a.z)*c.x)/det;
          const w=((z-a.z)*b.x-(x-a.x)*b.z)/det;
          if(u>=0&&w>=0&&u+w<=1)top=max(top,a.y+u*b.y+w*c.y)
       }
       if(top>-100)probes++;
       roofError=max(roofError,abs(top-VehiclePieces.roof(part,m,x,z,-100)))
    }
    expect(error<.00001&&paint===detached,'Changed pose or shader inputs '+[error,paint,detached]);
    expect(thickness>=8,'Missing skin section thickness');
    expect(abs(surface-src.surface)<.002,'Source surface was lost or duplicated '+[src.surface,surface]);
    expect(probes>=4&&roofError<.00002,'Indexed support test failed '+[probes,roofError]);
    if(id===8)expect(stats.surfaces>stats.triangles,'Long roof panels did not split');
    if(id===0)expect(compression>.23,'Collision hull sprang back to an intact roof');
    hitCar(car,1000,false,p);GarageWear.wreck(car);
    expect(rubble.length===bits.length&&!VehiclePieces.report().pending,'Duplicate breakup');
    for(let i=0;i<23;i++)step();
    draw();
    const pieces=bits.filter(q=>v.copy(q.part.center).applyMatrix4(q.source).distanceTo(q)>.4).length;
    expect(pieces>bits.length*.66,'Wreck stayed in place');
    for(let i=0;i<350;i++)step();
    draw();
    expect(bits.every(q=>q.rest&&Number.isFinite(q.y)&&q.y-q.extent>.05),'Missing settled vehicle pieces');
    expect(bits.every(q=>rubble.includes(q)),'Premature cleanup of nearby pieces');
    stand(0,0,0);director=null;viewCamera(dt);
    for(let i=0;i<52;i++)step();
    expect(!rubble.some(q=>q.vehiclePart),'Far vehicle pieces did not retire');
    return {...stats,surface:n(surface),areaDrift:n(surface-src.surface),compression:n(compression),cost:n(cost),probes,poseError:error}
 }
 function pile(tier,count){
   stage(tier);
   const fleet=Array.from({length:count},(_,i)=>addCar(X+(i%8-4)*3.35,Z+floor(i/8)*10,.04,0xff4490,8,false,false));
   draw();
   const start=performance.now();
   for(const q of fleet)hitCar(q,q.hull,false,V(q.x-.76,q.y+.64,q.z));
   const cost=performance.now()-start,pending=VehiclePieces.report().pending,ms=[];
   expect(pending>0&&pending<count,'Fleet was not scheduled across ticks');
   let high=0;
   for(let i=0;i<300;i++){
      const q=performance.now();
      step();ms.push(performance.now()-q);high=max(high,rubble.length);
      if(i===0||i===8||i===68||i===280)draw()
   }
   const cap=debrisMaximum(),state=VehiclePieces.report();
   expect(high<=cap&&!state.pending&&!state.skipped,'Overflow or stranded jobs');
   expect(rubble.every(q=>q.rigid&&q.vehiclePart&&Number.isFinite(q.y)),'Invalid fleet part');
   if(tier===0)expect(high===cap,'Low graphics budget was never exercised');
   else expect(new Set(rubble.map(q=>q.vehiclePart)).size===count,'Lost a nearby vehicle below budget');
   const rest=rubble.filter(q=>q.rest).length;
   expect(rest>rubble.length*.94,'Fleet failed to settle');
   ms.sort((x,y)=>x-y);
   return {count,tier,high,cap,rest,release:n(cost),p95:n(ms[285]),peak:n(ms.at(-1))}
 }
 beginGame(false,0,true);closeSheet(false);leaveLook(false);
 try{
    const bus=replay(8),sedan=replay(0),convoy=pile(3,16),limited=pile(0,16);
    stage();
    for(let i=0;i<4;i++){
       const car=addCar(X+i*3,Z,.08,0xffbb00,8,false,false);
       hitCar(car,car.hull,false)
    }
    expect(VehiclePieces.report().pending>0,'Missing deferred wreck state');
    restart(true);
    expect(!rubble.length&&!VehiclePieces.report().pending&&!VehiclePieces.report().last,'Wreck survived a rebuild');
    return {bus,sedan,convoy,limited}
 }finally{
    director=null;adjustBudget(old,'test',true);beginGame(false,0,true);closeSheet(false);leaveLook(false)
 }
}
