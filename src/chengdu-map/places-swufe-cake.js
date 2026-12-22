// The vendor and pans are drawn by CakeArt. The cart, wheels and awning
// are one repairable fixture, separate from the gate and its open path.
function swufeCakeCart(){
  const a=PI*.33,c=cos(a),s=sin(a);
  const point=(u,v)=>[11+u*c+v*s,14-u*s+v*c];
  const timber=0x925235,teal=0x146158,dark=0x103e40,ivory=0xfff0c4,orange=0xe57432;
  const panel=(u,v,w,d,lo,hi,col,m=0)=>box(...point(u,v),w,d,lo,hi,col,m,-a);
  const label=(text,u,v,y,w,h,col)=>{
    const [x,z]=point(u,v);
    sign(text,x,y,z,w,h,col,-a)
  };
  hit(...point(0,0),2.36,1.06,.04,1.04,-a);
  panel(0,0,2.29,.98,.24,.956,teal);
  panel(0,0,2.36,1.06,.953,1.04,0xd5d4c8,bronze);
  panel(0,0,2.31,.997,.223,.293,dark);
  panel(0,.496,2.284,.033,.843,.895,orange);
  label('现烘现吃',0,.527,.569,1.25,.294,ivory);
  for(const side of [-1,1]){
    panel(side*1.093,.013,.048,.056,1.04,2.568,timber);
    hit(...point(side*1.093,.013),.054,.06,1.04,2.57,-a);
    for(const j of [-1,1]){
      const u=side*.897,v=j*.401;
      const wheel=t=>{const [x,z]=point(u,v+t);return [x,.184,z]};
      rod(wheel(-.06),wheel(.06),.143,0x252627,0,12);
      fine(()=>{
        for(const face of [-1,1]){
          const [x,z]=point(u,v+face*.061);
          for(const [r,col] of [[.141,0x252627],[.068,0xb1aca4]]){
            const at=i=>{
              const angle=i*twice/12,dx=cos(angle)*r,bias=face*(r>.1?.003:.009);
              return [x+dx*c+bias*s,.184+sin(angle)*r,z-dx*s+bias*c]
            };
            for(let i=0;i<12;i++)quad(at(i),at(i+1),[x,.184,z],null,col)
          }
        }
      })
    }
  }
  // The vertical menu board also gives the narrow frame an impact surface.
  panel(-1.293,0,.403,.059,.272,2.374,dark);
  hit(...point(-1.293,0),.403,.059,.272,2.374,-a);
  for(const [i,t] of ['五','元','一','个'].entries())label(t,-1.293,.045,1.977-i*.26,.238,.248,ivory);
  for(const y of [.417,.494,1.043])panel(-1.293,.033,.312,.015,y,y+.038,orange);
  // Two striped windbreaks behind the griddle keep the serving side open.
  for(const side of [-1,1]){
    const u=side*1.218;
    // A central batten covers the seam between the two half-width leaves.
    // Keep their outer ends and the collision envelope of each side fixed.
    for(const j of [-1,1])panel(u,-.852+j*.296,.042,.574,.246,2.6,teal);
    panel(u,-.852,.061,.034,.233,2.607,timber);
    hit(...point(u,-.852),.042,1.166,.246,2.6,-a);
    for(const v of [-.256,-1.45])panel(u,v,.066,.063,.042,2.6,timber);
    for(const y of [.391,.523,2.338])panel(u,-.852,.052,1.164,y,y+.056,ivory)
  }
  panel(-.12,-.33,3.044,2.4,2.586,2.667,timber);
  hit(...point(-.12,-.33),3.044,2.4,2.586,2.698,-a);
  for(let j=-5;j<=5;j++){
    const u=j*.282-.12,col=j%2?orange:ivory;
    panel(u,-.33,.282,2.433,2.665,2.698,col);
    panel(u,.846,.282,.048,2.518,2.664-(j%2?0:.048),col)
  }
  panel(0,.676,2.578,.075,2.088,2.586,teal);
  panel(0,.718,2.554,.016,2.102,2.147,orange);
  label('西财东门蛋烘糕',0,.747,2.332,2.33,.337,ivory);
  fine(()=>{
    for(const side of [-1,1]){
      panel(side*.92,.492,.119,.034,.332,.786,timber);
      panel(side*.92,.514,.066,.015,.488,.699,ivory);
      panel(side*.918,.161,.215,.065,2.476,2.517,0xffdb81,whiteLight)
    }
  })
}
