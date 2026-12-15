// Split a facade, slab or pavement only after the first small hit.
// Each section inherits its share of support and its original UV rectangle.
function chipPanel(o,p,data=null){
 if(!o||o.dead||o.falling||o.partial||!o.draw.length||!(o.type==='wall'||o.type==='floor'||o.type==='pave'))return o;
 const ref=o.draw[0],m=ref.m.elements,B=ref.B;
 if(B!==stat&&B!==street||abs(m[1])+abs(m[9])+abs(m[4])+abs(m[6])>.002||ref.t!==floor(ref.t)||ref.t>=80&&ref.t<144)return o;
 const width=hypot(m[0],m[2]),height=abs(m[5]),depth=hypot(m[8],m[10]);
 const ground=o.type==='pave',slab=o.type==='floor'||ground;
 if(!width||!height||!depth||!slab&&depth>1.23)return o;
 const side=ground?2:slab?2.08:1.49;
 const nx=clamp(round(width/side),1,8),ny=clamp(round((slab?depth:height)/side),1,8);
 if(nx*ny<=1||B.mesh.count+nx*ny+1>=B.cap||B===stat&&B.mesh.count>B.cap-6400)return o;
 const rot=atan2(m[8],m[10]),co=cos(rot),si=sin(rot);
 const X=m[12],Y=m[13],Z=m[14],q=B.a;
 const hx=(x,z)=>(x-X)*co-(z-Z)*si;
 const hz=(x,z)=>(x-X)*si+(z-Z)*co;
 const uvX=q.getY(ref.k)/nx,uvY=q.getZ(ref.k)/ny,ao=q.getW(ref.k);
 const idx=(x,y,z)=>{
   const a=clamp(floor((hx(x,z)/width+.5)*nx),0,nx-1);
   const b=clamp(floor(((slab?-hz(x,z)/depth:(y-Y)/height)+.5)*ny),0,ny-1);
   return b*nx+a
 };
 const meta=o.draw.splice(1),cells=[];setHidden(o);
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
   const a=width*((i+.5)/nx-.5),d=(j+.5)/ny-.5;
   const h=slab?height:height/ny,b=slab?-d*depth:0;
   const x=X+a*co+b*si,y=slab?Y:Y+height*d,z=Z-a*si+b*co;
   const t=ref.t+(64*i+j)/8192;
   const child=piece(o.b,o.type,x,y,z,width/nx,h,slab?depth/ny:depth,ref.c,t,o.l,rot,uvX,uvY,ao,B);
   child.test=pass;child.partial=true;child.color=o.color;child.weight=(hitTypes[o.type]||0)/(nx*ny);
   child.solid=o.solid;
   if(ground)paving.set(gkey(x,z),child);
   cells.push(child)
 }
 for(let g of meta){
   const m=g.m.elements,c=cells[idx(m[12],m[13],m[14])];c.draw.push(g)
 }
 if(data)Object.assign(data,{nx,ny,slab,rot,width,height,depth,cells,o});
 return cells[idx(p.x,p.y,p.z)]
}
function smallHit(o,p,r=1){
 if(!o||o.dead)return 0;
 if(o.terrain)return cutStone(p,clamp(r,.33,1.11),3.04,true);
 if(o.virtual){if(!removePavement(o))return 0;explodePiece(o,p,3.64,false,true);bedDirty=reflectDirty=shadowDirty=true;return 1}
 if(!o.draw?.length)return 0;
 if(o.b?.framePlan)Interior.prime(p,2);
 const d={},s=chipPanel(o,p,d);if(s!==o)BrokenRim.apply(d,new Set([s]));
 explodePiece(s,p,3.647,!!s.falling,true);
 if(s.b&&!s.b.fall)testSupport(s.b,p);
 if(s.type==='span'||s.type==='girder')for(const a of track)if(!a.dead&&a.supports?.length&&a.supports.every(k=>k.dead))explodePiece(a,p,4);
 shadowDirty=reflectDirty=bedDirty=true;return 1
}


