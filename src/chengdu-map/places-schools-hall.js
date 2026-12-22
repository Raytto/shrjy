// The current Wenweng Lecture Hall by the back entrance. Keep the original
// a6914 and w303325571 footprint. A paved service lane and a shop entrance
// share the northern forecourt, so the steps stop before the service road.
function lectureHall(){
  const x=-119.62,z=-87.15,a=.052,c=cos(a),s=sin(a);
  const pillars=0xd24a36,wood=0x632e25,black=0x30251f,steps=0xb2afa1;
  const pt=(u,v)=>[x+u*c-v*s,z+u*s+v*c];
  const solid=(u,v,w,d,y,Y,t,m=0)=>block(...pt(u,v),w,d,y,Y,t,m,a);
  const beam=(u,v,w,d,y,Y,t,m=0)=>box(...pt(u,v),w,d,y,Y,t,m,a);
  const post=(u,v)=>{
    const [X,Z]=pt(u,v);
    drum(X,Z,1.13,1.44,.467,.393,steps,0,12);
    drum(X,Z,1.44,6.83,.306,.27,pillars,0,12);
    diskHit(X,Z,.321,1.12,6.82);
    fine(()=>{
      drum(X,Z,1.41,1.57,.362,.362,grey,0,12);
      for(let n=0;n<3;n++)beam(u,v,.76+n*.22,.74+n*.36,6.18+n*.17,6.34+n*.17,n===1?0x334b46:wood)
    })
  };
  const axes=[-13.24,-9.06,-3.81,3.81,9.06,13.24];
  solid(0,0,28.68,20.64,.055,1.18,steps,paver);
  beam(0,0,28.98,20.93,.87,1.06,warm);
  // Three stair runs alternate with two evergreen beds.
  for(const b of [-1,0,1]){
    const u=b*10.68,w=b?4.65:8.26;
    for(let i=0;i<6;i++){
      const v=-10.525-.416*i,Y=1.02-.166*i;
      solid(u,v,w,.421,.03,Y,steps,paver);
      fine(()=>beam(u,v-.181,w-.03,.064,Y-.051,Y+.004,ivory))
    }
    for(const side of [-1,1]){
      for(let i=0;i<6;i++)solid(u+side*(w*.5+.137),-10.525-.416*i,.284,.423,.05,1.143-.166*i,grey)
    }
    if(!b)continue;
    solid(6.23*b,-11.51,3.29,2.29,.03,.42,0x948478,paver);
    for(let j=-2;j<=2;j++){
      const [X,Z]=pt(b*6.23+j*.611,-11.43);
      drum(X,Z,.41,1.14,.61,.654,j%2?0x507743:0x37603a,grass,7);
      drum(X,Z,1.14,1.57+.041*j,.65,.36,j%2?0x62834a:0x46703e,grass,7)
    }
  }
  // Recessed entry and sheltered gallery, with a real walk through the
  // middle of the front screen. No guessed auditorium seating behind it.
  solid(0,1.79,25.68,12.78,1.18,6.93,wood);
  solid(0,-4.68,5.73,.21,1.18,5.72,0x392820);
  for(const b of [-1,1]){
    solid(b*7.57,-5.59,10.54,2.11,1.18,6.91,wood);
    for(const v of [-9.46,9.48])for(const q of axes)if(q*b>0)post(q,v);
    for(const v of [-4.89,0,4.89])post(b*13.24,v);
    // Repeated side windows behind the colonnade.
    for(let k=0;k<6;k++){
      const v=-5.28+k*2.24;
      beam(b*12.88,v,.13,1.85,2.05,5.55,0x565d51,pane);
      fine(()=>{
        for(let j=-2;j<=2;j++)beam(b*12.974,v+j*.314,.09,.064,2.05,5.58,black);
        for(const y of [2.88,4.87])beam(b*12.97,v,.093,1.91,y,y+.087,black)
      })
    }
    beam(b*3.81,-9.774,.548,.152,1.72,5.91,black);
    fine(()=>{
      // The gilt border and edge decoration frame an unlettered panel.
      // The same ornament is repeated on each side of the entrance.
      for(const side of [-1,1]){
        const u=b*3.81+side*.237;
        beam(u,-9.863,.016,.013,1.77,5.87,0xd6a761);
        for(const y of [1.81,5.79]){
          beam(u-side*.118,-9.865,.24,.017,y,y+.018,0xd6a761);
          beam(u-side*.072,-9.866,.036,.018,y-.048,y+.073,0xd6a761)
        }
      }
    })
  }
  for(let k=-11;k<=11;k++){
    const u=k*1.08;if(abs(k)<2)continue;
    const v=-6.684;
    beam(u,v,.929,.123,1.21,5.56,black);
    beam(u,v-.077,.767,.043,2.36,5.36,0x726954,pane);
    fine(()=>{
      for(let i=-1;i<=1;i++)beam(u+i*.213,v-.11,.042,.08,2.36,5.39,wood);
      for(let i=0;i<6;i++){
        const y=2.45+i*.547;
        beam(u,v-.11,.82,.064,y,y+.053,wood);
        for(let j=-1;j<=1;j+=2)beam(u+j*.211,v-.142,.192,.028,y+.198,y+.244,wood)
      }
      beam(u,v-.117,.689,.044,1.48,2.11,0x663429)
    })
  }
  // Recessed inner screen, seen between the two open front doors.
  for(const k of [-1.5,-.5,.5,1.5]){
    const u=k*1.06;
    beam(u,-4.86,1.019,.127,1.19,4.93,0x502d21);
    beam(u,-4.947,.894,.084,2.12,4.66,0x766751,pane);
    fine(()=>{
      for(let b=-2;b<=2;b++)beam(u+b*.161,-5.018,.043,.055,2.1,4.68,black);
      for(const y of [2.15,2.46,3.38,4.29,4.59])beam(u,-5.021,.923,.061,y,y+.068,wood);
      beam(u,-4.976,.887,.073,1.31,1.98,0x713d2d);
      if(abs(k)===.5)beam(k*.32,-5.069,.058,.069,1.94,2.26,0xd2ad66)
    })
  }
  solid(0,-6.543,4.64,.36,4.82,6.83,wood);
  beam(0,-7.087,6.87,.307,4.83,6.47,0x36211e);
  const [X,Z]=pt(0,-7.279);
  sign('堂講翁文',X,5.65,Z,5.36,1.214,0xf3db99,PI+a);
  for(const y of [4.96,6.384])beam(0,-7.251,6.72,.019,y,y+.029,0x96744b);
  for(const b of [-1,1]){
    solid(0,b*9.48,27.76,.584,6.47,7.31,0x943527);
    solid(b*13.28,0,.574,19.86,6.45,7.29,0x95382d);
    beam(0,b*10.74,29.34,.49,6.95,7.4,0xaf4031);
    beam(b*3.314,-7.251,.028,.019,4.99,6.38,0x96744b)
  }
  solid(0,0,29.58,21.91,7.26,7.64,0x473328);
  tileRoof(x,z,7.64,31.88,24.78,4.98,15.91,'hall',a)
}
function hallCourt(){
  // The forecourt overlaps the campus paving. Keep it under the service
  // lanes, with the through path above the side path at their junction.
  patch(-119.47,-112.71,37.81,24.56,.044,0xbdb7a9,paver);
  patch(-117.42,-127.12,22.81,11.87,.044,0xbdb7a9,paver);
  ribbonWalk([[-127.7,-132],[-128.4,-119],[-129,-107],[-97.1,-105.7],[-99.4,-61.8]],4.12,0x9f9b95,.079,0xcac4af,.17);
  ribbonWalk([[-128.4,-118.8],[-38,-116.3]],3.92,0xa09d93,.069,0xcac4af,.17);
  ribbonWalk([[-117.18,-136.51],[-118.17,-111.64],[-118.98,-99.92]],6.47,0xc3bdb1,.098,0x989080,.34);
  for(const b of [-1,1])for(const d of [6.31,13.56]){
    const x=-118.78+b*d,z=-102.46+.052*b*d;
    box(x,z,3.24,4.19,.04,.216,0x8a8577,paver,.052);
    box(x,z,3.06,4.03,.21,.31,0x5f7634,grass,.052);
    // Clipped round crowns seen in front of the hall, one pair per side.
    const first=target.i.length;
    drum(x,z,.2,3.71,.143,.096,0x675040,0,7);
    const profile=[[1.87,.85],[2.27,1.72],[3.18,1.99],[4.31,1.77],[5.41,1.19],[5.89,.52],[6,.046]];
    for(let j=1;j<profile.length;j++){
      const [y,r]=profile[j-1],[Y,R]=profile[j];
      drum(x,z,y,Y,r,R,[0,0x1c402d,0x224d38,0x295a42,0x3b6c46,0x51784b,0x668751][j],grass,10,.93,false)
    }
    if(typeof CityProps==='undefined')diskHit(x,z,.139,0,3.68);
    else{
      const [u,v]=world(x,z);
      CityProps.tag(target,first,'tree',u,.2,v,.283,3.51,0x335940,CityProps.crown(u,3.93,v,1.96,4.12,0x335940))
    }
    fine(()=>{
      for(let i=-2;i<=2;i++)drum(x+i*.56,z+.53,.27,1.03,.463,.427,0x67383c,grass,6);
      for(let k=0;k<9;k++){
        const a=k*twice/9;
        rod([x,.55,z-.77],[x+cos(a)*.96,1.15+.21*sin(k),z-.77+.67*sin(a)],.135,0x425b2c)
      }
    })
  }
  rearGate();
  for(const [u,v,h] of [[-139.1,-110.89,11.7],[-136.62,-116.09,9.1],[-108.3,-113.83,10.2],[-101.1,-94.1,13.2],
     [-139.8,-90.5,12.48],[-139.1,-79.57,10.13],[-105.3,-72.86,9.66],[-115.83,-73.46,8.9]])shadeTree(u,v,h)
}
// The campus panorama places the back entrance on the axis of the hall.
// Keep the centre open, and retain the service path and shops to the west.
function rearGate(){
  const x=-117.39,z=-130.19;
  for(const b of [-1,1]){
    const u=x+b*6.71;
    const done=fixture(0xcac7be,'pillar');
    block(u,z,2.42,2.86,.05,1.14,0x929389);
    block(u,z,2.39,2.83,1.14,4.58,0xe4e1da);
    box(u,z,2.62,3.06,3.84,4.04,0x686969);
    block(u,z,3.13,3.51,4.54,4.79,ivory);
    block(u,z,3.14,3.54,4.79,4.94,jade,shingle);
    for(const side of [-1,1]){
      for(const v of [1.43,3.55])trim(u,z+side*1.426,1.96,v,.067,0xc4beb5);
      for(const i of [-1,1])trim(u+i*.95,z+side*1.426,.067,1.43,2.15,0xc4beb5);
      for(let k=-7;k<=7;k++)rod([u+k*.2,4.939,z+side*1.21],[u+k*.2,4.919,z+side*1.82],.073,0x426151,0,5)
    }
    done();
    const G=x+b*4.24,grille=fixture(0x424545);
    block(G,z+.73,2.61,.16,.23,1.67,0x364149);
    box(G,z+.73,2.48,.18,.33,1.57,0xe1e0cd);
    sign('成都石室中学',G,1.02,z+.628,2.12,.391,0xb74837,PI);
    for(const i of [-1,1])block(G+1.24*i,z+.73,.089,.16,.06,1.73,0x40494f);
    grille();
    const rail=fixture(0x393f40);
    const q=x+4.67*b;
    for(let k=0;k<4;k++){
      const V=z-3.4+k*1.09;
      block(q,V,.066,.069,.04,.91,0x333b38);
      for(const y of [.33,.64])box(q,V,.07,.074,y,y+.17,0xb79632)
    }
    for(const y of [.31,.91])block(q,z-1.764,.073,3.37,y,y+.062,0x333b38);
    rail()
  }
  const X=-105.26,Z=-126.23,booth=fixture(0xaeb2ac,'pillar');
  block(X,Z,5.68,5.57,.04,3.46,0xc0bfb4);
  block(X,Z,6.34,6.28,3.46,3.83,0x45534b,shingle);
  block(X,Z,5.49,5.48,3.78,4.27,0x73776f,shingle);
  for(const b of [-1,1]){
    trim(X,Z+b*2.811,4.71,.89,1.94,0x4d6667,pane);
    trim(X+b*2.855,Z,4.83,.89,1.94,0x4d6667,pane,half);
    for(let j=-2;j<=2;j++){
      trim(X+j*.938,Z+b*2.833,.082,.89,1.94,iron);
      trim(X+b*2.879,Z+j*.934,.078,.89,1.94,iron,0,half)
    }
  }
  block(X,Z+3.35,5.47,1.21,2.93,3.07,0x267e9b);
  booth()
}
