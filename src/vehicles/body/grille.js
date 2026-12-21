function mask(g,p,level){
 const {id,race,field,H,W,rise}=p,hi=!level,side=b=>profile(p,b)[0],pick=id===3||id===4;
 for(let end of both){
   const back=end>0,cap=back?p.slices[p.slices.length-1]:p.slices[0];
   const z=cap[0],w=cap[1],h=cap[3],slope=back?.13:.19;
   const face=(x,y,k=0)=>[x,y,z+end*(k+.006)];
   const f=(pts,c,k=0,mat=0)=>g.face(pts.map(([x,y])=>face(x,y,k)),c,mat);
   const strip=(pts,t,c,k=0,mat=0)=>g.strip(pts.map(([x,y])=>[face(x,y-t*.5,k),face(x,y+t*.5,k)]),c,false,mat);
   const base=rise+.037,top=h-.069,gr=back?.17:race?.242:.294;
   const B=back?base+min(gr,(top-base)*.59):race?max(base+.105,h-.044):h-.093;
   if(!back&&race&&level!==2){sportsNose(g,p,level);continue}
   if(back&&race&&level!==2)sportsTail(g,p,level);
   if(!back&&id!==4){
      const a=id===6?.171:id===2?.326:field?.482:race?.453:.419,b=id===6?.125:id===2?.421:race?.372:field?.451:.511;
      const arc=id===6?[[0,B+.129],[a*.78,B+.115],[a,B+.041],[a*.931,base+.059],[b*.48,base+.016],[0,base],[b*-.48,base+.016],[-a*.931,base+.059],[-a,B+.041],[-a*.78,B+.115],[0,B+.129]]:
         id===2?[[0,base+.019],[b*.83,base+.019],[b,base+.054],[a+.061,B-.052],[a*.807,B+.008],[0,B+.023],[-a*.807,B+.008],[-a-.061,B-.052],[-b,base+.054],[-b*.83,base+.019],[0,base+.019]]:
         [[-b,base],[b,base],[a,B-.039],[a*.889,B],[-a*.889,B],[-a,B-.039],[-b,base]];
      let pts=arc.map(([x,y])=>face(x,y,.009));
      g.face(pts,black,matte);
      if(level!==2){
         g.rail(pts,.018,id===6?.017:.012,race&&id!==6?grey:silver,alloy);
         if(hi){
            if(id===6){
               for(let j=-3;j<=3;j++)g.pipe(face(j*.036,base+.032,.024),face(j*.036,B+.111,.024),.01,.009,grey)
            }else{
               const m=field?5:id===2?3:race?2:4;
               for(let j=0;j<m;j++){
                  let t=(j+1)/(m+1),r=mix(b,a,t)-.034;
                  strip([[-r,mix(base,B-.029,t)],[r,mix(base,B-.029,t)]],field?.021:.012,field?0x7e929f:0x45525c,.019)
               }
            }
         }
      }
   }
   if(back||id===4){
      const y=back?base:base+.084;
      // Keep the black inset ahead of the curved rear skin all the way through
      // its centre. A single wide, flat hexagon can intersect the middle of a bumper.
      const near=race?.031:.022;
      const bot=y-.044,high=B-.035;
      const bars=[];
      for(let i=-6;i<=6;i++){
         const s=abs(i)/6,X=w*i/6,k=1-s*s;
         bars.push([face(.816*X,bot,near+.009*k),face(.86*X,high,near+.008*k)])
      }
      g.strip(bars,carbon,false,matte);
      for(let d of both){
         const pair=bars[d<0?0:12];
         g.face([pair[0],face(.928*w*d,y+.021,near),pair[1]],carbon,matte)
      }
      if(hi&&race){
         g.rail(bars.map(q=>upward(q[1],.006)),.011,.014,0x495962);
         const span=id===6?.182:.44;
         for(let i=0;i<2;i++){
            const yy=high-.018-i*.021;
            strip([[-span,yy],[0,yy],[span,yy]],.008,0x273541,.045)
         }
      }
      if(level!==2){
        strip([[-w*.871,y+.026],[-w*.659,y+.007],[w*.659,y+.007],[w*.871,y+.026]],.022,race?grey:silver,race?.043:.036);
        if(hi&&race)for(let j=-3;j<=3;j++){
           g.box(j*.129,y+.048,z+end*.024,.022,.184,.143,black,matte,0,-.212*end)
        }
      }
   }
   if(level!==2){
      let half=side(z-end*.089)*.931;
      const a=face(-half,base-.019,-.063),b=face(-half*.48,base-.036,.028),c=face(half*.48,base-.036,.028),d=face(half,base-.019,-.063);
      const blade=[a,b,c,d];
      g.link(blade,blade.map(q=>upward(q,.048)),black);
      g.link(blade.map(q=>upward(q,.048)),blade.map(q=>shift(q,0,.072,-end*.147)),race?iron:grey);
      if(hi)g.rail(blade,.021,.011,id===5?amber:field?grey:silver)
   }
   for(let s of both){
      const P=(x,y,k=0)=>face(x*s,y,k);
      if(back){
         const stripeY=h-.084;
         const x0=id===6||id===7||id===5?.018:id===2?.283:pick?.578:.347;
         const Y=id===3||id===4?.963:stripeY;
         const y0=Y+.034;
         if(id!==4&&id!==3){
           const row=[[x0, Y-.01],[w*.64,Y+.024],[w*.951,Y+.024]];
           if(id===5)row.splice(1,1,[.542,Y+.044],[.625,Y-.019]);
           if(id===2)row[0][1]=Y+.05;
           if(id===6){row[0][1]=Y+.018;row[1][1]=Y+.016;row[2][1]=Y-.002}
           const path=row.map(([x,y])=>[s*x,y]);
           strip(path,race?.131:.151,black,.013,matte);
           let q=path.map(([x,y])=>[x,y+.023]);
           strip(q,id===6?.041:.038,stop,.022);
           if(hi){
              if(id===2||id===12){
                 // Three red facets follow the rail, never across its lower edge.
                 for(let i=0;i<3;i++){
                    const u=w*(.597+i*.134),v=u+.032;
                    const y=Y+.014+(id===2?.006:0);
                    f([[s*u,y-.012],[s*(u+.025),y-.012],[s*(v+.025),y+.037],[s*v,y+.037]],0xff542a,.029,stop)
                 }
              }else if(id!==6){
                 strip(path.map(([x,y])=>[x,y-.025]),.013,0xce2633,.022,stop)
              }
              // The running lights follow the kink of the boot. Amber cells
              // sweep outwards. White slits are live only in reverse.
              const lamp=(x)=>{
                 let j=1;
                 while(j+1<row.length&&x>row[j][0])j++;
                 const [a,b]=row[j-1],[e,d]=row[j];
                 return mix(b,d,clamp((x-a)/max(.001,e-a)))
              };
              const n=5;
              for(let i=0;i<n;i++){
                 const a=w*(.623+.067*i),d=a+w*.058;
                 strip([[s*a,lamp(a)-.034],[s*d,lamp(d)-.034]],.041,indic,.033)
              }
              const a=w*.479,b=max(w*.601,a+.065);
              strip([[s*a,lamp(a)-.034],[s*b,lamp(b)-.034]],.029,rLamp,.034)
           }
         }
         if(id===4||id===3){
            const zz=id===4?2.236:z+.017,yy=id===4?.934:.927,xx=(id===4?.697:.768)*s;
            g.box(xx,yy,zz-(id===4?.048:0),.218,.326,id===4?.179:.071,carbon,matte);
            g.box(xx,yy+.016,zz+.044,.169,.235,.024,stop);
            g.box(xx,yy-.039,zz+.061,.151,.048,.017,rLamp);
            if(hi){
               g.box(xx,yy+.018,zz+.061,.124,.015,.017,0x8a2227);
               g.box(xx,yy+.164,zz+.012,.205,.014,.077,iron);
               g.box(xx,yy-.124,zz+.051,.161,.05,.014,indic)
            }
         }
         if(id!==4){
            if(id!==3)corner(g,p,s,1,Y+.023,.314,race?.112:.138,stop);
            if(id===0&&level!==2){
               g.pipe([s*.815,.979,z-.311],[s*.742,1.376,z-.638],.084,.073,0xb6212f,stop)
            }
         }
         if(hi&&!p.field&&!race||level===1&&race){
            const x=s*(id===6?.302:race?.578:.661),y=base+.082;
            for(let j=0;j<(race?2:1);j++){
               g.disc(x+s*.119*j,y,z+.039,.066,.074,alloy,2,0,12);
               g.disc(x+s*.119*j,y,z+.078,.049,.009,black,2,matte,12)
            }
         }
         if(hi&&id!==4)strip([[s*.559,base+.203],[s*.731,base+.188]],.018,0xb32627,.023,stop)
      }else if(id!==4){
         const q=field?.113:race?.016:.071;
         const start=base+.019,stopper=h-(race?.085:.207);
         let bot=id===6?.288:race?.444:field?.553:.521,topX=field?.549:race?.444:.521;
         if(level!==2)f([[bot*s,start],[w*.926*s,start+.021],[w*.888*s,max(start+.087,stopper)],[topX*s,stopper+.034]],ink,.015,matte);
         if(hi){
           for(let j=0;j<(id===6?4:field?3:2);j++){
              const yy=mix(start+.024,max(stopper,start+.067),(j+.5)/(id===6?4:field?3:2));
              strip([[s*(bot+.023),yy],[s*w*.844,yy+.005]],.013,grey,.021)
           }
         }
         if(!race){
            const a=h-.136;
            const sig=[[.467*s,a+.046],[.588*s,a+.06],[w*.965*s,a+.06]];
            strip(sig,field?.159:.13,black,.021,matte);
            strip(sig.map(([x,y])=>[x,y+.023]),field?.044:.036,led,.026);
            if(hi){
               for(let j=0;j<2;j++)strip([[s*(.504+j*.121),a+.012],[s*(.591+j*.121),a+.012]],field?.037:.03,led,.027);
               strip([[s*w*.889,a+.028],[s*w*.941,a+.094]],.052,indic,.032);
               strip([[s*w*.741,start+.042],[s*w*.832,start+.049]],.026,led,.026)
            }
            corner(g,p,s,-1,a+.083,id===3?.219:.329,field?.146:.122,led);
         }else{
            // Each signature uses its own physical lens geometry across the bonnet.
            raceLamp(g,p,s,level);
            if(id===6)for(let j=0;j<4;j++){
               let x=.364+.078*j;g.box(s*x,.329,z-.022,.054,.023,.019,led)
            }
            if(id===5)strip([[s*.482,start+.029],[s*.598,start+.063],[s*.65,start+.031]],.021,led,.034);
            if(level!==2)corner(g,p,s,-1,h-.092,id===5?.283:.244,.081,id===6?led:indic)
         }
      }
   }
   if(level!==2&&id!==4&&(!race||back)){
      const y=back?min(h-.199,base+.304):field?base+.257:base+.135;
      const z0=z+end*.047;
      g.box(0,y,z0,.461,.155,.036,carbon);
      g.box(0,y,z0+.023*end,.424,.122,.011,id===1||id===7?0x117585:0x21558f);
      if(hi)districtTag(g,id,y,z0+.033*end,end)
   }
 }
}
