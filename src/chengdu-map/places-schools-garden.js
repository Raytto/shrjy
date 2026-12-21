// Ginkgo, sparse ochre trees and an older, pollarded tree at the gate.
// A single tag owns the forked trunk and all the foliage on its limbs.
// Leaf silhouettes and branching use local coordinates, never Math.random.
function autumnTree(x,z,h,mode=0,turn=x+z,tips){
  const first=target.i.length,old=mode===3,poplar=mode===2;
  const bark=old?0x524838:0x55443a;
  const palette=[[0xa0732d,0xe3aa27,0xe3b737,0xf3ce57],[0x6f4d39,0x9d633d,0xc77640,0xe89854],
    [0x3d5b32,0x61803d,0x789443,0x99a94e],[0x394721,0x5c6d2e,0x788337,0x90903f]][mode];
  const radius=old?3.72:h*(poplar?.114:.148),base=old?.51:.201;
  const fork=h*(old?.269:poplar?.32:.284);
  function leaves([u,y,v],r,L,s){
    const top=[u+r*.29,y+L*.701,v],low=[u-r*.08,y-L*.592,v+r*.29];
    if(tips&&r>.338&&y<h*.84&&tips.length<7)tips.push(top);
    let last;
    for(let i=0;i<=5;i++){
      const a=i*twice/5+s,k=r*(1+.26*cos(2*a+s)),b=[u+k*cos(a),y+L*.356*sin(3*a),v+k*sin(a)];
      if(i){
        quad(last,top,b,null,palette[i%2?3:2],grass);
        quad(b,low,last,null,palette[i%3?1:0],grass)
      }
      last=b
    }
  }
  drum(x,z,.05,1.23,base*1.28,base*.98,old?bark:0xd9d1bf,0,8,1,false);
  drum(x,z,1.22,fork,base,base*.78,bark,0,8,1,false);
  if(old){
    for(let i=0;i<6;i++){
      const a=i*1.047;
      rod([x+.92*cos(a),.13,z+.92*sin(a)],[x+.22*cos(a),1.29,z+.22*sin(a)],.193,bark,0,5)
    }
  }else rod([x,fork-.12,z],[x+.14,h*.904,z-.104],base*.595,bark,0,6);
  const n=old?8:poplar?9:12;
  for(let i=0;i<n;i++){
    const a=i*2.398+turn,b=i/n,t=old?.294:b*.565+.303;
    // The pollarded tree stands immediately west of the gate. Keep its
    // low fork, but lift the limbs over the approach to the plaque.
    const overWalk=old?max(0,cos(a)):0;
    const reach=radius*(old?.91-.326*overWalk:(1-b*.47))*(.84+.17*sin(3.1*i+turn));
    const aim=(w,H,d=0)=>[x+w*cos(a+d),H,z+w*sin(a+d)];
    const p=aim(0,h*t),q=aim(reach*.56,h*(t+(old?.254:.086)),.122);
    const r=aim(reach,h*(t+(old?.315:.109))+.37*sin(a)+overWalk*1.76);
    rod(p,q,old?.216:.084,bark,0,5);rod(q,r,old?.149:.054,bark,0,5);
    for(const d of [-1,1]){
      const f=old?.234:.416;
      const k=aim(reach*(1+.17*d),r[1]+.591*d+.46*cos(4*a),d*f);
      rod(q,k,old?.083:.033,bark);
      leaves(k,radius*(old?.37:.327-.071*b),old?1.43:poplar?1.69:1.075,a+d);
      if(!poplar){
        const l=aim(reach*(1.18+.12*d),r[1]-.96-.63*cos(a),d*f*.96);
        rod(r,l,old?.041:.021,bark);
        if(mode!==1||i%3)leaves(l,radius*(old?.256:.174),old?.93:1.08,a);
        const R=reach*(old?1.485:1.273);
        for(const side of [-1,1]){
          const L=aim(R,l[1]+.39*side,d*f*.82+side*.134);
          const tip=aim(R+.24,L[1]-(old?.292:1.018),d*f*.86+.16*side);
          quad(l,L,tip,null,palette[side===1?2:1],grass);
          quad(k,tip,L,null,palette[side===1?3:2],grass);
          if((i+side)%3===0||old)leaves(tip,radius*(old?.163:.097),old?.39:.62,a*1.7)
        }
      }
    }
    if(!old)leaves(aim(reach*.49,q[1]+.411),radius*(poplar?.47:.342),poplar?1.54:1.14,a);
    else{
      rod(aim(.27,1.32),q,.167,0x474332,0,5);
      leaves(aim(.63*reach,q[1]+.64,.037),radius*.263,1.129,a)
    }
  }
  const H=old?fork+.18:h*.67;
  if(typeof CityProps==='undefined')return diskHit(x,z,base,.03,H);
  const [X,Z]=world(x,z);
  return CityProps.tag(target,first,'tree',X,.03,Z,2*base,H,palette[1],
    CityProps.crown(X,h*(old?.661:.68),Z,radius*1.15,h*(old?.52:.62),palette[2]))
}
// A separate bed stays under each gate tree when the wood is removed.
// Its broad stone cap is just above normal step height, clear of the road.
function gateTree(x,side){
  const bed=97.15,z=97.29;
  hit(x,bed,2.96,2,.02,.54);
  box(x,bed,2.89,1.93,.02,.475,0x303436);
  box(x,bed,2.96,2,.454,.522,0x474c4c);
  box(x,bed,2.31,1.37,.522,.532,0x493f2e);
  for(const b of [-1,1]){
    patch(x,bed+b*.837,2.96,.326,.54,0x5b6060);
    patch(x+b*1.315,bed,.33,1.35,.54,0x535b5b);
    patch(x,bed+b*.986,2.956,.023,.542,0x838687);
    patch(x+b*1.467,bed,.023,1.944,.542,0x777b79)
  }
  // All roots, forks and tufts share one destructible span. Local +u
  // points away from the doorway. Two low, spreading tiers leave the
  // inscription visible through the break below the upper branches.
  const first=target.i.length,west=side<0;
  const pt=(u,y,v)=>[x+side*u,y,z+v],bark=0x44382e;
  drum(x,z,.486,1.07,.631,.435,bark,0,9,.86,false);
  drum(x,z,1.03,1.83,.45,.356,0x504436,0,9,.87,false);
  for(let i=0;i<7;i++){
    const a=i*twice/7+.19*side,c=cos(a),s=sin(a);
    const base=pt(.92*c,.515,.493*s-.101),knee=pt(.506*c,.797+.105*cos(3*a),.364*s);
    rod(base,knee,.167,i%2?0x40352a:0x514536,0,5);
    rod(knee,pt(.213*c,1.55+.307*sin(2*a),.17*s),.186,i%2?bark:0x5c503e,0,5)
  }
  const low=pt(-.13,1.52,0),elbow=pt(west?.53:-.41,2.87,-.21),high=pt(.2,4.42,-.08);
  rod(low,elbow,.342,bark,0,7);
  rod(elbow,high,.233,0x423728,0,6);
  const split=pt(west?-.39:.64,1.75,.12);
  rod(pt(west?-.34:.76,.505,-.07),split,west?.312:.268,0x413628,0,7);
  rod(split,pt(west?-1.03:1.15,2.81,.09),.185,bark,0,6);
  const tint=west?[0x1c3226,0x25472c,0x365b34,0x4c713e,0x738b4b]:
                  [0x142d26,0x1e432e,0x28603c,0x397647,0x5c8b54];
  function spray(i,u,y,v,w,d){
    const upper=i>=5,seed=i*2.47+side*.59;
    y+=west?0:upper?.19:-.23;
    const bend=pt(u*.53,y-.44,v*.58),centre=pt(u,y,v);
    rod(i>=11?elbow:upper?high:low,bend,upper?.109:.161,bark,0,5);
    rod(bend,centre,.082,0x534834,0,4);
    const peak=pt(u-.1,y+.515+.083*cos(seed),v-.127),base=pt(u,y-.312,v);
    let prev,edge;
    for(let j=0;j<=9;j++){
      const a=j*twice/9+seed,c=cos(a),s=sin(a);
      const r=1+.086*sin(3*a)+.063*cos(4*a+side),k=.135*sin(2*a)+.063*cos(3*a);
      const leaf=pt(u+w*r*c,y+k,v+d*r*s),rim=pt(u+w*.69*c,y+.32+k*.68,v+d*.69*s);
      if(j){
        quad(peak,prev,rim,null,tint[3+(i+j)%2],grass);
        quad(prev,edge,leaf,rim,tint[2+(i+j)%2],grass);
        quad(edge,base,leaf,null,tint[(i+j)%2],grass);
        const tip=pt(u+w*1.065*cos(a-.31),y+k-.172-.178*abs(sin(a*4)),v+d*1.08*sin(a-.31));
        quad(leaf,tip,edge,null,tint[1+(j%3)],grass)
        if((j+i)%2)quad(rim,leaf,pt(u+w*1.084*cos(a-.13),y+k-.409,v+d*1.1*sin(a-.13)),null,tint[2],grass)
      }
      edge=leaf;prev=rim
    }
  }
  const rows=[
    [-1.72,3.06,west?-.4:-1.02,1.17,.87],[.21,3.16,-.86,1.73,1.08],
    [1.93,3.04,-.18,1.77,.94],[.29,2.95,.09,1.31,.78],[2.9,3.67,-.24,1.35,1.08],
    [-1.57,4.95,-.37,1.32,1.11],[.14,5.19,-.95,1.72,1.26],
    [1.94,4.65,-.78,1.66,1.17],[2.01,4.79,.58,1.49,1.1],
    [-.59,4.95,.62,1.44,1.11],[.72,5.29,.27,1.39,1.28],
    [west?.67:-.11,3.86,.38,1.44,.57],[2.34,west?4.09:3.64,-.56,1.38,1.05]
  ];
  for(let i=0;i<rows.length;i++)spray(i,...rows[i]);
  const H=8.56*.269+.18;
  if(typeof CityProps==='undefined')return diskHit(x,z,.51,.03,H);
  const [X,Z]=world(x,z),[U,V]=world(x+.57*side,z-.18);
  return CityProps.tag(target,first,'tree',X,.03,Z,1.02,H,tint[1],
    CityProps.body(U,4.08,V,7.21,3.73,3.85,tint[2],-model.angle))
}
function gardenCourt(){
  // Planters are set back from the two axial halls, the street-to-track
  // crossing and the outer landings, including at the base of each stair.
  for(const [x,z,w,d] of [[-17.4,-1.82,15.64,6.73],[11.82,-1.71,11.57,6.77],
    [-13,-10.26,16.31,4.53],[10.23,10.46,12.81,4.37]]){
    box(x,z,w,d,.05,.31,0xb9b3a6,paver);
    box(x,z,w-.38,d-.36,.31,.39,0x6e853c,grass);
    fine(()=>{
      for(const b of [-1,1]){
        const V=z+b*(d*.5-.44);
        box(x,V,w-.6,.63,.39,.72,0x415b2c,grass);
        for(let i=0;i<23;i++){
          const X=x+(i-11)*(w-.66)/23;
          const p=V+.127*sin(i*4.98);
          drum(X,p,.67,.94+.102*cos(6.92*i),.227,.174,i%4===2?0xba6640:i%4===1?0x759032:0x95a344,grass,5)
        }
      }
      for(let j=0;j<7;j++){
        const X=x+w*(j-3)*.123;
        drum(X,z+.58,.392,1.416,.86,.473,j%3?0x557335:0x6b8739,grass,6);
        drum(X,z-.622,.37,.853,.622,.34,j%3?0x708c3b:0x92a251,grass,5)
      }
    })
  }
  for(const a of [[-20.64,-1.03,13.86,1],[-15.81,-2.69,17.65],[-13.43,-.79,16.736],
    [-18.27,-9.91,12.23,2],[-10.06,-10.17,15.237,0],[-7.993,-10.38,11.82,1],
    [7.91,-2.53,16.68],[10.21,-.99,18.73],[14.97,-1.41,11.96,1],
    [6.18,10.63,10.42,2],[13.44,10.49,13.45,2]]){
    const [x,z,h,m]=a,tips=[];
    const tree=autumnTree(x,z,h,m,x+z,tips);
    for(const [u,y,v] of tips)schoolChoir.branches.push({u,y,v,tree})
  }
  for(const [x,z,h] of [[-23.21,-1.34,9.4],[16.43,-1.81,9.1],[10.52,10.16,9.35]])shadeTree(x,z,h)
}
function stoneBall(x,z){
  const done=fixture(0x797677,'pillar');
  diskHit(x,z,.282,.036,.63);
  drum(x,z,.039,.163,.209,.174,0x635f59,0,8);
  drum(x,z,.142,.331,.152,.288,0x767374,0,8,1,false);
  drum(x,z,.331,.517,.288,.229,0x928d86,0,8,1,false);
  drum(x,z,.517,.627,.229,.066,0xafa79c,0,8);
  done()
}
// The frontage seen across the blue courts. The outer glass stair,
// gridded panes and lower vine canopy share the existing service wing.
function courtWindows(){
  const x=-38.47,z=-77.81;
  block(x+.63,z,1.72,28.61,0,25.72,0xc9c8bc);
  block(x-1.02,-93.61,2.62,3.26,0,25.87,0x447181,mirrorGlass);
  for(let j=0;j<7;j++){
    const y=3.65*j;
    box(x-1.02,-93.61,2.71,3.39,y+.15,y+.25,iron);
    box(x-.291,z,.43,28.72,y+.096,y+.463,0xf3f1eb);
    if(j===0)continue;
    for(let i=-8;i<=8;i++){
      const Z=z+i*1.647;
      trim(x-.278,Z,1.544,y+.63,2.81,i%4?0x60828d:0x587077,pane,half);
      fine(()=>{
        trim(x-.31,Z,1.57,y+2.6,.061,ivory,0,half);
        trim(x-.31,Z,.054,y+.66,2.74,silver,0,half)
      })
    }
  }
  block(x-1.31,z,2.84,28.43,3.13,3.62,ivory);
  for(let i=-3;i<=3;i++){
    const Z=z+i*4.31;
    block(x-2.21,Z,.41,.42,.05,3.23,0xa7a098);
    trim(x-.247,Z,3.68,.62,2.26,0x38545c,pane,half);
    box(x-2.75,Z,.48,4.39,3.48,3.91,0x425931,grass);
    fine(()=>{
      for(let k=-4;k<=4;k++){
        const v=Z+k*.46,h=3.29-.53*cos(3.3*v);
        drum(x-2.81,v,h,3.97,.133,.426,k%2?0x495c31:0x66793d,grass,6)
      }
    })
  }
}
function moonWall(){
  // Curved centre to the tiled garden screen at the side of the small
  // yard. Keep the narrow footpath on the east side of the screen free.
  // The left end stops short of the three open ground-floor bays.
  const x=-56.12,z=-94.92,w=17.79;
  block(x,z,w,.41,.03,2.47,0xd2cdbd);
  block(x,z,w+.26,.71,2.42,2.62,0x565957,shingle);
  box(x,z,w,.53,.08,.43,0x767772);
  const p=(a,r,v)=>[x+r*cos(a),1.41+r*sin(a),z+v];
  for(let i=0;i<24;i++){
    const a=i*twice/24,b=(i+1)*twice/24;
    quad(p(a,1.32,.391),p(b,1.32,.391),p(b,1.02,.391),p(a,1.02,.391),0x79796e);
    quad(p(a,1.02,.372),p(b,1.02,.372),[x,1.41,z+.372],null,0xeae7d9)
  }
  for(let i=-1;i<=1;i++)box(x+i*2.26,z+.59,2.17,.76,.141,.621,0x637c41,grass)
}
// The narrow return above the short service wing is visible from all six
// badminton courts. The end glazing belongs to this wing's repair span.
function shuttleReturn(){
  const a=.05,c=cos(a),s=sin(a),x=-86.01+16.515*c,z=-48.68+16.515*s;
  const pt=(u,v)=>[x+u*c-v*s,z+u*s+v*c];
  for(let i=0;i<3;i++){
    const h=3.65*i;
    box(...pt(.073,0),.182,10.8,h+.12,h+.34,0xbebbb1,0,a);
    for(const k of [-1,0,1]){
      const v=3.21*k;
      trim(...pt(.031,v),2.44,h+.85,2.14,0x485055,0,half+a);
      trim(...pt(.054,v),2.23,h+.956,1.936,0x667983,pane,half+a);
      box(...pt(.093,v),.21,2.53,h+.79,h+.85,0xcecabd,0,a);
      fine(()=>{
        trim(...pt(.075,v),2.32,h+2.37,.058,0x384344,0,half+a);
        for(const b of [-1,1])trim(...pt(.081,v+.465*b),.052,h+.91,2.05,0x384344,0,half+a)
      })
    }
  }
}
function shuttleYard(){
  const a=.051,c=cos(a),s=sin(a);
  const pos=(u,v)=>[-57.98+u*c-v*s,-59.96+v*c+u*s];
  const draw=(u,v,w,d,y,col)=>patch(...pos(u,v),w,d,y,col,0,a);
  draw(0,0,23.08,28.84,.126,0x3c9384);
  for(let i=-1;i<=1;i++)for(const b of [-1,1])fittedShuttle(...pos(i*7.41,b*7.08),a,0x31759b);
  for(let i=-3;i<=3;i++)stoneBall(...pos(i*3.13,-14.795));
  drum(-71.14,-77.43,.04,.41,2.62,2.68,0x827c74,paver,20,1.52);
  drum(-71.14,-77.43,.41,.48,2.47,2.47,0x536732,grass,20,1.52);
  autumnTree(-71.36,-76.23,17.81);
  autumnTree(-70.87,-79.31,16.72);
  shadeTree(-48.11,-84.71,13.38);
  fine(()=>{
    for(let i=0;i<27;i++){
      const t=i*twice/27;
      drum(-71.14+2.05*cos(t),-77.43+2.97*sin(t),.46,.753,.422,.337,i%3?0x586b34:0x849449,grass,5)
    }
  })
}
