// D4. The west arcade opens onto two return stairs. Its two lift banks
// deliberately do not share stops with the existing east reception lift.
const D4Office=(()=>{
 const iron=0x25282f,brass=0xc7924a,birch=0xeac18d,oak=0xad744b,pearl=0xf2eee2,steel=0x9da5ab,
       gold=0xffbb28,white=0xffefd3,blue=0x1a7890,teal=0x218875,jade=0x7bffd5;
 const X=-19.7,start=9.14,turn=13.34,end=15.86,edge=2.56,span=1.2;
 function decks(b,l,plates,c){
   const sheet=(x0,z0,x1,z1)=>plates(b,l,x0,z0,x1,z1,10.5,l*b.step,c);
   // Ground level has a separate structural ring and open cross-passage.
   if(!l){
     for(const s of [-1,1]){
       const strip=(u,v,a,t)=>sheet(u,s>0?v:-t,a,s>0?t:-v);
       strip(-30.007,4.19,X-edge,34.005);
       strip(X+edge,4.19,-13.565,34.005);
       strip(X-edge,4.19,X+edge,start);
       strip(X-edge,end,X+edge,34.005)
     }
     return
   }
   sheet(-32.4,-36.4,X-edge,36.4);
   sheet(X+edge,-36.4,-11.6,36.4);
   sheet(X-edge,-36.4,X+edge,-end);
   sheet(X-edge,end,X+edge,36.4);
   sheet(X-edge,-start,X+edge,start)
 }
 const floorName=l=>l<0?'B1':(l+1)+'F';
 /* @include city/d4/stairs-and-finishes.js */
 // Keep tiny fittings out of the city-wide static batch. They share their
 // slab or furniture's lifetime and are only submitted near the camera.
 const interiors=new WeakMap();
 let foliage,details;
 function draw(view){
   for(const b of D4Access.lots){
     const floors=interiors.get(b);
     if(!floors||!b.active||b.fall||abs(view.x-b.x)>70||abs(view.z-b.z)>70)continue;
     if(!foliage){
       foliage=new Batch(orb,3200,true,false,false);
       details=new Batch(cube,4608,true,false,false)
     }
     for(let l=1;l<floors.length;l++){
       if(abs(l*b.step+1.61-view.y)>3.61)continue;
       for(const group of floors[l]){
         const x=group.x-view.x,z=group.z-view.z;
         if(x*x+z*z>group.range||group.o.dead||group.o.falling)continue;
         const list=group.list;
         for(let j=0;j<list.length;j+=4)(list[j+3]?foliage:details).add(list[j],list[j+1],list[j+2])
       }
     }
   }
 }
 function install(b,local,workIsland,seat,plant,printer,teaWall){
   /* @include city/d4/office-ceilings.js */
   /* @include city/d4/meeting-rooms.js */
   /* @include city/d4/arrivals.js */
   /* @include city/d4/pantry.js */
   // Each upper level has two rings of workbenches, one on each side
   // of the meeting rooms. The east stair landings remain open.
   for(let l=1;l<5;l++){
     const y=base(l),accent=[0,0x4f7274,0x485961,0x516772,0x8a664f][l],title='D4 · '+(l+1)+'F ';
     for(let s of [-1,1]){
       ceiling(l,s);
       arrivals(l,s);
       pantry(l,s);
       runway(l,s);
       for(let j=0;j<(s<0?4:5);j++)meeting(l,-9.9+6.32*j,s,6.186,j);
       for(let j=0;j<2;j++)meeting(l,s*(3.394+6.821*j),s,6.685,j+1,true);
       const outer=[-28.042,-23.722,-19.384,-15.223,-10.716,-6.213,-1.777,2.213,6.557,10.934,15.053,19.691,24.071,28.412];
       for(const [i,x] of outer.entries()){
         if(s<0&&i===10)continue;
         const name=s>0&&i===3?title+'美术工位':s<0&&i===9?title+'协作工位':'';
         workIsland(b,l,x,s*32.448,-s*HPI,name,accent);
         if(i===0||i===4||i===8||i===12)purifier(l,x,s*29.332,s>0?PI:0)
       }
       for(let i=0;i<6;i++){
         const x=-8.875+4.836*i;
         const name=l===1&&s>0&&i===0?'D4 · 双屏工位':'';
         workIsland(b,l,x,s*18.429,HPI,name,accent)
       }
       workIsland(b,l,-17.95,s*3.261,HPI,s>0?title+'设计工位':'',accent);
       for(let j=0;j<30;j++)blind(l,(j-14.5)*1.892,s*35.784,s>0?PI:0,j);
       for(let j=0;j<7;j++)blind(l,-12.098,s*(.941+j*1.891),-HPI,j);
       for(let j=0;j<6;j++)blind(l,31.784,s*(17.401+j*1.894),-HPI,j);
       for(let j=0;j<18;j++)blind(l,-10.538+j*1.892,s*15.468,s>0?0:PI,j);
       for(let x of [-8.99,6.141]){
         planter(l,x,s*28.452,6.286,l+(s>0?2:1));
         airplane(l,x-1.76,s*28.452,-HPI+.131*s);
         airplane(l,x+2.19,s*28.481,-HPI-.214*s,true)
       }
       seat(b,l,-27.813,16.831*s,s>0?0:PI,s<0?title+'西窗长椅':null,false,oak);
       plant(b,l,30.622,s*26.516,y,1.343);
       printer(b,l,-12.916,s*8.073,-HPI,accent)
     }
     planter(l,-22.315,0,9.622,1,HPI);
     airplane(l,-22.315,2.122,.078);
     airplane(l,-22.315,-2.301,PI-.196,true);
     purifier(l,-17.242,6.612,0);
     teaWall(b,l,-12.626,-3.69,-HPI,accent)
   }
 }
 return {decks,stairs,progress,install,finish,draw}
})();


