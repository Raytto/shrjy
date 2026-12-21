 // C campus. Dimensions from calibrated plan vertices, not repeated U-shaped prefabs.
 function cSign(d,owner,no,x,y,v,size=.219){
   const w=(no<10?13.799:19.71)*size;
   d.f(owner,x,y,v,w,9.236*size,.169,0x2d515d);
   d.f(owner,x,y-4.443*size,v+.083,w,.91*size,.089,mint);
   letters(d,owner,x,y-size*3.382,v+.188,size,'C'+no,lit,7,true)
 }
 // Preserve the roofline when the small-detail batch is out of view. Each run
 // follows its individual roof slab or window bay during the building collapse.
 function wLight(o,d,u,y,v,w,h,depth,c,t=7){
    const [x,z]=d.uv(u,v);
    const m=trs(m1,x,y,z,w,h,depth,d.A);
    const k=stat.add(m,c,t,1,1,1,2);
    if(k!==-1)o.draw.push({B:stat,k,m:m.clone(),c,t})
 }
 // C6 is an east-west passage. Read the same destination on entering the
 // corridor and on leaving it. Both panels share the existing wall's damage.
 function c6Way(a,o,u,s,j,dx){
    for(const face of [-1,1]){
       const west=s*face<0,side=j*s*face;
       const id=west?(j>0?529:530):(j>0?532:531);
       const warm=j<0,colour=warm?0xffcb68:0x67e7d5;
       const inside=face<0,k=inside?.773:1,depth=inside?.688:.192;
       const mid=u-s*j*(dx-(inside?4.834:5.993));
       const board=(x,y,z,w,h,d,c,t=4,r=0)=>a.f(o,mid+k*face*x,2.021+k*y,face*(depth+z),w*k,h*k,d,c,t,inside?PI:0,0,r);
       board(0,0,(.164-depth)*.5,4.714,1.594,depth-.013,0x17323d,5);
       board(-side*.507,0,.089,3.564,1.436,.048,0xffffff,id);
       board(0,.776,.09,4.726,.062,.074,colour,7);
       const line=(x,y,X,Y)=>board(side*1.794+(x+X)/2,(y+Y)/2,.107,hypot(X-x,Y-y)+.042,.102,.045,colour,7,atan2(Y-y,X-x));
       if(id===530){
          line(-.257,-.337,-.257,.171);line(-.257,.171,.276,.171);
          for(const k of [-1,1])line(.064,.171+k*.216,.296,.171)
       }else if(id===531){
          line(.251,-.264,-.24,.237);line(.084,.237,-.252,.237);line(-.249,-.093,-.249,.251)
       }else{
          line(0,-.349,0,.326);
          for(const k of [-1,1])line(.253*k,.072,0,.339)
       }
    }
 }
 function wPart(no,u0,v0,u1,v1,start=0,end=0,tag=true,top=30.996){
    const [x0,z0]=gp(27,u0,v0),[x1,z1]=gp(27,u1,v1),a=-atan2(z1-z0,x1-x0);
    const len=hypot(x1-x0,z1-z0),w=len+start+end,mid=(end-start)*.5,D=17.6,step=top*.25;
    const b=site('天府软件园 C'+no,(x0+x1)*.5+mid*cos(a),(z0+z1)*.5-mid*sin(a),w,D,top,4,a,'campusWing');
    b.tex=226;b.frame=ivory;wings.push(b);
    const n=max(3,ceil(w/10.33)),dx=w/n,door=floor(n*.5),h0=step*.502;
    const westEdge=abs(u1-u0)<2&&u0<1020,streetSide=no<=4&&westEdge,terrace=no<=5||no===8;
    // The central axis goes all the way through the north and south blocks.
    // A narrow gallery below the wide cap joins the two solid ends.
    const gap=no===5?3:no===8&&u0===1074?4:0;
    const edge=local(b,0,0);
    const turn=start<0||end<0,walkThrough=turn&&(no===6||no===7);
    // The long north and south runs continue at these three plan coordinates.
    const inset=(d,u)=>d<0 ? d+3.925 : d>0 ? d-5.421 : (u===1074||u===1251||u===1084) ? 0 : 4.526;
    const setback=inset(start,u0),lastSetback=inset(end,u1);
    for(let j=0;j<n;j++){
       const x=(j+.5-n*.5)*dx;
       if(j<gap){skyBay(b,edge,x,dx,j,gap,top,step);continue}
       const slab=blockAt(b,4,'floor',x,top+.048,0,dx+.034,.483,21.866,0xecece6);
       // The gridded ribbon turns into the next slab. Only free ends leave a
       // white setback. Everything including roof plant belongs to this slab.
       const ia=j===0?setback:0,ib=j===n-1?lastSetback:0;
       const midX=x+(ia-ib)*.5,run=dx-ia-ib,cap=top+(turn ? .349 : .327);
       band(b,slab,midX,cap,0,run+.024,.188,10.826,0xb0b7bc,49);
       if(terrace)for(let s of [-1,1]){
          const bright=streetSide||s*cos(a)>.13||no===8&&u0>=1074&&s<0;
          wLight(slab,edge,x,top-.084,s*11.084,dx+.044,bright?.716:.426,.397,bright?0xffd797:0xf6c77d)
       }
       for(let k of [-1,0,1])band(b,slab,midX,cap+.122,k*3.641,run+.023,.101,k?.121:.221,k?0xc6cbca:0xe7e3d9,5);
       const cross=run>6.867?2:1;
       for(let k=0;k<cross;k++)band(b,slab,midX+run*((k+.5)/cross-.5),cap+.132,0,.135,.093,10.857,0xc5c6c1);
       if(j%4===1&&j<n-1&&run>5.49){
          const sign=sin(u0+v1)>0?1:-1,v=sign*2.221;
          band(b,slab,midX,cap+.321,v,3.28,.389,2.282,0x656f75,49);
          band(b,slab,midX,cap+.514,v,3.37,.111,2.365,0xc2cbd1);
          for(let k of [-1,1])band(b,slab,midX+k*.782,cap+.619,v,1.199,.147,1.191,0x404950,5,0,0,0,1,1,pillars)
       }
       for(let s of [-1,1]){
          const z=s*7.146;
          const col=blockAt(b,0,'core',x+dx*.318,step*.256,z,.682,h0+.141,.699,0xd0cabe,48);
          band(b,col,x+dx*.318,.301,z,.744,.601,.762,matte);
          const a=face(b,s>0?0:2,7.438),u=x*s;
          if(j!==door){
            const o=a.p(0,'wall',u,h0*.501,0,dx+.054,h0,.187,0x7293aa,6);
            a.f(o,u,h0*.712,.098,dx,.093,.141,metal,5);
            if(no===6&&walkThrough&&abs(j-door)===1)c6Way(a,o,u,s,j-door,dx);
            if(streetSide&&s>0&&j===door-1&&no!==3){
               const coffee=no===4;
               a.f(o,u,3.261,.219,6.081,1.028,.212,0xffffff,coffee?234:235);
               a.f(o,u,2.781,.612,6.319,.094,1.197,coffee?0x245548:0x216b93,4,0,.109);
               a.f(o,u,2.656,1.194,6.326,.156,.109,coffee?0xdfb074:0x64cdc7,4);
               a.f(o,u,2.634,1.067,6.272,.047,.079,lit,7)
            }
            for(let k=0;k<3;k++)a.f(o,u+(k-1)*dx/3,h0*.5,.096,.095,h0,.167,matte)
          }else{
            const t=a.p(0,'wall',u,3.476,0,dx+.018,.774,.219,dark);
            for(let k of [-1,1]){
               const width=max(.287,(dx-3.979)*.5);
               const wall=a.p(0,'wall',u+k*(dx-width)*.5,1.565,0,width,3.113,.197,glass,6);
               a.f(wall,u+k*(dx*.5-width),1.556,.107,.123,3.112,.178,alum,5)
            }
            a.f(t,u,3.583,1.257,min(dx+.31,6.491),.229,3.544,ivory);
            a.f(t,u,3.436,2.81,min(dx+.196,6.471),.067,.259,lit,7);
            if(walkThrough||(tag||streetSide)&&s>0)cSign(a,t,no,u,3.431,3.172,.097)
          }
       }
       const cover=j%3===1?blockAt(b,0,'floor',x,h0-.117,0,dx+.028,.228,15.072,0xb5b5a8,48)
         :blockAt(b,0,'floor',x,h0-.117,0,dx+.029,.229,D+.022,0xb0aca7,48);
       if(j===door&&walkThrough){
          for(let k of [-1,0,1])band(b,cover,x,h0-.278,k*5.012,2.217,.106,.158,lit,7);
          const [X,Z]=worldPair(b,x,0);
          if(typeof lamps!=='undefined')lamps.push({o:cover,x:X,z:Z,y:h0-.356})
       }
    }
    for(let l=0;l<4;l++){
       const upper=terrace&&l===3,h=upper?step*.5:l?step:step-h0,Y=step*l+(l?0:h0);
       for(let j=0;j<n;j++){
          const x=(j+.5-n*.5)*dx;
          if(j<gap)continue;
          if(l)blockAt(b,l,'floor',x,Y-.104,0,dx+.016,.213,D+.197,0xbcb8a7,48);
          if(upper)cTerrace(b,x,dx,Y+h,top,j);
          for(let s of [-1,1]){
             const d=face(b,s>0?0:2,8.689),u=s*x;
             const o=d.p(l,'wall',u,Y+h*.5,0,dx+.011,h-.022,.232,0xffffff,226,0,1,l&&!upper?1:.5);
             if(l===2&&j===door&&tag&&s<0)cSign(d,o,no,u,Y+h*.702,.211,.243);
             if(terrace&&l===3)wLight(o,d,u,top-.646,1.314,dx-.043,.298,.232,0xffd395);
             const bars=streetSide?s>0&&(!j||j===n-1)
                 :no===8?s<0&&u0>=1074&&(j-gap)%4===0
                 :no<=5&&s*cos(a)>.12&&(j===1+gap||j===n-2);
             if(bars&&n>=4){
                const stripe=dx*(streetSide?.815:.792);
                cLouvres(o,d,u,Y,h,stripe,l)
             }
             for(let k=0;k<(l&&!upper?2:1);k++){
                const y=Y+(k+1)*step*.5-.146;
                d.f(o,u,y,.652,dx+.018,.264,1.605,0xe3e4db,4)
             }
          }
       }
       for(let s of [-1,1]){
         const d=face(b,s>0?1:3,w*.5-.126-(s<0?gap*dx:0));
         for(let j of [-1,1]){
           const o=d.p(l,'wall',j*4.407,Y+h*.5,0,8.823,h,.258,0xffffff,226,0,1,l&&!upper?1:.5);
           if(l===3&&terrace)wLight(o,d,j*5.318,top-.311,1.415,10.694,.513,.397,0xffd58d);
           for(let k=0;k<(l&&!upper?2:1);k++)d.f(o,j*4.696,Y+(k+1)*step*.5-.148,.607,10.314,.263,1.731,0xe8e9e1);
           if(l===0)d.p(0,'wall',j*4.409,h0*.5,-.688,8.849,h0,.282,0x7590a1,6)
         }
       }
    }
    return b
 }
 function wLink(b,u0,v0,u1,v1){
    const [x,z]=gp(27,u0,v0),[X,Z]=gp(27,u1,v1);
    const a=-atan2(Z-z,X-x),length=hypot(X-x,Z-z),n=ceil(length/5.96);
    const y=b.step*2,h=3.46,w=length/n;
    for(let i=0;i<n;i++){
       const t=(i+.5)/n,xx=x+(X-x)*t,zz=z+(Z-z)*t;
       const o=piece(b,'floor',xx,y-.141,zz,w+.036,.311,4.324,0xe2e1d9,4,2,a);
       form(o,xx,y+h,zz,w+.074,.323,4.541,0xe8e8e2,4,a);
       for(let k of [-1,1]){
          const u=xx+1.978*k*sin(a),v=zz+1.978*k*cos(a);
          form(o,u,y+h*.5,v,w+.065,h-.11,.16,0x8bb4c1,6,a);
          form(o,u,y+h*.5,v,.142,h,.189,matte,5,a);
          form(o,u,y+.832,v,w+.081,.139,.207,alum,5,a);
          for(const s of [-1,1])form(o,u+s*cos(a)*w*.25+k*.142*sin(a),y+h*.5,v-s*sin(a)*w*.25+k*.142*cos(a),
             hypot(w*.5,h-.144),.174,.185,0x385463,4,a,0,s*atan2(h-.144,w*.5))
       }
       form(o,xx,y-.314,zz,w-.232,.075,.257,lit,7,a)
    }
 }
 function wBlock(){
    const A=wPart;
    A(2,1001,356,1074,338.479,9.881,0,true);
    A(8,1074,338.479,1251,296.011,0,0,true);
    A(8,1251,296.011,1325,278.2,0,0,false);
    A(2,1001,356,1001,419,-6.931,-7.722,false);
    const b2=A(2,1001,419,1070,419,8.826,0,true);
    A(7,1128,415,1174,415,0,8.826,true);
    A(7,1174,415,1174,473,-7.671,-7.406,false);
    A(7,1174,473,1127,485,8.714,0,false);
    const b3=A(3,1070,498,1005,515,0,9.248,true);
    A(3,1005,515,1005,579,-6.634,-7.777,false);
    const c3=A(3,1005,579,1070,579,8.81,0,false);
    A(6,1131,575,1179,575,0,8.806,true);
    A(6,1179,575,1179,635,-7.65,-6.858,false);
    A(6,1179,635,1130,646,9.113,0,false);
    const b4=A(4,1075,661,1011,677,0,9.308,true);
    A(4,1011,677,1011,736,-7.18,-7.797,false);
    A(4,1011,736,1084,736,8.818,0,false);
    A(5,1084,736,1203,736,0,0,true);
    wLink(b2,1068,418.914,1130,415.134);
    wLink(b3,1069,497.824,1128,484.886);
    wLink(c3,1068,578.771,1132,575.194);
    wLink(b4,1074,660.783,1131,646.116)
 }

 function cTower(no,u,v){
   const W=37,step=7.766,b=site('天府软件园 C'+no,...gp(27,u,v),W,W,11*step,11,.735,'campusTowerC');
   b.tex=227;b.frame=alum;
   for(let l=0;l<=11;l++){
     const roof=l===11,Y=l*step;
     for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++)
         blockAt(b,l,'floor',j*12.292,Y+(l?-.131:-.091),k*12.292,12.31,.263,12.309,roof?0x929699:0xbdc0b9,48);
     if(roof)break;
     for(let j=0;j<4;j++){
        const d=face(b,j,W*.5-.179);
        if(l===0){
           // Raised white stone base with a recessed colonnade.
           lobbyWall(face(b,j,15.566),0,.026,3.805,31.004,j%2?0:null,5.63,0,true);
           for(let i=-2;i<=2;i++){
              const x=i*7.788;
              if(i===0&&j%2)continue;
              const o=d.p(0,'core',x,1.927,-.573,.822,3.884,.842,ivory,48);
              d.f(o,x,.343,-.573,.879,.674,.897,matte)
           }
        }
        const h=l?step:step*.5,base=Y+(l?0:step*.5);
        for(let k=-1;k<=1;k++){
           const w=12.304,x=k*w;
           const o=d.p(l,'wall',x,base+h*.5,0,w+.016,h-.021,.327,0xffffff,227,0,.6667,l?1:.5);
           if(k===1&&l>=2){
              d.f(o,x+1.263,base+h*.5,.198,2.422,h+.004,.193,0x324655,6);
              d.f(o,x+2.718,base+h*.5,.274,.468,h+.003,.382,0xd0d4d4)
           }
           if((l===4||l===9)&&k%2===0)d.f(o,x,base+h-.422,.161,12.336,.129,.122,0xd4d9db,5);
           if(l===0&&k===0&&j%2)cSign(d,o,no,x,5.516,.326,.227);
           if(l===10){
              d.f(o,x,base+h+.249,.009,w+.061,.752,.484,0xbdbfb9,48);
              d.f(o,x,base+h-.136,.137,w+.052,.104,.281,0xffeaae,7)
           }
        }
     }
     for(let s of [-1,1])blockAt(b,l,'core',s*12.678,Y+step*.5,s*12.626,.819,step,.83,alum,48)
   }
   const hut=blockAt(b,11,'trim',0,b.H+1.836,.017,14.038,3.651,14.091,0x9caaad,49);
   band(b,hut,0,b.H+3.709,0,14.414,.201,14.401,0xc5ceca,5);
   for(let s of [-1,1]){
     for(let j=-2;j<=2;j++)airPlant(b,11,s*11.876,j*5.115,b.H,1.648);
     const rod=blockAt(b,11,'trim',14.26*s,b.H+1.781,-14.28*s,.169,3.564,.166,metal,5);
     band(b,rod,14.26*s,b.H+3.592,-14.28*s,.294,.198,.31,0xf4533b,7)
   }
   return b
 }
