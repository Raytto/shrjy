 const material=new T.ShaderMaterial({uniforms,side:T.DoubleSide,
   vertexShader:`attribute vec3 routeData;attribute vec2 slope;
    varying vec3 surface,grade,vNormalH;
    void main(){
      surface=position;grade=routeData;
      vNormalH=vec3(slope.x,sqrt(max(0.,1.-dot(slope,slope))),slope.y);
      gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*(position-cameraPosition),1.);
    }`,
   fragmentShader:sampleShadow+glnoise+foothillBlend+`
    varying vec3 surface,grade,vNormalH;uniform float clock;
    float paintBand(float d,float halfWidth,float aa){
       return (1.-smoothstep(halfWidth-aa,halfWidth+aa,abs(d)))*min(1.,halfWidth*1.45/aa);
    }
    float repeatBand(float s,float center,float radius,float aa){
       float cov=1.-smoothstep(radius-aa,radius+aa,abs(fract(s-center+.5)-.5));
       return mix(cov,radius*2.,smoothstep(.15,.48,aa));
    }
    void main(){
      vec3 n=normalize(vNormalH);
      vec3 delta=surface-cameraPosition;
      float d=length(delta);vec3 rd=delta/max(d,.001);
      vec2 p=surface.xz+.39*surface.y;
      float span=max(length(dFdx(p)),length(dFdy(p)));
      float needle=mix(fb(p*.237),.5,smoothstep(.48,3.1,span)),fold=fb(p*.022);
      float field=smoothstep(.55,.91,n.y+.17*(fold-.48));
      vec3 grove=mix(vec3(.09,.208,.158),vec3(.32,.52,.229),.63*fold+.5*needle);
      vec3 grass=mix(grove,vec3(.51,.58,.261),smoothstep(.54,.91,fold)*.8);
      vec3 shale=mix(vec3(.251,.256,.223),vec3(.604,.552,.395),.44*needle+.63*fold);
      vec3 al=mix(shale,grass,field);
      // The inland ridge has four neighbours, including two beyond the
      // old district limits. All four meet the same turf as CDTerrain.
      vec2 apron=min(surface.xz-vec2(${foot}.,${CDTerrain.ridgeNorth}.),
                     vec2(${crestX}.,${CDTerrain.ridgeSouth}.)-surface.xz);
      float toe=min(apron.x,apron.y);
      float s=grade.y,edge=max(abs(grade.x),grade.z-.95);
      float width=7.+8.*max(1.-smoothstep(94.,123.,s),smoothstep(roadLength-127.,roadLength-98.,s));
      width=mix(4.,width,smoothstep(1.,37.,s));
      // Orchard rows follow the relief. Vary the plots with the same broad
      // noise as the foothill seam. Fade the rows before they alias in the
      // distance, and leave the road, pull-offs and compound slopes clear.
      float plotNoise=noise(surface.xz*.009);
      float contour=surface.y*.378+.81*fold+.67*plotNoise+dot(surface.xz,vec2(.008,.004));
      float rowAA=max(.043,fwidth(contour)*.67);
      if(edge>width+7.&&d<620.&&n.y>.86&&n.y<.999){
         float orchard=smoothstep(.42,.78,plotNoise+.42*(fold-.5));
         orchard*=.37+.63*smoothstep(.22,.74,needle+.16*fold);
         orchard*=smoothstep(.86,.94,n.y)*(1.-smoothstep(.984,.999,n.y));
         orchard*=smoothstep(width+7.,width+24.,edge)*(1.-smoothstep(280.,620.,d));
         float row=repeatBand(contour,.31,.207,rowAA);
         vec3 leaves=mix(vec3(.43,.488,.226),vec3(.165,.336,.14),row);
         al=mix(al,leaves*(.84+.26*needle+.09*fold),orchard*.36);
      }
      float aa=clamp(fwidth(grade.x)*.55,.019,5.),along=max(.015,fwidth(s)*.56);
      // Beyond either endpoint the unsigned distance closes the pavement.
      if(grade.z<20.){
         if(s<.1||s>roadLength-.1)edge=grade.z;
         float t=paintBand(edge,width,max(.115,aa));
         vec3 asphalt=vec3(.218,.239,.256)*(.85+.26*needle+.143*(noise(p*5.)-.5)*(1.-smoothstep(.047,.24,span)));
         float fleck=paintBand(edge-width+.46,.105,aa);
         float line=paintBand(edge,.12,aa)*repeatBand(s/8.,.72,.28,along/8.);
         float tick=paintBand(edge-width+.04,.218,aa);
         vec3 curb=mix(vec3(.974,.925,.808),vec3(.88,.241,.099),repeatBand(s/5.,.75,.25,along/5.));
         asphalt=mix(asphalt,vec3(.966,.914,.772),fleck);
         asphalt=mix(asphalt,vec3(1.,.692,.128),line);
         asphalt=mix(asphalt,curb,tick);
         if(grade.x< -5.1&&abs(s-3778.6)<4.2){
            float hatch=repeatBand((s+grade.x*.58)/1.25,.5,.15,along);
            asphalt=mix(asphalt,vec3(.984,.701,.18),hatch*smoothstep(5.1,5.4,edge));
         }
         al=mix(mix(al,shale,1.-smoothstep(width+.25,width+2.,edge)),asphalt,t);
      }
      // Shanquan pull-off, set behind the safety barrier. Local paving
      // and the timber walkway follow the same terrace as the collision grid.
      if(distance(surface.xz,vec2(21888.,-1434.))<15.&&edge>7.6){
         vec2 q=surface.xz-vec2(21888.,-1434.);
         vec2 walk=vec2(.835*q.x+.55*q.y,-.55*q.x+.835*q.y);
         float panel=max(abs(q.x)-6.54,abs(q.y)-5.);
         float link=max(abs(walk.y)-1.02,abs(walk.x-6.)-6.);
         float band=min(panel,link);
         float plank=repeatBand(q.y/.32,.5,.445,span/.32);
         float slat=repeatBand(walk.x/.34,.5,.45,span/.34);
         vec3 deck=mix(vec3(.18,.098,.068),vec3(.53,.365,.235),(panel<0.?plank:slat)*.87+.13*needle);
         float crisp=clamp(span,.014,.16);
         deck=mix(deck,vec3(.59,.542,.443),smoothstep(-.32-crisp,-.32+crisp,band));
         al=mix(al,deck,1.-smoothstep(-crisp,crisp,band));
      }
      float light=max(0.,dot(n,sun));
      float fadeWidth=151.+58.*plotNoise;
      float blend=(1.-smoothstep(1.,fadeWidth,toe))*smoothstep(width+.25,width+2.,grade.z);
      float shadowAmount=max(blend,1.-smoothstep(117.,172.,d));
      float sh=shadowAmount>0.?mix(1.,shadow(surface,n),shadowAmount):1.;
      vec3 c=al*(ambientColor()*(.53+.29*n.y)+sunColor()*light*sh);
      vec3 mist=hazeColor(rd);
      c=mix(c,mist,cityAir(d));
      if(blend>0.)c=mix(c,litTurf(surface,n,span,light*sh,cityLight(surface),d,mist),blend);
      gl_FragColor=vec4(underwater(c,surface,rd,d,clock),1.);
    }`
 });
