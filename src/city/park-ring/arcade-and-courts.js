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
