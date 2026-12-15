// Cloud Tower: a stone-lined orthogonal L in plan, with two independently tapering fins.
// Day-lit curtain wall gets its own atlas cells for white ribs, grooved silver and blue glass.
function europeSkin(g,k){
  g.clearRect(0,0,512,512);
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const [nc,nr]=skinRepeat[k],w=512/nc,h=512/nr,white=k===362,silver=k===364;
  for(let l=0;l<nr;l++){
    const Y=l*h,A=g.createLinearGradient(0,Y,0,Y+h);
    A.addColorStop(0,white?'#92a4b4':silver?'#9ab4c4':'#6992b7');A.addColorStop(1,white?'#344252':silver?'#394e64':'#19304c');
    g.globalAlpha=.68;rect(0,Y,512,h,A);g.globalAlpha=1;
    for(let j=0;j<nc;j++){
      let X=j*w,odd=(j*379+l*17+j*l*193)%13;
      rect(X,Y,w*.043,h,'#34475a');
      if(odd===3||odd===1)rect(X+w*.05,Y+h*.122,w*.914,h*.518,'#1b203a45');
      if(odd>9)rect(X+w*.054,Y+h*.03,w*.947,h*.46,'#c3d5ed41');
      if(white){
        const wide=(j%3===0?.714:j%2===0?.566:.498)*w;
        const sh=g.createLinearGradient(X,0,X+wide,0);
        sh.addColorStop(0,'#dae2e7');sh.addColorStop(.14,'#f6f7f6');sh.addColorStop(1,'#c5d0d8');
        rect(X,Y,wide,h,sh);rect(X+wide,Y,3,h,'#495a6a');
        if(l===1&&j%3===1||l===3&&j%2===0)rect(X+wide+2,Y+1,w-wide-3,h*.54,'#d5dfe4');
        rect(X,Y+h*.982,w,h*.018,'#75828a')
      }else{
        rect(X+w*.06,Y,1.36,h,'#d1e7fa');
        if(!silver&&odd%5===0)rect(X+7,Y+h*.057,w-9,h*.013,'#f5f2e1');
        if(!silver&&odd===7){rect(X+1,Y+h*.46,w-3,h*.055,'#0a1523');rect(X+1,Y+h*.53,w-3,h*.067,'#303d51')}
      }
    }
    if(silver){
       rect(0,Y+.754*h,512,h*.242,'#b2c5ce');rect(0,Y+.73*h,512,h*.049,'#f5fbff');
       rect(0,Y+.944*h,512,h*.052,'#637789');
       for(let i=1;i<8;i++)rect(i*w,Y+.755*h,2,h*.194,'#768798');
        for(let i=0;i<10;i++)rect(0,Y+h*(.792+.02*i),512,.7,'#657785')
    }else if(!white){
       rect(0,Y+h*.969,512,h*.031,'#23384b');rect(0,Y+h*.959,512,2,'#8eacbc')
    }
  }
}
const ccecMap=gp(27,1011,857);
function chinaEurope(){
 const [x,z]=ccecMap;
 const H=192,W=18.94,b=site('中国—欧洲中心 · 云端塔',x,z,W*2,W*2,H,23,.003,'arch');
 const h=b.step;
 const ivory=0xf7f9f4,blue=0x364e68,silver=0xd5e1eb,rim=0xf5f6fa,glass=0xffffff;
 b.tex=363;b.frame=silver;b.storeys=46;
 // Sloping end panels carry both horizontal floor fins and their vertical support weight.
 const reach=(i,y)=>W+(i?69.64:90.48)*pow(clamp(1-y/(i?142.8:150.51)),2.114);
 function blade(i,l,base,top){
   const y=l*h,Y=y+h*.5,v=(base+top)*.5,angle=i?HPI:0,tilt=atan2(top-base,h),long=hypot(base-top,h);
   const thick=.407,w=2*W/4;
   const xyz=(u,v)=>i?[v,-u]:[u,v];
   for(let k=0;k<4;k++){
      const u=-W+w*(k+.5),[xx,zz]=xyz(u,v);
      const o=anchor(b,'wall',x+xx,Y,z+zz,i?abs(base-top)+thick:w,h,i?w:abs(base-top)+thick,0x7898af,l);
      b.left[l]=++b.counts[l];
      band(b,o,xx,Y,zz,w+.028,long+.06,thick,glass,base<W+.34?362:364,angle,tilt,0,.926,base<W+.34?.5:1);
      const strip=(across,frac,ww,hh,depth,out,ink,t=4)=>{
         let [X,Z]=xyz(across,mix(base,top,frac)+out);
         band(b,o,X,y+h*frac,Z,ww,hh,depth,ink,t,angle,tilt)
      };
      for(let a of [0,.5]){
        strip(u,a,w+.08,.197,.778,.129,ivory);
        if(base>W+.34){
           strip(u,a+.032,w+.04,.091,.309,.321,silver);
           if(l<10){
               const amp=1-.74*l/10;
               strip(u,a+.133*amp,w+.03,long*.247*amp,.454,.165,0xe4e6df,48);
               strip(u,a+.242*amp,w+.033,.115,.584,.264,0xf3eee5);
               strip(u,a+.253*amp,w+.018,.189,.47,.027,0x243340)
           }
        }
      }
      if(l===8||l===16){
          strip(u,.194,w+.012,.884,.494,.245,0x293648);
          strip(u,.141,w+.013,.167,.683,.387,0xdddcd5)
      }
      if(base<W+4.2){
        for(let n=0;n<4;n++)strip(u+w*((n+.5)/4-.5),.5,.35,long+.077,.479,.063,ivory)
      }
      if(k===0||k===3){
         const a=u+(k?1:-1)*(w*.5-.33);
         strip(a,.5,1.06,long+.133,.957,.297,rim);
         strip(a,.5,.235,long+.147,.192,.829,ivory,7)
      }
   }
 }
 // Side glazing follows the taper with a last triangular lite per storey instead of a stair-step crop.
 function flank(i,sgn,l,start,end0,end,code,cut=false){
   const y=l*h,Y=y+h*.5;
   const pt=v=>i?[v,W*sgn]:[W*sgn,v];
   const len=end-start;
   if(end0-start<.013)return;
   const visible=sgn>0?i?1:-1:i?-1:1;
   const one=(A,B)=>{
     if(B-A<.13)return;
     const left=pt(visible>0?A:B),right=pt(visible>0?B:A);
     const r=TianfuSky.ribbonSide(b,left,right),w=r.len,N=ceil(w/9.61);
     for(let q=0;q<N;q++){
        let L=w/N,u=(q-(N-1)*.5)*L;
        const portal=!l&&q===floor(N*.5)&&L>4&&sgn<0&&abs(u)<7.34;
        if(portal){arcadeDoor(r,0,u,L,h,350,0xcedbe9,0xcce9ff,0,true);continue}
        const o=towerStrip(r,l,'wall',u,Y,L,h,code,2,code===362?2.146:1.47);
        if(code===362){
           r.trim(o,u-L*.5+.19,Y,.101,.386,h+.031,.518,silver);
           if(l>16||l%4<2)r.trim(o,u+L*.188,Y,.047,.38,h,.428,ivory);
           if(l===16||l===22)r.trim(o,u,(l+1)*h-.31,.083,L+.061,.628,.518,0xd1dce0,48);
           if(l===8||l===16){
             r.trim(o,u,l*h+1.258,.237,L+.017,1.279,.379,0x303843);
             r.trim(o,u,l*h+.54,.326,L+.014,.189,.583,0xebede6);
             const N=round(L/1.76);
             for(let j=0;j<N;j++)r.trim(o,u+L*((j+.5)/N-.5),l*h+1.194,.479,.166,1.587,.176,0xf4f6f1)
           }
           if(l<=6){
             const N=round(L/1.979);
             for(let j=0;j<N;j++){
                 const a=u+L*((j+.466)/N-.5),W=l<2?.471:.381;
                 r.trim(o,a,Y,.262,W,h+.019,.596,0xe4e6e1);
                 if(l<4){r.trim(o,a-W*.436,Y,.567,.067,h+.018,.097,0xfffdf4);r.trim(o,a+W*.412,Y,.578,.042,h+.047,.114,0x9caeb8)}
             }
           }
        }else{
           r.trim(o,u,(l+1)*h-.113,.039,L+.034,.155,.218,blue);
           if(q%2===0)r.trim(o,u-L*.5+.09,Y,.073,.131,h,.207,0x86a0b4)
        }
     }
   };
   if(cut){one(start,min(20.401,end));one(max(38,start),end)}
   else if(len>0)one(start,end);
   if(end0-end>.043){
     const a=pt(end),c=pt(end0),m=pt((end+end0)*.5);
     const node=anchor(b,'wall',x+m[0],Y,z+m[1],i?end0-end:.342,h,i?.342:end0-end,sgn>0?0x567a92:silver,l);
     b.left[l]=++b.counts[l];
     const A=[a[0],y,a[1]],B=[c[0],y,c[1]],C=[a[0],y+h,a[1]];
     triPanel(b,node,A,B,C,sgn>0?0x90aabf:0xd1dbe2,code,1,.5);
     longBeam(b,node,...B,...C,.513,ivory,48);
     const U=[a[0],Y,a[1]],V=[m[0],Y,m[1]];longBeam(b,node,...U,...V,.104,0x7d99a9,4)
   }
 }
 for(let l=0;l<b.levels;l++){
   const y=l*h,T=y+h,Y=y+h*.5;
   const endE=reach(1,y),endS=reach(0,y),topE=reach(1,T),topS=reach(0,T);
   const L=l===b.levels-1;
   for(const sign of [-1,1]){
      const q=blockAt(b,l,'core',sign*9.285,Y,-sign*8.57,1.206,h,1.164,ivory,48);
      if(l<3){band(b,q,sign*9.285,Y,-sign*8.57,1.277,.465,1.23,blue);band(b,q,sign*9.285,T-.482,-sign*8.57,1.82,.421,1.82,silver,48)}
   }
   for(const i of [0,1]){
      const end=i?endE:endS,top=i?topE:topS;
      blade(i,l,end,top);
      flank(i,-1,l,-W,end,top,362,l===0&&i);
      const start=W+min(14.81,Math.max(0,Math.min(topE,topS)-W)*.72);
      flank(i,1,l,start,end,top,363,l===0&&i);
      if(top-W>1.98){
        const len=top-W;
        const u=W+len*.5,wall=top-W;
        horizontalSlab(b,l,T-.143,i?wall:W*2,i?W*2:wall,L?ivory:0x8b9da7,48,15.163,.289,i?u:0,i?0:u);
        if(len>8.7){
           for(let j=0;j<ceil(len/18.08);j++){
             const q=W+len*(j+.5)/ceil(len/18.08);
             if(i&&l===0&&q>20.35&&q<38.511)continue;
             blockAt(b,l,'core',i?q:-5.58,Y,i?-5.58:q,.947,h,.94,silver,48)
           }
        }
      }
   }
   const radius=min(14.81,Math.max(0,Math.min(topE,topS)-W)*.72);
   if(radius>.091){
     const point=q=>[W+radius*(1-cos(q)),W+radius*(1-sin(q))];
     for(let j=0;j<6;j++){
        const a=point(j*HPI/6),c=point((j+1)*HPI/6),f=TianfuSky.ribbonSide(b,a,c);if(l===0)continue;
        const p=f.put(l,'wall',0,Y,-.14,f.len+.015,h+.03,.338,glass,363,max(.12,f.len/12),.5);
        f.trim(p,f.len*.5,Y,.036,.115,h+.04,.194,silver);
        f.trim(p,0,T-.174,.047,f.len+.09,.173,.189,blue)
     }
   }
   if(l>0)horizontalSlab(b,l,T-.166,W*2+.054,W*2+.046,L?0xcfd7db:0xa7b7c2,48,13.08,.323);
   if(l>0&&l<14&&l%2===0)horizontalSlab(b,l,Y-.134,W*2-.36,W*2-.36,0xa6b3bd,48,18.821,.274);
   if(L)for(let j=0;j<4;j++){
      const f=streetSide(b,j),box=f.put(l,'trim',0,H-.78,-.283,f.len,1.543,.612,0xa7b4bc,49);
      for(let n=-7;n<=7;n++)f.trim(box,n*2.54,H-.81,.074,.622,1.708,.402,rim,4);
      f.light(box,0,H-.043,.027,f.len+.04,.128,.281,0xb5c4ce,0xd4f2ff)
   }
 }
 if(typeof cloudEntrance==="function")cloudEntrance(b,W,h);
 return b
}
function metroHalls(){
 chinaEurope();
 if(typeof riversideTheatre==='function')riversideTheatre()
}

