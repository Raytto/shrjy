// GARAGEPLUS START · Tianfu road atelier. Sculpted sections in world metres.
// Rounded painted shoulders, a cut-out wheelhouse and a separately glazed cabin.
// Meshes are baked once per variant. The moving pools own all draw time state.
const GaragePlus=(()=>{
const iron=0x243546,ink=0x101b27,black=0x0a1119,carbon=0x192430,grey=0x536675,silver=0xadc1ce,
   bright=0xe9f7fe,amber=0xffaa32,ruby=0xd82f2b,lemon=0xffea72,sea=0x14dbdf,
   body=-1,alloy=-2,tyre=-3,led=-4,stop=-5,indic=-6,pane=-7,mirror=-8,refl=-9,glassEdge=-10,
   red=-11,blue=-12,matte=-14,rLamp=-15;
const both=[-1,1],O=M(),A=M(),B=M(),C=M(),D=M(),E=M(),F=M(),G=M(),J=M(),K=M();
const cache=[],discs=[],industrial=[],grain=[],classic=[],extras=[],sidecars=[];
const lens=V();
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
function lightPack(c){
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

const vert=`
attribute vec4 detail, lacquer;
attribute vec2 hinge;
uniform float clock;
varying vec3 N,wp,pig;
varying vec4 info;
varying vec3 p0,ding;
varying vec2 zones;
void main(){
 vec3 p=position;vec2 latch=hinge*8.;float type=floor(lacquer.a*15.+.5);
 bool scrap=detail.x<-.5;
 float packLife=scrap?-detail.x-2.:detail.x;
 // An exact 16 bit mask is packed only for a locally damaged car. No
 // additional mesh, material, texture or instance upload is needed.
 float directHit=packLife>=65536.?packLife:0.;
 if(directHit>0.)packLife=1.;
 float code=floor(packLife*.5);
 float health=scrap?-1.:clamp(packLife-code*2.,0.,1.);
 bool buckled=code>=8192.;
 if(buckled)code-=8192.;
 float wear=clamp((.999-health)*1.14,0.,1.);
 ding=vec3(-1.,1.,1.);
 vec3 pn=normal;
 float swing=detail.w;
 float roofCode=0.;
 if(swing<=-8.){
    float encoded=-swing-8.;
    roofCode=floor(encoded);
    swing=fract(encoded)>.81?5.:-2.*fract(encoded);
 }
 if(latch.x>6. && swing<0.){
    vec2 pin=6.-latch,delta=p.xz-pin;
    float c=cos(swing),s=sin(swing);
    mat2 turn=mat2(c,-s,s,c);
    p.xz=pin+turn*delta;pn.xz=turn*pn.xz;
 }
 if(latch.x>6.)latch=vec2(2.48,0.);
 zones=vec2(directHit,max(.45,latch.x));
 if(directHit>0.){
   float z=position.z/zones.y;
   float seam=directHit>131071.5?.215:.096;
   float row=z<-.49?0.:z>.507?3.:z>seam?2.:1.;
   float idx=row*2.+step(.0,position.x);
   float amount=mod(floor(directHit*exp2(-2.*idx)),4.)/3.;
   float endPanel=step(.5,abs(row-1.5)-.49);
   float ripple=sin(12.*position.y+position.z*5.)*sin(position.x*11.+position.z*9.);
   float middle=smoothstep(.482,.834,abs(position.x))*(1.-smoothstep(1.16,1.75,position.y));
   float dent=amount*(.082+.037*ripple+.057*amount);
   p.x-=sign(position.x)*middle*dent*(1.-.613*endPanel);
   p.z-=sign(position.z)*endPanel*dent*smoothstep(.47,1.,abs(z))*1.56;
   p.y-=amount*middle*(.056+.044*ripple);
   if(latch.y>0.&&z<-.49)p.y+=max(0.,-position.z-latch.y)*amount*.184;
   ding=vec3(amount,position.x>0.?1.:-1.,z>0.?-1.:1.);
 }
 if(latch.x>0. && wear>0.){
  // Six quantized zones share the integer part of one instance value.
  // Keep panel state identical across opening doors, main shell and glazing.
  float side=clamp(.54+.47*p.x,.14,1.);
  float along=abs(p.z)/latch.x,end=smoothstep(.57,1.,along);
  float frontWeight=1.-smoothstep(-.821,-.24,position.z/latch.x);
  float rearWeight=smoothstep(.24,.821,position.z/latch.x);
  float localWear=side;
  float frontHit=1.;
  if(code>.5){
     float l=mod(floor(code),4.),r=mod(floor(code*.25),4.);
     float m=mod(floor(code*.0625),4.),n=mod(floor(code*.015625),4.);
     float a=mod(floor(code*.00390625),4.),b=mod(floor(code*.0009765625),4.);
     float lateral=smoothstep(-.636,.636,position.x);
     frontHit=max(l,r)/3.;
     float rearHit=max(a,b)/3.;
     float fore=mix(l,r,lateral),aft=mix(a,b,lateral),mid=mix(m,n,lateral);
     localWear=clamp((mix(mid,fore,frontWeight)+(aft-mid)*rearWeight)/3.,0.,1.);
     // Under the sloped windscreen the whole bonnet is a single moving part.
     if(type==7.)localWear=max(localWear,position.z<-.32?frontHit*.853:position.z>.571?rearHit*.742:0.);
     ding=vec3(localWear,code>=4096.?-1.:1.,max(frontHit,rearHit)<.01?0.:frontHit>=rearHit?1.:-1.);
     side=.062+.938*localWear;
  }
  float force=wear*side;
  float dent=force*end;
  float ripple=sin(position.x*16.3+position.z*7.7)*sin(position.y*14.4);
  float flare=(.163+(.086+.041*ripple)*step(p.y,.46));
  p.z-=sign(p.z)*dent*flare;
  p.x-=p.x*dent*(.061+.026*ripple);
  p.y+=dent*(.063-.169*step(p.y,.46)+.042*sin(p.x*7.9)+.034*ripple);
  float door=(1.-end)*smoothstep(.56,.89,abs(p.x))*force;
  p.x-=sign(p.x)*door*(.083+.025*sin(13.*p.y+3.7*p.z));
  p.y-=door*.041;
  p.x+=smoothstep(1.1,1.63,p.y)*wear*wear*.049*ding.y;
  p.y-=smoothstep(1.,1.83,p.y)*side*wear*wear*.061;
  if(buckled&&!scrap){
    // Fold only the struck end. Keep its axle and the passenger cell
    // in place, and ease the fold out as the vehicle is repaired.
    float severe=.44*smoothstep(.056,.38,wear)+.56*smoothstep(.34,.98,wear);
    float atEnd=smoothstep(.49,.973,along);
    float seam=sin(8.4*position.z+2.3*position.y+.8*sin(6.*position.x));
    float spread=position.z*ding.z<0. ? .45:0.;
    float crush=severe*atEnd*max(spread,smoothstep(.05,.67,side));
    float high=smoothstep(.32,.93,position.y);
    p.z-=sign(position.z)*crush*(.511+.088*seam+.059*ripple);
    p.y+=crush*(high*.56-.134+.072*seam+.062*sin(position.x*8.));
    p.x-=crush*(position.x*.134+.054*ding.y);
    float sideBend=severe*door*(1.-atEnd);
    p.x-=sign(position.x)*sideBend*(.287+.077*seam);
    p.y-=sideBend*.129;
    zones.x=-max(.04,max(crush,sideBend));
  }
  if(latch.y>0.){
    float k=clamp((wear*frontHit-.161)*1.441,0.,1.)*(.323+.064*sin(clock*18.3));
    if(swing>4.5)k=min(k,.187);
    float d=max(0.,-p.z-latch.y);p.y+=d*k;p.z+=d*k*k*.51;
  }
  if(scrap){
     float high=smoothstep(.31,1.363,p.y);
     p.y*=.954-.261*high;
     p.x+=high*(.118-.061*sin(p.z*4.73));p.z-=high*.143;
  }
 }
 if(roofCode>0.){
    float nose=mod(roofCode,16.)/15.;
    float middle=mod(floor(roofCode/16.),16.)/15.;
    float tail=mod(floor(roofCode/256.),16.)/15.;
    float offset=floor(roofCode/4096.)*.5-1.;
    float z=position.z/max(.45,latch.x);
    float press=mix(middle,z<0.?nose:tail,smoothstep(.04,.77,abs(z)));
    press*=clamp(.915+.26*offset*position.x,.59,1.);
    float shell=smoothstep(.28,.81,position.y);
    float corrugation=sin(12.3*position.z+sin(position.x*5.))*sin(9.6*position.x+position.y);
    p.y-=press*shell*(.122+.53*max(0.,p.y-.507)+.056*corrugation);
    p.x+=press*shell*(.086*position.x+.055*offset);
    p.z+=press*shell*(.064*sign(position.z)+.036*corrugation);
    if(press>.07){
      health=min(health,1.-press);
      ding.x=max(ding.x,press);
      zones.x=-press*shell*.81;
    }
 }
 mat3 b=mat3(instanceMatrix);
 N=normalize(b*(pn/max(vec3(dot(b[0],b[0]),dot(b[1],b[1]),dot(b[2],b[2])),vec3(.0000001))));
 wp=(instanceMatrix*vec4(p,1.)).xyz;p0=position;
 info=vec4(type,health,detail.yz);
 pig=lacquer.rgb*(abs(type-1.)<.11||abs(type-13.)<.11?instanceColor:vec3(1.));
 gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
}`;
const finish=sampleShadow+`
varying vec3 N,wp,pig,p0,ding;
varying vec2 zones;
varying vec4 info;
uniform float clock;
uniform vec4 fire,blue;
uniform float glazingWet;
float band(float y,float a,float b){return smoothstep(a-.005,a+.005,y)*(1.-smoothstep(b-.005,b+.005,y));}
float hashC(float x){return fract(sin(dot(vec2(x,21.8),vec2(95.03,138.92)))*314.7151);}
void main(){
 vec3 rd=wp-cameraPosition;float dist=max(.001,length(rd));rd/=dist;
 vec3 n=normalize(N);if(dot(n,rd)>0.)n=-n;
 float fres=pow(max(0.,1.+dot(rd,n)),3.);
 vec3 ref=reflect(rd,n);
 float day=cycle.x,sunset=cycle.y;
 float elev=smoothstep(-.15,.49,ref.y);
 float ray=(ref.x+ref.z*.72)*4.5+wp.x*.043+wp.z*.032,box=floor(ray);
 float skyline=.036+.193*hashC(box);
 float ridge=smoothstep(skyline-.022,skyline+.022,ref.y);
 vec3 sky=mix(vec3(.74,.86,.97),vec3(.29,.54,.79),sqrt(elev));
 vec3 shade=mix(vec3(.085,.15,.198),vec3(.247,.33,.41),.261+.739*hashC(box+1.));
 shade+=vec3(.12,.16,.168)*step(.945,fract(ray*2.));
 vec3 env=mix(shade,sky,ridge)*(.187+.813*day);
 env+=vec3(.994,.486,.267)*sunset*.69*max(dot(ref,solar),0.);
 env+=vec3(.13,.118,.086)*cycle.z*step(.895,fract(ref.y*15.))*step(.572,fract(ray*2.))*(1.-ridge);
 float raw=clamp(dot(ref,sun),0.,1.);
 float glint=pow(raw,48.)*.306+pow(raw,239.)*.66;
 float k=floor(info.x+.5),life=info.y;
 vec2 impactUV=vec2(0.);
 float panelWear=0.;
 if(zones.x>.5){
   float directHit=floor(zones.x+.5);
   float z=p0.z/zones.y;
   float seam=directHit>131071.5?.215:.096;
   float row=z<-.49?0.:z>.507?3.:z>seam?2.:1.;
   float idx=row*2.+step(0.,p0.x);
   float damage=mod(floor(directHit*exp2(-2.*idx)),4.)/3.;
   bool endPanel=row<.5||row>2.5;
   float side=endPanel?1.:smoothstep(.48,.73,abs(p0.x));
   panelWear=damage*side;
   life=1.-panelWear*.913;
   float lengthScale=clamp(zones.y/2.3,.92,1.81);
   float u=endPanel?(abs(p0.x)-.406):p0.z-(row>1.5?.274:-.153)*zones.y;
   float y=endPanel?.603:.655;
   impactUV=vec2(u/lengthScale,p0.y-y*mix(1.,lengthScale,.54));
 }
 float dark=clamp(1.-life,0.,1.);
 float scuff=step(.013,dark)*smoothstep(.572,.864,p0.x)*step(.39,p0.y)*step(p0.y,1.034);
 float alpha=1.;
 vec3 c;
 #ifdef PANE
 vec2 cell=vec2(p0.x+p0.z*.89,p0.y);
 vec2 q=cell-vec2(.24,1.118);
 float cracks=0.;
 if(life<.79||zones.x<0.&&life<.89){
  if(ding.x>=0.){
  float signX=ding.y;
  float sideP=smoothstep(.706,.902,abs(p0.x))*(1.-smoothstep(.522,.982,abs(p0.z)));
  float sill=abs(info.w)>.423?abs(info.w):.816;
  float worn=ding.x;
  float y=p0.y-sill-.192;
  q=mix(vec2(p0.x*signX-.362,y),vec2(p0.z-.021,y-.023),sideP);
  if(zones.x>.5)q=vec2(impactUV.x,impactUV.y-.538);
  float r=length(q),a=atan(q.y,q.x);
  float j=hashC(floor(a*5.5));
  float t=clamp((.881-life)*1.53,0.,1.)*(worn*.771+.229);
  if(zones.x<0.)t=max(t,clamp((1.-life)*2.31,0.,1.)*worn);
  float l=abs(sin(4.*a+sin(23.*r)*.123+sin(61.*r)*.051));
  float f=abs(fract(r*8.+.161*sin(5.*a)+.051*sin(a*13.))-.39);
  float line=1.-smoothstep(.003,.013,l*r);
  float ring=(1.-smoothstep(.007,.036,f))*step(.433,j);
  cracks=max(line,ring*.776)*smoothstep(.04,.14,t)*(1.-smoothstep(.711*t,.746*t+.022,r));
  if(worn>.34&&life<.543&&r<(.552-life)*(.451+.297*j)+.023)discard;
  if(life<.299&&worn>.611&&p0.x*signX>.206&&p0.y<sill+.21+.042*j)discard;
  }else{
  float r=length(q),a=atan(q.y,q.x);
  float l=abs(sin(4.*a+sin(16.*r)*.19));
  float f=abs(fract(r*6.+.208*sin(5.*a)+.042*sin(a*13.))-.41);
  float j=hashC(floor(a*5.5));
  if(life<.32&&p0.x>.416&&p0.z>1.018&&j>.051&&p0.y<1.22+.093*j)discard;
  cracks=max(1.-smoothstep(.023,.058,l*r*3.),(1.-smoothstep(.008,.031,f))*step(.66,j))*step(r,.123+dark*.62);
  if(life<.529&&r<(.53-life)*(.534+.473*j)+.041)discard;
  if(life<.29&&p0.x>.266&&p0.y<1.013+dark*.195+.032*j&&p0.z<.19)discard;
  }
 }
 float glare=band(ref.y,.215,.259)*.121+band(ref.y,.265,.272)*.051;
 float darkGlass=clamp(pig.r,0.,1.);
 c=mix(vec3(.052,.114,.161)*(.64+.36*day),env*.749+.027,.29+fres*.246+elev*.223);
 c+=glare+glint*vec3(1.,.92,.77)*.61;
 c+=vec3(.036,.049,.058)*day*(1.-smoothstep(.013,.082,abs(ref.y-skyline)));
 c=mix(c,vec3(.752,.901,.955),cracks*.83);
 alpha=clamp(.306+darkGlass*.211+.25*fres+.049*elev+.156*glint+.39*cracks,.12,.922);
 if(glazingWet>.017&&k==7.&&dist<17.){
    float wet=glazingWet*(1.-smoothstep(7.,17.,dist));
    // Object-locked beads. Evaporation and replacement occur out of phase.
    vec3 surface=abs(cross(dFdx(p0),dFdy(p0)));
    bool sideGlass=surface.x>max(surface.y,surface.z);
    vec2 lane=(sideGlass?p0.zy:vec2(p0.x,p0.y-abs(p0.z)*.686))*vec2(21.,18.);
    if(!sideGlass&&p0.z<-.09&&abs(info.w)>.1&&info.z>.01){
       float x=abs(p0.x+(info.w<0.?.54:0.));
       float y=max(.004,p0.y-abs(info.w));
       float a=atan(y,max(.002,x-.082));
       float arc=(1.-smoothstep(.676,1.08,length(vec2(x*.961,y))))*
           (1.-smoothstep(info.z*1.53-.087,info.z*1.53+.122,a));
       wet*=1.-.946*arc;
    }
    vec2 ij=floor(lane);
    float h=hashC(ij.x+ij.y*97.);
    float life=fract(clock*(.167+.29*h)+h*7.);
    vec2 uv=fract(lane)-vec2(.206+.492*fract(h*51.1),.616-.348*life*life);
    uv.y*=.93;
    float radius=.036+h*.139;
    float bead=(1.-smoothstep(radius*.67,radius+.021,length(uv)))*
       smoothstep(.024,.215,life)*(1.-smoothstep(.817,1.,life));
    float glintB=1.-smoothstep(.015,radius*.7+.014,length(uv+vec2(.04,-.048)));
    c=mix(c,vec3(.094,.208,.32)+vec3(.67,.81,.853)*glintB,bead*wet*.761);
    c+=wet*(.018+.046*fres)*vec3(.46,.76,.89);
    alpha=clamp(alpha+wet*bead*.314,.104,.957);
 }
 if(k==15.){c=vec3(.266,.377,.455);alpha=pig.r*info.z*.131;}
 #else
 float sh=shadow(wp,n);
 float nl=max(dot(n,sun),0.);
 vec3 light=ambientColor()*(.519+.221*n.y)+sunColor()*(nl*sh+.174);
 vec3 col=pig;
 if(k==1.||k==13.){
   float scratch=abs(p0.y-.713-p0.z*.117);
   float t=step(.009,dark)*step(abs(p0.z-.038),.133+.39*dark);
   float a=step(scratch,.009+.012*dark)+step(abs(scratch-.064),.004+.009*dark)*step(-.16,p0.z);
   float stain=min(1.,a*scuff*t);
   if(zones.x>.5){
      if(panelWear>.01&&dist<52.){
        // Blocky flaked paint, a bare metal lip and an inset dark crease.
        // Use original local positions so the scar follows steering and doors.
        vec2 q=impactUV;
        float grit=hashC(dot(floor(q*vec2(19.,35.)),vec2(1.,93.)));
        float cut=abs(q.y+.194*q.x-.029*sin(17.*q.x));
        float r=length(vec2(q.x*1.86,cut*3.51));
        float extent=.214+.66*panelWear;
        float layer=r+grit*.192-.093;
        float lip=1.-smoothstep(extent-.081,extent,layer);
        float inner=1.-smoothstep(extent-.233,extent-.144,layer);
        float slash=(1.-smoothstep(.008,.026,abs(cut-.043-.103*panelWear)))*
                    (1.-smoothstep(extent*.51,extent*.98,abs(q.x)));
        vec3 steel=mix(vec3(.343,.404,.437),vec3(.851,.898,.894),grit);
        vec3 hollow=mix(vec3(.064,.082,.107),vec3(.162,.187,.204),grit);
        col=mix(col,steel,max(lip,slash*.83));
        col=mix(col,hollow,inner);
        col+=vec3(.206,.221,.232)*step(.805,grit)*inner;
        col=mix(col,vec3(.031,.042,.057),step(.6,panelWear)*inner*(1.-smoothstep(.016,.062,cut)));
      }
   }else if(ding.x>0.&&dark>.004&&dist<39.){
      // Paint loss follows the bent panel in local space. Narrow aluminium
      // rims surround darker scrapes. Marks never slide as the vehicle turns.
      float end=smoothstep(.94,1.691,abs(p0.z));
      float x=mix(p0.z,p0.x*ding.y,end);
      float u=x-mix(.092,.404,end);
      float y=p0.y-mix(.655,.438,end)+u*mix(.131,-.096,end);
      vec2 lattice=floor(vec2((p0.z+p0.x)*94.,p0.y*153.));
      float chip=hashC(lattice.x+142.*lattice.y);
      float d=abs(y+.006*sin(23.*u)+.008*chip);
      float width=(.0046+.015*dark)*(.744+.54*chip);
      float extent=.127+.37*sqrt(dark);
      float scratchA=1.-smoothstep(width,width+.006,d);
      float scratchB=1.-smoothstep(width*.518,width+.003,abs(y+.063+.026*u));
      float scratchC=1.-smoothstep(width*.34,width+.002,abs(y-.041-.062*u));
      float hot=smoothstep(.194,.853,ding.x)*(.77+.23*chip)*(1.-smoothstep(17.,39.,dist));
      float cover=1.-smoothstep(extent*.638,extent,abs(u));
      float gouge=max(scratchA,.827*scratchB+.64*scratchC)*cover*hot;
      float streakMask=(1.-smoothstep(.38,1.,length(vec2(u/(.31+.53*dark),y/(.076+.26*dark)))))*dark*hot;
      stain=clamp(gouge,0.,1.);
      col=mix(col,vec3(.106,.128,.144),streakMask*(.58+.34*chip));
      col=mix(col,vec3(.579,.627,.653),smoothstep(.23,.63,stain));
      col=mix(col,vec3(.086,.108,.122),smoothstep(.571,.84,stain));
      if(dark>.265){
         col=mix(col,vec3(.266,.199,.181),step(.773,chip)*streakMask*.731);
      }
   }else if(ding.x<0.)col=mix(col,vec3(.158,.176,.206),stain);
   if(zones.x<.5)col=mix(col,vec3(.19,.163,.142),dark*dark*.354);
   if(zones.x<-.095){
     vec2 at=vec2(p0.x+p0.z*.79,p0.y);
     float grit=hashC(dot(floor(at*vec2(33.,54.)),vec2(1.,69.)));
     float fold=abs(sin(12.7*at.x+28.4*at.y+sin(8.2*at.x)+.5*grit));
     float torn=smoothstep(.09,.55,-zones.x)*(.57+.43*grit);
     vec3 metal=mix(vec3(.074,.071,.09),vec3(.47,.52,.57),smoothstep(.81,.96,fold));
     col=mix(col,metal,torn*(.44+.56*step(fold,.62)));
   }
 }
 float gloss=(k==1.||k==13.)?1.:k==2.?1.08:k==3.?.09:k==14.?.18:.297;
 float reflK=clamp((.152+.312*fres+.093*elev)*gloss,0.,.62);
 c=col*light*(.894+.148*sh);
 c=mix(c,env*(.513+.633*col),reflK);
 c+=gloss*(vec3(.95,.93,.91)*glint*sh+.127*fres);
 if(k==1.||k==13.){
   float sheen=smoothstep(.043,.179,ref.y)*(1.-smoothstep(.185,.236,ref.y));
   float sec=smoothstep(.46,.523,ref.y)*(1.-smoothstep(.53,.681,ref.y));
   float fine=(1.-smoothstep(15.,42.,dist))*(1.-dark*.687)*.799;
   if(fine>.001){
      // A cool building line below the horizon rolls into the white edge of
      // the sky. The broad lobe stays legible on a 130-pixel chase car.
      float up=clamp(.54+.46*n.y,0.,1.);
      float panel=clamp(.79+.26*up+.106*smoothstep(.181,.664,p0.y),.74,1.18);
      float skylineT=smoothstep(.013,.096,ref.y+.021);
      float skylineB=1.-smoothstep(.166,.431,ref.y);
      float tower=1.-smoothstep(.947,1.,fract(.377*ray+.7));
      float soft=clamp(.71+.179*hashC(floor(.377*ray+.7))+.161*tower,0.,1.);
      float softSky=.37*sec+.52*sheen+.49*skylineT*skylineB*soft;
      float under=1.-smoothstep(-.33,.047,ref.y);
      vec3 clearcoat=vec3(.89,.942,1.)*(.155*softSky+.117*fres+.081*pow(raw,9.));
      clearcoat+=vec3(.89,.768,.591)*sunset*softSky*.20;
      vec3 shift=col*panel*(.162*day+.036)-(.118*day+.021)*col*under;
      float blade=smoothstep(.016,.083,ref.y-skyline)*(1.-smoothstep(.087,.197,ref.y-skyline));
      clearcoat+=.055*blade*vec3(.709,.879,1.);
      vec3 coat=c*(.918+.054*up+.063*day-.079*under)+shift+clearcoat*(.208+.737*day)*(.686+.314*col);
      // Preserve paint saturation at high noon. Compress only the top of
      // the highlight, where pure white would erase a signal or a seam.
      vec3 shoulder=max(vec3(0.),coat-.925);
      coat-=shoulder*(.78*shoulder/(.25+shoulder));
      c=mix(c,coat,fine);
   }
   c+=vec3(.058,.066,.074)*(sheen+.78*sec)*(.4+.6*day)*(1.-dark*.533);
   if(glazingWet>.017&&dist<24.){
      float rain=glazingWet*(1.-smoothstep(9.,24.,dist))*(.33+.67*max(0.,n.y));
      c=mix(c*.968,env*(.41+.872*col)+(.045+.234*glint),rain*(.213+.171*fres));
   }
 }
 c+=col*cityLight(wp)*vec3(.931,.815,.589)*1.2;
 if(k==2.&&dist<21.){
   float metal=(1.-smoothstep(8.,21.,dist))*(.746+.254*day);
   float face=.74+.236*smoothstep(-.53,.014,ref.y)+.273*smoothstep(.29,.89,ref.y);
   c=mix(c,c*face+env*(.109+.118*fres),metal);
 }
 if(k==8.)c=mix(env,vec3(.221,.315,.425),.251)+.21*fres;
 if(k==7.)c=.152*col+.456*env+.269*glint+.057*fres;
 if(k==10.)c=vec3(.02,.034,.046)+env*.263+.037*fres;
 if(k==4.||k==5.||k==6.||k==9.||k==11.||k==12.||k==15.){
    float packLamp=floor(info.w+.005),code=floor(packLamp/256.);
    float request=packLamp-code*256.,beacon=mod(request,2.),test=floor(request*.125);
    float blink=1.-mod(floor(clock*4.12),2.);
    bool broken=life<.001;
    float power=1.;
    if(code>.5){
       if(abs(p0.x)>.147&&abs(p0.z)>.78){
          float lane=(p0.z<0.?1.:16.)*(p0.x<0.?1.:4.);
          float state=mod(floor((code-1.)/lane),4.);
          broken=broken||state>2.5;
          power=state>1.5?.315+.179*sin(clock*8.1+sign(p0.x)*2.):state>.5?.692:1.;
       }
    }else broken=broken||(p0.x*ding.y>.016&&life<.33)||(life<.529&&p0.x*ding.y>.28&&sin(clock*8.1+p0.z)<-.654);
    float a=k==5.?.636+.287*cycle.z+.732*max(0.,info.z):k==4.?.907+.322*cycle.z:k==9.?.783:
        .321+.79*beacon*(k==11.?blink:1.-blink);
    if(k==6.){
       float mask=floor(mod(request,8.)*.5),side=p0.x<0.?mod(mask,2.):step(1.5,mask);
       float v=clamp((info.w-packLamp)*1.14,0.,1.)*side;
       float cell=clamp((abs(p0.x)-.42)*1.72,.0,.81);
       float lit=max(.46*beacon,smoothstep(cell,cell+.18,v));
       c=mix(col*.373+.019,vec3(1.26,.689,.039),lit);
    }else if(k==15.){
       c=info.z<-.21?vec3(1.02,1.132,1.17):col*(.208+.102*day);
    }else{
       c=col*a+.034;
       if(k==5.)c+=max(0.,info.z)*vec3(.08,.069,.042);
    }
    if(test>.5&&(k==4.||k==5.)&&abs(info.z)<.15){
       float tick=(test-1.)/24.,u=abs(p0.x)*.77,pos=tick*1.58-.098;
       float bright=smoothstep(u-.144,u+.04,pos);
       float sweep=1.-smoothstep(.055,.236,abs(pos-u));
       c*=.39+.61*bright;
       c+=sweep*(k==5.?vec3(.578,.124,.037):vec3(.253,.232,.186));
    }
    c=broken?vec3(.038,.046,.056):c*power;
    if((broken||power<.9)&&dist<34.&&abs(p0.z)>.78){
       vec2 uv=vec2(p0.x+.25*p0.z,p0.y);
       float crack=abs(sin(uv.x*37.+uv.y*19.+sin(41.*uv.y)));
       float rim=(1.-smoothstep(.04,.167,crack))*(1.-smoothstep(16.,34.,dist));
       c=mix(c,vec3(.43,.49,.52),rim*.72);
    }
 }
 c*=1.-dark*dark*.125;
 if(life<-.5){
    float ch=clamp(.51+.142*sin(p0.x*8.4+p0.z*14.3)+.28*smoothstep(.23,.94,p0.y),0.,1.);
    vec3 steel=mix(vec3(.121,.128,.139),vec3(.204,.196,.186),ch);
    vec3 car=mix(steel,pig,(k==1.||k==13.)?.24:.051);
    c=car*light*(.83-.412*ch)+.027*env;
 }
 vec3 p=wp-fire.xyz;
 c+=vec3(1.,.523,.166)*fire.w/(1.+dot(p,p)*.18);
 p=wp-blue.xyz;c+=vec3(.019,.541,1.)*blue.w/(1.+dot(p,p)*.239);
 #endif
 float fog=1.-exp(-max(0.,dist-15.)*.00202-pow(dist*.00235,2.));
 c=mix((c-.42)*1.056+.419,hazeColor(rd),fog);
 gl_FragColor=vec4(underwater(c,wp,rd,dist,clock),alpha);
}`;
const painted=new T.ShaderMaterial({uniforms,side:T.DoubleSide,vertexShader:vert,fragmentShader:finish});
const glazed=new T.ShaderMaterial({uniforms,side:T.DoubleSide,vertexShader:vert,fragmentShader:'#define PANE 1\n'+finish,transparent:true,depthWrite:false});
glazed.forceSinglePass=true;

// Wound strips. A seam group only shares normals across gently curving faces.
const tones=[0xffffff,0xffffff,0xb6c9d4,0x162029,0xfff5da,0xff2a23,0xffa219,0x273953,0x8193aa,0x8decff,0x1b2b3d,0xff422f,0x307bff,0xd5dce5,0x101823,0xd4e8ff];
const lerp3=(p,q,t)=>[mix(p[0],q[0],t),mix(p[1],q[1],t),mix(p[2],q[2],t)];
const plus=(p,q,k=1)=>[p[0]+k*q[0],p[1]+k*q[1],p[2]+k*q[2]];
const nrm=v=>{const l=1/(hypot(...v)||1);return v.map(x=>x*l)};
const cross3=(u,v)=>[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
const dot3=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const upward=(p,k)=>[p[0],p[1]+k,p[2]];
const shift=(p,x,y=0,z=0)=>[p[0]+x,p[1]+y,p[2]+z];
const sc=(col,k)=>(clamp(round((col>>16)*k),0,255)<<16)|(clamp(round((col>>8&255)*k),0,255)<<8)|clamp(round((col&255)*k),0,255);
class MeshKit{
 constructor(L=0){this.L=L;this.j=0;this.p=[];this.n=[];this.a=[];this.t=[];this.i=[];this.groups=new Map();this.s=0}
 face(v,col,mat=0){
   const n=v.length;
   if(n<3)return;
   if(col<0){mat=col;col=tones[-mat]}
   let u=cross3(plus(v[1],v[0],-1),plus(v[n-1],v[0],-1));
   if(n>3)u=plus(u,cross3(plus(v[2],v[1],-1),plus(v[3],v[1],-1)));
   if(dot3(u,u)<1e-16)return;
   u=nrm(u);
   let a=this.p.length/3;
   for(let o=0;o<n;o++){
      const p=v[o];
      if(this.s){
        const key=((round(p[0]*2500)*40121+round(p[1]*2500))*40121+round(p[2]*2500))*256+this.s;
        let r=this.groups.get(key);
        if(!r)this.groups.set(key,r=[]);
        r.push(a+o)
      }
      this.p.push(...p);this.n.push(...u);
      this.a.push((col>>16)/255,((col>>8)&255)/255,(col&255)/255,abs(mat));
      this.t.push(this.L,this.j)
   }
   for(let i=2;i<n;i++){
      const u=v[0],w=v[i-1],p=v[i];
      const ax=w[0]-u[0],ay=w[1]-u[1],az=w[2]-u[2],bx=p[0]-u[0],by=p[1]-u[1],bz=p[2]-u[2];
      if(abs(ay*bz-az*by)+abs(az*bx-ax*bz)+abs(ax*by-ay*bx)>1e-11)this.i.push(a,a+i-1,a+i)
   }
 }
 q(a,b,c,d,col,mat=0){this.face([a,b,c,d],col,mat)}
 link(u,v,col,closed=false,mat=0){
   const n=u.length;
   for(let i=0;i<n-(closed?0:1);i++){let k=(i+1)%n;this.q(u[i],u[k],v[k],v[i],col,mat)}
 }
 strip(rows,col,closed=false,mat=0){for(let i=1;i<rows.length;i++)this.link(rows[i-1],rows[i],col,closed,mat)}
 box(x,y,z,w,h,d,col,mat=0,a=0,p=0,r=0){
   let q=trs(A,x,y,z,w,h,d,a,p,r);
   const row=t=>[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]].map(([u,v])=>{lens.set(u,v,t).applyMatrix4(q);return [lens.x,lens.y,lens.z]});
   const lo=row(-.5),hi=row(.5);
   this.link(lo,hi,col,true,mat);this.face(lo,col,mat);this.face(hi,col,mat)
 }
 pipe(a,b,w,h,col,mat=0,caps=false,axis=null){
   let d=nrm(plus(b,a,-1)),k=nrm(cross3(d,axis||(abs(d[1])>.969?[0,0,1]:[0,1,0]))),l=cross3(k,d);
   let row=p=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>plus(plus(p,k,.5*u*w),l,.5*v*h));
   let u=row(a),v=row(b);this.link(u,v,col,true,mat);
   if(caps){this.face(u,col,mat);this.face(v,col,mat)}
 }
 rail(pts,w,h,col,mat=0,axis=null){for(let i=1;i<pts.length;i++)this.pipe(pts[i-1],pts[i],w,h,col,mat,false,axis)}
 disc(x,y,z,r,w,col,axis=0,mat=0,n=12,inner=0){
   const ring=(t,r)=>Array.from({length:n},(_,i)=>{
     let a=TAU*i/n,s=sin(a)*r,c=cos(a)*r;
     return axis===0?[x+t,y+c,z+s]:axis===1?[x+c,y+t,z+s]:[x+c,y+s,z+t]});
   let u=ring(-w/2,r),v=ring(w/2,r);this.link(u,v,col,true,mat);
   if(!inner){this.face(u,col,mat);this.face(v,col,mat)}
   else{let a=ring(-w/2,inner),b=ring(w/2,inner);this.link(u,a,col,true,mat);this.link(v,b,col,true,mat);this.link(a,b,col,true,mat)}
 }
 batch(cap=64,window=false){
   if(!this.i.length)return null;
   for(let r of this.groups.values()){
      if(r.length<2)continue;
      const normals=r.map(i=>this.n.slice(i*3,i*3+3));
      for(let j=0;j<r.length;j++){
         let n=normals[j];
         for(let k=0;k<r.length;k++)if(j!==k&&dot3(normals[j],normals[k])>.559)n=plus(n,normals[k]);
         let l=hypot(...n);
         for(let k=0;k<3;k++)this.n[3*r[j]+k]=n[k]/l
      }
   }
   const g=new T.BufferGeometry();
   // Per-vertex finish, normals and panel weights fit normalized attributes.
   // Local positions retain full precision so glazing and trim share seams.
   const colors=new Uint8Array(this.a.length),normals=new Int16Array(this.n.length),links=new Uint16Array(this.t.length);
   for(let i=0;i<colors.length;i++)colors[i]=round(this.a[i]*(i%4===3?17:255));
   for(let i=0;i<links.length;i++)links[i]=round(this.t[i]*(65535/8));
   for(let i=0;i<normals.length;i++)normals[i]=round(clamp(this.n[i],-1,1)*32767);
   g.setAttribute('position',new T.BufferAttribute(new Float32Array(this.p),3));
   g.setAttribute('normal',new T.BufferAttribute(normals,3,true));
   g.setAttribute('lacquer',new T.BufferAttribute(colors,4,true));
   g.setAttribute('hinge',new T.BufferAttribute(links,2,true));
   g.setIndex(this.i);const b=new Batch(g,cap,true,!window,true,window?glazed:painted);g.dispose();
   if(window)b.mesh.renderOrder=5;
   return b
 }
}
function put(b,mat,paint,hp=1,stop=0,extra=0,t=0){
 if(!b)return false;
 if(glazingFrame!==frame||glazingTime!==sim)rainCoat();
 let j=b.add(mat,paint,hp,stop,extra,t);return j>=0
}
function fit(parent,work,x,y,z,w=1,h=1,d=1,a=0,p=0,r=0){
 return work.multiplyMatrices(parent,trs(G,x,y,z,w,h,d,a,p,r))
}
function cubeAt(m,x,y,z,w,h,d,col,t=5,a=0,p=0,r=0,B=dyn){
 model(m,x,y,z,w,h,d,col,t,a,p,r,B)
}

// Local +X faces out. Rolling is applied before steering, suspension in world Y.
function discKit(kind,level){
 const ix=kind*3+level;
 if(discs[ix])return discs[ix];
 const g=new MeshKit(),far=level===2,close=level===0;
 const n=far?10:close?(kind===6?20:kind===4?22:kind===1||kind===2||kind===5?34:26):13,race=kind===1||kind===2||kind===5,off=kind===3||kind===6,extra=kind===4;
 const w=off?.562:race?.78:extra?.606:.683;
 const arc=(x,r,a)=>[x,cos(a)*r,sin(a)*r];
 const ring=(x,r)=>Array.from({length:n},(_,i)=>arc(x,r,i*TAU/n));
 const lathe=(points,col,mat=0)=>g.strip(points.map(a=>ring(...a)),col,true,mat);
 const core=0x141c24,side=0x202833;
 if(far){
   lathe([[-.5,.88],[-.402,1],[.413,1],[.499,.849],[.5,w]],0x161f25,tyre);
   g.face(ring(-.499,.95),core,tyre);g.face(ring(.505,w),off?grey:0x829098,alloy);
   g.face(ring(.512,w*.586),0x354155,tyre);
   return discs[ix]=g.batch(1200)
 }
 g.s=1;
 lathe([[-.48,.89],[-.39,.973],[-.32,1],[.32,1],[.407,.968],[.483,.865],[.498,w]],side,tyre);
 g.s=0;
 g.face(ring(-.475,.897),core,tyre);
 g.face(ring(.245,w+.032),black,matte);
 lathe([[.501,w*1.018],[.503,w*.949],[.458,w*.907],[.22,w*.893]],kind===6?0x728265:kind===5?0xb5945e:0xb7c1ca,alloy);
 lathe([[.496,w+.032],[.502,w+.026]],0x343c44,tyre);
 const spokes=kind===1?5:kind===2?7:kind===3?6:kind===4?8:kind===5?5:kind===6?9:5;
 if(close){
   lathe([[.443,.931],[.453,.915]],0x343d44,tyre);
   lathe([[.471,.882],[.478,.869]],0x10171d,tyre);
   for(let i=0;i<n;i++){
      const a=i*TAU/n;
      if(off){
         for(let side of both){
           let lo=[[side*.05,.983,a-.071],[side*.472,.959,a-.098],[side*.478,.95,a+.048],[side*.041,.98,a+.079]];
           let hi=lo.map(([x,r,t])=>[x,1.013,t+.011]);
           let top=hi.map(v=>arc(...v));g.link(lo.map(v=>arc(...v)),top,0x252d34,true,tyre);g.face(top,0x242c34,tyre)
         }
      }else{
         for(let side of both){
            g.q(arc(.128*side,1.001,a),arc(.357*side,.993,a+.055),arc(.356*side,.994,a+.091),arc(.128*side,1.001,a+.025),0x0d1318,tyre);
            g.q(arc(.117*side,1.002,a),arc(.117*side,1.002,a+TAU/n),arc(.086*side,1.002,a+TAU/n),arc(.086*side,1.002,a),black,tyre)
         }
      }
      if(i%7<4){
         g.q(arc(.485,.851,a+.015),arc(.485,.851,a+.119),arc(.493,.816,a+.119),arc(.493,.816,a+.015),off?0x7e8a92:0x414c54,tyre)
      }
   }
   lathe([[.305,w*.718],[.331,w*.727],[.331,w*.355]],0x596678,alloy);
   lathe([[.347,w*.693],[.35,w*.666]],0x8b9ba1,alloy);
   lathe([[.35,w*.519],[.35,w*.484]],0x94a1a5,alloy);
   if(race){
      lathe([[.512,w*.953],[.514,w*.925]],kind===1?0xeda84f:kind===2?0x70d6e3:0xceb57e,alloy);
      for(let i=0;i<18;i++){
         const a=i*TAU/18;
         g.q(arc(.359,w*.61,a),arc(.359,w*.67,a+.07),arc(.359,w*.66,a+.117),arc(.359,w*.591,a+.045),0x243447,matte)
      }
   }
 }
 let hub=kind===1?0x516175:kind===2?0xd0dce6:kind===3?0x788895:kind===4?0xacbbc0:kind===5?0xc8a376:kind===6?0x5b7357:0xc2cfd6;
 for(let i=0;i<spokes;i++){
    let p=TAU*i/spokes;
    let twin=kind===1||kind===2||kind===5||kind===0;
    let split=twin?2:1;
    for(let j=0;j<split;j++){
       let a=p+(j===1?.073:-.073)*(split-1),end=p+(j===1?.149:-.149)*(split-1)+(kind===1?.22:kind===2?-.12:.03);
       let hw=twin?.063:extra?.106:.171;
       let v=[arc(.511,w*.199,a-hw*1.82),arc(.481,w*.682,end-hw*1.16),arc(.471,w*.977,end-hw),arc(.471,w*.977,end+hw),arc(.481,w*.682,end+hw*1.16),arc(.511,w*.199,a+hw*1.82)];
       g.face(v,hub,alloy);
       if(close){
          g.link(v,v.map(p=>shift(p,-.066)),sc(hub,.54),true,alloy);
          g.q(v[0],v[1],v[2],arc(.512,w*.201,a),sc(hub,1.28),alloy)
       }
    }
    if(close&&off&&kind!==6){
       const [x,y,z]=arc(.519,w*.793,p);g.disc(x,y,z,.038,.026,silver,0,alloy,6)
    }
 }
 g.disc(.496,0,0,w*.296,.058,off?0x4c595f:0x253140,0,alloy,12);
 g.disc(.532,0,0,w*.147,.025,kind===3||kind===1?amber:kind===2?0x7ad4db:kind===5?0x78593f:silver,0,alloy,close?10:6);
 if(close&&kind!==6)for(let i=0;i<5;i++){
    const [x,y,z]=arc(.537,w*.228,i*TAU/5);g.disc(x,y,z,.023,.021,silver,0,alloy,5)
 }
 return discs[ix]=g.batch(close?256:576)
}
// A steering knuckle moves with suspension and yaw, independently of rim spin.
let shoe=null;
function caliper(){
  if(shoe)return shoe;
  const g=new MeshKit(),outer=[],inner=[];
  for(let k=0;k<7;k++){
     const a=.938+.157*k;
     outer.push([.413,.584*cos(a),.584*sin(a)]);
     inner.push([.421,.36*cos(a),.36*sin(a)])
  }
  g.link(outer,inner,body);
  for(let edge of [outer,inner])g.link(edge,edge.map(u=>shift(u,-.073)),body);
  for(let j of [0,6])g.face([outer[j],inner[j],shift(inner[j],-.073),shift(outer[j],-.073)],iron);
  g.pipe([.429,.114,.457],[.429,-.011,.471],.019,.018,silver,alloy);
  return shoe=g.batch(256)
}
// One shared quad pool for near tyre contact, road glints and wheel spray.
// No persistent particles, no extra light maps and no changes to physics.
// Local anchors, in metres, aligned with the shaped boot. Halos are a
// second, soft component of actual lenses so daylight and night agree.
const markers=[
 [.669,.799,2.238,.437,.787,2.296],[.651,.744,2.277,.438,.738,2.327],
 [.636,.624,2.21,.421,.637,2.266],[.766,.797,2.48,.766,.887,2.49],
 [.696,.809,2.302,.696,.896,2.313],[.683,.579,2.274,.445,.614,2.324],
 [.598,.611,2.332,.404,.621,2.378],[.704,.945,2.435,.469,.946,2.493],
 [1.028,.859,4.141,1.028,.751,4.143],[.912,1.295,2.04,.703,1.301,2.032],
 [.941,1.123,3.104,.722,1.123,3.093],[1.075,.928,2.717,.833,.932,2.716],
 [.651,.759,2.424,.442,.744,2.467],[.99,.895,3.027,.99,.798,3.026],
 [1.026,.927,3.637,1.026,.836,3.637],null,[.187,.711,.974,0,.587,.955]
];
const barTop={12:[.373,1.645,-.028],13:[.859,2.444,2.931],14:[1.023,2.729,3.299]};
function beacon(c,s){return c.siren&&c.hull>c.hullMax*.21&&(floor(sim*4.12)%2===0)===(s>0)}
function beaconTone(id,s){return id===14?s<0?0xff3926:0xffe6ba:s<0?0x228aff:0xff3428}
function serviceBar(c,m,hp,level){
 const id=c.style,top=barTop[id];
 if(!top||id===12)return;
 const [x,y,z]=top;
 for(let s of both){
    if(hp<.29&&s>0)continue;
    const active=beacon(c,s),tint=beaconTone(id,s);
    fit(m,J,s*x,y,z,1,1,1,0,-.009,s*.009);
    cubeAt(J,0,0,-.032,.389,.206,.169,carbon);
    cubeAt(J,0,.012,.009,.357,.166,.124,active?tint:sc(tint,.392),active?7:5);
    if(!level){
       cubeAt(J,0,-.083,-.009,.399,.021,.151,silver);
       for(let j=-1;j<=1;j++)
          cubeAt(J,j*.102,.012,.077,.077,.093,.015,active?j?tint:bright:sc(tint,.65),active?7:5);
       cubeAt(J,0,.097,-.023,.267,.018,.114,active?tint:grey,active?7:5)
    }
 }
}

const stamps=(()=>{
 const m=M(),ground=new T.PlaneGeometry(1,1),paint=new T.ShaderMaterial({
   uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetUnits:-2,
   vertexShader:`
      attribute vec4 detail;
      varying vec4 data;
      varying vec2 st;
      varying vec3 tint,point;
      void main(){
         point=(instanceMatrix*vec4(position,1.)).xyz;
         gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
         st=2.*uv-1.;tint=instanceColor;data=detail;
      }`,
   fragmentShader:`
      uniform float clock;
      uniform vec4 cycle;
      varying vec4 data;
      varying vec2 st;
      varying vec3 tint,point;
      float speck(vec2 p){
         vec3 f=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
         f+=dot(f,f.yzx+33.33);
         return fract((f.x+f.y)*f.z);
      }
      void main(){
         vec3 col=tint;
         float a=data.y,r=dot(st,st);
         if(r>1.)discard;
         if(data.x<.5){
            a*=1.-smoothstep(.084,1.,r);
         }else if(data.x<1.5){
            // Highlight fragments stay attached to the road, not the wheel.
            float q=speck(floor(point.xz*vec2(31.,34.)));
            float f=1.-smoothstep(.0,1.,r);
            float ripple=1.-smoothstep(.03,.76,abs(st.x)+q*.153);
            a*=f*(.71+.29*q)*(.673+.48*ripple+data.z*.62*ripple*q);
         }else if(data.x>2.5){
            float f=1.-sqrt(r);
            a*=f*f*(1.+.33*r);
         }else{
            // Soft mist and very short streaks in a fan behind each wheel.
            float t=.5-.5*st.y,u=st.x/(.265+t*.859);
            float outfall=1.-smoothstep(.34,1.,abs(u));
            float seed=data.w;
            float x=clock*(6.+data.z);
            vec2 q=vec2(u*13.+seed,t*12.-x);
            float band=speck(floor(q)),l=speck(floor(q*vec2(2.31,.531)+.91));
            float edge=smoothstep(.042,.37,t)*(1.-smoothstep(.51,1.,t));
            float w=1.-smoothstep(.067,1.,r);
            float n=1.-smoothstep(.061,.256,abs(fract(q.x)-.5));
            float drops=n*step(.89,band)*smoothstep(.01,.37,fract(q.y));
            a*=sqrt(w)*edge*outfall*(.272+.337*band+.201*l+.992*drops);
            col*=mix(vec3(.41,.587,.755),vec3(1.),cycle.x);
         }
         gl_FragColor=vec4(col,a);
      }`
 });
 paint.forceSinglePass=true;
 const pool=new Batch(ground,224,true,false,false,paint);ground.dispose();pool.mesh.renderOrder=2;
 let sx,sz,ux,uz,y0,grade,bank;
 function put(u,v,w,d,col,tag,alpha,hue=0,rise=0,drift=0,rand=0){
    if(alpha<.012)return;
    const x=ux+sz*u+sx*v,z=uz+sx*u-sz*v,y=y0+grade*v+bank*u;
    let h=contactY(x,z,y);
    if(abs(h-y)>.153)return;
    const spray=tag>1;
    const X=sx*d+sz*drift,Z=-sz*d+sx*drift;
    m.set(sz*w,X,0,x,bank*w,grade*d-rise,1,h+(spray?.062+rise*.5:.033),sx*w,Z,0,z,0,0,0,1);
    pool.add(m,col,tag,alpha,hue,rand)
 }
 function halo(x,y,z,w,h,col,a){
    if(a<.024||pool.mesh.count>222)return;
    lens.set(x,y,z).applyMatrix4(K);
    const e=camera.matrixWorld.elements;
    // This is a visual only sprite. Respect the opaque scene's depth mask.
    m.set(e[0]*w,e[4]*h,e[8],lens.x+e[8]*.064,
          e[1]*w,e[5]*h,e[9],lens.y+e[9]*.064,
          e[2]*w,e[6]*h,e[10],lens.z+e[10]*.064,0,0,0,1);
    pool.add(m,col,3,a,0,0)
 }
 function markerGlints(c,hp,b,t,k){
    const id=c.style,q=markers[id],strobe=barTop[id],roof=strobe&&c.siren;
    if(!q||!roof&&!t&&!b)return;
    const p=camera.position,dx=p.x-c.x,dz=p.z-c.z,r=max(.05,hypot(dx,dz));
    const side=(-sx*dx+sz*dz)/r,seen=clamp((side-.067)*1.42);
    if(seen<.018&&!roof)return;
    const h=id===16?.618:1+(id===8||id===14?.38:id===13?.23:0);
    trs(K,c.x,c.y+(c.heave||0),c.z,1,1,1,-(c.a||0),c.pitch||0,c.roll||0);
    for(const j of both){
       const state=lampPower(c,hp,j,false);
       if(state<=0&&!roof)continue;
       let hot=sweep(t,j)*state;
       if(hot>.04){
          halo(j*q[0],q[1],q[2],1.06*h,h*.61,0xff7400,seen*hot*(.723-.196*k));
          halo(j*q[0],q[1],q[2],.348*h,.099*h,0xffd34a,seen*hot*.76)
       }
       if(b<0&&id!==16){
          halo(j*q[3],q[4],q[5],.91*h,.477*h,0xc5edff,seen*state*(.605-.201*k));
          halo(j*q[3],q[4],q[5],.267*h,.129*h,0xffffff,seen*state*.651)
       }else if(b>0&&id!==16){
          const a=lampsByStyle[id];
          halo(j*a[3],a[4],a[5],1.109*h,.503*h,0xff2610,seen*state*(.59-.21*k))
       }
       if(roof&&beacon(c,j)){
          const [x,y,z]=strobe,col=beaconTone(id,j);
          halo(j*x,y+.061,z,1.51,.807,col,.628+.093*k);
          halo(j*x,y+.069,z+.074,.644,.289,0xeaf9ff,.621);
          if(seen>.33&&id===12)halo(j*.288,1.154,1.448,.604,.297,col,.629*seen)
       }
    }
 }
 return function(c,dist2,hp){
    const ours=c===vehicle;
    if(!c.def||c.rig||c.dead||dist2>31*31||!ours&&(dist2>18*18||quality===0||pool.mesh.count>192))return;
    const f=c.def,id=c.style,bike=id===15||id===16;
    const fade=ours?1:clamp((18-sqrt(dist2))*.204);
    const wet=glazing.value,drive=abs(c.sp||0),speed=clamp((drive-3.1)*.047);
    const small=bike?.55:1;
    const h=clamp((c.roadAngle||0),-.379,.379);
    ux=c.x;uz=c.z;y0=c.y;sx=sin(c.a);sz=cos(c.a);grade=Math.tan(h);
    bank=clamp((c.roll||0)-clamp((c.spinSteer||0)*(c.sp||0)*.0044,-.122,.122)*(f.mass>2?.78:1),-.123,.123);
    if(abs(bank)<.028)bank=0;
    if(abs(grade)<.009)grade=0;
    const elevated=abs(c.y)>.7||grade||bank;
    const b=brakeMode(c),turn=signal(c),k=uniforms.cycle.value.z;
    if(ours)markerGlints(c,hp,b,turn,k);
    if(c.grounded===false||carWater(c))return;
    if(elevated||f.d>5.6)put(0,0,f.w*1.63,f.d*1.224,0x0b101b,0,elevated?.42*fade:.23*fade);
    const trail=ours&&wet>.10&&speed>.06&&quality!==0&&c.sp>0;
    const glow=k*.357+wet*.157,live=ours&&(b||turn||drive>.21||wet>.14||k>.15);
    for(let j of both){
       let x=j*f.track*.5;
       if(bike){if(j>0)break;x=0}
       const w=small*clamp((f.tyre||.238)*3.15,.74,1.287);
       for(let end of both)put(x,f.axle*.5*end,w,small*f.r*3.04,0x050916,0,.55*fade);
       if(!ours)continue;
       if(trail){
          const len=(1.59+3.1*speed)*small,slip=(c.slip||0)*-.069;
          const drift=(j*.57*small+slip)*speed;
          const v=-f.axle*.5-len*.416;
          put(x+drift*.5,v,small*(.708+.98*speed),len,0xe2f3ff,2,wet*(.172+.283*speed),speed,
            small*(.195+.539*speed),-drift,j*35.31);
          if(!bike&&quality>0)put(x+drift*.21,v-.094,small*(.45+.49*speed),len*.881,0xb9cce7,2,
            wet*(.123+.169*speed),speed*1.5,.159+.287*speed,-drift*.39,j*21.47+25.4)
       }
       const gain=live?lampPower(c,hp,j,false):0;
       if(!gain)continue;
       const lit=sweep(turn,j),back=b<0,brake=b>0;
       const a=lit>.5?.109+glow*1.27:back?.103+glow*1.18:brake?.077+glow*.89:glow*.386;
       if(a<.027)continue;
       const red=lit>.5?0xff840c:back?0xc5efff:0xff3315;
       const width=small*((back?1.93:1.03)+.59*wet);
       const length=small*((back?3.01:1.78)+wet*1.813);
       put(x*(bike?1:.88),-f.d*.491-length*.237,width,length,red,1,a*gain,wet);
    }
 }
})();

function rolling(c,p,m,level,hp){
 const radius=p.r,b=discKit(p.rim,level),spin=level===2?0:c.tyrePhase??-(c.trip||0)/radius;
 const Dmg=clamp((.79-hp)*1.343),v=clamp(abs(c.sp||0)/9),hitSide=dentSide(c),hitEnd=strike(c)?.end||-1;
 let idx=0;
 for(let end of both)for(let right of both){
    const off=c.susp?.[idx++]||0;
    const steer=(end<0?c.turn||0:0),loose=right===hitSide?Dmg*Dmg*(end===hitEnd?1:.563):0;
    let x=right*(p.track*.5+.064*loose),
        yaw=steer+right*loose*(.079+.116*sin(spin*.91)*v),z=end*p.axle*.5;
    fit(m,C,x,radius,z,1,1,1,yaw,0,-right*loose*(.12+.093*cos(spin)*v));
    C.elements[13]+=off-(c.heave||0)+.01*loose*(1+.74*sin(spin));
    if(!level&&p.race){
       fit(C,D,0,0,0,p.tyre*right,radius,radius);
       put(caliper(),D,p.id===6?lemon:0xfb3a22,hp)
    }
    fit(C,D,0,0,0,p.tyre,radius,radius,right>0?0:PI,right*spin);
    put(b,D,0xffffff,hp);
 }
}
// The bonnet and shoulder heights are independent. All stations are in metres.
// Cabin starts at the base of the windscreen, then A crown, C crown and rear sill.
function special(id,w,d,h,axle,track,r,tyre,rim,rise,roof,cabin,slices){
 let p=classic[id]={id,w,d,h,axle,track,r,tyre,rim,rise,roof,cabin,slices,
   H:d*.5,W:w*.5,race:id===2||id===5||id===6,field:id===3||id===4||id===7,
   dash:id===4||id===3||id===7,estate:id===0||id===7,
   aw:r+(id===4?.105:id===3||id===7?.082:.058)};
 return p
}
// Civic wagon. Long cargo glass and full-height rear lights.
special(0,1.846,4.624,1.513,2.768,1.576,.337,.222,0,.176,1.513,
 [-1.117,-.458,1.382,1.981,.713,.901,.987],
 [[-2.312,.761,.657,.632],[-2.159,.881,.711,.714],[-1.878,.914,.761,.788],[-1.42,.923,.819,.861],[-1.09,.917,.856,.876],[-.68,.907,.805,.887],[.29,.903,.739,.907],[1.401,.923,.816,.939],[1.881,.902,.934,.976],[2.241,.869,1.01,.965],[2.312,.822,.939,.892]]);
// Airport cab, a short notchback with a raised trunk.
special(1,1.848,4.699,1.728,2.78,1.576,.338,.221,0,.182,1.518,
 [-1.116,-.427,.882,1.654,.712,.894,.996],
 [[-2.3495,.771,.629,.623],[-2.215,.883,.693,.725],[-1.813,.918,.754,.792],[-1.363,.924,.826,.852],[-1.105,.913,.85,.869],[-.406,.904,.811,.887],[.446,.905,.804,.915],[1.37,.924,.946,.96],[1.961,.898,.983,.981],[2.29,.874,.96,.933],[2.3495,.803,.894,.836]]);
// Red coupe with a long nose, short deck, two raised dorsal creases.
special(2,1.92,4.565,1.331,2.681,1.631,.354,.26,5,.119,1.331,
 [-.802,.029,.683,1.652,.667,.84,.906],
 [[-2.2825,.717,.479,.463],[-2.103,.885,.544,.592],[-1.824,.946,.594,.714],[-1.403,.959,.672,.814],[-1.085,.947,.749,.79],[-.899,.916,.794,.799],[-.39,.888,.702,.791],[.42,.898,.692,.804],[.956,.943,.762,.879],[1.389,.96,.87,.922],[1.823,.937,.877,.904],[2.124,.899,.912,.864],[2.2825,.781,.774,.718]]);
// Compact utility pickup. Deep inset bed behind a short double cabin.
special(3,1.91,5.08,1.785,3.071,1.599,.378,.274,3,.245,1.785,
 [-1.262,-.68,.79,1.031,.778,1.103,1.149],
 [[-2.54,.789,.854,.811],[-2.411,.902,.981,.941],[-2.149,.94,1.022,1.027],[-1.537,.954,1.063,1.069],[-1.186,.938,1.091,1.087],[-.233,.926,.977,1.092],[.88,.933,.961,1.113],[1.087,.948,.729,1.126],[1.541,.955,.721,1.129],[2.391,.942,.726,1.121],[2.54,.894,.763,1.082]]);
// Trail scout with an open top, tubular roll cage and folded soft roof.
special(4,1.989,4.91,2.059,2.96,1.661,.424,.307,3,.299,1.931,
 [-1.106,-.802,1.6,1.728,.786,1.144,1.192],
 [[-2.455,.754,.595,.609],[-2.294,.841,.66,.713],[-2.185,.914,1.034,.936],[-2.05,.981,1.087,1.022],[-1.535,.992,1.113,1.044],[-1.115,.941,1.136,1.108],[-.57,.901,.957,1.114],[.88,.901,.948,1.131],[1.521,.994,.972,1.141],[1.97,.957,1.164,1.11],[2.128,.903,1.156,1.102],[2.223,.831,.832,.829]]);
// Wide, sharply creased wedge, mid-mounted canopy.
special(5,1.994,4.679,1.247,2.713,1.672,.358,.282,1,.106,1.247,
 [-1.209,-.198,.587,1.442,.692,.787,.867],
 [[-2.3395,.688,.457,.418],[-2.151,.883,.485,.527],[-1.911,.966,.522,.643],[-1.532,.991,.631,.814],[-1.279,.972,.692,.807],[-1.101,.949,.75,.764],[-.752,.914,.693,.749],[-.142,.901,.671,.739],[.536,.934,.72,.796],[.928,.987,.798,.879],[1.393,.997,.834,.941],[1.773,.984,.812,.882],[2.152,.949,.846,.831],[2.3395,.851,.776,.704]]);
// Two-tone streamliner. Compound swell over the front arch and a continuous tail.
special(6,2.002,4.787,1.295,2.757,1.674,.366,.287,2,.116,1.295,
 [-1.153,-.248,.702,1.73,.681,.821,.943],
 [[-2.3935,.689,.495,.483],[-2.281,.834,.531,.581],[-2.081,.935,.551,.653],[-1.893,.971,.617,.758],[-1.553,.994,.691,.851],[-1.321,.986,.72,.863],[-1.069,.94,.769,.796],[-.726,.911,.668,.781],[-.067,.914,.604,.798],[.533,.954,.713,.865],[.943,.994,.825,.938],[1.407,1.001,.866,.994],[1.858,.981,.881,.959],[2.19,.945,.902,.885],[2.333,.88,.846,.805],[2.3935,.741,.763,.719]]);
special(7,1.993,5.032,1.925,2.984,1.667,.396,.266,0,.226,1.849,
 [-1.311,-.641,1.543,2.122,.794,1.111,1.22],
 [[-2.516,.769,.789,.757],[-2.386,.923,.945,.931],[-2.16,.968,1.011,1.002],[-1.507,.996,1.082,1.056],[-1.284,.983,1.095,1.079],[-.664,.97,1.038,1.102],[.693,.971,.943,1.135],[1.568,.996,1.028,1.173],[2.151,.979,1.202,1.199],[2.419,.945,1.214,1.175],[2.516,.865,1.094,1.04]]);
special(12,1.938,4.971,1.712,2.911,1.631,.358,.251,0,.175,1.503,
 [-1.148,-.394,.882,1.78,.751,.913,1.034],
 [[-2.4855,.784,.612,.581],[-2.352,.895,.731,.726],[-2.047,.939,.807,.823],[-1.431,.969,.874,.874],[-1.098,.951,.897,.918],[-.606,.942,.818,.903],[.333,.942,.865,.951],[1.49,.969,.994,.996],[2.032,.951,1.02,.997],[2.392,.918,1.013,.965],[2.4855,.814,.939,.854]]);
// Tangents for the shoulder and both shut-lines. Locally monotone interpolation
// keeps the wheelbase and all measured station extents intact, even on the short
// return from the bonnet to the nose. Calculated once when baking the body.
function tangents(p){
 const a=p.slices;
 return p.tan=a.map((cur,i)=>{
    const a0=a[max(0,i-1)],a1=a[min(i+1,a.length-1)];
    return cur.map((x,j)=>{
       if(!i||i===a.length-1)return (a1[j]-a0[j])/(a1[0]-a0[0]);
       const l=cur[0]-a0[0],r=a1[0]-cur[0],u=(x-a0[j])/l,v=(a1[j]-x)/r;
       return u*v<=0?0:3*(l+r)/((2*r+l)/u+(2*l+r)/v)
    })
 })
}
function profile(p,z){
 const a=p.slices;
 for(let i=1;i<a.length;i++){
   const m=a[i-1],n=a[i];
   if(z>n[0]&&i<a.length-1)continue;
   const t=clamp((z-m[0])/(n[0]-m[0]));
   if(p.race||p.id===4){
     const A=p.tan||tangents(p),u=t*t*(3-2*t),v=t*(1-t)*(n[0]-m[0]);
     const at=j=>mix(m[j],n[j],u)+v*((1-t)*A[i-1][j]-t*A[i][j]);
     return [at(1),at(2),at(3)]
   }
   return [mix(m[1],n[1],t),mix(m[2],n[2],t),mix(m[3],n[3],t)]
 }
}
function belt(p,z){
 const [a,b,c,d,w,f,r]=p.cabin;
 return mix(f,r,clamp((z-a)/(d-a)))
}
function shoulder(p,z){
 const [w,h,k]=profile(p,z);
 const u=abs(abs(z)-p.axle*.5),m=u<p.aw;
 const y=m?p.r+sqrt(max(0,p.aw*p.aw-u*u)):p.rise;
 const d=k-y-.052;
 const q=max(k,y+.052)+(p.race&&m?max(0,.065-abs(d))**2*3.846:0);
 return [w,h,q,y]
}
// Sample the two ends transversely instead of fanning all the triangles at
// the deck centre. The outer shoulder can now roll over the boot with its own
// radius while keeping the optical strips and the wheel opening independent.
function closeHull(g,p,s,R,e,level){
 const U=[5,6,7,8,9].map(j=>abs(R[j][0]/R[5][0]));
 const vertical=[];
 const main=R[1],top=R.slice(5),z=main[2];
 for(let k=1;k<=4;k++){
    const edge=R[k],row=[];
    for(let j=0;j<U.length;j++){
       const x=U[j],q=x*x;
       let a=mix(z,edge[2],q);
       if(k===4)a=mix(a,R[5][2],.238*(1-q));
       const y=mix(edge[1],min(edge[1],top[j][1]-.018),1-q);
       row.push([edge[0]*x,y,a])
    }
    vertical.push(row)
 }
 const toe=vertical[0].map(v=>[v[0]*.895,v[1]-.005,v[2]-.087*e]);
 g.link(toe,vertical[0],carbon,false,matte);
 g.q(main,R[0],[0,R[0][1],R[0][2]],[0,main[1],main[2]],carbon,matte);
 // Narrow highlight follows the tail edge, rather than a row of flat triangles.
 if(!level)vertical.push(top.map((v,j)=>{
    const q=lerp3(vertical[3][j],v,.593);
    q[2]+=e*.012*(1-U[j]**2);return q
 }));
 vertical.push(top);
 g.s=e>0?178:179;
 for(let i=1;i<vertical.length;i++){
    const a=vertical[i-1],b=vertical[i];
    for(let j=1;j<5;j++){
       const c=p.id===6&&e>0&&i===vertical.length-1&&j>1?0x142652:body;
       if(s<0)g.q(a[j-1],a[j],b[j],b[j-1],c);
       else g.q(a[j-1],b[j-1],b[j],a[j],c)
    }
 }
 g.s=0
}
// Two extra strips carry the rolled upper return without changing any of the
// landmark vertices used for glazing, adaptive lamps and opening doors.
function shoulderBridge(R,j,s){
 const a=R[j],b=R[j+1],q=lerp3(a,b,.5);
 const l=hypot(a[0]-b[0],a[1]-b[1]);
 if(j===3)q[0]+=s*min(.008,l*.084);
 else if(j===4){q[0]+=s*min(.009,l*.117);q[1]+=min(.008,l*.125)}
 else if(j===5){q[1]+=clamp((a[1]-b[1])*.127,-.009,.019);q[0]+=s*.004}
 return q
}
function shell(g,p,level){
 const {H,W,id,axle,track,aw,r,rise,slices,race,field,cabin}=p;
 const [front,fTop,rTop,rear]=cabin;
 if(race){g.port=[];g.starboard=[]}
 const rows=new Set(slices.map(v=>v[0])), hi=!level,mid=level===1;
 rows.add(front);rows.add(rear);rows.add(0);
 const graded=race||id===4;
 const n=hi?(graded?22:16):mid?(graded?11:9):5;
 if(graded&&level<2){
    for(let i=1;i<slices.length;i++){
       const a=slices[i-1][0],b=slices[i][0],m=ceil((b-a)/(hi?.125:.226));
       for(let j=1;j<m;j++)rows.add(mix(a,b,j/m))
    }
    if(race&&hi)for(let d of [.03,.053,.106,.177]){
       rows.add(-H+d);rows.add(H-d)
    }
 }
 for(let s of both){
   const z=axle*.5*s;
   rows.add(z-aw-.003); rows.add(z+aw+.003);
   for(let i=0;i<=n;i++)rows.add(z-aw*cos(PI*i/n))
 }
 const Z=Array.from(rows).sort((a,b)=>a-b);
 const end=slices[slices.length-1][0];
 let base=track*.5-p.tyre*.5-.057;
 g.box(0,rise+.128,0,base*2,.234,H*1.856,black,matte);
 g.box(0,rise+.214,0,W*1.872,.195,axle-2*aw-.036,carbon,matte);
 for(let s of both){
   let prev=null,last=Z[0],nearSeat=false;
   for(let i=0;i<Z.length;i++){
     const z=Z[i],u=abs(abs(z)-axle*.5),[w,h,q,y]=shoulder(p,z);
     const inArch=u<=aw+.0001;
     const f=clamp((aw+.174-u)/.342);
     const lower=p.field?.026:.043;
     const back=(z>=rear-.002),inside=(z>=front+.0001&&z<=rear-.0001);
     const wind=z>=front-.001&&z<=rear+.001;
     const open=id===3&&back;
     const k=wind?max(q,belt(p,z)-.049):q;
     const peak=wind?max(q+.031,belt(p,z)+.007):q+.037;
     const blend=race?clamp(min(z-front+.124,rear+.144-z)/.209):0;
     const t=race?mix(h,mix(peak,h,.529),blend*blend*(3-2*blend)):wind?mix(peak,h,.529):open?peak:h;
     const skirt=w-lower*(1-f),tuck=race?.053:.034;
     const d=field?.026:.016;
     const hip=race?.678:.589;
     const edge=min(peak-.018,max(k-.052,y+.022));
     const close=abs(z)>H*.76?sqrt(clamp((abs(z)-H*.76)/(H*.254))):0;
     const lean=field?.024:id===5?.104:.071;
     const arc=clamp((abs(z)-H*.774)/(H*.226));
     const zr=z-(z<0?-1:1)*(race?arc*arc*lean:close*close*lean);
     const a=s*base;
     let ring=[
        [a,y-.011,z],
        [s*skirt,y,z],
        [s*(w-.013+f*.013),mix(y,edge,hip),z],
        [s*w,edge,zr*.242+z*.758],
        [s*(w-.009),k+.007,zr],
        [s*w*(id===4?.901:.939),peak,zr],
        [s*w*.808,t+(race?.018:.008),zr],
        [s*w*(id===5?.539:.604),t+(id===2?.034:id===5?-.008:.013),zr],
        [s*w*.427,t+(race?.006:.012),zr],
        [0,t+(id===2?.028:.015),zr]
     ];
     if(race&&inArch){
        // Clear the full inner tyre width. Wide arches sit above the low bonnet.
        ring[6][1]=max(ring[6][1],y+.034);
        ring[7][1]=max(ring[7][1],y-.037)
     }
     if(race){
        // Carry the fender crest into a narrow sill. Each coupe has a distinct
        // break line: chisel (5), convex (6), or long-nose double ridge (2).
        const flare=(id===6?.021:id===5?.013:.016)*(1-clamp((abs(z)-H+.5)/.5));
        ring[4][0]-=s*flare*.137;ring[4][1]-=.007;
        ring[5][0]-=s*flare*.69;
        ring[6][1]+=flare*(id===6?.78:.346);
        if(id===6)ring[7][1]+=flare*.437;
        ring[2][0]+=s*(1-f)*.012
     }
     if(race&&z<=front+.0001)(s>0?g.starboard:g.port).push({z,r:ring});
     if(open){
       ring[5][0]=s*(w-.097);ring[5][1]=peak;
       for(let j=6;j<=9;j++)ring[j][1]=h+.013
     }
     if(field&&id===4&&!wind){
        ring[5][0]=s*(w-.102);ring[6][0]=s*(w-.226)
     }
     if(prev){
        const mid=(z+last)*.5;
        const interior=mid>front&&mid<rear;
        const openBed=id===3&&mid>rear;
        const split=id===6?mid>1.02:id===12&&mid>-.94&&mid<1.103;
        for(let j=0;j<(interior?6:9);j++){
           if(level===2&&(j===7||j===8))continue;
           let col=j===0?0x101820:j===1&&id===4?carbon:
             (openBed&&j>5?0x25303b:id===6&&j>=6&&mid>.56?0x142652:body);
           if(id===4&&j===5&&mid<front)col=0x323f4e;
           if(level===2&&j===6){g.q(prev[6],ring[6],ring[9],prev[9],col);continue}
           g.j=(!level&&j>=6&&mid<front-.009&&mid>-H+.172)?-front:0;
           if(race){
              g.s=!j?0:j>=6?92:j>=3?91:90;
              const patch=(a,b,u,v)=>s<0?g.q(a,b,v,u,col,j===0?tyre:0):g.q(a,u,v,b,col,j===0?tyre:0);
              if(hi&&j>=3&&j<=5){
                 const a=i===1?lerp3(prev[j],prev[j+1],.5):shoulderBridge(prev,j,s),b=i===Z.length-1?lerp3(ring[j],ring[j+1],.5):shoulderBridge(ring,j,s);
                 patch(prev[j],ring[j],a,b);
                 patch(a,b,prev[j+1],ring[j+1])
              }else patch(prev[j],ring[j],prev[j+1],ring[j+1])
           }else{
              g.s=(j===0||j===5)?0:2+(s+1)*12+(j>=6?3:j>=3?2:1);
              g.q(prev[j],ring[j],ring[j+1],prev[j+1],col,j===0?tyre:0)
           }
           if(hi&&race&&g.j>0){
              // A turned-down lip and the black inner stamping are visible
              // from the driver's seat when the front panel no longer sits flush.
              const skin=[prev[j],ring[j],ring[j+1],prev[j+1]];
              const lining=skin.map(u=>upward(u,-.027));
              g.face(lining,0x162633,matte);
              if(j===6)g.q(skin[0],skin[1],lining[1],lining[0],0x3f515d);
              if(i===1||last<=-H+.17||(i>1&&.5*(Z[i-2]+last)<=-H+.172)){
                 g.q(skin[0],skin[3],lining[3],lining[0],0x344453);
                 g.pipe(shift(lining[0],0,.005,.024),shift(lining[3],0,.005,.024),.018,.014,iron)
              }
           }
           g.s=0;g.j=0
        }
        if(interior)g.q(prev[6],ring[6],[ring[6][0],rise+.201,z],[prev[6][0],rise+.201,last],carbon,matte);
        if(hi&&mid<front-.018&&mid>-H+.165){
           const a=upward(prev[6],.002),b=upward(ring[6],.002);
           g.q(a,b,shift(b,.009*s,-.001),shift(a,.009*s,-.001),sc(iron,1.18),matte)
        }
        
     }
     if(open&&i===Z.length-1){
       // A real opening behind the independent gate avoids folded faces and
       // leaves the dark ribbed cargo floor visible if the gate comes off.
       const mid=[s*.667,.799,z-.051],bot=[s*.694,.576,z-.053];
       g.q(ring[0],ring[1],ring[2],bot,body);
       g.q(ring[0],bot,[0,.576,z-.053],[0,y-.011,z],body);
       g.face([ring[2],mid,bot],body);
       g.q(bot,[0,.573,z-.053],[0,.793,z-.049],mid,body);
       g.q(ring[2],ring[3],ring[4],mid,body);
       g.q(ring[4],ring[5],ring[6],mid,body);
       g.q([0,.804,z-.055],mid,[s*.678,.804,z-.131],[0,.804,z-.131],carbon,matte)
     }else if(race&&(i===0||i===Z.length-1)){
       closeHull(g,p,s,ring,z<0?-1:1,level)
     }else if(i===0||i===Z.length-1){
       for(let j=0;j<5;j++){
          const a=ring[j],b=ring[j+1];
          g.q(a,b,[0,b[1],b[2]],[0,a[1],a[2]],j<1?carbon:body)
       }
       for(let j=5;j<9;j++)g.face([ring[j],ring[j+1],[0,ring[5][1],ring[5][2]]],body);
     }
     if(abs(z-front)<.0001||abs(z-rear)<.0001){
       const c=ring[6],b=ring[9];
       g.q(c,b,[0,rise+.201,z],[c[0],rise+.201,z],black,matte)
     }
     prev=ring;last=z
   }
   if(level===2)continue;
   for(let t of both){
      const u=axle*.5*t;
      const arc=(a,rr,dx,lower=0)=>{
         const z=u-rr*cos(a),x=profile(p,z)[0]+dx;
         return [s*x,r+rr*sin(a)-lower,z]
      };
      let rows=[];
      const trim=field?id===4?.089:.064:race?.029:.038;
      for(let i=-1;i<=n+1;i++){
         let a=PI*clamp(i/n),dy=i<0||i>n?r-rise:0;
         rows.push([arc(a,aw,-.054,dy),arc(a,aw-.005,.006,dy),arc(a,aw+.012,.009,dy),arc(a,aw+trim,.002,dy),arc(a,aw+trim+.012,-.021,dy)])
      }
      for(let j=0;j<4;j++){
         g.s=j+81;g.strip(rows.map(v=>[v[j],v[j+1]]),j===0?black:j===1?iron:field?j===2?0x283340:0x46525a:body)
      }
      g.s=0;
      const arcCap=rows.map(row=>[s*base,row[0][1],row[0][2]]);
      g.face(arcCap,0x121923,tyre);
      if(hi)g.rail(rows.map(row=>row[2]),.008,.011,field?0x576977:sc(carbon,1.52))
   }
   const low=race?.126:field?.291:.183;
   const z=axle*.5-aw,a=z-.033;
   const stepW=id===4?.126:.055;
   const step=(t,k)=>{const w=profile(p,t)[0];return [s*(w+k),rise,t]};
   const skirt=[step(-a,-.041),step(-a+.178,.008),step(a-.287,.013),step(a,-.017)];
   const skirt2=skirt.map(([x,y,z],i)=>[x+s*stepW*.417,y-.017+.018*abs(i-1.5),z]);
   g.link(skirt,skirt2,iron);
   g.link(skirt2,skirt2.map(q=>upward(q,.055)),id===4?iron:carbon);
   g.link(skirt2.map(q=>upward(q,.054)),skirt.map(q=>upward(q,.113)),field?grey:body);
   if(hi){
      g.rail(skirt.map(q=>shift(q,s*stepW*.291,.068)),.012,.013,id===5?amber:id===6?sea:0x92a4ad);
      if(field)for(let i=-3;i<=3;i++)g.box(s*(profile(p,i*.232)[0]+.03),rise+.044,i*.232,.092,.083,.037,black,matte);
      g.box(s*.489,rise+.044,-.082,.111,.103,axle+.541,0x354451,matte);
      g.box(s*.427,rise+.081,axle*.5,.214,.194,.633,carbon,matte);
   }
 }
 if(!level&&id!==4){
   // Recess, louvers and a matching inner bonnet make the hinge readable at low HP.
   const [,t]=profile(p,front-.08);
   g.box(0,t-.287,front-.376,1.239,.118,.753,ink,matte,0,-.146);
   for(let j=-4;j<=4;j++)g.box(.124*j,t-.21,front-.354,.071,.063,.599,0x394451,matte,0,-.157)
 }
}
function corner(g,p,s,e,y,l,t,col){
 const z=p.H*e,w=profile(p,z)[0],back=e>0;
 const iris=[[[w*.905*s,y,z+.027*e],1],[[s*(w+.006),y,z+.023*e],1]];
 for(let step of [.047,.168,.382,.612,.856,1]){
    let d=step*l,u=z-e*d,[x,h,k]=profile(p,u);
    let y1=mix(y,k-(back?.081:.077),step);
    iris.push([[s*(x+.011),y1,u],1-.927*step*step])
 }
 let bg=iris.map(([v,a])=>[upward(v,-.663*t*a),upward(v,.317*t*a)]);
 let line=iris.map(([v,a],i)=>{
    const shiftK=i<2?.003:.007;
    return [shift(v,s*shiftK,-.191*t*a,i<2?.006*e:0),shift(v,s*shiftK,.094*t*a,i<2?.006*e:0)]
 });
 g.strip(bg,back?0x481820:carbon);
 g.strip(line,col);
 if(!back&&t>.111)g.strip(iris.slice(3,7).map(([v,a])=>[shift(v,.008*s,-.291*t*a),shift(v,.008*s,-.487*t*a)]),indic)
}
// Compress the four corners around a rounded plan form. Recalculate face normals
// after die shaping so highlights continue around the corner.
function sculpt(g,p){
 const H=p.H,W=p.W,race=p.race;
 const xyz=g.p;
 let moved=false;
 for(let i=0;i<xyz.length;i+=3){
    const x=xyz[i],a=abs(x),y=xyz[i+1],z=xyz[i+2],f=z<0,e=f?-1:1;
    const t=clamp((abs(z)-(H-.508))/.53);
    if(t<=0||p.id===4&&!f)continue;
    const s=clamp((a-W*.436)/(W*.566));
    const lean=f?(race?.219:p.field?.138:.181):race?.143:.136;
    const end=t*t*(3-2*t);
    const y0=clamp((p.rise+.19-y)/.19);
    xyz[i+2]=z-e*(end*(s*s*lean+(f?(race?.043:.067):.079)+y0*.042));
    xyz[i]=x-(x<0?-1:1)*(.009+.022*y0)*s*end;
    moved=true
 }
 if(!moved)return;
 const area=race?new Float32Array(xyz.length):null;
 for(let i=0;i<g.i.length;i+=3){
    const ia=3*g.i[i],ib=3*g.i[i+1],ic=3*g.i[i+2];
    if(abs(xyz[ia+2])<H-.544&&abs(xyz[ib+2])<H-.544&&abs(xyz[ic+2])<H-.544)continue;
    const ux=xyz[ib]-xyz[ia],uy=xyz[ib+1]-xyz[ia+1],uz=xyz[ib+2]-xyz[ia+2];
    const vx=xyz[ic]-xyz[ia],vy=xyz[ic+1]-xyz[ia+1],vz=xyz[ic+2]-xyz[ia+2];
    const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,mag=hypot(nx,ny,nz);
    if(mag<1e-9)continue;
    for(let j of [ia,ib,ic])if(area){
       area[j]+=nx;area[j+1]+=ny;area[j+2]+=nz
    }else{g.n[j]=nx/mag;g.n[j+1]=ny/mag;g.n[j+2]=nz/mag}
 }
 if(area)for(let j=0;j<area.length;j+=3){
    if(!(area[j]||area[j+1]||area[j+2]))continue;
    const k=hypot(area[j],area[j+1],area[j+2]);if(k<1e-11)continue;
    g.n[j]=area[j]/k;g.n[j+1]=area[j+1]/k;g.n[j+2]=area[j+2]/k
 }
}
// Pixel-engraved district tags are baked into each car's existing shell.
// The same panel reads from the front or rear. Adjacent pixels share a quad.
function districtTag(g,id,y,z,sign=1){
 const key='TF'+String(id+1).padStart(2,'0');
 const font={T:[7,2,2,2,2],F:[7,4,7,4,4],
    0:[7,5,5,5,7],1:[2,6,2,2,7],2:[7,1,7,4,7],3:[7,1,7,1,7],4:[5,5,7,1,1],
    5:[7,4,7,1,7],6:[7,4,7,5,7],7:[7,1,1,1,1],8:[7,5,7,5,7],9:[7,5,7,1,7]};
 function mark(a,b,w,h,col){
    const x0=a*sign,x1=(a+w)*sign;
    g.q([x0,b,z],[x1,b,z],[x1,b+h,z],[x0,b+h,z],col,refl)
 }
 for(let i=0;i<4;i++){
    const rows=font[key[i]],u=-.145+i*.071+(i>=2?.028:0);
    for(let j=0;j<5;j++){
       let top=y+.043-.0171*j;
       for(let k=0;k<3;k++){
          if(!(rows[j]&(4>>k)))continue;
          const first=k;
          while(k<2&&(rows[j]&(2>>k)))k++;
          mark(u+.0172*first,top-.0172,.0172*(k-first+1),.0172,bright)
       }
    }
 }
 mark(-.012,y-.012,.024,.024,0xffdf80);
 mark(-.192,y-.009,.019,.018,0x88dcf7);mark(.173,y-.009,.019,.018,0x88dcf7);
}
// The front valance wraps into both fenders, with a narrow lower splitter
// and a sideways return on the light. No flat overlay in front of the arches.
function sportsNose(g,p,level){
 const hi=!level,z=-p.H,b=p.rise,id=p.id,w=p.slices[0][1];
 const line=(x,y,d=0)=>[x,y,z-.021-d+max(0,abs(x)-w*.973)**2*1.623];
 const mark=id===5?0xffad39:id===6?0x61cff0:0xfa7252;
 const upper=id===5?.349:id===6?.441:.372;
 const span=id===6?.184:id===2?.386:.406;
 // A recessed centre with a continuous bevel. Sports variants share a
 // construction method, not their lens, mesh or plan profiles.
 const half=id===6?[[0,.471],[.092,.466],[.152,.434],[.179,.38],[.177,.251],[.13,.173],[.073,.151],[0,.144]]:
     id===5?[[0,upper],[.285,.335],[.388,.313],[.411,.27],[.363,.161],[.265,.128],[0,.121]]:
     [[0,upper],[.219,.367],[.351,.317],[.414,.218],[.369,.163],[.236,.132],[0,.129]];
 const pts=half.concat(half.slice(1,-1).reverse().map(([x,y])=>[-x,y]));
 const ring=(a,s)=>pts.map(([x,y])=>line(x*a,mix((upper+b)*.5,y,a),s));
 const bevel=ring(1.14,.017),edge=ring(1.056,.044),lip=ring(1,.041),inside=ring(.982,.013);
 g.face(inside,0x07141e,matte);
 g.link(bevel,edge,id===6?iron:carbon,true,matte);
 g.link(edge,lip,id===6?0xb3d8e6:0x3b5063,true,alloy);
 g.link(lip,inside,0x0e1c27,true,matte);
 if(hi){
    if(id!==6){
       for(let r=0;r<3;r++)for(let k=-6;k<=6;k++){
          const x=.053*k+(r%2?.016:0),y=.185+r*.048;
          if(abs(x)>.347-.016*r)continue;
          const a=line(x-.026,y,.023),c=line(x+.026,y,.023);
          g.q(a,line(x,y+.038,.023),line(x,y+.027,.024),upward(a,-.008),0x2c3d4a);
          g.q(line(x,y+.038,.023),c,upward(c,-.008),line(x,y+.027,.024),0x223342)
       }
    }else for(let k=-3;k<=3;k++){
       const x=k*.042;
       g.pipe(line(x,.164+abs(k)*.021,.028),line(x,.44-abs(k)*.01,.031),.013,.008,grey,alloy)
    }
 }
 for(let s of both){
    const point=(x,y,u=0)=>line(s*x,y,u);
    const a=span+.031,t=id===6?.377:upper-.036;
    const vent=id===6?[[a,.165],[.612,.162],[.772,.222],[.718,.316],[.322,.334],[a,.317]]:
       [[a,.148],[.587,.152],[.781,.203],[.792,.249],[.689,t+.007],[a+.061,t-.022]];
    const centre=[(a+.721)*.5,.23];
    const outline=(f,d)=>vent.map(([x,y])=>point(mix(centre[0],x,f),mix(centre[1],y,f),d));
    const outer=outline(1.139,.011),edge=outline(1.067,.045),inner=outline(.943,.022);
    const intake=point(centre[0],centre[1],.028);
    for(let i=0;i<inner.length;i++)g.face([inner[i],inner[(i+1)%inner.length],intake],0x0b1822,matte);
    g.link(outer,edge,0x283341,true,matte);
    g.link(edge,inner,0x15202a,true,matte);
    if(hi){
       for(let i=0;i<(id===6?3:2);i++){
          const y=.194+i*.046;
          const t=point(a+.045,y,.037),q=point(.591,y+.007,.042),r=point(.699,y+.029,.044);
          g.rail([t,q,r],.016,.012,i===1&&id===2?0xb04731:0x687888,alloy)
       }
       if(id===5)g.rail([point(.486,.179,.056),point(.561,.206,.053),point(.629,.19,.055)],.014,.018,led);
       if(id===6)for(let i=0;i<4;i++){
          const x=.357+i*.079;
          g.pipe(point(x,.347,.026),point(x+.053,.351,.03),.022,.019,led)
       }
       g.rail([outer[0],edge[0],edge[1],edge[2]],.015,.016,mark,alloy)
    }
    // The splitter has real thickness and carries into the front of the arch.
    const fender=(u,y)=>[s*(profile(p,z+u)[0]+.013),b+y,z+u];
    const low=[point(0,b-.006,.055),point(.322,b-.006,.056),point(.578,b-.003,.057),
        point(.728,b+.012,.058),point(.804,b+.025,.038),fender(.146,.029),
        fender(.215,.019),fender(.328,.005),fender(.434,-.009)];
    const floor=low.map((q,k)=>shift(q,-s*max(0,k-3)*.012,.04,max(0,5-k)*.006));
    g.link(low,floor,0x111d2b,false,matte);
    g.link(floor,floor.map((q,i)=>shift(q,-s*clamp(i/4)*.063,.022,.072)),0x2f4252);
    if(hi){
       g.rail(low.map(v=>upward(v,.012)),.011,.014,id===6?sea:mark);
       g.rail(low.slice(5).map((v,j)=>upward(v,.073+.015*j)),.022,.016,iron);
       const row=low.slice(4).map((v,j)=>shift(v,s*.002,.099+.016*j));
       g.link(low.slice(4),row,ink,false,matte)
    }
    raceLamp(g,p,s,level);
    const a0=s>0?g.starboard:g.port,track=[];
    for(let i=0;i<a0.length;i++){
       const z0=a0[i].z,d=z0-z;
       if(d>.489)break;
       const r=a0[i].r,u=d/.49,w=1-u*u;
       const h=r[4][1]-.042-(1-u)*.017;
       track.push([[r[4][0]+s*.024,h-.031*w,z0-.012],[r[4][0]+s*.026,h+.033*w,z0-.011]])
    }
    if(track.length>1){
       const a=track[0][0],c=track[0][1],m=id===6?.466:.486;
       track.unshift([point(m,a[1]+.018,.021),point(m,c[1]-.016,.021)],
          [point(.588,a[1]-.008,.019),point(.588,c[1]+.003,.019)]);
       const rim=track.map(([x,y],i)=>{
          const k=i>1?s*.008:0,d=i<3?-.009:0;
          return [shift(lerp3(x,y,.509),k,0,d),shift(lerp3(x,y,.813),k,0,d)]
       });
       g.strip(track,0x091a28,false,matte);
       g.strip(rim,led);
       if(hi)g.strip(track.slice(2,-1).map(([x,y])=>[shift(lerp3(x,y,.107),s*.008,0,-.004),shift(lerp3(x,y,.347),s*.008,0,-.004)]),indic)
    }
 }
}
function sportsTail(g,p,level){
 const {id,H,rise}=p,close=!level,cap=p.slices[p.slices.length-1],w=cap[1],y=cap[3]-.084,b=rise+.044;
 const k=id===5?0xe99625:id===6?0x5eddeb:0xc3373a;
 const mid=id===6?.305:.567;
 const ring=(x,z,y,r,n)=>Array.from({length:n},(_,i)=>{
    const v=i*TAU/n;
    return [x+cos(v)*r,y+r*sin(v)*.93,z+.011*sin(v)]
 });
 const lo=[-.758,-.718,-.583,-.369,-.188,0,.188,.369,.583,.718,.758];
 const blade=lo.map(x=>{
   const q=abs(x)/.758;
   return [[x,b-.05+.107*q**6,H+.045],[x*1.049,b+.095+.125*q*q,H+.045]]
 });
 g.strip(blade,0x12202c,false,matte);
 g.rail(blade.map(q=>upward(q[0],-.004)),.024,.018,iron);
 g.rail(blade.map(q=>shift(q[1],0,.011,.001)),.021,.015,0x45566a,alloy);
 if(close){
   for(let s of both){
      // Small vents outside the diffuser curl into the rear wheel arch.
      const path=[[w*.739,b+.19,H+.027],[w*.919,b+.236,H+.027],[w+.008,b+.212,H],
        [profile(p,H-.071)[0]+.018,b+.158,H-.071],[profile(p,H-.23)[0]+.012,b+.063,H-.23],
        [profile(p,H-.419)[0]+.01,b+.027,H-.419]].map(([x,y,z])=>[s*x,y,z]);
      const skirt=path.map((pt,i)=>shift(pt,s*(i>=2?.009:0),b+.036-pt[1]));
      g.link(skirt,path,0x102130,false,matte);
      g.rail(path,.016,.019,0x354954);
      g.rail(skirt.map(pt=>upward(pt,.008)),.021,.013,k,alloy);
      for(let i=0;i<3;i++){
         const t=.244+.246*i;
         g.rail([0,1,2,3].map(j=>shift(lerp3(skirt[j],path[j],t),j>1?s*.011:0,0,j<3?.011:0)),.014,.011,i===2?grey:iron)
      }
      g.rail([[s*.473,b+.209,H+.036],[s*.644,b+.231,H+.041],[s*.747,b+.267,H+.032]],.021,.02,stop);
      // Rear optical bar sits above a black inset. Narrow separators leave
      // the turn repeater and white reversing cells independently readable.
      const a=id===2?.272:0;
      const Y=x=>id===5?y+(x<.542?-.015+x*.104:x<.625?.041-(x-.542)*.758:-.022+(x-.625)*.212):y+(id===6?.011:.027);
      const samples=id===5?[0,.22,.454,.542,.59,.625,.708,.809]:[a,.377,.536,.661,w*.935];
      const rail=samples.map(x=>[[s*x,Y(x)-.077,H+.015],[s*x,Y(x)+.074,H+.015]]);
      g.strip(rail,0x111c29,false,matte);
      g.link(rail.map(q=>q[0]),rail.map(q=>shift(q[0],0,-.009,-.043)),0x3e4351);
      g.rail(rail.map(q=>shift(q[0],0,-.004,.001)),.012,.014,0x526069,alloy);
      if(id===5||id===6){
          const l=id===5?.534:.637;
          for(let i=0;i<10;i++){
             const a=.024+i*(l-.026)*.1,b=a+.029;
             const u=[s*a,Y(a)+.028,H+.037],v=[s*b,Y(b)+.028,H+.037];
             g.q(u,v,upward(v,.009),upward(u,.009),0xff8564,stop)
          }
      }
      for(let i=0;i<2;i++){
         const x=s*(mid+i*.134),y=b+.067;
         const bevel=ring(x,H+.038,y,.082,16),rim=ring(x,H+.085,y,.063,16),bore=ring(x,H+.086,y,.049,16),recess=ring(x,H+.062,y,.049,16);
         g.link(bevel,rim,0x37404a,true,alloy);g.link(rim,bore,0xb4ccd7,true,alloy);
         g.link(bore,recess,0x374657,true,matte);g.face(recess,0x060d14,matte)
      }
   }
   if(id!==2){
      const y0=y+(id===5?-.009:.017);
      g.box(0,y0,H+.028,.05,.119,.014,0x192330);
      g.box(0,y0+.023,H+.044,.049,.037,.019,stop);
      if(id===5)g.box(0,y0-.022,H+.042,.041,.012,.014,stop)
   }
   for(let s of both){
      // Vented shoulder panels on either side of the rear hatch.
      const x=id===6?.566:.617;
      const a=p.cabin[3]+.039,l=H-a-.199;
      for(let i=0;i<6;i++){
         const t=i/6,z=a+t*l,r=profile(p,z),xx=s*(x+t*.042);
         const y=max(r[1]+.056,r[2]-.029);
         g.pipe([xx,y,z-.021],[xx+s*.113,y+.013,z],.026,.019,0x1e2c3c,matte);
         g.pipe([xx,y+.013,z-.018],[xx+s*.097,y+.022,z+.001],.012,.009,0x51606d)
      }
   }
 }
}
function mask(g,p,level){
 const {id,race,field,H,W,rise}=p,hi=!level,side=b=>profile(p,b)[0],pick=id===3||id===4;
 for(let end of both){
   const back=end>0,cap=back?p.slices[p.slices.length-1]:p.slices[0];
   const z=cap[0],w=cap[1],h=cap[3],slope=back?.13:.19;
   const face=(x,y,k=0)=>[x,y,z+end*(k+.006)];
   const f=(pts,c,k=0,mat=0)=>g.face(pts.map(([x,y])=>face(x,y,k)),c,mat);
   const strip=(pts,t,c,k=0,mat=0)=>g.strip(pts.map(([x,y])=>[face(x,y-t*.5,k),face(x,y+t*.5,k)]),c,false,mat);
   const base=rise+.037,top=h-.069,gr=back?.17:race?.242:.294;
   const B=back?base+min(gr,(top-base)*.59):race?max(base+.105,h-.044):h-.093;
   if(!back&&race&&level!==2){sportsNose(g,p,level);continue}
   if(back&&race&&level!==2)sportsTail(g,p,level);
   if(!back&&id!==4){
      const a=id===6?.171:id===2?.326:field?.482:race?.453:.419,b=id===6?.125:id===2?.421:race?.372:field?.451:.511;
      const arc=id===6?[[0,B+.129],[a*.78,B+.115],[a,B+.041],[a*.931,base+.059],[b*.48,base+.016],[0,base],[b*-.48,base+.016],[-a*.931,base+.059],[-a,B+.041],[-a*.78,B+.115],[0,B+.129]]:
         id===2?[[0,base+.019],[b*.83,base+.019],[b,base+.054],[a+.061,B-.052],[a*.807,B+.008],[0,B+.023],[-a*.807,B+.008],[-a-.061,B-.052],[-b,base+.054],[-b*.83,base+.019],[0,base+.019]]:
         [[-b,base],[b,base],[a,B-.039],[a*.889,B],[-a*.889,B],[-a,B-.039],[-b,base]];
      let pts=arc.map(([x,y])=>face(x,y,.009));
      g.face(pts,black,matte);
      if(level!==2){
         g.rail(pts,.018,id===6?.017:.012,race&&id!==6?grey:silver,alloy);
         if(hi){
            if(id===6){
               for(let j=-3;j<=3;j++)g.pipe(face(j*.036,base+.032,.024),face(j*.036,B+.111,.024),.01,.009,grey)
            }else{
               const m=field?5:id===2?3:race?2:4;
               for(let j=0;j<m;j++){
                  let t=(j+1)/(m+1),r=mix(b,a,t)-.034;
                  strip([[-r,mix(base,B-.029,t)],[r,mix(base,B-.029,t)]],field?.021:.012,field?0x7e929f:0x45525c,.019)
               }
            }
         }
      }
   }
   if(back||id===4){
      const y=back?base:base+.084;
      // Keep the black inset ahead of the curved rear skin all the way through
      // its centre. A single wide, flat hexagon can intersect the middle of a bumper.
      const near=race?.031:.022;
      const bot=y-.044,high=B-.035;
      const bars=[];
      for(let i=-6;i<=6;i++){
         const s=abs(i)/6,X=w*i/6,k=1-s*s;
         bars.push([face(.816*X,bot,near+.009*k),face(.86*X,high,near+.008*k)])
      }
      g.strip(bars,carbon,false,matte);
      for(let d of both){
         const pair=bars[d<0?0:12];
         g.face([pair[0],face(.928*w*d,y+.021,near),pair[1]],carbon,matte)
      }
      if(hi&&race){
         g.rail(bars.map(q=>upward(q[1],.006)),.011,.014,0x495962);
         const span=id===6?.182:.44;
         for(let i=0;i<2;i++){
            const yy=high-.018-i*.021;
            strip([[-span,yy],[0,yy],[span,yy]],.008,0x273541,.045)
         }
      }
      if(level!==2){
        strip([[-w*.871,y+.026],[-w*.659,y+.007],[w*.659,y+.007],[w*.871,y+.026]],.022,race?grey:silver,race?.043:.036);
        if(hi&&race)for(let j=-3;j<=3;j++){
           g.box(j*.129,y+.048,z+end*.024,.022,.184,.143,black,matte,0,-.212*end)
        }
      }
   }
   if(level!==2){
      let half=side(z-end*.089)*.931;
      const a=face(-half,base-.019,-.063),b=face(-half*.48,base-.036,.028),c=face(half*.48,base-.036,.028),d=face(half,base-.019,-.063);
      const blade=[a,b,c,d];
      g.link(blade,blade.map(q=>upward(q,.048)),black);
      g.link(blade.map(q=>upward(q,.048)),blade.map(q=>shift(q,0,.072,-end*.147)),race?iron:grey);
      if(hi)g.rail(blade,.021,.011,id===5?amber:field?grey:silver)
   }
   for(let s of both){
      const P=(x,y,k=0)=>face(x*s,y,k);
      if(back){
         const stripeY=h-.084;
         const x0=id===6||id===7||id===5?.018:id===2?.283:pick?.578:.347;
         const Y=id===3||id===4?.963:stripeY;
         const y0=Y+.034;
         if(id!==4&&id!==3){
           const row=[[x0, Y-.01],[w*.64,Y+.024],[w*.951,Y+.024]];
           if(id===5)row.splice(1,1,[.542,Y+.044],[.625,Y-.019]);
           if(id===2)row[0][1]=Y+.05;
           if(id===6){row[0][1]=Y+.018;row[1][1]=Y+.016;row[2][1]=Y-.002}
           const path=row.map(([x,y])=>[s*x,y]);
           strip(path,race?.131:.151,black,.013,matte);
           let q=path.map(([x,y])=>[x,y+.023]);
           strip(q,id===6?.041:.038,stop,.022);
           if(hi){
              if(id===2||id===12){
                 // Three red facets follow the rail, never across its lower edge.
                 for(let i=0;i<3;i++){
                    const u=w*(.597+i*.134),v=u+.032;
                    const y=Y+.014+(id===2?.006:0);
                    f([[s*u,y-.012],[s*(u+.025),y-.012],[s*(v+.025),y+.037],[s*v,y+.037]],0xff542a,.029,stop)
                 }
              }else if(id!==6){
                 strip(path.map(([x,y])=>[x,y-.025]),.013,0xce2633,.022,stop)
              }
              // The running lights follow the kink of the boot. Amber cells
              // sweep outwards. White slits are live only in reverse.
              const lamp=(x)=>{
                 let j=1;
                 while(j+1<row.length&&x>row[j][0])j++;
                 const [a,b]=row[j-1],[e,d]=row[j];
                 return mix(b,d,clamp((x-a)/max(.001,e-a)))
              };
              const n=5;
              for(let i=0;i<n;i++){
                 const a=w*(.623+.067*i),d=a+w*.058;
                 strip([[s*a,lamp(a)-.034],[s*d,lamp(d)-.034]],.041,indic,.033)
              }
              const a=w*.479,b=max(w*.601,a+.065);
              strip([[s*a,lamp(a)-.034],[s*b,lamp(b)-.034]],.029,rLamp,.034)
           }
         }
         if(id===4||id===3){
            const zz=id===4?2.236:z+.017,yy=id===4?.934:.927,xx=(id===4?.697:.768)*s;
            g.box(xx,yy,zz-(id===4?.048:0),.218,.326,id===4?.179:.071,carbon,matte);
            g.box(xx,yy+.016,zz+.044,.169,.235,.024,stop);
            g.box(xx,yy-.039,zz+.061,.151,.048,.017,rLamp);
            if(hi){
               g.box(xx,yy+.018,zz+.061,.124,.015,.017,0x8a2227);
               g.box(xx,yy+.164,zz+.012,.205,.014,.077,iron);
               g.box(xx,yy-.124,zz+.051,.161,.05,.014,indic)
            }
         }
         if(id!==4){
            if(id!==3)corner(g,p,s,1,Y+.023,.314,race?.112:.138,stop);
            if(id===0&&level!==2){
               g.pipe([s*.815,.979,z-.311],[s*.742,1.376,z-.638],.084,.073,0xb6212f,stop)
            }
         }
         if(hi&&!p.field&&!race||level===1&&race){
            const x=s*(id===6?.302:race?.578:.661),y=base+.082;
            for(let j=0;j<(race?2:1);j++){
               g.disc(x+s*.119*j,y,z+.039,.066,.074,alloy,2,0,12);
               g.disc(x+s*.119*j,y,z+.078,.049,.009,black,2,matte,12)
            }
         }
         if(hi&&id!==4)strip([[s*.559,base+.203],[s*.731,base+.188]],.018,0xb32627,.023,stop)
      }else if(id!==4){
         const q=field?.113:race?.016:.071;
         const start=base+.019,stopper=h-(race?.085:.207);
         let bot=id===6?.288:race?.444:field?.553:.521,topX=field?.549:race?.444:.521;
         if(level!==2)f([[bot*s,start],[w*.926*s,start+.021],[w*.888*s,max(start+.087,stopper)],[topX*s,stopper+.034]],ink,.015,matte);
         if(hi){
           for(let j=0;j<(id===6?4:field?3:2);j++){
              const yy=mix(start+.024,max(stopper,start+.067),(j+.5)/(id===6?4:field?3:2));
              strip([[s*(bot+.023),yy],[s*w*.844,yy+.005]],.013,grey,.021)
           }
         }
         if(!race){
            const a=h-.136;
            const sig=[[.467*s,a+.046],[.588*s,a+.06],[w*.965*s,a+.06]];
            strip(sig,field?.159:.13,black,.021,matte);
            strip(sig.map(([x,y])=>[x,y+.023]),field?.044:.036,led,.026);
            if(hi){
               for(let j=0;j<2;j++)strip([[s*(.504+j*.121),a+.012],[s*(.591+j*.121),a+.012]],field?.037:.03,led,.027);
               strip([[s*w*.889,a+.028],[s*w*.941,a+.094]],.052,indic,.032);
               strip([[s*w*.741,start+.042],[s*w*.832,start+.049]],.026,led,.026)
            }
            corner(g,p,s,-1,a+.083,id===3?.219:.329,field?.146:.122,led);
         }else{
            // Each signature uses its own physical lens geometry across the bonnet.
            raceLamp(g,p,s,level);
            if(id===6)for(let j=0;j<4;j++){
               let x=.364+.078*j;g.box(s*x,.329,z-.022,.054,.023,.019,led)
            }
            if(id===5)strip([[s*.482,start+.029],[s*.598,start+.063],[s*.65,start+.031]],.021,led,.034);
            if(level!==2)corner(g,p,s,-1,h-.092,id===5?.283:.244,.081,id===6?led:indic)
         }
      }
   }
   if(level!==2&&id!==4&&(!race||back)){
      const y=back?min(h-.199,base+.304):field?base+.257:base+.135;
      const z0=z+end*.047;
      g.box(0,y,z0,.461,.155,.036,carbon);
      g.box(0,y,z0+.023*end,.424,.122,.011,id===1||id===7?0x117585:0x21558f);
      if(hi)districtTag(g,id,y,z0+.033*end,end)
   }
 }
}
// Near-field signatures sit on the actual triangles of each fender. Sample only while
// baking the model so flared arches can't bury a strip when the body tapers or rounds off.
function bonnetPoint(g,p,s,z,x,lift=0){
 const rows=s>0?g.starboard:g.port;
 let k=1;while(k<rows.length-1&&rows[k].z<z)k++;
 const a=rows[k-1],b=rows[k];
 const t=clamp((z-a.z)/max(.000001,b.z-a.z)),u=clamp(x,0,.938);
 const edges=p.id===5?[.939,.808,.539,.427,0]:[.939,.808,.604,.427,0];
 let j=0;while(j<3&&u<edges[j+1])j++;
 const v=clamp((edges[j]-u)/(edges[j]-edges[j+1]));
 const A=a.r[5+j],B=t>v?b.r[5+j]:a.r[6+j],C=b.r[6+j];
 const h=1-max(t,v),m=abs(t-v),q=min(t,v);
 return [h*A[0]+m*B[0]+q*C[0],h*A[1]+m*B[1]+q*C[1]+lift,h*A[2]+m*B[2]+q*C[2]]
}
function raceLamp(g,p,s,level){
 const id=p.id,h=p.H,hi=!level,k=id===6?1:id===5?2:0,n=level===2?3:hi?11:7;
 const z=-h+[.159,.18,.143][k],l=[.483,.298,.533][k];
 const at=(t,a,e=0)=>{
   const u=id===6?.528+.035*t:id===5?.604+.078*t:.612+.119*t;
   const v=id===6?.893+.018*t:id===5?.905+.029*t:.883+.046*t;
   const d=z+l*t+(id===6?.037:.094)*(a-.517)*(1-.479*t);
   const left=bonnetPoint(g,p,s,d,u,.016),right=bonnetPoint(g,p,s,d,v,.017);
   const f=bonnetPoint(g,p,s,d,mix(u,v,a));
   f[1]=max(mix(left[1],right[1],a)+.044*a*(1-a),f[1]+.014)+e;
   return f
 };
 const lane=(a,b,c,d,dy,col,m=n)=>{
    const strip=[];
    for(let i=0;i<=m;i++){
       let t=mix(c,d,i/m);
       strip.push([at(t,typeof a==='number'?a:a(t),dy),at(t,typeof b==='number'?b:b(t),dy)])
    }
    g.strip(strip,col,false,col<0?0:matte);return strip
 };
 const bed=lane(0,1,0,1,0,0x102131);
 for(let a of [0,1]){
    const wall=bed.map(q=>q[a]);
    g.link(wall,wall.map(q=>upward(q,-.076)),carbon);
    if(hi)lane(a?.938:0,a?1:.043,.002,.998,.005,0x69828e)
 }
 for(let j of [0,n]){
    const edge=bed[j],bevel=edge.map(q=>shift(q,0,-.019,j?.005:-.014));
    g.link(edge,bevel,j?carbon:led);g.link(bevel,bevel.map(q=>upward(q,-.067)),ink)
 }
 if(id===5){
    // Double fork with a long white outer stroke and three recessed blue elements.
    const edge=t=>.09+.593*clamp(t/.242),rim=t=>edge(t)+.217;
    lane(edge,rim,0,1,.012,led);
    lane(t=>.651-(t-.199)*1.214,t=>.824-(t-.199)*1.211,.199,.592,.013,led,hi?6:2);
    if(hi)for(let i=0;i<3;i++)lane(.163,.551,.637+.116*i,.693+.116*i,.011,i===2?indic:led,1)
 }else if(id===6){
    // Four narrow ice-blue lenses in a single jewel surround. Gaps stay readable by day.
    for(let i=0;i<4;i++){
       const x=.062+i*.229,y=x+.158;
       lane(x,y,.103,.728+.058*i,.011,led,hi?5:2);
       if(hi)lane(x,y,.131,.339,.016,0x91b6cd,1)
    }
    lane(.017,.948,0,.108,.009,led,1);
    if(hi)lane(.043,.746,.9,.967,.011,0x6eabc4,1)
 }else{
    lane(.71,.909,.009,.998,.013,led);
    lane(.075,.833,.003,.132,.014,led,2);
    if(level!==2)for(let i=0;i<3;i++){
       const t=.287+.252*i,x=.319+i*.05;
       lane(x-.18,x+.185,t-.096,t+.104,.012,0xb9d2df,2);
       lane(x-.126,x+.136,t-.076,t+.079,.017,led,2);
       if(hi)lane(x-.115,x+.125,t-.023,t+.008,.019,0x7aa0af,1)
    }
 }
}
function roofline(g,v,p,level){
 const [a,b,c,d,w]=p.cabin,{id,race,roof,field}=p,close=level===0,far=level===2,n=far?4:close?12:8;
 const tint=id===6?0x997777:field?0x5d6974:0x3a595a;
 const screen=far?g:v;
 const base=(s,z)=>[s*(profile(p,z)[0]*.929),belt(p,z)+.006,z];
 const top=(s,z)=>{
   const x=clamp((z-b)/(c-b)),bow=4*x*(1-x);
   return [s*(w+.027*bow),roof-.106+.046*bow-(id===5?.033*x:0),z]
 };
 const post=(s,t,rear=false)=>{
    let z=rear?d:a,u=rear?c:b,q=lerp3(base(s,z),top(s,u),t);
    q[0]+=s*.024*4*t*(1-t);
    q[2]+=(rear?1:-1)*(field?.005:.028)*4*t*(1-t);return q
 };
 const upper=(u,t)=>{
    const z=mix(b,c,t),q=top(u,z);
    q[1]+=(1-u*u)*(.076-.032*4*t*(1-t))+.014*(1-t*.173);
    q[2]+=((t-.5)*2)*(1-u*u)*(field?.026:.097);
    return q
 };
 const glassAt=(u,t,end)=>{
   const back=end>0,z=back?d:a,h=back?c:b;
   const a0=post(u,t,back),v=profile(p,z);
   const lip=max(p.id===3?.998:v[1]+.026,belt(p,z)-.041);
   let y=lip*(1-t)+upper(u,back?1:0)[1]*t;
   a0[1]=mix(y,a0[1],u*u*.75);
   a0[2]+=end*(1-u*u)*mix(field?.037:.119,field?.025:.093,t);
   a0[1]+=.026*(1-u*u)*4*t*(1-t);
   return a0
 };
 for(let e of both){
    const rear=e===1;
    if(rear&&id===4)continue;
    let sets=[];
    const m=far?1:close?4:2;
    for(let i=0;i<=m;i++){
       let row=[];
       for(let j=0;j<=n;j++)row.push(glassAt(j*2/n-1,i/m,e));
       sets.push(row)
    }
    screen.s=69+e;
    screen.strip(sets,tint,false,pane);screen.s=0;
    const lower=sets[0],topRow=sets[m];
    g.link(lower,lower.map(v=>shift(v,0,-.115,-e*.082)),carbon);
    if(!far){
       g.rail(lower,.046,.034,glassEdge);
       g.rail(topRow,.049,.038,glassEdge);
       if(close&&!rear){
          windscreens[id]=sets;
          g.box(0,roof-.123,b+.068,.241,.061,.063,ink)
       }
    }
    g.link(topRow,topRow.map(v=>upward(v,-.071)),id===4?ink:body);
    if(id!==4)g.link(topRow,topRow.map((u,j)=>upper(j*2/n-1,rear?1:0)),body);
    for(let s of both){
       let u=sets.map(row=>row[s<0?0:n]);
       if(far){g.pipe(...u,.079,.095,body);continue}
       let width=rear?(race?.147:.121):.073;
       g.rail(u,width,width*.81,id===4?carbon:body);
       if(close&&!rear)g.rail(u.map(v=>shift(v,-s*.028,0,e*.003)),width*.243,width*.665,glassEdge)
    }
 }
 if(id!==4){
   let rows=[];
   const m=far?1:close?6:3;
   for(let i=0;i<=m;i++){
      let row=[];
      for(let j=0;j<=n;j++)row.push(upper(j*2/n-1,i/m));
      rows.push(row)
   }
   g.s=88;
   for(let i=1;i<=m;i++)for(let j=1;j<=n;j++){
      const sun=(id===6||id===5||id===7)&&j>1&&j<n&&(i<m||far);
      g.q(rows[i-1][j-1],rows[i-1][j],rows[i][j],rows[i][j-1],sun?0x344a62:id===2?carbon:body,sun?pane:0)
   }
   g.s=0;
   for(let s of both){
      let path=rows.map(r=>r[s<0?0:n]);
      let edge=path.map(q=>shift(q,.013*s,-.048));
      g.link(path,edge,id===2?carbon:body);
      if(!far)g.rail(edge,.028,.021,race?carbon:silver,alloy);
      if(id===7&&!far){
         const z0=b+.097,z1=c-.106;
         const rails=[[s*.672,roof-.021,z0],[s*.673,roof+.04,z0+.145],[s*.676,roof+.042,z1-.261],[s*.671,roof,z1]];
         g.rail(rails,.067,.064,0xa4b7c0,alloy)
      }
   }
 }
 for(let s of both){
    const lower=z=>base(s,z),path=[];
    for(let i=0;i<=n;i++)path.push(base(s,mix(a,d,i/n)));
    g.link(path,path.map(q=>shift(q,s*.013,-.077)),body);
    if(!far){
       g.rail(path.map(q=>shift(q,s*.014,.003)),.039,.029,glassEdge);
       g.rail(path.map(q=>shift(q,s*.024,.009)),.012,.014,id===5||id===4?grey:silver,alloy)
    }
    if(id===4)continue;
    let rows=[];
    const zFor=(t,h)=>mix(mix(a,b,h),mix(d,c,h),t);
    let intervals=race?[0,.328,.624,.844,1]:p.estate?[0,.304,.469,.635,.806,.902,1]:[0,.253,.482,.738,1];
    if(far)intervals=[0,.47,1];
    for(let i=0;i<intervals.length;i++){
       const t=intervals[i],z=lerp3(lower(mix(a,d,t)),top(s,mix(b,c,t)),.458);
       const points=[];
       const levels=far?[0,1]:[0,.427,1];
       for(let k of levels){
          let q=lerp3(lower(mix(a,d,t)),top(s,mix(b,c,t)),k);
          let cur=zFor(t,k),extra=4*k*(1-k);
          q[0]+=s*.025*extra;
          q[2]+=(2*t-1)*(field?.005:.028)*extra;
          if(k===1)q[1]-=.014;
          points.push(q)
       }
       if(!far&&i===2){
          g.rail(points,race?.039:.091,race?.049:.089,carbon,matte,[0,0,1]);
          if(close&&!race)g.rail(points.map(q=>shift(q,s*.051)),.014,.029,glassEdge)
       }
       if(!far&&p.estate&&i===4)g.rail(points,.096,.071,body,0,[0,0,1]);
       rows.push(points)
    }
    screen.s=97+s;screen.strip(rows,tint,false,pane);screen.s=0;
    const last=rows[rows.length-1];
    if(!far){
      g.rail(last.map(q=>shift(q,-.009*s,0,.002)),race?.173:.156,race?.108:.141,body);
      g.rail(rows.map(row=>row[row.length-1]),.048,.041,glassEdge)
    }
    if(id===6||id===5||id===2){
       const back=[s*profile(p,d)[0]*.76,belt(p,d)+.014,d+.127];
       g.face([top(s,c-.251),top(s,c),back,base(s,d),base(s,d-.106)],id===6?0x172656:body);
    }
 }
}
function cabin(g,p,level){
 const [a,b,c,d]=p.cabin,{field,race,roof,id}=p;
 const y=roof-(race?.622:.614),z=p.wheelZ=race?.063:id===3?-.263:id===4?-.151:id===7?-.304:-.162;
 p.seat=y;p.chair=field?.453:race?.421:.423;
 const base=field?.482:.379;
 g.box(0,base,.091,1.528,.161,d-a,black,matte);
 g.box(0,y-.222,z+.122,.301,.224,1.42,carbon,matte);
 const dash=belt(p,a)-.097;
 g.box(0,dash-.109,a+.102,1.613,.239,.582,iron,matte,0,.139);
 g.box(0,dash+.017,a+.145,1.641,.071,.484,carbon,matte,0,.098);
 g.box(0,dash-.015,a+.412,.425,.229,.053,ink,matte,0,-.241);
 const seat=id===3||id===4?0x64493a:id===6?0x783c2e:id===2?0x65313a:0x283441;
 for(let s of both){
   let x=s*p.chair;
   g.box(x,y-.261,z,.471,.132,.481,seat,matte);
   g.box(x,y+.022,z+.23,.482,.594,.152,seat,matte,0,.162);
   g.box(x,y+.328,z+.293,.306,.202,.131,seat,matte,0,.132);
   if(level!==2){
      g.box(x,y+.347,z+.354,.248,.015,.016,race?amber:grey);
      g.box(x,y+.189,z+.142,.133,.032,.012,race?0xffb442:grey);
      for(let l of both){
         g.box(x+l*.226,y+.073,z+.174,.069,.371,.122,0x495161,matte,0,.162);
         g.box(x+l*.19,y+.067,z+.135,.018,.389,.041,race?0xbc5c43:grey,matte,0,.162)
      }
   }
 }
 if(!race){
    const rear=min(d-.194,z+.875);
    g.box(0,y-.268,rear,1.368,.162,.502,seat,matte);
    g.box(0,y+.006,rear+.126,1.329,.459,.168,seat,matte,0,.181);
    for(let s of both)g.box(s*.421,y+.266,rear+.147,.307,.151,.158,seat,matte)
 }else{
    g.box(0,y-.111,z+.784,1.349,.219,.494,carbon,matte);
    g.box(0,y+.069,z+.621,1.284,.196,.175,ink,matte)
 }
 if(level===0){
   g.box(0,dash+.016,a+.459,.351,.142,.021,0x275071,0,0,-.241);
   g.box(-.067,dash+.044,a+.471,.162,.015,.018,sea,refl);
   g.box(.097,dash+.005,a+.477,.061,.061,.013,0x378ca3);
   g.box(0,y-.059,z-.121,.082,.136,.067,grey,alloy);
   g.box(0,y+.023,z-.139,.113,.044,.069,silver,alloy);
   g.pipe([-.423,y+.023,z-.451],[-.423,dash-.056,a+.343],.084,.071,ink);
   g.box(-.423,dash+.013,a+.317,.413,.076,.186,carbon,matte);
   g.box(-.423,dash+.063,a+.311,.391,.037,.178,iron);
   for(let i=0;i<5;i++)g.box(-.539+i*.053,dash+.028,a+.417,.03,.029,.017,i===3?amber:refl)
 }
}
// Kept independent from static upholstery so all occupants share the city's palette.
function sit(c,m,person,side,x,y,z,level=0,field=false){
 const driver=side<0,lean=(c.turn||0)*(driver?1:.49);
 if(!level&&driver){
    fit(m,E,x,y+.017,z-.389,1,1,1,0,.242,lean*1.834);
    cubeAt(E,0,0,0,.102,.104,.061,iron,5);
    cubeAt(E,0,0,0,.306,.041,.027,grey,5);
    cubeAt(E,0,-.074,0,.04,.126,.023,grey,5);
    for(let j=0;j<10;j++)cubeAt(E,sin(TAU*j/10)*.161,cos(TAU*j/10)*.161,0,.114,.035,.028,j===0?amber:carbon,4,0,0,-TAU*j/10);
 }
 if(!person)return;
 const pigment=person.palette??0xe78c39,skin=person.skin??0xffc287,hair=person.hair??ink;
 const visor=driver&&c===vehicle,grip=visor?iron:skin;
 // The head has its own pivot. Hands follow the wheel rim rather than
 // sliding along the dashboard while turning. A small tuck accompanies hits.
 const st=c.hull<c.hullMax?strike(c):null;
 const hit=st?clamp(1-(sim-(st.t??-31))*2.3)*(st.k||0):0;
 const hard=clamp(abs(c.slip||0)*.092+max(0,-(c.brakePitch||0))*6.4);
 const shock=clamp(hit*1.52+hard*.36+(person.panic||0)*.57);
 const turn=visor&&!director&&!viewer&&lookFree>0&&modeCam===1?
    clamp(ang(c.a,driveCam),-.69,.69):clamp(-1.14*lean,-.39,.39);
 const nod=clamp((c.brakePitch||0)*1.11-.125*hit,-.172,.077);
 fit(m,E,x,y-hit*.014,z-.034*hit,1,1,1,lean*.133,.047-.093*hit,lean*.108);
 const q=(x,y,z,w,h,d,col,p=0,r=0)=>cubeAt(E,x,y,z,w,h,d,col,0,0,p,r);
 fit(E,D,0,.28,-.023,1,1,1,-turn,nod,-.13*lean-.057*(c.roll||0));
 const face=(x,y,z,w,h,d,col,p=0,r=0)=>cubeAt(D,x,y-.28,z+.023,w,h,d,col,0,0,p,r);
 q(0,-.017,.023,.391,.449,.273,pigment,.108);
 face(0,.317,-.023,.333,.334,.299,skin);
 face(0,.462,-.027,.359,.108,.331,hair);
 face(0,.339,.108,.357,.235,.088,hair);
 if(level)return;
 face(0,.211,-.132,.123,.061,.098,skin);
 q(0,.148,.031,.199,.083,.154,0xf0dfce);
 face(.039,.405,-.181,.203,.035,.033,hair);
 face(0,.232,-.183,.074,.014+.031*shock,.014,0x9f4c3e);
 for(let d of both)face(.043*d,.237-.014*shock,-.182,.023,.014,.014,0x9f4c3e,0,d*(.441-.858*shock));
 face(0,.328,-.178,.031,.055,.035,sc(skin,.93));
 q(0,.007,-.132,.038,.537,.029,0x273242,0,-side*.674);
 q(-.013,.019,-.152,.018,.091,.019,silver,0,-side*.674);
 const eyes=hit>.492||sin(sim*1.58+(person.id||0)*.431)>.998;
 const a=lean*1.834,L=sin(a),R=cos(a);
 for(let d of both){
    face(.159*d,.387,-.039,.044,.122,.282,hair);
    face(.078*d,.327,-.178,.056,eyes?.012:.048,.027,0x3b3033);
    if(!eyes)face(.076*d+.014*turn,.332,-.193,.016,.014,.009,0xfff8e4);
    face(.078*d,.373+.014*shock,-.181,.083,.016,.021,hair,0,-d*(.061-.354*shock));
    face(.178*d,.302,.043,.033,.066,.048,skin);
    q(.207*d,.019,-.083,.103,.132,.226,pigment,.184);
    const rim=.155*d*L+.054*R;
    const wx=driver?.155*d*R-.054*L:.144*d;
    const wy=driver?.017+.971*rim:-.083+.112*shock;
    const wz=driver?-.389+.239*rim:-.318+.137*shock;
    const ex=.224*d,ey=-.01+wy*.27,ez=-.171;
    const dx=wx-ex,dy=wy-ey,dz=wz-ez,l=hypot(dx,dy,dz);
    const yaw=atan2(dx,dz),pitch=-atan2(dy,hypot(dx,dz));
    cubeAt(m,x+ex+.5*dx,y+ey+.5*dy,z+ez+.5*dz,.099,.095,l+.046,visor?pigment:skin,0,yaw,pitch);
    if(visor){
       cubeAt(m,x+wx-.29*dx,y+wy-.29*dy,z+wz-.29*dz,.107,.109,.027,silver,0,yaw,pitch);
       cubeAt(m,x+wx-.207*dx,y+wy-.207*dy,z+wz-.207*dz,.103,.107,.029,ink,0,yaw,pitch);
       cubeAt(m,x+wx,y+wy+.029,z+wz-.049,.072,.017,.019,grey,0,0,.228,a);
       cubeAt(m,x+wx-.041*d,y+wy+.006,z+wz-.036,.042,.087,.043,grip,0,0,.096,a)
    }
    cubeAt(m,x+wx,y+wy,z+wz,.106,.093,.093,grip,0,0,driver?.242:0,driver?a:0)
 }
}
function passengers(c,m,p,level){
 if(level===2)return;
 const dent=c.hull<c.hullMax&&GarageWear.compression(c);
 const drop=dent?dent.middle*dent.fade*.39:0;
 for(let s of both){
    const who=s<0?(c===vehicle?player:c.driver):c.passenger;
    sit(c,m,who,s,p.chair*s,p.seat-drop,p.wheelZ,level,p.field)
 }
}
function flank(g,p,level){
 if(level===2)return;
 const {id,axle,aw,race,rise,field,H,roof,cabin}=p;
 const [a,b,c,d,w]=cabin,close=!level;
 const z0=-axle*.5+aw+.041;
 for(let s of both){
    function side(z,y,dx=.002){
       const [w,,q,Y]=shoulder(p,z);
       const k=clamp((y-Y)/max(.001,q-Y));
       const center=4*k*(1-k);
       const width=w-(field?.031:.046)*(1-k)+center*(field?.026:.017);
       return [s*(width+dx),y,z]
    }
    const doorEnd=race?.514:.227;
    const top=belt(p,doorEnd)-.079;
    const minY=rise+.114;
    const line=(u,t=0)=>u.map(([z,y])=>side(z,y,t));
    let path=[];
    for(let i=0;i<=8;i++){
       const z=mix(z0,doorEnd,i/8);
       path.push(side(z,belt(p,z)-.047,.005))
    }
    if(close){
       const surround=field?grey:carbon;
       g.rail(line([[z0+.066,belt(p,z0)-.046],[z0,.593],[z0+.044,minY+.063],[z0+.173,minY],[doorEnd-.129,minY],[doorEnd,minY+.079],[doorEnd+.011,top-.08],[doorEnd,top+.046]],.007),.011,.014,surround);
       g.rail(path,.011,.012,grey);
       if(!race){
         g.rail(line([[doorEnd-.006,minY+.023],[-z0-.045,minY+.037],[-z0+.144,.708],[-z0+.091,top+.041]],.007),.013,.014,grey)
       }
       for(let m=0;m<(race?1:2);m++){
          const z=doorEnd-.17+m*.74,y=belt(p,z)-.144,x=profile(p,z)[0];
          g.box(s*(x+.005),y,z,.024,.051,.19,iron);
          g.box(s*(x+.019),y+.011,z,.029,.022,.162,race?grey:silver,alloy)
       }
    }
    if(field&&id!==4||id===0){
      let k=field?.189:.138;
      const rows=[];
      for(let t=0;t<=6;t++){
         const z=mix(z0,-z0,t/6);rows.push([side(z,rise+.107,.003),side(z,rise+k+.043,.004)])
      }
      g.strip(rows,id===4?0x4e4c42:carbon);
      g.rail(rows.map(q=>q[1]),.011,.018,id===4?amber:0x728798,alloy)
    }
    if(id===5||id===2){
       const ed=id===5;
       const pts=ed?[[.041,.316],[.864,.693],[1.136,.696],[.977,.608],[.809,.312],[.622,.214],[-.651,.201]]:
          [[-.096,.316],[.869,.656],[1.023,.669],[.899,.536],[.708,.292],[-.711,.263]];
       let a=line(pts,ed?.022:.018);
       let inner=side(.549,.383,.011);
       for(let j=1;j<a.length;j++)g.face([a[j-1],a[j],inner],ed?0x0c1722:0x222e34,matte);
       g.rail(a.slice(0,3),.037,.043,ed?0x2a3740:0x495563);
       g.rail(a.slice(3),.033,.032,ed?black:carbon);
       g.rail(line([[-.759,rise+.076],[.573,rise+.078],[.792,.343]],.027),.034,.029,ed?amber:grey);
       if(close)for(let k=0;k<4;k++){
          const z=.461+k*.102;
          g.pipe(side(z,.309,.029),side(z+.144,.451+k*.039,.033),.023,.019,grey)
       }
    }
    if(id===6){
       const arc=[[-.826,.207],[.131,.239],[.622,.322],[.899,.491],[1.085,.744],[1.072,.938],[.939,1.126],[.711,1.218],[.428,1.239]];
       const line6=arc.map(([z,y])=>[s*(profile(p,z)[0]+.023-max(0,y-.843)*.46),y,z]);
       const inside=side(.644,.634,.026);
       for(let i=0;i<5;i++)g.face([inside,line6[i],line6[i+1]],0x102454);
       g.face([inside,line6[5],line6[6],baseAt(.233)],0x162750);
       function baseAt(z){return side(z,.792,.014)}
       g.rail(line6,.045,.039,silver,alloy);
       g.rail(line6.slice(0,6).map(q=>upward(q,-.027)),.017,.018,0x2fddec,refl);
       if(close)for(let k=0;k<6;k++)g.pipe(side(.669,.447+k*.049,.029),side(.846,.49+k*.052,.031),.017,.012,grey)
    }
    if(id===1){
       for(let k=-9;k<=9;k++){
          const z=.091*k,x=profile(p,z)[0]+.022;
          g.box(s*x,.728,z,.015,.115,.094,0xe5f0ef);
          g.box(s*(x+.011),.728+.028*(k%2===0?-1:1),z,.014,.058,.088,0x162934)
       }
    }
    if(id===12){
       for(let k=-7;k<=7;k++){
          const z=.126*k,x=profile(p,z)[0];
          g.box(s*(x+.012),.624,z,.033,.225,.139,0x123963);
          g.box(s*(x+.031),.781,z,.014,.024,.139,0x55728d);
          if(k>-2&&k<6)g.box(s*(x+.033),.667,z,.014,.103,.072,k%2?0xcfe2eb:0x2a78a8)
       }
    }
 }
}
// Removable-canvas trail scout. Rounded arch extensions, an engraved sill,
// two softly-cornered cases and a mountain graphic are all part of one shell.
function trailScout(g,p,level){
 if(level===2)return;
 const hi=!level;
 function pouch(x,y,z,w,h,d,col){
    const rim=(f,H)=>[[-.39,-.5],[.39,-.5],[.5,-.386],[.5,.37],[.392,.5],[-.392,.5],[-.5,.37],[-.5,-.386]].map(([u,v])=>[x+u*w*f,y+H*h,z+v*d*f]);
    const a=rim(.889,-.47),b=rim(1,-.361),c=rim(1,.284),e=rim(.781,.474);
    g.strip([a,b,c,e],col,true,matte);g.face(e,col,matte);
    g.link(rim(1.029,.234),rim(1.031,.144),ink,true);
    if(!hi)return;
    for(let s of both){
       const X=x+w*.307*s;
       g.box(X,y+.484*h,z,.052,.024,d*.868,iron);
       g.box(X,y+.453*h,z+.417*d,.063,.019,.048,silver);
       g.box(X,y,z+.504*d,.041,h*.736,.019,carbon);
       g.box(X,y,z-.504*d,.041,h*.736,.019,carbon)
    }
 }
 pouch(-.372,1.166,1.529,.664,.288,.447,0x526458);
 pouch(.308,1.147,1.521,.563,.211,.431,0x995d38);
 g.box(0,1.027,1.469,1.52,.072,.656,iron);
 // The older licence panel sat behind the spare. Seat its replacement in
 // the bumper band, above the lower skid return and between both pulls.
 g.box(0,.541,2.359,.455,.146,.059,ink);
 g.box(0,.541,2.396,.412,.123,.021,0x174f7a);
 if(hi)districtTag(g,4,.541,2.411);
 g.box(0,.392,2.228,.892,.072,.29,0x495866,matte);
 for(let i=-2;i<=2;i++){
    const x=i*.17;
    g.box(x,.911,-2.263,.108,.287,.022,ink);
    if(hi){
       for(let k=-2;k<=2;k++)g.box(x,.911+k*.043,-2.279,.097,.01,.011,0x384455);
       g.box(x-.045,.912,-2.279,.009,.273,.014,0x65747a,alloy);
       g.box(x+.047,.912,-2.274,.009,.276,.016,0x303e4a)
    }
 }
 g.box(0,.579,-2.483,.704,.13,.206,carbon);
 g.box(0,.58,-2.593,.534,.084,.015,grey,alloy);
 g.box(0,.58,-2.604,.452,.045,.018,ink);
 g.box(0,.58,-2.617,.357,.011,.012,0xb4c5ce);
 g.box(0,.381,-2.469,.995,.11,.182,0x59646b,matte,0,.187);
 if(hi){
    for(let i=-3;i<=3;i++)g.box(i*.118,.385,-2.566,.041,.073,.013,0x223242,matte,0,.187);
    // Short cocoa-coloured bonnet intake. Five discreet vents point rearward.
    const profile0=[[-.312,1.139,-1.856],[-.246,1.162,-1.475],[.246,1.162,-1.475],[.312,1.139,-1.856]];
    g.face(profile0,0x1a2633,matte);g.link(profile0,profile0.map(q=>upward(q,-.036)),carbon,true);
    for(let j=0;j<5;j++){
       g.box(0,1.143+j*.004,-1.808+.067*j,.492-.016*j,.023,.035,0x516371,matte,0,.282)
    }
    g.box(0,1.119,-2.179,.409,.046,.059,iron);
    for(let j=-2;j<=2;j++)g.box(.062*j,1.12,-2.211,.041,.021,.008,j===0?0xff9545:0xd9e4e7)
 }
 for(let s of both){
    for(let e of both){
       const c=e*p.axle*.5,k=p.aw,N=hi?16:8;
       const arch=(i,d,r,j=0)=>{
          const a=PI*clamp(i/N),z=c-cos(a)*r;
          const y=p.r+sin(a)*r-(i<0||i>N?p.r-p.rise:0);
          return [s*(profile(p,z)[0]+d),y+j,z]
       };
       const rows=[];
       for(let i=-1;i<=N+1;i++)rows.push([arch(i,.006,k+.016),arch(i,.067,k+.018),arch(i,.069,k+.076),arch(i,.021,k+.106),arch(i,-.063,k+.111)]);
       for(let j=0;j<4;j++){
          g.s=132+j;
          g.strip(rows.map(r=>[r[j],r[j+1]]),j===2?0x485667:0x1b2836,false,matte)
       }
       g.s=0;
       if(hi){
          for(let i=0;i<=N;i+=3){
             const [x,y,z]=arch(i,.071,k+.048);
             g.disc(x,y,z,.013,.01,silver,0,alloy,6)
          }
          const j=e<0?4:N-4;
          const a=rows[j][2],b=rows[j+1][2];
          g.pipe(shift(a,.007*s,-.022),shift(b,.007*s,-.022),.017,.039,e<0?indic:stop);
          g.box(s*.922,.273,c+k+.058,.246,.19,.047,0x1c2530,matte,0,-.124)
       }
    }
    const x=.595*s;
    g.disc(x,.931,-2.306,.145,.034,0x111c25,2,0,hi?20:12);
    g.disc(x,.931,-2.331,.122,.022,0x718a95,2,alloy,hi?20:12);
    g.disc(x,.931,-2.348,.094,.019,0x2e4051,2,mirror,hi?20:12);
    if(hi){
       g.disc(x,.931,-2.361,.116,.013,led,2,0,20,.094);
       g.box(x,.932,-2.373,.19,.019,.012,led);
       g.box(x,.974,-2.361,.077,.015,.02,0x9bc2d1,alloy);
       g.box(x,.892,-2.363,.096,.024,.022,0x506b77);
       // Secondary lamps and low amber rings are part of the bumper.
       g.disc(.659*s,.54,-2.539,.084,.058,ink,2,0,12);
       g.disc(.659*s,.54,-2.578,.061,.023,0x93cad1,2,alloy,12);
       g.disc(.659*s,.54,-2.596,.047,.014,led,2,0,12);
       g.box(.428*s,.494,-2.553,.144,.126,.083,0x293341);
       g.disc(.428*s,.46,-2.615,.069,.032,0xf28b26,2,alloy,12,.043);
       g.box(.428*s,.545,-2.591,.048,.057,.053,0xe37626);
       for(let a of both)g.disc(.429*s+.044*a,.535,-2.597,.013,.018,silver,2,alloy,6);
       // The tail lamps retain their independent white and orange segments.
       const q=.697*s;
       g.box(q,1.052,2.307,.144,.024,.014,stop);
       g.box(q,.972,2.308,.119,.045,.014,0xcc321c,stop);
       for(let d of both){
          g.box(q+.071*d,.977,2.307,.022,.161,.016,stop);
          g.box(q+.064*d,.895,2.31,.013,.054,.013,iron)
       }
       for(let j=0;j<5;j++){
          g.box(q-.069+j*.034,.811,2.305,.024,.036,.02,indic)
       }
       // The mud guard and abstract mountain transfers stay on the door when
       // its hinge is driven. Everything uses the same section as the door.
       const at=(z,y,d=.013)=>[s*(profile(p,z)[0]+d),y,z];
       const peaks=[[-.847,.626],[-.669,.733],[-.599,.691],[-.322,.879],[-.168,.712],[-.057,.764],[.091,.627],[.194,.668],[.352,.804],[.428,.752],[.605,.916],[.734,.832],[.847,.683]];
       const ridge=peaks.map(([z,y])=>[at(z,.546),at(z,y)]);
       g.strip(ridge,0x393f42,false,matte);
       for(let i of [1,3,5,8,10]){
          const [z,y]=peaks[i],side=peaks[i-1],end=peaks[i+1];
          g.face([at(z,y,.016),at(mix(z,side[0],.384),mix(y,side[1],.384),.016),at(z-.016,y-.082,.019),at(mix(z,end[0],.397),mix(y,end[1],.397),.017)],0xf0c57c,matte)
       }
       g.rail(peaks.map(([z])=>at(z,.546,.031)),.018,.025,0xf2b04a);
       for(let z of [-.827,.302]){
          for(let y of [.705,.976]){
             const [X]=at(z,y,.031);
             g.box(X,y,z,.041,.077,.118,ink);
             g.disc(X+s*.024,y,z,.026,.082,grey,1,alloy,8);
             g.box(X+s*.024,y,z+.036,.012,.039,.026,silver)
          }
       }
       for(let j=-4;j<=4;j++)g.box(s*1.005,.331,j*.179,.071,.043,.124,0x445362,matte);
       g.box(s*1.024,.282,0,.079,.077,1.683,0x131b27);
       g.box(s*1.064,.29,0,.018,.019,1.394,0x9fb5c3,alloy);
       g.box(s*.788,1.326,1.658,.089,.154,.077,0x8d643d);
       g.box(s*.787,1.489,1.569,.087,.154,.084,0x684831);
       g.box(s*.792,1.858,.228,.1,.099,.217,0x7d5d3b);
       g.rail([[s*.538,1.871,.215],[s*.542,1.757,.226],[s*.669,1.751,.231],[s*.684,1.865,.221]],.037,.042,0xcf9246);
       for(let j of both){
          g.box(s*.735,1.135,-1.726+j*.207,.091,.068,.037,iron)
       }
    }else g.box(x,.931,-2.366,.189,.034,.014,led)
 }
}

function bespoke(g,p,level){
 const {id,H,roof,axle}=p,close=!level,far=level===2;
 if(id===3){
    const bed=1.754;
    g.box(0,.775,bed,1.605,.073,1.343,0x22303a,matte);
    g.box(0,.329,2.561,1.503,.167,.083,carbon,matte);
    g.box(0,.396,2.57,1.509,.038,.084,grey);
    if(close)for(let j=0;j<6;j++)g.box((j-2.5)*.102,.328,2.608,.071,.018,.026,grey);
    for(let s of both){
       g.box(.831*s,.963,bed,.102,.413,1.457,body);
       g.box(.831*s,1.171,bed,.134,.029,1.487,carbon);
       g.box(.709*s,.899,1.497,.223,.198,.733,ink);
       if(!far)g.rail([[.744*s,1.139,1.827],[.714*s,1.615,1.188],[.711*s,1.624,1.087],[.707*s,1.13,1.082]],.064,.062,iron)
    }
    g.box(0,.961,1.084,1.611,.384,.121,body);
    if(!far)g.box(0,1.621,1.116,1.482,.063,.088,iron);
    if(close)for(let i=-5;i<=5;i++)g.box(.112*i,.816,bed,.039,.021,1.322,grey)
 }
 if(id===4){
    const z=-2.191,front=-2.229;
    trailScout(g,p,level);
    g.box(0,.88,z,1.555,.438,.079,body);
    g.box(0,.998,-1.657,1.448,.096,1.057,ink);
    g.box(0,.546,-2.341,1.733,.219,.212,iron);
    g.box(0,.438,-2.391,1.145,.121,.144,0x566571);
    // Folded canvas. Rounded side rolls and doubled webbing survive in the
    // normal third-person view, while the mid-distance model keeps one pad.
    if(!close)g.box(0,1.807,1.392,1.588,.133,.421,0x473f32);
    else{
       const cord=0x3a3531;
       const wrap=[[-.17,-.079],[-.213,-.049],[-.216,.018],[-.19,.057],[-.144,.083],
                   [.112,.091],[.177,.078],[.212,.044],[.218,-.038],[.164,-.072],[.049,-.08]];
       const roll=(x,t)=>wrap.map(([z,y])=>[x,1.807+t*y,1.392+t*z]);
       const f=roll(-.751,1),b=roll(.751,1);
       g.link(f,b,0x856643,true,matte);
       for(let s of both){
          const lip=roll(s*.797,.882);
          g.link(s<0?f:b,lip,0x58402e,true,matte);g.face(lip,0x745538,matte);
          g.disc(s*.802,1.812,1.508,.061,.017,cord,0,matte,10);
          g.disc(s*.814,1.812,1.508,.04,.011,0xa38356,0,matte,10);
          g.link(roll(s*.446,1.089),roll(s*.523,1.089),iron,true,matte);
          g.box(s*.484,1.815,1.627,.091,.058,.022,alloy);
          g.box(s*.484,1.812,1.64,.063,.033,.014,ink);
          g.box(s*.484,1.905,1.449,.102,.025,.116,ink);
          g.box(s*.484,1.921,1.444,.074,.014,.069,0x816147);
          g.rail([[s*.209,1.89,1.261],[s*.21,1.898,1.497],[s*.211,1.88,1.561]],.017,.014,0x664b35)
       }
       g.box(0,1.789,1.609,1.491,.018,.015,cord);
       g.box(0,1.821,1.618,.163,.043,.019,0x342e27,matte);
       for(let k=-1;k<=1;k++)g.box(.038*k,1.821,1.63,.023,.028,.009,k?0xe9c594:0xf7ae4f);
    }
    g.box(0,1.126,1.001,1.369,.103,.372,carbon,matte);
    g.box(0,1.858,-.791,1.636,.094,.082,carbon);
    for(let i=-2;i<=2;i++){
       g.box(i*.17,.9,front-.009,.112,.282,.024,ink);
       if(close)g.box(i*.17,.9,front-.023,.012,.266,.015,grey)
    }
    for(let s of both){
       g.disc(.595*s,.931,front,.148,.072,ink,2);
       g.disc(.595*s,.931,front-.039,.118,.02,led,2);
       g.disc(.595*s,.931,front-.053,.086,.011,0x94a6a9,2);
       g.box(.595*s,.931,front-.065,.176,.029,.013,led);
       g.box(.747*s,.837,front-.069,.078,.063,.024,indic);
       g.box(s*.465,.498,-2.451,.116,.086,.043,0xf55a33);
       g.rail([[.787*s,1.082,-.982],[.779*s,1.882,-.79],[.775*s,1.932,-.26],[.774*s,1.937,.256],[.781*s,1.835,1.381],[.754*s,1.112,1.741]],.084,.093,ink);
       g.pipe([s*.791,1.122,.232],[s*.773,1.913,.223],.082,.085,iron);
       g.pipe([s*.791,1.122,.726],[s*.773,1.89,.216],.062,.063,ink);
       if(close)for(let i=0;i<2;i++)g.box(s*.858,1.112,-1.299-i*.078,.033,.091,.051,iron)
    }
    g.box(0,1.937,.224,1.586,.094,.112,iron);
    g.box(0,1.967,-.579,1.262,.113,.137,ink);
    g.box(0,1.973,-.647,1.158,.065,.023,led);
    if(close)for(let i=-5;i<=5;i++)g.box(i*.105,1.97,-.661,.019,.082,.011,ink);
    g.box(0,1.991,.205,.289,.12,.169,0x425055);
    g.box(0,.791,2.118,.538,.501,.168,iron)
 }
 if(id===5||id===6||id===2){
    const y=id===2?.936:id===5?.92:.972,z=id===2?1.861:id===5?1.794:1.878;
    if(id===5){
       g.box(0,y-.031,z,1.075,.059,.655,0x202936,matte,0,-.073);
       for(let i=0;i<(far?2:6);i++)g.box(0,y+i*.006,z+.23-.093*i,.941,.028,.066,0x3a4955,matte,0,-.274)
    }else if(!far&&id===6){
       g.box(0,.962,1.903,.974,.067,.528,0x162544,matte,0,.049);
       for(let s of both)for(let i=0;i<5;i++)g.box(s*.239,.986,1.763+i*.074,.421,.018,.038,grey,alloy,0,-.263)
    }
 }
 if(id===7||id===0){
    const z=id===7?1.667:1.492;
    g.box(0,roof-.033,z,1.486,.071,.254,id===7?ink:body,0,0,.018);
    g.box(0,roof-.051,z+.134,.691,.027,.017,stop)
 }else if(!far&&(id===1||id===12||id===3)){
    const u=p.cabin[2]+(id===3?.063:.122);
    g.box(0,roof-.055,u,.466,.067,.084,carbon);
    g.box(0,roof-.055,u+.047,.398,.035,.016,stop)
 }
}
function bladeTrim(g,p,level){
 const {id,cabin,race,H,roof}=p;
 if(level===2)return;
 const bonnet=(s,z,u,dy)=>bonnetPoint(g,p,s,z,u,dy);
 if(id===6){
    for(let s of both){
       const rows=[],edges=[];
       for(let i=0;i<=18;i++){
          const a=i/18,z=mix(-H+.164,cabin[0]-.011,a),x=.112+.134*a;
          rows.push([bonnet(s,z,0,.016),bonnet(s,z,x,.016)]);
          edges.push([bonnet(s,z,x,.017),bonnet(s,z,x+.017,.017)])
       }
       g.j=-cabin[0];g.strip(rows,0x18315d);g.strip(edges,0x5cd0e1);g.j=0;
       const [a,b,c,d]=p.cabin;
       g.pipe([s*.567,roof-.062,c-.038],[s*.72,1.024,1.539],.078,.035,0x132d58);
       if(!level)g.pipe([s*.66,.943,1.693],[s*.63,.928,2.01],.049,.021,0x173354)
    }
 }
 if(id===5||id===2){
    for(let s of both){
       const rows=[],trim=[],n=id===5?14:10;
       for(let i=0;i<=n;i++){
          const t=i/n,z=id===5?mix(-2.042,-1.418,t):mix(-1.644,-1.183,t);
          const x=id===5?.394-.134*t:.314+.047*t,R=id===5?.433-.018*t:.467+.054*t;
          rows.push([bonnet(s,z,x,.016),bonnet(s,z,R,.016)]);
          trim.push([bonnet(s,z,R,.017),bonnet(s,z,R+.014,.018)])
       }
       g.j=-cabin[0];g.strip(rows,0x112232,false,matte);g.strip(trim,id===5?0x566e7c:0x5f3039);
       if(!level){
          for(let i=n-6;i<n;i+=2){
             const [a,b]=rows[i],c=rows[i+1];
             g.q(upward(a,.008),upward(b,.008),upward(lerp3(b,c[1],.71),.004),upward(lerp3(a,c[0],.71),.004),0x3c515e)
          }
       }
       g.j=0
    }
 }
 if(id===4){
    for(let s of both){
       g.box(s*.644,1.107,-1.641,.063,.062,.931,0xf1ac3b);
       if(!level){
          g.box(s*.592,1.154,-1.26,.118,.051,.137,iron);
          g.box(s*.598,1.176,-1.272,.078,.033,.073,silver);
          g.box(s*.613,1.139,-1.873,.093,.081,.065,ink)
       }
    }
    g.box(0,.538,-2.493,1.671,.179,.082,iron);
    g.box(0,.61,-2.444,1.498,.053,.17,grey);
    g.box(0,.462,2.239,1.646,.178,.19,carbon,matte);
    g.box(0,.543,2.317,1.62,.027,.079,grey);
    g.box(0,1.214,2.188,.123,.729,.136,iron);
    g.box(0,1.584,2.196,.278,.069,.116,carbon);
    g.box(0,1.584,2.262,.233,.048,.027,stop);
    for(let s of both){
       const x=s*.521;
       g.box(x,.863,2.193,.018,.462,.097,iron);
       g.box(x,.697,2.241,.147,.056,.048,carbon);
       g.box(x,.697,2.269,.117,.016,.015,silver);
       g.box(x*.963,.968,2.207,.094,.063,.094,carbon);
       if(!level){
          g.box(x,.422,2.35,.137,.038,.067,amber);
          g.box(x,.361,2.391,.133,.026,.028,amber);
          for(let q of both)g.box(x+q*.059,.389,2.391,.026,.071,.029,amber);
          g.box(s*.697,.452,2.342,.131,.064,.025,stop);
          g.disc(s*.329,.469,2.344,.023,.014,alloy,2,0,8);
          g.disc(s*.585,.609,2.256,.019,.014,alloy,2,0,8)
       }
    }
 }
 if(id===3||id===7||id===0||id===1||id===12){
    for(let s of both){
       let rows=[],wide=id===3||id===7;
       for(let j=0;j<8;j++){
          const t=j/7,z=mix(-H+.221,cabin[0]-.101,t),[w,h]=profile(p,z);
          const x=(.307+.214*t)*s;
          rows.push([[x,h+.026,z],[x+s*(wide?.077:.028),h+.029,z]])
       }
       g.j=-cabin[0];g.strip(rows,body);g.j=0;
       if(id===3)g.box(.718*s,.583,-H-.054,.052,.206,.028,led)
    }
 }
}
// Cut the door out of the actual side and glass meshes once, while baking.
// Every face on the moving half retains the same hinge anchor, including trim.
// The closed and open poses share indices, colours, shading and one draw call.
function splitDoor(g,p,v){
 const xyz=g.p,{race,field,cabin,rise,roof,axle,aw,id}=p;
 const z0=p.doorZ=-axle*.5+aw+.041,z1=race?.503:.214;
 const pin=p.doorX=-profile(p,z0)[0]+.028;
 const low=rise+(race?.138:.164),base=belt(p,z0),high=id===4?base+.064:roof-.176;
 const slope=id===4?0:(cabin[1]-cabin[0])/max(.121,high-base+.104);
 const hingeX=6-pin,hingeZ=6-z0;
 const test=[i=>xyz[3*i+2]-z0,i=>z1-xyz[3*i+2],i=>-.626-xyz[3*i],
   i=>xyz[3*i+1]-low,i=>high-xyz[3*i+1],
   i=>xyz[3*i+2]-cabin[0]-.068-slope*(xyz[3*i+1]-base)];
 function interpolate(a,b,t){
    const n=xyz.length/3;
    for(let k=0;k<3;k++){
       xyz.push(mix(xyz[a*3+k],xyz[b*3+k],t));
       g.n.push(mix(g.n[a*3+k],g.n[b*3+k],t))
    }
    for(let k=0;k<4;k++)g.a.push(g.a[a*4+k]);
    g.t.push(g.L,0);return n
 }
 const seam=new Map();
 function swing(i){
   if(seam.has(i))return seam.get(i);
   const edge=test.some(f=>abs(f(i))<.0000004);
   const j=edge?interpolate(i,i,0):i;
   seam.set(i,j);g.t[2*j]=hingeX;g.t[2*j+1]=hingeZ;
   return j
 }
 const tris=g.i,out=[];
 function fan(u,moving){
    if(u.length<3)return;
    if(moving)u=u.map(swing);
    for(let i=2;i<u.length;i++){
       const a=u[0],b=u[i-1],c=u[i];
       if(a!==b&&b!==c&&a!==c)out.push(a,b,c)
    }
 }
 for(let n=0;n<tris.length;n+=3){
    const a=tris[n],b=tris[n+1],c=tris[n+2];
    if(xyz[3*a]>-.625&&xyz[3*b]>-.625&&xyz[3*c]>-.625||
       xyz[3*a+2]<z0&&xyz[3*b+2]<z0&&xyz[3*c+2]<z0||
       xyz[3*a+2]>z1&&xyz[3*b+2]>z1&&xyz[3*c+2]>z1){out.push(a,b,c);continue}
    let u=[a,b,c];
    if(test.some(f=>f(a)<=0&&f(b)<=0&&f(c)<=0)){out.push(a,b,c);continue}
    for(let f of test){
      if(u.every(i=>f(i)>=0))continue;
      let inner=[],outer=[];
      for(let j=0;j<u.length;j++){
         const i=u[j],k=u[(j+1)%u.length],s=f(i),t=f(k);
         if(s>=0)inner.push(i);
         if(s<=0)outer.push(i);
         if(s*t<0){
           const r=interpolate(i,k,s/(s-t));inner.push(r);outer.push(r)
         }
      }
      fan(outer,false);u=inner;if(u.length<3)break
    }
    fan(u,true)
 }
 // Clip planes often touch an existing rivet seam exactly. Reject collapsed
 // triangles after rounding to the same float precision used by the renderer.
 g.i.length=0;
 const fp=Math.fround;
 for(let j=0;j<out.length;j+=3){
   const a=out[j]*3,b=out[j+1]*3,c=out[j+2]*3;
   const ux=fp(xyz[b])-fp(xyz[a]),uy=fp(xyz[b+1])-fp(xyz[a+1]),uz=fp(xyz[b+2])-fp(xyz[a+2]);
   const vx=fp(xyz[c])-fp(xyz[a]),vy=fp(xyz[c+1])-fp(xyz[a+1]),vz=fp(xyz[c+2])-fp(xyz[a+2]);
   if(abs(uy*vz-uz*vy)+abs(uz*vx-ux*vz)+abs(ux*vy-uy*vx)>.00000000003)g.i.push(out[j],out[j+1],out[j+2])
 }
 if(v)return;
 const begin=xyz.length/3;
 let back=-profile(p,z1)[0],top=belt(p,z1),seat=back*.79;
 let strip=[];
 for(let i=0;i<=6;i++){
   const z=mix(z0,z1,i/6),x=-profile(p,z)[0],y=belt(p,z);
   strip.push([[x+.014,low,z],[.808*x,low,z],[.808*x,y-.075,z],[.886*x,y-.029,z]])
 }
 g.strip(strip,carbon,false,matte);
 g.face(strip[0],iron,matte);g.face(strip[6],iron,matte);
 g.q([back+.014,low,z1],[back+.006,top-.041,z1],[seat,top-.058,z1],[seat,low,z1],iron);
 g.box(seat,top-.174,z1-.387,.112,.074,.511,ink);
 g.box(seat+.03,top-.127,z1-.366,.052,.026,.488,id===4||race?amber:silver);
 g.box(seat,top-.103,z1-.707,.074,.043,.104,alloy);
 if(!race&&id!==4){
    const zH=cabin[1]+.081;
    const u=[seat-.113,top-.007,z1-.016],w=[-cabin[4]-.009,high-.008,z1-.016];
    if(zH<z1-.082)g.rail([u,w,[-cabin[4],high-.006,zH]],.027,.035,iron)
 }
 for(let i=begin;i<xyz.length/3;i++){g.t[2*i]=hingeX;g.t[2*i+1]=hingeZ}
 // Sill and inner panel at the exposed opening.
 g.box(-p.W*.828,low-.026,(z0+z1)*.5,.136,.04,z1-z0,iron);
 g.box(-p.W*.831,low-.001,(z0+z1)*.5,.096,.015,(z1-z0)*.822,alloy);
 g.box(back*.894,(low+top)*.5,z1+.024,-back*.189,top-low,.038,carbon);
 g.box(back*.917,top-.166,z1+.004,.039,.076,.037,silver)
}
function bake(p,level){
 const key=p.id*3+level;
 if(cache[key])return cache[key];
 const g=new MeshKit(p.H),v=new MeshKit(p.H);
 shell(g,p,level);roofline(g,v,p,level);mask(g,p,level);flank(g,p,level);bespoke(g,p,level);bladeTrim(g,p,level);
 if(!level){splitDoor(g,p,false);splitDoor(v,p,true)}
 if(level<2)cabin(g,p,level);
 sculpt(g,p);sculpt(v,p);
 const cap=level===0?48:level===1?128:384;
 return cache[key]={g:g.batch(cap),v:v.batch(cap,true)}
}
const foils=[],earpieces=[];
// Single instanced airfoil per model. The brackets follow the mount and the
// wing follows a separate pitch, so tip and central brake bar always move together.
function airfoil(id){
 if(foils[id])return foils[id];
 const h=new MeshKit(),width=id===5?.921:id===6?.806:.817;
 const tone=id===6?0x132d56:id===2?0x392226:0x131e2e;
 const section=[[-.124,-.004],[-.105,.013],[-.051,.022],[.036,.024],[.098,.036],[.123,.038],[.124,.014],[.053,-.004],[-.09,-.024],[-.113,-.02]];
 const at=(x,dy=0)=>section.map(([z,y])=>{
    const r=abs(x)/width,k=clamp((r-.667)*3);
    return [x,y+dy+.026*k*k-.012*(1-r*r),z*(1-.104*k)+(id===2?.015:.032)*r*r]
 });
 const v=[-1,-.944,-.846,-.719,-.633,-.56,-.33,0,.33,.56,.633,.719,.846,.944,1].map(x=>at(x*width));
 for(let j=0;j<section.length;j++){
    const m=v.map(row=>[row[j],row[(j+1)%section.length]]);
    h.s=101+(j<4?0:1);
    h.strip(m,j<=2&&id===6||j===1&&id===2?body:j===3?0x354c5a:tone,false,j>=6?matte:0)
 }
 h.s=0;
 for(let s of both){
    const side=at(s*width);h.face(side,ink);
    const etch=id===5?0xffb340:id===2?0xf88b66:0x67dcff;
    const d=(u)=>at(s*width*u,.003).slice(1,5);
    h.link(d(.691),d(.723),body);
    h.link(d(.738),d(.747),etch,false,alloy);
    const profile=id===5?[[-.121,.073],[-.061,.108],[.109,.108],[.151,.073],[.137,-.045],[-.05,-.02],[-.151,.037]]:
       [[-.143,.052],[-.111,.076],[.095,.071],[.124,.044],[.097,-.025],[-.124,-.028]];
    const end=x=>profile.map(([z,y])=>[x*s,y,z+.021]);
    h.link(end(width-.021),end(width+.011),tone,true);
    h.face(end(width-.021),tone);h.face(end(width+.011),id===2?body:tone);
    h.pipe([s*(width+.012),.069,-.035],[s*(width+.012),.069,.084],.009,.01,etch);
    h.pipe([s*(width+.013),.056,.019],[s*(width+.013),.056,.071],.008,.008,body)
 }
 const line=[];
 for(let i=-6;i<=6;i++){
    const x=.079*i,q=at(x);
    line.push([shift(q[5],0,-.005,.003),shift(q[6],0,-.005,.004)])
 }
 h.strip(line,stop);
 return foils[id]=h.batch(48)
}
function nearWing(c,E,id,y,hp,col,stream,airbrake){
 const brake=id===6?airbrake:clamp(-(c.brakePitch||0)*17-.136)*clamp((abs(c.sp||0)-3)/8);
 const supports=id===5?.477:.482;
 for(let s of both){
    const half=(y-(id===5?.9:id===6?.954:.903))*.5;
    cubeAt(E,s*supports,-half-.017,-.038,.041,2*half+.057,.093,0x354653,5,0,-.272);
    cubeAt(E,s*supports,-half-.029,.007,.048,2*half-.011,.013,0x798e98,5,0,-.272);
    cubeAt(E,s*supports,-.033,.001,.077,.057,.151,ink,5);
    cubeAt(E,s*supports,-2*half-.019,-.058,.107,.054,.153,iron,5,0,-.078)
 }
 fit(E,J,0,0,0,1,1,1,0,-.028*stream-(id===6?.563:id===5?.278:.162)*brake);
 put(airfoil(id),J,col,hp,brakeMode(c),lightPack(c))
}
// Curved shell, lower black return and silvered glass on a single pivot.
function nearMirror(off){
 const i=+off;if(earpieces[i])return earpieces[i];
 const h=new MeshKit();
 const bez=off?[[-.83,.82],[-.58,1],[.71,1],[.96,.78],[1,-.61],[.71,-.92],[-.71,-1],[-.98,-.73],[-1,.51]]:
    [[-.96,.151],[-.84,.67],[-.51,.924],[.184,1],[.677,.943],[.974,.557],[1,.196],[.832,-.293],[.27,-.733],[-.591,-.912],[-.943,-.449]];
 const ring=(z,k,dy)=>bez.map(([x,y])=>[x*.106*k,y*k*(off?.084:.058)+dy+(off?0:x*.011),z+(off?.009:.018)*x]);
 const a=ring(-.086,.25,.006),b=ring(-.069,.661,.007),c=ring(-.029,.928,.004),d=ring(.026,1,0),e=ring(.058,.952,0),f=ring(.06,.81,0);
 h.s=117;
 for(let j=0;j<a.length;j++){
    const k=(j+1)%a.length,rows=[a,b,c,d].map(line=>[line[j],line[k]]);
    h.strip(rows,off||j>=6?carbon:body)
 }
 h.s=0;
 h.face(a,off?iron:body);h.link(d,e,off?iron:carbon,true);h.link(e,f,black,true);
 h.face(f,mirror);
 h.pipe([-.168,-.072,-.037],[-.061,-.032,-.014],.037,.03,carbon,matte,true);
 h.pipe([-.228,-.079,-.041],[-.151,-.068,-.032],.049,.041,iron,matte,true);
 return earpieces[i]=h.batch(96)
}
function movingParts(c,m,p,level,hp,col){
 const {id,race,roof,cabin,H,field}=p;
 const wear=clamp((.938-hp)*1.287),close=!level,far=level===2,v=clamp(abs(c.sp||0)/18),impact=strike(c),side=impact?.side||1;
 const q=cubeAt;
 const dent=impact?.roof,drop=dent?dent.middle*dent.fade:0,tail=dent?dent.tail*dent.fade:0;
 if(id===4&&hp>=.29&&tail<.18){
    const tilt=hp>=.53?0:-.374;
    fit(m,E,tilt*.205,1.119+tilt*.318,2.283,.301,.417,.417,-HPI-tilt*.336,tilt*.627,tilt);
    put(discKit(3,level),E,0xffffff,hp);
    if(close){
       const sway=.014*sin(sim*9.47+.31)*(v+.191)+clamp((c.brakePitch||0)*.75,-.083,.083);
       const bend=clamp(.073*(c.steer||0)*v+(c.roll||0)*.43,-.16,.16);
       fit(m,J,-.712,1.101,2.12,1,1,1,0,.068+.166*v+sway,bend);
       q(J,0,.396,0,.017,.791,.017,carbon);
       q(J,0,.121,0,.031,.202,.033,silver);
       q(J,0,.793,0,.027,.053,.027,amber);
       q(J,0,.703,.063,.014,.079,.13,0xff9d30,5,0,.07+.14*sin(sim*18)*v,0);
       q(J,0,.71,.124,.016,.061,.023,bright,5)
    }
 }
 if((id===2||id===5||id===6)&&hp>=.29&&tail<.18&&!(impact?.buckled&&impact.back>.4&&hp<.53)){
    // The streamliner's deployed blade has a fixed pivot on two rising
    // supports. Deceleration tips it up. Both motions follow the drivetrain.
    const active=id===6,stream=active?clamp(((c.sp||0)-8.5)/16.4):0;
    const airbrake=active?clamp(-(c.brakePitch||0)*17.2-.092)*clamp(((c.sp||0)-3.1)/7.9):0;
    const lift=.119*stream*stream*(3-2*stream)+airbrake*.133;
    const z=id===2?2.03:id===5?2.11:2.212;
    const y=(id===2?1.067:id===5?1.14:.977)+lift;
    fit(m,E,0,y-wear*.056,z+wear*.061,1,1,1,0,.041+wear*.09,-wear*(.14+.051*v*sin(sim*17)));
    const brakeLamp=hp<.33?ink:brakeMode(c)>0?0xff6040:0x822029;
    if(close){nearWing(c,E,id,y,hp,col,stream,airbrake)}else if(active){
       for(let j of both){
          q(E,j*.493,-.093-lift*.5,-.014,.043,.21+lift,.087,grey,5,0,-.159);
          if(close){
             q(E,j*.493,-.048,.013,.065,.139,.034,iron);
             q(E,j*.501,-.006,.009,.083,.061,.078,silver)
          }
       }
       fit(E,J,0,0,0,1,1,1,0,-.048*stream-.539*airbrake);
       q(J,0,.003,0,1.612,.046,.209,0x142856,5);
       q(J,0,.011,-.074,1.585,.038,.098,col);
       q(J,0,.004,.102,1.547,.033,.028,carbon);
       if(close)for(let j of both){
          q(J,j*.799,.016,.007,.037,.097,.24,0x182a4b,5,0,.1);
          q(J,j*.632,.029,-.007,.044,.008,.173,0x78bce9);
          q(J,j*.332,.029,.076,.572,.007,.027,0x448aba)
       }
       q(J,0,.001,.124,.899,.024,.016,brakeLamp,hp<.33?4:7)
    }else{
       q(E,0,0,0,id===5?1.836:1.621,.046,id===5?.223:.163,carbon,4);
       for(let s of both){
          q(E,s*.49,-.119,0,.049,.244,.117,grey,4,0,-.313);
          if(!far)q(E,s*(id===5?.896:.799),.017,0,.037,id===5?.141:.082,.264,id===5?carbon:col,4,0,.124);
          if(close&&id===5)q(E,s*.561,.024,0,.051,.008,.189,col,5,0,0,.032*s)
       }
       if(!far)q(E,0,0,id===5?.118:.104,.764,.022,.012,brakeLamp,hp<.33?4:7)
    }
 }
 if(id===1&&hp>=.29&&drop<.44){
    fit(m,E,.066*wear,1.548-drop*.643,wear*.053,1,1,1,-.166*wear,.04*wear,.184*wear);
    q(E,0,-.015,0,.692,.056,.268,carbon);
    q(E,0,.083,0,.582,.179,.202,0xffffff,31);
    if(close)for(let s of both)q(E,.287*s,.081,0,.02,.177,.208,0xffcb3a,7)
 }
 if(id===12&&drop<.13){
    const live=!!c.siren&&hp>.21,blink=floor(sim*4.12)%2===0;
    q(m,0,1.557,-.036,1.107,.074,.289,ink,4);
    for(let s of both){
       const flag=live&&blink===(s>0),hue=beaconTone(id,s);
       if(s>0&&hp<.29)continue;
       q(m,s*.373,1.644,-.036,.354,.122,.213,flag?hue:sc(hue,.53),flag?7:5);
       if(!far&&live){
          q(m,s*.37,.525,-H+.038,.164,.037,.035,flag?hue:ink,flag?7:4);
          q(m,s*.28,1.108,1.443,.207,.047,.036,flag?hue:ink,flag?7:4)
       }
    }
    q(m,0,1.637,-.036,.377,.123,.222,0xbac8d1);
    q(m,0,1.637,-.15,.321,.072,.022,live?bright:grey,live?7:4)
 }
 if(id===3&&hp>=.29&&tail<.14){
    const sway=wear*(.806+.035*sin(sim*14)+.037*v*sin(sim*24));
    fit(m,E,0,.786,2.436,1,1,1,0,sway,.028*wear);
    q(E,0,.184,0,1.365,.378,.094,col);
    q(E,0,.376,0,1.39,.044,.113,ink);
    q(E,0,.268,.055,.287,.064,.026,carbon);
    if(close){
       q(E,0,.262,.069,.186,.027,.016,silver);
       q(E,0,.074,.048,1.26,.021,.017,grey);
       for(let s of both)q(E,s*.553,.016,.067,.147,.039,.033,iron)
    }
 }
 if(far)return;
 for(let s of both){
    if((s===side&&hp<.53)||drop>.21||dent&&dent.nose*dent.fade>.23)continue;
    const z=cabin[0]+(field?.311:race?.519:.372),y=belt(p,z)+(field?.154:race?.086:.128)-drop*.29;
    const x=p.W+(race?.017:field?.036:.021),swing=s<0&&!level?-clamp(c.door||0,0,1.442):0;
    const u=swing?s*x-p.doorX:0,vz=swing?z-p.doorZ:0;
    const X=swing?p.doorX+cos(swing)*u+sin(swing)*vz:s*x;
    const Z=swing?p.doorZ+cos(swing)*vz-sin(swing)*u:z;
    fit(m,E,X,y,Z,1,1,1,swing+s*.094,0,s*.029);
    if(close&&(race||id===4)){
       fit(E,D,0,0,0,s,1,1);put(nearMirror(id===4),D,col,hp);
       const t=c.light>0||sweep(signal(c),s)>.34;
       q(E,s*.042,-.007,-.054,.113,.013,.014,t?amber:0x879ca7,t?7:5,-s*.51,.113,s*.166);
       continue
    }
    q(E,-s*.106,-.039,-.038,.224,.036,.058,carbon,4,-.095,0,s*.35);
    q(E,0,.002,0,.194,race?.101:.142,.121,id===4||id===12?iron:col,5,0,0,s*.119);
    q(E,.006*s,-.014,.054,.169,race?.068:.09,.026,ink,4,0,0,s*.119);
    q(E,.009*s,-.015,.071,.143,race?.042:.066,.017,0x8ba7b7,6,0,0,s*.119);
    if(close)q(E,.026*s,-.024,-.065,.124,.023,.012,c.light>0||sweep(signal(c),s)>.34?amber:0x71929d,7);
 }
 if(hp<.987){
    let t=p.axle*.5-p.aw-.033;
    const k=clamp((.991-hp)*1.421,.15,1);
    const z=H-.041;
    const y=profile(p,H)[2]-.129;
    if(!impact)for(let j=0;j<3;j++){
       q(m,p.W+.002-.047*k,.543+.05*j,.026-j*.076,.03,.021,(.219-j*.049)*(.766+.697*k),j===1?silver:iron,4,0,.261);
       if(id!==4)q(m,-.4-j*.064,y-.023*j,z-wear*.033,.092+k*.177,.017,.022,j===1?silver:carbon,4,0,0,-.227)
    }
    if(hp<=.77&&(!impact||impact.back>.21||hp<.278)){
       fit(m,E,-side*.034,p.rise+.082,H-.061,side,1,1,0,-.034,side*(-.032-.178*k+.019*v*sin(sim*14)));
       q(E,.147,.017,0,.976,.092,.151,carbon);
       q(E,.149,.048,.082,.961,.021,.033,grey);
       if(hp<.53)q(E,.641,.016,-.003,.094,.117,.183,0x813d31)
    }
    if(hp<.33&&id!==4&&(!impact||impact.back>.16)){
       q(m,side*.532,y+.037,z-.099,.209,.07,.059,black,4,0,0,-.137);
       q(m,side*.583,y+.031,z-.065,.041,.062,.021,0x794435,4)
    }
 }
}
function strike(c){
 if(!c||!c.hullMax||c.hull>=c.hullMax||typeof GarageWear==='undefined')return null;
 return GarageWear.stamp?.(c)||null
}
function dentSide(c){return strike(c)?.side||1}
// Keep a destroyed car identifiable. The moving scene already owns these
// mid-distance meshes, so eight wrecks share the same material and cache.
function ruin(q,m,far){
 const p=classic[q.style];if(!p)return false;
 const body=far?distant(p):bake(p,1).g;
 if(!put(body,m,q.color,-2-(q.stamp||0),0,0,0))return false;
 if(!far){
    const kit=discKit(p.rim,1);
    for(let s of both){
       fit(m,D,s*p.track*.482,p.r*.926,-s*p.axle*.497,p.tyre,p.r,p.r,(s>0?0:PI)-.169*s,.06,s*.18);
       put(kit,D,0xffffff,-2);
       cubeAt(m,s*.134,p.r*1.64,-p.axle*.571,.311,.071,.347,0x27313b,4,.14,.08,.087*s)
    }
    cubeAt(m,0,p.r+.051,.076,p.w*.734,.14,p.axle*.687,carbon,4)
 }
 return true
}
// Use an index view over the actual chassis for first-person travel.
// Only surfaces ahead of the glass are submitted. No second vertex buffer,
// driver mesh or cabin geometry can invade the road view.
// Moulded scuttle beneath the windshield. Its turned lip closes the cut
// edge of the near bonnet even as the suspension and camera move separately.
function dashTop(p){
 const g=new MeshKit(),sports=p.race,trail=p.id===4;
 const z0=p.cabin[0]-(p.id===2?.073:.042),Y=p.cabin[5]-(sports?.013:trail?.031:.046);
 const W=p.W;
 function pt(u,t,h=0){
    return [W*u,Y-.058*u*u+.009*t+t*(1-t)*.069+h,
       z0+(sports?.54:.41)*t+.151*u*u]
 }
 const strip=(s,start,end,top,under,y,col,n=12)=>{
    const rows=[];
    for(let i=0;i<=n;i++){
       const u=mix(start,end,i/n)*s;
       rows.push([pt(u,top,y),pt(u,under,y)])
    }
    g.strip(rows,col);
 };
 for(let s of both){
    strip(s,0,1.014,-.11,.031,0,0x172636);
    strip(s,0,1.014,.031,.69,0,0x25374b);
    strip(s,0,1.014,.69,1.11,0,0x172432);
    const lip=[],wall=[];
    for(let j=0;j<=12;j++){
       const u=s*1.014*j/12,q=pt(u,1.11);
       lip.push([q,shift(q,0,-.587,.119)]);
       const w=pt(s*1.014,mix(-.11,1.11,j/12));
       wall.push([w,shift(w,-.019*s,-.531,.011)])
    }
    g.strip(lip,ink);g.strip(wall,carbon);
    // Wrap the return into the inner door, visible on a deliberate glance.
    const nose=pt(1.014*s,-.11),aft=pt(1.014*s,1.11);
    const edge=[nose,aft,[s*W*.981,Y-.063,-.217],[s*W*.967,Y-.072,.345],
       [s*W*.941,Y-.093,.846],[s*W*.906,Y-.115,1.134]];
    const inner=edge.map(v=>shift(v,s*-.048,-.011,.005));
    g.link(edge,inner,iron);
    g.link(inner,inner.map(v=>shift(v,0,-.492,.022)),carbon);
    g.rail(inner.map(v=>shift(v,-s*.007,-.017)),.013,.008,grey);
    g.rail(inner.map(v=>shift(v,-s*.014,-.054)),.016,.014,sports?body:iron);
    const top=inner[inner.length-1],mid=[0,Y-.128,1.177];
    g.q(top,mid,shift(mid,0,-.49),shift(top,0,-.49),carbon);
    g.pipe(mid,top,.027,.025,iron);
    g.pipe(shift(mid,0,-.044,-.012),shift(top,0,-.044,-.012),.011,.009,grey);
    strip(s,.017,.944,.526,.553,.004,0x687b86);
    strip(s,.021,.934,.557,.576,.004,sports?body:0x425962);
    strip(s,.803,.906,.081,.403,.002,0x172330,3);
    strip(s,.816,.895,.115,.356,.005,0x0c141c,3);
    for(let j=0;j<4;j++){
       const v=.144+j*.049;
       g.rail([pt(.815*s,v,.01),pt(.892*s,v,.01)],.005,.005,0x374758)
    }
    const l=trail?.416:.121,r=trail?.57:.663;
    strip(s,l,r,.073,.323,.003,0x101c25);
    for(let j=0;j<3;j++)strip(s,l+.009,r-.009,.096+j*.073,.117+j*.073,.0041,0x4a5f6a);
    const n=trail?5:13;
    for(let j=0;j<n;j++){
       const x=s*mix(l+.01,r-.01,(j+.5)/n);
       g.rail([pt(x,.089,.005),pt(x,.321,.005)],.006,.0049,0x354556)
    }
 }
 return g.batch(1)
}
function bonnetPass(c,p){
 const shape=bake(p,0);
 if(!shape.front){
    const src=shape.g.g,P=src.attributes.position.array,indices=src.index.array;
    const list=[],near=p.cabin[0]+.084,maxY=p.cabin[5]+.106;
    for(let i=0;i<indices.length;i+=3){
       const a=indices[i]*3,b=indices[i+1]*3,d=indices[i+2]*3;
       if(max(P[a+2],P[b+2],P[d+2])>near||min(P[a+1],P[b+1],P[d+1])>maxY||
          max(P[a+1],P[b+1],P[d+1])<p.r*.844)continue;
       list.push(indices[i],indices[i+1],indices[i+2])
    }
    const g=new T.BufferGeometry();g.setIndex(list);
    shape.cockpit=dashTop(p);
    shape.front=new Batch(g,1,true,false,false,painted);g.dispose();
    for(const k in src.attributes)if(k!=='detail')shape.front.g.setAttribute(k,src.attributes[k])
 }
 const hp=clamp(c.hull/c.hullMax);
 trs(O,c.x,c.y+(c.heave||0),c.z,1,1,1,-(c.a||0),c.pitch||0,c.roll||0);
 put(shape.front,O,c.color??c.def.color??0x327ea9,StreetDamage.pack(c,hp+(strike(c)?.mask||0)),brakeMode(c),lightPack(c),roofPack(c,5));
 put(shape.cockpit,O,c.color??c.def.color??0x327ea9,1,0,0,0)
}
function draw(c,base){
 if(!c||c.rig||c.style>=15)return base(c);
 const p=classic[c.style];
 if(!p)return base(c);
 if(c.dead)return;
 if(c===vehicle){
    if(modeCam===1&&typeof drawCab==='function'){
       if(!viewer&&!director&&!mutedUI&&c.eyeAt===sim)bonnetPass(c,p);
       return
    }
    if(c.nearLens&&modeCam===0&&!viewer&&!director)return
 }
 const eye=camera.position,d=(eye.x-c.x)**2+(eye.y-c.y)**2+(eye.z-c.z)**2;
 const scale=quality===0?.68:quality===2?1.224:1;
 const d2=d/(scale*scale);
 const level=c===vehicle||d2<21*21?0:d2<49*49?1:2;
 const hp=StreetDamage.mask(c)?1:c.hullMax?clamp(c.hull/c.hullMax):1,col=c.color??c.def?.color??0x327ea9;
 trs(O,c.x,c.y+(c.heave||0),c.z,1,1,1,-(c.a||0),c.pitch||0,c.roll||0);
 const condition=StreetDamage.pack(c,hp+(strike(c)?.mask||0));
 if(level===2){
    if(!put(distant(p),O,col,condition,c.brake>0?1:0,c.hull<c.hullMax?lightPack(c):c.siren?1:0,roofPack(c,0)))return base(c);
    return
 }
 const model=bake(p,level),swing=roofPack(c,level?0:-clamp(c.door||0,0,1.442));
 if(!put(model.g,O,col,condition,brakeMode(c),lightPack(c),swing))return base(c);
 stamps(c,d,hp);
 const path=level?0:wipeGlass(c,O,hp);
 put(model.v,O,col,condition,path,!level&&windscreens[c.style]?glassSill(c.style):0,swing);
 rolling(c,p,O,level,hp);
 movingParts(c,O,p,level,hp,col);
 passengers(c,O,p,level)
}
// Far cars still carry their own colour and brake lamps. A single instanced
// shell includes simplified tyres, windows and special roof furniture.
function distant(p){
 if(grain[p.id])return grain[p.id];
 const {id,W,H,rise,axle,track,r,tyre,field,race,roof,cabin}=p;
 const g=new MeshKit(p.H);
 const n=p.slices.length-1,tail=p.slices[n][0];
 let list=[-H,-H+.268,-axle*.5,-.054,axle*.5,tail-.208,tail];
 if(id===3)list.splice(4,0,.971);
 let rows=list.map(z=>{
    let [w,h,k]=profile(p,z);
    const seat=z>cabin[0]&&z<cabin[3];
    const t=seat?belt(p,z):max(h+.014,k+.019);
    const y=id===3&&z>.975?k+.014:t;
    let w1=w*.968,lo=rise+.043;
    return [[-.919*w,lo,z],[-w,y-.062,z],[-w1,y,z],[w1,y,z],[w,y-.062,z],[.919*w,lo,z]]
 });
 for(let j=1;j<rows.length;j++){
    let a=rows[j-1],b=rows[j];
    for(let i=0;i<5;i++)g.q(a[i],b[i],b[i+1],a[i+1],id===3&&i===2&&j>4?carbon:body);
    g.q(a[0],b[0],b[5],a[5],carbon)
 }
 g.face(rows[0],body);g.face(rows[rows.length-1],body);
 let [f,a,b,z,w,u,y]=cabin;
 let side=(s,h)=>[[s*W*.91,u-.058,f],[s*w,roof-.024,a],[s*w,roof-.024,b],[s*W*.911,y-.058,z]];
 const l=side(-1),q=side(1);
 g.q(l[0],q[0],q[1],l[1],pane);g.q(l[2],q[2],q[3],l[3],pane);
 g.q(l[1],q[1],q[2],l[2],id===4||id===2?carbon:body);
 for(let s of both){
    let v=s<0?l:q;
    if(id!==4){
       g.face(v,0x293d55,pane);
       // Keep A pillars, rear rake and side glass breaks visible on the skyline.
       function edge(start,end,w,col){
         const a=shift(start,s*.016),b=shift(end,s*.016);
         const r=shift(a,0,0,w),t=shift(b,0,0,w);
         g.q(a,b,t,r,col)
       }
       edge(v[0],v[1],.094,body);edge(v[3],v[2],race?-.206:-.13,body);
       if(!race)edge(lerp3(v[0],v[3],.425),lerp3(v[1],v[2],.425),.086,ink);
       g.q(shift(v[1],s*.019),shift(v[2],s*.019),shift(v[2],s*.021,-.055),shift(v[1],s*.021,-.055),body);
       const k=s*W*1.009;
       g.q([k,rise+.055,-.947],[k,rise+.058,.963],[k,rise+(race?.284:.147),.832],[k,rise+.143,-.841],carbon)
    }
    else{
       g.pipe(v[0],v[1],.096,.108,ink);g.pipe(v[2],v[3],.091,.1,iron)
    }
    for(let end of both){
       const front=end<0,e=front?-H:tail;
       let w=profile(p,e)[0],x=s*w,Y=profile(p,e)[2]-.062;
       const y=front?Y:id===4?.753:Y;
       let point=[x*.534,y,e+end*.016],corner=[x*.947,y,e+end*.016],last=[x*1.036,y+.052,e-end*.137];
       g.q(point,corner,upward(corner,-.107),upward(point,-.093),front?led:stop);
       g.q(corner,last,upward(last,-.058),upward(corner,-.101),front?led:stop);
       const z=end*axle*.5,R=r*.989;
       const circle=(x0,k)=>Array.from({length:8},(_,i)=>[x0,r+k*cos(TAU*i/8),z+k*sin(TAU*i/8)]);
       const X=s*(W+.014);
       let u=circle(X,R);
       const rim=circle(X+s*.014,r*.576);
       g.link(u,circle(s*W*.769,R),black,true);
       g.link(u,rim,0x20252c,true);g.face(rim,race?silver:grey);
    }
    g.q([s*W*.894,rise+.047,-H+.027],[s*W*.913,rise+.081,-H+.027],[s*W*.862,rise+.058,-H-.014],[s*W*.876,rise+.035,-H-.014],grey)
 }
 g.box(0,rise+.112,-H-.01,W*.942,.128,.03,carbon);
 g.q([-W*.77,rise+.029,tail+.011],[W*.77,rise+.029,tail+.011],[W*.849,rise+.151,tail+.011],[-W*.849,rise+.151,tail+.011],carbon);
 if(id===1){
    g.box(0,1.612,0,.577,.156,.274,amber);
    for(let s of both){
       const x=s*W*1.006;
       g.q([x,.663,-.912],[x,.664,.934],[x,.731,.934],[x,.731,-.912],ink);
       g.q([x,.737,-.912],[x,.737,.934],[x,.785,.934],[x,.785,-.912],silver)
    }
 }
 if(id===6)g.q([-.62,.694,tail+.02],[.62,.694,tail+.02],[.62,.651,tail+.02],[-.62,.651,tail+.02],stop);
 if(id===12){
    for(let s of both){
       g.box(.264*s,1.613,-.019,.513,.161,.289,s>0?0xe52e29:0x2066bc,s>0?red:blue);
       g.box(.963*s,.632,0,.079,.221,1.814,navy)
    }
 }
 if(id===4)g.disc(0,1.128,2.288,.423,.292,carbon,2,0,8);
 if(race){
    const y=id===2?1.048:id===5?1.119:.946;
    g.box(0,y,H-.216,1.723,.073,.192,carbon);
    for(let s of both){
       let x=s*.49;
       const k=H-.214;
       g.q([x,.751,k-.127],[x,.738,k-.011],[x,y,k+.009],[x,y,k-.089],carbon);
       if(id!==6)g.q([x-.053,.753,k],[x+.053,.753,k],[x+.053,y,k],[x-.053,y,k],iron)
    }
 }
 if(id===3)g.box(0,1.103,2.481,1.673,.087,.109,iron);
 return grain[p.id]=g.batch(336)
}
// Utility and service vehicles retain custom animated machinery and signage
// from Motor. The inset hull replaces only the old solid contact and glass slabs.
const trucks={
 8:{L:4.016,W:1.229,tail:3.971,front:-4.004,camber:.032,end:3.909,
       y:1.417,top:2.74,rim:3.109,lip:1.558,base:.425,
       seat:[.702,1.836,-3.195],seats:1,ax:[-2.28,2.28],fold:.118},
 9:{L:1.967,W:.548,X:-.549,tail:1.899,front:-1.672,camber:.197,end:.063,
       y:1.761,top:2.862,rim:2.981,lip:1.768,base:.71,
       seat:[.54,2.151,-.739],seats:1,ax:[],fold:.064},
10:{L:2.98,W:1.208,tail:2.931,front:-2.285,camber:.34,end:-.699,
       y:1.659,top:2.183,rim:2.292,lip:1.793,base:.802,
       seat:[.606,1.597,-1.539],seats:2,ax:[-2.215,-.738,.738,2.215],fold:.133},
11:{L:2.71,W:1.343,ax:[],seats:0},
13:{L:2.911,W:1.043,tail:2.827,front:-2.332,camber:.484,end:-1.043,
       y:1.219,top:2.307,rim:2.632,lip:1.218,base:.384,
       seat:[.511,1.551,-1.57],seats:2,ax:[-1.71,1.71],fold:.151},
14:{L:3.511,W:1.235,tail:3.451,front:-3.482,camber:.128,end:-1.048,
       y:1.461,top:2.556,rim:2.767,lip:1.481,base:.419,
       seat:[.654,1.854,-2.613],seats:2,ax:[-2.125,.932875,2.125],fold:.123}
};
function shellSkip(id,part){
 const e=part.m.elements,x=abs(e[12]),y=e[13],z=e[14],t=part.id;
 const w=hypot(e[0],e[1],e[2]),h=hypot(e[4],e[5],e[6]),d=hypot(e[8],e[9],e[10]);
  // Glass inserts in these lamp clusters replace the old flat amber caps.
  if(t===7&&z>2.871&&x>.83&&y>2.38&&h>.151&&(id===13||id===14))return true;
  if(t===7&&id===10&&z>3.04&&x>.91&&abs(y-1.125)<.04)return true;
  if(t===7&&z>2.94&&x>.91&&y>.785&&y<.961&&(id===8||id===13||id===14))return true;
 if(t===6){
    if(id===8||id===9)return true;
    if(id===10)return z<-.677;
    if(id===13||id===14)return z<-.951
 }
 if(id===8){
    if(x<.05&&d>7&&y<3.094)return true;
    if(x>1.217&&abs(abs(z)-2.28)<.661&&y<1.091&&t!==80)return true;
    if(z<-3.901&&t===5&&w>2.2)return true;
    if(x>1.17&&y>1.838&&y<2.395&&z< -3.75)return true;
    return false
 }
 if(id===9)return (w>1.249&&y>2.78&&z<-.569)||(z>1.76&&w>2.26&&y<1.78);
 if(id===10){
    if(z< -1.603&&w>2.32&&y>1.154)return true;
    if(x>1.12&&x<1.19&&y>1.81&&d>4.81)return true;
    if(x<.1&&d>5&&y<1.31)return true;
    if(x>1.17&&w>.23&&d>5.32)return true;
    return false
 }
 if(id===13){
    if(x<.023&&d>5.432&&y<1.01)return true;
    if(x<.1&&z<-1.15&&w>2.005&&(y>2.15||abs(y-1.142)<.021))return true;
    if(x>1.014&&y<.951&&y>.576&&abs(abs(z)-1.711)<.657)return true;
    return false
 }
 if(id===14){
    if(x<.1&&(d>6.53||z< -1.901&&d>2.349&&w>2.41))return true;
    if(x>1.23&&w<.137&&d>4.2&&abs(y-1.034)<.031)return true;
    if(x>1.249&&w<.2&&y>1.099&&y<1.185&&d>1.144)return true;
    if(y>1.521&&y<2.552&&x>1.137&&x<1.239&&z< -3.19)return true;
    return false
 }
 return false
}
function truckDeck(g,p,id,k,level){
 let {W,L,lip,base,rim,ax,tail}=k,close=!level;
 let {axle,r,tyre,track}=p;
 const interior=track*.5-tyre*.5-.094;
 const front=-L+(id===8?.017:id===13?.058:.047);
 let radi=r+(id===10?.083:.065);
 let all=new Set([front,front+.047,front+.097,front+.162,front+.289,front+.485,-.491,0,.449,tail-.247,tail-.088,tail]);
 let count=close?13:7;
 for(let z of ax){
   all.add(z-radi-.001);all.add(z+radi+.001);
   for(let i=0;i<=count;i++)all.add(z-radi*cos(i*PI/count))
 }
 if(id===13)all.add(-2.305);if(id===14)all.add(-.951);
 let coords=[...all].filter(z=>z>=front&&z<=tail).sort((a,b)=>a-b);
 let wAt=z=>{
   let a=clamp((z-front)/.299),b=clamp((tail-z)/.241);
   const width=id===13?mix(1.081,1.133,clamp((z+1.42)/.349)):id===14?1.252:id===10?1.239:W;
   return width-.178*(1-a)**2-.104*(1-b)**2
 };
 g.box(0,base+.216,(front+tail)*.5,interior*2,.355,tail-front-.081,carbon,matte);
 g.box(0,lip-.118,(front+tail)*.5,interior*2,.117,tail-front-.067,iron,matte);
 for(let s of both){
   let previous=null;
   for(let z of coords){
      let w=wAt(z),dz=min(...ax.map(o=>abs(o-z))),h=dz<=radi?r+sqrt(max(0,radi*radi-dz*dz)):base;
      let upper=id===13&&z<-2.229?lip-.099*clamp((-z-2.23)*1.72):lip;
      if(id===10)upper=z<-.943?mix(1.349,1.832,clamp((z-front)*1.276)):1.819;
      const x=s*w,inner=s*interior;
      const q=[
        [inner,h-.03,z],[s*(w-.043),h,z],[s*(w-.012),h+.067,z],[x,mix(h,upper,.748),z],
        [s*(w-.006),upper-.058,z],[s*(w-.042),upper-.017,z],[s*(w-.102),upper,z],
        [0,upper,z]
      ];
      if(previous){
         for(let j=0;j<7;j++){
            g.s=j<1?0:44+(j<3?1:j<5?2:3);
            g.q(previous[j],q[j],q[j+1],previous[j+1],j===0?black:j===1?carbon:id===10&&j===2?0x365740:body)
         }
      }else for(let j=1;j<7;j++)g.q(q[j],q[j+1],[0,q[j+1][1],z],[0,q[j][1],z],body);
      previous=q
   }
   g.s=0;
   for(let j=1;j<7;j++)g.q(previous[j],previous[j+1],[0,previous[j+1][1],tail],[0,previous[j][1],tail],body);
   for(let z0 of ax){
      const arc=[];
      for(let i=-1;i<=count+1;i++){
         const a=PI*clamp(i/count),z=z0-radi*cos(a),u=radi*sin(a),drop=i<0||i>count?r-base:0;
         const row=(dx,k)=>[s*(wAt(z)+dx),r+(radi+k)*sin(a)-drop,z0-(radi+k)*cos(a)];
         arc.push([row(-.044,-.006),row(.023,-.007),row(.049,.019),row(.053,.082),row(-.024,.113)])
      }
      for(let j=0;j<4;j++){
         g.s=57+j;
         g.strip(arc.map(row=>[row[j],row[j+1]]),j===2?id===8?0x1a4852:id===10?0x3b5943:iron:j===0?black:0x374453);
      }
      g.s=0;
      g.face(arc.map(q=>[s*interior,q[0][1],q[0][2]]),black,matte);
      if(close){
         g.rail(arc.map(q=>q[2]),.016,.014,0x8493a4,alloy);
         for(let t of both)g.box(s*(W+.017),r+.033,z0+t*(radi+.05),.051,.133,.056,silver,alloy)
      }
   }
   let left=ax[0]+radi+.147,right=ax[1]-radi-.147;
   if(id!==10&&right>left){
      const d=right-left;
      g.box(s*(W-.062),base+.059,(left+right)*.5,.167,.122,d,iron);
      if(close)for(let i=0;i<=d/.244;i++)g.box(s*(W+.025),base+.098,left+i*.244,.026,.019,.16,grey)
   }
 }
}
function serviceCab(g,v,p,id,k,level){
 const {W,X=0,front:z,end,camber,y,top,rim,fold:F,seat,seats}=k,close=!level;
 const bus=id===8,digger=id===9,relief=id===10,medic=id===13,pump=id===14;
 const lip=bus?0x19445a:relief?0x526b47:body;
 const shade=bus?0x5d708a:relief?0x36516b:0x3d556d;
 const trim=bus?0x13a98e:medic?0xf3f7eb:relief?0x75865e:body;
 const crown=bus?0xe5efe9:relief?0x52734f:body;
 const ledge=bus?2.589:top;
 let lo=bus?1.392:relief?1.749:y,hi=ledge;
 for(let s of both){
    const rows=[],n=close?10:5;
    for(let i=0;i<=n;i++){
       const a=i/n;
       const u=a>.8?(a-.8)*5:0;
       let inner=(W-F)*min(a/.818,1);
       let c=inner+F*sin(u*HPI);
       function curve(t){
          const f=relief?.119:medic?.052:digger?.009:.023;
          return [X+s*(c-t*f*a),mix(lo,hi,t),z+camber*t+a*a*.046+F*(1-cos(u*HPI))-.019*sin(PI*t)]
       }
       rows.push([curve(0),curve(.49),curve(1)])
    }
    v.s=34;v.strip(rows,shade,false,pane);v.s=0;
    const base=rows.map(v=>v[0]),topLine=rows.map(v=>v[2]);
    g.rail(base,.056,.041,carbon);
    g.rail(topLine,.062,.064,ink);
    g.link(base,base.map(q=>shift(q,0,-.134,.019)),lip);
    let post=rows[rows.length-1];
    g.rail(post,digger?.081:.094,relief?.128:.091,trim);
    const edge=s*(W-(medic?.051:bus?.028:.007))+X;
    const a=[X+s*W,lo,post[0][2]],b=[edge,hi,post[2][2]];
    const q=(x,y,z)=>[x,y,z];
    if(bus){
       const rear=3.894;
       let intervals=s===1?[[-2.776,-.228],[.992,3.885]]:[[-3.853,3.884]];
       for(let [u,x] of intervals){
          v.q([a[0],lo,u],[a[0],lo,x],[b[0],hi,x],[b[0],hi,u],shade,pane);
          g.pipe([edge,hi,u],[edge,hi,x],.087,.124,lip);
          g.pipe([a[0],lo,u],[a[0],lo,x],.112,.121,silver)
       }
       g.pipe([a[0],lo,rear],[b[0],hi,rear],.101,.113,crown);
       v.q([X,lo,rear],[a[0],lo,rear],[edge,hi,rear],[X,hi,rear],shade,pane);
    }else{
       const i=[a[0],lo,end],j=[edge,hi,end];
       v.q(a,i,j,b,shade,pane);
       g.q(a,i,upward(i,-.167),upward(a,-.167),trim);
       g.q(b,j,upward(j,.084),upward(b,.084),trim);
       g.pipe(i,j,.101,.095,lip);
       g.pipe(a,i,.052,.053,carbon);
       g.pipe(b,j,.065,.077,iron);
       if(!relief){
          v.q(i,[X,lo,end],[X,hi,end],j,shade,pane);
          g.pipe(i,[X,lo,end],.089,.061,lip)
       }
    }
    const path=topLine.map(q=>shift(q,0,.012,-.017));
    let topEdge=path.map(q=>shift(q,s*.027,.079,-.042));
    let upper=path.map((q,i)=>[q[0]+s*.017,rim-.041,q[2]+(medic?.184:.022)]);
    g.s=68;
    g.link(path,topEdge,lip);
    g.link(topEdge,upper,lip);
    g.s=0;
    g.link(topEdge.map(q=>shift(q,0,.012,.009)),topEdge.map(q=>shift(q,s*.017,.021,-.011)),silver);
    let roof=upper.map((q,i)=>shift(q,-s*.032,.041,.058));
    g.link(upper,roof,crown);
    g.face([...roof,[roof[roof.length-1][0],rim,end],[X,rim,end]],crown);
    let ze=end;
    let ru=upper[upper.length-1],a2=roof[roof.length-1];
    g.q(ru,[ru[0],ru[1],ze],[a2[0],a2[1],ze],a2,crown);
    g.q(ru,[ru[0],ru[1],ze],[edge,hi,ze],b,lip);
    g.q([a2[0],rim,ze],[X,rim,ze],[X,hi,ze],[edge,hi,ze],crown);
    if(close){
       if(!bus&&!relief){
          let mid=(a[2]+end)*.5;
          g.box(a[0]+s*.014,y-.097,mid,.039,.055,.213,silver,alloy);
          g.box(a[0]+s*.014,y-.147,mid,.047,.035,.163,iron)
       }
       let field=windscreens[id];
       if(s<0)field=windscreens[id]=[[],[],[]];
       for(let i=0;i<rows.length;i++)for(let j=0;j<3;j++){
          field[j][rows.length-1+s*i]=rows[i][j]
       }
    }
 }
 for(let i=0;i<seats;i++){
    const x=i===0?-seat[0]:seat[0],y=seat[1],z=seat[2];
    g.box(x,y-.202,z,.562,.111,.434,carbon);
    g.box(x,y+.066,z+.208,.543,.581,.167,0x2c4050,matte,0,.091);
    g.box(x,y+.338,z+.246,.341,.201,.178,0x324957);
    if(close){
       for(let s of both)g.box(x+s*.221,y+.063,z+.124,.047,.367,.046,0x6b8190);
       g.box(x,y-.371,z,.237,.264,.246,carbon)
    }
 }
 const zx=seat[2]-(relief?.183:.465);
 g.box(X,lo-.083,zx-.056,W*1.735,.218,.392,iron);
 if(bus||pump||medic||digger)g.box(X,k.lip+.011,(z+end)*.5,W*1.76,.035,(end-z)*.981,0x293444,matte);
 g.box(X,lo+.029,zx-.074,W*1.793,.054,.353,carbon);
 if(bus||pump)g.box(X,seat[1]-.227,z+.319,W*1.377,.252,.362,0x364554,matte,0,.123);
 g.box(-seat[0],lo+.066,zx,.429,.109,.181,ink);
 if(close)for(let i=-1;i<=1;i++)g.box(-seat[0]+i*.105,lo+.089,zx+.093,.077,.034,.011,i?refl:indic)
}
function serviceTrim(g,id,k,level){
 const close=!level;
 if(id===8){
    const rails=0xffb33a,velour=0x207978;
    g.box(0,1.603,.233,.587,.038,6.993,grey,matte);
    for(let s of both)g.box(s*.274,1.628,.233,.029,.013,6.98,rails);
    for(let z of [-3.351,.385]){
       g.box(1.209,.983,z,.078,1.124,1.109,0x173043,matte);
       g.box(1.224,1.462,z,.067,.213,1.104,ink,matte);
       for(let i=0;i<4;i++)g.box(1.252,.552+i*.159,z,.041,.069,1.117,0x435265)
    }
    g.box(0,2.642,.128,2.223,.099,7.714,0xf1f1d7,matte);
    for(let s of both){
       const x=s*1.245;
       g.box(s*.668,2.518,.306,.074,.055,6.978,rails);
       g.box(x,2.811,0,.049,.161,7.673,0x1e9f8b);
       g.box(x,2.876,0,.056,.029,7.655,0xe9ebd4);
       for(let i=0;i<7;i++){
          const z=-2.712+i*.939;
          if(s>0&&(i===3||i===4))continue;
          g.box(s*.821,1.624,z,.573,.087,.479,velour);
          g.box(s*.821,1.761,z+.229,.539,.479,.097,velour,matte,0,.085);
          g.box(s*.821,2.022,z+.256,.409,.092,.096,0x65bcb0);
          if(i%2===0&&close){
             g.box(s*.521,2.049,z-.338,.036,.975,.036,rails);
             g.box(s*.668,2.408,z,.042,.207,.031,grey);
             g.box(s*.668,2.319,z,.06,.056,.147,rails)
          }
       }
       g.box(s*1.192,3.011,.041,.106,.106,7.798,bright);
       g.box(s*1.383,2.075,-3.444,.132,.329,.031,mirror);
       g.box(s*1.386,1.938,-3.435,.125,.047,.022,indic);
       g.box(s*.948,.978,-4.109,.367,.041,.016,led);
       g.pipe([s*.945,1.127,-4.092],[s*1.11,1.041,-4.084],.024,.027,led);
       g.box(s*.951,.606,-4.071,.494,.043,.026,silver);
       g.box(s*1.083,1.283,4.069,.067,.414,.027,stop);
       g.box(s*1.028,.863,4.107,.147,.106,.032,indic);
       g.box(s*1.121,2.828,4.052,.139,.071,.072,indic);
       g.box(s*1.028,.749,4.113,.132,.066,.021,rLamp);
       if(close){
          for(let j=-3;j<=3;j++)g.box(s*1.229, .569,j*.447,.045,.017,.399,grey);
          g.box(s*.711,2.557,.431,.047,.033,5.917,0xf5dea9,refl);
          g.box(s*.611,2.251,3.934,.181,.146,.04,0x44606a);
          for(let j=0;j<5;j++)g.box(s*.861,.936+.046*j,4.006,.203,.021,.029,grey)
       }
    }
    g.box(0,2.765,3.978,2.241,.416,.099,0x20444b);
    g.box(0,1.285,-4.014,2.225,.137,.113,0x1c4e55);
    g.box(0,1.153,-4.021,2.311,.104,.111,0xd7ebdd);
    g.box(0,.515,-4.002,2.272,.169,.131,0xe5f1e2);
    g.box(0,.519,-4.079,1.237,.058,.037,carbon);
    g.box(0,.521,4.014,2.337,.141,.176,0x226576);
    g.box(0,2.127,3.921,2.116,.042,.021,stop);
    if(close){g.box(0,.69,4.117,.459,.131,.009,0x1d6391);districtTag(g,id,.69,4.127)}
    g.box(0,2.963,-4.016,2.176,.036,.051,0x9ebeb9);
    for(let j=0;j<4;j++)g.box(0,.765+.071*j,-4.01,1.083,.034,.054,j%2?0x3a6c77:0x27605a);
 }
 if(id===13||id===14){
    const a=id===13,flare=a?0xff742e:0xffca42;
    const z=a?-2.951:-3.579;
    for(let s of both){
      const x=s*(a?1.277:1.41);
      g.box(x,a?1.666:1.98,a?-1.803:-2.636,.124,.257,.033,mirror);
      g.box(x,a?1.522:1.809,a?-1.811:-2.651,.128,.051,.026,indic);
      const tail=a?3.006:3.612,x0=(a?.991:1.026)*s;
      g.box(x0,a?.895:.917,tail,a?.136:.179,a?.101:.084,.024,indic);
      g.box(x0,a?.797:.835,tail,a?.13:.175,.061,.021,rLamp);
      if(!a)g.box(s*1.004,1.164,z,.238,.034,.029,led);
      if(a){
        g.box(s*.883,1.022,-2.923,.292,.059,.041,led,0,-s*.145);
        g.box(s*1.141,1.062,.007,.051,.033,3.91,bright);
        g.box(s*1.159,2.479,.873,.047,.046,3.671,0x198b91);
        g.box(s*.893,1.291,-2.17,.103,.083,.154,grey);
        g.box(s*.999,.877,-2.787,.069,.238,.098,flare);
        g.box(s*1.11,.969,2.513,.051,.164,.167,indic);
        g.box(s*1.087,1.794,2.806,.094,.966,.068,0xd0dcd4);
        if(close)for(let i=0;i<4;i++)g.box(s*1.15,.718,-.646+i*.33,.041,.049,.242,0xf1f2eb)
      }else{
        g.rail([[s*.729,1.326,-3.552],[s*1.174,1.291,-3.536],[s*1.247,1.227,-3.422],[s*1.288,1.227,-3.127]],.036,.055,flare);
        for(let i=0;i<6;i++)g.box(s*1.342,1.502+i*.134,1.282,.017,.024,3.591,0xdae3e5);
        for(let j=0;j<3;j++){
           const r=.014+j*1.262;
           g.box(s*1.351,1.852,r,.021,.909,.017,0x738998);
           g.box(s*1.36,1.431,r,.051,.071,.323,0x566778)
        }
        if(close){
           for(let i=0;i<7;i++){
              g.box(s*.714,.475+i*.021,-3.587,.289,.012,.061,grey);
              g.box(s*1.358,1.131,-.711+i*.57,.031,.031,.39,flare)
           }
           for(let i=0;i<3&&s<0;i++){
             const a=.196+i*.038;
             g.disc(.532,3.018,.246,a,.033,0xd9662a,1,0,24,a-.019);
             g.disc(.532,3.018,2.103,a,.033,0xd9662a,1,0,24,a-.019)
           }
        }
      }
      if(close){
         const width=a?1.153:1.299;
         g.box(s*width,a?.483:.519,a?-.888:-1.221,.174,.109,.55,grey);
         for(let j=0;j<4;j++)g.box(s*(width+.043),a?.547:.583,(a?-1.069:-1.401)+j*.118,.139,.016,.046,silver)
      }
    }
    if(a){
      g.box(0,1.173,-2.533,1.976,.106,.453,0xeff5ea,0,0,-.129);
      g.box(0,1.233,-2.556,1.875,.057,.214,flare,0,0,-.13);
      g.box(0,1.241,-2.291,1.873,.076,.122,body);
      g.box(0,2.511,-1.92,1.924,.145,.164,0xe1e8e3,0,0,.224);
      g.box(0,2.503,-2.007,1.425,.046,.021,0x16898d);
    }else{
      for(let s of both)g.box(s*1.321,1.182,1.248,.033,.064,4.234,0xffcf47);
      g.box(0,1.211,-3.556,1.352,.036,.039,silver);
      g.box(0,2.511,-3.401,1.7,.049,.091,iron);
      for(let i=-2;i<=2;i++)g.box(i*.228,2.541,-3.445,.132,.039,.031,led)
    }
 }
}

function plant(g,id,k,p,level){
 if(id!==9&&id!==10&&id!==11)return;
 const close=!level;
 if(id===10){
   for(let s of both){
      g.box(s*1.161,1.877,1.097,.182,.812,3.548,body,0,0,0,s*.266);
      g.pipe([s*1.192,1.701,-2.031],[s*1.184,1.702,-.649],.147,.139,0x4d6848);
      g.pipe([s*1.227,1.703,-1.171],[s*1.128,2.174,-1.171],.079,.086,iron);
      g.box(s*1.256,1.448,-1.192,.074,.056,.314,silver);
      g.box(s*1.281,1.082,.034,.192,.141,5.461,0x384e34);
      g.box(s*1.298,1.167,.067,.177,.056,5.264,0x85936e);
      g.pipe([s*1.064,2.187,-1.928],[s*1.014,2.234,-.173],.047,.064,silver);
      g.box(s*.894,1.414,-3.079,.364,.029,.027,led);
      g.box(s*.905,1.129,-3.061,.417,.046,.041,0x94a767);
      g.box(s*1.171,1.833,1.362,.072,.116,2.647,0x203835);
      g.box(s*1.186,2.097,1.314,.087,.059,2.94,0x8e9d72);
      g.box(s*1.081,2.257,1.012,.061,.085,3.647,0x546552);
      g.box(s*.826,2.591,1.762,.077,.059,.833,0x465842);
      g.box(s*.716,2.452,1.753,.527,.063,.897,0x3c5346);
      g.box(s*1.303,1.62,2.159,.101,.044,.781,0x495548);
      if(close){
         for(let j=0;j<5;j++){
            let y=1.024+j*.183;
            g.box(s*.711,y,3.072,.068,.082,.074,0x808d69);
            g.box(s*.728,y,3.121,.039,.041,.048,silver)
         }
         for(let j=0;j<6;j++){
            let z=1.44+.133*j;
            g.box(s*.743,2.641,z,.468,.027,.036,0x687865)
         }
         for(let j=0;j<6;j++){
            g.box(s*1.271,1.91,.122+j*.357,.106,.044,.19,0x90a780);
            g.box(s*.714,1.496,-2.649+j*.066,.337,.023,.041,0x314737,0,0,-.199)
         }
      }
   }
   for(let j=0;j<4;j++)g.box(0,1.359+.058*j,-3.014+j*.018,1.147,.021,.031,0x4a5e56);
   return
 }
 const dig=id===9,tread=p.tyre,r=p.r,ax=p.axle,x0=p.track*.5;
 for(let s of both){
    let X=s*(x0+tread*.5+.117),w=dig?.181:.162;
    if(close)for(let i=0;i<(dig?5:6);i++){
       const z=ax*(i/(dig?4:5)-.5),e=i===0||i===(dig?4:5);
       const rad=r*(e?.588:.452);
       g.disc(X,r,z,rad,.035,dig?0x504737:0x41556c,0,alloy,16,rad-.031);
       g.disc(X,r,z,w*.584,.041,dig?0xf7ab22:0x96a8c5,0,alloy,12);
       for(let j=0;j<6;j++){
          const a=j*TAU/6;
          g.disc(X+s*.017,r+.158*cos(a),z+.158*sin(a),.019,.022,dig?silver:0x809cae,0,alloy,5)
       }
    }
    if(dig){
       let arc=[];
       for(let i=0;i<=10;i++){
          const theta=i/10*HPI;
          let x=s*(.736+.49*cos(theta)),z=1.539+.447*sin(theta);
          arc.push([[x*.965,1.24,z-.041],[x,1.336,z],[x,1.847,z],[x*.983,1.932,z-.029]])
       }
       for(let i=1;i<arc.length;i++){
          g.s=47;
          g.link(arc[i-1],arc[i],body);g.s=0
       }
       g.link(arc.map(v=>v[3]),arc.map(v=>[0,1.94,v[3][2]]),body);
       g.box(s*1.244,1.315,.786,.043,.069,1.648,iron);
       g.box(s*.807,1.984,1.671,.049,.243,.056,grey);
       if(close){
          g.box(s*.793,1.828,2.001,.125,.051,.037,indic);
          g.box(s*1.256,1.877,.781,.067,.047,1.437,silver);
          for(let i=0;i<4;i++)g.box(s*1.182,1.926,.406+i*.253,.049,.064,.058,grey)
       }
    }else{
       const ledBlue=0x36ddff;
       let rail=[[-2.163,1.252],[-1.941,1.353],[-.761,1.38],[-.494,1.407],[.453,1.407],[.804,1.369],[2.052,1.343],[2.293,1.253]];
       const path=rail.map(([z,y])=>[s*1.221,y,z]);
       g.rail(path,.111,.109,0x284864);
       g.rail(path.map(v=>shift(v,.052*s,.031)),.027,.057,ledBlue,refl);
       g.pipe([s*1.262,1.202,-2.407],[s*1.068,1.417,-1.984],.214,.116,0x405775);
       const q=[[s*.833,1.426,-2.011],[s*.931,1.559,-1.343],[s*.731,1.569,-.814],[s*.558,1.531,-1.004],[s*.533,1.462,-1.81]];
       g.face(q,0x20384e);
       g.rail(q,.046,.043,0x658399);
       g.pipe(q[1],q[2],.049,.046,amber,refl);
       if(close){
         for(let i=0;i<5;i++){
           g.box(s*1.549,1.172,-1.862+i*.892,.072,.053,.321,0x8da6b4);
           g.box(s*.814,1.419,1.442+i*.163,.363,.034,.079,0x627c92);
           g.box(s*.845,1.549,-1.334+.065*i,.137,.024,.024,ledBlue,refl)
         }
       }
    }
 }
 if(dig){
    g.rail([[-1.177,1.34,-1.489],[-1.176,1.881,-1.503],[-1.179,2.464,-1.369],[-1.18,2.619,-1.281],[-1.181,2.623,-.959]],.049,.048,silver,alloy);
    g.box(-1.141,2.243,-.896,.059,1.236,.059,iron);
    g.box(-1.148,2.223,-.187,.039,.307,.041,ink);
    g.box(-1.182,2.208,-.182,.041,.164,.04,silver);
    g.box(-1.215,1.141,-1.002,.28,.047,1.118,0x647486);
    g.box(0,1.555,1.959,1.617,.229,.069,body);
    g.box(0,1.452,1.996,.983,.068,.044,0xfbb539);
    if(close){
       for(let j=0;j<7;j++)g.box(-1.256,1.233,-1.393+j*.145,.216,.024,.044,ink);
       g.box(.919,2.411,1.242,.211,.033,.213,ink);
       g.box(.919,2.257,1.242,.187,.098,.187,grey)
    }
 }else{
    g.box(0,1.107,-2.662,1.12,.049,.063,0x3f7fa9);
    for(let s of both)g.box(.783*s,1.311,2.668,.405,.066,.051,stop)
 }
}
function skin(id,level,parts){
 if(!trucks[id]||level===2)return null;
 let ix=id*2+level;
 if(industrial[ix])return industrial[ix];
 const p=Motor.spec[id],k=trucks[id],g=new MeshKit(k.L),v=new MeshKit(k.L);
  if(id>=9&&id<=11){
     const p=markers[id];
     for(let s of both){
        g.box(s*p[0],p[1],p[2]-.026,.232,.089,.041,indic);
        g.box(s*p[3],p[4],p[5]-.037,.128,.076,.041,rLamp)
     }
  }
  if(!level&&(id===10||id===13||id===14)){
     const y=id===10?.922:id===13?.453:.526,z=id===10?3.146:id===13?2.972:3.674;
     g.box(0,y,z-.051,.457,.151,.106,carbon);
     g.box(0,y,z+.007,.427,.136,.016,0x1b5592);
     districtTag(g,id,y,z+.021)
  }
 if(k.ax.length)truckDeck(g,p,id,k,level);
 if(k.seats)serviceCab(g,v,p,id,k,level);
 serviceTrim(g,id,k,level);plant(g,id,k,p,level);
 let movingGlass=null;
 if(id===8){
    const door=new MeshKit();
    door.q([0,-.84,-.242],[0,-.84,.242],[0,.84,.242],[0,.84,-.242],0x637399,pane);
    movingGlass=door.batch(192,true)
 }
 const remove=parts.map(p=>shellSkip(id,p));
 return industrial[ix]={remove,g:g.batch(64),v:v.batch(64,true),movingGlass}
}
function heavyMotion(c,h,level,hp){
 const id=c.style,k=trucks[id],p=Motor.spec[id];
 const color=c.color??p.color,x0=k.X||0;
 trs(O,c.x,c.y,c.z,1,1,1,-(c.a||0),c.pitch||0,c.roll||0);
  const condition=StreetDamage.pack(c,hp);
 const roof=roofPack(c,0);
 put(h.g,O,color,condition,brakeMode(c),lightPack(c),roof||sim);
 serviceBar(c,O,hp,level);
 if(!level)stamps(c,(camera.position.x-c.x)**2+(camera.position.y-c.y)**2+(camera.position.z-c.z)**2,hp);
 const path=!level&&k.seats?wipeGlass(c,O,hp):0;
 put(h.v,O,color,condition,path,path>0?glassSill(id):0,roof||sim);
 if(k.ax.length){
    const b=discKit(id===10?6:4,level),v=clamp(abs(c.sp||0)/9),Dmg=clamp((.791-hp)*1.346);
    const spin=c.tyrePhase??-(c.trip||0)/p.r;
    for(let s of both)for(let z of k.ax){
       const frac=.5+z/p.axle,j=s<0?0:1;
       const offset=mix(c.susp?.[j]||0,c.susp?.[j+2]||0,frac);
       let lean=s>0?Dmg*Dmg*(1-.297*frac):0;
       const steer=z<0?(c.turn||0)*(frac>.26?.53:1):0;
       fit(O,C,s*p.track*.5+lean*.067,p.r,z,1,1,1,steer+lean*(.078+.098*sin(spin)*v),0,-lean*(.127+.085*cos(spin)*v));
       C.elements[13]+=offset;
       fit(C,D,0,0,0,p.tyre,p.r,p.r,s<0?PI:0,s*spin);
       put(b,D,0xffffff,hp)
    }
 }
 for(let i=0;i<k.seats;i++){
    const person=i===0?(c===vehicle?player:c.driver):c.passenger;
    const [x,y,z]=k.seat,s=i===0?-1:1;
    sit(c,O,person,s,s*x,y,z,level,true)
 }
 if(id===8){
    const f=clamp((c.door||0)/1.42);
    for(let z of [-3.351,.385]){
       for(let s of both){
          const u=z+s*(.303+.495*f),x=1.268+.031*f;
          fit(O,C,x,1.523,u);
          put(h.movingGlass,C,color,hp);
          for(let t of both){
             cubeAt(C,0,0,t*.271,.077,1.948,.055,ink);
             cubeAt(C,0,t*.917,0,.086,.182,.592,ink)
          }
          cubeAt(C,.03,.018,0,.074,.077,.541,grey);
          cubeAt(C,.049,-.358,.125*s,.061,.49,.034,amber)
       }
       if(f>.115)cubeAt(O,1.221,.405,z,.184,.131,1.145,amber)
    }
    if(!level)for(let j=0;j<3;j++)cubeAt(O,1.263,2.652,.334+j*.137,.068,.108,.102,j===0&&f>.11?amber:0x78f2ab,7)
 }
}
// Watercraft and airborne vehicles. The original trim, controls, wash, wake,
// navigation lights and breakaway pieces are still driven by AeroBay.
const navy=0x153453,foam=0xecf8f8,orange=0xfc6e27,teal=0x13c4c6,jetBlue=0x195186,leather=0x364a5a;
function hullLoft(g,rows,skin,deck,belly,n=4){
 // z, beam at rail, beam at chine, beam at heel, crown, chine, heel.
 for(let side of both){
    let last;
    for(let i=0;i<rows.length;i++){
       const [z,a,b,c,h,k,l]=rows[i],at=(x,y)=>[x*side,y,z];
       let ring=[at(0,h+.014),at(a*.639,h+.009),at(a,h),at(mix(a,b,.618),mix(h,k,.308)),at(b,k),
          at(b*.947,mix(k,l,.351)),at(mix(b,c,.692),mix(k,l,.786)),at(c,l+.022),at(0,l)];
       if(i>0){
         for(let j=0;j<ring.length-1;j++){
            g.s=134+(j<2?1:j<4?2:j<7?3:4);
            const shade=j<2?(deck[i-1]||deck[0]):j<4?(skin[i-1]||skin[0]):belly;
            if(j===5&&n<3)continue;
            const t=n<3&&j===4?6:j+1;
            g.q(last[j],last[t],ring[t],ring[j],shade)
         }
       }
       g.s=0;if(!i||i===rows.length-1)g.face(ring,belly);last=ring
    }
 }
}
function spindle(g,rows,colors,n=14,bevel=1){
 const ring=([z,x,y,w,h])=>Array.from({length:n},(_,i)=>{
    const u=i*TAU/n,s=sin(u),c=cos(u);
    return [x+Math.sign(s)*pow(abs(s),bevel)*w,y+Math.sign(c)*pow(abs(c),bevel)*h,z]
 });
 let path=rows.map(ring);
 for(let i=1;i<path.length;i++){
    g.s=149;g.link(path[i-1],path[i],colors[min(colors.length-1,i-1)],true);g.s=0
 }
 g.face(path[0],colors[0]);g.face(path[path.length-1],colors[colors.length-1])
}
function archCanopy(g,v,rows,n,framed,closed=true){
 // The side panes join at a continuous airfoil crown.
 const rings=rows.map(([z,w,base,tall,shape=.73])=>Array.from({length:n+1},(_,i)=>{
   let a=PI*(i/n-.5),x=Math.sign(sin(a))*pow(abs(sin(a)),shape),y=pow(max(0,cos(a)),shape);
   return [w*x,mix(base,tall,y),z]
 }));
 v.s=153;v.strip(rings,0x366189,false,pane);v.s=0;
 if(closed){
    v.face(rings[0],0x366189,pane);
    v.face(rings[rings.length-1],0x366189,pane)
 }
 for(let j of framed){
   let rib=rings[j];
   g.rail(rib,.033,.046,j===0||j===rows.length-1?navy:0x7390a1,alloy)
 }
 for(let j of [0,n]){
    const rail=rings.map(row=>row[j]);
    g.rail(rail,.049,.056,ink);g.rail(rail.map(q=>upward(q,-.021)),.063,.034,silver,alloy)
 }
 return rings
}
function skiffCab(g,v,level){
 const close=!level;
 let rows=[[-3.012,.087,.124,.056,.812,.451,.245],[-2.819,.286,.307,.137,.79,.423,.187],
   [-2.517,.528,.591,.286,.761,.391,.132],[-2.248,.771,.854,.406,.734,.353,.041],
   [-1.698,1.022,1.113,.647,.679,.284,-.102],[-1.166,1.191,1.263,.772,.627,.217,-.182],
   [.538,1.209,1.281,.856,.604,.174,-.271],[1.252,1.151,1.234,.847,.568,.148,-.263],
   [2.181,1.079,1.121,.816,.547,.141,-.248]];
 hullLoft(g,rows,[orange,orange,orange,orange,0xf66527,0xe84529,0xd94227,0xc94029],[foam,foam,foam,foam,foam,carbon,navy,navy],navy,close?4:2);
 const n=close?10:6;
 let glass=[];
 for(let i=0;i<=n;i++){
   const u=i*2/n-1,q=u*u;
   glass.push([[u*.948,.882,-1.117+q*.047],[u*.918,1.134,-.997+q*.057],[u*.896,1.426,-.867+q*.056]])
 }
 v.s=160;v.strip(glass,0x365272,false,pane);v.s=0;
 g.rail(glass.map(row=>row[0]),.039,.047,ink);
 g.rail(glass.map(row=>row[2]),.041,.029,silver,alloy);
 for(let s of both){
    const a=glass[s===1?n:0],b=[1.125*s,.905,-.039];
    v.face([a[0],a[1],a[2],b],0x336075,pane);
    g.pipe(a[0],b,.059,.048,navy);
    const rail=rows.map(([z,x,w,u,y])=>[s*x,y+.081,z]);
    const stripe=rows.map(([z,x,w,u,y,t])=>[s*(w+.009),t+.009,z]);
    g.rail(rail,.052,.061,silver,alloy);g.rail(stripe,.052,.117,0x142536);
    g.rail(stripe.map(q=>shift(q,s*.021,.048)),.036,.036,0x7fe6e1,refl);
    g.rail(stripe.map(q=>shift(q,s*.017,.099)),.038,.029,amber);
    const lift=rail.slice(1,6).map(v=>upward(v,.133));
    for(let j=0;j<lift.length;j+=2)g.pipe(rail[j+1],lift[j],.024,.031,grey,alloy);
    g.rail(lift,.031,.032,silver,alloy);
    let side=[
       [s*1.181,.624,-1.032],[s*1.208,.873,-.743],[s*1.219,.988,-.434],
       [s*1.214,.963,1.314],[s*1.13,.798,1.769],[s*1.084,.604,2.136]
    ];
    g.link(side,side.map(q=>shift(q,-s*.118,.011)),foam);
    g.link(side,side.map(([x,y,z])=>[x,.589,z]),foam);
    g.rail(side.map(q=>shift(q,s*.012,.019)),.048,.061,orange);
    g.rail(side.slice(1,5).map(q=>shift(q,s*.017,-.117)),.035,.043,navy);
    const seat=s*.451;
    g.box(seat,1.071,.431,.576,.388,.109,leather,matte,0,-.132);
    g.box(seat,1.218,.459,.473,.052,.082,silver,alloy,0,-.134);
    g.box(seat,1.096,1.615,.687,.106,.244,0xd87a46,matte,0,-.131);
    g.box(seat,.879,1.266,.687,.126,.377,0xefdfc1,matte);
    for(let r of both){
       g.box(seat+.236*r,1.079,.233,.056,.366,.114,0x526c82,matte,0,-.092);
       g.box(seat+.211*r,1.081,.165,.028,.332,.019,teal);
       g.box(seat+.189*r,.902,.062,.032,.081,.529,0x728697)
    }
    if(close){
       for(let j=0;j<6;j++){
         g.box(seat,1.046+j*.033,.495,.383,.013,.021,0x29405a,matte,0,-.122);
         g.box(seat,.949,1.117+j*.059,.568,.021,.027,0xf6edda)
       }
       for(let j=0;j<5;j++){
         g.box(seat,.712,1.814+j*.069,.755,.014,.018,0x8d5a3f);
         g.box(s*1.224,.715,.453+j*.097,.021,.094,.034,0x304658,0,0,.319)
       }
       g.pipe([s*.401,.724,-1.709],[s*.378,.761,-2.151],.048,.044,grey,alloy);
       g.disc(.627*s,1.056,-.744,.088,.029,silver,2,alloy,14);
       g.disc(.627*s,1.056,-.727,.067,.017,carbon,2,matte,14);
       g.pipe([s*.627,1.056,-.715],[s*.596,1.094,-.714],.014,.014,orange);
       for(let j=0;j<4;j++)g.box(.323*s+.055*s*j,1.002,-.721,.037,.018,.027,j===1?orange:teal,refl)
    }
 }
 g.box(0,.737,-1.573,.673,.062,.483,foam,0,0,.059);
 g.box(0,.761,-1.598,.516,.046,.329,navy,0,0,.068);
 g.box(0,.787,-1.58,.471,.023,.291,0x567389,alloy,0,.064);
 g.box(0,1.079,-.778,1.627,.047,.169,navy);
 g.box(0,.94,1.531,1.641,.187,.171,0xdecfae);
 if(close)for(let i=0;i<9;i++)g.box(-.621+i*.15,.871,.876,.012,.011,.601,0x728694)
}
function rotorCab(g,v,level){
 const close=!level;
 const shell=[[-2.974,.251,.308,.217,.618,.463,.305],[-2.781,.517,.637,.413,.758,.463,.167],
   [-2.318,.98,1.06,.686,.767,.366,.004],[-1.34,1.112,1.192,.854,.722,.243,-.193],
   [.293,1.132,1.217,.898,.727,.168,-.226],[1.122,1.038,1.101,.818,.758,.216,-.112],
   [1.781,.663,.719,.454,.789,.353,.098]];
 hullLoft(g,shell,[orange,orange,orange,0xe75427,orange,orange],[amber,orange,carbon,carbon,orange,navy],navy);
 spindle(g,[[1.258,0,.948,.504,.437],[1.782,0,.989,.492,.382],[2.187,0,1.015,.407,.293],[4.427,0,1.152,.214,.172]],
    [teal,foam,navy],close?18:10,.82);
 const front=[[-2.884,.408,.716,.837],[-2.768,.589,.744,1.063],[-2.49,.881,.749,1.314],
   [-2.187,.983,.746,1.471],[-1.759,1.037,.742,1.553],[-1.251,1.059,.742,1.569],
   [-.439,1.074,.739,1.528]];
 let rings=archCanopy(g,v,front,close?16:8,[0,3,6],false);
 g.rail(rings.map(r=>r[(r.length-1)/2]),.062,.066,navy);
 spindle(g,[[-1.891,0,1.501,.736,.083],[-1.677,0,1.561,1.046,.127],[-.491,0,1.64,1.064,.169],
   [.629,0,1.682,.958,.19],[.947,0,1.57,.873,.119]],[foam,orange,orange,navy],close?18:10,.613);
 spindle(g,[[-2.484,0,.737,.432,.09],[-2.213,0,.794,.684,.121],[-1.997,0,.802,.665,.095]],[navy,iron],12,.724);
 g.disc(0,2.054,-.034,.201,.144,grey,1,alloy,18);
 g.disc(0,2.219,-.035,.24,.071,ink,1,alloy,18);
 for(let s of both){
   const x=s*1.107;
   g.box(x,1.098,.375,.047,.652,1.123,0x183650);
   g.box(x+s*.028,1.082,.384,.027,.555,1.038,0x377087,pane);
   g.pipe([s*1.098,.713,-.318],[s*1.093,1.421,-.318],.113,.089,amber);
   g.box(x+s*.063,.781,.359,.076,.028,1.125,0x36efea,refl);
   g.box(s*1.031,1.446,.212,.123,.111,1.971,0xffb23d);
   let rail=shell.map(([z,u,w,b,h,k])=>[s*(w+.011),k+.038,z]);
   g.rail(rail,.043,.047,orange);
   g.rail(rail.map(q=>upward(q,.043)),.033,.042,foam);
   g.box(s*.433,1.104,-.481,.467,.303,.096,leather);
   g.box(s*.433,1.262,-.449,.319,.103,.122,0x617380);
   g.box(s*.437,.866,-1.986,.319,.091,.142,ink,0,0,-.14);
   g.box(s*.437,.882,-1.909,.264,.037,.028,teal,refl);
   g.pipe([s*.336,.751,-1.457],[s*.356,.891,-1.473],.029,.031,grey);
   g.box(s*.334,.913,-1.468,.166,.051,.061,ink);
   g.rail([[s*.909,-.557,1.761],[s*.933,-.534,1.943],[s*.949,-.455,2.122]],.104,.116,orange);
   g.pipe([s*.948,-.486,-1.854],[s*.938,-.321,-2.14],.093,.091,orange);
   if(close){
     for(let q of both){
        g.box(s*.927,-.568,.844*q,.211,.119,.239,grey);
        g.box(s*.926,-.493,.851*q,.206,.031,.196,silver);
        g.box(s*.457+.181*q,1.313,-.489,.041,.182,.101,grey)
     }
     for(let i=0;i<6;i++){
        const z=.046+i*.167;
        g.box(s*.939,1.704,z,.129,.106,.058,0x314254,matte,0,-.233)
     }
     g.disc(s*.177,1.205,5.011,.808,.046,navy,0,alloy,28,.756);
     g.disc(s*.179,1.205,5.011,.705,.022,amber,0,alloy,28,.678);
     g.disc(s*.193,1.205,5.011,.145,.111,alloy,0,0,18);
     g.disc(s*.252,1.205,5.011,.081,.036,ink,0,alloy,12);
     for(let j=0;j<12;j++){
        const a=TAU*j/12;
        g.disc(s*.197,1.205+.781*cos(a),5.011+.781*sin(a),.019,.021,silver,0,alloy,5)
     }
     g.pipe([s*.762,.608,-2.493],[s*.891,.598,-2.38],.074,.059,led)
   }
 }
}
function jetCab(g,v,level){
 // Faceted silver body and champagne glass. Coordinates stay in the game model's frame.
 const close=!level,pearl=0xcdd6de,ash=0xa3b1bd,slate=0x677888,dark=0x394959;
 const sections=[[-4.434,.038,.068,.033,.556,.506,.457],[-4.052,.18,.242,.116,.627,.498,.344],
   [-3.411,.386,.529,.269,.733,.487,.223],[-2.662,.493,.656,.316,.772,.452,.129],
   [-1.876,.57,.81,.462,.807,.418,.019],[-.535,.732,1.039,.631,.936,.418,-.079],
   [.811,.719,1.09,.622,.976,.44,-.117],[1.874,.68,.868,.518,.948,.47,-.126],
   [2.627,.466,.56,.39,.85,.461,.067],[3.142,.334,.396,.273,.729,.435,.133]];
 hullLoft(g,sections,[dark,slate,ash,ash,slate,ash,ash,slate,dark],
   [slate,slate,pearl,pearl,slate,pearl,ash,ash,slate],0x667784);
 const hood=[[-2.786,.185,.746,.792],[-2.383,.353,.769,1.022],[-1.693,.474,.79,1.398],
   [-1.154,.498,.824,1.487],[-.712,.465,.889,1.419],[-.288,.371,.94,1.197],[.088,.236,.974,1.01]];
 const arcs=hood.map(([z,w,base,tall])=>Array.from({length:9},(_,i)=>{
   const a=PI*(i/8-.5);
   return [w*sin(a),mix(base,tall,cos(a)),z]
 }));
 // A warm inner surface keeps the canopy readable in both sunlight and shade.
 for(let i=1;i<arcs.length;i++)for(let j=0;j<8;j++){
   const u=arcs[i-1],w=arcs[i],shade=[0x735139,0xb98045,0xefbd67,0xffe1a0,0xffeabe,0xe1ae63,0xa36c3b,0x624c43][j];
   g.q(u[j],u[j+1],w[j+1],w[j],i===6?slate:shade,alloy)
 }
 for(const i of [0,4,6])g.rail(arcs[i],.036,.038,dark,alloy);
 for(const i of [0,8])g.rail(arcs.map(r=>r[i]),.079,.063,dark);
 spindle(g,[[-.422,0,1.03,.291,.151],[.21,0,1.032,.394,.097],[1.621,0,.977,.318,.076],
   [2.463,0,.863,.182,.077]],[ash,pearl,ash],8,.75);
 for(const s of both){
   const x=s*.941;
   spindle(g,[[-1.419,x,.46,.203,.2],[-1.142,x,.474,.386,.322],
      [-.678,x,.517,.431,.404],[.752,x,.55,.531,.459],[1.871,x,.524,.501,.486],
      [2.469,x,.482,.486,.444],[2.924,x,.451,.453,.411]],
      [dark,slate,ash,ash,slate,dark],close?10:8,.626);
   g.disc(x,.447,2.991,.448,.267,dark,2,alloy,12);
   g.disc(x,.447,3.127,.429,.086,ash,2,alloy,12,.377);
   g.disc(x,.447,3.158,.387,.076,0x273542,2,alloy,12,.342);
   if(!close)continue;
   g.rail(sections.slice(0,5).map(([z,u,w,a,h,j])=>[s*(w+.012),j+.027,z]),.032,.028,0x445669);
   g.rail([[s*.662,.894,-.384],[s*.747,1.005,.684],[s*.775,.966,1.388]],.043,.029,slate);
   for(let j=0;j<3;j++)g.pipe([s*.379,1.005,.347+j*.118],[s*.641,1.016,.392+j*.118],.038,.029,dark);
   for(let j=0;j<10;j++){
      const a=TAU*j/10;
      g.pipe([x+.45*sin(a),.447+.433*cos(a),2.728],[x+.437*sin(a),.447+.439*cos(a),3.109],.024,.029,slate,alloy)
   }
 }
}
function aeroPlan(k,level,parts){
 if(level>1)return null;
 const i=k*2+level;
 if(extras[i])return extras[i];
 const g=new MeshKit(),v=new MeshKit();
 if(k===1)skiffCab(g,v,level);else if(k===2)rotorCab(g,v,level);else jetCab(g,v,level);
 if(typeof AeroBay!=='undefined')AeroBay.finish?.(k,level,g,v);
 const remove=parts.map(p=>{
   if(p.shell||p.t===6)return true;
   const e=p.m.elements,x=abs(e[12]),y=e[13],z=e[14];
   if(k===1&&y<.572&&hypot(e[8],e[9],e[10])>.625&&z<2.135&&x>.33)return true;
   if(k===2&&x<.027&&y>1.221&&z<-.405&&hypot(e[0],e[1],e[2])>1.998)return true;
   if(k===2&&z< -1.754&&y>.996&&y<1.562&&x<1.119)return true;
   if(k===2&&z<-.314&&y>1.399&&y<1.689&&x<.991)return true;
   if(k===3&&y>1.019&&z<-.47&&x<.59&&z> -2.364)return true;
   if(k===3&&x>.814&&y>.346&&y<.724&&z>.721&&z<1.087&&hypot(e[8],e[9],e[10])>3.24)return true;
   return false
 });
 let attach,veil;
 if(k===2&&!level){
    let rotor=new MeshKit(),trails=new MeshKit();
    const blade=[[.277,.112,.055,0],[.571,.174,.057,0],[1.466,.17,.052,0],[2.723,.153,.039,.027],
      [3.524,.141,.033,.032],[3.941,.146,.028,.055],[4.218,.127,.027,.078],[4.645,.124,.026,.149],[4.816,.098,.021,.206]];
    const rows=blade.map(([z,w,h,x])=>[[x-w,h*.58,z],[x-w*.526,h,z],[x+w*.921,h*.19,z],[x+w,-h*.294,z],[x-w*.815,-h,z]]);
    for(let i=1;i<rows.length;i++){
       let col=i===1?silver:i===5?grey:i===7?foam:i===8?orange:carbon;
       rotor.link(rows[i-1],rows[i],col,true)
    }
    rotor.face(rows[rows.length-1],indic);
    rotor.box(0,.031,.749,.123,.081,.794,grey,alloy);
    rotor.box(0,.018,.364,.174,.094,.139,silver,alloy);
    rotor.box(-.112,.038,1.333,.031,.037,1.069,0xa1b9bd);
    for(let j=0;j<12;j++){
       const theta=-j*.053;
       const row=(t,a)=>[sin(t)*a,.009,cos(t)*a];
       const k=round(255*(1-j/12)),c=k<<16|0xbce1;
       trails.q(row(theta,.959),row(theta,4.773),row(theta-.053,4.773),row(theta-.053,.959),c,-15)
    }
    attach=rotor.batch(104);veil=trails.batch(48,true)
 }else if(k===1&&!level){
    let fin=new MeshKit();
    spindle(fin,[[-.369,0,.871,.191,.119],[-.219,0,.899,.312,.231],[.225,0,.917,.318,.235],[.322,0,.889,.243,.163]],
       [0x26334a,0x293d54,0x2b3f59],14,.633);
    fin.disc(0,.268,.364,.182,.046,alloy,2,0,18,.149);
    for(let s of both){
       fin.box(s*.308,.906,.014,.021,.046,.382,amber);
       for(let i=0;i<5;i++)fin.box(.207*s,1.104,-.092+i*.052,.109,.027,.03,silver,alloy);
       fin.box(s*.241,.553,.031,.068,.113,.519,navy);
       fin.box(s*.246,.649,.043,.071,.019,.446,teal,refl)
    }
    fin.box(0,.931,.337,.384,.076,.034,amber);
    fin.box(0,.811,.315,.217,.029,.012,ink);
    attach=fin.batch(88)
 }
 return extras[i]={remove,g:g.batch(48),v:v.batch(48,true),attach,veil}
}
function aero(c,m,k,h,s,hp,drive){
 put(h.g,m,0xffffff,hp);put(h.v,m,0xffffff,hp);
 if(k===2&&h.attach){
    for(let j=0;j<4;j++){
      const theta=s.phase+j*HPI;
      fit(m,C,0,2.321,-.03,1,1,1,theta,.018*(1-s.staff));
      put(h.attach,C,0xffffff,hp);
      if(s.staff>.148)put(h.veil,C,0xffffff,hp,s.staff)
    }
 }else if(k===1&&h.attach){
   for(let side of both){
      const broken=side>0&&hp<.53;
      fit(m,C,side*.779,0,2.427,1,1,1,-.423*s.turn,.029,broken?.157:0);
      put(h.attach,C,0xffffff,broken?hp:1)
   }
 }
 if(!drive||!h.attach&&k===1)return;
 const visor=(x,y,z,t)=>{
    cubeAt(m,x,y,z-.211,.298,.021,.017,0x4a7395,5,0,0,t*.026);
    cubeAt(m,x-.113,y+.008,z-.212,.046,.023,.018,0x9cd0e7);
    cubeAt(m,x,y-.126,z-.183,.079,.014,.013,0x743c3c);
    for(let side of both){
       cubeAt(m,x+.195*side,y-.018,z-.013,.034,.099,.071,0x7795a9);
       cubeAt(m,x+.194*side,y-.022,z-.036,.042,.036,.053,amber)
    }
 };
 if(k===1)visor(-.44,1.522,.073,s.turn);
 if(k===2)visor(-.438,1.178,-1.106,s.turn);
 if(k===3)visor(0,1.119,-1.027,s.turn)
}
// Cycle fittings use the same steering and pedal origins as the animated rider.
function cyclePlan(e,rows){
 if(sidecars[+e])return sidecars[+e];
 const g=new MeshKit(),b=new MeshKit(),v=new MeshKit(),wheel=new MeshKit(),arch=new MeshKit();
 const f=e?scooterSpec:cycleSpec,r=f.r,t=f.tyre,pivot=e?-.476:-.347;
 const z=q=>q-pivot;
 const copper=0xae7251,ivory=0xffefd5,damper=0x404c57;
 const masked=rows.map(p=>{
    if(!p.l&&!p.m)return false;
    const a=p.m.elements,w=hypot(a[0],a[1],a[2]),h=hypot(a[4],a[5],a[6]),d=hypot(a[8],a[9],a[10]),x=abs(a[12]),y=a[13],u=a[14]+(p.branch?pivot:0);
    if(e){
       if(p.branch){
          if(p.id===6&&x<.011)return true;
          if(x<.132&&y>1.012&&y<1.099&&w>.118)return true
       }else{
          if(x<.016&&y>.704&&y<.833&&w>.415&&d>.312)return true;
          if(x<.017&&u>.136&&w>.418&&y>.412&&y<.671)return true;
          if(x<.019&&u<-.379&&w>.374&&y>.461&&y<.81)return true;
          if(x>.189&&x<.256&&y>.505&&y<.658&&d>.137&&p.id===5)return true
       }
    }else{
       if(p.branch&&abs(x-.156)<.001&&y>.79&&d>.294&&h>.103)return true;
       if(!p.branch&&x<.009&&y>.859&&u>.08&&w>.096)return true
    }
    return false
 });
 if(e){
    spindle(g,[[-.031,0,.491,.153,.118],[.052,0,.543,.211,.19],[.207,0,.564,.243,.203],[.431,0,.599,.272,.181],
        [.647,0,.631,.274,.147],[.787,0,.674,.217,.106],[.836,0,.688,.178,.061]],
        [body,body,body,body,body,body],18,.736);
    spindle(g,[[-.142,0,.777,.149,.031],[-.066,0,.787,.202,.057],[.186,0,.784,.22,.056],
       [.369,0,.804,.231,.064],[.626,0,.811,.223,.062],[.775,0,.812,.176,.046]], [carbon,iron,ink,carbon,ink],16,.688);
    let shield=[[.286,.167,-.381],[.394,.206,-.418],[.558,.232,-.46],[.741,.251,-.493],[.812,.231,-.502],[.851,.144,-.488]];
    for(let s of both){
       const rows=shield.map(([y,w,z])=>[[0,y,z-.094],[s*w*.652,y,z-.087],[s*w*.973,y,z-.049],[s*w,y,z+.047],[s*w*.796,y,z+.116],[0,y,z+.134]]);
       g.s=173;g.strip(rows,body);g.s=0;g.face(rows[0],ink);g.face(rows[rows.length-1],body);
       const border=rows.map(q=>q[3]);
       g.rail(border,.019,.017,silver,alloy);
       g.rail([[-.003,.352,-.522],[s*.149,.373,-.512],[s*.211,.525,-.526],[s*.225,.669,-.548],[s*.187,.776,-.571]],.024,.026,ivory);
       let path=[[s*.106,.768,-.131],[s*.197,.761,-.046],[s*.225,.758,.179],[s*.244,.772,.396],[s*.226,.782,.617],[s*.161,.795,.777]];
       g.rail(path,.014,.014,ivory);
       let panel=[[s*.201,.468,.047],[s*.267,.491,.212],[s*.296,.545,.442],[s*.289,.592,.611],[s*.254,.618,.749],[s*.21,.601,.834]];
       g.link(panel,panel.map(v=>upward(v,.096)),body);g.rail(panel,.027,.024,grey);
       const side=panel.map(([x,y,z])=>[x,y+.122,z]);
       g.rail(side,.029,.037,ivory);
       if(s>0)g.pipe([.258,.572,.328],[.292,.646,.454],.021,.013,teal,refl);
       for(let i=0;i<3;i++)g.pipe([s*.286,.581,.453+i*.051],[s*.289,.642,.497+i*.051],.019,.023,carbon);
       g.box(s*.189,.711,.951,.085,.056,.034,carbon);
       g.box(s*.192,.711,.971,.069,.044,.014,indic);
       g.pipe([s*.195,.561,.752],[s*.221,.676,.812],.043,.034,iron);
       g.box(s*.245,.289,-.176,.036,.026,.512,grey);
       b.disc(s*.298,1.053,z(-.438),.048,.133,carbon,0,matte,12);
       for(let i=0;i<6;i++)b.disc(s*(.236+i*.022),1.054,z(-.437),.048,.007,grey,0,matte,10);
       b.pipe([s*.228,1.064,z(-.462)],[s*.265,1.164,z(-.524)],.021,.024,silver);
       b.box(s*.307,1.303,z(-.569),.159,.092,.024,body,0,-.313*s,.197,.143*s);
    }
    spindle(b,[[z(-.668),0,1.052,.147,.072],[z(-.603),0,1.055,.193,.122],
      [z(-.504),0,1.058,.212,.114],[z(-.412),0,1.06,.168,.103]], [ink,body,body],16,.719);
    b.box(0,1.041,z(-.662),.294,.159,.032,navy);
    b.box(0,1.042,z(-.683),.259,.131,.024,silver);
    b.box(0,1.041,z(-.698),.223,.099,.016,led);
    for(let i=-2;i<=2;i++)b.box(.044*i,1.041,z(-.708),.019,.081,.008,0xe2f7fc,refl);
    let paneRow=[];
    for(let j=-5;j<=5;j++){
       const u=j/5;
       paneRow.push([[u*.161,1.105,z(-.593+.041*u*u)],[u*.187,1.248-.026*u*u,z(-.561+.061*u*u)]])
    }
    v.strip(paneRow,0x344f63,false,pane);b.rail(paneRow.map(x=>x[1]),.012,.012,silver,alloy);
    b.box(0,1.034,z(-.428),.119,.044,.021,ink);
    b.box(0,1.113,z(-.481),.151,.018,.064,0x36d3f1,refl)
 }else{
    spindle(g,[[.121,0,.886,.046,.019],[.192,0,.887,.068,.034],[.254,0,.891,.095,.039],[.327,0,.892,.113,.041],[.373,0,.884,.092,.031]],
      [ink,carbon,ink,carbon],16,.687);
    for(let s of both){
       g.rail([[s*.04,.878,.12],[s*.067,.878,.199],[s*.111,.893,.324],[s*.09,.903,.363]],.009,.009,grey);
       g.rail([[s*.044,.86,.206],[s*.044,.822,.252],[s*.043,.871,.313]],.011,.012,alloy);
       g.box(s*.061,.729,-.013,.016,.021,.301,bright);
       g.pipe([s*.034,.534,-.164],[s*.034,.679,-.303],.017,.038,body);
       g.pipe([s*.043,.548,-.181],[s*.048,.639,-.263],.018,.012,silver);
       const y=.753;
       for(let i=-3;i<=3;i++)b.pipe([.134*s,y,z(-.546+i*.043)],[.161*s,.928,z(-.58+i*.044)],.012,.012,iron);
       for(let i=0;i<3;i++)b.box(s*(.146+i*.003),.806+i*.046,z(-.587),.013,.011,.323,ink);
       b.box(s*.161,.928,z(-.579),.027,.032,.361,body);
       b.rail([[s*.171,.998,z(-.327)],[s*.213,.939,z(-.341)],[s*.188,.862,z(-.36)],[s*.137,.774,z(-.368)],[s*.058,.716,z(-.407)]],.011,.009,carbon);
       for(let i=0;i<6;i++)b.disc(s*(.182+i*.021),1.046,z(-.304),.038,.005,grey,0,matte,10);
       b.pipe([s*.173,1.034,z(-.356)],[s*.256,.999,z(-.385)],.022,.018,silver);
       g.box(s*.076,.662,.676,.033,.046,.077,body);
       g.box(s*.069,.643,.738,.024,.019,.019,stop);
       g.rail([[s*.061,.623,.737],[s*.056,.623,.631],[s*.051,.63,.445]],.017,.019,grey);
    }
    g.rail([[.095,.289,.037],[.095,.277,.295],[.092,.293,.518]],.015,.014,grey);
    g.disc(.121,.332,.022,.099,.023,silver,0,alloy,18,.089);
    for(let i=0;i<8;i++){
       const u=i*PI/4;
       g.disc(.133,.332+cos(u)*.077,.022+sin(u)*.077,.009,.011,grey,0,alloy,5)
    }
    b.disc(.129,1.097,z(-.331),.036,.033,grey,1,alloy,12);
    b.disc(.129,1.112,z(-.331),.029,.019,silver,1,alloy,12);
    b.box(0,.954,z(-.756),.231,.015,.014,grey);
    b.rail([[0,.73,z(-.466)],[0,.666,z(-.549)],[0,.669,z(-.694)]],.026,.023,iron)
 }
 const range=e?1.112:.635,arc=[];
 for(let j=0;j<=16;j++){
   const a=mix(-range,range,j/16),w=t*(e?.741:.836);
   const rad=r+(e?.043:.026);
   const P=(f,k)=>[w*f,(rad+k)*cos(a),(rad+k)*sin(a)];
   arc.push([P(-1,-.021),P(-.906,.004),P(-.541,.011),P(.44,.011),P(.906,.004),P(1,-.021)])
 }
 arch.s=192;arch.strip(arc,body);arch.s=0;
 for(let s of both)arch.rail(arc.map(row=>row[s>0?5:0]),.012,.009,carbon);
 arch.rail(arc[0],.013,.013,e?ivory:grey);
 for(let s of both){
    let r0=e?.124:.099;
    wheel.disc(s*(t*.5+.012),0,0,r0,.011,grey,0,alloy,20,r0-.021);
    wheel.disc(s*(t*.5+.014),0,0,r*.907,.008,e?0x617484:0xbcddd6,0,alloy,24,r*.881);
    const n=e?5:9;
    for(let j=0;j<n;j++){
       let a=j/n*TAU;
       wheel.pipe([s*t*.313,.051*cos(a),.051*sin(a)],[s*t*.255,r*.866*cos(a+.261),r*.866*sin(a+.261)],e?.022:.007,e?.027:.006,e?silver:grey);
       if(e)wheel.disc(s*(t*.5+.021),.109*cos(a),.109*sin(a),.009,.009,carbon,0,0,6)
    }
    const nubs=e?18:14;
    for(let j=0;j<nubs;j++){
       const a=TAU*j/nubs;
       wheel.pipe([s*t*.411,r*.986*cos(a),r*.986*sin(a)],[s*.004,r*.996*cos(a+.082),r*.996*sin(a+.082)],.009,.006,carbon,tyre)
    }
 }
 return sidecars[+e]={g:g.batch(64),b:b.batch(64),v:v.batch(64,true),wheel:wheel.batch(128),arch:arch.batch(128),masked}
}
function cycleParts(p,m,bar,c,hp,paint){
 put(p.g,m,paint,hp,brakeMode(c),lightPack(c));put(p.b,bar,paint,hp);put(p.v,bar,paint,hp);
 stamps(c,(camera.position.x-c.x)**2+(camera.position.y-c.y)**2+(camera.position.z-c.z)**2,hp)
}
function rimCycle(c,e,front,rotor,frame,y,z,paint){
 const p=sidecars[+e];if(!p)return;
 const hp=c.hullMax?clamp(c.hull/c.hullMax):1;
 put(p.wheel,rotor,paint,hp);
 if(front){
   fit(frame,C,0,y,z);put(p.arch,C,paint,hp)
 }
}
// Local light anchors. The first triplet is the right front, the second is
// the right rear. The excavator lamp pair is offset to the left cab.
const lampsByStyle=[
 [.656,.593,-2.181,.576,.841,2.285],
 [.664,.563,-2.208,.557,.795,2.319],
 [.679,.631,-1.957,.562,.681,2.252],
 [.704,.723,-2.414,.764,.957,2.501],
 [.594,.936,-2.312,.696,.951,2.319],
 [.718,.614,-2.019,.598,.649,2.318],
 [.675,.658,-2.026,.542,.669,2.365],
 [.741,.722,-2.381,.589,1.003,2.487],
 [.954,.947,-4.157,1.026,1.173,4.14],
 [.393,2.797,-1.774,.913,1.402,2.031],
 [.917,1.292,-3.127,.942,1.261,3.094],
 [.893,1.134,-2.827,1.074,1.012,2.694],
 [.654,.594,-2.341,.567,.811,2.453],
 [.809,1.019,-2.981,.989,1.167,3.054],
 [1.017,1.076,-3.621,1.026,1.052,3.642],
 [0,.849,-.835,0,.644,.809],
 [0,1.049,-.747,0,.707,.986]
];
function lights(c,k){
 const id=c.style,info=lampsByStyle[id];
 if(!info||c.rig)return false;
 if(c.dead||k<.015||c===vehicle&&(modeCam||c.nearLens)||puffMesh.count>=844)return true;
 const hp=c.hullMax?clamp(c.hull/c.hullMax):1;
 const eye=camera.position,dx=eye.x-c.x,dz=eye.z-c.z;
 const dist=max(.1,hypot(dx,dz)),angle=(dx*sin(c.a)-dz*cos(c.a))/dist;
 const front=angle>0,visibility=clamp((abs(angle)-.035)*1.42);
 if(visibility<.022||!Number.isFinite(visibility))return true;
 const broken=lampCode(c)<0&&(hp<.33||hp<.529&&sin(sim*8.1+info[front?2:5])<-.654);
 const bike=id>=15,small=bike?.693:id===8||id===10||id===13||id===14?1.143:1;
  const b=brakeMode(c),brakes=b>0,backing=b<0,f=signal(c);
 const stage=clamp((dist-6)/36),near=stage<.436;
 const radius=small*((front?.618:brakes?.668:.531)+stage*.673);
 const strength=(front?.302:brakes?.432:.261)+.307*stage;
 const light=k*strength*visibility*(hp<.29?.617:1);
  const clr=front?0xfff3d9:backing?0xff9473:0xff341c;
 const t=front?0:3;
 trs(K,c.x,c.y+(c.heave||0),c.z,1,1,1,-(c.a||0),c.pitch||0,c.roll||0);
 for(let j of both){
    const fade=light*lampPower(c,hp,j,front);
    if(!fade||broken&&j===dentSide(c)||bike&&j>0)continue;
    const x=info[t]*j-(front&&id===9?.566:0);
    const y=info[t+1],z=info[t+2];
    const wreck=hp<.77&&j===dentSide(c)?(1-hp)*.116:0;
    lens.set(x,y+.014,z+(front?1:-1)*wreck).applyMatrix4(K);
    billboard(lens.x,lens.y,lens.z,radius,clr,fade,3,0,0,front?.752:.724);
    if(near&&puffMesh.count<841&&!bike)billboard(lens.x,lens.y,lens.z,radius*.63,front?0xfffdef:0xff5532,fade*.74,3,0,0,.426);
    const hot=sweep(f,j),bus=id===8,service=bus||id===13||id===14;
    if(hot>.09&&!bike&&puffMesh.count<840){
       const X=j*(abs(x)+(id===3||id===4?0:.089));
       lens.set(service&&!front?x:X,front?y-.032:bus?.863:id===13?.895:id===14?.917:id===4||id===3?.807:y-.051,z+(front?-.017:.022)).applyMatrix4(K);
       billboard(lens.x,lens.y,lens.z,radius*1.02,0xff8b0c,fade*hot*1.004,3,0,0,.536)
    }else if(!front&&backing&&!bike&&puffMesh.count<840){
       lens.set(id===3||id===4||service?x:x*.819,bus?.749:id===13?.797:id===14?.835:y-.051,z+.017).applyMatrix4(K);
       billboard(lens.x,lens.y,lens.z,radius*1.19,0xd2f2ff,fade*1.257,3,0,0,.616)
    }
 }
 return true
}
return {draw,lights,signal,ignition,skin,heavyMotion,aeroPlan,aero,cyclePlan,cycleParts,rimCycle,ruin}
})();
// GARAGEPLUS END
