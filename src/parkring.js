// PARK RING START
// Public-facing city blocks at the north and east edge of the campus. Raw anchors
// are pixels in reference 27. Object sizes, window pitch and floor heights are metres.
const ringBankPath=[[1611,132],[1628,169],[1640,194],[1662,226],[1686,249],[1709,271],[1748,298],[1785,315],[1812,328],[1846,343],[1896,361],[1934,375],[1992,398],[2074,430],[2126,450],[2150,463],[2182,475],[2198,492]];
function parkRingSkin(id,g){
 if(id<408||id>410)return false;
 const [name,sub,dark,accent]=[
   ['青年 1 号','D1     /     RIVER  HOUSE','#183548','#fdbf71'],
   ['海棠公寓','D1     /     HAITANG','#583b34','#f2ce9c'],
   ['菁蓉运动场','JINGRONG     /     SPORTS','#125346','#b4e68b']
 ][id-408];
 g.save();g.fillStyle=dark;g.fillRect(0,0,512,512);
 g.fillStyle=accent;g.fillRect(20,449,472,11);
 const line=(s,y,w,h,c)=>{
   g.save();g.font='700 94px "Microsoft YaHei UI","Microsoft YaHei",Arial,sans-serif';
   g.translate(256,y);g.textAlign='center';g.textBaseline='middle';
   g.scale(w/max(1,g.measureText(s).width),h/94);g.fillStyle=c;g.fillText(s,0,0);g.restore()
 };
 line(name,177,438,206,'#fff6e9');line(sub,354,414,62,accent);
 g.restore();return true
}
function parkRing(){
 const stone=0xdce0dd,porcelain=0xf1f0ea,coal=0x2a3843,iron=0x576468,pearl=0xabb9bd,clear=0xffffff;
 const pine=0x1d7a63,lawn=0x8ab74e,honey=0xd19965,sun=0xffeca7;
 const at=(key,u,v,w,d,h,n=1,a=0)=>site(key,...gp(27,u,v),w,d,h,n,a,'parkRing');
 const lite=(u,v,w,d,h,title,opts)=>pavilionAt(27,u,v,w,d,h,title,{kind:'parkRing',roof:false,...opts});
 const line=(u,v,x,z,gap=7,r=1,k=0)=>stripTrees(27,u,v,x,z,gap,r,k);
 function lamp(u,v,a=0,h=4.7){
   const [x,z]=gp(27,u,v),p=piece(null,'pole',x,h*.5,z,.174,h,.183,iron,4,0,a,1,1,1,street);
   const put=(y,w,H,d,c,t=4,r=0)=>form(p,x+sin(a)*r,y,z+cos(a)*r,w,H,d,c,t,a,0,0,1,1,1,street);
   put(.355,.303,.71,.33,coal);put(h,.337,.15,1.24,coal,4,.43);put(h-.107,.298,.116,.91,0xffde99,7,.59)
 }
 function bench(u,v,a=0){
   const [x,z]=gp(27,u,v),p=piece(null,'bench',x,.466,z,2.66,.154,.683,0xb48350,51,0,a,1,1,1,street);
   for(let s of [-1,1])form(p,x+s*.927*cos(a),.217,z-s*.927*sin(a),.26,.433,.557,0x787a77,48,a,0,0,1,1,1,street);
   form(p,x-.296*sin(a),.781,z-.296*cos(a),2.63,.411,.13,0xc99160,51,a,-.12,0,1,1,1,street)
 }
 function shrub(u,v,size=2.8,h=1,k=0){
   const [x,z]=gp(27,u,v),a=(u*.319+v*.03)%PI;
   if(ranStep(x,z)||obAt(x,.044,z,.85,.98))return;
   // Keep a low canopy ray box. A tree would carry a full-size crown above the hedge.
   const p=anchor(null,'shrub',x,h*.46,z,size*.72,h*.89,size*.69,0x436844,0,false);
   form(p,x,h*.46,z,size,h,size*.74,[0x537f47,0x8ca34e,0x608750,0x87b566,0x518666,0x627e3c][k%6],52,a,.069,.051,1,1,.875,greens)
 }
 function bushes(u,v,X,Z,w=3.82,h=1.12,n=0){
   const l=max(1,round(hypot(X-u,Z-v)*.8/(w*.643)));
   for(let j=0;j<=l;j++)shrub(mix(u,X,j/l),mix(v,Z,j/l),w*(1+.123*cos(3.21*j+n)),h*(1+.151*sin(9.2*j+n)),n+j)
 }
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

 // School-edge silhouette. This is an exterior sports campus, with sheltered
 // walkways connecting original white-and-jade blocks and a curved gym canopy.
 function wing(i,u,v,w,d,n){
   const dy=3.94,H=n*dy+.48,b=at('菁蓉 · 白廊 '+(i+1),u,v,w,d,H,2);
   b.storeys=n;b.frame=porcelain;b.tex=70;
   for(let l=0;l<2;l++){
     const start=l?2:0,m=l?n-2:2,y=start*dy,h=m*dy,Y=y+h*.5;
     horizontalSlab(b,l,y+h-.127,w+.72,d+.65,stone,48,13.4,.265);
     for(let k=0;k<4;k++){
        const f=streetSide(b,k),L=f.len,N=k%2?3:5,P=L/N;
        for(let j=0;j<N;j++){
           const x=(j+.5-N*.5)*P,dark=k%2>0&&j===0||k===0&&j===3;
           const wb=k===3&&(j===1||j===2)||k===2&&j===4;
           const color=dark?pine:wb?porcelain:stone;
           const p=wb?f.put(l,'wall',x,Y,-.181,P+.023,h,.448,porcelain,48):towerStrip(f,l,'wall',x,Y,P,h,70,m,max(1.24,P*.25),0xeaf4e9);
           for(let r=0;r<m;r++){
              const a=y+r*dy,projection=k===0||k===1?.615:.231;
              f.trim(p,x,a+.46,projection*.5,P+.025,.916,projection+.37,color,48);
              if(!wb&&(k===0||k===1))f.trim(p,x,a+dy-.114,.504,P+.052,.241,1.653,porcelain,48)
           }
           if(k===3&&j===1){
              f.trim(p,x-.93,Y,.099,.572,h,.324,pine,48);
              f.trim(p,x-.41,Y,.1,.312,h,.361,lawn,48);
              f.trim(p,x+.054,Y,.1,.204,h,.338,honey,48)
           }
           if(j===0||k%2===0||j===N-1)f.trim(p,x+.21-P*.5,Y,.311,j===0?.64:.389,h,.792,dark?pine:porcelain,48);
           if(l){
             const shade=k===3&&i===3||k===2&&i===0?pine:porcelain;
             f.trim(p,x,y+h+.323,.113,P+.033,.697,.436,shade,48);
             f.trim(p,x,y+h+.754,.091,P+.102,.174,.87,shade,48)
           }
        }
     }
   }
   const r=blockAt(b,1,'trim',3.1,n*dy+.883,-1,w*.22,1.77,d*.481,pearl,48);
   band(b,r,3.1,n*dy+1.806,-1,w*.242,.238,d*.519,stone,48)
 }
 for(let [i,u,v,w,d,n] of [
    [0,1684.5,330,36.6,15.32,4],[1,1684,367,36.7,15.31,4],
    [2,1682,402,32.13,14.42,4],[3,1683.6,449.5,36.82,15.4,5],
    [4,1684,487.8,36.41,15.42,4],[5,1682,523.3,33.7,14.9,4],
    [6,1686.6,551,29.1,13.41,3]
 ])wing(i,u,v,w,d,n);
 function spine(title,u,v,w,d,h,n,a=0){
   const b=at(title,u,v,w,d,h,1,a);
   const L=d/n;
   for(let j=0;j<n;j++){
     const t=(j+.5-n*.5)*L;
     const p=blockAt(b,0,'floor',0,h-.141,t,w,.312,L+.06,stone,48);
     for(let s of [-1,1]){
       band(b,p,s*(w*.5-.086),h+.013,t,.241,.593,L+.087,j%3===0?pine:lawn,48);
       if(j%3===0)tintRibbon(b,p,s*(w*.5-.541),h-.35,t,.13,.131,L*.49,0,0xe2f2cf,0xffd886);
       for(let r=0;r<(j===n-1?2:1);r++){
         const x=s*(w*.5-.526),z=t+(L-.527)*(r-.5);
         const p=blockAt(b,0,'wall',x,h*.5,z,.411,h,.413,porcelain,48);
         band(b,p,x,.57,z,.481,1.14,.473,pine)
       }
     }
   }
   return b
 }
 spine('菁蓉 · 北段连廊',1712.5,371.35,5.59,70.4,4.24,9);
 spine('菁蓉 · 南段连廊',1712.5,502.4,5.59,96,4.24,12);
 function arcHall(title,u,v,w,d,h,side,posting=0,roofTint=porcelain){
   const b=at(title,u,v,w,d,h,2);
   b.tex=68;b.frame=stone;
   for(let l=0;l<2;l++){
      const y=l?4.63:0,H=l?h-4.63:4.63;
      for(let k=0;k<4;k++){
         const f=streetSide(b,k),L=f.len,N=max(3,ceil((L/8.44-1)*.5)*2+1),P=L/N;
         for(let j=0;j<N;j++){
            let x=(j+.5-N*.5)*P;
            if(!l&&j===floor(N*.5)&&(k===side||k===(side+2)%4)){
               arcadeDoor(f,0,x,P,H,side===k?posting:0,stone);continue
            }
            let p;
            if(l&&k%2===0){
              const y2=h+1.86*(1-(x*2/w)**2);
              p=towerStrip(f,l,'wall',x,(y+y2)*.5,P,y2-y,68,2,P*.25);
              f.trim(p,x,y2,.112,P+.071,.431,.659,roofTint,48)
            }else p=towerStrip(f,l,'wall',x,y+H*.5,P,H,l?65:20,l?2:1,P*.25);
            f.trim(p,x,y+.364,.063,P+.04,.763,.583,l?stone:pine,48);
            f.trim(p,x-P*.5+.21,y+H*.5,.19,.383,H,.822,porcelain,48);
            if(l&&k%2===1){
               f.trim(p,x,y+H-.434,.16,P+.093,.859,.806,roofTint,48);
               f.trim(p,x,y+H-.951,.252,P+.113,.189,.823,pine)
            }
         }
      }
   }
   const n=8,m=ceil(d/11.8),P=w/n,D=d/m,apex=t=>h+2.061*(1-(2*t/w)**2);
   for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const x=(i+.5-n*.5)*P,z=(j+.5-m*.5)*D,y=apex(x);
      const p=blockAt(b,1,'floor',x,y,z,P+.07,.336,D+.109,roofTint,48);
      const tilt=atan2(apex(x+P*.5)-apex(x-P*.5),P);
      band(b,p,x,y+.129,z,P+.24,.365,D+.174,roofTint,48,0,0,tilt);
      if(j===0||j===m-1)band(b,p,x,y-.294,z+(j?1:-1)*(D*.5-.064),P+.15,1.344,.516,roofTint,48,0,0,tilt);
      band(b,p,x,y+.281,z-D*.5+.1,P+.17,.281,.24,pearl,48,0,0,tilt)
   }
   for(let s of [-1,1])for(let i=-1;i<=1;i++){
      const east=side%2===1,x=east?i*w*.238:s*(w*.5-1.89),z=east?s*(d*.5-1.89):d*.247*i,a=east?0:HPI;
      const o=blockAt(b,0,'bench',x,.401,z,3.241,.466,.726,honey,51,a);
      band(b,o,x,.168,z,3.383,.334,.811,pearl,48,a);
      const w0=blockAt(b,0,'trim',east?x:x+s*1.283,3.95,east?z+s*1.283:z,2.79,.276,.611,iron,4,a);
      tintRibbon(b,w0,east?x:x+s*1.196,3.783,east?z+s*1.196:z,2.69,.081,.229,a,0xfff2c9,0xffcf92)
   }
   return b
 }
 arcHall('菁蓉 · 白帆馆',1751.4,385.7,29.4,38.6,10.8,0,410);
 arcHall('水岸运动场 · 南馆',1695.1,610.7,21.84,38.2,9.63,3);
 lite(1685.1,702.4,21.33,46.47,13.47,'滨江文体活动中心',{side:3,skin:70,frame:stone,trim:1,banding:.291,floors:3,sign:410});
 // A wayfinding arch beside the pedestrian path. The street remains clear below.
 function entrance(v){
   const b=at('菁蓉 · 门廊',1658.1,v,4.67,19.45,4.66);
   const p=blockAt(b,0,'floor',0,4.361,0,4.675,.522,19.54,porcelain,48);
   band(b,p,-2.12,4.021,0,.489,.298,19.59,pine);
   tintRibbon(b,p,-2.161,3.842,0,.373,.078,19.1,0,0xeef0d5,0xffd78a);
   for(let s of [-1,1]){
      const z=s*8.76,o=blockAt(b,0,'wall',0,2.1,z,2.32,4.2,.723,stone,48);
      band(b,o,-1.27,2.161,z,.39,4.321,1.122,pine);
      band(b,o,-1.513,2.161,z,.127,4.321,.147,lawn)
   }
   boardAt(b,0,-2.34,4.825,0,8.72,1.463,410,-HPI,0x24765e)
 }
 entrance(427);
 kioskSign(27,1657,566.9,3.89,-HPI,410);
 kioskSign(27,1657,726.6,3.82,-HPI,355);
 function hoop(u,v,s){
   const [x,z]=gp(27,u,v),a=s>0?-HPI:HPI;
   const p=piece(null,'pole',x,1.501,z,.239,3.003,.222,0x226556,4,0,a,1,1,1,street);
   const q=(X,y,Z,w,h,d,c,t=4,r=0)=>form(p,x-X*s,y,z+Z,w,h,d,c,t,r,0,0,1,1,1,street);
   q(.49,.352,0,1.579,.701,.79,0x488e8c);q(.659,2.938,0,1.383,.232,.268,0x286754);
   q(1.327,3.379,0,.118,1.076,1.89,0xf6f2da);q(1.39,3.379,0,.052,.875,1.669,0x35697d);
   q(1.449,3.316,0,.029,.492,.648,0xfff6dc);q(1.479,3.317,0,.033,.387,.511,0x467b88);
   for(let j=0;j<8;j++){
      const a=j*TAU/8;
      q(1.758-.23*s*sin(a),3.05,.23*cos(a),.21,.049,.044,0xd34e2a,4,a)
   }
   return {x:x-1.758*s,z,y:3.05,s,pole:p,back:x-1.346*s}
 }
 for(let [x,z] of [[1753.3,501.6],[1753.3,522.7],[1730.5,597.6],[1730.5,620.4],[1808.5,613.2]]){
   const pair=[-1,1].map(s=>hoop(x+s*18.65,z,s));
   if(typeof extraCourts!=='undefined')extraCourts.push({x:gx(27,x),z:gz(27,z),title:'菁蓉运动场',high:0,orange:0,hoops:pair})
 }
 function goals(u,v,s){
    const [x,z]=gp(27,u,v),p=piece(null,'pole',x,1.22,z-3.5,.127,2.44,.127,porcelain,4,0,0,1,1,1,street);
    form(p,x,2.423,z,.131,.124,7.122,porcelain,4,0,0,0,1,1,1,street);
    const q=piece(null,'pole',x,1.22,z+3.5,.127,2.44,.127,porcelain,4,0,0,1,1,1,street);
    for(let j=0;j<2;j++){
       const z1=z+(j?3.5:-3.5),o=j?q:p;
       form(o,x+s*.693,.051,z1,1.494,.101,.085,porcelain,4,0,0,0,1,1,1,street);
       form(o,x+s*.673,1.184,z1,.077,2.779,.068,porcelain,4,0,0,s*.536,1,1,1,street)
    }
    if(typeof extraGoalEnds!=='undefined')extraGoalEnds.push({x,z,s,poles:[p,q]})
 }
 goals(1767,649.65,-1);goals(1821.8,649.65,1);
 for(let [x,z,a] of [[1721,442,HPI],[1721,498,HPI],[1721,552,HPI],[1785,442,-HPI],[1785,498,-HPI],[1785,552,-HPI],[1752,584,HPI],[1774,609,-HPI],[1836,595,-HPI],[1836,649,-HPI],[1721,647,0]])lamp(x,z,a,8.6);
 for(let [x,z,a] of [[1719.9,481,HPI],[1719.9,506,HPI],[1787,484,-HPI],[1787,513,-HPI],[1778,619,HPI],[1751,599,-HPI],[1788,680,0],[1802,680,0]])bench(x,z,a);
 for(let [v,Z] of [[321,362],[384,408],[446,479],[499,545],[593,641],[680,735]]){
    line(1656.1,v,1656.1,Z,6.42,1.29,v);bushes(1657.8,v,1657.8,Z,3.22,.99,v)
 }
 for(let v of [348,386,466,505,570,644,680,735])lamp(1652.6,v,-HPI);
 for(let z of [348.4,384.9,468.7,505.5,537.1]){
    line(1666,z,1702,z,6.2,1.04,round(z));bushes(1668,z+2.05,1698,z+2.05,2.96,.811,round(z))
 }
 line(1722,336,1722,412,7,1.08,14);line(1727,418,1741,418,6,.93,12);
 line(1763,418,1781,418,6,.93,42);line(1793,448,1793,545,7.5,1.21,9);
 line(1672,578,1745,578,7.35,1.14,33);line(1759,583,1759,620,6.5,.88,29);
 line(1839,598,1839,658,7.31,1.29,3);line(1768,677,1822,677,7.42,1.22,26);
 line(1708,672,1708,745,7.43,1.18,3);
 bushes(1719,439,1719,473,2.6,.83,13);bushes(1719,519,1719,545,2.65,.83,6);
 bushes(1791,447,1791,541,2.76,.94,5);

 // An original open exhibition arcade, retaining the aerial reference's long
 // white monitor roofs. A north/south passage and transverse promenade are clear.
 function galleries(){
    const w=94.42,d=97.92,h=8.84,N=12,M=9,W=w/N,D=d/M;
    const b=at('锦江 · 水岸展廊',1924.6,566.6,w,d,h+2.21,2);
    b.frame=stone;b.tex=68;
    for(let k=0;k<4;k++){
       const f=streetSide(b,k),n=k%2?M:N,L=f.len/n;
       for(let j=0;j<n;j++){
          const X=(j+.5-n*.5)*L,opening=k%2?j===4:j===5||j===6;
          if(!opening){
             const q=towerStrip(f,0,'wall',X,2.279,L,4.558,68,1,L*.25);
             f.trim(q,X,.588,.131,L+.05,1.167,.624,stone,48);
             f.trim(q,X,3.99,.18,L+.071,.847,.837,coal,4);
             f.trim(q,X+L*.5-.17,2.29,.157,.389,4.58,.722,porcelain,48);
          }else{
             const q=f.put(0,'lintel',X,4.263,.011,L+.04,.634,.71,coal);
             f.trim(q,X,4.45,1.98,L+.121,.318,4.31,stone,48);
             f.trim(q,X,4.56,4.17,L+.113,.737,.238,pine,48);
             f.light(q,X,4.128,4.222,L-.04,.083,.204,0xd4fff3,0x89e5ed)
          }
          const p=towerStrip(f,1,'wall',X,6.762,L,4.428,65,1,L*.2);
          f.trim(p,X,4.871,.122,L+.02,.67,.829,porcelain,48);
          f.trim(p,X,h-.237,.171,L+.031,.666,.734,pearl,48);
          f.trim(p,X+L*.5-.21,6.76,.174,.482,4.431,.912,porcelain,48);
          if(k%2===0){
             f.trim(p,X,h+.775,.206,L+.014,1.943,.718,stone,48);
             const x=X-.769;
             f.trim(p,x,h+1.04,.611,L*.628,.571,.093,pine);
             f.trim(p,x-.5,h+1.491,.611,L*.341,.204,.094,lawn)
          }
       }
       if(k===0||k===3)f.board(1,0,6.91,.796,10.25,2.38,355,coal)
    }
    for(let i=0;i<N;i++)for(let j=0;j<M;j++){
       const x=(i+.5-N*.5)*W,z=(j+.5-M*.5)*D;
       const p=blockAt(b,1,'floor',x,h+.15,z,W+.041,.445,D+.053,pearl,48);
       const pale=(j>=M-2||j===0)?porcelain:stone;
       band(b,p,x-.491,h+1.157,z,W-.621,.445,D+.093,pale,48,0,0,.146);
       band(b,p,x+W*.5-.571,h+.962,z,.723,1.314,D+.047,0x9ebbc7,6);
       band(b,p,x,h+.784,z+D*.5-.106,W+.035,1.159,.285,pearl,48);
       if((i===2||i===4||i===8||i===10)&&j%2===0){
          const q=blockAt(b,0,'wall',x-W*.5,h*.5,z-D*.5,.756,h,.783,stone,48);
          band(b,q,x-W*.5,.629,z-D*.5,1.119,1.258,1.142,iron);
          tintRibbon(b,q,x-W*.5,4.13,z-D*.5,.897,.289,.914,0,0xade3cb,0x56e1b4)
       }
       if(i%2===0&&(j%2===0||j===M-1))tintRibbon(b,p,x,h-.174,z,4.74,.13,.39,0,0xfff2c8,0xcbf6f2)
    }
    // A stylised cascade of suspended jade leaves in each corner, with benches below.
    for(let sx of [-1,1])for(let sz of [-1,1]){
       const x=sx*22.43,z=sz*22.73;
       const q=blockAt(b,0,'wall',x,.412,z,13.64,.823,5.26,0xd0bf9e,48);
       band(b,q,x,.896,z,13.99,.171,5.54,0xecddbf,48);
       for(let j=-4;j<=4;j++){
          const t=x+j*1.399,angle=sin(j+sx)*.53;
          const H=2.04+.272*(j+4)+cos(j*.881)*.838;
          band(b,q,t,1+H*.5,z,1.042,H,1.204,[0x53b290,0x68aebf,0x6f994f][(j+4)%3],6,angle,.11,.117);
          tintRibbon(b,q,t,H+1.08,z,1.066,.146,1.285,angle,0xcef8cb,0x67ffd1)
       }
       areaBench(b,x-3.55,z-sz*4.85,sz<0?PI:0);
       areaBench(b,x+3.55,z-sz*4.85,sz<0?PI:0)
    }
    return b
 }
 galleries();
 lite(1910,458.1,38.6,23.2,12.18,'水岸 · 绿道驿馆',{skin:72,floors:3,frame:stone,trim:2,side:0,sign:355,banding:.381});
 lite(1964,465.4,21.6,16.83,8.24,'水岸 · 小筑',{skin:70,floors:2,side:2,retail:1,sign:234,shops:[234,235],trim:1});
 lite(2031.1,521.6,25.68,65.2,15.71,'水岸 · 观景长屋',{skin:72,floors:4,side:1,trim:1,frame:stone,banding:.449});
 lite(2054.7,660.2,39.4,16.6,8.55,'绿道 · 休息站',{skin:70,floors:2,side:2,retail:1,sign:355,shops:[234,235],frame:stone});
 for(let j=0;j<2;j++)arcHall('江湾 · 帆影 '+(j+1),1889.6+j*67.7,689.3,34.42,54.63,7.64,0,0,j?stone:porcelain);
 // Terraces, paths and curved garden rooms. Sculptures are independent props.
 function moon(u,v,rad,a,k){
   const [x,z]=gp(27,u,v),w=rad*1.43;
   const p=piece(null,'trim',x,.367,z,w,.733,1.794,0xbab9ab,48,0,a,1,1,1,street);
   const ribbon=(t,y,W,H,D,c,T=4,r=0)=>form(p,x+t*cos(a),y,z-t*sin(a),W,H,D,c,T,a,0,r,1,1,1,street);
   ribbon(0,.792,w+.22,.184,2.174,porcelain,48);
   for(let j=0;j<18;j++){
       let angle=(j+.5)*TAU/18,X=cos(angle)*rad,Y=.793+rad*(1.02+sin(angle));
       ribbon(X,Y,rad*.379,.489,.575,j%4===0?honey:stone,48,angle+HPI);
       ribbon(X*.946,Y-sin(angle)*.13,rad*.381,.157,.686,k?0x79e6bf:0xffd07e,7,angle+HPI)
   }
   ribbon(0,rad+.68,.139,rad*2.004,.188,pearl);
   for(let j=-1;j<=1;j++)ribbon(j*.607,rad+.522+sin(1.83*j)*.55,1.661,.26,.439,j===0?pine:honey,4,.249*j)
 }
 moon(1816,442,2.909,-.18,1);
 moon(2048.1,610.4,3.76,-.29,0);
 moon(1763.7,748.4,2.72,.28,1);
 function pergola(u,v,a,n){
    const b=at('锦江 · 花架',u,v,4.45*n,4.11,3.91,1,a);
    for(let j=0;j<n;j++){
       const x=(j+.5-n*.5)*4.45;
       for(let s of [-1,1]){
          const q=blockAt(b,0,'wall',x,1.83,1.656*s,.337,3.66,.334,iron);
          band(b,q,x,3.641,1.656*s,4.49,.288,.34,0x886444,51);
          band(b,q,x,.316,1.656*s,.557,.634,.557,pearl,48);
          if(s===1)tintRibbon(b,q,x,3.486,1.662,3.71,.111,.144,0,sun,0xffc886)
       }
       const q=blockAt(b,0,'floor',x,3.829,0,.404,.271,4.548,0xa67648,51);
       for(let i=-3;i<=3;i++)if(i)band(b,q,x+i*.666,3.834,0,.374,.274,4.598,0xb78752,51)
    }
 }
 pergola(1817.8,548.1,.041,7);pergola(1773.5,706.4,.003,8);
 pergola(2107.6,572.7,.132,9);pergola(2105.2,650.5,.218,7);
 kioskSign(27,1846,577.4,4.338,-HPI,355);
 kioskSign(27,2017,616.2,3.816,-HPI,355);
 kioskSign(27,1812,749.7,3.66,.226,355);
 // Linear planting along the far curb, with breaks at all pedestrian cross routes.
 for(const p of [
    [1669,315,1711,314],[1726,326,1764,341],[1774,346,1802,357],
    [1823,375,1844,389],[1861,396,1907,413],[1933,420,1986,439],[1998,442,2062,467],
    [2084,477,2127,494],[2140,500,2186,525],[2191,533,2200,563],[2198,579,2192,610],
    [2184,622,2170,643],[2166,648,2116,687],[2094,699,2046,726],[2037,733,2001,750],
    [1997,752,1956,769],[1928,770,1870,781],[1848,781,1812,773],[1799,771,1747,766],[1722,759,1667,749]
 ])line(...p,7.6,1.26,p[0]);
 for(const p of [
    [1793,378,1790,419],[1836,402,1839,434],[1821,390,1812,411],[1871,423,1871,482],
    [1858,473,1858,551],[1858,581,1858,653],[1993,474,1993,552],[1993,580,1994,651],
    [2011,467,2047,472],[2060,492,2060,541],[2060,565,2060,587],[2077,575,2077,611],
    [1818,522,1836,511],[1814,462,1814,489],[1835,450,1835,477],[1828,531,1843,516],
    [1803,587,1823,587],[1810,686,1825,704],[1848,690,1849,765],[1924,660,1924,724],
    [2000,669,2000,717],[2023,692,2075,688],[1867,736,1916,736],[1938,735,1981,736],
    [1723,686,1722,730],[1753,690,1795,691],[1735,724,1776,722],[1798,718,1820,740],
    [2080,619,2128,619],[2141,582,2148,616],[2134,578,2131,551],[2083,529,2111,509],
    [2154,524,2175,551],[2153,635,2116,657],[2149,556,2141,582],[2142,579,2152,607]
 ])line(...p,7.16,1.18,p[0]+3);
 for(const p of [
    [1826,398,1838,430],[1805,381,1803,410],[1792,394,1792,417],
    [1806,460,1806,484],[1815,529,1838,512],[1838,490,1842,507],[1802,539,1833,537],
    [1871,416,1907,428],[1935,430,1981,445],[2011,464,2055,469],
    [1856,491,1856,556],[1856,578,1856,641],[1996,475,1996,552],[1996,581,1996,647],
    [1875,643,1913,643],[1933,643,1973,643],[1868,740,1911,740],[1935,739,1982,739],
    [1926,680,1926,725],[2017,690,2084,684],[2081,567,2116,564],[2154,536,2170,551],
    [2144,556,2136,586],[2153,585,2157,620],[2132,613,2094,612],[2161,641,2128,660],
    [2178,531,2188,570],[2188,597,2181,627],[2040,716,2011,733],
    [1777,695,1798,700],[1751,719,1776,719],[1812,687,1823,708],[1844,737,1843,763],
    [1709,744,1685,742],[1659,742,1659,715],[1659,667,1659,691],[1713,689,1713,729]
 ])bushes(...p,4.21,1.38,p[0]%19);
 // Belt of seasonal foliage along the bank, without placing trunks in road or water.
 for(const [u,v,X,Z] of [[2074,493,2141,516],[2166,537,2190,575],[2172,601,2146,644],[2009,704,2057,701],[1821,726,1817,759],[1878,749,1922,765],[1731,742,1750,762],[2031,628,2067,634],[1871,437,1857,464]]){
    for(let j=0;j<15;j++){
       const x=mix(u,X,j/15)+12*sin(5.71*j),z=mix(v,Z,j/15)+10*cos(1.734*j);
       if(j%4===0&&!ranStep(gx(27,x),gz(27,z))&&!obAt(gx(27,x),.16,gz(27,z),1.91,2.79))compactTree(...gp(27,x,z),1.15+.237*sin(j),u+j);
       shrub(x+1.94,z,3.841+.526*cos(j),1.63+.459*sin(j),j+u)
    }
 }
 for(let v of [431,502,549,588,629,693,726,756]){
    lamp(1845.94,v,HPI,5.68);if(v<752)lamp(2005.24,v===431?453:v,-HPI,5.82)
 }
 for(let [u,v,a] of [[1806,425,0],[1833,457,-HPI],[1822,506,HPI],[1798,546,0],[1819,579,PI],[1718,697,HPI],[1766,728,0],[1799,753,0],[1823,749,PI],[1882,750,.39],[1922,742,0],[2084,582,0],[2118,577,0],[2088,666,-.225],[2124,641,.21],[2159,599,-HPI],[2046,591,0],[2012,614,0],[2082,526,HPI],[2162,555,-HPI]])lamp(u,v,a);
 for(let [u,v,a] of [[1802,441,HPI],[1802,448,HPI],[1825,430,0],[1828,485,PI],[1815,514,0],[1827,539,0],[1810,539,0],[2028,610,HPI],[2031,620,HPI],[2068,602,-HPI],[2067,612,-HPI],[2095,583,0],[2104,583,0],[2106,636,PI],[2113,636,PI],[1834,752,HPI],[1789,715,0],[1779,715,0],[1743,741,HPI]])bench(u,v,a);

 // The walk follows the concave bank, separated from the riverside drive by a
 // planted strip. Mixed planting intervals leave views between the shaded seats.
 for(let j=1;j<ringBankPath.length;j++){
   const [u,v]=ringBankPath[j-1],[U,V]=ringBankPath[j];
   const L=hypot(U-u,V-v),n=max(1,round(.8*L/7.45));
   const x=(U-u)/L,z=(V-v)/L,theta=-atan2(z,x);
   for(let i=0;i<n;i++){
      const t=(i+.5)/n,X=mix(u,U,t),Z=mix(v,V,t),k=19*j+i;
      for(let s of [-1,1]){
         const bend=X>1740&&X<1854&&s===1;
         const off=bend?5.18:s*(8.82+1.38*sin(k*.279+s*3.4)),Q=X-z*off,R=Z+x*off;
         const [a,b]=gp(27,Q,R);
         if(R<126||ranStep(a,b)||isRiver(a,b)||obAt(a,.11,b,2.086,4.11))continue;
         if(s===1||k%4===2||k%7===1)compactTree(a,b,1.13+.247*cos(k*1.72+s*4.15),k+s);
         if(!bend&&(s===1||k%3===1))for(let l=0;l<3;l++){
            const m=Q+x*(l-1)*2.87+z*1.21,t=R+z*(l-1)*2.87-x*1.21;
            if(t>125&&!isRiver(gx(27,m),gz(27,t)))shrub(m,t,3.411+.55*cos(4.1*k+l),.87+.23*sin(5.13*k+l),k+l)
         }
      }
   }
   const a0=(u+U)*.5,b0=(v+V)*.5;
   if(j%2)bench(a0-z*3.96,b0+x*3.96,theta+PI);
   lamp(u-z*3.02,v+x*3.02,theta+PI,4.24)
 }
 // Sidewalk furniture on the D1 corner, with a clear pedestrian axis on either side.
 for(let [v,V] of [[130,153],[172,211],[238,271],[278,289]]){
   line(1394.9,v,1394.9,V,6.77,1.22,v);bushes(1393.1,v,1393.1,V,2.689,.984,v);
   line(1385.3,v,1385.3,V,6.42,1.24,V)
 }
 for(let v of [146,189,257,279]){
    lamp(1383.2,v,-HPI,4.56);bench(1392,v,-HPI)
 }
 for(let sign of [-1,1])for(let j=0;j<3;j++){
    // Sunshades and their furniture belong to the cafe so nothing hangs in the
    // air when the shop falls. Their geometry leaves the centre doors open.
    const x=sign*(7.61+4.7*j),z=17.911;
    const o=blockAt(cafe,0,'bench',x,.827,z,1.254,.173,1.254,honey,51);
    band(cafe,o,x,.394,z,.313,.791,.313,iron);
    band(cafe,o,x,1.71,z,.078,1.773,.078,iron);
    for(let r=0;r<3;r++)band(cafe,o,x,2.56+r*.158,z,2.965-r*.85,.193,2.965-r*.85,r===1?porcelain:j%2?pine:0xdf784b);
    for(let s of [-1,1]){
       const q=blockAt(cafe,0,'bench',x+s*1.103,.459,z,.464,.117,.54,honey,51);
       band(cafe,q,x+s*1.103,.254,z,.271,.508,.164,iron);
       band(cafe,q,x+s*1.316,.656,z,.095,.558,.503,honey,51)
    }
 }
 for(let s of [-1,1]){
   for(let k=0;k<2;k++){
      const u=1463.6+s*(13.6+12.88*k),v=295.43;
      const [x,z]=gp(27,u,v);
      const p=piece(null,'bench',x,.423,z,3.58,.844,.899,0xaca59a,48,0,0,1,1,1,street);
      for(let j=-2;j<=2;j++)form(p,x+j*.638,.948+.11*sin(j+u),z,.816,.636,.806,j%2===0?0x769348:0x5a8942,52,0,0,0,1,1,.899,street);
      for(let j=-2;j<=2;j++)form(p,x+j*.643,1.266+.11*sin(j+u),z+.166,.273,.233,.288,(j+4)%3===0?0xffdb9e:0xeb816a,0,.51*j,.28,.23,1,1,1,street)
   }
 }
}
// Front lawns, paths, gables and sports paint share the surveyed road coordinate system.
// Keep all ground paint below roads, water and the existing D courtyards.
plantYard(27,1376,125,1637,300,({g,box,rect,path,circle,pavers,radar,r,id,v})=>{
 const mix=radar?'#46585a':'#c3bbaa',dark=radar?'#334a51':'#a9a9a0',tan=radar?'#475252':'#d2b292',green=radar?'#34554c':'#88a269';
 rect(1410,126,1571,296,green);
 rect(1381,126,1400,296,green);rect(1387.8,126,1393,296,mix);rect(1381,126,1383.65,296,dark);
 for(let v of [163,232,295])rect(1377,v-2.751,1412,v+2.751,mix);
 rect(1411,261,1522,299,mix);rect(1411,200,1507,231,dark);
 rect(1411,233,1507,249,mix);
 box(1559.5,237.6,89,42,dark,.728);box(1559.5,237.6,87,39,mix,.728);
 box(1547.1,175.1,54,28,mix,-.058);
 path(mix,9,[1404,169],[1475,169],[1518,175],[1547,175]);
 path(mix,9,[1463.6,127],[1463.6,297]);
 path(mix,9,[1518,126],[1518,245],[1519,285],[1525,302]);
 path(dark,12.7,[1518,196],[1507,196],[1507,253],[1518,258]);
 path(mix,7.4,[1507,241],[1527,241],[1579,204],[1599,190]);
 path(mix,10.6,[1544,220.2],[1559.5,237.6],[1580,261],[1588,270]);
 path(mix,8,[1525,299],[1526,281],[1545,275],[1603,220],[1613,216]);
 path(mix,6.7,[1525,292],[1546,284],[1567,272],[1580,261],[1592,253],[1625,242]);
 path(mix,6,[1518,146],[1564,146],[1583,155]);
 path(mix,6,[1590,278],[1604,265],[1629,263]);
 circle(1463.6,168,20,20,mix);circle(1463.6,168,17.9,17.9,tan);
 circle(1463.6,168,12.1,12.1,dark);circle(1463.6,168,10.1,10.1,mix);
 if(radar)return;
 pavers(1413,262,1512,297,'#9389779d',5.3);
 pavers(1413,233,1505,249,'#948f8191',5.83);
 for(let s of [-1,1]){
   for(let z of [177,218,242,288])box(1463.6+s*3.35,z,.284,26,'#977d60');
   for(let z of [149,192,253]){
     const u=1463.6+s*20.3;
     box(u,z,24,3.33,'#758d57');box(u,z,21.4,2.29,'#8fa359')
   }
   box(1463.6+s*22.56,294.1,28.13,.486,'#8b9380');
   box(1463.6+s*24.51,294.9,24.28,.17,'#938b77')
 }
 for(let j=0;j<16;j++){
   const q=TAU*j/16;box(1463.6+14.9*sin(q),168+14.9*cos(q),.33,4.61,'#eee2ce',q)
 }
 box(1517.7,167,1.2,72,'#b29a7c');box(1517.7,266,1.2,49,'#b29a7c');
 for(let x=1421;x<=1505;x+=6.69)box(x,295.2,3.53,1.98,'#969f94')
});
plantYard(27,1645,307,1855,776,({g,box,rect,path,circle,pavers,radar,r,v})=>{
 const walk=radar?'#425659':'#c5bfae',pale=radar?'#46565a':'#d7d2bb',pink=radar?'#5b5254':'#ce9880';
 const green=radar?'#335b4d':'#86a268',blue=radar?'#356676':'#5884a3',grass=radar?'#31574a':'#619472',white='#f6f3d4';
 rect(1649,309,1716,752,green);rect(1715,346,1810,735,green);
 rect(1649,308,1654,749,walk);rect(1661,315,1716,562,pale);rect(1718,349,1777,416,pale);
 rect(1652,413,1780,439,walk);rect(1653,561,1844,574,pale);
 rect(1673,583,1834,676,walk);rect(1663,658,1704,740,walk);
 path(walk,5,[1651,612],[1672,612],[1708,585],[1753,574],[1753,556]);
 rect(1716.8,431,1788.3,564,walk);
 for(let z of [348.4,384.9,468.7,505.5,537.1])rect(1662,z-3.84,1704,z+4.12,green);
 rect(1709.4,318,1715.5,564,walk);rect(1660.4,317,1665.3,558,walk);
 rect(1717,352,1726,417,green);rect(1717,416,1778,421,green);
 path(pale,6,[1652,427],[1725,427],[1752.8,424],[1765,424],[1792,432]);
 path(pale,6,[1845,632],[1774,632],[1753,644],[1708,644],[1688,651],[1684,670]);
 path(walk,6,[1735,568],[1726,576],[1712,594],[1712,633],[1727,648],[1753,650],[1753,690],[1716,709],[1704,710]);
 path(walk,6,[1691,730],[1690,748],[1737,751],[1788,743],[1814,751],[1837,771]);
 path(walk,6,[1792,680],[1776,698],[1779,716],[1788,743]);
 path(pale,6,[1650,654],[1701,654],[1727,665],[1736,682],[1735,712],[1747,741],[1754,777]);
 path(walk,5,[1812,739],[1834,717],[1837,638]);
 if(!radar){
   pavers(1675,585,1832,674,'#968f8567',7.2);
   pavers(1658,418,1759,435,'#8e8d8065',6.8);
   for(let x=1666;x<=1705;x+=6)box(x,424,.24,10,'#928676');
   for(let j=0;j<4;j++)box(1689,420+j*4.146,57,.166,'#e0d6bf');
   for(let z of [320,386,478,593,656,712])box(1651.5,z+15,.52,30,'#caa459')
 }
 const lane=(x,z,radius,span,c,w=0)=>{
   const [X,Z]=v(x,z),R=radius*r,H=span*.5*r;
   g.beginPath();g.arc(X,Z-H,R,PI,TAU);g.arc(X,Z+H,R,0,PI);g.closePath();
   if(w){g.lineWidth=w*r;g.strokeStyle=c;g.stroke()}else{g.fillStyle=c;g.fill()}
 };
 lane(1753.3,493,31.82,60,radar?'#82594e':'#bb6957');lane(1753.3,493,22.22,60,grass);
 if(!radar){
   for(let i=0;i<=6;i++)lane(1753.3,493,22.42+i*1.48,60,'#fff5d9',.284);
   for(let s of [-1,1])box(1753.3+s*26.88,463,8.97,.269,white);
   for(let j=0;j<6;j++)box(1723.5+j*1.43,519-j*2.06,1.066,.243,white);
   for(let j=0;j<7;j++)box(1753.3,451.04+j*5.92,32.58,5.92,j%2?'#719e67':'#669664');
   box(1753.3,468.8,31.73,.212,white);
   circle(1753.3,468.8,5.4,5.4,white,0,.233);
   for(let s of [-1,1]){box(1753.3+s*15.97,468.8,.22,40.7,white);box(1753.3,468.8+s*20.3,32,.22,white)}
 }
 function court(x,z){
   box(x,z,37.17,20.65,blue);box(x,z,34.7,18.49,radar?blue:'#4d7898');
   if(radar)return;
   for(let s of [-1,1]){
      box(x+s*17.41,z,.224,18.84,white);box(x,z+s*9.29,34.8,.219,white);
      box(x+s*13.51,z,7.36,6.27,'#709da9');
      for(let t of [-1,1])box(x+s*13.66,z+t*3.12,7.46,.21,white);
      box(x+s*9.92,z,.224,6.21,white);
      circle(x+s*9.91,z,2.21,2.21,white,0,.205);
      const [X,Z]=v(x+s*15.61,z),a=s>0?HPI:-HPI;
      g.beginPath();g.arc(X,Z,r*8.205,a,PI+a);g.strokeStyle=white;g.lineWidth=.199*r;g.stroke()
   }
   box(x,z,.213,18.58,white);circle(x,z,2.22,2.22,white,0,.216)
 }
 for(let p of [[1753.3,501.6],[1753.3,522.7],[1730.5,597.6],[1730.5,620.4],[1808.5,613.2]])court(...p);
 circle(1769.8,606.5,16.72,10.2,pale,-.403);circle(1769.8,606.5,13.12,7.48,green,-.403);
 box(1794.4,649.65,69.72,42.16,blue);box(1794.4,649.65,57.81,30.89,grass);
 if(radar)return;
 for(let k=0;k<11;k++)box(1768.9+5.1*k,649.65,5.1,30,k%2?'#4b885e':'#56936c');
 for(let s of [-1,1]){
   box(1794.4+s*27.4,649.65,.237,28.93,white);box(1794.4,649.65+s*14.45,54.8,.251,white);
   box(1794.4+s*21.7,649.65,.211,16.24,white);
   for(let t of [-1,1])box(1794.4+s*24.55,649.65+t*8.12,5.7,.218,white)
 }
 box(1794.4,649.65,.214,28.99,white);circle(1794.4,649.65,4.01,4.01,white,0,.226);
 circle(1794.4,649.65,1.05,1.05,pale)
});

