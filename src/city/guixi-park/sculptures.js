 // Small take-away bikes at both sides of the cross-avenue bridge.
 // The stock models face their take-off direction. They swap for a rideable bicycle on E.
 const bike=(u,v,a,yellow)=>{
    const [x,z]=P(u,v),tint=yellow?0xffb634:0x1aced3,frame=0x2c3840,heading=a+(yellow?PI:0);
    const o=anchor(null,'bench',x,.558,z,1.817*abs(cos(a))+.547*abs(sin(a)),1.117,1.817*abs(sin(a))+.547*abs(cos(a)),tint);
    const line=(u1,y1,u2,y2,sz,c,depth=sz,dz=0,tex=4)=>{
       const s=(u1+u2)*.5,d=dz,dx=u2-u1,dy=y2-y1;
       form(o,x+s*cos(heading)+d*sin(heading),(y1+y2)*.5,z-s*sin(heading)+d*cos(heading),hypot(dx,dy)+sz*.31,sz,depth,c,tex,heading,0,atan2(dy,dx))
    };
    for(let k of [-1,1]){
       const X=k*.533;
       for(let i=0;i<10;i++){
          const v0=i*TAU*.1,v1=v0+TAU*.1,U=X+.33*cos(v0),Y=.349+.329*sin(v0);
          line(U,Y,X+.33*cos(v1),.349+.329*sin(v1),.049,frame,.073);
          if(!(i%2))line(U,Y,X,.35,.016,tint,.037)
       }
    }
    line(-.533,.34,.116,.319,.046,tint);
    line(-.533,.34,-.245,.734,.04,tint);
    line(.045,.317,-.273,.819,.061,tint);
    line(-.386,.846,-.14,.846,.085,frame,.178);
    line(.533,.354,.368,1.091,.046,tint);
    line(-.012,.366,.396,.798,.096,tint);
    line(.357,1.073,.422,1.099,.046,frame,.55);
    line(.531,.792,.847,.792,.077,frame,.396);
    line(.526,.892,.85,.892,.103,tint,.368);
    line(.234,.496,.398,.696,.031,opal,.079);
    line(-.104,.319,.113,.319,.072,frame,.244);
    const px=x+sin(a)*1.563,pz=z+cos(a)*1.563;
    outdoorStop(yellow?'蜂蜜单车 · 天府绿道':'青柠单车 · 天府绿道','bike',o,x,.939,z,a,2.126,{px,pz})
 };
 for(let [u,v,a] of [[826,579,.339],[1262,593,PI+.169]]){
    for(let s of [-1,1])bike(u+s*3.18*cos(a),v-s*3.18*sin(a),a,s===-1)
 }
 const panda=()=>{
    const b=newHouse('竹林小憩',848,688,8.82,6.18,9.03,1,-2.798),snow=0xf2eee4,ink=0x24323d,rose=0xe78478;
    const plinth=block(b,0,'core',0,.218,0,8.288,.437,6.131,0xb3a38d,48);
    panel(b,plinth,0,.46,0,8.581,.173,6.314,0x748442,52);
    panel(b,plinth,0,.381,3.129,8.453,.043,.076,0xffd594,7);
    const body=block(b,0,'core',0,2.36,-.281,4.72,3.632,3.772,snow);
    panel(b,body,0,3.997,-.281,4.645,.941,3.832,ink);
    panel(b,body,0,2.144,1.463,3.254,2.459,.712,snow);
    panel(b,body,0,1.384,-2.221,1.104,1.018,1.264,snow);
    const head=block(b,0,'core',0,5.936,.101,5.331,2.958,3.942,snow);
    panel(b,head,0,7.486,.047,4.304,.673,3.248,snow);
    panel(b,head,0,4.454,.095,3.964,.608,3.011,snow);
    panel(b,head,0,5.469,2.099,2.413,1.413,.606,0xfff8ed);
    panel(b,head,0,5.736,2.467,.821,.426,.19,ink);
    panel(b,head,0,5.337,2.448,.103,.411,.168,ink);
    for(let s of [-1,1]){
       const ear=block(b,0,'wall',2.31*s,8.118,.758,1.573,1.476,1.367,ink);
       panel(b,ear,2.28*s,8.264,1.468,.931,.811,.172,0x434451);
       panel(b,ear,2.31*s,8.817,.758,.93,.405,1.054,ink);
       panel(b,head,s*1.497,6.186,2.067,1.322,1.468,.409,ink,4,0,0,-s*.345);
       panel(b,head,s*1.251,6.253,2.292,.428,.516,.105,0x121f23);
       panel(b,head,s*1.174,6.378,2.359,.258,.287,.052,white);
       panel(b,head,s*2.067,5.341,2.098,.659,.258,.108,rose);
       panel(b,head,s*.241,5.169,2.432,.501,.081,.153,ink,4,0,0,s*.251);
       const foot=block(b,0,'wall',s*1.961,1.337,1.483,2.078,1.646,2.226,ink);
       panel(b,foot,s*1.908,1.207,2.623,.911,.618,.143,0x66616a);
       for(let m=-1;m<=1;m++)panel(b,foot,s*1.916+m*.406,1.775,2.621,.264,.266,.114,0x928384)
    }
    const paw=block(b,0,'wall',-2.269,3.194,1.07,1.647,1.508,1.658,ink);
    longBeam(b,paw,-2.426,3.551,.491,-.722,3.189,2.333,1.056,ink);
    longBeam(b,paw,-.243,2.407,2.563,-2.417,4.037,2.912,.157,0x89bc42);
    for(let n=0;n<3;n++)panel(b,paw,-2.217+.83*n,3.927-.601*n,2.958-.132*n,.739,.135,.386,0x709a36,52,-.353,0,n%2?1.376:.273);
    const wave=block(b,0,'wall',3.159,4.397,.841,1.309,1.712,1.423,ink);
    longBeam(b,wave,2.112,3.378,.017,3.251,4.294,.863,1.105,ink);
    panel(b,wave,3.202,4.667,1.54,.811,.757,.239,0x80696c);
    for(let m=-1;m<=1;m++)panel(b,wave,3.173+m*.397,5.171,1.551,.24,.259,.113,rose);
    for(let [s,H,a,z] of [[-3.62,7.71,-.117,-1.627],[-3.866,6.21,.19,-.697],[3.718,6.13,.096,-1.531]]){
       const o=block(b,0,'wall',s,H*.5,z,.226,H,.217,0x558235);
       for(let j=1;j<H;j++){
          const x=s+j*a;
          panel(b,o,x,j,z,.346,1.17,.352,0x77a74b,51,0,0,-a);
          panel(b,o,x+a*.47,j+.479,z,.392,.127,.374,0xb0c766);
          if(j>H-3)for(let k of [-1,1]){
             panel(b,o,x+k*.514,j+.329,z,1.391,.251,.734,0x43744c,52,.247,0,k*.619)
          }
       }
    }
    boardAt(b,0,0,.47,3.167,3.24,.798,111)
 };
 panda();
 const sculpture=(u,v,a,id)=>{
    const [x,z]=P(u,v),colors=[0xa55c30,0xb3b7ad,0xd84832,0xd79631,0x13857a],w=[6.8,5.8,5.5,3.55][id];
    const b=newHouse(['双弧 · 阳光草坪','跳跃','携手','绿道里程环'][id],u,v,id===0?10.49:w,2.27,[10.66,7.06,7.06,3.927][id],1,a);
    b.kind='landmark';
    const base=block(b,0,'core',0,.291,0,w,.582,2.062,0xb8ab90,48);
    let o=base;
    const f=(u,y,v,W,h,d,c,rz=0,t=4)=>{
       if(y>.758&&t!==7){
          const span=abs(W*cos(rz))+abs(h*sin(rz)),high=abs(h*cos(rz))+abs(W*sin(rz));
          o=anchor(b,'trim',x+u*cos(a)+v*sin(a),y,z-u*sin(a)+v*cos(a),span*abs(cos(a))+d*abs(sin(a)),high,d*abs(cos(a))+span*abs(sin(a)),c)
       }
       form(y>.758?o:base,x+u*cos(a)+v*sin(a),y,z-u*sin(a)+v*cos(a),W,h,d,c,t,a,0,rz)
    };
    f(0,.572,0,w+.217,.131,2.229,0xd7c9b2);
    f(0,.329,1.08,w-.224,.073,.143,0xffe39b,0,7);
    if(id===0){
       // Split, tapering metal ring over the east lawn. The negative space
       // remains open so the sky and pavilion can be seen through its centre.
       for(let s of [-1,1])for(let j=0;j<25;j++){
          let A=.047+(j+.5)*(PI-.094)/25,R=4.59,th=.487+.77*sin(A*.93),U=s*R*sin(A),Y=5.683-R*cos(A),turn=s*A;
          f(U,Y,0,.74,th,1.237,colors[s>0?1:0],turn);
          f(U,Y,.622,.722,th*.623,.069,s>0?0xd0cfc5:0xbb6935,turn);
          if(j%3)f(U,Y,.681,.748,.044,.047,s>0?0xd4e1d9:0xffbd65,turn,7)
       }
       for(let s of [-1,1])f(.56*s,.738,0,1.087,.361,.924,iron)
    }else if(id===3){
       for(let j=0;j<36;j++){
          const a=j*TAU/36,r=1.392;
          f(r*sin(a),2.324-r*cos(a),.116*sin(a*3),.375,.281,.377,j%4?0xebad44:0xffce6d,a);
          if(!(j%3))f(r*sin(a),2.324-r*cos(a),.223,.092,.149,.362,0xffdf88,a,7)
       }
       f(0,.752,0,.623,.297,.372,coal);
       for(let s of [-1,1])f(1.355*s,.927,0,.109,1.01,.163,bronze,s*1.051)
    }else{
       for(let s of [-1,1])for(let j=0;j<12;j++){
          let t=j/11,a=t*3.746,d=s===1?.39:-.392;
          f(s*(2.032-1.769*sin(a)),.799+t*5.555,d+.208*sin(a),1.178,.477,.553,colors[id===1?(s>0?3:2):(s>0?4:1)],-s*.937*cos(a));
          if(j===11)f(s*1.178,6.516,d-.067,1.078,1.078,1.071,id===1?0xc6492a:0xb9bca7,.454)
       }
    }
 };
 sculpture(1620,925,1.175,0);sculpture(573,937,-.789,1);
 sculpture(2074,581,-.21,2);sculpture(869,593,.41,3);
