function drawBay(){
 if(typeof CoastLife!=='undefined')return CoastLife.drawBay();
 for(let j=0;j<bay.h;j++)for(let i=0;i<bay.w;i++){
  const k=i+j*bay.w,x=worldLeft-410+i*(east-worldLeft+820)/(bay.w-1),z=seaStart-.44+j*(south-seaStart+288)/(bay.h-1);
  bay.pos.setXYZ(k,x,seaDatum+.017+.09*sin(x*.42+sim*1.6)*cos(z*.52+sim*1.11)+.036*sin(z*.7+sim*2.1),z);
  bay.aux.setXYZ(k,3,j<1?.57:.02,.46)
 }
 bay.pos.needsUpdate=bay.aux.needsUpdate=true;
}
function docks(){
 for(const side of [-1,1]){
   // Dock cranes, gantries and marked rescue pads.
   for(const p of (side>0?[53,143]:[143,239])){
    let a=p*side,z=seaStart-5.2;
    const crane=anchor(null,'crane',a,7,z,2.31,14,2.21,0xe8972a);
    for(let s of [-1,1]){
     form(crane,a+s*.85,7,z,.42,14,1.06,0xe88822,45);
     form(crane,a+s*.53,14,z+3.2,.26,.42,19.4,0xfba926,45);
     for(let j=0;j<7;j++)form(crane,a,1.4+j*1.85,z+.65*s,.17,2.61,.19,0xf3a731,0,0,0,j%2?.73:-.73);
     form(crane,a+s*.53,11,z+10,.054,6,.054,0x283343)
    }
    form(crane,a,8,z+10,1.43,.41,.34,0xd98b30,45);
    form(crane,a,13.5,z-4.8,3.62,3.43,4.81,0x344554,49);
    form(crane,a,13.1,z+1,2.62,2.49,2.73,0xffc046,48);
    form(crane,a,13.36,z+2.39,2.17,1.3,.11,0x315573,6);
    for(let j=0;j<13;j++)form(crane,a,14.65,z-5.5+j*1.41,1.35,.18,2.12,0xf3a731,0,0,j%2?.71:-.71);
    form(crane,a,15.63,z+12,.48,.41,.48,0xff5837,7)
   }
   for(let x of (side>0?[32,73]:[28,125])){
     const X=x*side,Z=seaStart-15;
     const padObj=piece(null,'platform',X,.122,Z,10,.26,9,0x4d6272,1);
     for(let j=0;j<22;j++){
      let a=j*TAU/22;
      form(padObj,X+sin(a)*3.88,.27,Z+cos(a)*3.88,1.12,.031,.26,0xffc542,0,a);
     }
     for(let s of [-1,1])form(padObj,X+1.32*s,.262,Z,.47,.04,4.41,0xffedc9);
     form(padObj,X,.262,Z,2.96,.04,.55,0xffedc9)
   }
   for(let j=0;j<11;j++){
     let x=side*(5+j*7.7),z=seaStart-.85;
     if(isRiver(x,z)||isRiver(x-4,z)||isRiver(x+4,z))continue;
     const pier=piece(null,'bollard',x,.46,z,.52,.92,.53,0x283442,5);
     form(pier,x,.91,z,.78,.14,.64,0xffbc47,45);
     Scenery.buoy(x,seaStart+42,seaDatum+.06,.61,.9,.62,0xf87637,45,seaDatum+.84);
   }
 }
 outerMarks();
}


