// Local +X follows the barrel. Each row gives the muzzle and two grip
// positions, visual scale and accent. These numbers are render-only.
const firearms={
 pulse:[.247,-.162,-.137,.79,0xf4c675],
 rapid:[.575,-.186,.222,.648,0xe0a05c],
 fan:[.596,-.202,.267,.642,0xff6757],
 bolt:[.75,-.218,.182,.574,0x29cab6],
 rail:[.631,-.168,.258,.601,0x66edff],
 arc:[.48,-.15,.184,.623,0x96a4ff],
 shell:[.482,-.174,.246,.589,0xffb22f],
 rift:[.497,-.159,.206,.594,0xe092ff]
};
const muzzlePoint=V();
let muzzleAt=-2,muzzleCam=-1,muzzleID='',sightAt=-2,sight=0;
function resetWeaponPose(){
 muzzleID='';muzzleCam=-1;muzzleAt=sightAt=-2;sight=0
}
function rememberTip(item){
 muzzleAt=sim;muzzleCam=modeCam;muzzleID=item.id;
 muzzlePoint.set(firearms[item.id][0],.306,0).applyMatrix4(grip);
 if(modeCam===0)muzzlePoint.project(hcam)
}
function muzzle(point,id){
 // Only alter the visible tracer. Target selection uses the world camera.
 if(id!==muzzleID||muzzleCam!==modeCam||sim<muzzleAt||sim-muzzleAt>.26||cast||!live())return;
 point.copy(muzzlePoint);
 if(modeCam===0)point.unproject(camera).sub(camera.position).normalize().multiplyScalar(.94).add(camera.position)
}
function firearm(id,f,shift=0,flash=0){
 const [tip,rear,,,tint]=firearms[id];
 const rim=0x334252,chrome=0xaab9c3,russet=0xa95533;
 const heavy=id==='rift'||id==='shell',sidearm=id==='pulse';
 const energy=id==='arc'||id==='rail'||id==='rift';
 const h=.306;
 // Frame, receiver, reinforcing strips and a dark textured grip.
 f(-.081,h,0,sidearm?.321:.402,.127,.115,coal);
 f(rear,.188,0,.084,.226,.084,dark,0,0,0,-.256);
 f(rear-.026,.079,0,.104,.038,.095,rim);
 for(let k=0;k<3;k++)f(rear-.009*k,.191-.04*k,0,.093,.015,.089,rim,0,0,0,-.23);
 if(!sidearm){
   const block=energy?ivory:id==='rapid'?russet:rim,end=id==='bolt'?-.515:heavy?-.33:-.46;
   f((end-.234)*.5,.302,0,-end-.221,.086,.092,block);
   f(end,.267,0,.108,.157,.129,block,0,0,0,-.179);
   f(end-.059,.263,0,.036,.165,.132,coal,0,0,0,-.179);
   f(-.174,.344,0,.122,.042,.132,steel);
   f(-.067,.357,0,.077,.056,.126,rim);
   f(-.086,.36,0,.016,.027,.135,tint,7);
   if(!heavy&&id!=='fan'){
     // The magazine leaves its socket and returns during a timed reload.
     f(.004,.148-shift,0,.112,.21,.083,energy?rim:dark,0,0,0,.109);
     f(.009,.051-shift,0,.125,.039,.099,energy?ivory:steel);
     if(id==='rapid')f(.028,.05-shift,0,.123,.069,.092,coal,0,0,0,.433);
     if(energy)f(.004,.137-shift,0,.058,.109,.091,tint,7,0,0,.09)
   }
 }
 if(id==='pulse'){
   f(.058,.312,0,.361,.109,.089,ivory);
   f(-.011,.358,0,.401,.051,.113,rim);
   f(-.15,.364,0,.121,.046,.116,steel);
   f(-.201,.39,0,.022,.027,.041,tint,7);
   f(.198,.393,0,.016,.024,.019,tint,7);
   f(.223,.302,0,.049,.077,.073,coal);
   f(-.021,.314,0,.122,.025,.099,tint,7);
   f(-.19,.071-shift,0,.098,.036,.094,chrome)
 }else if(id==='rapid'){
   f(.302,.306,0,.499,.067,.058,steel);
   f(.349,.348,0,.263,.035,.046,rim);
   f(.208,.294,0,.214,.142,.12,russet);
   f(.193,.339,0,.192,.044,.128,oak);
   for(let k=0;k<4;k++)f(.14+.041*k,.301,0,.019,.017,.123,dark);
   f(.491,.35,0,.041,.109,.036,dark);
   f(.49,.411,0,.023,.018,.021,tint,7);
   f(.546,.305,0,.065,.087,.075,coal)
 }else if(id==='fan'){
   for(const s of [-1,1]){
     f(.32,h,s*.047,.54,.079,.083,steel);
     f(.563,h,s*.047,.066,.086,.089,coal)
   }
   f(.26,.246,0,.208,.105,.165,wood);
   for(let k=0;k<5;k++)f(.18+k*.038,.244,0,.01,.106,.168,oak);
   for(let k=0;k<3;k++){
     f(-.179+.058*k,.276,.076,.046,.12,.039,tint);
     f(-.179+.058*k,.335,.076,.048,.027,.041,gold)
   }
   f(.021,.191-shift,0,.051,.127,.052,tint)
 }else if(id==='bolt'){
   f(.22,.302,0,.371,.132,.131,0x3c776b);
   f(.54,.312,0,.377,.051,.056,steel);
   f(.678,.312,0,.144,.098,.093,dark);
   f(-.146,.409,0,.046,.121,.048,rim);
   f(.078,.409,0,.046,.121,.048,rim);
   f(-.037,.479,0,.425,.085,.086,coal);
   for(const s of [-1,1]){
     f(-.037+s*.19,.479,0,.092,.125,.126,rim);
     f(-.037+s*.24,.479,0,.024,.14,.14,dark);
     f(-.037+s*.255,.479,0,.013,.089,.089,0x185459,7);
     f(-.037+s*.265,.501,.017,.009,.015,.041,tint,7)
   }
   f(-.03,.542,0,.049,.044,.047,chrome)
 }else if(id==='rail'){
   f(.19,.311,0,.481,.154,.133,ivory);
   f(.218,.322,0,.412,.044,.145,steel);
   for(const s of [-1,1]){
     f(.419,.301,s*.075,.404,.084,.049,coal);
     f(.454,.339,s*.075,.352,.014,.038,tint,7);
     f(.571,.295,s*.091,.093,.124,.027,ivory)
   }
   f(.206,.33,0,.24,.019,.148,tint,7);
   f(-.086,.391,0,.087,.053,.091,ivory);
   f(-.134,.396,0,.016,.022,.07,tint,7)
 }else if(id==='arc'){
   f(.112,.314,0,.288,.184,.184,rim);
   for(let n=0;n<4;n++){
     const a=HPI*n+.77;
     f(.311,h+.092*sin(a),.092*cos(a),.31,.048,.046,ivory);
     f(.431,h+.092*sin(a),.092*cos(a),.092,.052,.051,tint,7)
   }
   for(let k=0;k<3;k++)f(.103*k,.304,0,.018,.189,.194,tint,7);
   f(.338,h,0,.189,.066,.063,tint,7)
 }else if(heavy){
   const c=energy?0x573982:0x42514c;
   f(.15,h,0,.605,.201,.224,c);
   f(.07,.217-shift,0,.211,.24,.253,energy?dark:rim);
   for(let k=0;k<3;k++){
     f(.07,.217-shift,.076*(k-1),.226,.153,.031,c);
     f(.066,.164-shift,.086*(k-1),.214,.037,.044,tint,7)
   }
   for(let n=0;n<3;n++){
     const x=.204+.119*n;
     f(x,h,0,.074,.269,.263,energy?ivory:rim);
     f(x-.035,h,0,.026,.287,.276,tint,7)
   }
   if(energy){
     for(const s of [-1,1]){
       f(.269,.363,s*.123,.392,.045,.049,coal);
       f(.307,.388,s*.123,.302,.017,.031,tint,7)
     }
     f(-.169,.346,0,.046,.107,.134,tint,7)
   }else{
     f(-.05,.458,0,.135,.104,.118,dark);
     f(-.123,.468,0,.016,.051,.081,tint,7)
   }
 }
 if(flash>.002){
   const z=clamp(flash*12),c=energy?tint:0xffb83e;
   f(tip+.139*z,h,0,.327*z,.057,.062,0xfff6ca,7);
   for(let n=0;n<3;n++){
     const a=n*PI/3;
     f(tip+.06*z,h,0,.092*z,.264*z,.038,c,7,0,a)
   }
 }
}
function atGun(frame,item,ink,shift,flare){
 firearm(item.id,(x,y,z,w,h,d,c,t=0,a=0,p=0,r=0)=>{
   if(ink)ink(arms.multiplyMatrices(frame,trs(pivot,x,y,z,w,h,d,a,p,r)),c,t);
   else model(frame,x,y,z,w,h,d,c,t,a,p,r)
 },shift,flare)
}
function firstGun(item,ink,size){
 const id=item.id,[,rear,front,base,tint]=firearms[id];
 const load=ArenaKit.kit?.reload,ratio=load?clamp((nowTime()-load.start)/max(1,load.end-load.start)):0;
 const shift=sin(PI*clamp((ratio-.16)/.66))**2;
 const lean=sin(PI*ratio);
 const target=aiming&&!load?1:0;
 sight=sim-sightAt>.28||sim<sightAt?target:damp(sight,target,21,sim-sightAt);
 sightAt=sim;
 const aim=sight;
 const s=size*base,sway=.008*sin(player.step)*clamp(player.speed*.18)*(1-aim);
 const recoil=clamp(kick),flare=guard.flash||0;
 const x=(.209*(1-aim)-.051*lean)*size+sway;
 // Keep the upper sight just below the reticle even on a scoped rifle.
 const top=id==='bolt'?.566:id==='shell'?.526:id==='rift'?.466:id==='arc'?.434:.421;
 const y=mix(-.151-.299*s-max(0,top-.463)*s*.55,-.029-top*s,aim)-.087*clamp(lifting)+.019*recoil-.018*lean;
 const z=-.797+.025*recoil+.075*aim+.024*lean;
 trs(grip,x,y,z,s,s,s,HPI+.265*(1-aim)+.442*lean,.012*(1-aim)-.528*lean,.125+.189*recoil-.105*aim+.166*lean);
 rememberTip(item);
 atGun(grip,item,ink,shift*.43,flare);
 for(const side of [-1,1]){
   const lead=side<0;
   const handX=lead?mix(front,id==='pulse'?rear:0,clamp(lean*1.57)):rear;
   const handY=lead?(id==='pulse'?.089:.217)-.385*shift:.143;
   const palm=V(handX,handY,lead?-.023:.022).applyMatrix4(grip);
   const base=V((side<0?-.007:.427)*size,-.402,-.241),elbow=base.clone().lerp(palm,.728);
   const w=.093*size;
   beam(base,elbow,w*1.21,player.palette||gold,0,ink);
   beam(elbow,palm,w,steel,0,ink);
   const k=.632*size;
   glove(trs(rig,palm.x,palm.y,palm.z,k,k,k,side*.55,.035,side*1.22),side,player.palette||gold,ink)
 }
 if(flare>.002){
   glowHand.color.setHex(tint);
   glowHand.position.set(firearms[id][0],.306,0).applyMatrix4(grip);
   glowHand.intensity=.312*clamp(flare*12)
 }
}
function thirdGun(o,hero,body,item){
 const id=item.id,[,rear,front]=firearms[id],flare=hero?guard?.flash||0:o.flash||0;
 const load=hero&&ArenaKit.kit?.reload,ratio=load?clamp((nowTime()-load.start)/max(1,load.end-load.start)):0;
 const view=hero&&typeof BodyFacing!=='undefined'?BodyFacing.pose(o):o;
 const reload=sin(PI*ratio),pitch=clamp(view.p||0,-1.1,1.08)+.097*clamp(flare*12)-.45*reload;
 const s=.83;
 // Pivot the whole weapon around the shoulder, including when aiming up.
 trs(rig,-.178,.451,.107,1,1,1,0,-pitch);
 rig.multiply(trs(pivot,0,-.306*s,.521,s,s,s,-HPI,-.31*reload));
 grip.multiplyMatrices(body,rig);
 if(hero)rememberTip(item);
 atGun(grip,item,null,.337*reload,flare);
 for(const side of [-1,1]){
   const u=side<0?rear:mix(front,0,reload),v=side<0?.145:.208-.33*reload;
   const hand=V(u,v,.026*side).applyMatrix4(grip);
   const shoulder=V(side*.35,.364,0).applyMatrix4(body);
   const elbow=V(side*.362,.116+.176*sin(pitch),.217).applyMatrix4(body);
   People.art.arm(People.of(o,hero,{},true),null,side,shoulder,elbow,hand,People.detail(o,hero),false,hero?-view.a:o.a);
   model(grip,u,v,.026*side,.18,.17,.143,coal)
 }
 return true
}
