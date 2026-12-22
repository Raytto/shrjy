// Two shared bilingual signs. Reuse the visible planes on the next street
// instead of retaining a mesh or a canvas for every address visited.
const plates=[],signs=[],base=M();
let signCount=0;
function label(campus){
 const canvas=document.createElement('canvas');
 canvas.width=640;canvas.height=132;
 const g=canvas.getContext('2d'),paper='#fff3d8';
 g.fillStyle=campus?'#19396f':'#12564f';g.fillRect(0,0,640,132);
 g.lineJoin=g.lineCap='round';g.strokeStyle='#ffd078';g.lineWidth=3;g.strokeRect(5,5,630,122);
 g.save();g.translate(81,65);g.lineWidth=6;
 g.beginPath();g.arc(0,-28,9,PI,.5*PI);g.lineTo(0,-11);g.lineTo(47,15);g.lineTo(-47,15);
 g.lineTo(0,-11);g.stroke();g.restore();
 g.fillStyle=paper;g.textAlign='center';g.textBaseline='middle';
 g.font='900 72px "Microsoft YaHei",sans-serif';g.fillText(campus?'四 中 校 服':'街 头 衣 摊',366,51,453);
 g.font='700 25px Arial,sans-serif';g.fillStyle='#ffd078';
 g.fillText(campus?'SHISHI   /   UNIFORMS':'CHENGDU   /   STREET WEAR',366,103,460);
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.NoColorSpace;
 return new T.MeshBasicMaterial({map,toneMapped:false})
}
function nameplate(o){
 const key=Number(!o.id),material=signs[key]??=label(key);
 let face=plates[signCount++];
 if(!face){
   face=new T.Mesh(new T.PlaneGeometry(2.38,.491),material);
   plates.push(face);scene.add(face)
 }
 face.visible=true;face.material=material;
 face.position.set(o.x+o.s*.606,o.y+2.365,o.z+o.c*.606);
 face.rotation.y=o.a
}
function fixture(o,d,emit=model){
 const f=trs(base,o.x,o.y,o.z,1,1,1,o.a),campus=!o.id;
 const fine=d<21**2,mid=d<42**2;
 const dark=0x23384a,paper=0xffefcd,metal=0x62777a,honey=0xf9ba59,oak=0xb77847;
 const tint=campus?0x2155a9:0x178577,navy=campus?0x19396f:0x12564f;
 const box=(x,y,z,w,h,l,c,roll=0,pitch=0,t=0)=>emit(f,x,y,z,w,h,l,c,t,0,pitch,roll);
 const round=(x,y,z,w,h,l,c)=>emit(f,x,y,z,w,h,l,c,0,0,0,0,wheel);
 // Folding canopy above a left rail and a right counter. Its roof,
 // rack and display all use the same local frame as their hit boxes.
 const count=mid?11:5,width=3.26/count;
 for(let i=0;i<count;i++){
   const x=((i+.5)-count*.5)*width,color=i%2?paper:tint;
   box(x,2.489,-.176,width,.078,1.429,color,0,.13);
   box(x,2.291,.503,width,.203,.048,color);
   if(fine)box(x,2.19,.506,width-.012,.027,.054,honey)
 }
 box(0,2.365,.542,2.455,.54,.087,navy);
 if(emit===model)nameplate(o);
 for(const s of [-1,1]){
   box(s*1.487,1.29,-.45,.064,2.58,.064,metal);
   box(s*1.487,.085,-.15,.11,.13,.876,dark);
   if(mid){
     box(s*1.484,2.419,.021,.065,.055,.932,metal,0,.13);
     box(s*1.486,2.143,-.12,.041,.763,.044,metal,0,.97);
     box(s*1.475,.051,-.583,.132,.103,.137,dark)
   }
 }
 box(-.78,2.081,-.095,1.526,.047,.055,honey);
 box(-.065,1.094,-.095,.042,2.041,.046,metal);
 box(-.78,.335,-.08,1.421,.094,.57,oak);
 box(.76,.858,.24,1.57,.086,.76,oak);
 box(.76,.468,.574,1.496,.731,.035,navy);
 box(.76,.75,.598,1.55,.16,.035,tint);
 for(const x of [.065,1.461])for(const z of [-.082,.568])box(x,.416,z,.061,.833,.059,dark);
 if(mid){
   box(.76,.129,.599,1.49,.041,.042,honey);
   box(.76,.662,.6,1.489,.019,.044,honey);
   for(const q of [-1,1])box(.76+q*.176,.412,.599,.382,.033,.026,honey,-q*.39);
   box(.76,.342,.602,.687,.035,.021,honey);
   box(.76,.56,.602,.039,.171,.027,honey);
   box(.718,.618,.602,.106,.038,.027,honey);
   box(.665,.594,.602,.032,.067,.027,honey);
   box(.76,2.312,-.141,1.08,.042,.092,0xffdfaa,0,0,7)
 }
 const shirt=campus?0xf4f8f5:o.id%3?0xffb848:0xf98a71,jeans=campus?0x213973:0x304e6c;
 // A light wire triangle holds each piece. Keep the sleeves and twin
 // trouser legs readable at a distance even after the trim is culled.
 if(mid)for(const x of [-1.103,-.436]){
   box(x,2.023,-.053,.02,.137,.017,metal);
   box(x,2.098,-.09,.018,.019,.101,metal);
   box(x,1.839,-.051,.441,.024,.039,oak);
   for(const b of [-1,1])box(x+b*.109,1.9,-.052,.261,.024,.034,oak,-b*.505)
 }
 box(-1.103,1.514,-.011,.438,.663,.121,shirt);
 for(const b of [-1,1]){
   const x=-1.103+b*.279;
   box(x,1.665,-.012,.142,.342,.124,shirt,b*.32);
   box(-.436+b*.111,1.25,-.018,.185,.916,.139,jeans,b*.034);
   if(mid){
     box(x,1.677,.056,.042,.326,.021,campus?tint:paper,b*.32);
     box(x+b*.046,1.525,-.01,.147,.049,.136,campus?tint:paper,b*.32);
     box(-1.103+b*.139,1.798,.057,.19,.074,.024,campus?tint:paper,-b*.16);
     box(-.436+b*.188,1.25,.074,.023,.9,.017,paper,b*.034)
   }
 }
 box(-.436,1.709,-.017,.42,.213,.158,jeans);
 if(mid){
   box(-.436,1.799,-.013,.435,.067,.161,navy);
   box(-1.103,1.834,-.009,.153,.09,.133,campus?tint:paper);
   box(-1.103,1.864,.064,.103,.035,.019,navy);
   if(campus){
     box(-1.103,1.35,.057,.441,.151,.022,tint);
     box(-1.103,1.502,.08,.014,.663,.016,navy);
     box(-1.21,1.665,.063,.058,.058,.018,tint,.785)
   }else for(let i=0;i<3;i++)box(-1.103,1.273+i*.122,.058,.438,.053,.017,paper);
   for(let i=0;i<3;i++){
     const x=-1.257+.475*i;
     box(x,.492,-.033,.417,.211,.423,i===1?honey:navy);
     box(x,.581,-.034,.431,.056,.435,paper);
     if(fine)box(x-.061,.477,.19,.201,.064,.012,0xf0eece)
   }
 }
 // Folded tees, two hats and a pair of lace-ups stay on the counter.
 for(let j=0;j<(mid?4:2);j++){
   const color=[0x246c87,paper,0xe88268,0xffc466][j];
   const x=.3+.018*sin(5*j),y=.942+j*.079;
   box(x,y,.28,.432,.072,.433,color);
   if(fine){
     box(x,y-.011,.49,.417,.048,.045,color);
     box(x+.1,y+.001,.515,.049,.037,.008,paper)
   }
 }
 for(const z of [.067,.412]){
   const x=z>.2?.82:.757,c=z>.2?0xe5694d:tint;
   round(x,.92,z,.34,.037,.35,c);round(x,.993,z,.242,.139,.242,c);
   if(fine){
     round(x,1.061,z,.223,.028,.222,c);
     round(x,.96,z,.253,.03,.25,paper)
   }
 }
 for(const b of [-1,1]){
   const x=1.249+b*.104;
   box(x,.928,.276,.171,.048,.367,paper);
   box(x,.994,.254,.164,.097,.33,0x5caeb1);
   box(x,1.041,.147,.157,.103,.144,0x338592);
   if(fine){
     box(x,1.005,.428,.164,.051,.053,paper);
     for(let j=0;j<3;j++)box(x,1.049,.246+j*.053,.107,.017,.014,paper)
   }
 }
}
function draw(){
 signCount=0;
 for(const face of plates)face.visible=false;
 if(!guard||Online.arena||director||viewer||Subway.active()||gate==='home')return;
 for(const o of sites.values()){
   const p=camera.position,d=d2(o,p)+(o.y-p.y)**2;
   if(d>(budget.tier<=1?48:81)**2)continue;
   if(d>10**2){
     const h=V(o.x,o.y+1.28,o.z).project(camera);
     if(h.z>1||abs(h.x)>1.42||abs(h.y)>1.52)continue
   }
   fixture(o,d);
   if(!o.host.captured&&!o.host.streetDown){
     o.host.wave=Number(sim-o.hailed<1.4);
     o.host.a=o.a+.074*sin(sim*.9+o.id);
     personMesh(o.host)
   }
 }
}
function shadows(blob){
 if(!guard||Online.arena||director||viewer)return;
 for(const o of sites.values())if(d2(o,camera.position)<39**2){
   blob(o.x,o.y,o.z,3.18,1.544,-o.a);
   if(!o.host.streetDown&&!o.host.captured)blob(o.host.x,o.y,o.host.z,.68,.62,-o.a)
 }
}
