 function incubationLake(){
  // Abbreviated low-rise courts north of Jinyue Road. All are west of the flood simulation.
  const courts=[
   [342.52,20.73,10.51,11.68,8.58],[359.85,22.19,10.56,13.31,8.68],
   [346.37,-11.32,26.43,8.99,8.194],[291.31,24.92,20.91,9.543,8.192],
   [290.58,-12.35,21.57,9.662,8.728],[254.17,19.24,13.625,14.35,9.653],
   [254.17,-8.658,12.09,13.73,11.58],[325.99,23.11,6.476,11.62,7.079],
   [315.03,-12.32,7.161,8.394,10.514]
  ];
  for(let [u,v,w,d,h] of courts){
   const b=site('高新孵化园 · 湖畔街坊',MX(u),MZ(v),w,d,h,2,.017,'lakeCourt');
   const terra=u>321?0xf2bb88:u<267?0xb4c1c5:0xe4a877,level=h*.49;
   for(let a of [0,HPI,PI,-HPI]){
    const side=abs(sin(a))>.5,L=side?d-3.72:w,r=(side?w:d)*.5-.932,x=sin(a)*r,z=cos(a)*r;
    const tc=side?0xc5c8c7:0xeff1ef;
    if(!side){
     let span=(L-2.91)*.5;
     for(let s of [-1,1]){
      let xx=x+s*(span*.5+1.455);
      const o=blockAt(b,0,'wall',xx,level*.501,z,span,level,1.866,tc,68,a,max(1,round(span/4.55)),1);
      band(b,o,s*(L*.5-.352),level*.506,z,.786,level*1.055,2.011,terra,48)
     }
     let lintel=blockAt(b,0,'lintel',x,level-.519,z,2.926,1.041,1.866,terra,48,a);
     pair(b,lintel,x,level-1.068,z,3.536,.139,1.348,0x527588,6,a,1.317);
     pair(b,lintel,x,level-1.154,z,3.556,.054,.116,warm,7,a,1.933)
    }else blockAt(b,0,'wall',x,level*.5,z,L+.043,level,1.869,tc,68,a,max(1,round(L/4.5)),1);
    const o=blockAt(b,1,'wall',x,(level+h)*.5,z,L+.027,h-level+.009,1.884,tc,68,a,max(1,round(L/4.5)),1);
    pair(b,o,x,h-1.042,z,L+.062,.657,2.103,terra,48,a);
    pair(b,o,x,h+.082,z,L+(side?.176:.907),.221,2.551,0x8c989e,5,a);
    if(!side){
     for(let s of [-1,1])band(b,o,s*(L*.5-.352),(level+h-1.06)*.5,z,.786,h-level-1,2.059,terra,48);
     if(v>1)pair(b,o,x,h-.737,z,L-.436,.071,.093,warm,7,a,1.084)
    }
   }
  }
  // A shallow reflecting garden, split for local damage with two level pedestrian crossings.
  for(let k=0;k<14;k++){
   let x=MX(294.43+5.25*k),z=MZ(4.61-.083*k+.478*sin(k*.7));
   let D=6.687+.684*cos(k*1.125),cross=k===5||k===10||k===0;
   const o=piece(null,'floor',x,.062,z,4.203,.116,D,cross?0xb79d7d:0x397980,cross?48:6);
   for(let s of [-1,1]){
    form(o,x,.139,z+s*(D*.5-.11),4.201,.132,.234,0xc7c1b4,48);
    if(cross)form(o,x+1.49*s,.141,z,.058,.034,D,0xffdfa1,7);
    else if((s+k)%2===0){
     form(o,x,.325,z+s*(D*.5+.284),3.871,.49,.837,0x589447,52);
     form(o,x,.211,z+s*(D*.5-.161),2.435,.037,.087,warm,7)
    }
   }
  }
  const X=MX(288.04),Z=MZ(7.64);
  let roundel=piece(null,'platform',X,.139,Z,9.728,.267,9.728,0xdbc8ae,48,0,0,1,1,1,pillars);
  form(roundel,X,.283,Z,6.361,.066,6.361,0x8bada1,5,0,0,0,1,1,1,pillars);
  for(let i=0;i<12;i++){
   const a=i*TAU/12,x=X+4.31*sin(a),z=Z+4.31*cos(a);
   form(roundel,x,.311,z,2.28,.068,.234,i%2?0xf3d4a3:0x9a8859,i%2?7:5,a)
  }
  for(let [u,v] of [[278,4],[283,14],[297,11],[307,12],[322,-.94],[343,-3.41],[366,10.08],[331.91,29.4],[332.27,14.66],[309.36,23.44],[271,15.1],[306.18,-.956]]){
   let x=MX(u),z=MZ(v),h=1.861+.111*(floor(u)%4);
   const o=piece(null,'tree',x,h*.5,z,.263,h,.263,0x69523b,51);
   form(o,x,h+.398,z,1.958,1.71,1.949,0x517f46,52);
   form(o,x+.241,h+1.353,z,1.342,.863,1.182,0x85a743,52)
  }
 }
