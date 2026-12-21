// Run inside the regression page. Board and drive a real car into a stationary
// coupe, then verify the response, the rendered damage and the repair path.
function checkCrashImpact({draw,expect,stand}){
  const x=avenueX(0)+8, before=stats.crash;
  const home=[player.x,player.y,player.z,player.a],pitch=player.p;
  let c,b;
  try{
    expect(!vehicle,'Crash test requires a pedestrian start');
    pressed.clear();stand(x,terrainDeck(x,4.9),4.9,0);
    c=addCar(x,4.9,0,0x00a2ed,6,false,false);
    b=addCar(x,0,-.52,0xff5836,2,false,false);
    board(c);
    expect(vehicle===c,'Failed to board the impact test car');
    const gentle=roadImpact(c,b,c.x,c.z,9,0,1);
    const hard=roadImpact(c,b,c.x,c.z,50,0,1);
    expect(gentle.crush===0&&abs(gentle.amount-9*1.05*gentle.factor)<.001,'Low speed knock changed');
    expect(hard.crush>.9&&hard.amount>50*1.05*hard.factor,'No closing-speed damage bonus');
    const parallel={...b,a:0,sp:49};
    const brush=roadImpact(c,parallel,x,c.z,50,0,1);
    expect(brush.crush===0&&brush.amount<2&&roadImpact(c,parallel,x,c.z,49,0,1).amount===0,'Parallel traffic counted as a head-on hit');
    const sparks=glints.length,smog=fumes.length;
    c.sp=50;c.locked=0;
    carMotion(1/60);
    const hit=GarageWear.stamp(b);
    expect(stats.crash===before+1&&b.tagged===c,'Car contact was missed');
    expect(!b.dead&&b.hull>0&&b.hull<b.hullMax*.17,'Target should remain visibly buckled');
    expect(hit?.buckled&&hit.end===1&&!!(hit.mask&16384),'No rear crush mark');
    expect(hit.off&&GarageWear.lamps(b)>=16,'Broken rear trim and lamps were lost');
    expect(GarageWear.stamp(c)?.buckled&&GarageWear.lamps(c)>0,'Driver car did not retain the front hit');
    expect(c.hull>c.hullMax*.59&&c.sp<47,'Driver did not slow down after impact');
    expect(b.vz<-15&&b.vy>1&&glints.length>sparks&&fumes.length>smog,'Impulse or fragments missing');
    draw();
    const hull=b.hull;
    carMotion(1/60);
    expect(b.hull===hull,'Resting contact applied damage twice');
    repairCar(b,b.hullMax);
    expect(b.hull===b.hullMax&&!GarageWear.stamp(b),'Repair left a crushed body');
    const point={type:'car',x:b.x+cos(b.a)*3.2,z:b.z+sin(b.a)*3.2};
    hitCar(b,.4*b.hullMax,false,point);
    const side=GarageWear.stamp(b);
    expect(side.buckled&&side.off===8&&abs(side.v)<.01,'Expected the right door skin to come off');
    expect(GarageWear.lamps(b)===0,'Side hit extinguished an unrelated lamp');
    draw();
    repairCar(b,b.hullMax);
    const roof=V(b.x,b.y+b.def.h,b.z),load=.62*b.hullMax;
    StreetDamage.strike(b,roof,load);GarageWear.roof(b,roof,load);
    const top=GarageWear.compression(b);
    expect(top.middle>top.nose&&top.middle>top.tail&&top.middle>.68,'A centred roof hit missed the passenger cell');
    const down=()=>StreetDamage.carRay(b,V(b.x,b.y+b.def.h+1,b.z),V(0,-1,0),3).d;
    const crushed=down();
    expect(crushed>1.44,'Bent roof retained the intact collision height');
    draw();
    repairCar(b,load*.5);
    expect(abs(GarageWear.compression(b).fade-.5)<.001,'Roof did not straighten after partial repair');
    const partial=down();
    expect(partial>1.18&&partial<crushed-.1,'Repair did not recover roof clearance');
    repairCar(b,b.hullMax);
    expect(!GarageWear.compression(b)&&!GarageWear.stamp(b),'Roof did not reset on repair');
    expect(abs(down()-1)<.02,'Repair did not restore the full roof collision');
    draw();
    return {closing:hard.closing,targetHull:hull,driverHull:c.hull,roofLoss:[crushed-1,partial-1,down()-1]};
  }finally{
    if(c&&vehicle===c)board();
    for(const v of [c,b]){
      const i=cars.indexOf(v);
      if(i>=0)cars.splice(i,1);
    }
    stand(...home);player.p=pitch;
    closestActors();
  }
}
