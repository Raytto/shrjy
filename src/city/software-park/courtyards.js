 // Local deterministic planting. No use of global game randomness.
 function grove(u,v,r=1,kind=0,id=27){
    const [x,z]=gp(id,u,v),k=sin(u*18.937+v*61.251);
    const avenue=x< -151&&x> -184&&z> -204&&z<235;
    const tall=avenue?1.384:1.07,h=5.186*r*tall;
    const t=streetTrunk(x,z,.613*r,h,0x664938,(avenue?5.29:4.02)*r,3.57*r*tall,7.8*r*tall);
    const palettes=[
      [0x356639,0x48783e,0x679345,0x8aad51],
      [0x72672a,0xab8229,0xdbad34,0xffcf53],
      [0x265a41,0x33744e,0x54854c,0x6e9c4d],
      [0x67475d,0xab6978,0xdd92a0,0xffb4ad]
    ];
    const shades=palettes[kind];
    form(t,x,h*.391,z,.366*r,h*.789,.409*r,0x715139,51,0,0,k*.064,1,3,.96,pillars);
    if(avenue||id===27&&u>1462&&u<1567&&v>629&&v<715){
      const paint=avenue?1.368:1.099;
      form(t,x+(h*.391-paint*.5)*sin(k*.064),paint*.5,z,.383*r,paint,.427*r,0xe7e8d9,4,0,0,k*.064,1,1,.98,pillars)
    }
    for(let j=0;j<3;j++){
       const a=j*TAU/3+k;
       form(t,x+.569*r*sin(a),.71*h,z+.569*r*cos(a),.161*r,2.454*r*tall,.16*r,0x74553b,51,a,.53,0,1,3,.93,pillars)
    }
    for(let j=0;j<10;j++){
       const a=j*TAU*.382+k*1.51,q=j>=7?.553:1.119,broaden=(kind===1?.787:1)*(avenue?1.31:1.05);
       const d=(j>=7?1.31:j>=4?1.62:1.335)*r*(1+.112*sin(j*2.73+k));
       const yy=4.448+j*.324+.241*cos(1.3*j+k);
       form(t,x+sin(a)*q*r*broaden,yy*r*tall,z+cos(a)*q*r*broaden,1.416*d*broaden,d*(kind===1?1.556:.987)*tall,d*1.201*broaden,shades[j<3?0:j<6?1:j<8?2:3],52,a,.12*k,0,1,1,1,greens)
    }
    return t
 }
 function beds(u,v,w,d,flower=0,r=0,id=27){
   const [x,z]=gp(id,u,v),q=local(null,x,z,r),{p,f}=q;
   const border=p(0,'trim',0,.196,0,w,.392,d,0x98988e,48);
   f(border,0,.366,0,w+.063,.105,d+.06,0xb5b09f,48);
   f(border,0,.551,0,w-.162,.316,d-.162,0x426d34,52);
   const count=max(3,ceil(w/.854));
   for(let i=0;i<count;i++){
     const x=w*(i+.5)/count-w*.5;
     f(border,x,.731+.061*cos(i*94+u),0,w/count-.042,.201,min(d-.272,.923),i%2?0x6f9e41:0x86a843,52);
     if(flower&&i%3!==2){
       f(border,x-.137,.881+.061*cos(i*94+u),.193,.343,.171,.247,flower,4,.213);
       if(i%2===0)f(border,x+.137,.898+.061*cos(i*94+u),-.121,.188,.142,.227,0xffd383,4,.514)
     }
   }
   return border
 }
 function post(u,v,a,small=false){
   const q=local(null,...gp(27,u,v),a),{p,f,round}=q;
   const h=small?3.751:6.126,head=small?.414:1.251;
   const o=p(0,'pole',0,h*.5,0,.143,h,.142,0x354550);
   round(o,0,.382,0,.314,.76,.314,0x586972,5);
   round(o,0,.815,0,.206,.238,.206,alum);
   f(o,0,h-.411,head*.458,.149,.141,1.31*head,matte,5,0,-.659);
   f(o,0,h+.031,head,.487,.161,head+.204,dark);
   f(o,0,h-.076,head,.447,.091,head+.137,lit,7);
   if(typeof lamps!=='undefined'){
      const [x,z]=q.uv(0,head);lamps.push({o,x,z,y:h-.08})
   }
   return o
 }
 // The host owns both the marker and the panel, even on moving floors.
 function mapHere(local,o,u,y,z,w,h,side,x0,y0){
   const x=u+side*(x0/512-.5)*w,Y=y+(.5-y0/512)*h,r=w*.065;
   local.f(o,x,Y,z+side*.009,r*1.52,r*1.52,.011,0xfffdeb,7,0,0,PI*.25);
   local.f(o,x,Y,z+side*.019,r*1.12,r*1.12,.012,0xff4925,7,0,0,PI*.25)
 }
 function parkSign(u,v,a,art,w,h,anchorY=1.366,here=null){
   const d=local(null,...gp(27,u,v),a),{p,f}=d;
   const o=p(0,'trim',0,anchorY,0,w,h,.274,matte);
   for(let s of [-1,1]){
      f(o,0,anchorY,s*.158,w-.105,h-.112,.058,0xffffff,art,s<0?PI:0);
      if(here)mapHere(d,o,0,anchorY,s*.187,w-.105,h-.112,s,...here);
      f(o,s*(w*.5-.117),max(.01,anchorY-h*.5)*.5,0,.166,max(.043,anchorY-h*.5),.159,matte,5)
   }
   f(o,0,anchorY+h*.5,.049,w+.064,.054,.367,metal,5);
   f(o,0,anchorY+h*.5-.052,.136,w-.111,.036,.252,0xffe6a1,7);
   f(o,0,.071,0,w+.271,.142,.603,0xb7b8b5,48);
   return o
 }
 function courtyard(u,z,i){
    const c=i===0?0xe3aa46:i===1?0xf18e53:0xd67e82;
    for(let side of [-1,1]){
       for(let j=0;j<2;j++)grove(1468.762+11.455*j,z+side*9.624,.756+.174*j,(j+i+(side>0?1:0))%3);
       beds(1475.22,z+side*4.621,12.464,1.178,c);
       beds(1499.218,z+side*4.578,7.071,1.122,side>0?c:0xf49159);
       grove(1497.291,z+side*10.352,i===2&&side<0?.687:.813,(i+2)%3);
       const b=seat(null,0,...gp(27,1477.386,z+side*3.146),side>0?PI:0);
       if(i===2)courtProps[side>0?'south':'north']=b;
       post(1464.39,z+side*3.943,side>0?PI:0,true);
       post(1493.925,z+side*3.929,side>0?PI:0,true)
    }
    if(i===2){
       // Low planting along the public edge. Keep the doorway and the red
       // stair rails above the flowers, including from across the street.
       const u=1504.94,v=z-10.861;
       const b=beds(u,v,6.459,1.781,0xf47049,HPI);
       const d=local(null,...gp(27,u,v),HPI);
       for(let j=0;j<5;j++){
          const x=1.194*(j-2),r=j%2?.925:.703;
          d.f(b,x,.877,-.226,1.16,r,.834,0x385b38,52,.032);
          d.f(b,x,.956+r*.404,-.207,.934,r*.446,.744,j%2?0x669145:0x9d4536,52,.11);
          d.f(b,x-.195,1.064+r*.491,-.193,.474,.139,.537,j%2?0x8ab14f:0xe36342,52,.23)
       }
    }
    for(let j of [-1,1]){
       const v=z+j*37.203;
       if(i===2&&j<0){
          parkSign(1514.508,v,HPI,237,1.573,2.073,1.466,[207,403]);
          grove(1512.577,v-10.39,1.018,1);grove(1499.073,v-10.194,.937,2);
          beds(1514.316,v-4.994,5.353,1.067,0xe4885d,HPI)
       }else{
          beds(1514.273,v,4.299,1.118,c,HPI);
          if(j>0||i===0)grove(1514.282,v+4.571,.722,(i+1)%3)
       }
       if(i===2&&j<0)continue;
       const entry=z+j*27.104;
       for(let k of [-1,1]){
         const p=local(null,...gp(27,1514.58,entry+3.981*k));
         const bol=p.p(0,'pole',0,.331,0,.133,.662,.135,0x546675);
         p.round(bol,0,.35,0,.207,.689,.207,0x748589,5);
         p.round(bol,0,.53,0,.212,.093,.211,amber,7)
       }
    }
    for(let z0 of [z-49.379,z-14.575,z+17.281,z+48.543]){
       if(i===2&&z0===z-14.575)continue;
       post(1517.972,z0,HPI)
    }
    for(let v of [z-34.778,z-20.426,z+14.812,z+30.215]){
       if(i===2&&v>z+28)continue;
       grove(1423.471,v,1.09+.178*sin(v),v<z?2:0)
    }
 }
 function streetscape(){
    for(let i=0;i<3;i++){
       const z=[397,534,670][i],t=[340,479,614][i];
       courtyard(1472,z,i);
       for(let j=0;j<3;j++){
          grove(1546.983+(j%2)*8.806,t-20.496+13.452*j,1.121+.088*cos(j+t),j===1?1:(i+2)%3);
          grove(1595.673+13.492*j,t+34.857+3.701*cos(j+t),1.234+.133*sin(j+t),j%2?2:0)
       }
       for(let s of [-1,1]){
          beds(1551.124,t+27.153+s*5.374,8.732,1.44,0xd87a4d);
          post(1541.567,t+27.153+s*5.374,s>0?PI:0,true);
          beds(1605.928,t+35.22+s*10.46,16.754,1.47,s<0?0xe0ad46:0)
       }
       for(let z0 of [t-11.916,t+31.421,t+62.56]){
          post(1532.117,i===2&&z0===t+31.421?z0-8.382:z0,-HPI)
       }
       for(let x of [1558.471,1571.575,1584.779,1597.883,1611.237]){
          grove(i===2&&x>1595?x-28:x,i===2&&x>1595?665.2:t+58.45,1.063+.097*sin(x),1)
       }
       if(i<2){
         for(let n=0;n<3;n++)grove(1585.125+16.738*n,t+93.488,1.253,2);
         parkSign(1538.778,t+45.916,-HPI,237,1.433,1.926,1.406,[308,207+121*i])
       }
    }
    for(let i=0;i<29;i++){
       const z=316.465+i*14.371;
       if(abs(z-476)>9&&abs(z-613)>9){
         grove(1391.429,z,1.055+.204*cos(i),i%3===2?1:0);
         if(i%3===0){
            if(z>650&&z<700)post(1416.226,z-4.45,-HPI);
            else post(1410.764,z>700&&z<715?716.25:z,-HPI)
         }
       }
    }
    // Blue parking blades set behind the painted car bays.
    for(let [u,v] of [[1416.942,678.734],[1413.912,712.848]]){
       const q=local(null,...gp(27,2*d4Apron.axis-u,v),.982),{p,f}=q;
       const o=p(0,'pole',0,1.213,0,.127,2.426,.129,metal,5);
       f(o,0,.163,0,.236,.319,.226,dark,5);
       f(o,0,2.441,0,.814,1.078,.122,ivory);
       for(let s of [-1,1]){
          f(o,0,2.441,s*.069,.756,1.025,.032,0x1d5a88);
          for(let [x,y,W,H] of [[-.178,.101,.098,.578],[0,.348,.37,.083],[0,.055,.37,.091],[.174,.199,.094,.274]])
             f(o,x*s,2.467+y,s*.093,W,H,.039,lit,7);
          f(o,0,2.092,s*.089,.614,.126,.033,gold,5)
       }
    }
    // The northern entrance has a small stone marker facing the crosswalk.
    const guide=local(null,...gp(27,1386.931,313.732),-2.415);
    const base=guide.p(0,'trim',0,.872,0,5.024,1.735,.681,cream,48);
    guide.f(base,0,.143,.042,5.417,.291,.809,metal,48);
    guide.f(base,-2.563,.916,-.021,.472,1.677,.71,cream,48,0,0,-.229);
    guide.f(base,.108,1.005,.375,4.561,1.332,.125,0xffffff,231);
    guide.f(base,-.032,1.756,.024,5.16,.105,.811,ivory);
    guide.f(base,.114,1.688,.43,4.548,.038,.152,lit,7);
    // Low west and south side planting keeps the two D4 letters in view.
    grove(1423.41,701.632,1.045,2);
    // The west walk remains continuous on the street side of the ramp.
    beds(1423.47,709.799,6.354,1.019,0xe9c961);
    post(1418.811,658.348,HPI,true);post(1429.43,680.41,-HPI,true);
    for(let [u,v,r,k] of [[1424.98,733.16,1.04,2],[1439.51,731.45,.899,1],[1448.434,730.51,.857,0],[1462.587,725.84,.774,2]])grove(u,v,r,k);
    for(let [x,z] of [[1453.46,730.32],[1486.702,722.96]])post(x,z,PI,true);
    beds(1430.326,730.754,6.589,.984,0xe79b66);
    beds(1479.17,723.463,6.359,.984,0xf1cb71);
    // Two branching walks through the grove below D7.
    for(let [u,v,r,k] of [
       [1535.16,660.092,1.198,0],[1556.32,649.81,1.116,2],[1553.3,677.39,.889,1],[1573.07,663.62,1.142,0],
       [1544.77,708.73,1.221,2],[1556.21,710.622,1.095,0],[1573.21,711.811,1.193,1],[1575.697,688.771,1.049,0],[1582.631,687.241,.809,3],
       [1591.4,705.63,1.032,2],[1583.327,672.3,.866,1],[1625.841,681.456,1.17,0],[1625.217,691.563,1.289,0],
       [1583.64,711.5,.989,0],[1624.88,705.422,1.335,2],[1628.624,710.895,.962,1]
    ])grove(u,v,r,k);
    post(1539.46,692.998,0,true);post(1559.241,681.1,0,true);
    post(1572.969,704.616,PI,true);post(1593.417,695.791,-2.366,true);post(1622.424,683.912,PI,true);
    beds(1549.06,704.286,9.709,1.317,0xeea549);
    beds(1576.249,692.966,8.931,1.173,0xe4775d,-.107);
    beds(1594.212,685.451,7.368,1.392,0xf1c36e,HPI);
    beds(1557.911,672.429,4.746,1.135);
    if(typeof cLandscape==='function')cLandscape()
 }
