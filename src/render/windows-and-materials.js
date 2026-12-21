// One stable occupancy plan for both the street mesh and the distant shell.
// lot.xy is the building centre. lot.z encodes its long axis. Signed storey
// height distinguishes homes from offices. Zero opts out (shops, props, etc.)
// Civil time is shared by Online, Solo and the frozen photo clock. Midnight
// stays in the middle of this interval. The wrap at 16:00 is in full sun.
// A day in Solo takes 360 s, so one switch fades for roughly 1.8 seconds.
const windowClock=`
uniform float dialTime;
float afterDusk(){return mod(dialTime+8.,24.)-8.;}
float roomPower(float seed,bool home){
 vec3 routine=fract(seed*vec3(29.37,113.17,47.31)+vec3(.41,.09,.61));
 if(routine.z<(home?.108:.076))return 1.; // night workers and hall lights
 float h=afterDusk();
 if(h<2.){
   if(routine.z<.19)return 0.;
   float arrive=mix(-5.14,-3.24,routine.y);
   float leave=home?mix(-2.23,1.37,routine.x):mix(-2.36,.52,routine.x);
   return smoothstep(arrive-.06,arrive+.06,h)*(1.-smoothstep(leave-.06,leave+.06,h));
 }
 if(routine.z>.86)return 0.;
 float wake=home?mix(3.08,5.08,routine.y):mix(3.35,5.62,routine.y);
 return smoothstep(wake-.06,wake+.06,h);
}
float facadeOccupancy(float seed,bool home){
 return step(home?.63:.697,seed)*roomPower(seed,home);
}
// Beyond the distance at which individual panes can be resolved, blend to
// the average lit fraction instead of leaving a permanent bright rectangle.
float skylinePower(bool home){
 float h=afterDusk();
 float late=1.-smoothstep(-2.33,home?1.51:.76,h);
 float early=smoothstep(home?3.03:3.3,home?5.21:5.77,h);
 return .1+.9*late+.77*early;
}
float windowExposure(float night){return min(1.,night*2.13);}
`;
const nightWindows=windowClock+`
flat varying vec4 lot;
flat varying vec2 span;
vec2 paneGrid(float id){
 if(id==615.||id==625.)return vec2(id==615.?8.:4.,6.);
 if(id==669.||id==670.)return id==669.?vec2(4.,3.):vec2(8.,4.);
 if(id==665.)return vec2(4.,2.);
 if(id==224.)return vec2(3.,1.);
 if(id==225.)return vec2(4.,1.);
 if(id==226.||id==227.||id==236.)return vec2(id==226.?8.:id==227.?6.:3.,2.);
 float u=(id==183.||id==185.||id==73.)?7.:(id==184.||id==75.||id==74.||id==363.)?9.:
   id==381.||id==76.?10.:id==67.||id==71.||id==72.||id==186.?5.:
   id==364.||id==77.||id==399.||id==400.||id==407.||id==454.||id==455.?8.:
   id==412.||id==413.||id==436.||id==437.||id==453.||id==64.||id==66.||id==69.||id==79.||id==180.?4.:6.;
 float v=id==183.||id==73.||id==74.||id==381.?5.:id==70.||id==364.||id==391.?2.:
   id==75.||id==77.?7.:id==182.||id==180.||id==64.||id==65.||id==67.||id==68.||id==69.||id==71.||id==72.||id==186.?3.:4.;
 return vec2(u,v);
}
vec3 roomPlan(vec4 plot,vec2 centre,float storey){
 if(plot.w==0.||storey<1.)return vec3(0.);
 vec2 axis=vec2(plot.z,sqrt(max(0.,1.-plot.z*plot.z)));
 vec2 p=centre-plot.xy;
 float side=dot(p,axis);
 // Quantize the apartment centre, not the fragments on its window glass.
 vec2 key=plot.xy+storey*vec2(13.,-29.);
 bool home=plot.w<0.;
 if(home)key+=floor(vec2(side,dot(p,vec2(axis.y,-axis.x)))/3.45+.5)*vec2(3.,7.);
 float choice=hash(key),tone=hash(key+vec2(41.,17.));
 bool full=choice<.118,halfOn=choice>=.118&&choice<.354;
 bool lit=home?choice<.37:full||(halfOn&&((choice<.236)==(side<-.16)));
 if(!lit)return vec3(0.);
 float power=roomPower(tone,home);
 if(power<.001)return vec3(0.);
 vec3 warm=home?vec3(1.,.688,.354):vec3(1.,.86,.626);
 vec3 cool=home?vec3(.628,.827,1.):vec3(.643,.867,1.);
 return power*mix(warm,cool,smoothstep(home?.68:.23,home?.86:.67,tone))*(.78+.22*hash(key-19.));
}
vec3 windowGlow(float id,vec2 uv,vec2 repeats,vec3 p,vec3 n,float alpha,float dist){
 if(lot.w==0.||alpha>=.943||abs(n.y)>.54||p.y<=3.04)return vec3(0.);
 vec2 grid=paneGrid(id),f=fract(uv*grid);
 vec2 size=span/max(vec2(.015),grid*abs(repeats));
 vec2 centre=p.xz+vec2(n.z,-n.x)*(.5-f.x)*size.x;
 float storey=floor((p.y+(.5-f.y)*size.y)/abs(lot.w));
 vec3 colour=roomPlan(lot,centre,storey);
 float mask=1.-smoothstep(.62,.943,alpha);
 float blind=.38+.62*smoothstep(.12,.66,f.y)-.24*smoothstep(.93,.994,f.y);
 return colour*mask*mix(blind,.685,smoothstep(126.,710.,dist));
}
`;
uniforms.panelPrism={value:false};
const solidMat=new T.ShaderMaterial({uniforms,defines:{SECTION_EDGES:1},vertexShader:sharedVS,fragmentShader:sampleShadow+glnoise+nightWindows+groundBackdrop+foothillBlend+`
uniform sampler2D pave0,pave1,pave2,pave3;uniform vec4 pave0Rect,pave1Rect,pave2Rect,pave3Rect;uniform vec4 portals[4];
uniform vec4 d4Lots[16];uniform int d4Count;
uniform vec4 d4South;
uniform bool panelPrism;
${reflectionGLSL}
uniform sampler2D channelMask,imageMap,facadeMap,extraMap;uniform float clock;
uniform vec4 fire,blue;
varying vec3 pos,N,tint; varying vec2 st;flat varying vec4 meta;
uniform vec4 ceilingRows[12];
uniform int ceilingCount;
// Filigree covers a fraction of a pixel at distance. Measure the footprint
// before fract(), blend toward its mean once individual strips are lost.
float gasket(float grid,float radius,float fade){
 float w=fwidth(grid),aa=max(fade,.56*w);
 float delta=abs(fract(grid+.5)-.5);
 float line=(1.-smoothstep(radius-aa,radius+aa,delta))*min(1.,radius*1.56/aa);
 return mix(line,2.*radius,smoothstep(.21,.87,w));
}
vec3 roomLux(vec3 p,vec3 normal,float dist){
 if(ceilingCount==0||dist>25.)return vec3(0.);
 vec3 sum=vec3(0.);
 for(int j=0;j<12;j++){
   if(j>=ceilingCount)break;
   vec4 lamp=ceilingRows[j];vec3 q=lamp.xyz-p;
   float r=dot(q.xz,q.xz);
   if(q.y<-.36||q.y>4.48||r>29.)continue;
   vec3 lampTone=lamp.w>1.5?vec3(1.,.73,.41):lamp.w>.5?vec3(1.,.89,.71):vec3(.88,.956,1.);
   float angle=max(0.,dot(normal,normalize(q+vec3(.0,.024,0.))));
   float cone=1.-smoothstep(.16,1.,r/(5.+5.05*max(q.y,0.)));
   float fall=(1.-smoothstep(3.76,4.48,q.y))/(1.+.084*dot(q,q));
   float bounce=.068*(1.-smoothstep(.1,16.,r));
   sum+=lampTone*fall*(bounce+cone*(.21+.71*angle));
 }
 return min(vec3(.76),sum)*(1.-smoothstep(16.,25.,dist))*(.88+.12*cycle.x);
}

// The outer quarter of each painting fades into the next without a hard
// boundary. The altitude floor avoids wasting work on invisible fine detail.
vec3 brushSample(sampler2D sheet,vec4 rect,vec2 at,vec2 dx,vec2 dy){
 vec2 s=rect.z*vec2(1.,-1.),uv=.5+(at-rect.xy)*s;
 // Tighten magnified edges near the centre of each texel. Leave minified
 // strokes on the anisotropic mip chain, especially at grazing angles.
 vec2 size=vec2(textureSize(sheet,0));
 vec2 f=fract(uv*size-.5);
 vec2 w=1.-smoothstep(vec2(.2),vec2(.95),(abs(dx)+abs(dy))*rect.z*size);
 uv+=.71*w*(f*f*(3.-2.*f)-f)/size;
 return textureGrad(sheet,uv,dx*s,dy*s).rgb;
}
vec3 groundInk(vec2 at,vec2 city,vec2 dx,vec2 dy){
 float d=max(length(at-cameraPosition.xz),abs(cameraPosition.y)*.4);
 vec4 end=vec4(pave0Rect.w,pave1Rect.w,pave2Rect.w,pave3Rect.w);
 vec4 start=end*.75;
 vec4 t=smoothstep(start,end,vec4(d));
 vec3 ink=vec3(0.);
 if(d>start.w)ink=groundBase(at,city,dx,dy,true);
 if(d<end.w&&d>start.z)ink=mix(brushSample(pave3,pave3Rect,at,dx,dy),ink,t.w);
 if(d<end.z&&d>start.y)ink=mix(brushSample(pave2,pave2Rect,at,dx,dy),ink,t.z);
 if(d<end.y&&d>start.x)ink=mix(brushSample(pave1,pave1Rect,at,dx,dy),ink,t.y);
 if(d<end.x)ink=mix(brushSample(pave0,pave0Rect,at,dx,dy),ink,t.x);
 return ink;
}
// A path is paved with alternating stone courses. Scale fine aggregate and
// lawn blades by the projected pixel footprint to prevent sparkle in motion.
vec3 finishGround(vec3 ink,vec2 at,vec2 footprint){
 float span=max(footprint.x,footprint.y);
 float grass=smoothstep(.018,.061,min(ink.g-ink.r,(ink.g-ink.b)*.62));
 float walk=smoothstep(.485,.605,ink.g)*(1.-grass)*(1.-smoothstep(.79,.88,ink.r));
 walk*=1.-smoothstep(.012,.062,fwidth(ink.g));
 float grain=1.-smoothstep(.005,.027,span);
 float rough=1.-smoothstep(.07,.37,span);
 float tone=1.+(.055+.064*grass)*(noise(at*.71)-.5)*(1.-smoothstep(.34,1.42,span));
 if(grass>.01){
    float swath=abs(fract(dot(at,vec2(.171,.057)))-.5);
    tone+=grass*((noise(at*.073)-.5)*.074+.047*(smoothstep(.19,.32,swath)-.5)*(1.-smoothstep(.34,1.74,span)));
 }
 if(rough>0.){
    if(span<.084){
       tone+=grain*(noise(at*83.37)-.5)*mix(.193,.125,walk);
       tone+=(1.-smoothstep(.024,.084,span))*(noise(at*21.31)-.5)*.104;
    }
    tone+=rough*(noise(at*6.11)-.5)*(.078+.104*grass);
    if(grass>.01){
       vec2 fleck=at*vec2(26.,14.);
       fleck.x+=fleck.y*.49;
       // Shearing the lawn blades increases their projected footprint.
       // Fade them into the broad turf colour before they turn subpixel.
       float blade=hash(floor(fleck));
       float tip=abs(fract(fleck.x)-.5)*2.+fract(fleck.y)*.45;
       float bladeSize=26.*footprint.x+6.86*footprint.y;
       tone+=grass*(1.-smoothstep(.24,1.,max(bladeSize,14.*footprint.y)))*(blade-.5)*(.31-.23*smoothstep(.24,1.,tip));
       ink+=vec3(.056,.042,-.022)*grass*rough*(noise(at*2.77)-.46);
    }
    if(walk>.01){
       // Raised guiding studs only on the ochre pedestrian strips.
       float studs=smoothstep(.183,.315,ink.r-ink.b)*(1.-smoothstep(.836,.906,ink.r));
       if(studs>.01&&span<.036){
          vec2 point=fract(at*14.2)-.5;
          float emboss=smoothstep(.086,.299,length(point+vec2(.07,.08)))-smoothstep(.086,.299,length(point-vec2(.07,.08)));
          tone+=studs*walk*emboss*.246*(1.-smoothstep(.012,.036,span));
       }
       vec2 dim=vec2(.82,.41),grid=at/dim;
       grid.x+=.5*mod(floor(grid.y),2.);
       vec2 uv=fract(grid),gap=min(uv,1.-uv)*dim;
       vec2 aa=max(footprint*.59,vec2(.001));
       vec2 line=1.-smoothstep(vec2(.006)-aa,vec2(.006)+aa,gap);
       line*=min(vec2(1.),.013/aa);
       float slab=hash(floor(grid));
       tone+=walk*rough*((slab-.5)*.094-.287*max(line.x,line.y));
    }
 }
 return ink*tone;
}
void main(){
 vec3 n=normalize(N);vec3 rd=pos-cameraPosition;float dist=length(rd);rd/=max(.001,dist);
 vec3 ref=reflect(rd,n);float nv=max(0.,dot(-rd,n));float id=floor(meta.x+.5);
 if(id!=0.&&metroOpening(pos))discard;
 float turf=0.,turfPixel=0.;
 float offsetID=floor(max(0.,meta.x-id)*8192.+.5);
  vec2 uv=(st+vec2(floor(offsetID/64.),mod(offsetID,64.)))*meta.yz;vec2 t=(mod(vec2(id,63.-id),vec2(8.,64.)));
 t.y=7.-floor(id/8.);
 vec2 r=fract(uv);vec2 tile=(t+(r*.982+.009))/8.;
 vec4 al=textureGrad(imageMap,tile,dFdx(uv)*.12275,dFdy(uv)*.12275);
  if(id== -9.){
    // Fracture aggregate, sampled in world metres to avoid stretched UVs.
    vec3 side=abs(n);
    vec2 plane=side.y>max(side.x,side.z)?pos.xz:(side.x>side.z?pos.yz:pos.xy);
    float bend=noise(plane*1.66)-.5;
    vec2 gravel=(plane+bend*vec2(.067,-.108))*5.19;
    float pixel=max(length(dFdx(gravel)),length(dFdy(gravel)));
    float stone=.5;
    if(pixel<1.2){
      vec2 local=fract(gravel),cell=floor(gravel);
      float nearD=2.,farD=2.,seed=0.;
      for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
        vec2 d=vec2(float(i),float(j));
        float salt=hash(cell+d);
        vec2 delta=d+vec2(.19+salt*.62,.19+hash(cell+d+13.4)*.62)-local;
        float r=dot(delta,delta);
        if(r<nearD){farD=nearD;nearD=r;seed=salt;}else farD=min(farD,r);
      }
      float border=smoothstep(.013,.104,farD-nearD);
      stone=mix(.5,seed*.62+border*.38-.17*nearD,1.-smoothstep(.11,1.2,pixel));
    }
    float grain=(hash(floor(gravel*10.4))-.5)*(1.-smoothstep(.018,.14,pixel));
    float sand=noise(gravel*.437)-.5;
    al=vec4(vec3(.565+.459*stone+.354*grain+.35*sand),1.);
    id=0.;
  }else if(id== -2.){
    float edge=min(st.x,1.-st.x);
    vec2 speck=(pos.xy+pos.z*vec2(.713,.597))*19.;
    float sampleWidth=max(fwidth(speck.x),fwidth(speck.y));
    float grain=mix(hash(floor(speck)),.5,smoothstep(.24,1.41,sampleWidth));
    vec3 aggregate=mix(vec3(.46,.445,.41),vec3(.72,.70,.65),grain);
    vec3 frame=mix(vec3(.215,.274,.31),vec3(.38,.46,.49),grain);
    vec3 fill=mix(aggregate,frame,meta.y);
    float aa=max(.015,.56*fwidth(st.x));
    float bead=(1.-smoothstep(.034-aa,.034+aa,abs(edge-.137)))*min(1.,.053/aa);
    fill=mix(fill,vec3(.12,.14,.16),bead*.88);
    vec3 trim=mix(vec3(.81,.77,.7),vec3(.57,.83,.91),meta.y);
    al=vec4(mix(trim,fill,smoothstep(.07-aa,.07+aa,edge)),1.);
    id=0.;
  }else if(id==61.){
    vec2 at=panelPrism?st:pos.xz;
    vec2 dx=dFdx(at),dy=dFdy(at);
    vec2 p=vec2((at.x+2120.)/3200.,1.-(at.y+4880.)/6760.);
     if(at.y>1880.)discard;
     if(at.x>-740.&&at.x< -530.&&at.y< -1850.){
       for(int j=0;j<4;j++){vec4 r=portals[j];if(at.y>r.y&&at.y<r.w&&abs(at.x-r.x-(at.y-r.y)*r.z)<17.15)discard;}
     }
    if(at.x>d4South.x&&at.x<d4South.y&&at.y>d4South.z&&at.y<d4South.w)discard;
    // Remove the basement-facing sides of the ground cells as well as
    // the mouth. The roof of the turning bay remains paved at street level.
    if(pos.y<-.011&&at.x>d4South.x&&at.x<d4South.x+39.3&&at.y>d4South.z-2.6&&
       at.y<d4South.w+.15&&d4South.w>d4South.z)discard;
    for(int j=0;j<16;j++){
       if(j>=d4Count)break;
       vec4 b=d4Lots[j];vec2 X=at-b.xy;
       if(abs(X.x)>50.||abs(X.y)>50.)continue;
       vec2 q=vec2(X.x*b.z-X.y*b.w,X.y*b.z+X.x*b.w);
       if(pos.y<-.011&&abs(q.x)<32.61&&abs(q.y)<36.47)discard;
       if((q.x< -32.365&&q.x> -47.53&&abs(q.y+27.45)<3.34)||
         (abs(q.x+19.7)<2.56&&abs(q.y)>9.14&&abs(q.y)<15.86))discard;
    }
    if(texture2D(channelMask,p).g>.501)discard;
    vec3 paint=groundInk(at,p,dx,dy);
    al.rgb=panelPrism||abs(n.y)>.1?finishGround(paint,at,abs(dx)+abs(dy)):vec3(.42,.35,.29);
    if(n.y>.9&&(at.x< -2076.||at.x>1036.)){
      turf=turfWeight(pos,min(at.x+2120.,1080.-at.x),44.)*smoothstep(.018,.061,min(paint.g-paint.r,(paint.g-paint.b)*.62));
      turfPixel=max(length(dx),length(dy));
    }
 }else if(id>=260.&&id<=278.){
    float width0=meta.y, laneCount=id-260.;
    float side=abs((meta.z+1.-st.y)*width0/ceil(width0/8.64)-width0*.5);
    bool avenue=laneCount==12.,service=avenue&&side>20.;
    float stripe=(avenue||laneCount==8.)?3.55:min(3.62,max(2.94,(width0-1.5)/max(laneCount,1.)));
    float inner=service?22.56:(avenue||laneCount==8.)?2.61:(width0>2.5+stripe*laneCount?.78:0.);
    float rim=avenue?(service?29.66:16.83):laneCount*.5*stripe+inner;
    bool shoulder=(laneCount<2.||(laneCount==6.&&width0>34.4&&width0<34.6));
    vec3 road=side<rim+.24?vec3(.303,.327,.35):shoulder?vec3(.338,.371,.388):vec3(.628,.642,.617);
    // Pixel coverage for the boundaries of lane paint and for both ends of each dash.
    float aa=clamp(fwidth(side)*.6,.032,.76),dx=clamp(fwidth(st.x)*.58,.002,.5);
    float mark=(1.-smoothstep(.091-aa,.091+aa,abs(fract((side-inner)/stripe+.5)-.5)*stripe))*min(1.,.121/aa);
    float dash=1.-smoothstep(.27-dx,.27+dx,abs(fract(st.x-.23)-.5));
    dash=mix(dash,.54,smoothstep(.23,.5,dx));
    float line=max(mark*dash*(side>inner+.16&&side<rim-.16?1.:0.),(1.-smoothstep(.117-aa,.117+aa,abs(side-rim)))*min(1.,.157/aa));
    if(laneCount<2.)line=(1.-smoothstep(.122-aa,.122+aa,abs(side-width0*.393)))*min(1.,.163/aa);
    if(laneCount>=2.)road=mix(road,vec3(.997,.736,.226),(1.-smoothstep(.116-aa,.116+aa,abs(side-inner)))*min(1.,.155/aa));
    road=mix(road,vec3(.978,.981,.947),line);
    float aggregate=1.-smoothstep(.035,.13,max(fwidth(pos.x),fwidth(pos.z)));
    al.rgb=n.y>.74?road*(.988+.098*(hash(floor(pos.xz*13.))-.5)*aggregate):vec3(.723,.764,.74);
 }else if(id>=64.){
    if(id==487.||id==488.)id=184.;
    if(id==468.||id==469.){
      bool broadcast=id==469.;id=broadcast?185.:184.;
      uv=vec2((abs(n.x)>abs(n.z)?pos.z:pos.x)/(broadcast?11.976:12.735), pos.y/(broadcast?17.4193548:18.142857));
    }
    float num=id-(id<128.?64.:id>=300.?172.:128.),rows=id<128.?8.:22.;
    float lines=id<128.?8.:23.;
    vec2 off=vec2(mod(num,rows),(lines-1.)-floor(num/rows));
    vec2 inv=1./vec2(rows,lines),p=(off+fract(uv)*.987+.0065)*inv;
    float filterWidth=(id<80.||id==184.||id==185.||id==399.||id==400.)?1.24:.985;
    vec2 dx=dFdx(uv)*inv*filterWidth,dy=dFdy(uv)*inv*filterWidth;
    al=id<128.?textureGrad(facadeMap,p,dx,dy):textureGrad(extraMap,p,dx,dy);
    if(abs(n.y)>.78&&id<80.)al=vec4(.51,.596,.64,1.);
 }

 vec3 base=tint*al.rgb;
 float nl=max(dot(sun,n),0.);float sh=shadow(pos,n);
 float ambient=.751+.16*n.y+.061*n.z;
 float sunlit=nl*sh;
 float ao=meta.w*mix(.74,1.,smoothstep(-.10,1.3,pos.y));
 vec3 lam=cityLight(pos)+vec3(.268,.238,.154)*cycle.z*(1.-smoothstep(1.,19.,dist))*smoothstep(-2.5,.0,pos.y);
  vec3 c=base*(ambientColor()*ambient+sunlit*sunColor()+lam)*ao;
  if(id!=7.&&id!=6.&&ceilingCount>0)c+=base*roomLux(pos,n,dist);
  if(id==494.||id==495.||id>=590.&&id<=642.||id>=652.&&id<=677.){
    // Only signs, display windows and LED cabinets stay bright at night.
    // Raked light grazes the Intime ribs and Grand's ashlar from below.
    if(id==617.||id==624.)c+=base*cycle.z*(.037+.164*exp(-.126*max(0.,pos.y-6.)));
    else if(id==615.||id==625.||id==665.||id==669.||id==670.){
       if(cycle.z>.001){
         vec2 pane=fract(uv*paneGrid(id));
         float edge=min(min(pane.x,1.-pane.x),min(pane.y,1.-pane.y));
         float glass=smoothstep(.048,.103,edge);
         if(id==669.||id==670.)glass*=smoothstep(.212,.266,pane.y);
         if(id==665.)glass*=1.-smoothstep(.22,.29,max(abs(pane.x-.51),abs(pane.y-.54)));
         c+=windowExposure(cycle.z)*glass*windowGlow(id,uv,meta.yz,pos,n,.43,dist);
       }
    }
    else if(id!=666.)c+=base*(.14+.64*cycle.z);
  }
  c+=lam*.14*clamp(n.y+.53,.13,1.);
 float glint=pow(max(0.,dot(ref,sun)),38.);
 vec2 e=min(st,1.-st);
 if((id>0.5&&id<2.5||id==61.)&&n.y>.8){
   float mott=al.r;
   c+=(id==61.?.065:.121)*ao*sunlit*(.32+.68*cycle.x);
   if(id!=61.)c*=.927+.074*noise(pos.xz*1.14)+.043*noise(pos.xz*6.2);
   float wet=smoothstep(.33,.66,noise(pos.xz*.48)*.67+.33*noise(pos.xz*1.8));
   // A dry aggregate surface scatters light. Only rain builds a mirror film.
   float rain=smoothstep(.005,.48,shower.x)*(1.-shower.z);
   float film=rain*mix(.48,1.,shower.y);
   float grain=(hash(floor(pos.xz*19.))-.5)*(1.-smoothstep(.018,.11,max(fwidth(pos.x),fwidth(pos.z))));
   c*=1.+(1.-film)*(.073*grain+.036*(noise(pos.xz*3.2)-.5));
   float f=.005+.012*pow(1.-nv,4.);
   float ripple=0.;
   if(film>.001){
      wet=mix(wet,.497+.503*wet,shower.y);
      if(dist<32.&&shower.x>.035)ripple=rainCircles(pos.xz,clock)*(1.-smoothstep(6.,31.,dist))*shower.x;
      c*=1.-film*.122;f=mix(f,.143+.408*pow(1.-nv,2.),film*.828);
   }
   vec3 reflection=hazeColor(rd)*.812;
   if(film>.001){
     vec2 slope=vec2(mott-al.b,al.g-.44)*(.036+.042*(1.-wet)+ripple*.115);
     reflection=sceneReflection(pos,slope,reflection,1.44-.72*wet);
   }
   if(id==61.)f*=mix(.41,1.,film);
   c=mix(c,reflection*(.69+.31*sh),f*(.34+.66*wet)*(id==61.?1.-.977*smoothstep(.015,.087,al.g-min(al.b,al.r)):id<1.5?1.:.43));
   c+=ripple*vec3(.18,.201,.221)*(.43+.57*cycle.x);
   c+=mix(vec3(.465,.64,.997),vec3(1.,.78,.42),cycle.x)*glint*sh*(.024+film*(.22+wet*.45))*(id==61.?1.-.996*smoothstep(.008,.064,al.g-min(al.b,al.r)):1.)+lam*(.019+film*(.6*wet*wet+.061))*pow(1.-nv,2.);
 }else if((id>=8.&&id<=23.&&al.a<.93)||id==6.||(((id>=62.&&id<80.)||id==145.||id==146.||id==362.||id==363.||id==364.||id==381.||id==399.||id==400.||id==407.||id==412.||id==413.||id==436.||id==437.||id==453.||id==454.||id==455.||(id>=390.&&id<=393.)||(id>=180.&&id<=187.&&id!=181.))&&al.a<.97)){
   vec3 wall=c;
   float glass=id==6.?1.:1.-smoothstep(.77,.93,al.a-(id>=8.&&id<=23.?0.:.04));
   float l=smoothstep(-.16,.6,ref.y);
   float k=pow(1.-nv,3.);
   float bld=fract(ref.x*1.4+ref.z*1.83+pos.x*.024+pos.z*.022);
   float cell=bld*5.,i=floor(cell);
   float skyline=mix(hash(vec2(i,1.)),hash(vec2(mod(i+1.,5.),1.)),smoothstep(.8,1.,fract(cell)));
   float rim=1.-smoothstep(.085,.135,ref.y-.16*skyline);
   vec3 sk=mix(vec3(.71,.83,.94),vec3(.23,.45,.68),l);
   sk=mix(sk,vec3(.105,.177,.25)+.12*smoothstep(.55,.65,bld)*(1.-smoothstep(.94,1.,bld)),rim);
   sk=mix(sk,vec3(.92,.54,.293),cycle.y*max(dot(ref,solar),0.)*.81);
   sk*=mix(vec3(.181,.276,.472),vec3(1.),cycle.x);
   c=mix(c,sk,clamp(.23+.39*k+.15*l,0.,.79))+.36*vec3(1.,.84,.56)*glint;
   if(((id>=62.&&id<80.)||id==145.||id==146.||id==362.||id==363.||id==364.||id==381.||id==399.||id==400.||id==407.||id==412.||id==413.||id==436.||id==437.||id==453.||id==454.||id==455.||(id>=390.&&id<=393.)||(id>=180.&&id<=187.&&id!=181.))){c*=.93+.085*smoothstep(0.,32.,pos.y);c+=.09*pow(1.-nv,2.)+vec3(.08,.055,.013)*step(.76,hash(floor(pos.xz*.39)+floor(pos.y*.45)))*.26;}if(id==6.){c*=.78+.33*st.y;c+=.126*smoothstep(.72,.82,st.y)+.075*smoothstep(.01,.025,abs(st.x+.48*st.y-.77))+.036*abs(sin(pos.y*15.));}
   if(meta.x>=468.&&meta.x<470.){
     bool news=meta.x>=469.;
     vec2 grid=uv*vec2(news?7.:9.,4.);
     float rimV=gasket(grid.x,.026,.015);
     float rimH=gasket(grid.y,.0245,.0115);
     float horizon=smoothstep(-.835,.78,ref.y+pos.y*.001);
     float floorShade=mix(.907+.093*(1.-smoothstep(.76,.802,fract(grid.y))),.98,smoothstep(.08,.54,fwidth(grid.y)));
     vec3 tone=news?mix(vec3(.267,.339,.395),vec3(.624,.715,.746),horizon):mix(vec3(.173,.28,.355),vec3(.47,.66,.72),horizon);
     c=mix(c,tone*tint*(.861+.169*sh*nl+.176*l)*floorShade,cycle.x*(news?.713:.706));
     c+=cycle.x*(rimV*(news?.027:.094)-rimH*(news?.112:.053))*mix(.366,1.,1.-smoothstep(106.,451.,dist));
     c+=cycle.x*vec3(.14,.135,.124)*pow(max(0.,dot(ref,sun)),98.);
   }
   if(id==399.||id==400.){ // matte silver curtain walls, two white fins per glass bay
     vec2 cw=uv*vec2(8.,4.);
     float steel=gasket(cw.x,.016,.03)+.73*gasket(cw.y,.012,.03);
     vec3 lake=mix(vec3(.455,.636,.738),vec3(.776,.873,.922),.78*l);
     c=mix(c,lake,clamp(.143+steel*.29+.101*abs(dot(n,vec3(.87,0.,.44))),0.,.621)*cycle.x);
   }
   if(id>=64.&&cycle.z>.001&&abs(n.y)<.54&&meta.x!=487.&&meta.x!=488.){
     c*=1.-cycle.z*vec3(.354,.316,.31);
     c+=windowExposure(cycle.z)*.88*windowGlow(id,uv,meta.yz,pos,n,al.a,dist);
   }

   if(meta.x==487.||meta.x==488.){
     // A pair of curved lanterns, with a translucent metal scrim in front of the glass.
     bool southTower=meta.x>487.5;
     vec2 cell=uv*vec2(9.,4.);
     float hu=pos.y/(southTower?4.216:3.489);
     float wu=cell.x;
     vec2 size=fwidth(vec2(wu,hu));
     float edgeFade=1.-smoothstep(.27,1.,size.x+size.y);
     float metal=1.-smoothstep(.028,.066+size.x*.28,abs(fract(wu+.5)-.5));
     float flr=1.-smoothstep(.046,.088+size.y*.41,abs(fract(hu+.5)-.5));
     vec2 motif=abs(fract(vec2(wu*.5+hu*1.42,wu*.5-hu*1.42)+.5)-.5);
     float mesh=1.-smoothstep(.028,.062+min(size.x+size.y,.55)*.52,min(motif.x,motif.y));
     float lightedge=pow(1.-nv,2.);
     vec3 frost=vec3(.778,.84,.875);
     vec3 bkg=mix(vec3(.31,.394,.444),vec3(.65,.754,.812),smoothstep(-.56,.73,ref.y));
     bkg*=.64+.29*sh*nl+.17*l;
     bkg=mix(bkg,frost,.06+edgeFade*(.29*metal+.27*mesh));
     bkg=bkg*(1.-.28*flr*mix(.47,1.,edgeFade))+.11*lightedge;
     vec3 prism=.086*vec3(1.,.88,.63)*pow(max(0.,dot(ref,sun)),51.);
     c=mix(c,bkg+prism,.889*cycle.x);
     if(cycle.z>.025){
       float y=(floor(pos.y*1.22)+.5)/1.22,x=floor(pos.z*1.35+.52*pos.x)*.741;
       float r=clock*.53;
       float wave=sin(.038*y+.055*x+r+.48*sin(.053*y-r*1.6));
       float s=1.-smoothstep(.06,.45,abs(wave));
       float river=.5+.5*sin(.047*y+.019*x+r*1.51);
       float petal=pow(max(0.,cos(.154*y+.04*x-r)*cos(.049*x+r)),6.);
       vec3 ember=mix(vec3(.75,.081,.058),vec3(.994,.381,.075),river);
       vec3 jade=mix(vec3(.033,.087,.378),vec3(.102,.656,.892),river);
       float gold=smoothstep(.12,.56,sin(r*.32));
       vec3 paint=mix(jade,ember,gold)+s*(vec3(.34,.55,.588)-gold*vec3(.1,.06,.4))+.292*petal;
       c=mix(c*.64,paint*(1.-.16*edgeFade*mesh),cycle.z*.917*smoothstep(3.6,11.,pos.y));
     }
   }
   c=mix(wall,c,glass);
 }else if(id==226.&&tint.b<.798){
   vec2 p=fract(uv*vec2(5.,2.));
   float grill=min(1.,.34*length(fwidth(uv)*vec2(5.,2.)));
   float rim=mix(smoothstep(.019,.081,min(p.x,1.-p.x)),.86,grill);
   float fade=smoothstep(.022,.454,p.y)*(1.-smoothstep(.784,1.,p.y));
   vec3 sun=mix(base,vec3(.795,.394,.256),.48)+.145*pow(1.-nv,3.);
   vec3 lit=tint*vec3(1.41,1.24,.985)*(.81+.31*fade);
   c=mix(sun,lit,cycle.z)*(.801+.23*rim)+.096*fade;
 }else if(id==224.||id==225.||id==226.||id==236.||id==227.){
   bool terrace=id==226.,pylon=id==227.;
   if(id>225.)c=mix(c,base,pylon?.242:terrace?.174:.406);
   if(cycle.z>.001)c+=.74*windowExposure(cycle.z)*windowGlow(id,uv,meta.yz,pos,n,al.a,dist);
  }else if(id==401.){
    if(meta.x>401.14){
      float ridge=pow(1.-nv,2.);
      vec3 halo=mix(vec3(.683,.785,.91),vec3(1.,.590,.198),cycle.z);
      float pearl=clamp(.775+al.b*.39-abs(n.z)*.219,.24,1.);
      c=mix(c,halo*pearl,.143+ridge*.259+cycle.z*.45)+.079*glint;
      if(!gl_FrontFacing)c=mix(c,vec3(.97,.748,.456),.159+cycle.z*.104);
    }else{
       vec3 steel=mix(vec3(.603,.695,.779),vec3(.13,.53,.824),cycle.z);
       c=mix(c,steel*(.83+abs(n.x)*.112+.05*al.b),.418+.20*cycle.z);
       c+=cycle.z*base*vec3(.186,.51,.785);
    }
  }
 else if(id==181.){
   vec2 q=st-.5;
   float k=max(.0031,fwidth(st.x)*.76);
   float w=0.;
   for(int i=0;i<2;i++){
     float a=dialTime*(i==0?.523598776:6.28318531);
     vec2 hand=vec2(sin(a),cos(a));
     float along=clamp(dot(q,hand),-.046,i==1?.318:.234);
     w=max(w,1.-smoothstep(i==0?.014:.01,(i==0?.014:.01)+k,length(q-hand*along)));
   }
   c=mix(mix(c,base*vec3(1.,.958,.878),.68+.32*cycle.z),vec3(.126,.115,.133),w);
 }else if(id==48.&&meta.x>48.435&&meta.x<48.445){
    bool top=st.y>1.; vec2 q=st-vec2(.5,1.5);float r=length(q)*2.;
    float u=top?atan(q.y,q.x)*.15915494+.5:st.x,h=top?1.:st.y;
    float rib=abs(fract(u*(top?8.:16.)+.5)-.5);
    float seam=1.-smoothstep(.007,.022+.0015*min(dist,57.),rib);
    float rope=abs(fract(16.*u+1.15*h+.5)-.5);
    float web=1.-smoothstep(.005,.023,rope);
    float rim=top?smoothstep(.959,.991,r):smoothstep(.982,.991,h);
    float spiral=sin(u*50.2655+h*5.+clock*.73);
    vec3 uplight=mix(vec3(1.41,1.18,.837),vec3(.788,.69,.603),sqrt(h));
    if(top)uplight=mix(vec3(.612,.463,.361),vec3(.857,.691,.509),r);
    uplight+=vec3(.069,.092,.117)*spiral*spiral*(.46+h*.54);
    c=mix(mix(c,tint,.5),uplight,cycle.z);
    c+=vec3(.124,.1,.064)*web*cycle.z;
    c=mix(c,vec3(.24,.224,.19),clamp(rim*.861+seam*(top?.671:.22),0.,1.));
 }else if(id==48.&&meta.x>=48.36&&meta.x<48.4){
     float across=st.x*65.+dot(pos.xz,vec2(3.743,1.462));
     float top=step(.7,n.y);
     float lane=mix(st.y*3.17,(st.y+st.x)*4.,top);
     float speed=clock*(1.75+.852*top);
     float width=max(fwidth(across),fwidth(lane));
     float rip=mix(noise(vec2(across,lane+speed*2.)),.5,smoothstep(.36,1.53,width));
     float frizz=mix(noise(vec2(across*2.+.34*rip,2.*lane+speed*7.)),.5,smoothstep(.18,.74,width));
     float glisten=smoothstep(.53,.89,frizz*.56+rip*.65);
     vec3 lamp=mix(vec3(1.,.907,.746),vec3(.724,.954,1.),cycle.x);
     vec3 bed=tint*(.48+.367*cycle.x+.061*sin(pos.y*8.))*(.842+.3*rip);
     c=mix(bed,lamp,.388*glisten+.154*pow(1.-nv,2.));
     float lace=1.-smoothstep(.0,.179,min(st.y,1.-st.y));
     c+=lamp*(.295*lace+.081)*(.421+frizz);
   }else if(id==48.&&meta.x>=48.12&&meta.x<48.36){
    if(meta.x<48.2&&n.y>.73){
        vec2 pts=abs(fract(st*vec2(7.,5.))-.5);
        float lines=1.-smoothstep(.477,.504,max(pts.x,pts.y));
        float grain=noise(pos.xz*.66+3.*noise(pos.xz*1.47)),marble=smoothstep(.378,.493,grain)*(1.-smoothstep(.49,.524,grain));
        c=mix(c,base*vec3(1.091,.984,.94),.613);
        c*=.804+.186*lines+.035*grain+.094*marble;
        vec2 q=pos.xz+ref.xz*clamp(3.57/max(.103,ref.y),1.,18.);
        float gloss=pow(1.-nv,2.);
        float w=abs(cos(q.x*.976)*cos(q.y*.976));
        c+=(vec3(.331,.298,.245)*smoothstep(.863,.996,w)+vec3(.15,.15,.155))*gloss;
    }else{c=mix(c,base*vec3(.943,.917,.881),.617);c+=.107*pow(1.-nv,2.);}
  }else if(id==268.&&pos.y<-.1&&n.y>.75){
   float lamp=1.-smoothstep(.0,7.8,abs(mod(pos.z+8.,16.)-8.));
   c+=base*vec3(.35,.398,.47)*smoothstep(1.,6.,-pos.y)*(.6+.4*lamp);
 }else if(id==7.){
   c=meta.x>7.416&&meta.x<7.446?mix(c,tint*1.119+.049,cycle.z):base*1.16+.07;
 }else if(id==615.||id==625.||id==669.||id==670.){
   // Reflections shift with the viewpoint while office lights stay pinned.
   c+=cycle.x*mix(vec3(.08,.104,.118),vec3(.204,.293,.327),smoothstep(-.31,.47,ref.y))*(.33+.7*pow(1.-nv,2.));
 }else if(id==665.||id==666.){
   c+=base*cycle.x*.027;
 }else if(id==617.||id==624.){
   c=mix(c,base,.096+.128*cycle.x);
 }else if(id==5.||id==4.){
   c+=vec3(.17,.192,.21)*pow(1.-nv,3.)+sh*glint*.62;
   if(abs(n.y)<.3&&id==5.){c*=.91+.14*st.y;c+=.081*smoothstep(.895,.956,st.y);}
 }else if(id>=80.&&id<260.||id>=300.&&(id<362.||id>364.)&&id!=381.&&id!=399.&&id!=400.&&id!=401.&&id!=407.&&id!=412.&&id!=413.&&id!=436.&&id!=437.&&id!=453.&&id!=454.&&id!=455.&&id!=456.&&id!=375.&&id!=376.&&(id<390.||id>393.)){c=mix(c,base,(id>=128.&&id<=154.?mix(.73,.56,cycle.x):.56));}else if(id>=24.&&id<48.){c=mix(c,base,.26);}
 if(id==52.&&dist<189.){
    // Break sheets of uniform green into flat clusters, avoiding sparkle at distance.
    vec2 p=pos.xz+vec2(.714,-.894)*pos.y;
    float pixel=max(fwidth(p.x),fwidth(p.y));
    float detail=mix(hash(floor(p*5.73)),.5,smoothstep(.042,.231,pixel));
    float clump=mix(hash(floor(p*2.01)),.5,smoothstep(.137,.593,pixel));
    float edgeLight=clamp(n.y*.55+.52,0.,1.);
    float lightness=clamp(.227*detail+.342*clump+.433*edgeLight,0.,1.);
    float weight=1.-smoothstep(95.,182.,dist);
    c*=1.+weight*(lightness-.478)*.483;
    c+=weight*vec3(.086,.074,.013)*smoothstep(.653,.795,lightness)*cycle.x;
 }
 if(id==362.){float edge=smoothstep(.859,.95,al.a)*(.67+.33*smoothstep(0.,55.,pos.y));c+=edge*vec3(.763,.558,.393)*(.14*cycle.x+.155*cycle.y+.39*cycle.z);}
 if(id!=1.&&id!=2.&&id!=61.)c*=.958+.042*smoothstep(.0,.025,min(e.x,e.y));
 vec3 v1=pos-fire.xyz;vec3 v2=pos-blue.xyz;
 c+=vec3(1.,.48,.16)*fire.w/(1.+dot(v1,v1)*.18)+vec3(.02,.54,1.)*blue.w/(1.+dot(v2,v2)*.24);
 float fog=cityAir(dist);
 vec3 haze=hazeColor(rd);
 c=(c-.42)*1.071+.423;c=mix(c,haze,fog);
 if(turf>0.)c=mix(c,litTurf(pos,n,turfPixel,sunlit,lam,dist,haze),turf);
 c=underwater(c,pos,rd,dist,clock);
 if(id==60.)c=vec3(.015,.032,.067)+vec3(.1,.8,1.)*pow(1.-nv,3.);
 gl_FragColor=vec4(c,1.);
}`});
