 // A single material uses the same sun, atmosphere and debris lights as the city.
 let material=null;
 const tunnelSight={value:0};
 function layer(){
  if(material)return material;
  material=new T.ShaderMaterial({uniforms:{...uniforms,tunnelSight},vertexShader:`
    attribute vec4 land;
    varying vec3 p,nn;
    varying vec4 k;
    void main(){
      p=position; nn=normal; k=land;
      gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
    }`,
   fragmentShader:sampleShadow+glnoise+foothillBlend+`
    uniform sampler2D channelMask;uniform float tunnelSight;
    uniform float clock;uniform vec4 fire,blue; varying vec3 p,nn; varying vec4 k;
    float lineAt(float x,float c,float w){
      float a=clamp(.57*fwidth(x),.006,1.4);
      return (1.-smoothstep(w-a,w+a,abs(x-c)))*min(1.,1.45*w/a);
    }
    void main(){
      // Preserve the bed for swimmers above the bore. Underneath, the
      // road liner replaces both the bed and the old map-edge rock wall.
      if(p.y<-.02&&p.z< -1780.&&p.x> -570.){
        vec2 uv=vec2((p.x+2120.)/3200.,1.-(p.z+4880.)/6760.);
        vec3 mask=texture2D(channelMask,uv).rgb;
        if(mask.b>.38&&(tunnelSight>.5||mask.r<.5))discard;
      }
      vec3 eye=p-cameraPosition;float dist=length(eye);eye/=max(.001,dist);
      vec3 n=normalize(nn);float mat=floor(k.x+.5);
      float depth=max(0.,k.y);
      // Grass, exposed rock and scree follow the actual slope. Filter
      // the smallest flecks before they collapse into a moving pixel.
      vec2 at=p.xz+vec2(.49,-.34)*p.y;
      float span=max(length(dFdx(at)),length(dFdy(at)));
      float grain=mix(noise(at*4.6),.5,smoothstep(.044,.233,span));
      float tile=mix(fb(at*.41),.48,smoothstep(.21,2.24,span));
      float group=noise(p.xz*.026);
      float alt=p.y+9.*(group-.5)+3.5*(tile-.5);
      float fine=1.-smoothstep(33.,130.,dist);
      float slope=length(n.xz);
      float cliffs=smoothstep(.41,.84,slope+.151*(tile-.5));
      vec3 stone=mix(vec3(.34,.385,.39),vec3(.60,.577,.535),tile*.66+.27*group);
      stone*=.893+.121*noise(at*.063+vec2(.019,.294)*p.y);
      vec3 soil=mix(vec3(.468,.308,.211),vec3(.708,.55,.327),tile);
      vec3 grass=mix(vec3(.263,.474,.296),vec3(.617,.703,.302),group*.77+.21*tile);
      grass=mix(grass,vec3(.204,.427,.299),smoothstep(.23,.7,noise(p.xz*.047))*.62);
      // Accumulation starts in sheltered gullies before extending over the high ridges.
      // Only the exposed skin is snowy. Cutting through it reveals blue-grey rock.
      float drift=noise(p.xz*.097);
      float ledge=noise(p.xz*.019+vec2(4.89,2.31));
      float shelter=noise(vec2(p.x*.046+p.z*.021,p.z*.023+p.y*.041));
      float snowH=alt+(drift-.5)*7.4+(ledge-.52)*21.+(shelter-.46)*12.;
      float loopZone=1.-smoothstep(81.,254.,length((p.xz-vec2(${seam-197}.,-1341.))*vec2(1.17,.91)));
      float snow=smoothstep(101.-34.*loopZone,143.-59.*loopZone,snowH);
      float rockFace=smoothstep(.45,.945,slope)*smoothstep(69.,107.,alt);
      snow*=1.-rockFace*clamp(.198+.945*shelter-.266*drift,.13,.92);
      float scallop=smoothstep(.33,.72,shelter+.12*(tile-.42));
      stone=mix(stone,vec3(.244,.307,.363)+.184*ledge,smoothstep(50.,115.,alt)*(.58+.32*scallop));
      vec3 ice=mix(vec3(.677,.804,.929),vec3(.992,.99,.993),.22+.43*drift+.21*ledge+.115*tile);
      ice+=vec3(.035,.021,.001)*max(0.,n.z*.45+n.x*.95);
      vec3 meadow=mix(grass,stone,smoothstep(69.-12.*loopZone,112.-38.*loopZone,alt)*.882);
      meadow=mix(meadow,ice,snow);
      float toe=max(0.,${seam}.-p.x);
      vec3 bank=mix(soil,stone,max(smoothstep(67.-6.*loopZone,104.-29.*loopZone,alt),.75*smoothstep(.55,1.,slope)));
      bank=mix(bank,ice*vec3(.91,.964,1.),snow*(1.-.45*smoothstep(.83,.98,slope)));
      vec3 raw=mix(meadow,bank*vec3(.87,.885,.927),cliffs);
      float mark=0.,asphalt=0.;
      if(mat==6.||mat==3.){
        float cap=smoothstep(.16,.23,depth+.09*grain);
        raw=mix(grass*.91,soil,cap);
        raw=mix(raw,stone,smoothstep(1.75,2.8,depth+.67*tile));
        if(alt>57.)raw=mix(raw,mix(stone,soil,.12),smoothstep(57.,71.,alt));
        if(p.y<-.5)raw=mix(stone,soil,.13);
        float driftDepth=1.72+.97*drift+.43*tile;
        float crust=(1.-smoothstep(.33,driftDepth,depth))*snow;
        raw=mix(raw,ice*vec3(.904,.985,1.048),crust);
        raw*=.915+.085*smoothstep(0.,.05,fract(p.y+.003));
        raw*=mat==3.?.65:1.;
      }else if(mat==5.){
        raw=vec3(.25,.256,.29)*(.78+.25*tile);
      }else if(mat==10.){
        raw=mix(vec3(.71,.592,.391),vec3(.865,.83,.602),.318*tile+.554*grain+.214*noise(p.xz*3.));
      }else if(mat==7.){
        raw=mix(vec3(.68,.625,.458),vec3(.76,.72,.549),tile);
      }else if(mat==2.||mat==8.){
        // Yellow hatching at the construction stop. A heli pad at the observation point.
        vec2 u=p.xz-vec2(${start.x},${start.z});
        float x=u.x,z=u.y;
        vec3 yellow=vec3(1.,.758,.188);
        raw=vec3(.37,.393,.413)+vec3((grain-.5)*.113);
        if(mat==2.){
          float hazard=max(lineAt(abs(x),14.4,.19),lineAt(z,9.,.19));
          float w=clamp(.19*fwidth(x+z),.006,.5);
          float stripe=1.-smoothstep(.23-w,.23+w,abs(fract((x+z)*.35)-.77));
          hazard=max(hazard,step(7.4,z)*mix(stripe,.46,smoothstep(.16,.47,w)));
          raw=mix(raw,yellow,hazard);
          mark=max(lineAt(z,6.,.08),step(1.,z)*step(z,6.)*lineAt(fract((x+.2)/3.15),.5,.027));
        }else{
          u=p.xz-vec2(${summit.x},${summit.z});
          raw=mix(vec3(.329,.354,.402),vec3(.56,.539,.488),step(15.5,length(u)));
          raw+=vec3((grain-.5)*.118);
          vec2 h=u-vec2(4.,-4.);
          float radius=length(h);
          float pad=max(lineAt(radius,6.3,.23),lineAt(radius,6.96,.092));
          float logo=max(lineAt(abs(h.x),1.73,.46)*step(abs(h.y),3.),lineAt(h.y,0.,.36)*step(abs(h.x),1.75));
          raw=mix(raw,yellow,pad);
          mark=logo;
          if(abs(u.x)<10.5&&u.y>7.&&u.y<13.)mark=max(mark,max(lineAt(u.y,12.64,.09),lineAt(fract((u.x+1.75)/3.5),.5,.026)));
        }
        raw=mix(raw,vec3(.965,.963,.9),mark);
      }else if(mat==9.){
        float u=k.w,v=k.z;
        raw=vec3(.327,.363,.394)+vec3((grain-.5)*.088);
        float stripe=0.;
        for(int i=0;i<4;i++)stripe=max(stripe,lineAt(u,-7.2+3.3*float(i),.083));
        stripe*=step(10.56,v)*step(v,15.4);
        raw=mix(raw,vec3(.976,.939,.823),stripe);
        raw=mix(raw,vec3(.989,.726,.262),lineAt(v,15.43,.181));
        if(v>15.71){
          vec2 board=floor(vec2(.49*u,v*2.4));
          vec3 wood=mix(vec3(.445,.298,.213),vec3(.742,.548,.347),.49*hash(board)+.32*tile+.18*grain);
          raw=wood*(.847+.153*smoothstep(.0,.08,fract(v*2.4)));
        }
      }else if(mat==1.||mat==4.){
        float w=abs(k.z),s=k.w;
        float side=smoothstep(5.3,5.58,w);
        vec3 road=vec3(.27,.306,.344)+(.073*grain+.049*noise(p.xz*.42))*fine;
        road*=.95+.05*smoothstep(.25,1.,abs(abs(w-2.63)-.97));
        float middle=lineAt(w,.198,.081);
        float stripe=lineAt(w,5.16,.094);
        float along=clamp(fwidth(s)*.16,.006,.51);
        float dash=1.-smoothstep(.305-along,.305+along,abs(fract(s*.31-.195)-.5));
        float edge=lineAt(w,5.91,.372)*mix(dash,.61,smoothstep(.23,.48,along));
        road=mix(road,vec3(1.,.728,.211),middle);
        road=mix(road,vec3(.965,.954,.915),stripe);
        vec3 rim=mix(vec3(.78,.73,.62),vec3(.24,.31,.353),edge);
        road=mix(road,rim,side);
        road=mix(road,ice,smoothstep(5.72,6.21,w)*smoothstep(65.,77.,snowH)*.77);
        float across=abs(w-2.71);
        float arrow=smoothstep(.26,.56,fine);
        float at=mod((k.z>0.?s:-s)+2.8,41.)-4.;
        arrow*=max(step(abs(at),1.36)*lineAt(across,0.,.136),step(across,1.)*lineAt(at+1.18*across,1.36,.22));
        road=mix(road,vec3(.961,.94,.847),arrow);
        asphalt=1.-smoothstep(6.23,6.45,w);
        raw=mix(raw,road,asphalt);
      }
      float exposed=mat==6.?mix(.86,1.,smoothstep(0.,1.,fract(p.y*.5+.151))):1.;
      raw*=1.+(.069*(grain-.5)+.071*(tile-.5))*fine;
      float verge=p.x<=${seam}.&&(mat==0.||mat==1.)?turfWeight(p,min(toe,min(p.x+${-minX}.,p.z+${-CDTerrain.westJoin}.)),151.)*(1.-asphalt)*(1.-cliffs):0.;
      float shadowAmount=max(verge,1.-smoothstep(163.,218.,dist));
      float sh=shadowAmount>0.?mix(1.,shadow(p,n),shadowAmount):1.;
      float nl=max(0.,dot(sun,n))*sh;
      float light=.729+.19*n.y+.059*n.z;
      float ambient=mix(1.,.77,smoothstep(2.,6.,depth));
      vec3 c=raw*(ambientColor()*light+sunColor()*nl+cityLight(p))*ambient*exposed+cityLight(p)*.081;
      vec3 f=p-fire.xyz,b=p-blue.xyz;
      c+=vec3(1.,.48,.16)*fire.w/(1.+dot(f,f)*.18)+vec3(.02,.54,1.)*blue.w/(1.+dot(b,b)*.24);
      float mass=smoothstep(5.,80.,p.y);
      float fog=cityAir(dist*(1.-.07*mass));
      c=mix(c,c*vec3(.868,.942,1.01)+vec3(.019,.031,.041)*cycle.x,smoothstep(60.,210.,dist)*.74);
      vec3 haze=hazeColor(eye);
      float alpine=smoothstep(73.,131.,p.y)*smoothstep(184.,798.,dist);
      c=mix(c,c*vec3(1.147,1.067,1.018)+.126*cycle.x,alpine*.624);
      float shale=smoothstep(62.,139.,p.y)*smoothstep(.173,.937,slope);
      c+=shale*vec3(.031,.024,.015)*cycle.x*(2.13*shelter-1.);
      vec3 resultColor=mix((c-.42)*1.054+.423,haze,fog);
      if(verge>0.)resultColor=mix(resultColor,litTurf(p,n,span,nl,cityLight(p),dist,haze),verge);
      gl_FragColor=vec4(underwater(resultColor,p,eye,dist,clock),1.);
    }`});
  return material
 }
