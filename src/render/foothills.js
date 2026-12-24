// Share actual lit turf on both sides of the join. Extending a single
// border texel onto the hills used to drag paths and driveways sideways.
// One bit per half-metre patch. The city material already uses all sixteen
// texture units on mobile. Keep the root mask in a small uniform array.
uniforms.lawnRoots={value:new Int32Array(32)};
uniforms.lawnOrigin={value:new T.Vector4()};
const foothillBlend=`
 uniform int lawnRoots[32];
 uniform vec4 lawnOrigin;
 float rootCell(ivec2 cell){
    return float((lawnRoots[cell.y]>>cell.x)&1);
 }
 float turfWeight(vec3 p,float offset,float reach){
    if(offset>reach||p.z>1880.||p.z< -4880.)return 0.;
    return 1.-smoothstep(1.,reach*(.64+.36*noise(p.xz*.029)),offset);
 }
 vec3 litTurf(vec3 p,vec3 normal,float footprint,float sunlit,vec3 lamps,float d,vec3 haze){
    vec2 at=p.xz;
    float patchiness=noise(at*.073)-.5;
    float textureGain=1.+.102*patchiness+.089*(noise(at*.71)-.5)*(1.-smoothstep(.34,1.42,footprint));
    if(footprint<.35)textureGain+=.174*(noise(at*6.11)-.5)*(1.-smoothstep(.07,.35,footprint));
    vec3 turf=mix(vec3(.491,.663,.205),vec3(.58,.736,.288),noise(at*.021))*textureGain;
    vec3 delta=abs(p-cameraPosition);
    float reach=max(max(delta.x,delta.z),1.5*delta.y);
    if(reach<7.){
      vec2 uv=clamp(at*2.-lawnOrigin.xy-.5,vec2(0.),vec2(30.999));
      ivec2 cell=ivec2(uv);
      vec2 t=smoothstep(vec2(.07),vec2(.93),fract(uv));
      float roots=mix(mix(rootCell(cell),rootCell(cell+ivec2(1,0)),t.x),
                      mix(rootCell(cell+ivec2(0,1)),rootCell(cell+ivec2(1)),t.x),t.y);
      float fleck=noise(at*8.4);
      float soil=roots*(.76+.24*smoothstep(.36,.68,fleck))*(1.-smoothstep(3.,7.,reach));
      turf=mix(turf,vec3(.686,.51,.257)*(.84+.27*fleck),soil);
    }
    vec3 sunlitTurf=turf*(ambientColor()*(.751+.16*normal.y+.061*normal.z)+sunlit*sunColor()+lamps);
    vec3 c=(sunlitTurf+.065*sunlit*(.32+.68*cycle.x))*.744+lamps*.14;
    float fog=cityAir(d);
    return mix((c-.42)*1.071+.423,haze,fog);
 }
`;
