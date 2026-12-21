 const newHouse=(name,u,v,w,d,h,n=1,a=0)=>{
    let b=site(name,...P(u,v),w,d,h,n,a,'parkGX');b.frame=0x5a696d;b.tex=183;
    return b
 };
 const local=(b,x,z)=>worldPair(b,x,z);
 const outdoorStop=(title,kind,o,x,y,z,a,reach=2.22,extra={})=>{
    const p={title,kind,x,z,y,o,a,reach,...extra};
    guiStops.push(p);return p
 };
 const block=(b,l,kind,x,y,z,w,h,d,col,t=4,a=0)=>blockAt(b,l,kind,x,y,z,w,h,d,col,t,a);
 const panel=(b,o,x,y,z,w,h,d,c,t=4,a=0,rx=0,rz=0)=>band(b,o,x,y,z,w,h,d,c,t,a,rx,rz);
 const simple=(u,v,w,d,h,c,t=4,a=0)=>stake(gx(48,u),h*.5,gz(48,v),w,h,d,c,t,a);
 // Sport fields, regulation-height rims, painted keys and an open ribbed roof.
 const sport=()=>{
    const [sx,sz]=P(1774,713),co=cos(align),si=sin(align);
    const point=(u,v)=>[sx+u*co+v*si,sz-u*si+v*co],pole=(u,y,v,w,h,d,c)=>{const [x,z]=point(u,v);return stake(x,y,z,w,h,d,c,4,align)};
    const tube=(o,u,y,v,w,h,d,c,a=0,r=0)=>{const [x,z]=point(u,v);append(o,x,y,z,w,h,d,c,4,align,a,r)};
    for(let s of [-1,1]){
       const base=38*s,[x,z]=point(base,0),poles=[-1,1].map(k=>pole(base,1.22,k*3.66,.122,2.44,.122,white));
       tube(poles[0],base,2.441,0,.117,.115,7.441,white);
       for(let j=0;j<2;j++){
          const p=poles[j],side=j?1:-1;
          tube(p,base+s*.77,.08,3.66*side,1.58,.091,.093,white);
          tube(p,base+s*.75,1.223,3.66*side,.089,2.842,.091,white,0,s*.55);
          for(let k=0;k<5;k++)tube(p,base+s*.765,1.218,(.31+k*.716)*side,.022,2.818,.016,0xa6bcaa,0,s*.553)
       }
       for(let k=1;k<6;k++)tube(poles[0],base+s*(1.54-.252*k),.404*k,0,.017,.019,7.263,0xc5d0c5);
       if(typeof guiGoalEnds!=='undefined')guiGoalEnds.push({x,z,s,poles});
       for(let k of [-1,1]){
          const flag=pole(38.37*s,.768,21.86*k,.072,1.538,.074,white);
          tube(flag,(38.37+.207)*s,1.347,21.86*k,.436,.304,.081,k<0?0xe04a31:0xf8c148);
          const mast=pole(40.8*s,4.655,23.553*k,.242,9.31,.246,iron);
          for(let j=0;j<3;j++){
             tube(mast,40.8*s,9.274,23.55*k+j*.728-.728,.265,.48,.667,coal);
             const [x,z]=point(40.8*s-.15*s,23.55*k+j*.728-.728);
             append(mast,x,9.275,z,.048,.393,.536,0xfff0d5,7,align)
          }
       }
       // Two small grandstands with a gate in the centre.
       for(let row=0;row<3;row++){
          const v=25.626+row*.91,u=13.797*s,H=.31+row*.313;
          for(let j=0;j<18;j++){
             const X=u+j*.736-6.251,[U,V]=point(X,v),plinth=anchor(null,'bench',U,H*.5,V,.531,H,.531,0x9b9a91);
             tube(plinth,X,H*.5,v,.706,H,.769,0x9b9a91);
             tube(plinth,X,H+.128,v,.559,.199,.518,(j+row)%7===5?0xf4d373:0x336a80);
             tube(plinth,X,H+.39,v+.213,.559,.46,.092,(j+row)%7===5?0xf4b853:0x338295,-.139)
          }
       }
       for(let i=-6;i<=6;i++){
          if(i===0)continue;
          const n=pole(42.181*s,2.03,3.298*i,.119,4.069,.105,0x346955);
          if(i!==-1&&i!==6)for(let y of [.41,2.37,3.94])tube(n,42.181*s,y,3.298*i+1.649,.049,.054,3.295,0x4e8a62)
       }
    }
    const b=newHouse('桂溪运动馆',1856,652,63.34,38.53,12.47,1,align);
    b.tex=182;b.storeys=1;
    const roof=(v)=>12.15-3.616*(v/18.5)**2;
    for(let k=0;k<=8;k++){
       const x=(k-4)*7.773;
       for(let sign of [-1,1]){
          const p=block(b,0,'core',x,4.306,sign*18.5,.469,8.612,.51,iron);
          panel(b,p,x,.629,sign*18.5,.618,1.258,.629,0x316074);
          panel(b,p,x,8.16,sign*17.47,.327,.352,3.201,0x455f61,4,0,-sign*.326);
          if(k<8){
             panel(b,p,x+3.88,8.737,sign*18.7,7.78,.855,.62,white);
             panel(b,p,x+3.88,8.472,sign*19.043,7.78,.152,.191,0x167c8b);
             if(k!==3&&k!==4){
                const seat=block(b,0,'bench',x+3.88,.237,sign*17.368,5.79,.476,.47,0x497385);
                panel(b,seat,x+3.88,.653,sign*17.589,5.79,.518,.112,0x669199)
             }
          }
       }
       if(k===8)continue;
       for(let j=-4;j<4;j++){
          const v0=j*4.73,v1=(j+1)*4.73,v=(v0+v1)*.5,y0=roof(v0),y1=roof(v1),Y=(y0+y1)*.5;
          const [A,B]=local(b,x+3.884,v);
          const p=anchor(b,'floor',A,Y-.09,B,7.84*co+4.737*si,.324,7.84*si+4.737*co,0x318692);
          const theta=Math.atan2(y0-y1,4.73),len=hypot(y1-y0,4.73);
          panel(b,p,x+3.884,Y,v,7.856,.316,len+.241,k===0||k===7?0xdfe9e4:j%2?0x299faa:0x2ba6b4,4,0,theta);
          panel(b,p,x,Y+.186,v,k%2?.132:.429,.128,len+.082,white,4,0,theta);
          if(k===7)panel(b,p,x+7.77,Y+.186,v,.389,.161,len+.13,white,4,0,theta);
          if(j%2===0&&k%2===0)panel(b,p,x+3.8,Y-.196,v,4.65,.115,.171,0xf9f2ce,7)
       }
    }
    boardAt(b,0,0,7.78,19.15,7.9,1.65,111);
    const c={x:b.x,z:b.z,title:'桂溪运动馆',orange:0,high:0,hoops:[]};
    if(typeof attachHoop==='function'&&typeof extraCourts!=='undefined'){
       c.hoops=[attachHoop(c,-1),attachHoop(c,1)];
       extraCourts.push(c)
    }
    for(let [u,v] of tennis){
       const [x,z]=P(u,v),green=0x275751,net=[];
       for(let s of [-1,1]){
          const t=stake(x+5.794*s,.576,z,.125,1.15,.134,white);
          const section=anchor(null,'guardrail',x+2.88*s,.575,z,5.77,.936,.068,0x2b363e);
          section.fracture='metal';section.lowSolid=true;
          net.push(t,section);
          append(section,x+2.88*s,.996,z,5.77,.069,.062,white);
          for(let j=0;j<6;j++){
             append(section,x+2.88*s,.157+j*.14,z,5.77,.025,.027,0x2b363e);
             append(section,x+(j+.5)*.956*s,.527,z,.026,.887,.023,0x37515d)
          }
          for(let k of [-1,1]){
             const side=x+k*7.96,front=z+s*15.98;
             const post=stake(side,1.716,front,.119,3.432,.131,green);
             append(post,x+k*4.72,3.369,front,6.46,.103,.083,green);
             append(post,x+k*4.72,.56,front,6.46,1.088,.068,0x327b68)
          }
       }
       Tennis.add(x,z,0,u>1000?'桂溪东园':'桂溪西园',net)
    }
    // Two public tables on the east lawn. Keep player and bat on their own
    // approach strip so breaking one net never disables its neighbour.
    for(const side of [-1,1]){
       const [x,z]=P(1609+side*3.47,868);
       const o=Scenery.furniture(anchor(null,'ping',x,.403,z,1.558,.797,2.744,0x095e8d),'metal');
       const put=(a,y,b,w,h,d,color,t=4,rot=0,B=street)=>append(o,x+a,y,z+b,w,h,d,color,t,rot,0,0,B);
       put(0,.721,0,1.535,.088,2.734,0x125e97);
       for(let i of [-1,1]){
          for(let j of [-1,1]){
             put(i*.6,.35,j*.977,.073,.7,.073,iron);
             put(i*.6,.072,j*.977,.167,.098,.167,coal)
          }
          put(i*.75,.767,0,.02,.01,2.72,white);put(0,.767,i*1.356,1.54,.011,.021,white);
          put(i*.78,.81,0,.041,.26,.057,coal);
          put(i*.257,.805,i*.98,.186,.043,.209,i>0?0xf05947:0x152333);
          put(i*.257,.805,i*1.167,.068,.047,.168,cedar,51)
       }
       put(0,.767,0,.012,.01,2.74,white);
       put(0,.848,0,1.547,.144,.029,0x213441);put(0,.919,0,1.58,.017,.032,white);
       put(.114,.811,.783,.077,.077,.077,0xffdc84,7,0,greens);
       outdoorStop('桂溪东园 · 乒乓球 '+(side>0?'2':'1'),'ping',o,x,.87,z,0,3.17,{px:x,pz:z+2.356})
    }
 };
 sport();
