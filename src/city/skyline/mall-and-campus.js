 function mall(u,v,width,depth,name,south,north){
   const w=width*.8,d=depth*.8,H=4.032,b=site(name,MX(u),MZ(v),w,d,H,1,-.029,'arcade');
   horizontalSlab(b,0,.062,w+.54,d+.54,0xdccfb9,48,6.81,.124);
   horizontalSlab(b,0,H,w+.78,d+.78,0xddc6a3,48,6.81,.267);
   for(let s of sides){
     blockAt(b,0,'core',s*w*.5,H*.5,0,.404,H,d,0xc4aa84,48);
     const F=sideAt(b,s>0?0:2,w,d),n=5,p=w/n;
     for(let j=0;j<n;j++){
       const u=(j-2)*p;
       if(j===2){portal(F,p,H,0xdac099,s>0?south:north,true);continue}
       const o=F.put(0,'wall',u,H*.5,-.15,p,H,.301,white,20+j%4);
       F.trim(o,u-p*.5,.5*H,.026,.31,H,.52,0xc7aa87,48);
       F.trim(o,u,3.306,.037,p,.971,.292,0xa4825d,4);
       F.trim(o,u,3.31,.198,p*.76,.832,.084,white,[177,112,114,103,178][j]);
       F.trim(o,u,2.75,.281,p-.114,.104,1.06,0x414d54);
       F.light(o,u,2.732,.804,p-.101,.081,.073,0xffe2ae,0xffd673)
     }
   }
   return b
 }
 function buff(u,v,w,d,h,name,id,face,shudu=false){
   const b=tower(u,v,w,d,h,180,name,{sign:id,side:face,frame:shudu?0xc69675:0xccac86,cap:0x9a8d78,roof:false,tint:shudu?0xf5e1cb:0xefe8dc,rot:-.03,step:4.13});
   const color=shudu?0xc99365:0xc6aa82;
   for(let l=0;l<b.levels;l++){
     const o=b.all.find(o=>o.type==='wall'&&o.l===l);
     if(!o)continue;
     const t=(l+1)*b.step,Y=t-b.step*.5;
     for(let k=0;k<4;k++){
       const F=sideAt(b,k,b.w,b.d);
       const p=F.pt(F.len*.5-.239,-.084),[X,Z]=worldPair(b,...p);
       let own=o,dist=1e5;
       for(const a of b.all)if(a.l===l&&a.type==='wall'){
         const r=(X-a.x)**2+(Z-a.z)**2;
         if(r<dist){dist=r;own=a}
       }
       F.trim(own,F.len*.5-.235,Y,-.153,.522,b.step,.527,color,48);
       if(l===b.levels-1){
         F.trim(own,0,t-.264,.039,F.len+.421,.535,.488,color);
         F.light(own,0,t-.602,.088,F.len-.083,.072,.167,0xffdba6,0xffbd60)
       }
     }
   }
   return b
 }


 function pane(f,b,l,id,door,sign){
   const L=f.len,dy=b.step,y=dy*l,Y=y+dy*.5,t=y+dy;
   const palm=id===186,metro=id===187,tencent=id===182,top=l===b.levels-1;
   const n=!l&&door?3:ceil(L/(tencent?5.97:5.29));
   const opening=door&&l===0?min(4.658,L*.485):0;
   const p=opening?(L-opening)*.5:L/n;
   for(let j=0;j<n;j++){
      if(opening&&j===1){portal(f,opening,dy,palm?0xd7d6ca:ivory,sign);continue}
      const u=opening?(j-1)*(L-p)*.5:(j+.5-n*.5)*p;
      const o=f.put(l,'wall',u,Y,-.118,p+.018,dy,.258,white,id);
      if(metro||tencent||!l||top){
        const h=tencent?.172:top?.226:.092;
        f.trim(o,u,t-h*.5,.021,p+.035,h,.19,tencent?0xeaf3fa:0xbacfd6);
      }
      if(!l){
        f.trim(o,u,.218,.021,p,.437,.261,metro?slate:deep);
        if(L>2.3)f.trim(o,u-p*.5+.141,Y,.067,.262,dy,.358,metro?0xb9c9ca:ivory);
        if(tencent||metro)f.light(o,u,t-.229,.047,p-.02,.067,.169,0xd7e7f4,0xffe4a1);
      }
      if(palm&&L>2.077){
        const q=.254*p;
        if(l>0&&l%5===0&&l<b.levels-1)f.trim(o,u,y+.126,.012,p+.035,.254,.104,0x3d5871,4);
        for(let s of sides)f.trim(o,u+s*q,Y,.049,.157,dy,.231,0xd4dde1);
        if(top){
          f.trim(o,u,t-.479,.034,p,.693,.193,deep);
          f.light(o,u,t-.135,.054,p-.03,.132,.235,0xb0cbe4,0xd4f4fe);
          for(let i=-2;i<=2;i++){
             f.trim(o,u+i*p*.187,t-.432,.182,.087,1.158,.157,0xc8d5df,4)
          }
        }
      }
      if(metro&&L>3&&l>0&&l<b.levels-1&&j%2===0){
        f.trim(o,u-p*.5+.121,Y,.036,.088,dy,.158,0xc1dbde)
      }
   }
 }
 function ringGlass(u,v,w,d,H,name,id,sign,front,rot=-.028){
   const W=.8*w,D=.8*d,n=round(H/4.454);
   const b=site(name,MX(u),MZ(v),W,D,H,n,rot,id===187?'metro':'palm');
   b.tex=id;b.frame=0xbccfd5;
   const dy=b.step;
   for(let l=0;l<n;l++){
     const y=dy*l,top=l===n-1;
     const k=id===186&&n>=9?(l===n-1?.852:l>=n-3?.938:1):1;
     const w=W*k,d=D*k,r=min(w,d)*(id===186?.118:.145);
     const p=oct(-w*.5,w*.5,-d*.5,d*.5,r);
     for(let j=0;j<p.length;j++){
       const F=ribbonSide(b,p[j],p[(j+1)%p.length]);
       const door=!(j%2)&&(j===front*2||j===(front*2+4)%8)&&F.len>3.18;
       pane(F,b,l,id,door,j===front*2?sign:0);
       if(top&&j===front*2&&sign)F.board(l,0,H-1.59,.281,min(F.len*.93,8.61),min(1.988,F.len*.287),sign,id===187?0x2d5b81:deep)
     }
     // Square core with chamfered perimeter. Narrow gussets belong to the nearest floor slab.
     horizontalSlab(b,l,y+dy-.112,w-2*r,d-.11,0xacb8bb,48,8.88,.216);
     for(const s of sides){
        const x=s*(w-r)*.5;
        const o=blockAt(b,l,'floor',x,y+dy-.112,0,r+.01,.216,d-2*r,0xa0b2bd,48);
        for(const t of sides){
          const Y=y+dy-.017,x2=s*(w*.5-r),z2=t*(d*.5-r);
          triPanel(b,o,[x2,Y,z2],[x2+s*r,Y,z2],[x2,Y,z2+t*r],0xa4b7be,48)
        }
     }
     blockAt(b,l,'core',w*.191,y+dy*.5,d*.171,.84,dy,.855,0xa6bdc1,48);
     blockAt(b,l,'core',-w*.191,y+dy*.5,-d*.171,.84,dy,.855,0xa6bdc1,48)
   }
   return b
 }
 function metro(){
   const a=ringGlass(379,388.27,17.61,13.32,28.76,'成都地铁大厦 A 座',187,89,1);
   const b=ringGlass(376.58,401.56,10.86,8.79,22.59,'成都地铁大厦 B 座',187,89,0);
   plaque(a,a.w*.5+.635,3.28,2.89,HPI,89);
   for(let s of sides)lowGarden(a,3.365*s,-a.d*.5-.723,4.348,1.03);
   lowGarden(b,-b.w*.5-.593,0,1.089,4.15);
 }
 function palms(){
   ringGlass(423.27,404.17,12.77,13.15,56.02,'棕榈泉国际中心',186,162,3);
   ringGlass(422.19,390.94,10.62,8.38,29.531,'棕榈泉国际中心 · 北楼',186,0,3);
   ringGlass(438.26,400.87,11.042,14.431,28.03,'棕榈泉 · 公寓',186,0,0);
   ringGlass(424.15,431.704,12.031,8.011,23.865,'棕榈泉酒店',186,173,3)
 }
 function campus(u,v,w,d,H,second){
   const X=MX(u),Z=MZ(v),W=w*.8,D=d*.8,front=second?2:0;
   const b=site(second?'腾讯成都 B 楼':'腾讯成都 A 楼',X,Z,W,D,H,6,-.014,'courtyard');
   b.tex=182;b.frame=0xf3f7f7;
   const dy=b.step,sgn=second?-1:1;
   const xl=-W*.134,xr=W*.157,zl=-D*.161,zh=D*.167;
   const inner=[[xl,zh],[xr,zh],[xr,zl],[xl,zl]];
   for(let l=0;l<6;l++){
      const y=l*dy,t=y+dy,r=1.47;
      const setback=l===5?.217:l===4?.103:0;
      const west=-W*.5+W*setback,east=W*.5,north=-D*.5+(second?D*setback*.77:0),south=D*.5-(second?0:D*setback*.77);
      const cx=(west+east)/2,cz=(north+south)/2;
      const p=oct(west,east,north,south,r);
      for(let j=0;j<8;j++){
        const F=ribbonSide(b,p[j],p[(j+1)%8]);
        pane(F,b,l,182,j===0||j===4,j===front*2?(second?169:168):0);
        if(l===5&&j===front*2)
          F.board(l,-sgn*F.len*.249,H-1.017,.157,min(5.215,F.len*.481),1.196,87,0x2e4d68)
      }
      // The court stays open all the way to the ground, including both entrance axes.
      for(let j=0;j<4;j++){
        const F=ribbonSide(b,inner[(j+1)%4],inner[j]);
        pane(F,b,l,182,j===0||j===2,0)
      }
      for(const off of [[north,zl],[zh,south]]){
        const z=(off[0]+off[1])*.5,depth=off[1]-off[0];
        horizontalSlab(b,l,t-.099,east-west-r*2,depth,0xdbe0df,48,7.85,.188,cx,z);
        for(const s of sides){
           const x=s<0?west+r*.5:east-r*.5;
           const f=off[0]===north?-1:1;
           const o=blockAt(b,l,'floor',x,t-.098,z-f*r*.5,r,.192,depth-r,0xdce1df,48);
           const Y=t-.015,X=x-s*r*.5,Z=z+f*(depth*.5-r);
           triPanel(b,o,[X,Y,Z],[X+s*r,Y,Z],[X,Y,Z+f*r],0xdce1df,48)
        }
      }
      for(const off of [[west,xl],[xr,east]]){
        const x=(off[0]+off[1])*.5;
        horizontalSlab(b,l,t-.098,off[1]-off[0],zh-zl,0xdce1df,48,7.85,.188,x,(zh+zl)*.5);
        for(let s of sides){
           const z=s<0?zl-1.031:zh+1.031;
           blockAt(b,l,'core',x,y+dy*.5,z,.548,dy,.548,0xcdedef,48)
        }
      }
      if(l>=3){
        const terrace=(x,z,w,d)=>{
          const o=blockAt(b,l,'trim',x,t+.151,z,w,.322,d,0xd7dfdc,48);
          band(b,o,x,t+.381,z,w-.074,.287,d-.061,0x578439,52);
          for(let i=0;i<5;i++){
             const h=.673+(i*3%4)*.19,u=(i-2)*.177;
             band(b,o,x+u*w,t+.544+h*.337,z+u*d,.981,h,.992,i%2?0x8bae4a:0x71a242,52,.5*i,0,0,1,1,greens)
          }
        };
        terrace(west+.762,cz,1.06,(south-north)*.596);
        terrace(cx+.539,(sgn>0?south:north)-sgn*.698,(east-west)*.54,.986)
      }
   }
   horizontalSlab(b,0,.062,xr-xl,zh-zl,0xc3d1cf,48,6.5,.124,(xl+xr)*.5,(zh+zl)*.5);
   lowGarden(b,xl+.63,0,.878,3.16,true);
   lowGarden(b,xr-.63,0,.878,3.16,true);
   plaque(b,W*.248,sgn*(D*.5+.998),4.585,front*HPI,87);
   return b
 }
