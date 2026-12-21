 function scenicRoad(){
    bridge();portal();
    let i=0;
    for(let x=-2083;x<1062;x+=23){
       if(x> -1166&&x< -387||abs(x+1842)<39||abs(x-537)<42||abs(x)<104)continue;
       const p=road.reduce((a,b)=>abs(a[0]-x)<abs(b[0]-x)?a:b);
       const z=p[1]+shoreShift,X=p[0];i++;
       // Follow the bay timing bend with the lamps clear of its apron.
       if(bayTimingTurn.some(([u,v])=>hypot(X-u,p[1]+(i%2?12.47:11.36)-v)<7.82))continue;
       if(ranStep(X,z+12.7)||obAt(X,.02,z+12.7,1.61,1.78))continue;
       if(i%2===0)streetLamp(X,z+11.36,i/2);
       else palm(X,z+12.47,6.45+2.91*rng(X,z));
       if(i%3===0&&x> -1777&&x< -1173||i%3===0&&x>580){
          if(!obAt(X,.04,z-13,1.35,1.73))palm(X,z-13,7.25)
       }
    }
    for(let [x,z,a] of [[-1803,Y(-116),HPI],[-1348,Y(-49),HPI],[-393,Y(-119),HPI],[-112,Y(-74),HPI],[571,Y(-91),HPI],[952,Y(-83),HPI]])banner(x,z,482,a,5.2,1.61,3.7)
 }

 function rest(x,z,caption='南湾 · 看海长椅',a=0,y=surface(x,z)??0){
   const o=tie(x,z,obj('bench',x,y+.451,z,2.14,.91,.66,0xae6431));
   const f=(u,h,v,w,H,d,c,t=4,p=0)=>box(o,x+u*cos(a)+v*sin(a),y+h,z-u*sin(a)+v*cos(a),w,H,d,c,t,a,p);
   for(let v of [-1,0,1])f(0,.441,.194*v,2.212,.102,.181,plank,51);
   for(let h of [.646,.832])f(0,h,-.287,2.211,.152,.11,wood,51,-.112);
   for(let s of [-1,1]){
      f(s*.87,.24,0,.102,.47,.48,ink);
      f(s*.87,.61,-.23,.071,.61,.099,steel,4,-.122)
   }
   if(typeof addOutdoorSeat==='function')addOutdoorSeat(o,a,caption,y);seats.push(o)
 }
 function jetty(x,d,w=3.45,y=.27){
   let n=ceil(d/5.7),step=d/n;
   for(let i=0;i<n;i++){
      const z=Y((i+.5)*step),o=mark(x,z,y,w,step);
      for(let s of [-1,1]){
        const a=x+s*(w/2-.101);
        box(o,a,y+.02,z,.083,.108,step+.01,white,4);
        post(o,a,y+.245,z+.31*step,.233,.53,ink);
        post(o,a,y+.49,z+.31*step,.279,.091,sun,7)
      }
      for(let j=1;j<=6;j++)flat(o,x,y+.015,z+step*(j/7-.5),w-.11,.022,.036,wood,51);
      if(i===n-1)for(let s of [-1,1]){
         post(o,x+s*w*.377,y+.91,z+.46*step,.155,1.836,steel);
         post(o,x+s*w*.377,y+1.91,z+.46*step,.242,.32,s<0?0xff6456:0x4cfee0,7)
      }
   }
 }
 function yacht(x,z,c,large=false,angle=0){
   const h=large?27:16,d=h*.763,w=h*.239;
   const o=obj('sailboat',x,seaDatum+.528,z,abs(w*cos(angle))+abs(d*sin(angle)),2.92,abs(d*cos(angle))+abs(w*sin(angle)),c);
   let frame=o;
   const paint=(u,y,v,a,b,d,c,t=4,r=0,p=0)=>box(frame,x+u*cos(angle)+v*sin(angle),seaDatum+y,z-u*sin(angle)+v*cos(angle),a,b,d,c,t,angle,p,r);
   for(let j=0;j<5;j++){
     const k=(j-2)/5,dx=w*(1-.937*max(.049,-k)*2);
     paint(0,.42,k*d,dx,1.861,d/5+.08,white);
     paint(0,.19,k*d,dx+.09,.414,d/5+.08,c);
     paint(0,1.39,k*d,dx-.18,.118,d/5+.03,wood,51)
   }
   paint(0,1.573,d*.16,w*.75,.48,d*.37,white);
   paint(0,1.975,d*.16,w*.48,.441,d*.29,navy,6);
   frame=own(o,obj('mast',x,h*.55,z,.224,h*.9,.231,white));
   frame.fracture='metal';
   paint(0,h*.5,0,.147,h,.14,white);
   paint(0,2.996,d*.146,.18,.22,d*.616,white);
   for(let j=0;j<13;j++){
      const u=j/13,sz=(1-u)*d*.43,t=large?c:jade;
      paint(0,3.31+u*(h-4.5),sz*.513,.093,(h-4.46)/13+.023,sz,j<2||j===6||j===7?c:white);
      if(j<11)paint(.08,3.42+u*(h-4.51),-sz*.653-.171,.097,(h-4.469)/13+.026,sz*.83,j===5||j===2?t:0xf7e7ca)
   }
   paint(0,h-.29,.88,.28,.64,1.841,red,7)
 }
 function cargo(x,z,units=6,c=0xd95336){
   const colors=[c,jade,navy,0xccaa67,0x86a7be];
   for(let j=0;j<units;j++){
      const X=x+j*6.19,h=j%3===1?3:1+(j%4?1:0),Z=z+(j%2)*.43;
      let last=null;
      for(let i=0;i<h;i++){
         let D=colors[(j+i)%5],Y=1.328+i*2.65;
         const o=own(last,solid('container',X,Y,Z,6.02,2.63,2.51,D,49));
         for(let t of [-1,1]){
            box(o,X,Y+1.18*t,Z,6.091,.105,2.567,D,4);
            box(o,X+2.97*t,Y,Z,.145,2.65,2.587,steel,4)
         }
         if(i===h-1)box(o,X-1.88,Y+.34,Z+1.27,1.14,.57,.04,white,4);
         last=o
      }
   }
 }
 function port(){
    for(let x of [-15,15])jetty(x,23.6);
    for(let x of [-51,51])jetty(x,29.5,4.12);
    for(let x of [-369,254,-1415,736])jetty(x,20.4,3.71);
    for(let x of [-15,15]){
       const side=Math.sign(x);
       const o=tie(x,Y(4.66),obj('sign',x-side*1.34,1.99,Y(4.66),.134,3.92,.16,steel));
       post(o,x-side*1.34,2.1,Y(4.66),.14,3.86,navy);
       plaque(o,x-side*1.4,3.87,Y(4.66),3.71,1.18,479,PI,true)
    }
    for(let s of [-1,1]){
       const x=24*s;
       const o=solid('terminal',x,3.451,Y(-59),7.4,6.9,11.184,white,48);
       box(o,x,3.05,Y(-59),7.54,4.51,11.29,0x448798,6);
       for(let j=-3;j<=3;j++)box(o,x+j,3.18,Y(-59),.122,4.821,11.48,white,48);
       for(let z of [Y(-63),Y(-56)])for(let d of [-1,1])beam(o,x+2.62*d,0,z,x+6.41*d,7.39,z,.325,ink);
       box(o,x,6.71,Y(-59),8.74,.45,12.45,navy,4);
       for(let j=0;j<13;j++){
           const a=j*2.31+1.12,X=s*a,H=12.86-4.88*sin(a*.048),Z=Y(-59)+.045*a;
           box(o,X,H,Z,2.42,.471,12.94,white,48,0,.14,-s*.218*cos(a*.048));
           box(o,X,H+.81,Z-6.39,2.43,.38,.313,j<2?sun:jade,4,0,0,-s*.189*cos(a*.048));
           box(o,X,H-.968,Z+6.12,2.363,.105,.161,0x95f0eb,7,0,0,-s*.189*cos(a*.048))
       }
       for(let z of [Y(-63.8),Y(-54.58)]){
          beam(o,s*22.17,6.66,z,s*3.25,11.61,z,.23,0x8eb9b4);
          beam(o,s*23.47,6.5,z,s*16.15,9.19,z,.21,steel)
       }
    }
    const o=obj('port',0,9.62,Y(-59.9),15.65,3.238,11.41,navy);
    box(o,0,9.68,Y(-59.9),15.72,3.338,11.4,navy,5);
    for(let s of [-1,1])plaque(o,0,9.711,Y(-59.9)+s*5.842,15.47,3.76,479,s<0?PI:0);
    for(let x of [-75,-62,62,75])if(!obAt(x,.22,Y(-29),1.73,2))rest(x,Y(-29));
    for(let x of [-57,-45,45,57])palm(x,Y(-50),6.317);
    for(let x of [-116,-95,96,124])palm(x,Y(-64),8.5);
    cargo(-205,Y(-19),9);cargo(-190,Y(-24),5);cargo(-182,Y(-31),7);cargo(93,Y(-35),7,0x3c83ad);cargo(132,Y(-26),6);cargo(192,Y(-26),4,0xce9b35);
    for(let [x,z,a,c] of [[-62,19,.1,red],[62,19,-.16,navy],[-82,38,.71,0x278ea8],[81,34,-.53,red],[-348,33,.15,jade],[262,23,.24,sun]])yacht(x,Y(z),c,abs(x)>75,a);
 }

 function tideEye(x=-311,z=Y(-38)){
   const y=39.4,r=32.8,feet=[];
   for(let s of [-1,1])for(let t of [-1,1]){
      const X=x+s*16.67,Z=z+t*7.5;
      let o=solid('girder',X,1.12,Z,3.02,2.24,3.29,steel,48);feet.push(o);
      beam(o,X,.61,Z,x,y,z+t*2.86,1.19,white,48);
      beam(o,X+.54*s,.61,Z+t*.61,x+.63*s,y,z+t*3.55,.195,t>0?sun:ice,7);
      beam(o,X,1,Z,x+1.87*s,5.167,Z,.36,jade)
   }
   const o=obj('hub',x,y,z,5.21,5.21,7.48,navy);
   o.supports=feet;track.push(o);
   box(o,x,y,z,3.41,3.41,6.8,steel,4);
   for(let s of [-1,1]){
      for(let i=0;i<8;i++)box(o,x,y,z+s*3.47,4.68,4.68,.82,i%2?white:jade,4,0,0,i*.195);
      box(o,x,y,z+s*3.951,2.07,2.07,.21,0xffb74a,7,0,0,.68)
   }
   const rim=[];
   for(let j=0;j<48;j++){
      const a=TAU*j/48,si=sin(a),co=cos(a),X=x+si*r,Y=y+r*co;
      const w=own(o,obj('rim',X,Y,z,.846+4.2*abs(co),.846+4.2*abs(si),3.5,white));rim.push(w);
      for(let s of [-1,1]){
         box(w,X,Y,z+s*1.45,4.432,.544,.44,white,4,0,0,-a);
         box(w,X+si*.347,Y+co*.347,z+s*1.45,4.391,.152,.466,j%3?ice:sun,7,0,0,-a);
         box(w,X-si*.96,Y-co*.96,z+s,4.179,.22,.226,j%4?jade:0xc65035,4,0,0,-a)
      }
      if(j%2===0)box(w,X,Y,z,.31,.31,3.21,white,4,0,0,-a)
   }
   wheels.push({o,rim,x,y,z,r});
   let m=solid('pavilion',x,1.54,z+2,9.67,3.08,4.53,0x82cada,6);
   box(m,x,3.25,z+2,11.4,.32,5.933,white,4);plaque(m,x,2.2,z+4.41,8.9,2.21,486,0);
   plaque(m,x,2.2,z-.39,8.9,2.21,486,PI);
   for(let a of [-1,1])for(let i=0;i<3;i++)palm(x+a*(22+5*i),z+15.1+3*i,6.83+i*.38)
 }
