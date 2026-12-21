 // Each tower is a single support graph, including awnings, crown and balcony faces.
 // The public pedestrian axis passes through both entrances, with stairs omitted.
 function apartment(title,u,v,w,d,n,pitch,angle,tag){
   const h0=4.88,groups=ceil((n-1)/4),H=h0+(n-1)*pitch;
   const b=at(title,u,v,w,d,H,groups+1,angle),A=tag===408;
   const body=A?0xe3e1d7:0xd9dcd8,edge=A?0xf2ebd6:0xf2efe8,shadow=A?0x444f5a:0x39505a;
   b.storeys=n;b.frame=body;b.tex=68;
   horizontalSlab(b,0,.057,w+1.08,d+.82,0xc8c3bb,48,9.23,.113);
   horizontalSlab(b,0,h0-.15,w+1.03,d+1.03,shadow,48,10.99,.317);
   for(let k=0;k<4;k++){
     const f=streetSide(b,k),L=f.len,N=k%2?3:9,D=L/N;
     for(let j=0;j<N;j++){
        const x=(j+.5-N*.5)*D;
        if(!(k%2)&&j===4){
           arcadeDoor(f,0,x,D,h0,0,body);
           const off=min(4.77,D*.441);
           f.board(0,x,h0-.906,off-.127,D+.942,1.22,tag,shadow);continue
        }
        const p=towerStrip(f,0,'wall',x,h0*.5,D,h0,A?21:20,1,2.1);
        f.trim(p,x,.324,.106,D+.021,.652,.532,shadow,48);
        f.trim(p,x-D*.5+.21,h0*.5,.085,.436,h0,.811,body,48);
        f.trim(p,x,h0-.274,.267,D+.015,.517,.754,body,48);
        if(k%2||k===2)continue;
        const t=j===1?234:j===7?235:0;
        if(t)f.board(0,x,h0-1.22,.225,D*.835,1.18,t,shadow);
        if(j!==3&&j!==5){
           f.trim(p,x,h0-2.003,.821,D-.47,.143,1.62,shadow);
           f.light(p,x,h0-2.08,1.492,D-.67,.071,.135,sun,0xffbd71)
        }
     }
   }
   for(let s of [-1,1]){
     for(let k=0;k<4;k++){
       const x=s*(5.44+k*6.61),p=blockAt(b,0,'wall',x,h0*.5,.02,.594,h0,.694,stone,48);
       band(b,p,x,.379,.02,.849,.777,.841,coal,48);
       tintRibbon(b,p,x,h0-.259,.03,3.9,.151,.494,0,0xffefcd,0xffd497)
     }
     areaBench(b,s*6.83,-1.38,0);
     const r=blockAt(b,0,'wall',s*13.18,.711,1.12,5.33,1.41,1.05,honey,51);
     band(b,r,s*13.18,1.451,1.12,5.55,.143,1.29,stone,48)
   }
   let y=h0;
   for(let l=1;l<=groups;l++){
      const nf=min(4,n-1-4*(l-1)),h=nf*pitch,Y=y+h*.5,t=y+h,top=l===groups;
      horizontalSlab(b,l,t-.114,w+.57,d+.57,top?0x9da1a1:body,48,10.5,.236);
      for(let s of [-1,1])blockAt(b,l,'core',s*w*.213,Y,.02,1.07,h,1.22,body,48);
      for(let k=0;k<4;k++){
         const f=streetSide(b,k),thin=!!(k%2),N=thin?3:8,L=f.len,P=L/N;
         for(let j=0;j<N;j++){
           const x=(j+.5-N*.5)*P,corner=j===0||j===N-1;
           const vent=thin&&j===1;
           const q=vent?f.put(l,'wall',x,Y,-.21,P+.024,h,.477,shadow,4):
             towerStrip(f,l,'wall',x,Y,P,h,A?68:70,nf,thin?1.89:P*.25,0xfdfcf6,.462,-.22);
           if(vent){
             f.trim(q,x,Y,.061,P*.62,h,.397,body,48);
             f.trim(q,x,Y,.27,P*.236,h,.132,iron)
           }else{
             const balcony=!thin&&(A?(j===1||j===2||j===5||j===6):(j%3!==1));
             for(let r=0;r<nf;r++){
                const at=y+r*pitch;
                f.trim(q,x,at+.062,balcony?.337:.092,P+.035,.257,balcony?1.174:.602,body,48);
                if(!balcony)continue;
                f.trim(q,x,at+.489,.808,P-.163,.65,.127,0x566e76,6);
                f.trim(q,x,at+.838,.827,P-.105,.107,.143,edge);
             }
             for(let s of [-1,1])if(s===-1||corner&&j>0){
                const tx=x+s*(P*.5-.138);
                f.trim(q,tx,Y,.223,corner?.683:.327,h+.012,corner?1.062:.835,corner?edge:body,48)
             }
             if(!thin&&j%2===0)f.trim(q,x,Y,.196,.234,h+.015,.721,shadow);
             if(!thin&&A){
               const X=x+(j%2?1:-1)*P*.204;
               f.trim(q,X,Y,.386,.581,h+.04,.936,edge,48);
               if(corner)f.trim(q,x+(j===0?-1:1)*P*.416,Y,.431,1.04,h+.032,1.139,body,48)
             }else if(!thin&&!corner&&j%2===1){
               f.trim(q,x+P*.31,Y,.193,.929,h+.011,.799,edge,48);
               f.trim(q,x+P*.315,Y,.629,.294,h+.031,.106,iron)
             }
           }
           if(top){
              f.trim(q,x,t+.324,.116,P+.047,.657,.51,body,48);
              f.trim(q,x,t+.744,.15,P+.153,.216,.827,edge,48);
              if(!thin&&j%2===0)f.light(q,x,t+.081,.442,P-.11,.072,.09,0xffe6b7,0xffbf77)
           }
         }
      }
      y=t
   }
   for(let s of [-1,1]){
      const x=w*.261*s,top=groups;
      const o=blockAt(b,top,'trim',x,H+1.31,.04,w*.223,2.713,d*.45,pearl,48);
      band(b,o,x,H+2.71,.04,w*.228,.262,d*.469,body,48);
      for(let j=-2;j<=2;j++){
         band(b,o,x+j*1.926,H+2.991,.03,1.55,.501,2.37,shadow,4);
         band(b,o,x+j*1.926,H+3.246,.03,1.39,.115,2.21,iron,4)
      }
   }
   return b
 }
 apartment('D1 · 海棠公寓',1463.6,278.4,69.2,17.8,18,3.06,0,409);
 apartment('D1 · 青年 1 号',1559.5,237.6,62.4,18.8,32,2.96,.728,408);
 const cafe=lite(1462.9,215.6,61.3,18.3,8.57,'海棠街 · 庭院商铺',{skin:70,floors:2,retail:1,sign:234,shops:[234,235,112,127],trim:1,frame:stone});
 lite(1547.1,175.1,34.12,13.4,12.81,'青年里 · 邻里中心',{skin:72,floors:3,sign:408,frame:stone,rot:-.058,trim:1,banding:.188});
 for(let s of [-1,1]){
   areaBench(cafe,16.3*s,14,0);areaBench(cafe,21.26*s,14,0);
   const x=24.9*s;
   const q=blockAt(cafe,0,'wall',x,.442,14.27,3.322,.884,1.687,0xc8bcab,48);
   for(let j=-1;j<=1;j++)band(cafe,q,x+j*.944,1.181,14.29,1.101,1.042,1.388,j===0?0x789c46:0x578345,52,.14*j)
 }
 line(1416,136,1497,136,8,1.24,18);line(1519,137,1563,141,6,1.12,37);
 line(1417,171,1417,232,7.4,1.16,16);line(1417,257,1417,282,7.1,1.11,28);
 line(1430,197,1451,197,6.6,1.09,33);line(1474,197,1495,197,6.6,1.11,65);
 line(1429,256,1453,256,6.6,1.17,13);line(1471,256,1496,256,6.6,1.17,99);
 line(1511,196,1511,247,7.1,1.2,8);line(1523,146,1523,194,7,1.24,20);
 line(1576,172,1586,191,6.7,1.02,13);line(1591.5,248.7,1601.4,239,6.6,1.2,62);
 line(1604,258,1614,278,6,1.22,84);line(1557,283,1592,282,7.14,1.08,14);
 for(let s of [-1,1]){
   bushes(1462+s*12,194,1462+s*33,194,2.68,.88,8);
   bushes(1462+s*11,254,1462+s*31,254,2.42,.93,3);
   bushes(1461+s*10,135,1461+s*34,135,3.2,1.14,s+7);
   for(let z of [157,186,236,259,295])lamp(1463+s*36,z,s*HPI);
   bench(1458+14*s,185,PI);bench(1458+14*s,153,0)
 }
 bushes(1513,202,1513,245,2.8,1,6);bushes(1557,280,1590,279,3.3,1.09,1);
 for(let v of [156,205,247,288])lamp(1521.84,v,HPI);
