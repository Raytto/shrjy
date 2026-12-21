  function shop(F,l,u,w,h,i,y=0,k=0,n=0){
    const frameColor=[iron,0x73543e,0x465958,bronze,0x454c52][i%5],id=windows[i%windows.length];
    const high=h>6.34,a=high?1.46:1.09;
    const o=shell(F,l,'wall',u,y+h/2,k-.23,w+.007,h,.441,391,1,2,[W,0xe6deda,0xf9ead7,0xd6e0de][i%4],1.44);
    F.trim(o,u,y+h-a*.52,k+.092,w+.008,a+.044,.512,frameColor,4);
    strip(o,F,u,y+h-.037,k+.411,w+.019,.064,.202,warm,7);
    strip(o,F,u-w*.5+.105,y+h*.5,k+.028,.211,h,.52,alum);
    if(n<2){
      strip(o,F,u,y+.222,k+.004,w,.446,.521,0x4d5053);
      const logo=min(w*.737,4.927);
      strip(o,F,u,y+h-a*.55,k+.366,logo,a*.854,.097,W,id);
      if(n===0){
        const b=min(2.625,.354*w);
        strip(o,F,u,y+1.61,k+.102,b+.22,3.19,.202,iron);
        strip(o,F,u,y+1.582,k+.21,b,3.02,.104,0xa3d0e2,6);
        strip(o,F,u,y+1.588,k+.316,.082,3.082,.127,slate);
        if(i%3!==1){
          const side=(i%2?1:-1);
          F.poster(o,u+w*.336*side,y+2.08,k+.072,min(w*.195,1.775),2.59,(i*5)%4)
        }
      }
    }
    return o
  }
  function arcade(F,l=0,h=6.464,N=12,port=[],off=0,seed=0,e=1,y=0){
    const n=max(1,round(F.len/N)),w=F.len/n;
    for(let i=0;i<n;i++){
      const u=w*(i+.5)-F.len/2;
      if(port.some(([a,b])=>abs(a-u)<b*.5))continue;
      shop(F,l,u,w,h,i+seed,y,off,e)
    }
  }
  function portico(F,l,u,y,w,d,id=-1){
    const o=F.put(l,'trim',u,y,d*.5-.203,w,.354,d+.935,slate,4);
    F.trim(o,u,y+.226,d*.5-.203,w-.254,.193,d+.836,0x95b8c9,6);
    F.trim(o,u,y-.186,d+.201,w+.077,.251,.355,frost,4);
    strip(o,F,u,y-.339,d+.11,w-.352,.045,.218,warm,7);
    const count=ceil(w/2.22);
    for(let k=0;k<=count;k++){
      const x=u+(w-.24)*(k/count-.5);
      strip(o,F,x,y+.35,d*.5-.192,.109,.087,d+.916,iron);
      if(k%2)strip(o,F,x,y-.203,d*.46,.121,.065,d*.769,cool,7)
    }
    for(let s of sides){
      const x=u+(w*.5-.534)*s;
      const q=post(F,l,x,d-.674,0,y-.08,.409,slate);
      F.trim(q,x,1.08,d-.674,.582,2.16,.582,bronze,5);
      strip(q,F,x,y-.72,d-.654,.546,.986,.548,warm,7)
    }
    if(id>=0)F.plaque(l,u,y+1.239,d+.264,min(11.23,w*.842),1.855,id)
  }
  function foyer(F,u,y,w,h,l,id){
    const n=max(3,round((w-5)/3.6)),d=(w-5.8)/n;
    for(let i=0;i<n;i++){
      const v=u+(i+.5-n*.5)*d;
      if(abs(v-u)<2.4)continue;
      const a=F.put(l,'wall',v,y+1.92,-.47,d-.035,3.839,.197,0x99b7c5,6);
      F.trim(a,v-d*.5,y+1.92,-.48,.125,3.84,.337,0xcab893,4);
      strip(a,F,v,y+1.412,-.333,d,.096,.082,warm,7)
    }
    for(let s of sides){
      const x=u+s*(w*.5-1.44),q=F.put(l,'wall',x,y+h*.5,-.102,2.92,h,.691,alum,4);
      F.poster(q,x,y+2.85,.305,1.9,3.824,id+(s>0?1:0))
    }
    const top=F.put(l,'trim',u,y+h*.5+1.928,-.48,w-5.63,h-3.814,.286,0xa5c2c9,391,2,.5);
    F.trim(top,u,y+3.981,-.323,w-5.66,.321,.438,slate,5);
    strip(top,F,u,y+3.851,-.133,w-5.66,.071,.229,warm,7)
  }
  function retailCore(b,o,w,d,h,index){
    const C=index%2?0x72553e:slate;
    for(let k=0;k<4;k++){
      const a=b.rot+k*HPI,L=k%2?d:w,T=k%2?w:d;
      const F=frame(b,o.x+sin(a)*.5*T,o.z+cos(a)*.5*T,a,L);
      F.trim(o,0,h*.5,.081,L+.154,h,.17,C,4);
      if(k%2===1||b.d<150)F.poster(o,0,2.561,.246,min(L*.71,2.918),3.424,(index+k)%4);
      const high=min(5.77,h-.488);
      for(let s of sides){
        strip(o,F,s*(L*.5-.318),high*.5,.236,.142,high,.277,0xd8b780,5);
        strip(o,F,s*(L*.5-.128),high*.5,.306,.069,high,.158,warm,7)
      }
      strip(o,F,0,high-.232,.339,L+.763,.456,.557,bronze,5);
      strip(o,F,0,high-.424,.377,L+.842,.123,.561,warm,7);
      strip(o,F,0,.29,.153,L+.524,.578,.357,0xcfb899,48)
    }
  }
  function chandelier(b,x,z,w,drop,y,n){
    const [X,Z]=p(x,z);
    const M=frame(b,X,Z,0,w*2),a=M.put(0,'trim',0,y-.138,0,w*.794,.276,w*.794,0x907659,5,1,1,2,pillars);
    const h=y-drop;
    for(let i=0;i<n;i++){
      const rot=TAU*i/n,r=w*.724,u=sin(rot)*r,v=cos(rot)*r,sz=2*Math.tan(PI/n)*r;
      M.trim(a,u,h,v,sz+.067,.218,.426,0xd5a964,5,1,1,0,street,rot);
      M.trim(a,u,h-.136,v,sz+.061,.112,.382,0xffebc2,7,1,1,0,street,rot);
      if(i%3===0){
        M.trim(a,u,h+drop*.5,v,.053,drop,.059,iron,4,1,1,0,pillars);
        M.trim(a,u,h-.674,v,.052,1.096,.056,bronze,5,1,1,0,pillars);
        M.trim(a,u,h-1.237,v,.317,.627,.318,warm,7,1,1,0,pillars);
        beam(M,a,0,0,u,v,h+.099,.168,.071,0xb19163,5)
      }
    }
    M.trim(a,0,h+drop*.5,0,.238,drop,.232,bronze,5,1,1,0,pillars);
    M.trim(a,0,h-.157,0,w*.743,.653,w*.743,0xddb877,5,1,1,1,pillars);
    M.trim(a,0,h-.494,0,w*.676,.135,w*.676,0xfff1c2,7,1,1,0,pillars)
  }
  function boutique(b,x,z,a,w,d,k){
    const F=frame(b,...p(x,z),a,w);
    const o=F.put(0,'wall',0,.581,0,w,1.162,d,0x97704d,51);
    F.trim(o,0,1.191,0,w+.214,.137,d+.235,frost,4);
    for(let v of sides){
      strip(o,F,0,.821,v*(d*.5+.052),w-.223,.423,.165,iron,4);
      for(let i=0;i<4;i++)strip(o,F,(i-1.5)*w*.221,1.355,v*d*.317,w*.118,.173,.394,[0xe3bd6f,0x9f603c,0xea9664,0xdaba8d][(k+i)%4],48);
      const q=post(F,0,(w*.5-.416)*v,-d*.36,0,3.675,.147,slate);
      strip(q,F,(w*.5-.416)*v,2.304,-d*.362,.241,.711,.239,warm,7)
    }
    const roof=F.put(0,'trim',0,3.746,0,w+.471,.241,d+.611,bronze,4);
    for(let i=0;i<9;i++){
      const X=(i-4)*(w+.505)/9;
      strip(roof,F,X,3.556,d*.519,(w+.532)/9,.363,.473,i%2?frost:k%2?0xc15341:0x438b78,48)
    }
    F.trim(roof,0,3.786,-.124,w*.658,.927,.219,iron,4);
    strip(roof,F,0,3.786,.039,w*.633,.868,.111,W,windows[(k+5)%windows.length])
  }
  function retail(a,b){
    chandelier(a,1031,751,9.421,3.325,13.14,24);
    chandelier(a,1023.2,787.3,6.461,3.075,13.14,18);
    chandelier(b,1042,979,6.428,.866,5.925,18);
    chandelier(b,1041,920,4.536,.881,5.93,15);
    chandelier(b,1042,1044,4.796,1.032,5.96,15);
    for(let [x,z,k] of [[1021,712,0],[1031,712,1],[1041,712,2],[1051,712,3],
         [1037,783,2],[1027,798,4],[1032,772,1],[1017,773,3]])boutique(a,x,z,0,7.859,2.857,k);
    for(let z of [918,943,1012,1049]){
      for(let s of sides)boutique(b,1041.5+5.868*s,z,-s*HPI,7.975,2.811,(z+(s>0?3:0))%5)
    }
    for(let j of sides){
      const F=frame(a,...p(1036,751),-j*HPI,50);
      for(let i=0;i<4;i++){
        const t=i*10.32+3.841;
        const o=F.put(0,'trim',t,12.721,j*2.325,.145,.349,55.58,0xad9875,5);
        strip(o,F,t,12.515,j*2.325,.101,.13,54.324,warm,7)
      }
    }
  }
