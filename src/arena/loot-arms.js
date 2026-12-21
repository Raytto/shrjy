// Supplement the ordinary firearm renderer with unarmed and supply poses.
// Every local grip is transformed from the same frame as the object.
let swingItem=null,swingSide=-1;
const swing=()=>{
 swingItem=ArenaKit.current()?.id||null;swingSide=-swingSide;swingAt=sim
};
const striking=(item,hero,o)=>hero?item?.id===swingItem||!item&&!swingItem?sim-swingAt:2:o.arenaSwing;
const jab=age=>{
 if(!(age>0&&age<.386))return 0;
 const r=age<.143?age/.143:1-(age-.143)/.243;
 return r*r*(3-2*r)
};
// A short guard, extension, and return. Matching cuff and knuckle blocks
// make a punch readable even in silhouette and on narrow displays.
function glove(frame,s,shade,ink){
 const piece=(x,y,z,w,h,d,c,a=0)=>ink(arms.multiplyMatrices(frame,trs(pivot,x,y,z,w,h,d,0,0,a)),c);
 piece(0,0,0,.124,.119,.125,coal);
 piece(0,-.013,.085,.132,.106,.061,steel);
 piece(0,-.011,.066,.134,.114,.018,shade);
 piece(0,-.016,.099,.136,.11,.015,ivory);
 for(let i=0;i<4;i++){
   const x=(i-1.5)*.033,y=.048-abs(i-1.5)*.006;
   piece(x,y,-.034,.031,.054,.093,steel);
   piece(x,y-.021,-.074,.03,.068,.025,coal);
   piece(x,y+.027,-.046,.03,.007,.034,i===1||i===2?shade:ivory)
 }
 piece(-s*.056,-.007,-.029,.046,.071,.082,dark,-s*.42);
 piece(-s*.047,.005,-.051,.041,.036,.054,steel,-s*.42)
}
function firstFists(ink,size){
 const punch=jab(striking(null,true)),shade=player.palette||gold;
 const stride=.007*clamp(player.speed*.15)*sin(player.step);
 for(const s of [-1,1]){
   const u=s===swingSide?punch:0;
   const x=s*size*(.226-.172*u+.013*punch)+stride;
   const y=-.169-.014*s+.111*u-.019*punch+.005*sin(sim*2+s)+stride*s;
   const z=-.488+.024*s-.295*u+.018*punch;
   const knuckle=V(x,y,z),elbow=V(s*.346*size,-.41,-.104);
   const wrist=elbow.clone().lerp(knuckle,.76);
   const width=.099*size;
   beam(elbow,wrist,width*1.14,shade,0,ink,width*1.22);
   beam(wrist,knuckle,width,coal,0,ink,width*1.07);
   const shape=size*(.835+.19*u);
   glove(trs(grip,x,y,z,shape,shape,shape,.42*s-.25*s*u,.35-.3*u,-.38*s-.31*s*u),s,shade,ink)
 }
}
const smallItems={
 // scale in first person, hand separation from centre, height of the grip
 med:[.55,.237,.098],fish:[.62,.178,.122],bait:[.82,.132,.084],
 helmet:[.55,.224,.083],vest:[.46,.226,.112],bag:[.445,.223,.133],
 light:[.64,.172,.061],heavy:[.64,.172,.061],shells:[.64,.172,.061],
 rocket:[.478,.172,.067],cell:[.64,.172,.061]
};
// Wearable street pickups use the ground model in the same two-hand grip.
const streetGrip=[.49,.211,.12];
const gripStyle=id=>smallItems[id]||(id?.startsWith('street/')?streetGrip:null);
function firstSupply(item,ink,size){
 const [s,x,h]=gripStyle(item.id),scale=s*size*.866;
 const table=item.id==='street/table';
 const y=(table?-.193:-.239)+.003*sin(2.8*sim)+.005*sin(player.step)*clamp(player.speed*.14);
 const lateral=(table?.234:.196)*size;
 trs(grip,lateral,y,-.615,scale,scale,scale,-.25,.139,.083);
 shapeAt(grip,item,ink);
 for(const side of [-1,1]){
   const palm=V(side*x,item.id==='fish'?.062:h,.023).applyMatrix4(grip);
   const wrist=V(side*.297*size,-.355,-.298);
   const elbow=wrist.clone().lerp(palm,.68);
   beam(wrist,elbow,.119*size,player.palette||gold,0,ink);
   beam(elbow,palm,.106*size,coal,0,ink);
   const w=.568*size;
   glove(trs(rig,palm.x,palm.y,palm.z,w,w,w,side*.61,.21,side*1.26),side,player.palette||gold,ink)
 }
}
function shortPose(o,hero,body,item){
 const shade=o.palette||gold,style=gripStyle(item?.id);
 const punch=style?0:jab(striking(null,hero,o));
 const handSide=hero?swingSide:1;
 if(style){
   const size=style[0]>.6?1:.88;
   trs(pivot,0,.098,.481,size,size,size,PI,.053,.043);
   grip.multiplyMatrices(body,pivot);shapeAt(grip,item)
 }
 const paint=(m,c)=>dyn.add(m,c);
 for(const side of [-1,1]){
   const u=side===handSide?punch:0;
   const shoulder=V(side*.349,.34,0).applyMatrix4(body);
   const elbow=V(side*(style?.342:.417-.177*u),style?.093:.151+.193*u,.173+.21*u).applyMatrix4(body);
   const palm=style?V(-side*style[1],style[2],-.02).applyMatrix4(grip):
     V(side*(.266-.17*u),.449+.018*side-.06*u,.364+.486*u).applyMatrix4(body);
   People.art.arm(People.of(o,hero,{},true),null,side,shoulder,elbow,palm,People.detail(o,hero),false,o.a);
   const w=style?1.14:1.32;
   rig.multiplyMatrices(body,trs(pivot,0,0,0,w,w,w,PI+side*.37,.12,-side*.35));
   rig.setPosition(palm);
   glove(rig,side,shade,paint)
 }
 return true
}