// Cloud Tower. Two white ceramic wings frame a double-height glazed atrium.
// The east-side avenue runs UNDER one wing, so keep its ground-level corridor open.
Object.assign(civicSigns,{
 523:['CCEC','中国—欧洲中心','#132f63','#f7faff'],
 524:['云端观景台','RF   /   SKY  DECK','#132f58','#f8fbff'],
 525:['大堂','1F   /   LOBBY','#193657','#fcdfb3'],
 526:['中国—欧洲中心','CHINA  ·  EUROPE','#ddddcf','#795336']
});
function cloudEntrance(b,W,h){
 const s2=Math.SQRT1_2,A=PI*.25,ivory=0xf8f7ef,frost=0xc8d1d0,brass=0xa88659,grey=0x6b7173,steel=0x333f54,ink=0x101b2c,blue=0x173574,base=.067,lit=0xfff2cc;
 const chunk=(...q)=>blockAt(b,0,...q);
 const p=(u,e)=>[(e+u)*s2,(e-u)*s2];
 const gl=(o,u,y,e,w,h,d,col,t=4,r=0,mat=stat)=>{const [x,z]=p(u,e);band(b,o,x,y,z,w,h,d,col,t,A+r,0,0,1,1,mat)};
 const part=(kind,u,y,e,w,h,d,col,t=4,r=0,mat=stat)=>{const [x,z]=p(u,e);return chunk(kind,x,y,z,w,h,d,col,t,A+r,1,1,1,mat)};
 const rail=(o,u,e,H,U,E,Y,w,col,t)=>{let [x,z]=p(u,e),[X,Z]=p(U,E);longBeam(b,o,x,H,z,X,Y,Z,w,col,t)};
 const glass=(o,u,y,e,w,h)=>{if(typeof parkGlass==='function'){const [x,z]=worldPair(b,...p(u,e));parkGlass(o,x,y,z,b.rot+A,w,h,112)}};
 const CEIL=h*1.5-.305;
 b.hosts=[];
 horizontalSlab(b,0,base-.075,W*2-.214,W*2-.214,0xf7f2e9,48.16,7.66,.15);
 horizontalSlab(b,1,h*1.5-.149,W*2+.044,W*2+.044,ivory,48.236,9.64,.311);
 // Diagonal public entrance, flanked by stationary clear glass and side doors.
 const E=17.616,F=9.202;
 // The entrance cuts diagonally across the right angle of the two wings.
 // A closed clerestory and soffit return fill the original corner above it.
 for(let j=-5;j<=5;j++){
    const u=j*1.708,y=8.123;
    const lintel=part('lintel',u,y,E,1.714,.31,.459,ivory,48.25);
    gl(lintel,u-.799,10.241,E,.113,4.13,.154,grey,5);
    gl(lintel,u,10.153,E,1.748,.068,.194,grey,5);
    glass(lintel,u,10.219,E,1.718,4.069);
    gl(lintel,u+.016,y-.166,E+.17,1.735,.079,.094,0xffe8b6,7);
    gl(lintel,u,8.208,E+3.918,1.753,.341,7.96,ivory,48.223);
    gl(lintel,u,8.008,E+3.938,.109,.092,7.487,j%3?frost:0xffebc1,j%3?5:7)
 }
 for(const side of [-1,1]){
    for(let j=0;j<6;j++){
       const u=side*9.261,e=E-1.042-j*2.068;
       if(j>2&&side>0)continue;
       const o=part('wall',u,.334,e,.386,.623,2.103,frost,48.24);
       const [X,Z]=worldPair(b,...p(u,e));
       if(typeof parkGlass==='function')parkGlass(o,X,5.742,Z,b.rot+A+HPI,2.069,4.407,85);
       gl(o,u,4.107,e+1.019,.17,8.186,.146,steel,4);
       for(let h of [1.145,3.837,7.443])gl(o,u,h,e,.121,.082,2.092,grey,4);
       gl(o,u,7.986,e,.298,.517,2.08,frost,48.25);
       const v=anchor(b,'wall',X,1.927,Z,1.458,2.981,1.458,0x9aadae,0);
       if(typeof parkGlass==="function")parkGlass(v,X,2.053,Z,b.rot+A+HPI,2.069,2.965,85);
       v.glazing=true;b.left[0]=++b.counts[0];
       gl(v,u,1.127,e,.143,.116,.469,brass,5)
    }
 }
 for(let sign of [-1,1]){
    for(let k=0;k<3;k++){
       const w=(F-3.12)/3,u=sign*(3.12+w*(k+.5));
       const support=part('wall',u,.404,E,w+.011,.792,.322,frost,48.25);
       const bar=part('wall',u-sign*w*.5,4.12,E,.107,8.24,.121,grey,5);
       bar.feature=true;
       for(let j=0;j<3;j++)gl(bar,u,2.897+j*2.462,E,w+.064,.061,.091,steel,5);
       glass(bar,u,6.222,E,w,3.814);
       const [x,z]=worldPair(b,...p(u,E));
       const pane=anchor(b,'wall',x,2.154,z,w*s2,3.277,w*s2,0x90bbcd,0);b.left[0]=++b.counts[0];
       pane.solid=true;pane.glazing=true;glass(pane,u,2.596,E,w,3.638);
       gl(pane,u,1.189,E,.586,.069,.084,brass,5)
    }
    const frame=part('wall',sign*3.021,1.76,E,.169,3.414,.364,0x59514a,5);
    gl(frame,sign*2.923,1.75,E+.221,.059,3.227,.075,lit,7);
    gl(frame,sign*2.329,3.058,E,1.44,.201,.239,steel);
    gl(frame,sign*2.126,1.212,E,.555,.095,.094,0x98b0b2);
    glass(frame,sign*2.326,1.578,E,1.232,2.915);
    for(let tz of [.37,1.97]){
       const u=sign*(2.95+.443*tz),o=part('trim',u,.591,E+tz,.075,1.104,.072,brass,4,0,pillars);
       gl(o,u,.119,E+tz,.336,.09,.336,0x303a47,4,0,pillars);
       gl(o,u,1.173,E+tz,.119,.104,.119,0xfddb81,4,0,greens);
       if(tz<1)for(let j=0;j<4;j++){
         const z=.4*j;
         rail(o,u+.443*z*sign,E+.37+z,1.048-.282*sin(PI*j*.25),u+.443*(z+.4)*sign,E+.77+z,1.048-.282*sin(PI*(j+1)*.25),.048,0xa32f29,4)
       }
    }
 }
 const hood=part('lintel',0,3.27,E,6.44,.431,1.449,0xaca89d,5);
 gl(hood,0,3.035,E+.593,6.21,.058,.117,lit,7);
 for(let i=-2;i<=2;i++){
   const a=part('lintel',i*1.249,5.81,E,.106,4.932,.16,0x777974,5);
   glass(a,i*1.249,5.859,E,1.25,4.878);
   gl(a,i*1.249,5.617,E,1.318,.102,.128,grey)
 }
 const entry=part('lintel',0,4.068,E+.153,4.412,1.016,.104,steel,4);
 gl(entry,0,4.055,E+.235,4.241,.968,.088,0xffffff,523);gl(entry,0,4.055,E-.205,4.244,.968,.084,0xffffff,523,PI);
 if(typeof parkSpinDoor==='function')parkSpinDoor(b,...p(0,E),A,base);
 // Elliptical canopy on a radiating, ribbed underside. The lane below has 4.9 m clearance.
 const c=part('lintel',0,5.413,27.141,25.604,.411,20.719,0xa5b9bf,6,0,pillars);
  c.ow=25.604;c.od=20.719;c.oc=cos(b.rot+A);c.os=sin(b.rot+A);
 for(let j=0;j<28;j++){
   const t=TAU*j/28,r=TAU*(j+1)/28,U=12.779*cos(t),V=27.141+10.34*sin(t),u=12.779*cos(r),v=27.141+10.34*sin(r);
   rail(c,U,V,5.366,u,v,5.366,.337,frost,5);
   rail(c,U,V,5.167,u,v,5.167,.096,0xfff1cb,7);
   rail(c,U,V,5.124,U*.227,27.141+(V-27.141)*.227,5.104,.158,ivory,48.236)
 }
 for(let j=0;j<3;j++)gl(c,0,5.132-.098*j,27.141,6.068-j*.452,.095,4.838-j*.431,j===1?lit:ivory,j===1?7:48.24,0,pillars);
 for(let v=-15;v<17;v+=4.97){
    for(const k of [22.19,36.57]){
       const a=chunk('trim',k,h-.628,v,.192,.297,4.79,0x496272,4);
       band(b,a,k,h-.79,v,.102,.069,4.25,lit,7)
    }
 }
 // Marble returns and recessed public gallery. Roof crossing left clear above road.
 for(let j=0;j<10;j++){
    const e=-6.939+j*2.412;
   // Stop the diagonal luminaires on the two sides of the stair opening.
   const end=max(1.38/s2-e,e-7.39/s2),start=min(5.86/s2-e,e-.61/s2);
   const runs=end<start?[[-9.982,end],[start,9.982]]:[[-9.982,9.982]];
   for(const [l,r] of runs){
    const u=(l+r)*.5,o=part('lintel',u,CEIL-.207,e,r-l,.421,.288,ivory,48.24);
    o.ow=r-l;o.od=.288;o.oc=cos(b.rot+A);o.os=sin(b.rot+A);
    gl(o,u,CEIL-.421,e,max(.05,r-l-.452),.062,.114,lit,7)
   }
 }
 for(let side of [-1,1]){
   for(let k=0;k<3;k++){
      const u=side*8.236,e=-5.73+8.84*k,post=part('core',u,CEIL*.5,e,1.237,CEIL,1.237,ivory,48.24,0,pillars);
      gl(post,u,.172,e,1.376,.218,1.376,0xbac0ba,5,0,pillars);
      gl(post,u,CEIL-.23,e,1.366,.491,1.366,ivory,48.24,0,pillars)
   }
   for(const j of [1,2]){
      const e=3.782,y=j*4.022,u=side*11.226;
      for(let k=0;k<4;k++){
         const v=-7.78+5.123*k;
         const gallery=part('floor',u,y,v,5.421,.474,5.162,ivory,48.21);
         gl(gallery,side*8.533,y+.313,v,.238,1.199,5.182,ivory,48.25);
         gl(gallery,side*8.513,y+.932,v,.244,.068,5.222,grey);
         gl(gallery,side*8.436,y-.184,v,.071,.058,4.973,lit,7)
      }
      for(let k=-1;k<=1;k++){
         const o=part('lintel',k*4.91,y-.118,-10.929,4.933,.491,4.994,ivory,48.23);
         gl(o,k*4.91,y+.223,-8.531,4.972,.988,.284,ivory,48.25);
         gl(o,k*4.91,y+.766,-8.466,4.973,.065,.168,grey);
         gl(o,k*4.91,y-.373,-8.414,4.819,.056,.116,lit,7)
      }
   }
 }
 // Cobalt feature wall with twelve gold stars on the curve behind the desk.
 for(let k=-3;k<=3;k++){
    const u=k*.982,e=-6.875-.044*k*k;
    const wall=part('wall',u,6.088,e,1.031,12.2,.287,k%2?0x1e3675:0x274589,5);
    gl(wall,u-.457,6.122,e+.175,.029,12.03,.074,0x7284a9,4);
    for(let j=1;j<=4;j++)gl(wall,u,2.644*j,e+.143,.946,.04,.068,0x232e51,4)
 }
 const centre=part('core',0,6.051,-5.959,.987,12.1,.987,ivory,48.23,0,pillars);
 for(let i=0;i<12;i++){
   const a=(i+.499)*TAU/12,u=2.563*sin(a),Y=6.719+2.537*cos(a),E=-6.599-.035*u*u;
   const o=part('trim',u,Y,E,.198,.194,.117,0xeaa842,7);
   for(let j=0;j<5;j++){
     const pt=(l,r)=>{const t=l*TAU/5,[x,z]=p(u+r*sin(t),E+.1);return [x,Y+r*cos(t),z]};
     triPanel(b,o,pt(j-1,.167),pt(j+1,.167),pt(j,.496),0xffcd43,7);
     triPanel(b,o,pt(j-.5,.194),pt(j+.5,.194),pt(j,.496),0xffda49,7)
   }
 }
 for(let j=-3;j<=3;j++){
   const u=j*1.15,e=-2.839-.047*j*j,d=part('bench',u,.595,e,1.233,1.103,1.116,ivory,48.15,.075*j);
   gl(d,u,1.175,e,1.252,.087,1.258,0xedece6,48.25,.071*j);
   gl(d,u,.156,e+.539,1.171,.078,.142,0xf5ce77,7,.073*j);
   if(!j)continue;
   if(abs(j)===3){gl(d,u,1.396,e,.274,.369,.273,0xd6cccc,4,0,pillars);gl(d,u,1.718,e,.546,.413,.383,0x517445,52,.07,greens)}
   else if(abs(j)===2){
     const [x,z]=worldPair(b,...p(u*.746,-4.362));b.hosts.push({o:d,x,z,a:b.rot+A});
     gl(d,u,1.341,e,.16,.462,.126,steel);gl(d,u,1.577,e,.651,.395,.109,0x263949,5,-.23*j);
   }else{gl(d,u,1.312,e+.193,.386,.221,.079,0xffffff,523)}
 }
 // Coloured vertical banners keep a clear path along the lobby's central axis.
 const palettes=[[0x20477d,0xf6f5e6,0xba3932],[0x1f8151,0xf9f6ec,0xc54234],[0x1e2331,0xd3342a,0xedbe48],[0xc93533,0xe79338,0xffffdd],[0x246397,0xfaf4dc,0x235da5],[0x992837,0xf4eade,0xb12338],[0xd95c2a,0xf5ead2,0x237c42],[0xb94136,0xe9dd57,0xc72618]];
 for(let k=0;k<8;k++){
    const side=k<4?-1:1,u=side*5.924,e=6.927+2.207*(k%4);
    const pole=part('pole',u,2.445,e,.073,4.801,.073,0x9b8e71,5,0,pillars);
    gl(pole,u,.211,e,.379,.236,.384,0xe9e4d8,48.25,0,pillars);
    gl(pole,u,4.922,e,.131,.134,.127,0xffd98a,7,0,greens);
    for(let j=0;j<3;j++){
        const col=palettes[k][j];
        gl(pole,u+side*(.204+.363*j),3.417-.068*j,e+.119*sin(j*3.13+.36*k),.439,2.589,.052,col,4,sin(j*.922+k)*.23+side*.24)
    }
 }
 // Fluted wood lining along the two service corridors and planted urns.
 for(let side of [-1,1]){
    if(side>0)for(let j=0;j<7;j++){
       const u=(j-3)*3.11,e=-12.876;
       const q=part('wall',u,5.79,e,3.124,11.628,.36,j===0||j===6?0x635042:0xd6bb92,51);
       gl(q,u,2.058,e+.209,3.122,.141,.143,0xffd9a6,7);
       for(let k=0;k<8;k++)gl(q,u+1.323-k*.381,5.894,e+.213,.077,10.92,.076,0x906d52,51)
    }
    for(let k=0;k<4;k++){
       const u=side*5.47,e=k?-4.465+k*.986:-4.89;
       if(side>0||k===1||k===2)continue;
       const o=part('bench',u,.416,e,.714,.814,.713,ivory,48.25,0,pillars);
       gl(o,u,1.12,e,.077,1.048,.082,0x81593e,51);
       for(let j=0;j<6;j++){
          const a=j*2.418;gl(o,u+.28*sin(a),1.363+.172*j,e+.278*cos(a),.735,.691,.888,[0x598454,0x698847,0x35714d][j%3],52,a,greens)
       }
    }
 }
 cloudDeck(b,p);
}

