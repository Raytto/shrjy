 // The eastern range is scenery, just like the western snow peaks. Start
 // at the exact playable edge and fan successive contours out over the
 // horizon. No new driveable ground or invisible barriers are needed.
 let eastern=null,eastView=false,eastFaces=0;
 const easternFS=sampleShadow+glnoise+`
    varying vec3 p,vn;
    void main(){
       if(p.z>18880.&&p.y<.008)discard;
       vec3 delta=p-cameraPosition;
       float d=max(.02,length(delta)),beyond=max(p.x-${horizonEast.toFixed(1)},0.);
       vec3 rd=delta/d,n=normalize(vn);
       vec2 q=p.xz+.39*p.y;
       float footprint=max(length(dFdx(q)),length(dFdy(q)));
       float fine=mix(fb(q*.237),.5,smoothstep(.48,3.1,footprint)),fold=fb(q*.022);
       float groves=noise(q*.008+vec2(5.13,3.09));
       vec3 leaf=mix(vec3(.09,.208,.158),vec3(.32,.52,.229),.63*fold+.5*fine);
       leaf=mix(leaf,vec3(.51,.58,.261),smoothstep(.54,.91,fold)*.8);
       vec3 stone=mix(vec3(.251,.256,.223),vec3(.604,.552,.395),.44*fine+.63*fold);
       vec3 land=mix(stone,leaf,smoothstep(.55,.91,n.y+.17*(fold-.48)));
       float forest=smoothstep(34.,427.,beyond);
       vec3 wooded=mix(vec3(.056,.156,.168),vec3(.228,.377,.262),.58*groves+.42*fold);
       float line=smoothstep(.57,.89,n.y+.22*(groves-.5));
       land=mix(land,wooded,forest*(.38+.46*line));
       float spine=smoothstep(.2,.83,(fold+groves)*.5)*forest;
       land*=.946+.103*spine+.054*(1.-forest);
       float light=max(0.,dot(n,sun));
       float sh=d<172.?mix(shadow(p,n),1.,smoothstep(117.,172.,d)):1.;
       vec3 c=land*(ambientColor()*(.53+.29*n.y)+sunColor()*light*sh);
       vec3 haze=hazeColor(rd);
       float air=cityAir(d);
       float mist=1.-smoothstep(12.,224.,abs(p.y-248.-beyond*.061-63.*(groves-.5)));
       air+=forest*mist*.14*(1.-air)+.095*forest*(1.-air);
       air-=.19*forest*air*(1.-air)*smoothstep(305.,971.,p.y);
       c=mix(c,haze,air);
       c=mix(c,vec3(.041,.307,.361)*(.57+.39*cycle.x),smoothstep(.02,.9,immersion.x));
       gl_FragColor=vec4(c,1.);
    }`;
