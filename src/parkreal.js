// PARK REAL START
// Meter-scale Tianfu Software Park. Geometry and all interior layouts are original.
/* @include city/software-park/signs-and-textures.js */
// D4, west side of the access road. The survey offsets run out from the
// road centre so the paint, car bodies and signposts share one transform.
// Striping and vehicle centres use the same map 27 coordinates.
const d4Apron={axis:1405,gtYaw:.238,left:1409.82,right:1417.12,start:682.45,step:5.16,slope:.756,count:5};
const parkEstate=(()=>{
 const dark=0x1b3447,matte=0x374a57,metal=0x8998a3,alum=0xbfc4c4,ivory=0xe6e6df,cream=0xd5cebf;
 const gold=0xe4ae42,orange=0xc66e3b,amber=0xffda83,lit=0xfff0d6,ice=0xb9f2ff,wood=0x9f714d;
 const mint=0x279382,grass=0x639045,water=0x477490,porch=0x8b7e76,stone=0xb0a39a,glass=0x7498ae;
 const low=[],high=[],wings=[],seats=[],doors=[],extras=[],spinners=[],sliders=[],panes=[];
 const courtProps={};
 let film=null,warmFilm=null;
 const Dcol=[0x13a5ab,0xdb8946,0x68a064],Hcol=[0x009fb0,0xf2a340,0x43ae84];
 /* @include city/software-park/local-geometry.js */
 /* @include city/software-park/frontage.js */
 /* @include city/software-park/stairs.js */
 /* @include city/software-park/office-towers.js */

 /* @include city/software-park/moving-doors.js */

 /* @include city/software-park/d4-windows.js */
 /* @include city/software-park/d4-entrances.js */

 /* @include city/software-park/d4-common-areas.js */

 /* @include city/software-park/d4-offices.js */

 /* @include city/software-park/ground-plan.js */

 /* @include city/software-park/courtyards.js */

 /* @include city/software-park/bridge-roofs.js */
 /* @include city/software-park/c-blocks.js */
 /* @include city/software-park/c-exhibition.js */

 /* @include city/software-park/c-courts.js */
 /* @include city/software-park/c-landscape.js */

 // Follow the incoming flight through the turn. The same landing serves
 // both directions; a sidestep on it must not reverse the guidance.
 let stairAdvice=null;
 function clearStairAdvice(){
   if(!stairAdvice)return;
   if(stairAdvice.tip&&notice===stairAdvice.tip&&now<until)until=now;
   stairAdvice=null
 }
 function stairHint(){
   const p=player;
   if(!p||gate||vehicle||p.fly||p.swim||p.stool||freeCursor||!low.length)return clearStairAdvice();
   const under=D4Access.at(p.x,p.z),west=under&&D4Office.progress(under,p);
   let b=under;
   if(!b)for(let d of low)if(abs(p.z-d.z+22.88)<2.482){b=d;break}
   if(!b||b.fall)return clearStairAdvice();
   const X=p.x-b.x,Z=p.z-b.z,U=X*b.co-Z*b.si,V=Z*b.co+X*b.si,eastS=V>0&&!!b.eastSouth;
   const x=west?.x??U,v=west?.v??(V+(eastS?-22.88:22.88));
   if(x<19.278||x>24.538||abs(v)>2.482)return clearStairAdvice();
   const l=floor(p.y/b.step),level=west?west.level:(eastS?b.eastSouth:b.stairStops)[l],vx=west?.vx??(p.vx*b.co-p.vz*b.si);
   const rise=p.y-(l+.5)*b.step;
   if(!level||b.active<=l+1||abs(rise)>1.429||level.back.dead||level.half.dead
     ||level.back.falling||level.half.falling||level.steps.some(o=>o.dead||o.falling))return clearStairAdvice();
   if(stairAdvice?.level!==level||x>21.872&&vx<.1&&abs(v)>.309&&stairAdvice.up!==(v>0)){
      clearStairAdvice();
      if(x>24.329||vx>.31||abs(v)<.25)return;
      const up=v>0;
      if(up?rise>.229:rise<-.229)return;
      stairAdvice={level,up,tip:'',phase:0}
   }
   const a=stairAdvice,up=a.up,dir=up!==Boolean(west?.left)?'右':'左',turn=(up?v:-v)<-.43;
   if(turn&&(west?.ahead??sin(p.a+b.rot))>.53){
      if(a.tip&&notice===a.tip)until=min(until,now+.24);
      a.phase=3;return
   }
   if((guard&&(guard.boss||guard.hurt>.08||guard.alarmTime>0))||now<until&&notice!==a.tip)return;
   const n=turn?2:1;
   if(a.phase>=n)return;
   const from=l+(up?1:2),to=l+(up?2:1);
   a.phase=n;
   const number=n=>n?n+'F':'B1';
   a.tip=b.name.slice(-2)+' · '+number(from)+' → '+number(to)+'　'+(turn?'向'+dir+'转身，沿灯带'+(up?'上':'下')+'楼':'到平台向'+dir+'转两次');
   toast(a.tip,turn?2.841:2.716,true)
 }
 function build(){for(const _ of buildSteps()){}}
 function* buildSteps(){
   stairAdvice=null;
   D4Identity.reset();
    if(typeof D4Access!=='undefined')D4Access.reset();
   parkStops.length=0;
   low.length=high.length=wings.length=seats.length=doors.length=extras.length=panes.length=sliders.length=spinners.length=0;
   if(typeof dzone==='function')yield* dzone();
   if(typeof czone==='function')yield* czone()
 }
 // River signs sit off the running line, above low planting. Both faces and
 // the rim use the post anchor, so no floating board survives a broken pole.
 function riverSigns(){
    function blade(u,v,a,front,reverse,sub,arrow=0){
       const [x,z]=gp(27,u,v),{p,f}=local(null,x,z,a);
       const o=p(0,'pole',0,1.411,0,.243,2.802,.263,0x365656,5);
       f(o,0,.151,0,.484,.289,.454,0x766d61,48);
       f(o,0,.41,0,.31,.158,.31,0xe8ac53,5);
       f(o,0,2.811,0,.274,.082,.295,0xffdd88,7);
       for(let k=0;k<2;k++){
          const h=k?1.596:2.273,w=k?2.159:2.683,H=k?.493:.612;
          f(o,0,h,0,w+.133,H+.105,.223,0x274644,4);
          for(const s of [-1,1]){
             const id=k?sub:s>0?front:reverse;
             f(o,0,h,s*.141,w,H,.068,0xffffff,id,s<0?PI:0)
          }
          if(!k)f(o,0,h+.355,0,w+.121,.048,.232,0xffdb92,7)
       }
       if(arrow){
          const side=arrow*(1.623);
          f(o,side,2.273,0,.533,.707,.161,0x254343,4);
          for(let k of [-1,1])f(o,side,2.273+k*.089,0,.296,.086,.232,0xffdf79,7,0,0,-.743*k*arrow)
       }
    }
    blade(1544.713,742.481,-2.918,527,354,355,-1);
    blade(1671.611,774.284,-1.706,527,354,355);
    blade(1836.572,803.814,-2.659,527,354,355);
    blade(1805.662,1053.758,2.817,528,527,355);
    beds(1547.947,743.721,2.012,.962,0xc99568,-.238);
    beds(1838.869,805.327,2.061,1.134,0xe08257,-.384);
    beds(1802.109,1054.72,2.07,1.018,0xf3b86b,.319);
    // Warm path markers stay outside the runway.
    for(const [u,v] of [[1585.526,768.651],[1618.782,770.896],[1643.084,771.729],[1672.889,785.401],
                        [1696.794,795.245],[1720.607,791.937],[1750.414,791.679],[1777.814,796.727],
                        [1807.764,797.109],[1796.916,1062.741],[1817.425,1059.376]]){
       const [x,z]=gp(27,u,v);
       if(FlightPark.clearway(x,z))continue;
       const o=piece(null,'pole',x,.356,z,.217,.712,.209,0x3e504e,5);
       form(o,x,.738,z,.19,.132,.184,0xffde96,7);
       form(o,x,.837,z,.241,.061,.222,0x405351,5)
    }
 }
 function life(){for(const _ of lifeSteps()){}}
 function* lifeSteps(){
   if(typeof social==='function'){social();yield}
   if(typeof streetscape==='function'){streetscape();yield}
   EastCourt.build(local,grove);yield;
   riverSigns()
 }
 function ground(g,x0,z0,x1,z1,radar=false){
   if(typeof groundPlan==='function')groundPlan(g,x0,z0,x1,z1,radar)
 }
 function createD4(lot){
   const b=court(4,0,0,lot);social(b);return b
 }
 return {createD4,build,buildSteps,life,lifeSteps,officeRoster,ground,metro,front,draw,spinners,sliders,spinDoor,glassPane,courtProps,stairHint}
})();
function parkReal(){return parkEstate.build()}
function parkLife(){return parkEstate.life()}
function parkGround(g,x0,z0,x1,z1,radar=false){return parkEstate.ground(g,x0,z0,x1,z1,radar)}
function parkRealDraw(t){return parkEstate.draw(t)}
function parkSpinDoor(b,ux,uz,theta=0,y=0){return parkEstate.spinDoor(b,ux,uz,theta,y)}
function parkGlass(o,x,y,z,a,w,h,range=96){return parkEstate.glassPane(o,x,y,z,a,w,h,range)}
function parkFront(){return parkEstate.front()}
function parkMetro(x,z,a,k=124,label='',exit='C2'){return parkEstate.metro(x,z,a,k,label,exit)}
/* @include city/software-park/rooms-and-courtyard.js */
// PARK REAL END
