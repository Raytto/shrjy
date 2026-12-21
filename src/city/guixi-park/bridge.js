 const bridgeRun=(name,line,width,rail,high,entry,smooth=false,owner=null)=>{
    const p=(smooth?curve(line,3.6):line).map(q=>P(...q));
    const chain=[],runs=[];
    let D=0;
    for(let j=1;j<p.length;j++){
       const a=p[j-1],b=p[j],d=hypot(b[0]-a[0],b[1]-a[1]),n=max(1,ceil(d/3.55));
       if(!d)continue;
       for(let k=0;k<n;k++)chain.push([mix(a[0],b[0],k/n),mix(a[1],b[1],k/n),D+k*d/n]);
       D+=d
    }
    chain.push([...p[p.length-1],D]);
    const height=d=>.062+(high-.062)*(owner?clamp((D-d)/(D-6.51)):clamp(min(d,D-d)/entry));
    const tint=rail===2?0xa7503c:rail===3?0x4b646e:0x574c40;
    for(let j=1;j<chain.length;j++){
       const a=chain[j-1],b=chain[j],dx=b[0]-a[0],dz=b[1]-a[1],d=hypot(dx,dz),c=dx/d,s=dz/d;
       if(d<.08)continue;
       const x=(a[0]+b[0])*.5,z=(a[1]+b[1])*.5,Y=height(a[2]),y1=height(b[2]),y=(Y+y1)*.5,grade=(y1-Y)/d;
       const angle=atan2(dz,dx),pitch=Math.atan(grade),span=d/cos(pitch);
       const corner=(la,lb)=>{
          let X=lb[0]-la[0],Z=lb[1]-la[1],L=hypot(X,Z)||1;
          return abs((c*Z-s*X)/max(.65,L+c*X+s*Z))
       };
       const gapA=j>1?corner(chain[j-2],a):0,gapB=j+1<chain.length?corner(b,chain[j+1]):0;
       const ext=min(.94,max(gapA,gapB)*width*.5+.041),len=span+2*ext,draw=width+.04;
       const o=anchor(owner,'bridge',x,y-.156,z,len*abs(c)+draw*abs(s),.311+abs(grade*d),draw*abs(c)+len*abs(s),cedar,owner?1:0);
       o.deck=o.gxWet=true;o.via='gx'+name;o.gxLink=name;o.top=y;o.footRails=[];
       indexDeck({x,z,y,co:c,si:s,half:d*.5,width,grade,below:false,ext,panels:[o]});
       runs.push(o);
       const accent=(v,h,w,S,l,clr,t=4)=>form(o,x-v*s,y+h,z+v*c,l,w,S,clr,t,-angle,0,pitch,1,1,1,stat);
       accent(0,-.163,.31,width,len,j%2?0xa67d59:0xa97e5b,51);
       for(let k=1;k<=3;k++){
          const offset=d*(k/4-.5);
          form(o,x+c*offset,y+offset*grade-.008,z+s*offset,.023,.019,width,0x846245,4,-angle,0,pitch,1,1,1,street)
       }
       for(let side of [-1,1]){
          const v=side*(width*.5-.096),f=side*(width*.5-.377);
          accent(v,-.07,.2,.192,len,tint);
          if(!rail)accent(v,.038,.127,.167,len,0xc4a175);
          if(rail){
             const count=ceil(d/1.547);
             for(let n=0;n<count;n++){
                const dx=d*((n+.5)/count-.5),X=x+c*dx-s*v,Z=z+s*dx+c*v,H=y+grade*dx,
                    w=span/count+.018,h=1.094;
                const beam=anchor(owner,'lining',X,H+.567,Z,w*abs(c)+.119*abs(s),h,w*abs(s)+.119*abs(c),tint,owner?1:0);
                beam.gxWet=true;beam.gxLink=name;o.footRails.push(beam);
                const r=(j0,h0,d0,color)=>append(beam,X,H+j0,Z,w,h0,d0,color,4,-angle,0,pitch);
                r(1.09,.094,.127,tint);r(.165,.079,.124,tint);
                r(.492,.036,.048,rail===2?0xc98476:0x706b5e);r(.829,.036,.048,rail===2?0xc98476:0x706b5e)
             }
             const addPost=(x0,z0,y0,glow)=>{
                const post=piece(owner,'pole',x0,y0+.568,z0,.144,1.193,.142,tint,4,owner?1:0,-angle,1,1,1,street);
                post.gxWet=true;post.gxLink=name;o.footRails.push(post);
                if(glow){
                   form(post,x0,y0+1.184,z0,.152,.086,.154,0xffd99a,7,-angle);
                   form(post,x0,y0+1.251,z0,.207,.06,.207,tint,4,-angle)
                }
             };
             addPost(a[0]-s*v,a[1]+c*v,Y,j%4===1);
             if(j===chain.length-1)addPost(b[0]-s*v,b[1]+c*v,y1,true)
          }
          if(owner&&j%4===0&&y>1.25){const support=piece(owner,'trim',x+f*(-s),y*.5-.124,z+f*c,.28,y-.248,.282,iron,4,0,-angle);support.gxLink=name;support.gxWet=true;o.footRails.push(support)}
          if(isRiver(x,z)&&j%2===0)form(o,x-s*f,y*.5-.673,z+c*f,.273,1+y,.27,iron,4,-angle)
       }
    }
 };
 bridgeRun('silver',lowCross,4.05,0,1.914,24.17);
 bridgeRun('willow',westCross,3.16,0,1.847,14.02);
 bridgeRun('reeds',timber,3.482,1,1.898,18.33);
 bridgeRun('rust',redPier,3.65,2,1.933,15.4,true);
