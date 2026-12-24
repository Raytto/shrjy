// Actual walkable shells belong to the matching Wenmiao or Shuhua wing.
// Desks use the same aisle plan in every client. Their detailed meshes are
// near-field only and never participate in room state or random seeding.
const classrooms=[],shuRooms=[],fitted=new Set(),classTube=251;
function classWing(x,z,w,d,levels,a,gallery,rise,hall,shu){
  const ca=cos(a),sa=sin(a),front=d/2-gallery,back=-d/2,depth=d-gallery;
  const pos=(u,v)=>[x+ca*u-sa*v,z+sa*u+ca*v];
  const wall=(u,v,l,b,h,H,c=ivory,m=0)=>block(...pos(u,v),l,b,h,H,c,m,a);
  const band=(u,v,l,b,h,H,c,m=0)=>box(...pos(u,v),l,b,h,H,c,m,a);
  const mask=(u,v,l,b,h,H)=>hit(...pos(u,v),l,b,h,H,a);
  const mid=(front+back)/2,halfHall=hall*.5;
  const key='a'+(model.avenue*100+seq+1);
  const wing=typeof SchoolRooms!=='undefined'?SchoolRooms.wings.get(key):null;
  const cuts=wing?.cuts||(shu?Array.from({length:shu.count+1},(_,i)=>-w/2+shu.setback+i*(w-shu.setback)/shu.count):
     hall?[-w*.5,-14.66,-halfHall,halfHall,14.66,w*.5]:[-w*.5,0,w*.5]);
  if(shu?.setback)wall((cuts[0]-w/2)*.5,mid,shu.setback,depth,0,rise*levels,shu.tiles);
  for(const u of cuts)wall(u,mid,.22,depth,0,rise*levels,0xdcd7c8);
  for(let k=0;k<levels;k++){
    const y=.14+k*rise,H=y+rise-.22;
    wall(0,mid,w,depth,k?y-.253:0,y,0xb3ada0,paver);
    if(hall&&k>0){
      wall(0,back+.095,hall,.19,y,H,0xebe6d9);
      wall(0,front-.086,hall,.173,y,H,0xdbd5c9);
      trim(...pos(0,front+.02),hall-.66,y+.867,1.96,0x455259,pane,a)
    }
    for(let j=1;j<cuts.length;j++){
      const l=cuts[j-1],r=cuts[j],u=(l+r)*.5,W=r-l-.204;
      if(hall&&abs(u)<halfHall)continue;
      const door=l+1.879,left=l+2.76,right=r-2.76,glass=right-left;
      // Two real doorways. Short transoms and sill/knee walls leave the
      // main face of the glass independently identifiable to damage logic.
      const backV=back+.102,face=front-.101;
      for(const [U,V,D] of [[u,backV,W],[u,face,glass]]){
        wall(U,V,D,.2,y,y+.908,0xdbd7c8);
        wall(U,V,D,.11,y+.908,y+2.982,0x435860,pane);
        wall(U,V,D,.2,y+2.982,H,0xe6e1d5)
      }
      for(const b of [-1,1]){
        const U=b<0?l+.58:r-.58;
        wall(U,face,1.028,.2,y,H,0xe5dfd1);
        wall(b<0?door:r-1.879,face,1.776,.206,y+2.542,H,0xd7d1c3);
        const X=b<0?l+1.051:r-1.051;
        band(X,front-.533,.111,1.02,y,y+2.49,0x734f39);
        band(X,front-.561,.14,.72,y+1.18,y+2.269,0x33424a,pane);
        fine(()=>{
          const X=b<0?door:r-1.879;
          band(X,face,1.851,.279,y+2.476,y+2.59,iron);
          band(X,front+.028,1.652,.058,y+2.64,y+2.947,0x3d5053,pane)
        })
      }
      // Continuous chalk surface. A rolled-up projection screen above the
      // frame leaves the centre clear for writing from either aisle.
      const boardW=min(5.03,depth-1.25);
      band(l+.157,mid,.094,boardW+.17,y+.894,y+2.731,0x45392f);
      band(l+.216,mid,.047,boardW,y+.956,y+2.664,0x265248);
      const [X,Z]=world(...pos(u,mid));
      const data=wing?.rooms.find(q=>q.k===k&&q.j===j-1);
      const room={k,l,r,back,front,mid,pos,a,y,door,X,Z,site:model,owner:model.hit[model.hit.length-1],bins:[],rev:0,data};
      (shu?shuRooms:classrooms).push(room);
      if(data)data.available=item=>classAvailable(room,item);
      // Use a paired desk, not a whole classroom, as the unit of support.
      function bin(i,U,V,w,d,h){
        const [x,z]=world(...pos(U,V));
        mask(U,V,w,d,y,y+h);
        room.bins.push({i,u:U,v:V,x,z,o:model.hit[model.hit.length-1]})
      }
      const banks=r-l>12?6:5,pitch=(r-l-6.08)/banks;
      for(let i=0;i<banks;i++)for(const b of [-1,1]){
        const U=l+3.25+(i+.5)*pitch,V=mid+b*1.631;
        bin(i,U,V,.955,1.716,.813)
      }
      bin(-1,r-.31,mid,.51,4.44,1.34);
      bin(-2,l+.985,mid,.511,1.17,1.206);
      bin(-3,l+.491,mid,.813,boardW+.1,.145);
      fine(()=>{
        band(l+.29,mid,.201,boardW,y+.873,y+.931,0xbeb6a4);
        band(l+.27,mid,.224,2.76,y+2.832,y+2.99,0xc3c8c4);
        band(l+.303,mid,.086,2.62,y+2.789,y+2.84,0x384348);
        for(const b of [-1,1]){
          band(l+.284,mid+b*1.73,.074,.257,y+.931,y+.966,0xeeead3);
          band(b<0?l+1.42:r-1.31,mid,.235,3.16,H-.49,H-.394,0xe9ece3);
          band(b<0?l+1.42:r-1.31,mid,.184,3.05,H-.513,H-.487,0xfff9dd,classTube)
        }
        for(let i=0;i<=5;i++){
          const X=left+glass*i/5;
          band(X,face,.083,.267,y+.907,y+3.028,0x3c3737)
        }
        band(u,face,glass,.23,y+2.337,y+2.428,iron);
        band(u,face,glass+.215,.328,y+.865,y+.949,0x968e82);
        for(let i=-2;i<=2;i++)
          trim(...pos(u+W*i/5,back+.177),.069,y+.91,2.068,iron,0,a);
        band(u,back+.148,W,.08,y+2.39,y+2.461,0x474037);
      })
    }
  }
}
function furnishClassroom(room){
  const {pos,y,a,l,r,mid,back,front}=room;
  const before=model,buffer=target;
  model=room.site;target=arrays();
  try{
    const boxAt=(u,v,w,d,h,H,c,m=0)=>box(...pos(u,v),w,d,y+h,y+H,c,m,a);
    const P=(u,v,h)=>{const [x,z]=pos(u,v);return [x,y+h,z]};
    for(const {i,u,v:axis,o} of room.bins){
      if(o.unseated)continue;
      if(i===-3)boxAt(u,mid,.813,Math.min(5.13,front-back-1.15),0,.145,0xb18a5d);
      if(i===-2){
        boxAt(u,mid,.451,1.12,0,1.176,0x9c7049);
        boxAt(l+1,mid,.641,1.262,1.18,1.236,0xc59a62)
      }
      if(i===-1){
        boxAt(r-.28,mid,.32,4.44,.002,1.341,0xa17651);
        for(let j=0;j<12;j++)boxAt(r-.474,mid+(j-5.5)*.345,.118,.287,.43,1.187,
          [0x4a7379,0x9c533d,0xc5a87b,0x52658a][(j+room.k)%4])
      }
      if(i>=0)for(const c of [-1,1]){
      const b=axis>mid?1:-1,v=axis+c*.454;
      const color=(i+b+c)%2?0xcd995b:0xdda968;
      boxAt(u-.184,v,.558,.801,.723,.792,color);
      boxAt(u-.265,v,.318,.692,.584,.721,0x806852);
      boxAt(u+.283,v,.423,.501,.412,.474,color);
      boxAt(u+.491,v,.041,.518,.451,.837,0xba894f);
      for(const d of [-1,1]){
        boxAt(u-.23,v+d*.304,.084,.06,.016,.752,iron);
        boxAt(u+.363,v+d*.2,.084,.049,.006,.687,iron)
      }
      if((i*5+b+2*c+room.k)%5){
        boxAt(u-.16,v,.237,.327,.793,.832,0xeee4cc);
        boxAt(u-.17,v,.257,.336,.832,.86,[0xa7cac3,0xd1b688,0x95b0c9][(i+2+b)%3])
      }
      }
    }
    for(const b of [-1,1]){
      const U=(l+r)/2+b*2.643;
      rod(P(U,mid,3.247),P(U,mid,2.676),.026,iron);
      const [X,Z]=pos(U,mid);
      drum(X,Z,y+2.584,y+2.761,.136,.174,0x517276,0,8);
      for(let i=0;i<3;i++){
        const t=i*twice/3,dr=(r,d)=>P(U+r*cos(t)-d*sin(t),mid+r*sin(t)+d*cos(t),2.597);
        quad(dr(.07,-.069),dr(.67,-.151),dr(.736,.087),dr(.08,.053),0x446464)
      }
      for(const v of [mid-min(2.53,(front-back)*.27),mid+min(2.53,(front-back)*.27)]){
        for(const i of [-1,1])rod(P(U+i*.51,v,3.27),P(U+i*.51,v,2.964),.021,iron);
        boxAt(U,v,1.61,.211,2.85,2.976,0xeee4cc);
        for(const s of [-1,1])boxAt(U,v+s*.052,1.56,.066,2.802,2.85,0xfff6dd,classTube)
      }
    }
    return attach(target,(room.site.avenue===69?'石室中学':'石室蜀华')+' · 教室')
  }finally{target=buffer;model=before}
}
function clearRoom(q){
  scene.remove(q.mesh);q.mesh.geometry.dispose();q.mesh=null;
  fitted.delete(q)
}
// The narrow search below foot level cannot mistake a desk for its own
// floor. Only recheck a wing following a real change to its damage record.
function supported(x,y,z){
  return abs(floor(x,y-.434,z,.046)-y)<.036
}
function classAvailable(q,item){
  const b=q.owner.parcel;
  if(!b||b.down)return false;
  if(!item)return true;
  if(item!==q.data.board){
    if(q.data.seats[item.id]!==item||q.bins[item.row*2+(item.col>=2?1:0)].o.unseated)return false
  }
  const p=item.support;
  return !b.ruptures?.some(h=>abs(h.x-p.x)<=h.r&&abs(h.y-p.y)<=h.r&&abs(h.z-p.z)<=h.r)
}
function lightClassroom(x,z,y){
  const center=material.uniforms.classCenter?.value;
  if(!center)return;
  center[3]=0;
  if(typeof SchoolRooms==='undefined')return;
  const person=typeof player!=='undefined'&&player||{x,y,z};
  const r=SchoolRooms.at(person);
  if(!r||!SchoolRooms.live(r))return;
  const axis=material.uniforms.classAxis.value;
  center[0]=r.x;center[1]=r.z;center[2]=r.y;center[3]=1;
  axis[0]=r.board.nx;axis[1]=r.board.nz;axis[2]=r.w/2;axis[3]=r.d/2
}
function classroomStep(x,z,y){
  const site=classrooms[0]?.site;
  if(!site||!material)return;
  schoolChoir.show(site,x,z,y);
  const other=shuRooms[0]?.site;
  const nearby=y>33?null:abs(x-site.x)<82&&abs(z-site.z)<85?classrooms:
    other&&abs(x-other.x)<133&&abs(z-other.z)<114?shuRooms:null;
  if(!nearby){
    if(abs(x+13600)<210&&abs(z+23145)<260)lightClassroom(x,z,y);
    else if(material.uniforms.classCenter)material.uniforms.classCenter.value[3]=0;
    for(const room of fitted)clearRoom(room);
    return
  }
  for(const room of fitted)if(room.site!==nearby[0].site)clearRoom(room);
  lightClassroom(x,z,y);
  // Prioritize the closest floor after landing. At most one batch enters
  // per frame. The larger exit radius prevents churn around an open door.
  let next=null,dist=23*23,checks=2;
  for(const q of nearby){
    const d=(q.X-x)**2+(q.Z-z)**2+12*(q.y-y)**2;
    const b=q.owner.parcel,rev=b?.cutRev||0;
    if(b&&!b.down&&q.rev!==rev){
      if(!checks){if(q.mesh)q.mesh.visible=false;continue}
      checks--;q.rev=rev;
      for(const bin of q.bins){
        const dead=!supported(bin.x,q.y,bin.z);
        if(!!bin.o.unseated===dead)continue;
        bin.o.unseated=dead;
        if(q.mesh)clearRoom(q)
      }
    }
    if(q.mesh){
      if(b?.down||d>31*31)clearRoom(q);
      else q.mesh.visible=d<24*24
    }else if(b&&!b.down&&d<dist){next=q;dist=d}
  }
  if(next){
    next.mesh=furnishClassroom(next);next.mesh.visible=true;fitted.add(next)
  }
}
