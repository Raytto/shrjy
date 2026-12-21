  function walkup(i,x,z,w,d,a){
    const h=18.78,rise=3.188,N=2,b=start('左岸花都 · '+i+'栋',x,z,w,d,h,N,a),f=mid(b),
      roof=[0x865143,0x85594b,0x6b5653,0x764940,0x79514d][i%5];
    b.storeys=6;b.frame=roof;b.tex=68;b.tint=0xfff7e7;
    for(let l=0;l<N;l++){
      boxCore(b,l,0,0,l*h/2,h/2-.179,4.418,4.076);
      for(let j=0;j<4;j++){
        const F=plane(b,j),n=j%2?1:3,L=F.len/n;
        for(let k=0;k<n;k++){
          const u=L*(k+.5-n*.5),y=h*(l+.5)*.5;
          const v=shell(F,l,'wall',u,y,-.241,L+.026,h/2+.008,.493,68,3,4,0xfff7e7,2.293);
          if(j%2){
            F.trim(v,-3.561,y,.022,6.172,h*.5,.582,0xece7da,48,1,1,3);
            F.trim(v,3.937,y,.017,3.778,h*.5,.612,0xd9d5c7,48)
          }else{
            F.trim(v,u-L*.5+.654,y,.051,1.43,h*.5+.008,1.119,0xf1ecdf,48,1,1,2);
            if(j===0&&k===1){
              F.trim(v,u,y,.178,3.421,h*.5,1.301,frost,48,1,1,3);
              F.trim(v,u,y,.841,1.942,h*.5,.121,0x9fa997,68,.52,1);
              if(!l){
                F.trim(v,u,1.553,1.023,2.67,3.111,.351,0x82533f,51);
                F.trim(v,u,3.267,1.37,3.725,.291,2.324,roof,4)
              }
            }
            if(!l)F.trim(v,u,1.027,.074,L+.044,2.054,.585,0xa49077,48)
          }
        }
      }
    }
    const q=f.put(1,'floor',0,h-.21,0,w+.582,.428,d+.541,0xf0eade,48,1,1,4);
    for(let s of sides){
      f.trim(q,0,h+rise*.5,s*(d*.25+.154),w+1.174,.498,hypot(rise,d/2+.487),roof,48,3,1,4,stat,0,atan2(rise,d/2)*s);
      f.trim(q,0,h+.114,s*(d*.5+.237),w+.971,.369,.614,0x643b2a,4);
      for(let t of sides){
        const roofEnd=f.put(1,'trim',t*(w*.5-.17),h+rise*.309,s*d*.181,.32,1.964,d*.367,0xded9ca,48);
        if(s>0)f.trim(roofEnd,t*(w*.5-.17),h+2.359,0,.326,1.174,d*.253,0xded9ca,48)
      }
    }
    f.trim(q,0,h+rise+.036,0,w+1.121,.359,.453,0x72402e,4,1,1,3)
  }
  function academy(){
    const c=start('璞锦书院',646.8,1083.8,76.448,44.643,16.72,3,.017);
    for(let k=0;k<3;k++){
      const h=c.step;
      boxCore(c,k,-14.738,0,k*h,h-.314,7.889,6.744);
      for(let i=0;i<4;i++){
        const f=plane(c,i),n=ceil(f.len/8.498),w=f.len/n;
        for(let j=0;j<n;j++){
          const u=w*(j+.5-n*.5);
          if(!k&&i===2&&abs(u)<6)continue;
          const o=shell(f,k,'wall',u,(k+.5)*h,-.22,w+.026,h,.477,391,1,4,0xd9d9cb);
          f.trim(o,u-w*.5+.173,(k+.5)*h,.077,.354,h,.866,0x624939,51);
          f.trim(o,u,(k+1)*h-.603,.114,w+.032,1.205,1.246,0xe7e1cf,48)
        }
      }
      cap(c,k,(k+1)*h-.186,c.w+.176,c.d+.168,.368,alum,48,0,0,17)
    }
    const f=plane(c,2),w=mid(c);
    portico(f,0,0,4.311,15.16,4.616,7);
    for(let j of sides){
      let o=w.put(2,'trim',0,17.114,j*11.657,77.89,.847,23.312,0x3b4348,48);
      w.trim(o,0,18.53,j*11.66,78.99,.894,23.817,0x485358,48,4,2,4,stat,0,.113*j)
    }
  }
  const clouds=[
    [1438,405,32.71,22.934,39,.354],[1485,385,35.254,22.68,39,.313],[1529,397,33.647,22.91,39,-.418],
    [1570,423,30.916,21.78,39,-.528],[1613,452,32.233,21.739,37,1.007],[1642,481,29.736,22.741,37,1.043],
    [1578,478,30.128,22.48,37,-.338],[1534,463,33.489,22.95,37,1.21],[1490,449,30.957,22.191,37,-.313],
    [1447,442,31.92,21.977,37,-.312],
    [1536,540,34.329,23.135,35,-.37],[1579,552,30.119,23.912,35,-.374],[1622,570,32.836,23.512,35,1.195],
    [1514,587,33.396,22.29,35,1.176],[1556,607,32.623,21.98,35,-.354],[1598,620,33.981,23.491,35,1.154],
    [1495,635,33.828,22.21,35,1.185],[1534,657,31.418,22.109,35,-.368],[1567,674,32.356,21.96,35,1.212],
    [1501,694,34.753,23.717,35,-.36]
  ];
  function cloudRibs(a,box){
    const b=this;
    for(let side of sides)for(let edge of sides){
      const [x,z]=worldPair(b,(b.w*.5-.827)*side,(b.d*.5-1.947)*edge);
      box(a,x,b.H*.5,z,2.332,b.H-.144,4.991,b.rot,b.frame)
    }
  }
  function cloudHome(i,x,z,w,d,n,r){
    const flag=i%3===2,rev=i%4===0,code=flag?64:rev?70:66,H=n*3.165+3.684,
      b=start('远大海湾云锦'+(i<10?'一期':'南区')+' · '+(i+1)+'栋',x,z,w,d,H,7,r),s=b.step,
      f=mid(b),mull=flag?0xe5e8e5:0xf0f3ec,tint=rev?0xe9edf1:0xcbdbe7;
    b.storeys=n;b.frame=mull;b.tex=code;b.tint=tint;
    // Preserve the silver paired ribs from Software Park while using the distant
    // skyline mesh. Its damage mask turns this entire group off as a unit.
    b.skyTrim=cloudRibs;
    for(let l=0;l<7;l++){
      const y=s*l,stories=round(n*(l+1)/7)-round(n*l/7),H0=l===6?s-1.242:s;
      boxCore(b,l,0,0,y,H0-.124,7.1,7.294);
      for(let j=0;j<4;j++){
        const F=plane(b,j),front=j%2===0,m=front?3:2,p=F.len/m;
        for(let v=0;v<m;v++){
          const u=(v+(1-m)/2)*p;
          const shift=(j===0?v===0:j===2?v===m-1:false)?-.461:0;
          const h=!l&&front&&v===1?s-4.294:H0;
          const q=shell(F,l,'wall',u,y+H0-.5*h,-.245+shift,p+.017,h+.02,.496,code,stories-+(h<H0),4,tint,1.657);
          if(front){
            const X=u+(v===0?.5:-.5)*p;
            if(v!==1){
              F.trim(q,u+Math.sign(u)*(p*.5-.67),y+H0/2,-.149+shift,1.506,H0+.021,1.467,mull,4,1,1,3);
              F.trim(q,X,y+H0/2,.038,.977,H0+.007,1.138,slate,4,1,1,3);
              if(v===2)F.trim(q,X+.976,y+H0/2,.146,1.368,H0+.023,1.479,mull,4,1,1,3)
            }else if(j===0||i%4===2){
              F.trim(q,u,y+H0-.186,.074,p+.113,.411,1.066,0xdce6eb,4,1,1,2)
            }
            if(h<H0){
              const t=F.put(0,'wall',u,2.164,-.497,p+.08,4.334,.942,0x7c9094,6,1,1,3);
              F.trim(t,u,1.783,.071,3.382,3.56,.318,bronze,4);
              F.trim(t,u,1.722,.261,2.887,3.384,.197,0x5e8392,6);
              F.trim(t,u,3.747,.844,p+.417,.291,2.155,slate,4);
              F.trim(t,u,3.614,1.868,p+.149,.111,.152,warm,7)
            }
          }else{
            const side=(v===0?-1:1);
            F.trim(q,u+side*(p*.5-2.178),y+H0/2,-.116,4.479,H0+.017,.978,mull,4,1,1,4);
            F.trim(q,u-side*(p*.5-.98),y+H0/2,.116,2.052,H0+.019,.765,flag?slate:alum,48,1,1,3)
          }
          if(!l&&h===H0)F.trim(q,u,2.001,-.102+shift,p+.014,4.037,.717,0x817866,48)
        }
        if(l===6){
          const q=F.put(l,'trim',0,H-.712,-.15,F.len+.731,1.424,1.277,mull,4,1,1,4);
          F.trim(q,0,H-.225,.559,F.len+.771,.122,.221,i%5===1?warm:cool,7)
        }
      }
    }
    cap(b,6,H-1.057,w,d,.372,alum,48,0,0,18.58);
    const q=f.put(6,'trim',-3.028,H+.319,.868,9.517,3.286,8.89,0xb6bec1,48);
    f.trim(q,-3.028,H+1.989,.868,9.981,.274,9.153,slate,4);
    plant(b,6,7.182,-2.066,H-.87,5.289,6.664,1.54);
    if(i%3===1)f.trim(q,-4.731,H+2.559,2.954,.198,1.078,.219,0xff6641,7)
  }
  function bay(){
    clouds.forEach((a,i)=>cloudHome(i,...a));
    // Copper and dark stone porter's lodge at the east apex.
    for(let [k,x,z,r] of [[0,1651.39,453.74,-.464],[1,1474.46,366.84,.328],[2,1511.085,510,-.402],[3,1537.5,711,1.213]]){
      const b=start('远大海湾云锦 · '+(k===0?'东门':k===1?'锦江门':k===2?'南区会客厅':'南门'),x,z,33.27,10.544,8.571,1,r,'gate');
      const F=mid(b);
      const roof=F.put(0,'floor',0,7.257,0,34.488,1.172,11.261,slate,4,1,1,4);
      F.trim(roof,0,8.059,0,34.903,.517,11.685,0xad8859,5);
      F.trim(roof,0,6.696,0,34.223,.119,11.193,warm,7);
      for(let i of sides){
        const x=i*12.819;
        const gate=F.put(0,'core',x,3.346,0,6.414,6.692,8.79,0x465154,48);
        for(let j of sides){
          F.trim(gate,x,3.751,j*4.473,5.869,4.639,.233,0xbad4d3,391,1,.5,2);
          F.trim(gate,x+i*2.516,3.383,j*4.569,.939,6.766,.321,bronze,5)
        }
        plane(b,i>0?0:2).plaque(0,0,7.07,.664,11.29,1.94,3)
      }
    }
    // Low sports buildings and outdoor courts separating the two tower arrays.
    for(let [j,x,z,w,d,angle,h] of [[1,1461,511,63.207,17.36,-.348,16.017],[2,1424,632,57.312,18.385,-.341,14.164],[3,1406,666,68.937,19.538,-.335,19.03]]){
      const b=start('云锦南园 · 运动馆 '+j,x,z,w,d,h,2,angle);
      for(let l=0;l<2;l++){
        shellAll(b,l,h*(l+.5)/2,h*.5,2,68,10.197,2.109,0xe2e8e1);
        boxCore(b,l,0,0,l*h*.5,h*.5-.186);
        for(let i of [0,2]){
          const f=plane(b,i),n=ceil(w/8),v=w/n;
          for(let j=0;j<n;j++){
            const u=(j+.5-n*.5)*v;
            const q=f.put(l,'trim',u,h*(l+1)*.5-.514,.037,v+.085,1.041,1.756,0xe0d2bd,48);
            f.trim(q,u-v*.5,h*(l+.5)/2,.296,.291,h*.5,.86,frost,4)
          }
        }
      }
      cap(b,1,h-.213,w,d,.414,0xc2b9a8);
      portico(plane(b,0),0,0,4.741,12.529,3.825);
      plant(b,1,-7.819,0,h,5.392,5.469,2.15)
    }
  }
