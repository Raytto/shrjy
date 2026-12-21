// Draw into the ordinary dynamic batches. No rigid bodies or streets are
// registered for the extras. A model is culled with its own small scene.
const gold=0xffc558,mint=0x70ecd2,paper=0xffefcf,navy=0x203650,coral=0xf56b4c;
const pose=M(),emptySusp=[0,0,0,0];
function prop(x,y,z,a=0,p=0,r=0){return trs(pose,x,y,z,1,1,1,a,p,r)}
function box(x,y,z,w,h,d,c,id=0,angle=0,p=0,r=0){
 model(pose,x,y,z,w,h,d,c,id,angle,p,r)
}
function paintLine(x,z,u,v,hue,width=.11,y=.036){
 if(hypot(u-x,v-z)<.005)return;
 prop((x+u)*.5,y,(z+v)*.5,atan2(u-x,v-z));
 box(0,0,0,width,.02,hypot(u-x,v-z)+.018,hue,7)
}
function square(x,z,w,d,hue,y=.046){
 prop(x,y,z);
 for(const q of [-1,1]){
   box(w*.5*q,0,0,.104,.014,d,hue,7);
   box(0,0,d*.5*q,w,.014,.104,hue,7)
 }
}
function badge(x,y,z,caption,ink='#fff0aa',size=13){
 const u=projected(x,y,z);if(!u.in||u.y<32||u.y>H-35)return;
 const ax=clamp(u.x,12,W-12);
 pen.font='800 '+size+'px "Microsoft YaHei UI",Arial,sans-serif';
 const half=min((W-24)*.5,pen.measureText(caption).width*.5+9),left=clamp(ax-half,6,W-6-half*2);
 pen.fillStyle='#081826d9';pen.beginPath();pen.roundRect(left,u.y-16,half*2,23,6);pen.fill();
 worldText(caption,left+half,u.y,ink,size)
}
function actor(i,x,z,a,walk=0,sit=false,wave=0,y=0){
 const id=78001+i;
 return {id,type:'citizen',styleId:id,x,y,z,x0:x,z0:z,a,jobStyle:i%5,step:walk*8.1,tilt:0,
   speed:walk?3.2:0,wave,down:0,look:0,courtSit:sit,phase:i*2.23,variant:i%6,
   palette:[gold,coral,0x218c94,0x36619d,0x566475,0xe4ecea][i%6]}
}
function extra(i,x,z,a,walk=0,sit=false,wave=0,y=0){
 personMesh(actor(i,x,z,a,walk,sit,wave,y))
}
function cab(i,x,z,a,color=0x27766a,speed=0,door=0,taxi=true){
 const s=actor(22+i,x,z,PI-a);
 carMeshBase({x,y:0,z,a,color,style:taxi?1:0,turn:0,tyrePhase:speed*sim/.35,
   brake:!speed,driver:s,door,roll:0,pitch:0,light:1,susp:emptySusp,def:{h:1.7}})
}
function smallDesk(x,z,width=1.56){
 prop(x,0,z);box(0,.713,0,width,.097,.885,0x946246);
 for(const i of [-1,1])for(const j of [-1,1])box(i*(width-.19)*.5,.346,j*.331,.065,.701,.065,navy)
}
function chair(x,z,c=coral){
 prop(x,0,z);box(0,.437,0,.442,.085,.438,c);
 for(const i of [-1,1])box(.168*i,.201,0,.065,.42,.351,c)
}
function teaCup(x,y,z,col=paper){
 prop(x,y,z);
 model(pose,0,.012,0,.19,.023,.19,col,0,0,0,0,wheel);
 model(pose,0,.072,0,.132,.102,.132,col,0,0,0,0,wheel);
 model(pose,0,.119,0,.164,.029,.164,col,0,0,0,0,wheel);
 box(0,.146,0,.045,.037,.045,navy)
}
function caseBag(x,y,z,a=0,c=navy){
 prop(x,y,z,a);box(0,0,0,.44,.324,.137,c);box(0,.03,.073,.082,.033,.027,gold);
 box(0,.23,0,.194,.022,.024,c);
 for(const i of [-1,1])box(i*.09,.186,0,.025,.105,.028,c)
}
function flag(x,z,c=gold,y=0){
 prop(x,y,z);box(0,.773,0,.045,1.55,.045,navy);
 box(.26,1.39,0,.53,.307,.034,c,7);
 box(.25,1.41,.019,.29,.051,.017,navy);
 box(.25,1.41,-.019,.29,.051,.017,navy)
}
