  function hallB(){
    const ring=[[1034,869],[1048,869],[1063,890],[1068,1068],[1062,1084],[1024,1084],[1019,1074],[1015,897]],
      b=start('远大购物中心 · B馆',1041.5,976.5,53*scale,215*scale,25.48,4),h=b.step,F=mid(b),
      faces=ring.map((v,i)=>edge(b,v,ring[(i+1)%ring.length]));
    // The west curtain is split into a series of setbacks. Keep a direct
    // pedestrian shortcut at the central court and a second one to the north.
    for(let [i,f] of faces.entries()){
      const west=i===6,east=i===2,major=west||east,hero=west||i===4||i===7,
        n=ceil(f.len/8.96),w=f.len/n,port=i===7||i===4||major;
      const entry=west?-8.53:0;
      for(let k=0;k<n;k++){
        const u=(k+.5)*w-f.len*.5,
          wave=hero?.842*cos(u*.103-.38):0,
          setback=major?-.073:0,show=hero&&major&&abs(u-entry)<19.3,
          central=port&&abs(u-entry)<(major?14.52:7.31);
        if(!central)shop(f,0,u,w,h,4*i+k,0,setback,major&&k%3===0||i===4||i===7?0:1);
        const q=shell(f,1,'wall',u,h*1.5,-.341,w+.024,h+.007,.51,391,1,4,k%4===0?glass:W,1.535);
        f.trim(q,u,h+.216,.178,w+.026,.452,1.478,hero?bronze:slate,4);
        strip(q,f,u,h-.023,.757,w-.061,.124,.274,warm,7);
        f.trim(q,u-w*.5+.126,h*1.5,.012,.246,h+.034,.738,alum,4);
        if(hero&&!show&&k%2!==0)strip(q,f,u,h*1.58,.198,w+.047,.118,.286,frost,4);
        for(let j=2;j<=3;j++){
          const y=(j+.5)*h;
          const glazed=show||i===7||i===1||i===4||west&&k>1&&k<6||east&&k%7<3,
            step=glazed?-.534+setback:-.14+setback+wave*.168,
            wall=glazed?shell(f,j,'wall',u,y,step,w+.035,h+.01,.595,391,1,4,i===4?0xcad6d9:W,1.74):
                       f.put(j,'wall',u,y,step,w+.021,h+.02,.581,0xeadfd0,423,w/20.61,h/10.92,4);
          if(glazed){
            f.trim(wall,u-w*.5+.097,y,.041,w*.027,h+.018,1.022,hero?bronze:alum,4);
            f.trim(wall,u,y-h*.5+.237,-.047,w+.039,.527,.781,0x5d5146,5)
          }
          if(j===2){
            f.trim(wall,u,h*2+.392,.041,w+.043,.768,1.436,0x564e43,4);
            strip(wall,f,u,h*2+.747,.827,w+.027,.185,.271,0xf6cf9a,7);
            if(major&&k%7===4&&!show){
              f.poster(wall,u,y+.17,.254,w*.83,h*.788,k%4)
            }
          }
          if(!glazed&&hero){
            for(let r=0;r<3;r++){
              const v=u+w*(r-1)/3;
              const x=.507+.384*(.5+.5*cos(v*.246-.37));
              f.trim(wall,v,y,x*.386,.195,h+.041,x,0xb79d78,5,1,1,0,street)
            }
          }
          if(j===3){
            f.trim(wall,u,y+h*.5-.277,-.222,w+.065,.563,2.384,0x5e615e,4);
            f.trim(wall,u,y+h*.5-.101,.236,w+.073,.201,1.723,0xe6c499,5);
            strip(wall,f,u,y+h*.5-.604,1.012,w+.082,.079,.143,k%4===0?cool:warm,7);
            if(west&&!show){
              const signSpan=k>=11&&k<=16||k===0||k===n-1;
              if(!signSpan&&k%8>=3&&k%8<=6)f.trim(wall,u,y+.172,.311,w+.089,1.115,1.534,0xbda883,48)
            }
          }
        }
        if(!major)continue;
        // Recessed display behind each narrow fan of champagne-coloured mullions.
        if(!show&&k%8<2&&k>0&&k<n-1){
          const rise=7.05,v=f.put(1,'trim',u,rise+1.671,.591,w-.312,3.273,.519,iron,4);
          f.trim(v,u,rise+1.681,.899,w-.612,3.013,.124,W,windows[(k+i)%windows.length],1,1,2)
        }
      }
      if(port){
        const c=Array.from({length:n},(_,j)=>w*(j+.5)-f.len*.5).filter(u=>abs(u-entry)<(major?14.52:7.31));
        if(!c.length)continue;
        const u=(c[0]+c[c.length-1])*.5,L=c.length*w;
        foyer(f,u,0,L,h,0,i%3);portico(f,0,u,5.69,L+.862,major?6.181:3.87,1);
        f.plaque(3,u,21.96,1.142,min(F.len*.754,L+.93),3.287,1,iron);
        if(west){
          for(let side of sides){
            const x=u+(L*.5+2.975)*side;
            const v=f.put(1,'floor',x,6.114,2.832,6.33,.572,7.11,0xb6aaa0,48);
            f.trim(v,x,6.697,6.067,6.332,1.103,.074,0xa5c3c6,6);
            strip(v,f,x,7.27,6.106,6.435,.092,.123,bronze,5);
            for(let j=0;j<3;j++){
              const X=x+(j-1)*1.963;
              f.trim(v,X,6.587,5.213,1.852,.398,.925,bronze,4);
              f.trim(v,X,6.889,5.213,1.681,.862,1.031,0x3e8954,52,1,1,0,greens)
            }
            for(let j=0;j<2;j++){
              const X=x+(j-.5)*5.38;
              post(f,0,X,5.719,0,5.88,.319,0x937c61)
            }
          }
          // Two fan-shaped metal blades climb up beside the terrace.
          for(let v of sides){
            const x=u+v*(L*.5+.7);
            for(let k=0;k<4;k++){
              const r=1.026+.896*k,w=1.253+.373*k;
              const q=f.put(2,'trim',x+v*1.491*k,13.55+.36*k,r,w,.573,2.231,bronze,5);
              diagonal(f,q,x+v*1.49*k+v*.953,18.873,r,.266,11.52,.307,-.18*v,0xddc498,5);
              diagonal(f,q,x+v*1.49*k+v*.936,18.874,r+.146,.132,11.516,.04,-.18*v,warm,7)
            }
          }
          for(let j of [-1,1])f.plaque(3,j*f.len*.371,21.753,1.144,18.332,2.966,1)
        }
      }
    }
    plate(b,ring,0,h-.113,.207,alum,10.38);
    plate(b,ring,3,25.006,.362,0xb6b9b4,10.77);
    for(let j=0;j<7;j++){
      const r=-92+j*32.11;
      if(abs(r+9)<17)continue;
      for(let s of sides){
        const x=s*14.46;
        for(let l=0;l<4;l++){
          const o=boxCore(b,l,x,r,l*h,l===3?h-.51:h,3.756,5.239);
          if(!l)retailCore(b,o,3.756,5.239,h,j+(s>0?0:1))
        }
        const a=F.put(3,'trim',x,25.632,r,9.83,1.623,19.242,0x9aa59d,48);
        for(let i=0;i<4;i++)F.trim(a,x+(i%2-.5)*4.52,26.487,r+5.216*(i>1?-1:1),3.951,.254,6.111,slate,58)
      }
    }
    for(let j=0;j<9;j++){
      const r=(j-4)*24.224,w=j===4?17.63:13.44;
      const a=F.put(3,'trim',0,25.498,r,w+.484,.939,18.531,0x64747b,4);
      for(let k of sides){
        F.trim(a,k*w*.247,26.312,r,w*.51,.297,18.613,0x93c3d3,6,1,1,2,stat,0,0,-k*.103)
      }
      strip(a,F,0,26.715,r,.152,.118,18.713,frost,4)
    }
    // Warm colonnade and directional pools of light, clear of the through routes.
    for(let s of sides){
      const f=frame(b,b.x+s*21.065,b.z-2,-s*HPI,215.24),N=19;
      for(let k=0;k<N;k++){
        const u=(k-9)*11.328,r=f.loc(u,0)[1]-b.z;
        if(abs(r)<21.83)continue;
        const q=shop(f,0,u,11.328,5.97,k+3,0,-.081,1);
        strip(q,f,u,5.827,2.799,10.917,.161,.337,0xffe9c6,7);
        if(k%2===0)post(f,0,u-5.62,6.18,0,h,.456,alum)
      }
    }
    for(let k=-9;k<=9;k++){
      const r=k*13.68;
      let q=F.put(0,'trim',0,6.028,r,13.163,.297,2.421,0x876d52,51);
      strip(q,F,0,5.857,r,12.338,.178,1.618,0xffdda9,7)
    }
    return b
  }
