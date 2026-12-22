// Street-only silhouettes. Arena rapid and bolt still use the original
// AK and sniper meshes. These branches never change the held weapon.
function streetPickup(id,c,f){
 if(id==='street/ak')return firearm('rapid',f);
 if(id==='street/smg'){
   f(-.037,.31,0,.61,.147,.12,steel);
   f(-.048,.307,0,.567,.069,.126,c,7);
   f(-.237,.176,0,.095,.193,.091,coal,0,0,0,-.243);
   f(.052,.153,0,.115,.217,.085,dark,0,0,0,.069);
   f(.058,.053,0,.128,.053,.098,steel);
   f(.336,.304,0,.201,.081,.08,coal);
   f(.423,.304,0,.063,.096,.092,steel);
   f(-.414,.29,0,.189,.052,.073,coal);
   f(-.492,.268,0,.041,.141,.078,steel);
   f(-.132,.403,0,.121,.044,.064,coal);
   for(let i=0;i<3;i++)f(.142+i*.047,.315,0,.02,.071,.132,dark,0,0,0,-.16);
   return
 }
 if(id==='street/bow'){
   // A central bolt, swept limbs, and the taut string on each side.
   f(-.038,.213,0,.836,.121,.107,coal);
   f(-.331,.12,0,.112,.181,.091,steel,0,0,0,-.25);
   f(.075,.289,0,.822,.027,.027,ivory);
   f(.455,.289,0,.089,.055,.055,c,7,0,0,0,frag);
   for(const s of [-1,1]){
     f(.245,.217,.139*s,.071,.078,.331,steel,0,-s*.41);
     f(.112,.217,.357*s,.051,.061,.226,c,7,-s*.653);
     f(-.153,.222,.218*s,.019,.022,.567,ivory,0,s*.682)
   }
   return
 }
 if(id==='street/frost'||id==='street/orbit'){
   f(-.216,.287,0,.437,.137,.134,coal);
   f(-.302,.171,0,.105,.214,.101,steel,0,0,0,-.231);
   f(-.148,.28,0,.407,.046,.15,c,7);
   f(.151,.292,0,.382,.389,.225,steel,0,0,0,0,frag);
   for(const side of [-1,1]){
     const z=side*.108;
     if(id==='street/orbit'){
       f(.228,.342,z,.247,.247,.115,c,7,0,0,0,frag);
       f(.068,.226,z,.173,.173,.114,ivory,0,0,0,0,frag)
     }else{
       for(let i=0;i<3;i++)f(.152,.299,z,.038,.387,.045,c,7,0,0,i*PI/3);
       f(.15,.299,z*1.13,.086,.086,.078,ivory,0,0,0,0,frag)
     }
   }
   return
 }
 const key=id.slice(7),{slot,cut}=OutfitData.catalog[key]||{},paint=OutfitTone[key]??c;
 if(slot==='legs'){
   f(0,.465,0,.411,.144,.178,paint);
   f(0,.516,0,.421,.034,.184,coal);
   for(const s of [-1,1]){
     f(.116*s,.221,0,.186,.414,.165,paint,0,0,0,.074*s);
     if(cut==='cargo'){
       f(.158*s,.286,.062,.15,.127,.083,paint);
       f(.158*s,.33,.105,.155,.037,.019,steel)
     }else{
       f(.202*s,.226,0,.031,.408,.171,ivory,0,0,0,.074*s);
       if(cut==='schoolLegs')f(.174*s,.225,.085,.015,.404,.009,0x5186cc,0,0,0,.074*s)
     }
   }
 }else if(slot==='feet'){
   for(const s of [-1,1]){
     f(0,.048,.114*s,.445,.071,.175,ivory);
     f(-.086,.141,.114*s,.243,.143,.175,paint);
     f(.107,.11,.114*s,.19,.082,.166,paint);
     if(cut==='high'){
       f(-.122,.248,.114*s,.17,.112,.17,paint);
       f(-.13,.228,.203*s,.067,.067,.013,ivory,0,0,0,.785)
     }
     f(-.124,cut==='high'?.305:.213,.114*s,.114,.029,.126,coal);
     for(let i=0;i<3;i++)f(-.046+i*.038,.213-i*.017,.114*s,.021,.024,.128,ivory)
   }
 }else if(cut==='bucket'){
   f(0,.053,0,.533,.057,.506,paint);
   f(0,.131,0,.394,.16,.353,paint);
   f(0,.102,0,.409,.041,.366,coal);
   f(0,.219,0,.335,.042,.281,paint)
 }else if(slot==='head'){
   f(0,.102,0,.42,.178,.373,paint);
   f(0,.218,0,.296,.087,.262,paint);
   f(0,.055,.231,.371,.051,.211,paint,0,0,.087);
   f(0,.13,.192,.084,.084,.022,c,7,0,0,.785)
 }else if(cut==='coverall'){
   f(0,.417,0,.309,.304,.125,paint);
   f(0,.477,0,.316,.036,.132,0xffc253);
   f(0,.435,.069,.021,.252,.017,coal);
   f(0,.292,0,.32,.04,.136,steel);
   for(const s of [-1,1]){
     f(.202*s,.408,0,.09,.303,.11,paint,0,0,0,.33*s);
     f(.084*s,.149,0,.141,.275,.122,paint,0,0,0,.067*s);
     f(.089*s,.083,0,.147,.035,.129,0xffc253,0,0,0,.067*s)
   }
 }else if(cut==='stripe'||cut==='flower'||cut==='schoolTop'){
   const school=cut==='schoolTop';
   f(0,.236,0,.409,.443,.163,paint);
   f(0,.453,0,.163,.035,.134,school?0x213973:steel);
   for(const s of [-1,1]){
     f(.247*s,school?.277:.339,0,.129,school?.342:.209,.146,school?0x2056ab:paint,0,0,0,s*.384);
     if(school)f(.117*s,.371,0,.197,.068,.17,0x2056ab,0,0,0,.484*s)
   }
   if(cut==='stripe'){
     for(let i=0;i<3;i++)f(0,.098+i*.112,0,.414,.048,.169,ivory)
   }else{
     f(0,.226,.085,.016,.42,.014,school?0x213973:coal);
     if(!school)for(let i=0;i<5;i++)f(.107+.047*cos(i*TAU/5),.302+.047*sin(i*TAU/5),.089,.052,.052,.021,ivory,0,0,0,i*.628);
     f(.107,.302,.1,.047,.047,.022,school?0x2056ab:gold)
   }
 }else{
   f(0,.251,0,.433,.462,.183,paint);
   f(0,.264,.099,.023,.439,.029,coal);
   f(0,.488,0,.185,.041,.126,steel);
   for(const s of [-1,1]){
     f(.257*s,.311,0,.107,.305,.172,paint,0,0,0,s*.337);
     f(.065*s,.418,.104,.062,.171,.034,c,0,0,0,-s*.595);
     f(.123*s,.205,.109,.117,.036,.038,coal)
   }
 }
}
// Keep existing chests and vehicle keys. Only the light under the chest
// shares the same tier and distance fade as the other street drops.
function crateGlow(p,tier){
 const d=hypot(p.x-camera.position.x,p.z-camera.position.z,p.y-camera.position.y);
 if(d>145)return;
 const base=terrainDeck(p.x,p.z);
 if(Number.isFinite(base))light(p.x,base,p.z,p.k==='crown'?.88:.645,tier,d,p.id*.471)
}
