  // A block's 181.2 m tower. The transfer floor cantilevers south, with
  // recessed corners, a graphite soffit and dark double-height sky lobby.
  function hotel(){
    const H=181.2,b=start('远大购物中心 · 海湾大酒店',1031,682.3,51.3,54.84,H,12),F=mid(b),s=H/12;
    for(let l=0;l<12;l++){
      const y=l*s,h=l===11?s-1.17:s;
      boxCore(b,l,-1,0,y,h,11.54,13.2);
      const long=l<6,t=l===6,top=l===11;
      const w=(t?54.89:long?51.3:48.71),d=t?74.8:long?54.84:53.692,z=t?8.48:long?0:-.351;
      cap(b,l,y+h-.214,w+.113,d+.174,.43,top?alum:slate,48,0,z,19);
      for(let i=0;i<4;i++){
        const a=i*HPI,L=i%2?d:w,D=i%2?w:d,
          f=frame(b,b.x+sin(a)*D*.5,b.z+z+cos(a)*D*.5,a,L);
        const N=ceil(L/10.95),dx=L/N;
        for(let k=0;k<N;k++){
          const u=(k+.5)*dx-L/2;
          if(!l&&i===3&&abs(u)<8){
            const o=shell(f,l,'wall',u,10.985,-.252,dx+.006,8.23,.503,391,2);
            f.trim(o,u,7.176,.171,dx+.007,.605,1.09,iron,4);
            continue
          }
          const code=t?66:!l?391:i%2?69:64;
          const color=t?0x95a4bb:long?0xe0e3e9:0xdceefa;
          const q=shell(f,l,'wall',u,y+h/2,-.247,dx+.011,h+.014,.511,code,!l?3:t?3:l===2?3:4,4,color,long?1.884:1.585);
          if(t){
            for(let j=0;j<=5;j++)f.trim(q,u,y+.077+j*(h-.15)/5,.062,dx+.021,.146,.348,j===0?cool:alum,j===0?7:4);
            f.trim(q,u,y+.322,rim(i),dx+.018,.49,.484,iron,4,1,1,3);
            continue
          }
          if(k===0||i===0||i===2){
            const stripe=k===0;
            f.trim(q,u-dx*.5+.34,y+h/2,.011,stripe?.794:.168,h+.016,stripe?1.018:.477,stripe?frost:slate,4,1,1,stripe?3:0)
          }
          const edge=abs(u)<dx*.524;
          if(edge&&i%2===0)f.trim(q,0,y+h*.5,.155,1.689,h+.022,.687,slate,4,1,1,3);
          if(i%2===1&&l>=7&&k>0&&k<N-1){
            f.trim(q,u,y+h*.5,.138,.192,h+.016,.422,alum,5);
            if(k===1||k===N-2)f.trim(q,u+dx*(k===1?-.47:.47),y+h*.5,.402,.585,h+.011,.863,frost,4)
          }
          if((l===5||l===7||top)&&i%2){
            f.trim(q,u,y+(l===7?.344:h-.766),.053,dx+.005,l===7?.756:1.621,.46,iron,4,1,1,3);
            f.trim(q,u,y+(l===7?.081:h-.156),.325,dx+.025,.112,.263,cool,7)
          }
        }
        if(t&&i%2===1)f.plaque(l,-6,y+8.309,.486,23.525,3.846,0,slate);
        if(top&&i%2===0)f.plaque(l,10.621,y+h-4.061,.411,18.667,2.751,4);
        if(i<2&&top){
          const a=f.put(l,'trim',0,H-.72,-.527,L+.173,1.577,1.429,alum,4);
          f.trim(a,0,H-.55,.206,L,.152,.223,cool,7)
        }
      }
      if(!l){
        const w=plane(b,3);
        foyer(w,0,0,18.277,6.894,0,0);portico(w,0,0,6.374,21.61,6.22,4);
        F.put(0,'floor',-16.27,6.823,0,18.78,.37,37.496,0x9e9890,48);
        for(let j of sides){
          F.put(0,'wall',-12.828,3.369,j*17.212,23.798,6.783,.481,0xc2baac,48);
          F.put(0,'wall',-7.514,3.369,j*7.178,.416,6.783,20.121,0xab9c84,48);
          const q=F.put(0,'wall',-14.62,.68,j*9.533,3.381,1.36,5.73,slate,4);
          strip(q,F,-14.625,1.347,j*9.535,3.51,.166,5.963,warm,7)
        }
      }
      if(t){
        for(let k=-3;k<=3;k++){
          const r=F.put(l,'trim',k*8.142,y-.127,35.03,8.154,.311,21.414,0x293c48,4);
          strip(r,F,k*8.142,y-.334,35.03,.143,.111,20.884,warm,7)
        }
      }
    }
    for(let i of sides)plant(b,11,9.7*i,-7.5,180.05,9.314,14.96,1.01);
    function rim(i){return i===2?.151:.068}
  }
