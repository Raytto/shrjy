// The exchange centre and the bridge use the same surveyed long axis.
// U follows Wenweng Road, V points across the street to the gym. The
// third-floor deck lands on the same riser as both outside staircases.
function* wenmiaoLink(){
  const a=1.425,c=cos(a),s=sin(a),rise=3.42,deck=.14+rise*2;
  const pos=(u,v)=>[149.92+c*u-s*v,-62.86+s*u+c*v];
  const p=(u,v,y)=>{const [x,z]=pos(u,v);return [x,y,z]};
  const slab=(u,v,w,d,y,Y,color,m=0)=>block(...pos(u,v),w,d,y,Y,color,m,a);
  const band=(u,v,w,d,y,Y,color,m=0)=>box(...pos(u,v),w,d,y,Y,color,m,a);
  const label=(t,u,v,y,w,h,color,ang=a)=>{
    const [x,z]=pos(u,v);sign(t,x,y,z,w,h,color,ang)
  };
  const slate=0x414d52,plaster=0xede9df,stone=0xb0aca1;
  const levels=6,front=6.2,landing=49.8;
  // Reuse the courtyard flights. Only their last landing at the gym opens
  // on the opposite side. No rail is left across either end of the bridge.
  function steps(crossing){
    const uv=crossing?(u,v)=>[16.11-u,landing+4.1-v]:(u,v)=>[u-13.22,front+v];
    const at=(u,v)=>pos(...uv(u,v));
    function rail(u,v,U,V,h,high){
      const H=h+(high?1.17:.93),w=abs(U-u)+.134,d=abs(V-v)+.134;
      const [x,z]=uv((U+u)/2,(V+v)/2);
      slab(x,z,w,d,h-.17,H,plaster);
      band(x,z,w+.051,d+.051,H,H+.084,stone);
      if(!high)fine(()=>{
        for(const [i,j] of [[u,v],[U,V]])rod(p(...uv(i,j),H),p(...uv(i,j),H+.26),.03,silver);
        rod(p(...uv(u,v),H+.26),p(...uv(U,V),H+.26),.049,silver)
      })
    }
    schoolFlights({pos:at,p:(u,v,y)=>p(...uv(u,v),y),f:0,rise,levels:crossing?3:levels,a,rail,crossing,
      edge:stone,porcelain:plaster,post:(u,v,h)=>slab(...uv(u,v),.287,.287,0,h,sandstone),
      slab:(u,v,...args)=>slab(...uv(u,v),...args),band:(u,v,...args)=>band(...uv(u,v),...args)})
  }
  section(()=>{
    steps(true);
    const length=landing-front,mid=(landing+front)*.5,top=deck+2.76;
    slab(9,mid,2.26,length,deck-.36,deck,stone,paver);
    model.school.bridge=model.hit.at(-1);
    // The nearest supports stay wholly behind the kerbs. Even the low
    // girders leave more than six metres free for traffic.
    for(const v of [14.24,43.8]){
      slab(9,v,2.33,.78,0,deck-.76,plaster);
      slab(9,v,2.61,1.36,deck-.76,deck-.36,stone);
      band(9,v,2.57,1.02,.03,.59,0x756f68);
      for(const b of [-1,1])band(9+b*1.18,v,.071,.29,.59,deck-.76,jade)
    }
    slab(9,mid,2.69,length,top,top+.154,0x919893);
    for(const b of [-1,1]){
      const u=9+b*1.061;
      slab(u,mid,.144,length,deck,deck+.462,plaster);
      hit(...pos(u,mid),.164,length,deck+.462,deck+1.24,a);
      band(u,mid,.154,length,deck+1.17,deck+1.262,slate);
      band(u,mid,.184,length,top-.19,top,slate);
      band(9+b*1.214,mid,.183,length,top-.035,top+.19,jade,shingle);
      band(9+b*1.14,mid,.117,length,deck-.474,deck-.231,slate);
      for(let i=0;i<=14;i++){
        const v=front+length*i/14;
        band(u,v,.181,.142,deck+.462,top,plaster);
        if(!i)continue;
        const from=front+length*(i-1)/14;
        rod(p(u,from,deck+1.26),p(u,v,top-.16),.064,0x889995);
        fine(()=>{
          rod(p(u,from,top-.16),p(u,v,deck+1.26),.041,0x8a9c9a);
          for(let j=1;j<=10;j++){
            const z=from+(v-from)*j/11;
            band(u,z,.056,.051,deck+.46,deck+1.18,slate)
          }
          if(i%2)band(9,v,.87,.151,top-.052,top,0xffe8b4,whiteLight)
        })
      }
      band(u+b*.109,mid,.165,7.78,deck+.233,deck+1.29,0x24473e);
      label('成都石室中学',u+b*.22,mid,deck+.76,6.01,.755,0xf9d998,a-b*half)
    }
    // Follow the outer edge of the last running lane without paving it over.
    patch(...pos(9,55.37),2.22,2.99,.065,0xbfb8a6,paver,a);
    label('对外交流中心',9,54.03,2.713,2.23,.422,0xfbeac3);
    band(9,53.94,2.57,.116,2.4,3.06,jade)
  },'a6922');
  yield;
  // Connect the public pavement to the ground-floor colonnade under
  // the stairs. Keep the strip beneath the road span open to cars.
  patch(...pos(0,9.16),33.17,6.15,.062,0xb9b2a6,paver,a);
  patch(...pos(-12.8,16.73),3.06,9.1,.075,0xc5bfb3,paver,a);
  for(const u of [-14.46,-11.14])patch(...pos(u,16.73),.239,9.1,.075,0x999687,paver,a);
  patch(...pos(9,14.19),4.52,3.98,.072,stone,paver,a);
  section(()=>{
    steps(false);
    const side=16.55,back=-6.18,wall=3.41,top=levels*rise;
    for(const b of [-1,1]){
      slab(b*(side-.11),(back+wall)/2,.22,wall-back,0,top,plaster);
      slab(b*(side-.16),front-.223,.32,.36,0,top,plaster);
      band(b*(side-.14),back+.14,.41,.41,0,top,stone);
      for(const v of [-4,-1,2])fine(()=>{
        for(let k=0;k<levels;k++){
          const y=.14+rise*k;
          trim(...pos(b*(side+.04),v),1.41,y+.98,1.86,0x556d78,pane,a+half);
          band(b*(side+.08),v,.193,1.61,y+.85,y+.98,warm)
        }
      })
    }
    for(const u of [-12,-8.4,-3.8,.11,4.2,7.16,10.88,14.29])slab(u,front-.218,.25,.305,0,top,sandstone);
    for(let k=0;k<levels;k++){
      const y=.14+k*rise,ceiling=(k+1)*rise-.112;
      slab(0,.01,side*2-.039,front-back,k?y-.24:0,y,0xc9c3b7,paver);
      if(k){
        const rail=(l,r)=>{
          slab((l+r)/2,front-.053,r-l,.134,y,y+.894,plaster);
          band((l+r)/2,front-.053,r-l,.191,y+.894,y+.99,stone)
        };
        rail(-side,-7.25);
        if(k===2){rail(-4.96,7.87);rail(10.13,side)}
        else rail(-4.96,side);
        for(const b of [-1,1])slab(b*(side-.11),(wall+front)/2,.132,front-wall,y,y+1.02,plaster)
      }
      // A pair of glazed rooms open onto the gallery at each landing.
      slab(0,(back+wall)/2,.17,wall-back-.41,y,ceiling,0xd2cfc2);
      for(const b of [-1,1]){
        const centre=b*8.29;
        for(const v of [wall-.115,back+.115]){
          const door=v>0,u=centre+(door?1.27:0),w=door?13.68:16.22;
          if(door){
            slab(centre-7.92,v,.417,.228,y,ceiling,plaster);
            slab(centre-6.63,v,2.155,.228,y+2.39,ceiling,plaster);
            fine(()=>band(centre-7.63,v-.518,.095,1.26,y,y+2.38,0x834f39))
          }
          slab(u,v,w,.227,y,y+.945,plaster);
          slab(u,v,w,.104,y+.945,y+2.867,0x577582,pane);
          slab(u,v,w,.227,y+2.867,ceiling,plaster);
          for(let j=-2;j<=2;j++)band(u+j*w/5,v,.116,.172,y+.946,y+2.866,iron);
          band(u,v,w,.159,y+2.31,y+2.384,iron);
          fine(()=>{
            for(let j=-2;j<=2;j++)band(u+(j+.5)*w/5,v,.227,.26,y+.945,y+2.867,plaster);
            band(u,v,w,.332,y+.817,y+.949,stone)
          })
        }
        const u=centre+.495;
        slab(u,-1.46,4.65,1.43,y,y+.812,0x956449);
        fine(()=>{
          band(u,-1.46,4.74,1.52,y+.812,y+.86,0xc09b70);
          for(const dir of [-1,1]){
            for(let j=-1;j<=1;j++){
              band(u+j*1.36,-1.46+dir*1.06,.57,.51,y,y+.488,0x49525f);
              band(u+j*1.36,-1.46+dir*1.29,.57,.093,y+.489,y+.907,0x31525a)
            }
            band(u+dir*2.9,-1.46,1.39,.247,ceiling-.089,ceiling,0xffedc7,whiteLight)
          }
          band(centre+7.785,-1.56,.121,3.77,y+.944,y+2.61,0x2a484a)
        })
      }
    }
    slab(0,0,33.58,12.84,top-.114,top+.225,stone);
    for(const b of [-1,1]){
      slab(0,b*6.17,33.51,.31,top+.225,top+.742,jade,shingle);
      slab(b*16.523,0,.311,12.04,top+.225,top+.742,jade,shingle)
    }
    band(8.74,6.37,13.63,.233,top-1.137,top+.415,0x234639);
    label('石室中学对外交流中心',8.74,6.543,top-.341,12.29,1.015,0xffe0a0);
    for(const u of [-10.16,5.01,13.48]){
      slab(u,6.82,2.27,.849,.062,.508,stone);
      band(u,6.82,2.354,.915,.473,.562,plaster);
      for(let i=-2;i<=2;i++){
        const q=pos(u+i*.401,6.82),h=.823+.059*sin(i*2.07+u);
        drum(...q,.539,h,.302,.395,i%2?0x52754a:0x4e6e38,grass,6,1,false);
        drum(...q,h,h+.227,.395,.276,i%2?0x6a894b:0x5c7d48,grass,6)
      }
    }
  },'a6923')
}
