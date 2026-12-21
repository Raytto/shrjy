// Share actual lit turf on both sides of the join. Extending a single
// border texel onto the hills used to drag paths and driveways sideways.
const foothillBlend=`
 float turfWeight(vec3 p,float offset,float reach){
    if(offset>reach||p.z>1880.||p.z< -4880.)return 0.;
    return 1.-smoothstep(1.,reach*(.64+.36*noise(p.xz*.029)),offset);
 }
 vec3 litTurf(vec3 p,vec3 normal,float footprint,float sunlit,vec3 lamps,float d,vec3 haze){
    vec2 at=p.xz;
    float patchiness=noise(at*.073)-.5;
    float textureGain=1.+.102*patchiness+.089*(noise(at*.71)-.5)*(1.-smoothstep(.34,1.42,footprint));
    if(footprint<.35)textureGain+=.174*(noise(at*6.11)-.5)*(1.-smoothstep(.07,.35,footprint));
    vec3 turf=mix(vec3(.516,.655,.386),vec3(.671,.759,.469),noise(at*.021))*textureGain;
    vec3 sunlitTurf=turf*(ambientColor()*(.751+.16*normal.y+.061*normal.z)+sunlit*sunColor()+lamps);
    vec3 c=(sunlitTurf+.065*sunlit*(.32+.68*cycle.x))*.744+lamps*.14;
    float fog=cityAir(d);
    return mix((c-.42)*1.071+.423,haze,fog);
 }
`;
