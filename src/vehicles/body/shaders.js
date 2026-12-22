const vert=worldInstanceClip+`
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
    p.y-=press*shell*(.148+.615*max(0.,p.y-.507)+.076*corrugation);
    p.x+=press*shell*(.117*position.x+.072*offset);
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
 gl_Position=worldInstanceClip(instanceMatrix,p);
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
 if(info.w>=0.&&(k==4.||k==5.||k==6.||k==9.||k==11.||k==12.||k==15.)){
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
