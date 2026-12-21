  // Lanrun's crown is an open portal. The two transfer floors are intentionally
  // set behind the fine silver fins rather than pasted onto a smooth glass slab.
  function lanrun(){
    const b=start('蓝润置地广场 · T1',855,1082.51,49.767,47.43,177,13,.016),floor=b.step,
          group=mid(b),tower=0xc4d5e8,kant=0xf0f3ee;
    for(let l=0;l<12;l++){
      const base=l*floor,code=l===0?391:66;
      boxCore(b,l,0,0,base,floor,12.18,11.93);
      cap(b,l,base+floor-.183,b.w-.394,b.d-.391,.353,slate,48,0,0,19.44);
      for(let i=0;i<4;i++){
        const f=plane(b,i),r=i%2===1,L=f.len,n=6,w=L/n;
        for(let j=0;j<n;j++){
          const u=w*(j-2.5);
          if(!l&&i===2&&abs(u)<w){
            shell(f,l,'wall',u,9.844,-.252,w+.018,7.566,.507,391,1);continue
          }
          const gap=(l===4||l===8)&&j>0&&j<5,part=gap?3.22:0;
          const o=shell(f,l,'wall',u,base+(floor+part)*.5,-.323,w+.016,floor-part+.008,.648,code,l?3:2,4,l?tower:W,l?1.579:1.747);
          if(gap){
            const q=f.put(l,'wall',u,base+part*.5,-.492,w+.031,part+.016,.64,night,4,1,1,4);
            for(let h of [.145,1.34,2.276,3.049])f.trim(q,u,base+h,-.058,w+.033,.118,.441,h<1?alum:slate,4)
          }
          for(let k=0;k<3;k++){
            const m=u-w*.5+(k+.1)*w/3;
            f.trim(o,m,base+(floor+part)*.5,.041,.131,floor-part+.023,.417,0xb1bbbf,5)
          }
          if(j===0||j===n-1){
            const side=j===0?-1:1;
            f.trim(o,side*(L*.5-.663),base+floor/2,-.172,1.42,floor+.015,1.618,kant,4,1,1,4);
            f.trim(o,side*(L*.5-1.61),base+floor/2,.044,.498,floor+.026,.691,0x3a4850,4,1,1,3);
            if(l>1)f.trim(o,side*(L*.5-.35),base+floor/2,.684,.132,floor+.016,.115,cool,7,1,1,2)
          }
          if(r&&j===2)f.trim(o,-3.574,base+floor/2,.102,1.563,floor+.012,.551,slate,4,1,1,4)
        }
      }
    }
    const y=12*floor;
    for(let i=0;i<4;i++){
      const f=plane(b,i),w=f.len;
      for(let side of sides){
        const u=side*(w*.5-2.133);
        const v=f.put(12,'wall',u,y+floor*.5,-.967,4.302,floor,1.856,0x485c69,4,1,1,4);
        f.trim(v,u+1.276*side,y+floor*.5,-.092,1.498,floor+.062,1.821,kant,4,1,1,4);
        f.trim(v,u+1.458*side,y+floor*.5,.85,.261,floor+.039,.223,cool,7)
      }
      const o=f.put(12,'core',0,y+floor-2.684,-1.126,w+.172,5.368,2.474,slate,4,1,1,4);
      for(let j=0;j<3;j++)f.trim(o,0,y+floor-.352-j*1.89,.07,w+.184,.093,.361,j?alum:cool,j?5:7);
      f.trim(o,0,y+.426,-.43,w+.312,.862,1.181,slate,4,1,1,4);
      if(i===1||i===2)f.plaque(12,0,y+floor-2.758,.326,26.561,4.511,2)
    }
    for(let s of sides){
      const o=group.put(12,'trim',7.5*s,y+1.566,-1,8.327,3.132,10.963,0x47585f,58);
      group.trim(o,7.5*s,y+3.171,-1,8.127,.168,10.78,slate,4)
    }
    const door=plane(b,2);
    foyer(door,0,0,16.55,6.148,0,2);portico(door,0,0,5.484,17.683,6.177,2);
    // Three freestanding shop galleries framing the external retail lane.
    function market(x,z,w,d,rot,name,north,east){
      const c=start(name,x,z,w,d,20.89,3,rot),h=20.89/3;
      for(let i=0;i<4;i++){
        const f=plane(c,i),m=ceil(f.len/8.786),W0=f.len/m,main=i===2&&north||i===1&&east;
        for(let j=0;j<m;j++){
          const u=(j+.5-m*.5)*W0,k=3*i+j;
          shop(f,0,u,W0,h,k,0,-.213,main?0:1);
          const q=shell(f,1,'wall',u,1.5*h,-.257,W0+.012,h,.51,391,1,3,0xe1dbc9);
          f.trim(q,u,h+.327,-.012,W0+.019,.665,2.017,iron,4);
          strip(q,f,u,h+.081,1.018,W0+.035,.138,.158,warm,7);
          const t=f.put(2,'wall',u,2.5*h,-.4,W0+.012,h,.807,0x415056,4,1,1,4);
          if(main&&j%4<2){
            f.poster(q,u,1.558*h,.272,W0-.239,h*.751,(k+1)%4);
            f.trim(t,u,2.26*h,.169,W0-.306,h*.454,.598,iron,4);
            f.trim(t,u,2.256*h,.498,W0-.711,h*.409,.129,W,windows[k%windows.length])
          }else{
            for(let r=0;r<4;r++){
              const m=u+(r-1.5)*W0/4;
              f.trim(q,m,1.564*h,.282,.394,h*1.311,1.123,bronze,5,1,1,0,street)
            }
          }
          for(let r=0;r<5;r++){
            f.trim(t,u,2.537*h+.673*r,.161,W0+.041,.247,1.118,alum,5)
          }
          strip(t,f,u,c.H-.154,.511,W0+.031,.144,.566,cool,7)
        }
        if(main&&f.len>33)f.plaque(2,f.len*.194,17.741,.796,14.23,2.583,2)
      }
      for(let l=0;l<3;l++)boxCore(c,l,0,0,l*h,l===2?h-.43:h);
      cap(c,2,20.572,w,d,.446,slate,48,0,0,13.21);
      plant(c,2,0,0,20.798,6.95,6.077,2.358);
      return c
    }
    market(892.58,1081.76,34.84,62.931,.016,'蓝润置地广场 · 天府里',true,true);
    market(803.61,1080.31,60.955,58.382,.012,'蓝润置地广场 · 悠客大街',true,false);
    market(741.1,1083.7,50.29,52.38,.013,'蓝润置地广场 · 赏味市集',true,false);
    // Set-back second row, framing the residential park.
    for(let [i,x,z,w,d,n] of [[2,862,1149,47.29,29.573,30],[3,801,1145,48.754,30.43,30],[4,745,1149,45.16,25.71,29],[5,693,1145,37.593,24.72,28]]){
      const A=start('蓝润置地广场 · '+i+'号楼',x,z,w,d,n*3.38+3.574,7,.016);
      plainRise(A,0,69,0xe9cf9f,n)
    }
  }
  function plainRise(b,style,skin,color,n){
    const h=b.step,N=b.levels,c1=style?0xd9b78d:0xe3c391,c2=style?0xb99567:0xc1a17a;
    b.storeys=n;b.frame=c2;b.tex=skin;b.tint=color;
    for(let i=0;i<N;i++){
      const r=round((i+1)*n/N)-round(i*n/N),base=i*h;
      boxCore(b,i,0,0,base,h-.261,8.016,7.313);
      for(let j=0;j<4;j++){
        const f=plane(b,j),m=ceil(f.len/12.85),w=f.len/m;
        for(let a=0;a<m;a++){
          const u=(a+.5-m*.5)*w;
          if(style&&i===0&&j===0){
            shop(f,i,u,w,4.373,style+a,0,.01,1);
            shell(f,i,'wall',u,(h+4.37)/2,-.253,w+.022,h-4.37,.511,skin,max(1,r-1),4,color,2.094);
            continue
          }
          const t=shell(f,i,'wall',u,base+h/2,-.253,w+.022,h+.014,.511,skin,r,4,color,style?1.96:1.686);
          if(j%2===0){
            f.trim(t,u-w*.5+.519,base+h/2,.014,1.032,h+.019,1.389,c1,48,1,1,3);
            f.trim(t,u+w*.5-.339,base+h/2,.171,.693,h+.015,.712,c2,48,1,1,3);
            if(i===N-1||i===0||i===N-2&&style)f.trim(t,u,base+h-.569,.068,w+.047,1.154,1.094,c1,48,1,1,3);
            if(style&&j===0&&a%2===0){
              for(let k=1;k<=r;k++){
                const Y=base+k*h/r;
                f.trim(t,u,Y-.097,.493,w-.984,.186,1.712,0xdad6c6,48);
                f.trim(t,u,Y+.43,1.238,w-.992,.919,.143,0x71858c,6)
              }
            }
          }else{
            if(a===0)f.trim(t,-f.len/2+2.449,base+h/2,-.288,4.96,h+.031,1.122,c2,48,1,1,4);
            if(a===m-1)f.trim(t,f.len/2-1.513,base+h/2,.084,3.101,h+.043,.833,c1,48,1,1,3)
          }
        }
      }
    }
    cap(b,N-1,b.H-.296,b.w,b.d,.517,0xa0a09c,48);
    const f=mid(b),x=style?b.w*.229:0;
    const c=f.put(N-1,'trim',x,b.H+1.456,0,12.316,3.11,9.624,c2,48);
    f.trim(c,x,b.H+3.153,0,12.723,.327,9.947,0x554f47,4);
    plant(b,N-1,style?-x:11.72,b.d*.205,b.H-.039,5.17,4.421,1.452)
  }
  function westbank(){
    for(let [k,x,z,w,d,n,r] of [[1,888.6,957.2,26.4,87.2,24,.022],[2,818.3,997,69,23.03,24,.006],
        [3,802.5,953.97,23.22,60.57,23,.04],[4,823.2,916.9,53.36,22.181,24,.06]]){
      const b=start('景茂城果 · '+k+'号楼',x,z,k%2?d:w,k%2?w:d,n*3.195+2.38,6,k%2?r+HPI:r);
      plainRise(b,1,71,0xffeed5,n);
      if(k===1){
        const f=plane(b,0);
        f.plaque(5,0,b.H-3.58,1.438,18.173,3.669,6);
        f.plaque(0,12.46,8.477,1.349,9.781,2.19,6)
      }
      if(k===2)plane(b,0).plaque(0,2,6.57,1.292,11.174,2.56,6)
    }
    // Compact walk-ups in alternating rows, broken by the central water garden.
    const coords=[];
    for(let j=0;j<6;j++){
      const z=881+23.76*j;
      const map=j<2?[597,639,681,725,765]:j===2||j===3?[597,639,674,756]:[597,637,676,723,759];
      for(let i=0;i<map.length;i++){
        const x=map[i],d=i===0?.144:0;
        const a=-.112+.023*j-.03*d;
        coords.push([x,z+(i===0?2.1:i===3?-1.8:0),i===0?39.921:i===map.length-1?33.71:35.158,15.692,a])
      }
    }
    for(let [i,pt] of coords.entries())walkup(i+1,...pt);
    academy()
  }
