// Close wet-weather pass. Reuse the lamp / shadow uniforms and cache a single
// precipitation query per frame. The local helper is inert without the weather system.
const glazing={value:0},windscreens=[],blades=[V(),V(),V(),V()];
uniforms.glazingWet=glazing;
let glazingTime=-1e5,glazingFrame=-1;
function rainCoat(){
 if(glazingTime===sim&&glazingFrame===frame)return glazing.value;
 glazingTime=sim;glazingFrame=frame;
 const rain=typeof rainPower==='function'?clamp(+rainPower()||0):0;
 return glazing.value=rain
}
// Bilinear sampling of the baked windscreen keeps both blades on each variant's
// curved rake. No physical collision bodies or extra mesh pools are needed.
function glassPoint(P,table,x,t,hp){
 const S=table.length-1,W=table[0].length-1,u=(x+1)*W*.5,v=t*S;
 const i=floor(u),j=floor(v),a=table[j][i],b=table[j][i+1],c=table[j+1][i],d=table[j+1][i+1];
 const du=u-i,dv=v-j;
 const x0=mix(mix(a[0],b[0],du),mix(c[0],d[0],du),dv);
 const y0=mix(mix(a[1],b[1],du),mix(c[1],d[1],du),dv);
 const z0=mix(mix(a[2],b[2],du),mix(c[2],d[2],du),dv);
 const sag=clamp((.983-hp)*1.14)**2*(.54+.47*x0);
 P.set(x0+sag*.029,y0+.017-sag*.052,z0-.021)
}
function bladeLine(m,a,b,size,color){
 const x=b.x-a.x,y=b.y-a.y,z=b.z-a.z;
 cubeAt(m,(a.x+b.x)*.5,(a.y+b.y)*.5,(a.z+b.z)*.5,size,size,hypot(x,y,z)+.007,color,5,atan2(x,z),-atan2(y,hypot(x,z)))
}
function glassSill(id){
 const row=windscreens[id][0];return row[row.length>>1][1]*(id===9?-1:1)
}
function wipeGlass(c,m,hp){
 const panel=windscreens[c.style];if(!panel||hp<.17)return 0;
 if(c.hull<c.hullMax&&GarageWear.compression(c))return 0;
 const w=typeof CabView!=='undefined'&&CabView.wiper?CabView.wiper(c,glazing.value):null;
 const angle=.039+(w?.angle||0);
 const u=cos(angle)*.762,t=sin(angle)*.784;
 const A=blades[0],B=blades[1],C=blades[2],D=blades[3],large=c.style>=8&&c.style!==12;
 for(let k of both){
    if(hp<.31&&k===dentSide(c))continue;
    glassPoint(A,panel,k*.091,.023,hp);
    glassPoint(B,panel,k*(.096+.211*u),.048+.211*t,hp);
    glassPoint(C,panel,k*(.096+.591*u),.048+.591*t,hp);
    glassPoint(D,panel,k*(.096+u),.048+t,hp);
    bladeLine(m,B,C,large?.026:.018,ink);bladeLine(m,C,D,large?.023:.016,ink);
    A.z-=.012;C.z-=.014;
    bladeLine(m,A,C,large?.031:.021,carbon);
    cubeAt(m,C.x,C.y,C.z,.036,.026,.031,grey,5)
 }
 return w?.trail||0
}

// The driver's lamps are driven by one small clock, shared by the instrument
// arrows, exterior lenses and flares. Traffic retains its separate route cues.
// Encoding: 1 left / 2 right / 3 both. A fractional part sweeps the cells.
let driverLamp=null,lastBlink=-1,blinkFrom=0,blinkEnd=0,blinkMask=0,blinkValue=0,request=0,began=0;
function signal(c){
 if(!c||c!==vehicle||c.rig||c.dead||c.style===15)return 0;
 if(driverLamp!==c||lastBlink>sim||sim-lastBlink>.51){
    driverLamp=c;lastBlink=-1;request=blinkMask=blinkEnd=0
 }
 if(lastBlink===sim)return blinkValue;
 lastBlink=sim;
 const u=c.steer||0,speed=abs(c.sp||0),hazard=c.hull<c.hullMax*.24&&speed<1.06;
 const dir=hazard?3:abs(u)>(request?.22:.32)&&speed>.71?(u<0?1:2):0;
 if(dir!==request){request=dir;began=sim}
 // Filter rapid left-right corrections. A sustained new direction still takes
 // over promptly, including when the wheel crosses centre in a single rendered frame.
 const reversing=blinkMask&&dir&&dir!==blinkMask&&dir!==3;
 if(dir&&(sim-began>(reversing?.114:.066)||dir===3||!reversing&&abs(u)>.89)){
    if(blinkMask!==dir){blinkMask=dir;blinkFrom=sim}
    blinkEnd=sim+(dir===3?.16:.32)
 }else if(sim>blinkEnd)blinkMask=0;
 if(!blinkMask)return blinkValue=0;
 const t=((sim-blinkFrom)*1.439)%1;
 return blinkValue=blinkMask+.88*clamp(min(.22+t*4.1,(.59-t)*10))
}
function sweep(v,j){
 const mask=floor(v);return mask&(j<0?1:2)?clamp((v-mask)*1.137):0
}
function brakeMode(c){return (c.sp||0)<-.21?-1:c.brake>.016?1:0}
function ignition(c){
 // The door, sound and camera are started by the same F action. A passenger, service
 // stop or camera change must not replay this once-per-entry lamp sweep.
 if(!c||c!==vehicle||c.style===15||c.rig||c.dead)return -1;
 const t=(sim-c.lastTaken)/.844;
 return t>=0&&t<1?t:-1
}
function lampCode(c){
 return c.hull<c.hullMax&&typeof GarageWear!=='undefined'?(GarageWear.lamps?.(c)??-1):-1
}
function lampPower(c,hp,j,front){
 const code=lampCode(c);
 if(code<0)return j===dentSide(c)&&hp<.33?0:1;
 const k=(code>>((front?0:4)+(j<0?0:2)))&3;
 return k===3?0:k===2?.315+.179*sin(sim*8.1+j*2):k===1?.692:1
}
// Negative light channel leaves curbside lenses on the ambient and
// reflection pass until the first real driver starts this parked car.
function parkedDark(c){
 return c.sidePark&&c!==vehicle&&!c.motorId&&c.lastTaken==null&&!c.driver
}
function lightPack(c){
 if(parkedDark(c))return -1;
 const v=signal(c),bits=floor(v),t=ignition(c);
 return 2*bits+(v-bits)+(c.light>0?1:0)+(t<0?0:8*(1+round(t*24)))+256*(1+lampCode(c))
}
// The fourth instance channel usually carries the door angle. For a roof
// strike its integer part stores three 4-bit compression values and the
// lateral offset. The fractional part still drives the door animation.
function roofPack(c,swing){
 if(!c.hullMax||c.hull>=c.hullMax)return swing;
 const r=GarageWear.compression(c);
 if(!r)return swing;
 const a=round(15*r.nose*r.fade),b=round(15*r.middle*r.fade),d=round(15*r.tail*r.fade);
 if(!(a+b+d))return swing;
 return -8-a-16*b-256*d-4096*round((r.x+1)*2)-(swing>4.5?.875:clamp(-swing*.5,0,.73))
}
