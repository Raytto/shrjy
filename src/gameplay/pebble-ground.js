// The city's metre-scale texture reads as large pixels from a crouch.
// Scatter a single small mesh at the site, leaving the picking area clear.
// A private seed keeps the street's deterministic random sequence intact.
function pebbleGround(site,world){
 let seed=(Math.floor(site.x*71)^Math.floor(site.z*4471))>>>0;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const pos=[],colors=[],col=new T.Color(),rubble=site.rubble;
 function tri(a,b,c,tone,shade=.7){
    pos.push(...a,...b,...c);col.setHex(tone);
    const {r,g,b:blue}=col;
    colors.push(r*shade,g*shade,blue*shade,r*shade,g*shade,blue*shade,r,g,blue)
 }
 const tint=rubble?[0x887e72,0xb1a090,0xa49589,0x827461,0x66605f]:[0x94a853,0x7f9c42,0xb4c765,0x758f3e,0xaabe60];
 for(let j=0;j<2650;j++){
   const x=(rand()-.5)*2.65,z=.52-rand()*2.01;
   const clear=x*x/.174+z*z/.09<1;
   const blend=clear?.23:.65+rand()*.6;
   const m=.004+rand()*.007,col=tint[floor(rand()*5)];
   tri([x-.012,0,z],[x,.0001,z-.004],[x+.007,0,z+.008],col,.6);
   if(rubble){
     if(clear||rand()<.44)continue;
     const L=m*blend,u=[x-L,0,z-L],v=[x+L,0,z-L*.6],w=[x+.7*L,0,z+L],q=[x-.51*L,L*.68,z];
     tri(u,v,q,col,.58);tri(v,w,q,col,.77);tri(w,u,q,col,.4);
     continue
   }
   for(let i=0;i<4;i++){
     const dx=(rand()-.5)*.024,dz=(rand()-.5)*.014;
     const h=(.011+.015*rand())*blend;
     tri([x+dx*.4-m*.32,0,z+dz*.52],[x+dx*.4+m*.32,0,z+dz*.38],
         [x+dx+.002,h,z+dz],col,.48)
   }
 }
 // Tiny buttercups are part of the verge, never potential pickup targets.
 if(!rubble)for(const [x,z] of [[-.508,-.319],[.52,.091],[-.475,.16],[.372,-.41],[-.191,-.582]]){
   for(let j=0;j<4;j++){
     const X=x+rand()*.097,Z=z-rand()*.065,h=.016+.015*rand();
     tri([X-.0013,0,Z],[X+.0013,0,Z],[X,h,Z],0x6f8b29);
     for(let i=0;i<5;i++){
       const a=i*TAU/5;
       tri([X,h,Z],[X+.009*cos(a-.37),h+.003,Z+.009*sin(a-.37)],[X+.009*cos(a+.37),h+.003,Z+.009*sin(a+.37)],0xffdb70,.75);
     }
   }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.BufferAttribute(new Float32Array(pos),3));
 geo.setAttribute('color',new T.BufferAttribute(new Float32Array(colors),3));
 const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.75,depthWrite:false}));
 mesh.renderOrder=-1;world.add(mesh)
}
