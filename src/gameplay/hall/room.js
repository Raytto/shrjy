// Baked into the same destructible shop as its door. Everything below
// stays inside the first-floor lease; the public arcade remains clear.
function furnish(r,theme){
 const {block,flat,pole,sign}=r;
 const w=r.width*.5-.16,d=r.depth-.14,h=r.height-.025;
 const {trim,ink,velvet,gold,light}=theme;
 const dark=0x17152d,iron=0x25213d;
 const slab=(x,y,z,s,l,t,col,m=0)=>block(x,z,s,t,y,y+l,col,m);
 const rod=(a,b,radius,c,m=0)=>pole(...a,...b,radius,c,m,6);
 const loop=(x,y,z,k,c,w=.033)=>{
   const n=16,pt=i=>[x+cos(i*2*PI/n)*k,y,z+sin(i*2*PI/n)*k];
   for(let i=0;i<n;i++)rod(pt(i),pt(i+1),w,c,12)
 };
 // Reuse the indoor bounce materials so faces and steps stand out at night.
 const parquet=234,plaster=235;
 flat(0,-d/2,w*2-.04,d-.06,.011,0xe4c496,parquet);
 for(let x=0;x<w;x+=1.35)for(const k of x?[-1,1]:[1])flat(k*x,-d*.5,.016,d-.08,.017,0xa77d56,plaster);
 for(let z=.2;z<d;z+=1.35)flat(0,-z,w*2,.017,.018,0xa77d56,plaster);
 flat(0,-.12,r.gap-.12,.21,.02,gold,3);
 slab(0,h-.14,-d*.5,w*2,.12,d-.1,0xfff9ee,plaster);
 slab(0,.01,-d+.065,w*2,h-.13,.12,0xadd5cc,plaster);
 for(const s of [-1,1]){
   slab(s*(w-.065),.01,-d/2,.12,h-.12,d-.1,0xf9e1c3,plaster);
   const span=w-r.gap*.5;
   slab(s*(w-span*.5),.04,-.165,span,h-.15,.122,0xf9e1c3,plaster);
   slab(s*(w-span*.5),.96,-.239,span,.044,.044,gold,4);
   for(const y of [.28,1.25,h-.48]){
     slab(s*(w-.148),y,-d*.5,.045,.058,d-.32,trim,4);
     slab(s*(w-2.33),y,-d+.15,4.36,.055,.05,trim,4)
   }
 }
 // Padded seats, small brass tables and tea tumblers, only along the walls.
 const seam=w-2.82;
 for(const s of [-1,1])for(let n=0;n<3;n++){
   const z=-(n+.5)*d/3;
   block(s*(w-.78),z,1.08,3.56,.052,.36,0x44172c,0,true);
   slab(s*(w-1),.09,z,.75,.045,3.54,gold,3);
   for(let j=-1;j<=1;j++){
     slab(s*(w-.91),.36,z+j*1.09,.83,.19,1.048,velvet,plaster);
     slab(s*(w-.446),.47,z+j*1.09,.28,.69,1.051,velvet,plaster);
     for(const t of [-1,1])slab(s*(w-.29),.807,z+j*1.09+t*.19,.041,.052,.055,0xffae85,3)
   }
   for(const t of [-1,1])slab(s*(w-.81),.441,z+t*1.68,1.01,.34,.182,velvet);
   const table=s*(w-2.11);
   slab(table,.049,z,.52,.055,.69,iron,3);
   slab(table,.09,z,.091,.46,.09,gold,3);
   block(table,z,.72,1.24,.53,.599,0x4a2d3e,0,true);
   slab(table,.6,z,.676,.018,1.18,0x242a40,2);
   for(const t of [-1,1]){
     const a=table+t*.102,b=z+t*.31;
     pole(a,.62,b,a,.77,b,.061,0xf3c17a,3,8);
     pole(a,.77,b,a,.786,b,.06,0xffe4b1,0,8)
   }
 }
 // Two rows of mirrored piers. The fan grille is attached to a pillar
 // facing the entry. Keep the middle and both side exits unobstructed.
 for(const s of [-1,1]){
   const x=seam*s;
   for(let j=1;j<=2;j++){
     const z=-j*d/3;
     block(x,z,.68,.71,.02,h-.11,iron,0,true);
     for(const y of [.05,.93,2.51,h-.31])slab(x,y,z,.721,.047,.74,gold,3);
     for(const t of [-1,1]){
       slab(x+t*.321,.13,z+.368,.042,h-.4,.031,trim,12);
       slab(x-s*.36,.126,z+t*.324,.03,h-.401,.047,trim,12)
     }
     slab(x,3.02,z+.36,.27,.25,.23,dark);
     for(let i=0;i<12;i++){
       const pt=(k,v)=>[x+cos(k*PI/6)*v,3.17+sin(k*PI/6)*v,z+.512];
       rod(pt(i,.298),pt(i+1,.298),.022,0x151426,3);
       rod(pt(i,.056),pt(i,.285),.009,0x3e3547,3);
       if(!(i%3))rod(pt(i,.06),pt(i+.36,.224),.067,0x100e21)
     }
     pole(x,3.17,z+.485,x,3.17,z+.564,.074,gold,3,8)
   }
   slab(x,h-.29,-d*.5,.21,.148,d-.27,dark,3);
   for(let i=0;i<5;i++){
     const z=-(i+.54)*d/5;
     pole(x,h-.265,z,x-s*.14,h-.581,z,.128,0x1b1929,3,8);
     pole(x-s*.14,h-.581,z,x-s*.16,h-.611,z,.114,i%2?light:trim,12,8)
   }
 }
 // Framed wall of foliage, graphic equalizer, sign facing the arcade.
 const span=min(6.3,w*.57);
 slab(0,.21,-d+.24,span*2+.22,3.38,.23,0x16283a);
 for(let i=-10;i<=10;i++){
   const x=i*span/10;
   for(let j=0;j<4;j++){
     const y=.331+j*.77;
     slab(x,y,-d+.39+sin(j*2+i)*.047,span*.106,.78+.095*cos(i*4+j),.165,
       [0x1c5148,0x31866b,0x276a4f,0x254e41][(i*3+j*7+40)%4])
   }
 }
 for(const y of [.28,3.53])slab(0,y,-d+.506,span*2+.21,.064,.098,gold,4);
 slab(0,1.213,-d+.59,4.94,1.28,.139,ink);
 sign(theme.title,0,1.877,-d+.675,.985*theme.title.length,.865,light);
 for(const s of [-1,1]){
   if(theme.title.length===2)for(let i=0;i<3;i++)slab(s*(1.53+i*.257),1.807,-d+.681,.178,.096,.035,gold,12);
   for(let j=0;j<3;j++){
     const z=-(j+.5)*d/3,x=s*(w-.203);
     slab(x,1.63,z,.062,1.59,2.52,dark);
     for(const t of [-1,1]){
       slab(x-.043*s,1.661,z+t*1.198,.055,1.514,.031,gold,4);
       slab(x-.042*s,2.388+t*.738,z,.052,.035,2.45,trim,12)
     }
     for(let i=-6;i<=6;i++){
       const a=.15+.826*abs(sin(i*.755+j));
       slab(x-.038*s,2.384-a/2,z+i*.154,.057,a,.078,(i+j)%3?trim:light,12)
     }
   }
 }
 for(const s of [-1,1])for(let i=0;i<8;i++){
   const x=s*(2.65+i*.219),a=.23+.52*(.5+.5*sin(i*1.92));
   slab(x,1.853-a*.5,-d+.532,.093,a,.043,i%3===2?light:trim,12)
 }
 for(let n=0;n<3;n++)for(let j=-1;j<=1;j++){
   const x=j*seam*.644,z=-d*(n+.5)/3;
   const k=(j?.735:.89)*(n===1?1:.88);
   loop(x,h-.412,z,k,light,.058);
   if(!j&&n===1)loop(x,h-.348,z,1.21,trim,.024);
   for(const s of [-1,1])pole(x+k*s,h-.167,z,x+k*s,h-.42,z,.026,iron);
   if(j&&n!==1){
     slab(x-.8*j,h-.241,z+.97,1.237,.116,.749,0x81798d);
     for(const s of [-1,1])slab(x-.8*j,h-.261,z+.973+s*.228,1.095,.023,.072,dark)
   }
 }
 slab(0,h-.83,.207,r.gap+1.65,.738,.099,ink);
 sign(theme.title+'舞厅',0,h-.45,.267,r.gap+1.26,.56,light);
 for(const s of [-1,1])slab(s*(r.gap*.5+.037),.05,.126,.067,h-.81,.071,trim,12);
 slab(0,h-.888,.186,r.gap+.164,.049,.156,gold,12);
 return {w,d,seam}
}
