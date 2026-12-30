// Use an index view over the actual chassis for first-person travel.
// Only surfaces ahead of the glass are submitted. No second vertex buffer,
// driver mesh or cabin geometry can invade the road view.
// Moulded scuttle beneath the windshield. Its turned lip closes the cut
// edge of the near bonnet even as the suspension and camera move separately.
function dashTop(p){
 const g=new MeshKit(),sports=p.race,trail=p.id===4;
 const z0=p.cabin[0]-(p.id===2?.073:.042),Y=p.cabin[5]-(sports?.013:trail?.031:.046);
 const W=p.W;
 function pt(u,t,h=0){
    return [W*u,Y-.058*u*u+.009*t+t*(1-t)*.069+h,
       z0+(sports?.54:.41)*t+.151*u*u]
 }
 const strip=(s,start,end,top,under,y,col,n=12)=>{
    const rows=[];
    for(let i=0;i<=n;i++){
       const u=mix(start,end,i/n)*s;
       rows.push([pt(u,top,y),pt(u,under,y)])
    }
    g.strip(rows,col);
 };
 for(let s of both){
    strip(s,0,1.014,-.11,.031,0,0x172636);
    strip(s,0,1.014,.031,.69,0,0x25374b);
    strip(s,0,1.014,.69,1.11,0,0x172432);
    const lip=[],wall=[];
    for(let j=0;j<=12;j++){
       const u=s*1.014*j/12,q=pt(u,1.11);
       lip.push([q,shift(q,0,-.587,.119)]);
       const w=pt(s*1.014,mix(-.11,1.11,j/12));
       wall.push([w,shift(w,-.019*s,-.531,.011)])
    }
    g.strip(lip,ink);g.strip(wall,carbon);
    // Wrap the return into the inner door, visible on a deliberate glance.
    const nose=pt(1.014*s,-.11),aft=pt(1.014*s,1.11);
    const edge=[nose,aft,[s*W*.981,Y-.063,-.217],[s*W*.967,Y-.072,.345],
       [s*W*.941,Y-.093,.846],[s*W*.906,Y-.115,1.134]];
    const inner=edge.map(v=>shift(v,s*-.048,-.011,.005));
    g.link(edge,inner,iron);
    g.link(inner,inner.map(v=>shift(v,0,-.492,.022)),carbon);
    g.rail(inner.map(v=>shift(v,-s*.007,-.017)),.013,.008,grey);
    g.rail(inner.map(v=>shift(v,-s*.014,-.054)),.016,.014,sports?body:iron);
    const top=inner[inner.length-1],mid=[0,Y-.128,1.177];
    g.q(top,mid,shift(mid,0,-.49),shift(top,0,-.49),carbon);
    g.pipe(mid,top,.027,.025,iron);
    g.pipe(shift(mid,0,-.044,-.012),shift(top,0,-.044,-.012),.011,.009,grey);
    strip(s,.017,.944,.526,.553,.004,0x687b86);
    strip(s,.021,.934,.557,.576,.004,sports?body:0x425962);
    strip(s,.803,.906,.081,.403,.002,0x172330,3);
    strip(s,.816,.895,.115,.356,.005,0x0c141c,3);
    for(let j=0;j<4;j++){
       const v=.144+j*.049;
       g.rail([pt(.815*s,v,.01),pt(.892*s,v,.01)],.005,.005,0x374758)
    }
    const l=trail?.416:.121,r=trail?.57:.663;
    strip(s,l,r,.073,.323,.003,0x101c25);
    for(let j=0;j<3;j++)strip(s,l+.009,r-.009,.096+j*.073,.117+j*.073,.0041,0x4a5f6a);
    const n=trail?5:13;
    for(let j=0;j<n;j++){
       const x=s*mix(l+.01,r-.01,(j+.5)/n);
       g.rail([pt(x,.089,.005),pt(x,.321,.005)],.006,.0049,0x354556)
    }
 }
 return g.batch(1)
}
function bonnetPass(c,p){
 const shape=bake(p,0);
 if(!shape.front){
    const src=shape.g.g,P=src.attributes.position.array,indices=src.index.array;
    const list=[],near=p.cabin[0]+.084,maxY=p.cabin[5]+.106;
    for(let i=0;i<indices.length;i+=3){
       const a=indices[i]*3,b=indices[i+1]*3,d=indices[i+2]*3;
       if(max(P[a+2],P[b+2],P[d+2])>near||min(P[a+1],P[b+1],P[d+1])>maxY||
          max(P[a+1],P[b+1],P[d+1])<p.r*.844)continue;
       list.push(indices[i],indices[i+1],indices[i+2])
    }
    const g=new T.BufferGeometry();g.setIndex(list);
    shape.cockpit=dashTop(p);
    shape.front=new Batch(g,1,true,false,false,painted);g.dispose();
    for(const k in src.attributes)if(k!=='detail')shape.front.g.setAttribute(k,src.attributes[k])
 }
 const hp=clamp(c.hull/c.hullMax);
 trs(O,c.x,Tyres.bodyY(c)+(c.heave||0)+pavingLift(c)-(c.def.rideDrop||0),c.z,1,1,1,-(c.a||0),c.pitch||0,c.roll||0);
 const paint=c.color??c.def.color??0x327ea9,condition=StreetDamage.pack(c,hp+(strike(c)?.mask||0)),swing=roofPack(c,5);
 put(shape.front,O,paint,condition,brakeMode(c),lightPack(c),swing);
 if(c.mods?.stripe)fittedTrim(c,O,p,0,hp,paint,condition,swing,true);
 put(shape.cockpit,O,c.color??c.def.color??0x327ea9,1,0,0,0)
}
function draw(c,base){
 if(!c||c.rig||c.style>=15&&c.style<22)return base(c);
 if(c.style===39)return drawTipper(c);
 if(c.style===47)return drawQingjiang(c);
 if(c.style===48)return drawCybercab(c);
 if(c.def?.open)return RaceBodies.draw(c);
 const p=coach(c.style);
 if(!p)return base(c);
 if(c.dead)return;
 if(c===vehicle){
    if(modeCam===1&&typeof drawCab==='function'){
       if(!viewer&&!director&&!mutedUI&&c.eyeAt===sim)bonnetPass(c,p);
       return
    }
    if(c.nearLens&&modeCam===0&&!viewer&&!director)return
 }
 const eye=camera.position,d=(eye.x-c.x)**2+(eye.y-c.y)**2+(eye.z-c.z)**2;
 const scale=quality===0?.68:quality===2?1.224:1;
 const d2=d/(scale*scale);
 const level=c===vehicle||d2<42*42?0:d2<98*98?1:2;
 // Prepare the next LOD during slack frames. Skip an already cached
 // variant and let an urgent, close encounter finish that exact job.
 if(level===2&&d2<139*139&&!cache[p.id*3+1])queueShape(p,1);
 if(level===1&&d2<75*75&&!cache[p.id*3])queueShape(p,0);
 const hp=StreetDamage.mask(c)?1:c.hullMax?clamp(c.hull/c.hullMax):1,col=c.color??c.def?.color??0x327ea9;
 trs(O,c.x,Tyres.bodyY(c)+(c.heave||0)+pavingLift(c)-(c.def.rideDrop||0),c.z,1,1,1,-(c.a||0),c.pitch||0,c.roll||0);
 const condition=StreetDamage.pack(c,hp+(strike(c)?.mask||0));
 if(level===2){
    if(!put(distant(p),O,col,condition,c.brake>0?1:0,c.hull<c.hullMax||c.sidePark?lightPack(c):c.siren?1:0,roofPack(c,0)))return base(c);
    return
 }
 const model=bake(p,level),swing=roofPack(c,level?0:-clamp(c.door||0,0,1.442));
 if(!put(model.g,O,col,condition,brakeMode(c),lightPack(c),swing))return base(c);
 if(vehicle&&vehicle!==c&&typeof VehiclePieces!=='undefined')
   VehiclePieces.anticipate(vehicle,c,level?cache[p.id*3]:model);
 stamps(c,d,hp);
 const path=level?0:wipeGlass(c,O,hp);
 put(model.v,O,col,condition,path,!level&&windscreens[c.style]?glassSill(c.style):0,swing);
 rolling(c,p,O,level,hp);
 movingParts(c,O,p,level,hp,col);
 if(c.mods)fittedTrim(c,O,p,level,hp,col,condition,swing);
 passengers(c,O,p,level)
}
// Far cars still carry their own colour and brake lamps. A single instanced
// shell includes simplified tyres, windows and special roof furniture.
function distant(p){
 if(grain[p.id])return grain[p.id];
 const {id,W,H,rise,axle,track,r,tyre,field,race,roof,cabin}=p;
 const g=new MeshKit(p.H);
 const n=p.slices.length-1,tail=p.slices[n][0];
 let list=[-H,-H+.268,-axle*.5,-.054,axle*.5,tail-.208,tail];
 if(id===3)list.splice(4,0,.971);
 let rows=list.map(z=>{
    let [w,h,k]=profile(p,z);
    const seat=z>cabin[0]&&z<cabin[3];
    const t=seat?belt(p,z):max(h+.014,k+.019);
    const y=id===3&&z>.975?k+.014:t;
    let w1=w*.968,lo=rise+.043;
    return [[-.919*w,lo,z],[-w,y-.062,z],[-w1,y,z],[w1,y,z],[w,y-.062,z],[.919*w,lo,z]]
 });
 for(let j=1;j<rows.length;j++){
    let a=rows[j-1],b=rows[j];
    for(let i=0;i<5;i++)g.q(a[i],b[i],b[i+1],a[i+1],id===3&&i===2&&j>4?carbon:body);
    g.q(a[0],b[0],b[5],a[5],carbon)
 }
 g.face(rows[0],body);g.face(rows[rows.length-1],body);
 let [f,a,b,z,w,u,y]=cabin;
 let side=(s,h)=>[[s*W*.91,u-.058,f],[s*w,roof-.024,a],[s*w,roof-.024,b],[s*W*.911,y-.058,z]];
 const l=side(-1),q=side(1);
 g.q(l[0],q[0],q[1],l[1],pane);g.q(l[2],q[2],q[3],l[3],pane);
 g.q(l[1],q[1],q[2],l[2],id===4||id===2?carbon:body);
 for(let s of both){
    let v=s<0?l:q;
    if(id!==4){
       g.face(v,0x293d55,pane);
       // Keep A pillars, rear rake and side glass breaks visible on the skyline.
       function edge(start,end,w,col){
         const a=shift(start,s*.016),b=shift(end,s*.016);
         const r=shift(a,0,0,w),t=shift(b,0,0,w);
         g.q(a,b,t,r,col)
       }
       edge(v[0],v[1],.094,body);edge(v[3],v[2],race?-.206:-.13,body);
       if(!race)edge(lerp3(v[0],v[3],.425),lerp3(v[1],v[2],.425),.086,ink);
       if(id===35)edge(lerp3(v[0],v[3],.712),lerp3(v[1],v[2],.712),.103,body);
       g.q(shift(v[1],s*.019),shift(v[2],s*.019),shift(v[2],s*.021,-.055),shift(v[1],s*.021,-.055),body);
       const k=s*W*1.009;
       g.q([k,rise+.055,-.947],[k,rise+.058,.963],[k,rise+(race?.284:.147),.832],[k,rise+.143,-.841],carbon)
    }
    else{
       g.pipe(v[0],v[1],.096,.108,ink);g.pipe(v[2],v[3],.091,.1,iron)
    }
    for(let end of both){
       const front=end<0,e=front?-H:tail;
       let w=profile(p,e)[0],x=s*w,Y=profile(p,e)[2]-.062;
       const y=front?Y:id===4?.753:Y;
       let point=[x*.534,y,e+end*.016],corner=[x*.947,y,e+end*.016],last=[x*1.036,y+.052,e-end*.137];
       g.q(point,corner,upward(corner,-.107),upward(point,-.093),front?led:stop);
       g.q(corner,last,upward(last,-.058),upward(corner,-.101),front?led:stop);
       const z=end*axle*.5,R=r*.989;
       const circle=(x0,k)=>Array.from({length:8},(_,i)=>[x0,r+k*cos(TAU*i/8),z+k*sin(TAU*i/8)]);
       const X=s*(W+.014);
       let u=circle(X,R);
       const rim=circle(X+s*.014,r*.576);
       g.link(u,circle(s*W*.769,R),black,true);
       g.link(u,rim,0x20252c,true);g.face(rim,race?silver:grey);
    }
    g.q([s*W*.894,rise+.047,-H+.027],[s*W*.913,rise+.081,-H+.027],[s*W*.862,rise+.058,-H-.014],[s*W*.876,rise+.035,-H-.014],grey)
 }
 g.box(0,rise+.112,-H-.01,W*.942,.128,.03,carbon);
 g.q([-W*.77,rise+.029,tail+.011],[W*.77,rise+.029,tail+.011],[W*.849,rise+.151,tail+.011],[-W*.849,rise+.151,tail+.011],carbon);
 if(id===1){
    g.box(0,1.612,0,.577,.156,.274,amber);
    for(let s of both){
       const x=s*W*1.006;
       g.q([x,.663,-.912],[x,.664,.934],[x,.731,.934],[x,.731,-.912],ink);
       g.q([x,.737,-.912],[x,.737,.934],[x,.785,.934],[x,.785,-.912],silver)
    }
 }
 if(id===6)g.q([-.62,.694,tail+.02],[.62,.694,tail+.02],[.62,.651,tail+.02],[-.62,.651,tail+.02],stop);
 if(id===12){
    for(let s of both){
       g.box(.264*s,1.613,-.019,.513,.161,.289,s>0?0xe52e29:0x2066bc,s>0?red:blue);
       g.box(.963*s,.632,0,.079,.221,1.814,navy)
    }
 }
 if(id===4)g.disc(0,1.128,2.288,.423,.292,carbon,2,0,8);
 if(race&&id!==29){
    const y=id===2?.96:id===5?1.119:.946;
    g.box(0,y,H-.216,1.723,.073,.192,carbon);
    for(let s of both){
       let x=s*.49;
       const k=H-.214;
       g.q([x,.751,k-.127],[x,.738,k-.011],[x,y,k+.009],[x,y,k-.089],carbon);
       if(id!==6)g.q([x-.053,.753,k],[x+.053,.753,k],[x+.053,y,k],[x-.053,y,k],iron)
    }
 }
 if(id===3)g.box(0,1.103,2.481,1.673,.087,.109,iron);
 return grain[p.id]=g.batch(336)
}
