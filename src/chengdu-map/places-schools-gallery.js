// Courtyard side of the Wenmiao classroom blocks. All decks are in the
// owning wing's mesh range. Nothing survives in a second floating batch.
function courtWing(x,z,w,d,levels,a,depth,rise){
  const f=d*.5,inside=f-depth,lo=-w*.5,hi=w*.5,stair=w>39;
  const ca=cos(a),sa=sin(a),porcelain=0xe7e0d2,edge=0xa69f92;
  const pos=(u,v)=>[x+ca*u-sa*v,z+sa*u+ca*v];
  const p=(u,v,h)=>[x+ca*u-sa*v,h,z+sa*u+ca*v];
  const slab=(u,v,l,b,h,H,c,m=0)=>block(...pos(u,v),l,b,h,H,c,m,a);
  const band=(u,v,l,b,h,H,c,m=0)=>box(...pos(u,v),l,b,h,H,c,m,a);
  const post=(u,v,H)=>{
    const [X,Z]=pos(u,v);
    drum(X,Z,.09,H,.287,.265,0x91493c,0,8);
    diskHit(X,Z,.29,.08,H);
    fine(()=>{
      for(let k=0;k<levels;k++){
        const h=.14+k*rise;
        drum(X,Z,h,h+.12,.303,.303,0x403735,0,8)
      }
    })
  };
  // Chamfered bays project beyond the continuous covered gallery. A
  // raised brass-coloured handrail follows the returns, even at the ends.
  const bays=stair?[-20.21,-7.64,19.46]:[-7.14,7.14];
  const rail=(u,v,U,V,h,high=false)=>{
    const angle=atan2(V-v,U-u),C=cos(angle),S=sin(angle),len=hypot(V-v,U-u);
    const point=(i,off=0)=>pos(u+i*C-off*S,v+i*S+off*C);
    const top=h+(high?1.19:.894),n=ceil(len/3.19);
    block(...point(len*.5),len,.157,h-.164,top,edge,0,a+angle);
    fine(()=>{
      for(let j=0;j<n;j++){
        const i=len*(j+.5)/n;
        trim(...point(i,.087),len/n-.14,h+.041,top-h-.183,porcelain,0,a+angle);
        trim(...point(i,-.087),len/n-.14,h+.039,top-h-.154,porcelain,0,a+angle);
        if(!high){
          const [X,Z]=point(i);
          rod([X,top,Z],[X,top+.271,Z],.029,0xb6b7ad,bronze)
        }
      }
      box(...point(len/2),len,.211,top-.037,top+.034,0xbfb8ac,0,a+angle);
      if(!high)rod(p(u,v,top+.265),p(U,V,top+.265),.047,0xd7d8cf,bronze,6)
    })
  };
  const bayPost=stair?[-23.694,-20.2,-14,-7.64,9.01,14.68,19.46,25.23]:[-9.98,-7.14,0,7.14,9.98];
  for(const u of bayPost)post(u,f-.419,levels*rise);
  slab(0,f-depth/2,w,depth,0,.14,0xb9b6aa,paver);
  schoolChoir.wing({pos,a,w,f,stair,bays,bayPost,levels,rise,owner:model.hit[model.hit.length-1]});
  for(let k=1;k<=levels;k++){
    const h=.14+rise*k,last=k===levels;
    if(!last)slab(0,f-depth/2,w,depth,h-.26,h,0xbdb8b0,paver);
    let left=stair&&!last&&ca>.9?lo+2.03:lo;
    for(const u of bays){
      const l=u-2.61,r=u+2.61;
      if(stair&&u>18&&!last){
        rail(left,f,5.98,f,h);rail(8.24,f,l,f,h)
      }else rail(left,f,l,f,h,last);
      // Draw the actual front silhouette and support the two diagonal cuts.
      const outline=[[l,f],[l,f+.85],[l+.79,f+1.63],[r-.79,f+1.63],[r,f+.85],[r,f]];
      for(let i=1;i<outline.length;i++){
        const [U,V]=outline[i-1],[X,Z]=outline[i];
        rail(U,V,X,Z,h,last);
        quad(p(U,V,h-.278),p(U,V,h),p(X,Z,h),p(X,Z,h-.278),edge);
        for(const H of [h,h-.273])quad(p(u,f,H),p(U,V,H),p(X,Z,H),null,H===h?0xd1cabf:0x726259)
      }
      hit(...pos(u,f+.416),5.23,.86,h-.27,h,a);
      hit(...pos(u,f+1.21),3.64,.85,h-.27,h,a);
      for(const b of [-1,1])hit(...pos(u+b*2.01,f+1.05),1.02,.62,h-.27,h,a-b*.785);
      left=r;
      fine(()=>{
        for(let j=-10;j<=10;j++)band(u+j*.222,f+.691,.102,1.26-.19*max(abs(j)-8,0),h-.312,h-.277,0xe2cdad)
      })
    }
    if(stair&&!last&&ca<-.9){
      rail(left,f,22.32,f,h);rail(24.34,f,hi,f,h)
    }else rail(left,f,hi,f,h,last);
    if(stair||last)for(const side of [-1,1])rail(side*w*.5,inside,side*w*.5,f,h,last);
    else{
      // The west wing joins both classroom galleries at every landing.
      // These brackets belong to the west wing's destruction and repair.
      for(const [U,V] of [[-15.965,-11.14],[14.7,15.13]]){
        const Z=(U+V)*.5;
        block(-29.33,Z,1.98,V-U,h-.24,h,0xbeb7a9,paver);
        for(const side of [-1,1]){
          const X=-29.33+side*.949;
          block(X,Z,.13,V-U,h,h+.983,0xd0c9bc);
          fine(()=>rod([X,h+1.17,U],[X,h+1.17,V],.048,silver,bronze,5))
        }
      }
    }
    fine(()=>{
      // Soffit slats, luminaires and exposed ends of the joists.
      for(let j=0;j<10;j++)patch(...pos(0,f-depth*(j+.5)/10),w,depth*.051,h-.288,0x866c56,0,a);
      for(const u of bayPost){
        band(u,inside+.319,.12,.71,h-.584,h-.292,0x614a3e);
        band(u+.92,f-.86,1.11,.181,h-.337,h-.297,0xffebc5,whiteLight)
      }
    })
  }
  if(!stair)return;
  schoolFlights({pos,p,slab,band,post,rail,f,levels,rise,a,edge,porcelain})
}
function schoolFlights({pos,p,slab,band,post,rail,f,levels,rise,a,edge,porcelain,crossing=false}){
  // Return flights start on the inner lane, change sides on the half
  // landing and join the next gallery. A real 0.45 m tread is long enough
  // for a capsule to step up one riser at a time in either direction.
  const A=8.24,B=13.19,length=B-A,turn=14.26;
  for(const i of [6.13,15.22])for(const v of [f+.24,f+3.91])post(i,v,levels*rise);
  for(let k=0;k<levels;k++){
    const h=.14+k*rise;
    slab(7.11,f+2.073,2.26,4.16,h-.23,h,0xc0bbb2,paver);
    rail(5.98,f+4.1,5.98,f,h);
    if(!crossing||k!==levels-1)rail(A,f+4.1,5.98,f+4.1,h);
    if(crossing&&k)rail(5.98,f,A,f,h);
    if(!k){ // allow entry through the covered ground floor
      // The first walk and the apron share the same elevation.
      band(7.11,f,2.04,.26,.14,.152,0xe1d9c7)
    }
    if(k===levels-1){
      rail(A,f,A,f+2,h);
      break
    }
    const halfH=h+rise*.5;
    slab(turn,f+2.073,2.14,4.16,halfH-.24,halfH,0xb4b1aa,paver);
    rail(B,f,15.33,f,halfH);rail(15.33,f,15.33,f+4.1,halfH);
    rail(15.33,f+4.1,B,f+4.1,halfH);
    for(const b of [1,-1]){
      const v=f+2.06-1.027*b,base=b===1?h:halfH,start=b===1?A:B;
      const run=i=>start+b*i*length/11,level=i=>base+rise*i/22;
      for(let i=0;i<11;i++){
        const u=run(i+.5),y=level(i+1);
        slab(u,v,.451,2.041,y-.338,y,i%2?0xb7b3a8:0xc7c3b8,paver);
        for(const s of [-1,1])hit(...pos(u,v+s*.99),.451,.126,y-.29,y+.91,a)
      }
      for(const s of [-1,1]){
        const V=v+s*.992;
        const corner=(i,j,off=0)=>p(run(i),V+off,level(i)+j);
        const face=(lo,hi,off,c)=>quad(corner(0,lo,off),corner(0,hi,off),corner(11,hi,off),corner(11,lo,off),c);
        face(-.26,1.03,0,edge);
        fine(()=>{
          for(const j of [-1,1])face(.013,.928,j*.024,porcelain);
          rod(corner(0,1.027),corner(11,1.027),.076,0xbeb6ac);
          rod(corner(0,1.274),corner(11,1.274),.043,silver,bronze,6);
          for(const i of [0,5,11])rod(corner(i,1.02),corner(i,1.28),.033,silver,bronze)
        })
      }
    }
  }
  const H=levels*rise;
  slab(10.64,f+2.11,9.83,4.42,H-.18,H+.19,edge);
  for(const [u,v,U,V] of [[5.82,f,5.82,f+4.22],[5.82,f+4.22,15.47,f+4.22],[15.47,f+4.22,15.47,f]])
    rail(u,v,U,V,H+.19,true)
}