// Fracture individual panes on the rim of an opening. Keep the parent UV span.
// Cut ends are transient batches owned by the matching intact child.
const BrokenRim=(()=>{
 const cells=[],jump=M(),rim=M();
 const ash=[0x33373c,0x45464a,0x2d3038,0x515154],stone=[0x9e9384,0xc5b7a4,0x6a6c71,0x898686],shades=[0xa4cbe4,0xe3f5ff,0x718b9f,0x5f7789];
 function add(o,side,isFloor,angle,u,v,gap,isWindow){
    const base=M().makeRotationY(angle).setPosition(o.x,o.y,o.z);
    if(isFloor)base.multiply(jump.makeRotationX(-HPI));
    const flip=side===0?0:side===1?-HPI:side===2?PI:HPI;
    base.multiply(jump.makeRotationZ(flip));
    let width=side%2?v:u,rise=side%2?u:v;
    base.multiply(jump.makeTranslation(0,rise*.5,0));
    const g={o,draw:[]};
    // Narrow edge, broken teeth, short lengths of exposed trim.
    const tone=pick(ash);
    g.draw.push([7,base.clone().multiply(trs(jump,0,.009,0,width*.956,.066,gap+.032)),tone,0]);
    let n=clamp(ceil(width*1.85),2,6);
    for(let i=0;i<n;i++){
      const flat=(i+.5)/n-.5,glass=isWindow&&rnd()<.39;
      const dim=rr(.77,1.04)*width/n,dep=rr(.132,.415)*min(v,u,1.37);
      const h=glass?.049:rr(.32,.96)*gap;
      const at=base.clone().multiply(jump.makeTranslation(width*flat,dep*.208,glass?gap*.39:rr(-.033,.033)));
      at.multiply(rim.makeRotationZ(rr(-.39,.39)));
      at.multiply(trs(jump,0,0,0,dim,h,dep,0,-HPI+rr(-.25,.25)));
      const beam=rnd()<.25;
      g.draw.push([glass?3:beam?5:4,at,glass?pick(shades):rnd()<.5?tone:pick(stone),glass?6:0]);
      if(rnd()<.26){
         const length=dep*rr(1.41,2.64);
         const bar=base.clone().multiply(trs(jump,width*flat,length*.41,.023,length,.041,rr(.037,.101),rr(-.12,.12),0,HPI+rr(-.52,.52)));
         g.draw.push([7,bar,0x353842,0])
      }
    }
    if(cells.length>3350)cells.splice(0,245);cells.push(g)
 }
 function apply(data,cut){
   const {nx,ny,slab,rot,width,height,depth,cells:items,o}=data;
   const prev=seed;seed=(round(abs(o.y+o.x*671+o.z*1297))*41271823)>>>0;
   for(let i=0;i<items.length;i++){
     if(cut.has(items[i]))continue;
     const col=i%nx,row=floor(i/nx),around=[row+1<ny?i+nx:-1,col+1<nx?i+1:-1,row>0?i-nx:-1,col>0?i-1:-1];
     for(let j=0;j<4;j++)if(around[j]>=0&&cut.has(items[around[j]])){
       add(items[i],j,slab,rot,width/nx,(slab?depth:height)/ny,slab?height:depth,!slab&&o.type==='wall')
     }
   }
   seed=prev
 }
 function hit(o,p,r,out){
   if(o.partial||o.falling||o.dead||!o.b||o.type!=='wall'&&o.type!=='floor'||o.draw.length>28||o.footRails||stat.mesh.count>stat.cap-14500||max(o.w,o.h,o.d)<2.68||max(o.w,o.h,o.d)>15||pointGap(p,o)<r-3.64)return false;
   const front=o.draw[0];if(!front||front.B!==stat||abs(front.m.elements[12]-o.x)+abs(front.m.elements[13]-o.y)+abs(front.m.elements[14]-o.z)>.178)return false;
   const d={},t=chipPanel(o,p,d);
   if(t===o)return false;
   const cut=new Set([t]);
   for(let k of d.cells){
      const noise=sin(k.x*71.957+k.y*151.381+k.z*28.846);
      if(pointGap(p,k)<=r+.85+.778*noise)cut.add(k)
   }
   if(cut.size<d.cells.length)apply(d,cut);
   for(let s of cut)out.push(s);
   return true
 }
 function draw(){
    const p=camera.position;let n=0;
    for(let i=cells.length-1;i>=0;i--){
       const a=cells[i],o=a.o;
       if(o.dead||o.falling){cells[i]=cells[cells.length-1];cells.pop();continue}
       if(n>310+budget.tier*101||(o.x-p.x)**2+(o.y-p.y)**2+(o.z-p.z)**2>(budget.minorDistance+17)**2)continue;
       for(let [k,m,c,t] of a.draw){Shatter.splinter(k,m,c,t);n++}
    }
 }
 return {draw,hit,apply,reset(){cells.length=0},get count(){return cells.length}}
})();
