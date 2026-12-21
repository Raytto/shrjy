 function palm(x,z,h=7,y=surface(x,z)??0,v=0){
   const t=rng(x+v,z),a=TAU*t,dx=sin(a),dz=cos(a);
   const o=tie(x,z,obj('tree',x,y+h*.53,z,.36+h*.032,h*1.06,.36+h*.032,wood));
   let X=x+dx*h*.084,Z=z+dz*h*.084;
   beam(o,x,y-.05,z,X,y+h,Z,.275+h*.022,0x93623b,51);
   for(let j=0;j<3;j++)box(o,X-dx*.052*j,y+h-.54-.54*j,Z-dz*.052*j,.51,.13,.51,0x68402e,51,a);
   for(let j=0;j<9;j++){
      const u=a+TAU*j/9,k=h*(.19+.06*rng(x+j,z)),up=j%2;
      const g=up?[0x739f36,0x548737,0x74a33f]:[0x186548,0x36763d,0x357d47];
      box(o,X+sin(u)*k*.78,y+h+(up?.31:-.27),Z+cos(u)*k*.78,k*.51,.425,k*2,g[(j+v+3)%3],52,u,up?-.25:.32,0,greens)
   }
   if(t>.36)box(o,X+.25,y+h-.61,Z,.49,.65,.54,0x975834,52,a,0,0,greens);
   return o
 }
 function parasol(x,z,i=0,top=surface(x,z)??0){
   const c=stripe(i),o=tie(x,z,obj('shade',x,top+1.22,z,.31,2.44,.31,wood));
   post(o,x,top+1.28,z,.099,2.56,0x795744);
   post(o,x,top+2.53,z,.28,.25,white);
   for(let j=0;j<8;j++){
      let a=TAU*j/8;
      box(o,x+.794*sin(a),top+2.25,z+.794*cos(a),.84,.119,1.73,j%2?white:c,4,a,.243)
   }
   for(let side of [-1,1]){
      let X=x+side*1.3,Z=z+1.3;
      box(o,X,top+.26,Z,.71,.135,1.88,0xffeed9,4);
      box(o,X,top+.49,Z-.94,.71,.145,.871,c,4,0,.625);
      for(let u of [-.64,.64])box(o,X,top+.126,Z+u,.636,.253,.082,0x966948,51)
   }
   return o
 }
 function pad(x,z,y,r,tag=0){
   let owner=contact(x,z)?.o??obj('platform',x,y+.044,z,r*1.96,.09,r*1.96,steel,false);
   if(z>Y(184))owner.feature=true;
   flat(owner,x,y+.036,z,r*2,.082,r*2,steel,4);
   for(let i=0;i<32;i++){
      const a=i*TAU/32;
      flat(owner,x+sin(a)*r*.78,y+.095,z+cos(a)*r*.78,.166*r,.026,.041*r,tag?white:sun,0,a)
   }
   for(let d of [-1,1])flat(owner,x+d*.253*r,y+.093,z,.095*r,.024,r*.84,white);
   flat(owner,x,y+.094,z,.5*r,.023,.096*r,white);
   for(let d of [-1,1])for(let q of [-1,1])box(owner,x+d*r*.946,y+.125,z+q*r*.946,.27,.12,.27,ice,7)
 }
 // Signed horizontal distance in metres. The radar, the tidal shelf and the
 // removable shoreline sample the same coves and headlands.
 function shoreDistance(q,n,dx,dz){
    const w=q[2],d=q[3],a=dx/w,b=dz/d,t=atan2(b,a),m=min(w,d);
    let u=a,v=b;
    if(n===0)v+=.12*a-.03;
    if(n===2)u-=.19*b;
    if(n===4)v+=.061*cos(5.73*a)-.163*a;
    if(n===5)v+=.128*cos(4.71*a);
    const r=.933+.093*sin(3*t+n)+.069*cos(5*t-n*.4)+.041*sin(7*t+.19*n)+.035*sin(11*t+1.25*n)+.019*cos(17*t-n);
    let k=r-hypot(u,v);
    // North-facing cove, lee-side sandspit, blue hole inlet, crescent beach.
    switch(n){
      case 0:k=min(k,hypot((a-.543)*1.03,(b+.72)*1.21)-.326,(hypot(dx-71,dz-9)-16)/m,.90+b);break;
      case 1:k=min(k,hypot((a-.864)*.874,b-.19)-.269,.883-a*.13+b*.928);break;
      case 2:k=min(k,hypot(a+.07,b+.948)-.397);break;
      case 3:k=min(k,hypot((a+.071)*.984,b*1.19)-.389,max(abs(a+.042+.078*sin(6.13*b))-.134,b+.14));break;
      case 4:k=min(k,hypot(a+.686,(b-.709)*.799)-.249);break;
      case 5:k=min(k,hypot(.94*a-.076,b+.66)-.499);break;
      case 6:k=max(k,.236-hypot(max(abs(dx)-126,0),max(abs(dz)-22,0))/m);break;
      case 7:k=min(k,hypot(a+.841,b-.582)-.29);break;
      case 8:k=min(k,hypot(.777*a,b-.891)-.527);break;
      case 9:k=min(k,hypot(a-.116,b+.974)-.456);break;
    }
    return k*m
 }
 // Use large volumes inland. Only cells on the waterline subdivide, down
 // to a 3 m lip on the closest islands. Area, damage and radar share cells.
 function islandBlocks(q,n,put){
    const [x,v,w,d,u]=q,N=ceil(w*1.19/u),M=ceil(d*1.19/u);
    const step=u*.5,stride=N*4+8,len=M*4+8;
    const at=(a,b)=>(M*2+3+round(b/step))*stride+N*2+3+round(a/step);
    const field=new Uint8Array(stride*len),blocks=[];
    function stamp(dx,dz,s){
       const k=at(dx-s*.5,dz-s*.5);
       field[k]=128;
       if(s===u)field[k+1]=field[k+stride]=field[k+stride+1]=128;
       blocks.push([dx,dz,s,k])
    }
    for(let i=-N;i<=N;i++)for(let j=-M;j<=M;j++){
       const a=i*u,b=j*u,D=shoreDistance(q,n,a,b);
       if(D< -u*.745)continue;
       if(D>=u*.745){stamp(a,b,u);continue}
       let cells=[];
       for(let p of [-1,1])for(let s of [-1,1]){
          const X=a+p*u*.25,Z=b+s*u*.25,L=shoreDistance(q,n,X,Z);
          if(L>0)cells.push([X,Z,u*.5])
       }
       if(cells.length===4)stamp(a,b,u);
       else for(const r of cells)stamp(...r)
    }
    // Two chamfer sweeps give every inner terrace a strict walkable slope,
    // even at sharp headlands. No separate physics mesh to drift out of sync.
    for(let s of [1,-1])for(let j=1;j<len-1;j++)for(let i=1;i<stride-1;i++){
       const k=s>0?j*stride+i:field.length-1-j*stride-i;
       if(field[k])field[k]=min(field[k],1+min(field[k-s],field[k-s*stride],field[k-s*(stride+1)],field[k-s*(stride-1)]))
    }
    for(let [dx,dz,s,k] of blocks){
       const D=(s===u?min(field[k],field[k+1],field[k+stride],field[k+stride+1]):field[k])-1;
       put(dx,dz,s,D*step)
    }
 }

 function beachY(q,n,dx,dz,D){
    const a=clamp(D*.022,0,1.517);
    const airstrip=n===6;
    if(!airstrip&&n!==1&&n!==2&&n!==4)return .253+a;
    const r=airstrip?max(abs(dx)-124,abs(dz)-34):max(abs(dx)-13,abs(dz)-13);
    return .253+min(a,(airstrip?.464:.762)+max(0,r)*.022)
 }

 // Keep scenic stops clear of the landing strip, the two pads and the race.
 // Island-local offsets. A positive Z points south towards open water.
 const cottages=[
    [[-42,-18,0],[-60,24,1]],
    [[48,-18,2],[6,30,0],[-18,48,1]],
    [[-54,-9,3],[-81,-45,4],[-81,18,1]],
    [[-10,70,1],[30,60,2]],
    [[60,-10,0],[90,10,2],[-90,-10,1]],
    [[-96,16,1],[40,56,2]],
    [[-33,-55,5],[0,-66,6],[33,-55,6],[66,55,1]],
    [[-80,0,0],[-30,50,1]],
    [],
    [[-40,-16,2]]
 ];
 const landings=[null,null,[-81,-45,0,-1,4],[-10,70,0,-1,2],[78,30,0,1,3],null,[66,55,0,1,3],[-80,0,-1,0,3],null,null];
 function blend(a,b,t){
   t=clamp(t);
   return (round((a>>>16)*(1-t)+(b>>>16)*t)<<16)|(round((a>>8&255)*(1-t)+(b>>8&255)*t)<<8)|round((a&255)*(1-t)+(b&255)*t)
 }
 function shelters(n,x,z){
    const stops=cottages[n],d=landings[n];
    // The pier begins just before the last sand voxel. Every section is
    // independently breakable, indexed and low enough to board from the sea.
    if(d){
       const [a,b,dx,dz,N]=d,w=3.74;
       let run=0;
       while(run<110&&land(x+a+dx*run,z+b+dz*run))run+=.5;
       if(run>=3&&run<110)for(let j=0;j<N;j++){
          const A=x+a+dx*(run+1.12+5*j),B=z+b+dz*(run+1.12+5*j),last=j===N-1;
          const h=.397,o=mark(A,B,h,dx?5:w,dx?w:5,'pier',plank,-11.94);
          for(let s of [-1,1]){
             const X=A+dz*s*1.747,Z=B+dx*s*1.747,H=last?2.114:.427;
             post(o,X,h+H*.5,Z,.251,H,navy);
             post(o,X,h+H,Z,.332,last?.449:.114,last?s<0?0xff5337:0x77ffeb:white,last?7:4);
             flat(o,X,h+.061,Z,dx?5.07:.108,.124,dx?.108:5.07,white)
          }
          for(let k=-2;k<=2;k++)flat(o,A+dx*k,h+.011,B+dz*k,dx?.036:3.51,.02,dx?3.51:.036,wood)
       }
    }
    if(n===6){
       for(let i=-4;i<=4;i++)for(let j=-5;j<=-1;j++){
          if(i< -1&&j< -3||j===-5&&abs(i)>1)continue;
          if(j===-1&&i!==-1&&i!==3)continue;
          if(j===-2&&i!==-1&&i!==3)continue;
          const A=x+i*11,B=z+j*11,b=contact(A,B);if(!b)continue;
          const p=b.o,y=b.y;p.feature=true;
          flat(p,A,y+.05,B,11.04,.101,11.04,j===-3?0x808487:0x8b8f89,4);
          if(j===-3)flat(p,A,y+.119,B,11.15,.028,.364,sun,4);
          if((i===-1||i===3)&&j>=-3||i===0&&j<=-3)
             flat(p,A,y+.129,B,.391,.03,j===-3?5.5:11.04,sun)
       }
       for(let i=-10;i<=10;i+=2)for(let s of [-1,1]){
          const X=x+i*11,Z=z+s*8.44,b=contact(X,Z);if(!b)continue;
          post(b.o,X,b.y+.147,Z,.41,.257,ink);
          post(b.o,X,b.y+.315,Z,.454,.182,abs(i)>7?0xff7732:0x9ef8f3,7)
       }
    }
    for(const [dx,dz,type] of stops){
       const X=x+dx,Z=z+dz,y=surface(X,Z);
       if(y==null)continue;
       if(type===1){
          const o=tie(X,Z,obj('shade',X,y+1.362,Z,.235,2.72,.235,wood));
          post(o,X,y+1.42,Z,.247,2.84,wood);
          for(let j=0;j<8;j++){
             const a=j*TAU/8,c=j%2?white:stripe(n+2);
             box(o,X+sin(a)*1.541,y+2.745,Z+cos(a)*1.541,2.006,.181,2.97,c,4,a,.139)
          }
          const seats=[[1.62,0,HPI],[-1.62,0,-HPI]];
          for(const [a,b,r] of seats)rest(X+a,Z+b,isles[n][5]+' · 观海',r);
          continue
       }
       if(type===5){
          const o=tie(X,Z,obj('tower',X,y+8.44,Z,4.36,16.88,4.36,white));o.feature=true;
          const level=(h,w,t,c,k=4)=>post(o,X,y+h,Z,w,t,c,k);
          level(6.51,4.65,13.41,white,48);
          for(let j=0;j<3;j++)level(1+4.36*j,4.76,.884,red);
          level(12.76,8.25,1.16,navy);
          level(14.7,7.47,3.16,0x5db8cf,6);
          level(16.629,8.65,.814,white);level(17.152,7.95,.494,red);
          for(let j=0;j<8;j++)post(o,X+3.711*sin(j*PI/4),y+14.6,Z+3.711*cos(j*PI/4),.183,3.11,steel);
          level(18.941,.196,3.726,steel);level(20.989,.448,.529,red,7);
          for(let s of [-1,1])box(o,X+s*1.212,y+5.75,Z+2.061,.491,10.67,.113,navy,6);
          continue
       }
       const large=type===6,store=type===3||type===4;
       const w=large?19.73:store?12.7:8.94,d=large?16.81:store?9.68:7.19,h=large?7.61:store?5.43:3.67;
       const c=large?0x558299:type===2?0x118382:store?type===3?0x156f85:0xd65c40:n===7?0x3a6566:0xd85732;
       const o=tie(X,Z,obj('cabin',X,y+h*.5,Z,w,h+.202,d,c));o.feature=true;
       box(o,X,y+.148,Z,w+.332,.793,d+.27,0x756e66,48);
       box(o,X,y+h*.537,Z,w,h-.46,d,large?0xd2e2df:store?0xfbdeb1:n===7?0xbf8958:white,large?49:48);
       for(let s of [-1,1]){
          box(o,X,y+h+.812,Z+s*d*.257,w+.96,.372,d*.589,c,4,0,s*(large?.178:.369));
          box(o,X+s*w*.483,y+h*.545,Z,.33,h-.489,d+.12,c,4);
          for(let k of [-1,1]){
             box(o,X+s*w*.319,y+h*.503,Z+k*(d*.5+.073),w*.207,h*.394,.151,navy,6);
             box(o,X+s*w*.319,y+h*.503,Z+k*(d*.5+.159),.091,h*.418,.069,white,4)
          }
       }
       box(o,X,y+h+1.561,Z,w+1.117,.27,.641,c,4);
       box(o,X,y+h*.45,Z+d*.5+.19,w*(large?.786:.216),h*.801,.43,large?0x45596a:wood,large?49:51);
       if(large){
          for(let i=1;i<=4;i++)box(o,X,y+h*(.14+.153*i),Z+d*.5+.428,w*.804,.104,.063,0xaccacd,4);
          box(o,X,y+h*.968,Z+d*.5+.37,w+.32,.65,.561,0xfcbe4e,4)
       }else{
          box(o,X,y+h*.944,Z+d*.5+.86,w*.61,.216,2.564,c,46,0,.186);
          for(let k of [-1,1]){
             box(o,X+k*w*.242,y+h*.756,Z+d*.5+.29,.364,.416,.451,0xffdf72,7);
             box(o,X+k*w*.344,y+.524,Z-d*.5-.583,1.31,.952,1.14,0x976442,51)
          }
       }
    }
 }

 function island(q,n){
   const [x,v,w,d,u]=q,z=Y(v),cells=[];
   islandChart[n]={cells,gone:-1};
   islandBlocks(q,n,(dx,dz,s,D)=>{
      const X=x+dx,Z=z+dz,H=beachY(q,n,dx,dz,D),t=rng(X,Z),L=rng(Z,X+117);
      const moss=sin(X*.116-Z*.051)+cos(Z*.161+X*.057)+.49*sin(Z*.276+X*.331);
      const shore=clamp((D-5.89-2.319*moss-(n===5?4:n===3?-2:0))*.109);
      const green=shore>.439;
      const grass=blend(n===7?0x5d9556:0x66a24d,n===7?0xabc16a:0xb8c766,.53+.151*moss+.126*t);
      const sand=blend(0xffe6ae,0xf6d697,.184+.39*L+.36*clamp(D*.118));
      const m=blend(sand,grass,shore);
      // The coloured solid reaches all the way to the seabed. No separate
      // cap can vanish at distance or z-fight with a shadow pass.
      const o=obj('shore',X,(H-16.37)*.5,Z,s,H+16.37,s,m);o.deck=true;o.top=H;
      // A cliff may be seen from an aircraft beyond normal detail range.
      // Pin its foundation to the same distance tier to avoid floating stacks.
      const B=s<u?street:stat,matrix=trs(m1,X,o.y,Z,s+.011,H+16.37,s+.011,0,0,0);
      const tex=52+65/8192,k=B.add(matrix,m,tex,.387,.387,1,4);
      if(k!==-1)o.draw.push({B,k,m:matrix.clone(),c:m,t:tex});
      index(o,H);cells.push([X,Z,H,D,s,o,green,t,L])
   });
   let trees=0;
   for(const [X,Z,h,D,s,o,green,t,l] of cells){
      const dx=X-x,dz=Z-z,f=rng(X+71,Z),r=max(abs(dx),abs(dz));
      const runway=n===6&&(abs(dz)<36||dz<0&&dz>=-55&&dx>=-55&&dx<=55),far=n===6||n===7;
      if(cottages[n].some(([a,b,t])=>abs(a-dx)<(t===6?18:12)&&abs(b-dz)<(t===6?15:10)))continue;
      const pier=landings[n];
      if(pier&&hypot(dx-pier[0],dz-pier[1])<97&&abs((dx-pier[0])*pier[3]+(dz-pier[1])*pier[2])<6.3)continue;
      if(runway||r<12||abs(dx)<25&&abs(dz)<21&&n!==3&&n!==8||n===4&&abs(dx)<45&&dz>0)continue;
      const theta=t*TAU;
      if(D===0){
         if(f>.7){
            const k=min(2.77,s*.41)*(.48+.71*l);
            box(o,X+.11*s*sin(theta),h-.12,Z+.14*s*cos(theta),k,.24+.63*l,k*.76,t>.5?0xaba292:0xb9ad93,52,theta,.17,.082,hills)
         }
         if(t>.427)flat(o,X+s*.051,-1.24,Z-.03*s,s*1.69,.86,s*1.63,l>.74?0xc4b682:0xb69f77,52,.22*l);
         continue
      }
      // Open radial trails give pedestrians room to land and walk in from the beach.
      const trail=abs(dx-4*sin(dz*.127))<4.113||abs(dz-5*cos(dx*.1))<4.21;
      if(trail){
         if(green)flat(o,X,h+.007,Z,s*.93,.02,s*.88,0xc7be75,52,.083);
         continue
      }
      const grove=sin(X*.144+Z*.09)+cos(Z*.15-X*.011)+.45*sin((Z+X)*.317);
      const A=X+.151*s*sin(theta),B=Z+.158*s*cos(theta);
      const pocket=n===7||n===8||n===3||n===4;
      if(green&&l<.594+.185*grove){
         for(let j=0;j<(l<.217?2:1);j++){
            const k=s*(.362+t*.423),r=1-j*2;
            box(o,X+s*.196*r*sin(theta),h+.215,Z+s*.219*r*cos(theta),k,.59+1.18*f,k*(.61+.24*l),j?0x74ad44:t>.4?0x5b963d:0x8dbb43,52,theta+.3*j,.096,.069,greens)
         }
      }
      if(D>6.6&&t<.347+.149*grove){
         if(!pocket&&f>.432||!green&&!far){palm(A,B,6.21+5.44*l,h,trees++);continue}
         const pine=n===7||n===6&&l<.32;
         const H=(pine?10.74:7.86)+(pine?8.27:6.3)*l;
         const b=own(o,obj('tree',A,h+H*.49,B,.61,H,.61,wood));
         post(b,A,h+H*.372,B,.43+.09*l,H*.75,0x744935,51);
         for(let j=0;j<(pine?4:3);j++){
            const k=pine?H*(.524-.112*j):H*(.864-.115*j);
            const c=(pine?[0x14514b,0x1f6556,0x357955,0x589156]:f>.54?[0x1e6045,0x338444,0x7bae39]:[0x275a39,0x4b9241,0x87b948])[j];
            box(b,A+(pine?0:sin(theta+j*2.1)*1.24),h+H*(.498+j*(pine?.147:.197)),B+(pine?0:cos(theta+j*2.1)*1.17),k,H*(pine?.273:.472),k*.917,c,52,theta+.28*j,.053,.004,pine?street:greens)
         }
         continue
      }
      if(D>4&&t>.902-(pocket?.043:0)){
         const H=(1.33+5.56*l)*(pocket?1.33:1),k=s*(.52+.27*f),c=f>.45?0x888572:0x686e67;
         const b=own(o,obj('reef',A,h+H*.5,B,k*.83,H,k*.79,c));
         box(b,A,h+H*.379,B,k*1.1,H*1.14,k,c,52,theta,.04,.061,hills);
         box(b,A+k*.167,h+H*.647,B-k*.133,k*.84,H*.68,k*.88,0xada38a,52,theta+.387,.074,.16,hills);
         if(green)box(b,A+.413,h+H*.92,B-.32,k*.727,.78,k*.612,0x91b34e,52,.19,.07,.094,greens)
      }
   }
   shelters(n,x,z);
   if(n===0||n===5||n===7||n===9){
      const py=surface(x,z);if(py!=null)lighthouse(x,z,n===0?32:n===5?28:20,py,n%2)
   }else if(n===1||n===2||n===4){
      const py=surface(x,z);if(py!=null)pad(x,z,py,7.2,n%2);
      for(let s of [-1,1])if(land(x+s*18,z))parasol(x+s*18,z,2+n)
   }
   if(n===6){
      const h=surface(x,z),center=contact(x,z)?.o;
      for(let i=-10;i<=10;i++){
         const A=x+i*u,py=surface(A,z),b=contact(A,z)?.o;
         b.feature=true;flat(b,A,py+.021,z,u+.02,.064,15.5,0x596269,4);
         flat(b,A,py+.127,z,4.92,.021,.36,white,0);
         for(let s of [-1,1])flat(b,A,py+.123,z+s*7.27,u,.026,.258,white)
      }
      for(let v of [-1,1])for(let j=0;j<6;j++)flat(contact(x+v*u*9,z)?.o,x+v*u*9,h+.131,z+(j-2.5)*2,5,.024,.815,0xffde70);
      pad(x,z+25,surface(x,z+25),6.6);
      antenna(x+35,z+22,16,surface(x+35,z+22),red)
   }
   if(n===3||n===8)for(let s of [-1,1]){
      const X=x+s*u*(n===3?6:2),h=surface(X,z);
      if(h!=null)crag(X,z,h,(s===1?29:43)*(n===3?.61:1),s)
   }
 }