// Original, hand-drawn materials. No real screen contents or photographic textures.
function d4OfficeSkin(id,g){
 if((id<552||id>556)&&(id<585||id>589))return false;
 g.save();
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const stroke=(x,y,w,h,c)=>{g.strokeStyle=c;g.lineWidth=3;g.strokeRect(x,y,w,h)};
 let seed=id*113;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
 if(id>=585)officeMural(id,g,rand,rect);
 else if(id===552){
   rect(0,0,512,512,'#b09576');
   for(let j=0;j<16;j++)for(let i=-1;i<2;i++){
     const x=256*i+((j*103)%256),y=j*32;
     rect(x+.6,y+.6,255,31,['#ebd5bb','#e1c4a0','#e6ceb1','#dec29d','#e5caaa'][floor(rand()*5)]);
     for(let k=0;k<26;k++)rect(x+rand()*112,y+rand()*31,rand()*141,.54+rand()*.88,k%2?'#a978521c':'#fffccd27')
   }
 }else if(id===553){
   rect(0,0,512,512,'#c8c5bb');
   for(let i=0;i<256;i++)rect(i*2,0,1,512,i%2?'#b4b1a8':'#e5dbca');
   for(let n=0;n<640;n++)rect(floor(rand()*256)*2,rand()*512,1+rand()*6,5+rand()*60,
     ['#9b9c954a','#b0b4ad59','#fff6e961','#a09c9a54','#efc78973'][n%5]);
   for(let i=0;i<2;i++)for(let j=0;j<2;j++)stroke(i*256,j*256,256,256,'#a3a29e27')
 }else if(id===554){
   rect(0,0,512,512,'#f6f2e6');
   rect(92,92,328,328,'#646567');
   for(let j=0;j<37;j++)rect(95+8.84*j,93,3.8,325,'#e7e5d9');
   for(let j=0;j<5;j++)rect(93,92+81*j,326,4,'#c2bdb6');
   stroke(89,89,334,334,'#b5afa6');
   g.translate(256,256);
   for(let k=0;k<4;k++){
     g.rotate(HPI);
     rect(-161,-234,322,48,'#3b4041');rect(-158,-227,316,27,'#d7d3ca');
     rect(-156,-201,312,7,'#a8aba5');rect(167,-219,12,12,'#b9b9ac')
   }
   rect(181,-218,12,6,'#37c984')
 }else if(id===555){
   rect(0,0,512,512,'#162539');rect(0,0,512,39,'#30435c');
   for(let j=0;j<9;j++)rect(12+j*42,17,24,7,j===1?'#f4cd78':'#b6c3c8');
   rect(11,49,366,374,'#76beec');
   g.fillStyle='#f9d687';g.beginPath();g.arc(266,148,59,0,TAU);g.fill();
   for(let k=0;k<3;k++)for(let j=0;j<13;j++){
     let h=33+rand()*123;
     rect(12+28*j,369+k*23-h,28,h+7,['#5787a9','#31657a','#164359'][k])
   }
   rect(11,409,366,15,'#f6b852');
   for(let j=0;j<15;j++)rect(390,57+j*24,48+rand()*62,10,j%3?'#bec7ce':'#54cdca');
   for(let i=0;i<12;i++)rect(12+i*41,453,28,36,['#fff4d3','#5ca09e','#507492','#efbb62'][i%4])
 }else{
   rect(0,0,512,512,'#dfd0bb');
   for(let i=0;i<260;i++)rect(rand()*512,0,rand()*2+.6,512,i%3?'#fff3d72c':'#ac7e5026');
   for(let i=0;i<6;i++)rect(i*85.33,0,2,512,'#b49473')
 }
 g.restore();return true
}
function officeMural(id,g,rand,rect){
 const disk=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()};
 const ring=(x,y,r,c,k=3)=>{g.strokeStyle=c;g.lineWidth=k;g.beginPath();g.arc(x,y,r,0,TAU);g.stroke()};
 if(id===585){
   rect(0,0,512,512,'#bc8e62');
   for(let i=0;i<740;i++)rect(rand()*512,rand()*217,rand()*2+.36,295+rand()*217,i%3?'#edbb8527':'#74533535');
   for(let k=1;k<=8;k++)rect(k*57,0,1.4,512,'#7b573d85');
   for(let k=1;k<=4;k++)rect(0,102*k,512,1.24,'#734c344f');
   for(let x of [79,205,302,433]){
     const glow=g.createRadialGradient(x,126,3,x,157,147);
     glow.addColorStop(0,'#fff1bbdc');glow.addColorStop(.37,'#ffd39a87');glow.addColorStop(1,'#ffda8c00');
     rect(0,0,512,512,glow)
   }
   g.save();g.translate(256,253);g.scale(.756,1);
   g.shadowColor='#532d1ed1';g.shadowBlur=2;g.shadowOffsetX=1;g.shadowOffsetY=3;
   const iron='#332620',bronze='#58402b';
   ring(0,0,192,iron,5);ring(0,0,172,bronze,4);
   for(let i=0;i<36;i++){
     g.rotate(TAU/36);
     rect(-1.4,-192,2.8,19,iron);
     if(!(i%3))disk(0,-181,3.3,'#c19966')
   }
   g.font='900 31px Arial';g.textAlign='center';g.textBaseline='middle';g.fillStyle=iron;
   for(const [word,k] of [['G A M E S',1],['L E G O U',-1]]){
     for(let j=0;j<word.length;j+=2){
       g.save();
       g.rotate(k>0?(j-4)*.293:[1.204,.702,.211,-.423,-1.062][j/2]);g.fillText(word[j],0,-k*137);g.restore()
     }
   }
   for(const s of [-1,1]){
     disk(s*134,12,6.8,iron);
     ring(s*134,12,10.6,bronze,1.7)
   }
   disk(0,0,78,iron);ring(0,0,76,'#765945',3);ring(0,0,70,'#ab8160',1.5);
   g.restore()
 }else if(id===586){
   // A botanical mosaic. Several hundred leaves use one opaque wall face.
   rect(0,0,512,512,'#2b4824');
   g.save();g.scale(.84,1);
   for(let j=0;j<845;j++){
     const x=rand()*635-14,y=rand()*537-13,a=rand()*TAU,t=rand()*18+21;
     g.save();g.translate(x,y);g.rotate(a);
     const i=clamp(floor((sin(x*.017)+cos(y*.029))*.84+rand()*2.3+1),0,4);
     for(let k of [-1,1]){
       g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(k*t*.78,-t*.63,0,-t*1.54);
       g.fillStyle=(k<0?['#195546','#367347','#50954a','#85aa42','#b3c944']:['#143c2d','#275433','#3f7436','#628832','#97ae48'])[i];g.fill()
     }
     g.restore()
   }
   g.restore()
 }else if(id===587){
   rect(0,0,512,512,'#f3e5cc');
   for(let i=0;i<28;i++){
     rect(0,18*i,512,.9,'#62564635');
     rect(18*i,0,.9,512,'#62564635')
   }
   // Side elevation and construction lines of an early monoplane.
   const ink='#5e574a';
   const line=(x,y,u,v,w=2)=>{
     g.strokeStyle=ink;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()
   };
   const path=(...pts)=>{
     g.beginPath();for(let i=0;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);
     g.closePath();g.fillStyle=ink;g.fill()
   };
   g.save();g.translate(253,252);g.rotate(-.223);
   path(-165,-31,7,-37,184,6,208,16,119,17,-125,38,-166,23);
   path(130,8,202,-61,215,-54,208,15);
   path(-93,-9,-121,-54,-94,-76,-24,-76,-1,-19);
   path(-132,-54,-96,-168,-72,-175,24,-72,45,-46);
   path(-132,-40,63,124,112,108,-21,-43);
   for(let s of [-1,1]){
     line(-109,7,-121+s*21,112,5);line(-25,7,-121+s*21,112,3);
     disk(-121+s*21,112,16,ink);disk(-121+s*21,112,6,'#ccb88f');
     line(-180,0,-173+s*21,113*s,7)
   }
   for(let j=0;j<7;j++)rect(-87+j*22,-24+j,10,14,'#e8dbc1');
   rect(-185,-17,19,31,ink);line(114,-3,221,15,10);g.restore();
   line(36,459,476,459,1.5);line(443,433,443,486,1.5);
   for(let j=0;j<28;j++)line(36+j*14,459,36+j*14,j%4?465:474,1)
 }else if(id===589){
   // One textured drawer pedestal replaces six separate face and pull boxes.
   rect(0,0,512,512,'#664b36');
   for(let j=0;j<3;j++){
     const y=j*171;
     const varnish=g.createLinearGradient(0,y,0,y+171);
     varnish.addColorStop(0,'#daa778');varnish.addColorStop(.6,'#c89367');varnish.addColorStop(1,'#bb8259');
     rect(2,y+2,508,162,varnish);
     for(let k=0;k<95;k++)rect(rand()*421,y+rand()*159,rand()*131+35,1+rand()*2,k%2?'#8b502622':'#f4d0a623');
     rect(2,y+3,508,4,'#efc893');rect(3,y+158,506,7,'#8b573e');
     rect(159,y+27,194,34,'#86583e');rect(162,y+26,188,26,'#2a2e32');
     rect(168,y+27,176,4,'#787775');
     for(const x of [173,338])disk(x,y+38,3.8,'#a1a09a')
   }
 }else{
   rect(0,0,512,512,'#e66b34');
   const packages=['#f3d98d','#e5a14f','#c53732','#bde1d0','#fcf1d8','#519786','#4b6d9a'];
   for(let j=0;j<3;j++){
     const y=j*171;
     const glow=g.createLinearGradient(0,y,0,y+171);
     glow.addColorStop(0,'#fff4c8d6');glow.addColorStop(.3,'#ffc47b36');glow.addColorStop(.99,'#56250738');
     rect(0,y,512,171,glow);
     for(let k=0;k<4;k++){
       let u=k*127+rand()*34+8;
       for(let p=0;p<3;p++){
         const x=u+p*27,h=56+floor(rand()*54),top=y+164-h;
         const jar=(p+j)%3===0;
         rect(x,top,25,h,packages[(k+j+p+3*j)%7]);rect(x+2,top,3,h,'#ffffff4c');
         rect(x+22,top,3,h,'#38272530');
         if(jar)rect(x+3,top-6,19,9,'#664336');
         rect(x+1,top+h*.239,23,h*.4,'#fff1cf');
         rect(x+4,top+h*.371,17,3,'#54382b');rect(x+6,top+h*.452,13,2,'#ca6546')
       }
     }
     rect(0,y+164,512,7,'#462c20')
   }
 }
}