plantYard(27,1735,344,2218,788,({g,box,rect,path,circle,pavers,radar,r,v})=>{
   const pale=radar?'#4c6164':'#d4d1c3',tile=radar?'#4d585a':'#bbb7a9',deep=radar?'#364850':'#888e87';
   const green=radar?'#2d5750':'#7e9c62',mint=radar?'#366458':'#96af70',ochre=radar?'#57524d':'#c99f7f';
   const band=(x,z,w,d,c,a=0,pen=0)=>circle(x,z,w,d,c,a,pen);
   const loop=(x,z,w,d,a,edge,c)=>{
      band(x,z,w,d,edge,a);band(x,z,w-4,d-4,c,a)
   };
   // A connected winding path and planted oval courts west of the long roof.
   rect(1793,392,1849,560,green);rect(1848,412,1965,738,green);
   rect(1960,442,2036,674,green);rect(2036,469,2073,651,mint);
   path(pale,6.4,[1818,349],[1797,391],[1797,413],[1801,438],[1810,461],[1823,466],[1833,482],[1835,501],[1827,517],[1810,529],[1799,548],[1800,562]);
   path(pale,5.9,[1847,382],[1834,401],[1840,425],[1844,447],[1837,469],[1819,492],[1807,513],[1810,528]);
   loop(1816,442,24,34,-.18,pale,mint);
   band(1816,442,12,12,ochre);band(1816,442,9.16,9.16,pale);
   loop(1816,495,18.5,30,.29,pale,mint);
   loop(1802,386,13,22,.3,pale,green);
   loop(1831,406,9,14,.34,tile,ochre);
   path(pale,5.8,[1785,420],[1801,436],[1816,442],[1835,452],[1853,457]);
   path(tile,6.2,[1793,491],[1815,495],[1857,495]);
   box(1817.8,548.1,44,8.86,ochre,.041);
   path(pale,7,[1801,565],[1811,536],[1838,509],[1851,499]);
   // Main promenade and the patterned public hall floor.
   box(1850.4,586.1,10,363,tile);
   box(2000.8,585.1,10,274,tile);
   rect(1881,438,1938,478,pale);rect(1946,449,1981,481,tile);
   path(pale,6.3,[1852,453],[1913,453],[1936,462],[1970,469],[2001,477]);
   path(pale,7.3,[1853,491],[1924.6,491],[1988,491],[2003,493]);
   rect(1861.3,499.4,1988,632.4,tile);rect(1866,506,1983.3,627,pale);
   path(pale,12,[1820,566.6],[2021,566.6],[2031,572.6],[2033,579.9],[2048,582]);
   path(pale,11.2,[1924.6,489],[1924.6,647],[1924.6,656]);
   path(tile,10.4,[1846,637],[1998,637]);
   path(tile,10.4,[1849,742.4],[1998,742.4]);
   rect(1861,649,1918,730.6,tile);rect(1929,649,1985,730.6,tile);
   path(tile,6.3,[1889.6,638],[1889.6,751],[1910,766],[1926,776]);
   path(tile,6.3,[1957.3,638],[1957.3,753],[1945,777]);
   path(ochre,5.8,[1847,718],[1848,677],[1870,659],[1912,652],[1933,653],[1975,662],[2002,678]);
   path(pale,6.1,[1848,760],[1887,759],[1921,778],[1949,778],[1981,765],[2009,737]);
   // Small riverside buildings and circular terrace.
   rect(2008,475,2055,568,pale);rect(2025,645,2083,678,tile);
   path(pale,6,[2000,512],[2070,512],[2094,522],[2110,543],[2115,557],[2105,572]);
   path(tile,7,[2070,481],[2070,546],[2062,566],[2051,581],[2039,589],[2002,591]);
   path(pale,7.7,[2000,610],[2048,610],[2071,623],[2097,638],[2111,636],[2148,620],[2166,594]);
   path(pale,7.2,[2002,661],[2049,661],[2093,655],[2114,647],[2135,638],[2155,614]);
   loop(2048.1,610.4,30,22,-.076,pale,ochre);
   loop(2048.1,610.4,22,16,-.076,tile,pale);
   loop(2048.1,610.4,11,11,0,ochre,tile);
   loop(2098,603,19,21,.021,tile,mint);
   box(2107.6,572.7,55.78,8.91,tile,.132);box(2105.2,650.5,44.35,8.91,tile,.218);
   path(ochre,5.2,[2010,690],[2051,690],[2071,682],[2094,663],[2134,639],[2155,607],[2174,567],[2161,529],[2113,511],[2074,511]);
   path(pale,6.1,[2119,565],[2160,537],[2174,535],[2203,553]);
   path(tile,7.2,[2107,576],[2116,601],[2145,611],[2161,613],[2184,593],[2196,599],[2208,606]);
   path(pale,5.4,[2001,718],[2022,696],[2057,679],[2054,667]);
   loop(2047,704,21.2,11.4,.35,ochre,mint);
   // Southwest river walk.
   box(1773.5,706.4,49.4,9.1,ochre,.003);
   path(pale,5,[1753,677],[1759,706],[1773,706],[1793,714],[1792,741],[1773,748],[1760,749],[1752,756]);
   path(pale,4.6,[1792,741],[1811,751],[1823,739],[1835,708],[1852,706]);
   loop(1763.7,748.4,20.1,11.3,.226,pale,tile);
   if(radar)return;
   pavers(1865,505,1984,628,'#94958ea1',6.1);
   pavers(1867,658,1912,726,'#988d7d75',6.22);
   pavers(1934,658,1979,726,'#988d7d75',6.22);
   pavers(2010,476,2054,565,'#8b8c846f',5.6);
   pavers(2026,647,2081,677,'#8b8c846f',6);
   for(let s of [-1,1]){
      box(1924.6+s*4.2,566.6,.473,146.5,deep);
      box(1924.6,566.6+s*4.9,144.9,.473,deep);
      box(1850.4+s*4.02,586.1,.322,359,deep);
      box(2000.8+s*4.02,585.1,.322,271,deep);
      for(let q of [-1,1]){
         const x=1924.6+s*28.4,z=566.6+q*28.4;
         band(x,z,21.4,15.25,'#c1c6b8',.09*s*q);band(x,z,19.7,14.01,'#a4aaa0',.09*s*q);
         band(x,z,18.98,13.12,pale,.09*s*q);
         box(x,z,24.61,9.11,'#b8baa7');
         for(let t of [-1,1])box(x,z+t*5.748,20.988,.31,deep)
      }
   }
   for(let j=0;j<4;j++)band(1924.6,566.6,13-j*.783,13-j*.783,j%2?deep:ochre,0,.405);
   for(let j=0;j<12;j++){
      const a=TAU*j/12;box(1924.6+14.5*sin(a),566.6+14.5*cos(a),.57,1.61,'#8c937b',a)
   }
   for(let [x,z,w,d] of [[1773.5,706.4,48,6],[1817.8,548.1,43,6],[2107.6,572.7,54,6],[2105.2,650.5,42,6]]){
      const a=x>2100?(z<600?.132:.218):.04;
      for(let j=0;j<w;j+=1.43)box(x+(j-w*.5)*cos(a),z-(j-w*.5)*sin(a),.17,d,'#967c65',a)
   }
});
plantYard(27,1595,125,2210,501,({path,circle,radar})=>{
 path(radar?'#3d5554':'#9aa973',13.1,...ringBankPath);
 path(radar?'#4b5e63':'#c8c3b4',7.5,...ringBankPath);
 path(radar?'#575a55':'#c88f72',4.1,...ringBankPath);
 if(radar)return;
 path('#e5c69a',.304,...ringBankPath);
 for(let j=0;j<ringBankPath.length;j+=2){
     const [u,v]=ringBankPath[j];
     circle(u,v,4.48,4.48,'#d5c7a6');circle(u,v,3.72,3.72,'#c49776');
     circle(u,v,2.56,2.56,'#b28d68',0,.329)
 }
},1);
// PARK RING END

