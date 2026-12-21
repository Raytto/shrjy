// The local +Z face contains both the street entrance and the terrace.
// Only the top storey is furnished. The circulation core runs through
// the full building and uses the same collision masks as the street.
const oak=234,interior=235;
const graphite=0x263340,porcelain=0xeee8dc,steel=0x7f949d,sand=0xd1b077;
const styles={
 fuqin:     [0xad7659,0xd9ccb1,0x6a463d,0x5b716c,0x984c39],
 xiangnian: [0x486787,0xbecfd9,0x263f5d,0x324c72,0x325f79],
 yuanda:    [0x5d7183,0xeaeaea,0x2f4051,0x223d52,0x3d6868],
 yintai:    [0x32475c,0xe8cc93,0x313437,0x273c53,0x936447],
 parkc:     [0xc7d7de,0xe7f4f4,0x428884,0x335776,0x128b8c],
 xidun:     [0x5b758e,0xd6e3ef,0x293745,0x37618b,0xad7247],
 royal:     [0xc5ad89,0xe8d7b0,0x745b43,0x304050,0xa07032],
 luhu:      [0xf0d8bc,0xf3eddc,0xa05134,0x315466,0xc67448]
};
function tower(h){
 const {id,y,rise,floors,name}=h;
 const [face,edge,rib,window,accent]=styles[id];
 const old=id==='fuqin',lake=id==='luhu',office=id==='xiangnian'||id==='xidun',premium=id==='yintai'||id==='royal';
 const low=lobby+rise-.16,roof=y+3.45;
 // Building pad, recessed first-storey entrance and weather canopy.
 block(0,0,18.62,13.12,-.04,lobby,stone,paver);
 block(5.5,8.84,5.12,4.85,-.04,lobby,stone,paver);
 block(-3.45,0,11.02,12.64,lobby,low,rib,pane);
 block(2.08,4.25,.21,4.1,lobby,low,edge,interior);
 for(const s of [-1,1]){
   const x=5.5+2.19*s;
   block(x,6.18,2.28,.24,lobby,low,window,mirrorGlass);
   box(5.5+1.17*s,6.34,.22,.41,lobby,low,rib,bronze);
   box(5.5+1.17*s,6.56,.058,.027,lobby+.27,low-.46,lamp,light);
   block(5.5+2.34*s,7.56,.21,.21,lobby,low+.14,rib,bronze)
 }
 block(8.86,3.8,.18,5.02,lobby,low,edge,interior);
 block(5.5,6.95,6.72,2.7,low-.23,low+.12,rib);
 box(5.5,8.39,6.4,.14,low-.29,low-.224,lamp,whiteLight);
 box(5.5,8.37,6.2,.14,low-.228,low+.49,accent);
 sign(name,5.5,low+.13,8.462,5.32,.533,cream);
 box(-3.45,6.43,10.97,.32,low-.51,low+.28,rib);
 for(let i=-4;i<=4;i++)box(i*1.19-3.48,6.42,.15,.22,lobby,low-.5,edge);
 // Glazed shaft and stairwell form one vertical rib. The stair windows
 // stay open between the fins, so there is always a view from the landing.
 block(3.31,-2.09,2.53,8.7,lobby,y+3.23,rib,interior);
 block(6.69,-6.22,4.57,.24,lobby,roof,rib);
 block(4.57,-2.37,.16,7.61,lobby,y+3.27,edge,interior);
 hit(8.88,-2.4,.19,7.65,lobby,roof);
 for(let i=0;i<=5;i++){
   const z=-6.16+i*1.51;
   box(8.88,z,.31,.22,lobby,roof,edge);
   if(!old&&i%5===0)box(9.045,z,.052,.093,low,roof,lamp,light)
 }
 // Sealed intermediate floors. Never fill the stairwell with the LOD.
 block(-3.45,0,11.03,12.66,low,y-.09,face,old?0:office||premium?242:241);
 if(id==='yintai'){
   // The long north/south plan has a real second bay below the living
   // room, fully part of the building's structural and damage volumes.
   block(-15.52,0,13.19,12.72,-.04,y-.09,face,242);
   block(-15.58,0,13.28,12.89,roof-.29,roof,edge);
   for(let s of [-1,1]){
     for(let x=-21.82;x<-9;x+=2.07)box(x,s*6.37,.24,.31,lobby,y-.07,rib,bronze);
     for(let j=1;j<floors;j+=5)
       box(-15.6,s*6.4,13.31,.54,lobby+j*rise-.22,lobby+j*rise+.02,edge,bronze)
   }
   for(let z=-6.1;z<6.2;z+=2.03)box(-22.16,z,.19,.17,lobby,y,edge,bronze)
 }
 if(id==='royal'){
   for(const x of [-8.48,-6.82,-.45,1.21,8.34]){
     box(x,6.58,.57,.49,low,y-.1,edge);
     box(x,6.84,.122,.054,low,y-.1,rib,bronze)
   }
   for(let i=0;i<3;i++)box(-3.44,0,11.19-i*1.6,10-i*1.48,roof+i*.74,roof+(i+1)*.74,edge,bronze)
 }
 block(5.54,4.23,6.79,4.18,low,y-.09,face,old?0:office?242:241);
 block(6.67,1.44,4.53,.18,low,y-.08,edge,interior);
 block(6.7,1.8,4.36,.67,low,y-.09,rib);
 for(const x of [-8.8,1.91,8.85]){
   box(x,6.32,.42,.44,low,y+.04,rib);
   if(!old)box(x,6.56,.106,.08,low+.46,y+.03,edge,premium?light:bronze)
 }
 // Readable silhouettes at street scale: age-stained brick walk-up,
 // aluminium office wings, river terraces, dark hotel glass, lake decks.
 for(let l=1;l<floors;l++){
   const z0=lobby+l*rise;
   const color=l%4===0&&!office?rib:edge;
   box(8.88,-2.33,.4,7.74,z0-.24,z0+.08,color);
   if(l===floors-1)break;
   if(old){
     box(0,6.37,18,.42,z0-.22,z0+.033,edge);
     for(const side of [-1,1])for(let k=0;k<(side<0?4:6);k++){
       const x=-7.39+k*2.93;
       box(x,6.356*side,2.25,.16,z0+.84,z0+2.64,edge);
       box(x,6.49*side,2.04,.16,z0+.95,z0+2.51,window,pane);
       box(x,6.58*side,.077,.046,z0+.95,z0+2.51,edge);
       box(x,6.58*side,2.43,.33,z0+.76,z0+.94,rib);
       if((k+l)%3===0)box(x+.55,6.69*side,.84,.49,z0+.11,z0+.69,cream)
     }
     for(let k=0;k<4;k++)box(-9.02,-4.59+3*k,.18,1.63,z0+.9,z0+2.55,window,pane)
   }else if(office||premium){
     const band=l%5===1;
     box(0,6.35,18.02,band?.68:.2,z0-.23,z0+.035,band?rib:window);
     if(band)box(0,6.704,17.95,.073,z0-.074,z0+.04,edge,premium?light:bronze)
   }else{
     const dep=lake?(l%4<2?.95:1.65):1.17;
     const run=lake?(l%3===0?13.62:17.75):10.94;
     const x=-8.88+run*.5;
     box(x,6.25+dep/2,run,dep+.2,z0-.27,z0+.075,color);
     box(x,6.28+dep,run-.38,.092,z0+.07,z0+.99,window,mirrorGlass);
     box(x,6.31+dep,run-.16,.117,z0+1,z0+1.106,edge);
     if(lake&&l%2===1){
       box(-8.91,-.22,1.71,12.41,z0-.23,z0+.088,edge);
       box(-9.64,-.09,.118,11.89,z0+.088,z0+.97,window,mirrorGlass);
       box(-5.47,6.47+dep,3.8,.49,z0+.09,z0+.67,rib);
       box(-5.42,6.47+dep,3.61,.45,z0+.66,z0+1.04,green,grass)
     }
   }
 }
 if(!old){
   const cols=office?13:premium?8:5;
   for(let j=0;j<=cols;j++){
     const x=17.53*(j/cols-.5);
     box(x,6.5,office?.1:.19,office?.27:lake?.48:.34,low,y,office?edge:rib,bronze);
     if(premium&&j%2===0)box(x,6.69,.068,.06,low,y-.09,edge,light)
   }
   for(const z of [-6.21,-.3,6.2])box(-8.99,z,.48,.44,low,y,rib);
   for(const x of [-8.68,-4.16,.51,4.36,8.68])box(x,-6.31,.33,.25,low,y,edge)
 }
 block(0,-.38,18.31,12.29,roof-.29,roof,edge);
 block(5.51,5.91,7.07,1.18,roof-.29,roof,rib);
 block(4.93,-2.19,6,6.11,roof,roof+1.86,rib);
 box(4.93,-2.19,6.31,6.39,roof+1.86,roof+2.04,edge);
 if(!old)box(-3.51,5.78,11.05,.18,roof-.175,roof+.033,premium?lamp:edge,light);
 if(lake||premium)for(const x of [-8.98,1.93]){
   box(x,7.14,.3,.3,y-.4,roof+.25,rib);
   box(x,6.17,.31,2.19,roof,roof+.25,rib)
 }
 if(lake||premium)box(-3.48,7.14,11.25,.35,roof,roof+.25,rib);
 for(const top of [false,true]){
   const base=top?y:lobby;
   box(3.39,2.28,2.32,.18,base,base+2.71,rib);
   for(const s of [-1,1]){
     box(3.42+s*.441,2.389,.85,.055,base+.031,base+2.23,steel,bronze);
     box(3.42+s*.924,2.392,.096,.091,base,base+2.36,edge,light)
   }
   box(3.42,2.42,.76,.04,base+2.32,base+2.64,graphite);
   sign((top?floors:1)+' F',3.42,base+2.48,2.448,.46,.213,0x7ffff9);
   box(4.423,2.416,.176,.088,base+1.07,base+1.46,graphite);
   box(4.423,2.468,.082,.044,base+1.223,base+1.307,0x8affef,light);
   const ceiling=top?roof-.31:low-.02;
   box(5.72,3.67,2.8,.21,ceiling-.076,ceiling,lamp,whiteLight)
 }
 fine(()=>stairsDecor(h))
}
function stairsDecor(h){
 for(let i=0;i<h.floors;i++){
   const y=lobby+h.rise*i;
   box(4.69,.41,.09,1.21,y+1.024,y+1.91,graphite);
   sign((i+1)+' F',4.746,y+1.46,.41,.89,.406,0xffde9a,-PI/2);
   box(8.73,.274,.059,1.19,y+.36,y+.463,0xffcf93,light);
   if(i+1===h.floors)continue;
   const y2=y+h.rise/2;
   box(6.72,-6.061,2.31,.052,y2+1.377,y2+1.49,cream,whiteLight)
 }
}
function stairs(h){
 // Opposing flights meet on a full-width intermediate landing. Each
 // individual tread is the actual walking surface; no teleport at turns.
 const front=-.55,back=-3.95,rail=0x596c74;
 block(6.69,-2.25,.135,3.4,lobby,h.y,rail,interior);
 for(let i=0;i<h.floors;i++){
   const y=lobby+i*h.rise;
   block(6.69,.431,4.28,1.963,y-.149,y,stone,interior);
   if(i===h.floors-1)break;
   const mid=y+h.rise/2;
   block(6.69,-5.081,4.28,2.263,mid-.143,mid,stone,interior);
   for(let side=0;side<2;side++){
     const x=side?7.79:5.59,z0=side?back:front,base=side?mid:y;
     const depth=side?.34:-.34,dy=h.rise/20;
     const a=x-.996,b=x+.996;
     for(let j=0;j<10;j++){
       const level=base+(j+1)*dy,z=z0+j*depth,Z=z+depth;
       hit(x,(z+Z)/2,1.997,.34,level-dy-.113,level);
       quad([a,level,z],[a,level,Z],[b,level,Z],[b,level,z],j%2===0?0xb5b4ab:0xc2bbac,interior);
       quad([a,level-dy,z],[a,level,z],[b,level,z],[b,level-dy,z],0x6d7375,interior)
     }
     const y0=base-.12,y1=base+dy*10-.12,end=z0+10*depth;
     quad([a,y0,z0],[b,y0,z0],[b,y1,end],[a,y1,end],stone,interior);
     const u=x+(side?-.858:.858);
     rod([u,base+.92,z0],[u,base+dy*10+.92,end],.047,gold,bronze)
   }
 }
 // Rail surrounds the stair opening on the penthouse side.
 block(6.69,-2.25,.14,3.4,h.y,h.y+.92,graphite);
 block(5.59,-.584,2.18,.142,h.y,h.y+.92,graphite);
 box(5.59,-.584,2.19,.155,h.y+.91,h.y+1,lamp,light)
}
function in99(){
 // A public shopping arcade continues the south plaza towards the new
 // residence. No infill crosses the drive east of the original podium.
 begin('成都银泰中心 · in99',104.073-467/95540,30.5425+4986/109600,43,45,0,28,316,1880);
 model.infill=true;
 const champagne=0xddbf8d,facade=0xc7b199,dark=0x302b2f;
 block(0,0,40.15,39.95,-.02,.135,0xc4bfb8,paver);
 block(2.82,25.52,10.3,11.21,-.02,.104,0xb5b1a8,paver);
 block(14.12,29.85,13.57,3.06,-.02,.104,0xb5b1a8,paver);
 for(const x of [-3.33,8.86]){
   block(x,23.33,1.74,4.81,.035,.486,champagne);
   box(x,23.33,1.61,4.68,.47,.873,green,grass)
 }
 Avenue.segment('a14901',()=>{
   for(const s of [-1,1]){
     const x=s*11.74;
     block(x,0,14.28,35.97,.135,6.29,0x342e36,mirrorGlass);
     block(x,0,15.28,36.81,6.29,12.63,0x486278,pane);
     block(x,0,15.93,37.52,12.63,21.54,facade,236);
     for(const y of [5.95,11.86,20.99]){
       box(x,0,16.26,37.94,y,y+.42,dark);
       box(x,0,16.33,38.01,y+.31,y+.47,lamp,light)
     }
     for(let j=-4;j<=4;j++){
       const z=j*3.84;
       box(19.07*s,z,.55,.24,.161,11.86,champagne,bronze);
       box(4.5*s,z,.32,.32,.161,11.86,champagne,bronze);
       box(4.28*s,z,.17,.14,.56,5.61,lamp,light)
     }
     for(const dir of [-1,1]){
       for(let j=-2;j<=2;j++){
         const u=x+j*3.35;
         box(u,dir*18.25,.29,.56,.137,12.61,champagne,bronze);
         box(u,dir*18.56,.083,.14,.73,5.91,cream,light)
       }
       box(x,dir*17.29,13.48,5.19,5.36,5.82,dark);
       box(x,dir*19.93,13.49,.14,5.399,5.507,lamp,light)
     }
     // Staggered strips of bronze veil wrap the satin stone crown.
     for(let i=0;i<12;i++){
       const z=-17.06+i*3.09;
       const a=[19.98*s,12.82,z-1.55],b=[19.98*s,20.9,z+.09];
       const c=[20.61*s,21,z+1.53],d=[20.41*s,12.82,z+.09];
       quad(a,b,c,d,i%2?champagne:cream,bronze);
       rod(a,b,.071,0xffddab,light)
     }
   }
   block(0,0,8.29,4.1,6.32,11.64,glass,pane);
   block(0,0,8.69,4.35,11.64,12.07,champagne,light);
   block(0,0,7.95,35.29,19.65,20,0x7295a8,mirrorGlass);
   for(let i=-7;i<=7;i++)box(0,i*2.36,8,.13,19.36,20.11,cream);
   box(-11.35,-.38,11,26.86,21.55,25.72,0x4b4e54,242);
   box(-11.35,-.38,11.32,27,25.72,26.05,champagne);
   box(12.1,19.06,14.68,.37,13.32,20.46,dark);
   sign('in99',12.1,16.95,19.265,10.75,5.13,cream);
   box(20.66,5.61,.34,17,13.47,20.68,dark);
   sign('银泰中心  in99',20.846,17.04,5.61,15.23,2.41,cream,-PI/2);
   box(-11.3,18.85,13.6,.27,14.86,18.68,dark);
   sign('成都银泰中心',-11.3,16.74,19.018,12.12,2.18,cream);
 });
 fine(()=>{
   for(const s of [-1,1]){
     for(let i=0;i<4;i++){
       const z=-12+i*8;
       block(s*3.11,z,1.1,2.8,.134,.64,porcelain,interior);
       box(s*3.11,z,1,2.71,.64,1.18,green,grass)
     }
     for(let j=0;j<3;j++){
       const x=(7.61+j*4.26)*s;
       drum(x,18.44,.145,.56,.54,.49,porcelain,0,12);
       drum(x,18.44,.56,1.96,.42,.16,0xb18659,bronze,8)
     }
   }
   for(let j=0;j<8;j++)box(0,9.29+j*.92,3.44,.106,.14,.157,champagne,light)
 })
}
