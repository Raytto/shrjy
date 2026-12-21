  function pond(id,x,z,r,ratio,n,m){
    const [u,v]=coord(x,z),half=r*1.036,w=half*2/n,d=half*ratio*2/m;
    const waterTiles=Angling.pond(id,u,v,r,ratio,n,m);
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const px=(i+.5)/n*2-1,pz=(j+.5)/m*2-1;
      if(px*px+pz*pz>1.21)continue;
      const xx=u+px*half,zz=v+pz*half*ratio,y=Angling.pondY;
      const o=anchor(null,'floor',xx,y*.48,zz,w,y,d,0x497b8d,0,false);
      const mat=trs(m1,xx,y,zz,w+.005,d+.005,1,0,-HPI);
      waterTiles[i*m+j]=o;
      const k=pools.add(mat,W,id,u,v,r,3);
      if(k>=0)o.draw.push({B:pools,k,m:mat.clone(),c:0x487a8e,t:6})
    }
  }
  function pumps(){
    springs.length=0;
    pond(0,1004,917,31.48,1,9,9);
    pond(1,1362,1206,43.606,.707,13,10);
    const [x,z]=coord(1362,1206);
    for(let i=0;i<6;i++){
      const tall=i%2===0,a=i*PI/3+.41,d=tall?10.2:7.84;
      const xx=x+sin(a)*d,zz=z+cos(a)*d,n=tall?9:6,H=n*13/3,h=H/n;
      const b=site('成都 SKP · 生机之塔',xx,zz,2.377,2.377,H,n,0,'watercolumn');
      const tower={x:xx,z:zz,b,h,n,col:columns[i],cells:[]};
      springs.push(tower);tower.col.set(xx,zz,H,i);
      for(let j=0;j<n;j++){
        const y=h*(j+.5),r=2.45-.159*j/n;
        const o=anchor(b,'core',xx,y,zz,r,h,r,0x2a435b,j);
        b.counts[j]=b.left[j]=2;
        body(o,xx,y,zz,r,h+.013,r,0x152f50,5,0,0,0,1,1,4,pillars);
        body(o,xx,y+h*.5-.187,zz,r+.157,.307,r+.157,0x304a66,4,0,0,0,1,1,3,pillars);
        body(o,xx,y+h*.5-.17,zz,r+.239,.119,r+.239,0x70bdea,7,0,0,0,1,1,4,pillars);
        if(j===0){
          body(o,xx,.24,zz,3.52,.465,3.52,0x212f40,5,0,0,0,1,1,3,pillars);
          body(o,xx,.392,zz,3.55,.132,3.55,0x97e9ff,7,0,0,0,1,1,3,pillars)
        }
        if(j===n-1){
          body(o,xx,H-.017,zz,r-.157,.084,r-.157,0x0e1d2a,5,0,0,0,1,1,3,pillars);
          for(let t of TURNS)body(o,xx+t*.511,H+.394,zz,.044,.79,.044,0x7996ab,4)
        }
        for(let q=0;q<4;q++){
          const a=q*HPI+.08*i;
          body(o,xx+sin(a)*r*.5,y,zz+cos(a)*r*.5,.073,h-.04,.061,0x5c7793,4,a)
        }
        tower.cells.push({o,y,r:r+.327})
      }
    }
  }
  function initWater(){
    if(pools)return;
    columns=Array.from({length:6},()=>new T.Vector4());
    const un={...uniforms,ngColumns:{value:columns}};
    const intro=sampleShadow+glnoise+`
    uniform float clock;
    varying vec3 pos,N,tint;
    varying vec2 st;
    flat varying vec4 meta;
    vec3 showLight(float tower,float h){
      float t=mod(clock,240.);
      vec3 blue=vec3(.074,.484,1.24),aqua=vec3(.056,1.04,.996);
      vec3 col=mix(blue,aqua,.243+.224*sin(t*.676+tower*.762+h*.17));
      float mode=smoothstep(55.,61.,t)*(1.-smoothstep(112.,121.,t));
      col=mix(col,vec3(.073,.277,1.128)+vec3(.311,.604,.285)*(.5+.5*cos(.914*h-t*1.932+tower)),mode);
      float prism=smoothstep(117.,124.,t)*(1.-smoothstep(172.,181.,t));
      col=mix(col,.591+.471*cos(vec3(.14,2.32,4.221)+tower*.94+h*.104+clock*.365),prism);
      float wave=smoothstep(178.,184.,t)*(1.-smoothstep(231.,239.,t));
      col=mix(col,mix(vec3(1.07,.38,.155),vec3(.713,.109,.947),.5+.5*sin(clock*.419-h*.117)),wave);
      return col;
    }
    vec3 mistAt(float d,vec3 v,vec3 c){
      float fog=cityAir(d);
      return underwater(mix(c,hazeColor(v),fog),pos,v,d,clock);
    }`;
    const poolMat=new T.ShaderMaterial({uniforms:un,polygonOffset:true,polygonOffsetUnits:-4,polygonOffsetFactor:-.17,vertexShader:sharedVS,fragmentShader:intro+`
    uniform vec4 ngColumns[6];
    ${reflectionGLSL}
    void main(){
      vec2 q=(pos.xz-meta.yz)/meta.w;
      bool skp=meta.x>.5&&meta.x<1.5;
      bool lagoon=meta.x>1.5;
      if(skp)q.y/=.707;else if(lagoon)q.y/=.801;
      float r=length(q),th=r<.00001?0.:atan(q.y,q.x);
      float rim=skp?.716+.229*cos(th*6.+.71)+.047*sin(th*3.):.797+.154*cos(th*5.+.419);
      if(lagoon)rim=.84+.089*cos(3.*th)+.038*sin(6.*th);
      vec2 spanXY=fwidth(pos.xz);
      float footprint=max(spanXY.x,spanXY.y);
      float aaR=max(.0001,fwidth(r)*.56);
      float border=(rim-r)*meta.w;
      float shorePixel=fwidth(border);
      if(border<=0.)discard;
      vec3 v=pos-cameraPosition;float d=length(v);v/=max(.001,d);
      float t=clock;
      vec2 xy=pos.xz-meta.yz;
      float flowDetail=1.-smoothstep(.08,.68,footprint);
      float wave=(noise(xy*1.63+vec2(t*.663,t*.341))-.5)*flowDetail;
      float ripple=sin(3.134*xy.y+1.756*xy.x-t*1.811+3.9*wave)*(.64+.33*sin(xy.y*1.46+t*.73))*(1.-smoothstep(.14,1.5,footprint));
      vec2 grain=vec2(wave,ripple);
      vec3 warm=vec3(1.22,.763,.259);
      float edge=.21*sin(th*4.+t*.7);
      vec3 c=mix(vec3(.042,.148,.237),skp?vec3(.127,.388,.583):vec3(.164,.624,.687),cycle.x)*(.93+.15*wave+.034*ripple);
      vec3 refl=hazeColor(reflect(v,vec3(0.,1.,0.)));
      if(d<465.)refl=mix(sceneReflection(pos,grain*.0092,refl,.67+1.324*(1.-flowDetail)),refl,smoothstep(335.,465.,d));
      float fres=pow(clamp(1.+v.y,0.,1.),3.);
      c=mix(c,refl,.236+.52*fres+.098*ripple);
      float shine=max(0.,dot(reflect(v,normalize(vec3(.073*wave,1.,.041*ripple))),solar));
      c+=pow(shine,56.)*vec3(.68,.51,.26)*cycle.x;
      if(lagoon){
        // The angular shoreline has no direction at the centre. Blend to
        // long, continuous waves there and filter undersampled ripples.
        float band=smoothstep(.18,.59,r)*(1.-smoothstep(.5,2.1,shorePixel));
        float swell=.44*sin(dot(xy,vec2(.67,.34))+wave*1.6-t*1.64)*(1.-smoothstep(.9,3.,footprint));
        float drift=mix(swell,sin(1.889*border-clock*2.29+1.12*ripple),band);
        vec3 clear=mix(vec3(.028,.344,.495),vec3(.073,.71,.833),cycle.x);
        c=mix(c,clear,.324)+vec3(.12,.174,.141)*(drift*.36+.53+wave*.34)*smoothstep(-1.,.6,drift);
        c+=vec3(.69,.919,1.)*(1.-smoothstep(.16,1.94,border+.458*drift+.111*ripple))*.521;
      }else if(!skp){
        // Integrate the fine gold rings as they recede into the distance.
        float f=abs(fract(r*22.+.43)-.5),aa=max(.045,aaR*22.);
        float burn=(1.-smoothstep(.048-aa,.048+aa,f))*min(1.,.083/aa);
        burn=mix(burn,.096,smoothstep(.129,.48,aa));
        float core=.287+.048*cos(5.*th+.418);
        vec3 coin=mix(vec3(.392,.218,.066),vec3(.834,.642,.378),cycle.x)*(1.+.092*burn);
        float inner=max(.0014,.59*fwidth(r-core));
        float ray=sin(th*20.)*smoothstep(.02,.11,r)*(1.-smoothstep(.012,.098,aaR));
        vec3 face=mix(coin,vec3(.995,.859,.561),.28*burn+.11*ray);
        c=mix(c,face,1.-smoothstep(-inner,inner,r-core));
        float a=th-floor((th+.084)/1.25664+.5)*1.25664;
        float k=length(q-vec2(cos(th-a-.084),sin(th-a-.084))*.632);
        float outer=max(.0025,.59*fwidth(k));
        c=mix(c,coin,1.-smoothstep(.128-outer,.128+outer,k));
        inner=max(.004,inner);outer=max(.0045,outer);
        float rim1=(1.-smoothstep(.008-inner,.008+inner,abs(r-core)))*min(1.,.011/inner);
        float rim2=(1.-smoothstep(.0075-outer,.0075+outer,abs(k-.131)))*min(1.,.0105/outer);
        c+=vec3(.814,.734,.326)*max(rim1,rim2);
      }else if(d<350.){
        for(int i=0;i<6;i++){
          vec4 pole=ngColumns[i];
          if(pole.z<.1)continue;
          float span=length(pos.xz-pole.xy);
          float spray=1.-smoothstep(1.57,3.24+wave*.628,span);
          float streak=mix(.318,max(0.,sin(9.2*span-t*7.632+wave*2.638)),flowDetail);
          float halo=1./(1.+span*span*.078);
          vec3 glow=showLight(float(i),0.);
          c+=glow*halo*(.263+.684*cycle.z+.088*streak);
          c+=mix(glow,vec3(.964,.991,1.),.78)*spray*(.493+.298*wave+.341*streak);
        }
      }
      float lipWidth=max(.069,.577*shorePixel);
      float lip=1.-smoothstep(.184-lipWidth,.184+lipWidth,border);
      c=mix(c,mix(vec3(.74,.592,.458),warm,cycle.z*.647),lip);
      c+=vec3(.892,.888,.715)*(.27+.236*cycle.z)*(1.-smoothstep(.093,.824,border+edge));
      gl_FragColor=vec4(mistAt(d,v,c),1.);
    }`});
    const fallMat=new T.ShaderMaterial({uniforms:un,vertexShader:sharedVS,transparent:true,depthWrite:false,fragmentShader:intro+`
    void main(){
      vec3 v=pos-cameraPosition;float d=length(v);v/=max(.001,d);
      float t=clock,h=pos.y;
      bool cube=meta.x>7.;
      float X=st.x*(cube?meta.z*12.:139.);
      // Keep large falling ribbons independent of the subpixel strands.
      // A hash evaluated at a new integer strand every pixel used to flash.
      float dx=max(.001,fwidth(X)),hy=fwidth(h);
      float detail=1.-smoothstep(.13,.71,dx);
      float ph=hash(vec2(floor(X),meta.x+.131));
      float speed=(cube?2.38:4.463)*(1.+.46*ph);
      float flow=sin((h+speed*t)*.813+6.284*ph);
      float roll=h+speed*t;
      float cover=mix(.588,1.-smoothstep(.109,.479,abs(fract(X+.013*roll)-.5)),detail);
      float streak=smoothstep(.29,.914,.5+.5*sin(roll*.98+ph*31.));
      float sparkle=pow(max(0.,sin(roll*4.42+ph*41.5)),13.);
      float stream=noise(vec2(X*.056+meta.x*13.,h*.33+clock*1.76));
      float veil=mix(stream,noise(vec2(X*.41,h*.666+clock*3.397)),1.-smoothstep(.5,1.87,dx));
      float fine=detail*(1.-smoothstep(.19,.89,hy));
      flow=mix((stream-.5)*1.68,flow,fine);
      streak=mix(smoothstep(.26,.812,stream),streak,fine);
      sparkle=mix(.113,sparkle,fine);
      float farFade=1.-smoothstep(43.,152.,d);
      float spk=farFade*cover*(streak*.445+sparkle*.171+veil*.551);
      vec3 c;float a;
      if(!cube){
        float y=st.y;
        float ring=1.-smoothstep(.005,.043,abs(y-.962));
        float rim=1.-smoothstep(.005,.227,abs(y-.953));
        float pool=1.-smoothstep(.0,3.784,h);
        vec3 g=showLight(meta.x,h);
        float day=cycle.x;
        vec3 cold=mix(g,vec3(.529,.786,.934),day*.649);
        float edge=1.-max(0.,-dot(v,normalize(N)));
        c=cold*(.565+.257*veil+spk*.588+.17*edge);
        c+=vec3(.133,.224,.229)*(flow*.25+spk*.82);
        c+=g*(.278*rim+pool*(.355+.428*veil))+.353*ring+pool*.22;
        a=clamp(.426+.34*spk+.512*ring+.126*edge+.183*rim+pool*.38+.12*cycle.z,.35,.99);
      }else{
        float y=st.y;
        float panel=(meta.x-9.+st.x)/meta.y;
        float corr=mix(veil,noise(vec2(X*.63,roll*4.7)),fine);
        float u=panel+.008*(corr+veil-1.);
        float post=1.-smoothstep(.024,.058,abs(abs(u-.5)-.148-.057*smoothstep(.42,.94,y)));
        float glint=exp(-abs(y-.264-.042*(veil-.5)-.023*(corr-.5))*7.674);
        float top=smoothstep(.67,.993,y);
        vec3 tintA=mix(vec3(.43,.62,.718),vec3(.358,.463,.591),cycle.z);
        c=mix(tintA,vec3(.925,.65,.417),top);
        c=mix(c,vec3(.47,.286,.203),post*(.56+.2*veil));
        c+=vec3(.969,.754,.544)*glint*(.29+.69*cycle.z)*(1.-post*.77)+vec3(.671,.842,.859)*(.228*spk+.134*veil+.096*(corr-.5));
        c+=vec3(.47,.392,.208)*pow(y,18.)*.89+vec3(.779,.782,.761)*exp(-y*12.)*.43;
        a=.764+.163*glint+.121*spk;
      }
      gl_FragColor=vec4(mistAt(d,v,c),a);
    }`});
    pools=new DistrictBatch(new T.PlaneGeometry(1,1),306,306,false,false);
    pools.drawn.material=poolMat;
    foam=new Batch(new T.CylinderGeometry(.5,.536,1,20,1,true),54,true,false,true,fallMat);
    film=new Batch(new T.PlaneGeometry(1,1),108,true,false,true,fallMat);
    foam.mesh.renderOrder=film.mesh.renderOrder=3;
    warmWorld(pools.drawn,foam.mesh)
  }
  function draw(){
    if(!foam||!springs.length)return;
    const p=camera.position,t=sim,lit=uniforms.cycle.value.z;
    const range=quality?741:412,age=t%240;
    const dx=springs[0].x-p.x,dz=springs[0].z-p.z,D=dx*dx+dz*dz;
    if(D<range*range&&abs(p.y)<510){
      for(let i=0;i<6;i++){
        const {x,z,h,n,col,cells}=springs[i];
        let high=0;
        for(let j=0;j<n;j++){
          const {o,y,r}=cells[j];
          if(o.dead||o.falling)break;
          high=(j+1)*h;
          foam.add(trs(m1,x,y,z,r,h+.012,r,i*.076),W,i,y,j,n)
        }
        col.z=high;
        if(!high||D>186*186||p.y>120)continue;
        const colr=age>120&&age<179?[0x95baff,0xff7cc5,0x76efc8,0xa195ff,0xffb284,0x77dbff][i]:age>181&&age<233?0xfd72be:0x53baff;
        const near=D<89**2&&p.y<48;
        const count=near?(quality?8:4):3;
        if(lit>.14&&puffMesh.count<763){
          billboard(x,1.634,z,10.28,colr,.34*lit,3);
          billboard(x,high-.24,z,6.81,colr,.334*lit,3)
        }
        for(let j=0;j<count&&puffMesh.count<764;j++){
          const phase=(j*.529+.415*t+i*.137)%1,a=j*2.398+i*.812+.37*sin(t*1.056+j);
          const r=1.344+1.134*phase,x1=x+cos(a)*r,z1=z+sin(a)*r;
          billboard(x1,phase*1.124+.432,z1,3.9+phase*2.3,lit>.5?0x95cdf6:0xf2ffff,.63*sin(phase*PI),0,t*.452+j,phase+i,.741);
          if(near){
            const f=(t*2.13+j*.387+i*.451)%1,k=1.173+1.21*f;
            drops.add(trs(m1,x+cos(a)*k,.15+f*(2.782-2.66*f),z+sin(a)*k,.073,.117,.07,a),0xd3eaf4,6)
          }
        }
      }
    }
    if(p.y<227)for(let k=0;k<boxes.length;k++){
      const q=boxes[k];
      if(q.o.dead||q.o.falling||abs(q.x-p.x)>362||abs(q.z-p.z)>362)continue;
      film.add(trs(m1,q.x,(q.o.b?.basement||0)+q.h*.5,q.z,q.w-.021,q.h-.151,1,q.a),W,9+q.j,q.n,q.w,q.h)
    }
  }
