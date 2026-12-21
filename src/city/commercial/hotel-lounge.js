function xidunKerb(){
 // three slim flagsticks on a stone plinth across from the entrance
 const [x,z]=gp(35,863,269);
 const u=piece(null,'bench',x,.22,z,1.967,.441,9.765,0x9b9e96,48);
 form(u,x,.438,z,1.773,.102,9.588,0x485253,48);
 for(let i=-1;i<=1;i++){
    const Z=z+3.33*i,m=i===0?12.25:11.48;
    const p=piece(null,'pole',x,m*.5,Z,.152,m,.151,0xe7e4e4,4);
    form(p,x,.79,Z,.298,.719,.298,0x737576,5);form(p,x,m+.081,Z,.268,.243,.275,0xefc050,4);
    for(let j=0;j<8;j++){
       const t=j*.859+i*.74,dx=.261*sin(t),rx=.093*cos(t);
       form(p,x+dx,m-1.11+.082*cos(t),Z-.19-.363*j,.054,1.562,.442,i===0?0xc52622:i<0?0x194b8a:0xeead3d,4,-.476*cos(t),rx,0);
       if(j<3&&i===0)form(p,x+dx+.041,m-.741-.051*j,Z-.191-.363*j,.054,j===0?.302:.135,.129,0xf6cf4c,7,-.476*cos(t),rx,0);
       if(i!==0)form(p,x+dx+.035,m-1.454+.088*cos(t),Z-.19-.363*j,.049,.181,.45,0xf0efed,4,-.476*cos(t),rx,0)
    }
 }
 for(let i=0;i<2;i++)for(let j=0;j<4;j++){
    const [a,c]=gp(35,859,286+(i?1:-1)*(6.72+j*2.734));
    const p=piece(null,'pole',a,.417,c,.171,.835,.181,0x32404d,5);
    form(p,a,.796,c,.186,.069,.193,0xffda94,7);
    form(p,a,.146,c,.231,.292,.225,0xaab2b5,4)
 }
}

function hotelCars(){
 for(const [u,v,a,c,style] of [[851.83,274.283,.072,0x449162,1],[849.435,312.981,3.089,0x263445,0]]){
    const [cx,cz]=gp(35,u,v);
    const [x,z]=openParking(cx,cz,a,style);
    if(Number.isFinite(x)&&hypot(x-cx,z-cz)<2.137)addCar(x,z,a,c,style,false,style===1)
 }
}

function xtLounge(b){
 const gold=0xb08758,warm=0xffd39a,ivory=0xd2c7b1;
 for(let sign of [-1,1]){
    const face=TianfuSky.ribbonSide(b,sign<0?[-6,-20.364]:[16.43,6.41],sign<0?[16.43,-6.41]:[-6,20.364]);
    const rear=TianfuSky.ribbonSide(b,[-5.82,sign*9+8.93],[-5.82,sign*9-8.93]);
    for(let f of [face,rear]){
       const N=f===face?6:4;
       for(let i=0;i<N;i++){
          const w=f.len/N,u=w*(i-(N-1)*.5),open=f===face&&i===1;
          const p=f.put(1,'wall',u,7.993,0,w+.011,5.301,.259,0xfff1d7,185,.57,.53);
          f.trim(p,u,5.821,.152,w,.695,.324,0x62503c);
          f.light(p,u,5.593,.295,w,.101,.177,0xfcebcc,0xffdd99);
          f.trim(p,u-w*.5+.056,7.571,0,.196,4.422,.384,gold);
          if(open){arcadeDoor(f,0,u,w,5.435,0,gold,0xffe576,0,true);continue}
          const a=f.put(0,'wall',u,2.701,0,w+.01,5.403,.288,ivory,48);
          f.trim(a,u,.297,0,w,.597,.387,0x534542);
          for(let j=0;j<5;j++)f.trim(a,u+w*(j*.2-.416),2.702,.08,.062,5.38,.295,gold);
          if(i%2===0){
             f.trim(a,u,2.232,.227,w*.298,2.693,.217,0x7d5d42);
             f.light(a,u,2.41,.331,w*.107,1.823,.15,0xffdb9d,0xffdb9a)
          }
       }
    }
    // Two walnut banquettes and a marble side table.
    for(let j=0;j<2;j++){
       const x=5.13+j*3.633,z=sign*(8.21-j*1.714);
       const o=blockAt(b,0,'bench',x,.302,z,2.686,.525,.824,0x5b4131,4,-.348*sign);
       addOutdoorSeat(o,-.348*sign+(sign>0?PI:0),'酒店沙发',.128).sofa=true;
       band(b,o,x,.586,z,2.682,.212,.872,0xc69b69,4,-.348*sign);
       band(b,o,x+.149,.814,z+sign*.352,2.657,.714,.244,0xb98955,4,-.348*sign);
       band(b,o,x-.363,.384,z-sign*1.117,1.126,.147,.683,0xe0cfaa,48,-.348*sign);
       band(b,o,x-.363,.16,z-sign*1.117,.824,.321,.43,0x694631,4,-.348*sign)
    }
    for(let s=0;s<3;s++){
       const x=6.2-s*4.111,z=sign*(6.794+s*2.258);
       const core=blockAt(b,0,'trim',x,3.171,z,.867,6.343,.867,0xb69c82,48,0,1,1,1,pillars);
       band(b,core,x,.236,z,1.284,.472,1.284,0x875d3e,4,0,0,0,1,1,pillars);
       band(b,core,x,5.426,z,1.174,.214,1.17,warm,7,0,0,0,1,1,pillars);
       band(b,core,x,6.481,z,4.487,.384,6.1,0xd7cbb8,48,-.427*sign);
       band(b,core,x,6.24,z,4.421,.057,5.74,0xd3bea0,48,-.427*sign);
       for(let i=-1;i<=1;i++){
          band(b,core,x+i*.833,6.154,z-.777*sign,.106,.137,3.796,0xffeacd,7,-.427*sign)
       }
    }
 }
 const top=blockAt(b,1,'wall',-5.82,7.914,0,.296,8.531,.757,0x967551,48);
 for(let s of [-1,1]){
   triPanel(b,top,[-5.8,9.831,s*19.6],[-5.8,12.613,0],[-5.8,9.56,0],0x7d6854,48);
   longBeam(b,top,-5.8,9.831,s*19.6,-5.8,12.613,0,.295,0xddcea6)
 }
}
