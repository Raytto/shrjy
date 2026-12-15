// Additional details for the playable character. Use the same instanced
// world mesh as the pedestrians, so the body, clothing and carried items
// all receive daylight, street lights, fog and ambient shading together.
const HeroLook=(()=>{
 const gun=M(),palmPoint=V(),attachment=M();
 const ink=0x15253b,soft=0x34465b,gold=0xffb421,cream=0xffefc6,aqua=0x56e8de;
 function uniform(o,body,head){
   const air=o.fly&&!o.swim;
   // Golden chevrons on a day pack and a reflective strip on the cap.
   model(head,0,.247,-.235,.33,.038,.018,ink);
   model(head,0,.245,-.25,.107,.032,.02,cream);
   model(body,0,.234,-.306,.334,.24,.045,ink);
   model(body,0,.064,-.312,.356,.115,.072,soft);
   model(body,0,.088,-.356,.256,.015,.014,cream);
   model(body,0,.238,-.346,.078,.073,.014,air?aqua:cream,7,0,0,.785);
   for(let side=-1;side<=1;side+=2){
     model(body,side*.082,.209,-.337,.038,.169,.022,gold,0,0,0,side*-.75);
     model(body,side*.224,.18,-.189,.052,.285,.155,ink);
     model(body,side*.224,.241,-.273,.056,.084,.025,gold);
     if(!air)continue;
     const q=.5+.5*sin(sim*19+side);
     model(body,side*.257,.22,-.234,.111,.339,.138,soft);
     model(body,side*.257,.194,-.309,.069,.208,.025,gold);
     model(body,side*.257,.051,-.234,.117,.087,.15,ink);
     model(body,side*.257,.007,-.234,.087,.025,.128,aqua,7);
     const h=.125+.062*q+min(.148,o.speed*.014);
     model(body,side*.257,-h*.5,-.24,.056,h,.08,0xaaffff,7,0,.08);
     model(body,side*.257,-h-.053,-.261,.032,.066,.045,aqua,7,0,.08);
   }
 }
 function rig(o,q){
   if(!guard||o.swim||o.stool||o.wave>0||o.strike>0||punchTime>.05||shootout)return false;
   if(tool===3&&!guard.orbMode)return false;
   return q===-1||tool===0&&guard.slot===2
 }
 function arm(o,q,stride,baseLean){
   const up=clamp(o.p,-1.17,1.25),heavy=guard.slot===2;
   const carry=tool===0?(heavy?.97:.75):tool===3?.34:.56;
   const swing=sin(o.step)*stride*(aiming?.02:.08);
   return -(carry+up*.62+baseLean+swing+q*.08)+min(1,lifting)*.49
 }
 function inWorld(frame,x,y,z,w,h,d,color,mat,ry=0,rx=0,rz=0){
   if(mat===ringHand){
     for(let i=0;i<8;i++){
       const a=i*PI*.25+rx;
       model(frame,x+sin(a)*w*.45,y+cos(a)*h*.45,z,.126,.032,.032,color,7,ry,0,-a)
     }
   }else model(frame,x,y,z,w,h,d,color,mat===bright?7:0,ry,rx,rz)
 }
 function hand(o,q,lower){
   model(lower,0,-.137,.001,.16,.108,.192,ink);
   model(lower,0,-.111,0,.164,.028,.197,gold);
   if(q!==-1)return;
   const p=palmPoint.set(0,-.251,0).applyMatrix4(lower);
   const heavy=guard.slot===2;
   const scale=heavy?1.54:1.34;
   const tilt=clamp(o.p,-1.17,1.24)+min(kick,.27)*.41-min(lifting,1)*.56;
   if(tool===0){
     trs(gun,p.x,p.y,p.z,scale,scale,scale,-o.a,tilt,0);
     drawGear(inWorld,gun,true);
     return
   }
   trs(attachment,p.x,p.y,p.z,1,1,1,-o.a,tilt*.4,0);
   const box=(x,y,z,w,h,d,color,lit=0,a=0,r=0)=>model(attachment,x,y,z,w,h,d,color,lit,a,0,r);
   if(guard.slot===1){
     box(0,.149,-.138,.286,.278,.286,0xce873b);
     for(let i=-1;i<=1;i+=2){
       box(0,.149+i*.092,-.138,.292,.026,.292,0xf6c373);
       box(i*.143,.152,-.132,.011,.085,.233,0xe5a04e)
     }
   }else if(isPlacing(guard)){
     // Echo the selected blueprint, helicopter or car on a pocket projector.
     const build=guard.slot===5,air=guard.slot===8&&guard.stockPick===16;
     box(0,.118,-.087,.284,.052,.245,ink);
     box(0,.151,-.087,.272,.021,.222,aqua,7);
     const y=.22+.017*sin(sim*3.1);
     if(build){
       box(0,y+.083,-.087,.137,.268,.121,0xac732e);
       for(let i=0;i<4;i++)box(0,y+i*.066,-.087,.152,.018,.136,gold);
       box(0,y+.25,-.087,.079,.079,.076,cream,7,0,.785)
     }else if(air){
       box(0,y+.026,-.126,.1,.097,.156,aqua,7);
       box(0,y+.055,.006,.031,.039,.138,gold);
       box(0,y+.107,-.126,.36,.012,.024,cream,7,sim*11)
     }else{
       box(0,y,-.094,.141,.06,.242,0xbef154,7);
       box(0,y+.048,-.083,.125,.055,.132,ink)
     }
   }else if(tool===3){
     const col=OrbTeam.selected()?.color||0x31e5c0;
     box(0,.103,-.05,.172,.172,.172,col,7,.785);
     box(0,.103,-.05,.193,.193,.193,0x168b94,0,0,.785,.785);
     box(0,.103,-.05,.235,.055,.235,gold,7,.785);
     box(0,.103,-.164,.067,.067,.027,0xffefb1,7,0,0,.785)
   }else{
     const phase=sim*3;
     box(0,.156,-.082,.136,.136,.136,aqua,7,phase,phase*.5);
     for(let i=0;i<7;i++){
       const a=phase+i*TAU/7;
       box(.163*sin(a),.16+.063*sin(2*a),-.082+.15*cos(a),.035,.043,.035,0xc5ffff,7,a)
     }
   }
 }
 return {uniform,rig,arm,hand}
})();