function cloudDeck(b,lobby){
 const top=b.levels-1,H=b.H;
 const metal=0x8f8375,warm=0xe1ceae,grey=0x3a4658,glass=0x264655;
 for(let k of [0,1]){
    const l=k?top:0,f=k?H-.004:.067,a=k?PI:PI*.25;
    const pt=(u,d)=>k?[-u,2.711-d]:lobby(5.879+u,d-3.796);
    const [dx,dz]=pt(0,-.578);
    const o=blockAt(b,l,'trim',dx,f+1.759,dz,2.66,3.513,1.197,glass,5,a);
    const face=(u,y,e,w,h,d,c,t)=>{let [x,z]=pt(u,e);band(b,o,x,f+y,z,w,h,d,c,t,a)};
    for(let s of [-1,1]){
       face(s*.512,1.246,.11,1.003,2.488,.067,s>0?0x907c67:0xab9981,5);
       face(s*1.09,1.405,.111,.167,2.808,.136,metal,5);
       face(s*1.192,1.445,.164,.044,2.978,.103,0xffebb3,7);
       face(s*1.502,1.784,-.427,.361,3.582,1.231,warm,48.23);
       if(!k){
         const [x,z]=pt(s*1.673,-.414);
         const panel=blockAt(b,0,'trim',x,f+1.964,z,.415,3.919,.866,warm,48.24,a);
         for(let j=0;j<7;j++)face(s*1.58,.315+j*.516,.133,.642,.018,.033,0x866b47,4)
       }
    }
    face(0,2.909,.123,2.008,.714,.102,0xffffff,k?525:524);
    face(1.246,1.38,.235,.176,.257,.054,0x7bfff6,7);
    face(0,3.613,-.271,3.733,.24,2.809,warm,48.2);
    face(0,3.48,.576,3.335,.041,.131,0xffe9b5,7);
    if(!k)face(0,4.124,-1.13,3.633,.72,3.927,0xf1e7cd,48.233);
    const [X,Z]=worldPair(b,...pt(0,.238)),[px,pz]=worldPair(b,...pt(0,2.042));
    parkLiftPoint(b,o,{x:X,y:f+1.414,z:Z,px,pz,py:f,a:k?.217:2.818,title:'中欧中心 · 云端直梯',level:k?b.levels+1:1,label:k?'云端观景台':'接待大厅',reach:2.676})
 }
 // Unobstructed exits north over the software park and south toward the river.
 for(let j=0;j<4;j++){
   const face=streetSide(b,j);
   for(let i=-3;i<=3;i++){
     const u=i*5.3,r=face.put(top,'trim',u,H+.166,-.709,5.306,.342,.577,0xcad2d1,48);
     face.trim(r,u,H+1.083,-.677,5.306,.109,.154,metal,4);
     face.trim(r,u,H+.469,-.678,5.115,.041,.063,0xffd991,7);
     face.trim(r,u-2.6,H+.667,-.672,.087,.875,.142,grey,4);
     if(typeof parkGlass==='function'){const [x,z]=worldPair(b,...face.pt(u,-.687));parkGlass(r,x,H+.683,z,b.rot+j*HPI,5.213,.669,63)}
   }
   if(j===0||j===1){
     const r=face.put(top,'trim',0,H-2.883,1.033,27.178,2.568,.473,0xccc6b9,4);
     face.trim(r,0,H-2.877,1.317,26.774,2.398,.115,0xffffff,526);
     face.trim(r,0,H-4.167,1.261,26.86,.065,.332,0xffde93,7)
   }
   for(let side of [-1,1]){
     const u=side*8.127,r=face.put(top,'bench',u,H+.254,-4.066,3.93,.491,.641,0xa96b39,51);
     face.trim(r,u,H+.712,-4.392,3.96,.461,.099,0xb27340,51);
     addOutdoorSeat(r,b.rot+j*HPI,'云端长椅',H);
     const q=face.put(top,'bench',side*13.116,H+.376,-3.453,3.038,.759,1.39,0x71655c,48);
     for(let k=0;k<3;k++)face.trim(q,side*13.116-.979+.983*k,H+.966,-3.431,1.13,.778,.974,[0x547753,0x8e9c45,0x46694d][k],52)
   }
 }
}

