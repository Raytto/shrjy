function corner(g,p,s,e,y,l,t,col){
 const z=p.H*e,w=profile(p,z)[0],back=e>0;
 const iris=[[[w*.905*s,y,z+.027*e],1],[[s*(w+.006),y,z+.023*e],1]];
 for(let step of [.047,.168,.382,.612,.856,1]){
    let d=step*l,u=z-e*d,[x,h,k]=profile(p,u);
    let y1=mix(y,k-(back?.081:.077),step);
    iris.push([[s*(x+.011),y1,u],1-.927*step*step])
 }
 let bg=iris.map(([v,a])=>[upward(v,-.663*t*a),upward(v,.317*t*a)]);
 let line=iris.map(([v,a],i)=>{
    const shiftK=i<2?.003:.007;
    return [shift(v,s*shiftK,-.191*t*a,i<2?.006*e:0),shift(v,s*shiftK,.094*t*a,i<2?.006*e:0)]
 });
 g.strip(bg,back?0x481820:carbon);
 g.strip(line,col);
 if(!back&&t>.111)g.strip(iris.slice(3,7).map(([v,a])=>[shift(v,.008*s,-.291*t*a),shift(v,.008*s,-.487*t*a)]),indic)
}
// Compress the four corners around a rounded plan form. Recalculate face normals
// after die shaping so highlights continue around the corner.
function sculpt(g,p){
 const H=p.H,W=p.W,race=p.race;
 const xyz=g.p;
 let moved=false;
 for(let i=0;i<xyz.length;i+=3){
    const x=xyz[i],a=abs(x),y=xyz[i+1],z=xyz[i+2],f=z<0,e=f?-1:1;
    const t=clamp((abs(z)-(H-.508))/.53);
    if(t<=0||p.id===4&&!f)continue;
    const s=clamp((a-W*.436)/(W*.566));
    const lean=f?(race?.219:p.field?.138:.181):race?.143:.136;
    const end=t*t*(3-2*t);
    const y0=clamp((p.rise+.19-y)/.19);
    xyz[i+2]=z-e*(end*(s*s*lean+(f?(race?.043:.067):.079)+y0*.042));
    xyz[i]=x-(x<0?-1:1)*(.009+.022*y0)*s*end;
    moved=true
 }
 if(!moved)return;
 const area=race?new Float32Array(xyz.length):null;
 for(let i=0;i<g.i.length;i+=3){
    const ia=3*g.i[i],ib=3*g.i[i+1],ic=3*g.i[i+2];
    if(abs(xyz[ia+2])<H-.544&&abs(xyz[ib+2])<H-.544&&abs(xyz[ic+2])<H-.544)continue;
    const ux=xyz[ib]-xyz[ia],uy=xyz[ib+1]-xyz[ia+1],uz=xyz[ib+2]-xyz[ia+2];
    const vx=xyz[ic]-xyz[ia],vy=xyz[ic+1]-xyz[ia+1],vz=xyz[ic+2]-xyz[ia+2];
    const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,mag=hypot(nx,ny,nz);
    if(mag<1e-9)continue;
    for(let j of [ia,ib,ic])if(area){
       area[j]+=nx;area[j+1]+=ny;area[j+2]+=nz
    }else{g.n[j]=nx/mag;g.n[j+1]=ny/mag;g.n[j+2]=nz/mag}
 }
 if(area)for(let j=0;j<area.length;j+=3){
    if(!(area[j]||area[j+1]||area[j+2]))continue;
    const k=hypot(area[j],area[j+1],area[j+2]);if(k<1e-11)continue;
    g.n[j]=area[j]/k;g.n[j+1]=area[j+1]/k;g.n[j+2]=area[j+2]/k
 }
}
// Pixel-engraved district tags are baked into each car's existing shell.
// The same panel reads from the front or rear. Adjacent pixels share a quad.
function districtTag(g,id,y,z,sign=1,letters=bright){
 const key='TF'+String(id+1).padStart(2,'0');
 const font={T:[7,2,2,2,2],F:[7,4,7,4,4],
    0:[7,5,5,5,7],1:[2,6,2,2,7],2:[7,1,7,4,7],3:[7,1,7,1,7],4:[5,5,7,1,1],
    5:[7,4,7,1,7],6:[7,4,7,5,7],7:[7,1,1,1,1],8:[7,5,7,5,7],9:[7,5,7,1,7]};
 function mark(a,b,w,h,col){
    const x0=a*sign,x1=(a+w)*sign;
    g.q([x0,b,z],[x1,b,z],[x1,b+h,z],[x0,b+h,z],col,refl)
 }
 for(let i=0;i<4;i++){
    const rows=font[key[i]],u=-.145+i*.071+(i>=2?.028:0);
    for(let j=0;j<5;j++){
       let top=y+.043-.0171*j;
       for(let k=0;k<3;k++){
          if(!(rows[j]&(4>>k)))continue;
          const first=k;
          while(k<2&&(rows[j]&(2>>k)))k++;
          mark(u+.0172*first,top-.0172,.0172*(k-first+1),.0172,letters)
       }
    }
 }
 mark(-.012,y-.012,.024,.024,0xffdf80);
 mark(-.192,y-.009,.019,.018,0x88dcf7);mark(.173,y-.009,.019,.018,0x88dcf7);
}
// The front valance wraps into both fenders, with a narrow lower splitter
// and a sideways return on the light. No flat overlay in front of the arches.
function sportsNose(g,p,level){
 const hi=!level,z=-p.H,b=p.rise,id=p.id,w=p.slices[0][1];
 const line=(x,y,d=0)=>[x,y,z-.021-d+max(0,abs(x)-w*.973)**2*1.623];
 const mark=id===5?0xffad39:id===6?0x61cff0:0xfa7252;
 const upper=id===5?.349:id===6?.441:.372;
 const span=id===6?.184:id===2?.386:.406;
 // A recessed centre with a continuous bevel. Sports variants share a
 // construction method, not their lens, mesh or plan profiles.
 const half=id===6?[[0,.471],[.092,.466],[.152,.434],[.179,.38],[.177,.251],[.13,.173],[.073,.151],[0,.144]]:
     id===5?[[0,upper],[.285,.335],[.388,.313],[.411,.27],[.363,.161],[.265,.128],[0,.121]]:
     [[0,upper],[.219,.367],[.351,.317],[.414,.218],[.369,.163],[.236,.132],[0,.129]];
 const pts=half.concat(half.slice(1,-1).reverse().map(([x,y])=>[-x,y]));
 const ring=(a,s)=>pts.map(([x,y])=>line(x*a,mix((upper+b)*.5,y,a),s));
 const bevel=ring(1.14,.017),edge=ring(1.056,.044),lip=ring(1,.041),inside=ring(.982,.013);
 g.face(inside,0x07141e,matte);
 g.link(bevel,edge,id===6?iron:carbon,true,matte);
 g.link(edge,lip,id===6?0xb3d8e6:0x3b5063,true,alloy);
 g.link(lip,inside,0x0e1c27,true,matte);
 if(hi){
    if(id!==6){
       for(let r=0;r<3;r++)for(let k=-6;k<=6;k++){
          const x=.053*k+(r%2?.016:0),y=.185+r*.048;
          if(abs(x)>.347-.016*r)continue;
          const a=line(x-.026,y,.023),c=line(x+.026,y,.023);
          g.q(a,line(x,y+.038,.023),line(x,y+.027,.024),upward(a,-.008),0x2c3d4a);
          g.q(line(x,y+.038,.023),c,upward(c,-.008),line(x,y+.027,.024),0x223342)
       }
    }else for(let k=-3;k<=3;k++){
       const x=k*.042;
       g.pipe(line(x,.164+abs(k)*.021,.028),line(x,.44-abs(k)*.01,.031),.013,.008,grey,alloy)
    }
 }
 for(let s of both){
    const point=(x,y,u=0)=>line(s*x,y,u);
    const a=span+.031,t=id===6?.377:upper-.036;
    const vent=id===6?[[a,.165],[.612,.162],[.772,.222],[.718,.316],[.322,.334],[a,.317]]:
       [[a,.148],[.587,.152],[.781,.203],[.792,.249],[.689,t+.007],[a+.061,t-.022]];
    const centre=[(a+.721)*.5,.23];
    const outline=(f,d)=>vent.map(([x,y])=>point(mix(centre[0],x,f),mix(centre[1],y,f),d));
    const outer=outline(1.139,.011),edge=outline(1.067,.045),inner=outline(.943,.022);
    const intake=point(centre[0],centre[1],.028);
    for(let i=0;i<inner.length;i++)g.face([inner[i],inner[(i+1)%inner.length],intake],0x0b1822,matte);
    g.link(outer,edge,0x283341,true,matte);
    g.link(edge,inner,0x15202a,true,matte);
    if(hi){
       for(let i=0;i<(id===6?3:2);i++){
          const y=.194+i*.046;
          const t=point(a+.045,y,.037),q=point(.591,y+.007,.042),r=point(.699,y+.029,.044);
          g.rail([t,q,r],.016,.012,i===1&&id===2?0xb04731:0x687888,alloy)
       }
       if(id===5)g.rail([point(.486,.179,.056),point(.561,.206,.053),point(.629,.19,.055)],.014,.018,led);
       if(id===6)for(let i=0;i<4;i++){
          const x=.357+i*.079;
          g.pipe(point(x,.347,.026),point(x+.053,.351,.03),.022,.019,led)
       }
       g.rail([outer[0],edge[0],edge[1],edge[2]],.015,.016,mark,alloy)
    }
    // The splitter has real thickness and carries into the front of the arch.
    const fender=(u,y)=>[s*(profile(p,z+u)[0]+.013),b+y,z+u];
    const low=[point(0,b-.006,.055),point(.322,b-.006,.056),point(.578,b-.003,.057),
        point(.728,b+.012,.058),point(.804,b+.025,.038),fender(.146,.029),
        fender(.215,.019),fender(.328,.005),fender(.434,-.009)];
    const floor=low.map((q,k)=>shift(q,-s*max(0,k-3)*.012,.04,max(0,5-k)*.006));
    g.link(low,floor,0x111d2b,false,matte);
    g.link(floor,floor.map((q,i)=>shift(q,-s*clamp(i/4)*.063,.022,.072)),0x2f4252);
    if(hi){
       g.rail(low.map(v=>upward(v,.012)),.011,.014,id===6?sea:mark);
       g.rail(low.slice(5).map((v,j)=>upward(v,.073+.015*j)),.022,.016,iron);
       const row=low.slice(4).map((v,j)=>shift(v,s*.002,.099+.016*j));
       g.link(low.slice(4),row,ink,false,matte)
    }
    raceLamp(g,p,s,level);
    const a0=s>0?g.starboard:g.port,track=[];
    for(let i=0;i<a0.length;i++){
       const z0=a0[i].z,d=z0-z;
       if(d>.489)break;
       const r=a0[i].r,u=d/.49,w=1-u*u;
       const h=r[4][1]-.042-(1-u)*.017;
       track.push([[r[4][0]+s*.024,h-.031*w,z0-.012],[r[4][0]+s*.026,h+.033*w,z0-.011]])
    }
    if(track.length>1){
       const a=track[0][0],c=track[0][1],m=id===6?.466:.486;
       track.unshift([point(m,a[1]+.018,.021),point(m,c[1]-.016,.021)],
          [point(.588,a[1]-.008,.019),point(.588,c[1]+.003,.019)]);
       const rim=track.map(([x,y],i)=>{
          const k=i>1?s*.008:0,d=i<3?-.009:0;
          return [shift(lerp3(x,y,.509),k,0,d),shift(lerp3(x,y,.813),k,0,d)]
       });
       g.strip(track,0x091a28,false,matte);
       g.strip(rim,led);
       if(hi)g.strip(track.slice(2,-1).map(([x,y])=>[shift(lerp3(x,y,.107),s*.008,0,-.004),shift(lerp3(x,y,.347),s*.008,0,-.004)]),indic)
    }
 }
}
function sportsTail(g,p,level){
 const {id,H,rise}=p,close=!level,cap=p.slices[p.slices.length-1],w=cap[1],y=cap[3]-.084,b=rise+.044;
 const k=id===5?0xe99625:id===6?0x5eddeb:0xc3373a;
 const mid=id===6?.305:.567;
 const ring=(x,z,y,r,n)=>Array.from({length:n},(_,i)=>{
    const v=i*TAU/n;
    return [x+cos(v)*r,y+r*sin(v)*.93,z+.011*sin(v)]
 });
 const lo=[-.758,-.718,-.583,-.369,-.188,0,.188,.369,.583,.718,.758];
 const blade=lo.map(x=>{
   const q=abs(x)/.758;
   return [[x,b-.05+.107*q**6,H+.045],[x*1.049,b+.095+.125*q*q,H+.045]]
 });
 g.strip(blade,0x12202c,false,matte);
 g.rail(blade.map(q=>upward(q[0],-.004)),.024,.018,iron);
 g.rail(blade.map(q=>shift(q[1],0,.011,.001)),.021,.015,0x45566a,alloy);
 if(close){
   for(let s of both){
      // Small vents outside the diffuser curl into the rear wheel arch.
      const path=[[w*.739,b+.19,H+.027],[w*.919,b+.236,H+.027],[w+.008,b+.212,H],
        [profile(p,H-.071)[0]+.018,b+.158,H-.071],[profile(p,H-.23)[0]+.012,b+.063,H-.23],
        [profile(p,H-.419)[0]+.01,b+.027,H-.419]].map(([x,y,z])=>[s*x,y,z]);
      const skirt=path.map((pt,i)=>shift(pt,s*(i>=2?.009:0),b+.036-pt[1]));
      g.link(skirt,path,0x102130,false,matte);
      g.rail(path,.016,.019,0x354954);
      g.rail(skirt.map(pt=>upward(pt,.008)),.021,.013,k,alloy);
      for(let i=0;i<3;i++){
         const t=.244+.246*i;
         g.rail([0,1,2,3].map(j=>shift(lerp3(skirt[j],path[j],t),j>1?s*.011:0,0,j<3?.011:0)),.014,.011,i===2?grey:iron)
      }
      g.rail([[s*.473,b+.209,H+.036],[s*.644,b+.231,H+.041],[s*.747,b+.267,H+.032]],.021,.02,stop);
      // Rear optical bar sits above a black inset. Narrow separators leave
      // the turn repeater and white reversing cells independently readable.
      const a=id===2?.272:0;
      const Y=x=>id===5?y+(x<.542?-.015+x*.104:x<.625?.041-(x-.542)*.758:-.022+(x-.625)*.212):y+(id===6?.011:.027);
      const samples=id===5?[0,.22,.454,.542,.59,.625,.708,.809]:[a,.377,.536,.661,w*.935];
      const rail=samples.map(x=>[[s*x,Y(x)-.077,H+.015],[s*x,Y(x)+.074,H+.015]]);
      g.strip(rail,0x111c29,false,matte);
      g.link(rail.map(q=>q[0]),rail.map(q=>shift(q[0],0,-.009,-.043)),0x3e4351);
      g.rail(rail.map(q=>shift(q[0],0,-.004,.001)),.012,.014,0x526069,alloy);
      if(id===5||id===6){
          const l=id===5?.534:.637;
          for(let i=0;i<10;i++){
             const a=.024+i*(l-.026)*.1,b=a+.029;
             const u=[s*a,Y(a)+.028,H+.037],v=[s*b,Y(b)+.028,H+.037];
             g.q(u,v,upward(v,.009),upward(u,.009),0xff8564,stop)
          }
      }
      for(let i=0;i<2;i++){
         const x=s*(mid+i*.134),y=b+.067;
         const bevel=ring(x,H+.038,y,.082,16),rim=ring(x,H+.085,y,.063,16),bore=ring(x,H+.086,y,.049,16),recess=ring(x,H+.062,y,.049,16);
         g.link(bevel,rim,0x37404a,true,alloy);g.link(rim,bore,0xb4ccd7,true,alloy);
         g.link(bore,recess,0x374657,true,matte);g.face(recess,0x060d14,matte)
      }
   }
   if(id!==2){
      const y0=y+(id===5?-.009:.017);
      g.box(0,y0,H+.028,.05,.119,.014,0x192330);
      g.box(0,y0+.023,H+.044,.049,.037,.019,stop);
      if(id===5)g.box(0,y0-.022,H+.042,.041,.012,.014,stop)
   }
   for(let s of both){
      // Vented shoulder panels on either side of the rear hatch.
      const x=id===6?.566:.617;
      const a=p.cabin[3]+.039,l=H-a-.199;
      for(let i=0;i<6;i++){
         const t=i/6,z=a+t*l,r=profile(p,z),xx=s*(x+t*.042);
         const y=max(r[1]+.056,r[2]-.029);
         g.pipe([xx,y,z-.021],[xx+s*.113,y+.013,z],.026,.019,0x1e2c3c,matte);
         g.pipe([xx,y+.013,z-.018],[xx+s*.097,y+.022,z+.001],.012,.009,0x51606d)
      }
   }
 }
}