// A single repairable L behind the blue courts. Turn the short wing into
// the same basis as the long one so floors, rail ends and eaves meet at
// exactly the same points. The three-storey return is in front, separately.
function shuttleWings(){
  const x=-83.91,z=-82.66,a=-1.525,b=a+half;
  const d=11.6,depth=8.47,turn=16.27,gallery=2.51;
  // Hold the original eastern roof corner fixed, including its overhang.
  // This keeps the repair address and its world-space centre unchanged.
  const end=-60.73+(30.34/2+.22)*cos(.05)+(depth/2+.245)*sin(.05);
  const w=(end-x-(turn+depth+.245)*sin(b))/cos(b)-.22-d/2;
  const u=(w+d)*.5,v=-(turn+depth*.5);
  wing(x,z,61.51,d,4,a,{gallery,shuttle:{turn,depth}});
  wing(x+u*cos(b)-v*sin(b),z+u*sin(b)+v*cos(b),w,depth,4,b,{gallery,shuttle:{north:true}});
  wing(-86.01,-48.68,33.03,10.79,3,.05);
  shuttleReturn();
  moonWall()
}
function shuttleGallery({north,turn,depth},{pos,a,w,d,levels,gallery,rise,pitch,bays}){
  const f=d/2,e=f-gallery,lo=-w/2,hi=w/2,top=levels*rise,roof=top+.31;
  const slab=(u,v,W,D,y,Y,c,m=0)=>block(...pos(u,v),W,D,y,Y,c,m,a);
  const band=(u,v,W,D,y,Y,c,m=0)=>box(...pos(u,v),W,D,y,Y,c,m,a);
  const p=(u,v,h)=>{const [x,z]=pos(u,v);return [x,h,z]};
  const floor=k=>.17+k*rise;
  const upright=(u,v,y)=>{
    slab(u,v,.39,.42,0,y,sandstone);
    fine(()=>band(u,v,.5,.52,.08,.61,grey))
  };
  const stair=9,L=lo+pitch*stair,R=L+pitch;
  if(north){
    // Three bays are open all the way to the rear path. Keep both rows
    // of posts, the deck overhead and the ground under the passage.
    const arch=3*pitch;
    slab(lo+(w+arch)*.5,-gallery/2,w-arch,d-gallery,0,rise,ivory);
    slab(0,-gallery/2,w,d-gallery,rise,top,ivory);
    slab(lo+arch/2,-gallery/2,arch,d-gallery,0,floor(0),warm,paver);
    for(let i=0;i<3;i++){
      const u=lo+i*pitch;
      upright(u+(i?0:.22),-f+.36,rise);
      band(u+.13,-gallery/2,.24,d-gallery,rise-.32,rise,ivory);
      fine(()=>band(u+pitch/2,-gallery/2,1.21,.18,rise-.09,rise,0xfff0cb,whiteLight))
    }
  }else{
    // Replace one west classroom bay with an indoor switchback. No
    // full-height box remains behind the opening on any of the floors.
    const back=e-7.38;
    for(const [l,r] of [[lo,L],[R,hi]])slab((l+r)/2,-gallery/2,r-l,d-gallery,0,top,ivory);
    slab((L+R)/2,(back-f)/2,pitch,back+f,0,top,ivory);
    const mid=(L+R)/2,len=4.95,step=len/11,far=e-len;
    slab(mid,(far+e)/2,.118,len,0,top,ivory);
    for(let k=0;k<levels-1;k++){
      const h=floor(k),halfY=h+rise/2;
      slab(mid,(far+back)/2,pitch,far-back,halfY-.26,halfY,0xc6c3b8,paver);
      for(const b of [-1,1]){
        const u=mid+b*pitch*.25,v=b<0?e:far,H=b<0?h:halfY;
        for(let i=0;i<11;i++){
          const y=H+rise*(i+1)/22;
          slab(u,v+b*step*(i+.5),pitch/2,step,k?y-.335:.022,y,i%2?0xc0baab:0xdbd5c7,paver)
        }
        fine(()=>{
          for(const side of [-1,1]){
            const U=u+side*(pitch/4-.142);
            rod(p(U,v,H+.97),p(U,v+b*len,H+rise/2+.97),.048,iron,bronze,6);
            for(const i of [0,5,10]){
              const V=v+b*step*(i+.5),y=H+rise*(i+1)/22;
              rod(p(U,V,y),p(U,V,y+.93),.033,iron,bronze,5)
            }
          }
        })
      }
      fine(()=>{
        band(mid,back+.042,pitch,.082,halfY+.76,halfY+.94,jade);
        band(mid,back+.105,1.21,.21,halfY+2.42,halfY+2.51,0xffebc5,whiteLight)
      })
    }
    // A stair symbol and one tile for each floor make the doorway legible
    // from the arcade, without introducing a new breakable sign address.
    fine(()=>{
      for(let k=0;k<levels;k++){
        const h=floor(k)+2.47;
        band(mid,e+.023,.97,.09,h,h+.52,jade);
        for(let i=0;i<4;i++)band(mid-.37+i*.121,e+.084,.135,.035,h+.089+i*.079,h+.161+i*.079,ivory);
        for(let i=0;i<=k;i++)band(mid+.124+i*.085,e+.084,.049,.035,h+.136,h+.376,ivory)
      }
    });
    // No flight leaves the top floor. Guard the unused half of the bay.
    slab((L+mid)/2,e,pitch/2,.17,floor(levels-1),floor(levels-1)+1.11,ivory)
  }
  // Stop just before the low front return. A deck is a thin solid, and
  // each outer edge has its own guard except at the two joining faces.
  const start=north?lo:-28.42;
  for(let k=0;k<=bays;k++){
    const u=k===0?lo+.22:k===bays?hi-.22:lo+k*pitch;
    if(u<start)continue;
    const v=north&&k===0?f-.18:f-.36;
    upright(u,v,rise);
    slab(u,v,.31,.34,rise,top,ivory)
  }
  for(let k=0;k<levels;k++){
    const h=floor(k);
    slab((start+hi)/2,f-gallery/2,hi-start,gallery,k?h-.27:0,h,k?ivory:warm,paver);
    if(!k)continue;
    function rail(l,r){
      const u=(l+r)/2;
      band(u,f,r-l,.18,h-.06,h+1.01,ivory);
      band(u,f,r-l,.245,h+1.01,h+1.06,warm);
      hit(...pos(u,f),r-l,.245,h-.06,h+1.06,a);
      fine(()=>band(u,f+.101,r-l,.035,h+.15,h+.24,0xbfb7a9))
    }
    if(north)rail(lo,hi);
    else{
      rail(start,turn);
      rail(turn+depth,hi);
      slab(start,f-gallery/2,.18,gallery,h,h+1.06,ivory)
    }
    slab(hi,f-gallery/2,.18,gallery,h,h+1.06,ivory)
  }
  // Join the two roofs without overlapping coplanar slabs or leaving
  // a green ridge across the inside of the L.
  const cut=north?.465:0;
  slab(cut/2,0,w+.44-cut,d+.49,top-.11,roof,0x9b9c91);
  const cap=(l,r,v)=>slab((l+r)/2,v,r-l,.43,roof,roof+.29,jade,shingle);
  for(const b of [-1,1]){
    const v=b*(f-.1);
    if(!north&&b===1){
      cap(lo-.1,turn,v);
      cap(turn+depth,hi+.1,v)
    }else cap(lo+(north?.115:-.1),hi+.1,v);
    if(!north||b===1)slab(b*(hi-.1075),0,.415,d-.63,roof,roof+.29,jade,shingle)
  }
  return (i,k,side)=>north?!k&&i<3:side>0&&i===stair
}
