 // Two different public pavilions use the same 3 m structural grid. The
 // visitor stop has a sheltered, open-front room rather than a sealed shell.
 const restHouse=(eastEnd)=>{
    const b=eastEnd?newHouse('桂溪绿道驿站',1431,682,20,39,8.69,2,.53):
        newHouse('赛事名城展示中心',209,676,39.6,18.5,9.2,2,-.563);
    const w=b.w*.5,D=b.d*.5,t=4.15,cream=0xeae3d4,ink=0x2c4047,brick=0xab503d;
    b.tex=eastEnd?6:66;b.frame=cream;
    for(let j=0;j<2;j++){
       const y=j*t,X=w-(j||eastEnd?0:1.16),Z=D-(j?1.164:0),L=j?4.04:t;
       for(let side of [-1,1]){
          const Z0=side*(Z-(eastEnd&&side>0?(j?3.25:8.764):0)),n=ceil(X/1.746),W=2*X/n;
          for(let i=0;i<n;i++){
             const x=W*(i+.5)-X,bay=eastEnd&&j===0&&side>0;
             const f=block(b,j,'wall',x,y+L*.5,Z0,W-.069,L-.084,.303,bay?cream:0xffffff,bay?4:b.tex);
             panel(b,f,x-W*.5,y+L*.5,Z0,.132,L,.48,ink);
             panel(b,f,x,y+(j?.289:2.77),Z0,W,.116,.38,ink);
             if(j&&!eastEnd&&i>5&&i<10){
                panel(b,f,x,y+L*.5,Z0+.24*side,1.07,L+.279,.28,0xe78434,4,0,0,-.31);
                panel(b,f,x+.42,y+L*.5,Z0+.426*side,.069,L+.174,.038,0xffca68,7,0,0,-.31)
             }
          }
          const n2=ceil(2*Z/3.1),d=2*Z/n2;
          for(let i=0;i<n2;i++){
             const z=d*(i+.5)-Z,c=eastEnd&&i%4===0;
             const q=block(b,j,i%3?'wall':'core',X*side,y+L*.5,z,.419,L+.061,d+.046,c?cream:0xffffff,c?4:b.tex);
             panel(b,q,(X+.238)*side,y+L*.5,z+d*.5,.157,L,.124,ink);
             if(i%2===0||!eastEnd)panel(b,q,(X+.219)*side,y+L*.5,z,.516,L+.018,.375,white)
          }
          for(let k of [-1,1]){
             const p=block(b,j,'core',X*side,y+L*.5,k*Z,.543,L,.565,cream);
             panel(b,p,(X+.371)*side,y+L*.5,k*Z,.072,L-.099,.164,0xffda94,7)
          }
       }
       // Several short slabs per floor keep the diagonal collision bounds tight.
       const nx=ceil(2*w/5),nz=ceil(2*D/5),dw=2*w/nx,dd=2*D/nz;
       for(let i=0;i<nx;i++)for(let k=0;k<nz;k++){
          const x=dw*(i+.5)-w,z=dd*(k+.5)-D;
          const f=block(b,j,'floor',x,y+t-.071,z,dw+.045,.256,dd+.047,j?cream:0x9d9f98,48);
          if(k===0||k===nz-1){
             const sign=k?1:-1;
             panel(b,f,x,y+t-.079,sign*(D+.372),dw+.05,.558,.979,cream);
             panel(b,f,x,y+t-.251,sign*(D+.87),dw+.035,.067,.044,0xffd99d,7)
          }
          if(i===0||i===nx-1)panel(b,f,(w+.271)*(i?1:-1),y+t-.067,z,.78,.547,dd+.021,cream)
       }
    }
    if(eastEnd){
       // Light stone fascia, a curved roof lip, glazed rail, an original
       // heart-shaped outdoor graphic and the public drinks/books nook.
       for(let i=0;i<15;i++){
          const x=(i-7)*1.423,y=8.872-.48*cos(.254*i),dy=.086*sin(.254*i);
          let o=block(b,1,'trim',x,y,D-3.18,1.488,.399,9.82,white);
          panel(b,o,x,y-.191,D+1.726,1.497,.087,.076,0xffdda3,7,0,0,dy);
          panel(b,o,x,t+.564,D-.124,1.392,.937,.086,0x63929f,6);
          panel(b,o,x,t+1.068,D-.118,1.452,.089,.117,white);
          panel(b,o,x+.697,t+.56,D-.114,.063,1.098,.079,iron)
       }
       for(let s of [-1,1]){
          const p=block(b,0,'core',s*6.95,2,D-.177,.412,4,.463,ink);
          panel(b,p,s*6.95,2,D+.074,.248,3.939,.071,cedar,51);
          for(let j=0;j<3;j++){
             let x=(7.683+j*.582)*s;
             panel(b,p,x,1.995,D-.156,.247,4.09,.353,0x674537,51)
          }
       }
       boardAt(b,0,0,4.223,D+1.124,6.23,1.275,111);
       const batten=block(b,0,'trim',0,3.825,D-4.167,19,.139,8.263,0x393434);
       for(let i=-17;i<=17;i++)panel(b,batten,.532*i,3.701,D-4.167,.112,.15,8.287,0x654435,51);
       for(let i=-2;i<=2;i++)panel(b,batten,i*3.192+.126,3.595,D-4.102,.077,.046,4.745,0xfff2ce,7);
       const floor=block(b,0,'floor',0,.012,D-3.858,17.87,.086,8.604,0x8b8b8a,48);
       for(let i=-4;i<=4;i++)panel(b,floor,i*1.906,.061,D-4,.021,.012,8.313,0xc6c4bb);
       for(let i=0;i<=4;i++)panel(b,floor,0,.061,D-i*2,17.462,.012,.025,0xc6c4bb);
       // Keep the central aisle and entry free; all drinks belong to the
       // destructible machine so losing it also removes its interaction.
       const x=-1.32,z=D-7.686;
       const o=block(b,0,'bench',x,1.169,z,1.723,2.197,1.097,cream),[a,bz]=local(b,x,z+.579),[px,pz]=local(b,x,z+2.419);
       panel(b,o,x-.139,1.479,z+.55,1.237,1.229,.062,ink);
       panel(b,o,x-.139,2.125,z+.615,1.247,.062,.083,0xfff2cc,7);
       for(let i=0;i<7;i++)for(let j=0;j<4;j++){
          let xx=x-.655+.173*i,y=1.066+.279*j;
          panel(b,o,xx,y,z+.643,.135,.221,.127,[0x6ec0bf,0xdf9c42,0xb3473a,0x54815c][(i+j*3)%4]);
          panel(b,o,xx,y+.034,z+.717,.137,.043,.03,opal)
       }
       panel(b,o,x+.641,1.405,z+.566,.234,.406,.09,0x80d7d0,7);
       panel(b,o,x,.485,z+.571,.962,.248,.083,0x191d22);
       outdoorStop('桂溪驿站 · 自助饮料','vending',o,a,1.346,bz,b.rot,2.54,{b,px,pz});
       const shelf=block(b,0,'bench',3.434,1.261,D-7.82,3.945,2.48,.5,bronze,51);
       for(let i=0;i<4;i++){
          panel(b,shelf,3.434,.532+.458*i,D-7.428,3.922,.103,.407,cedar,51);
          for(let j=0;j<15;j++)panel(b,shelf,1.824+j*.223,.737+.458*i,D-7.409,.183,.25+.02*((i*j)%4),.245,[0xb44838,0x35767a,0xa28043,0x6a7d3d][(j+2*i)%4])
       }
       for(let X of [-4.097,3.25]){
          const q=block(b,0,'bench',X,.443,D-3.461,2.497,.785,1.143,0x53392f,51);
          panel(b,q,X,.846,D-3.461,2.71,.092,1.261,0x7a5940,51);
          panel(b,q,X,.968,D-3.461,.173,.204,.177,white);panel(b,q,X,1.167,D-3.461,.319,.261,.313,0x477348,52);
          for(let j of [-1,1]){
             const U=X+j*.726,V=D-2.161,o=block(b,0,'bench',U,.294,V,.627,.47,.631,0x8b6752,51);
             panel(b,o,U,.763,V+.271,.65,.595,.124,0x90573f,51);
             panel(b,o,U,.556,V,.671,.092,.655,opal)
          }
       }
       const heart=block(b,0,'trim',7.446,.372,D+2.011,4.824,.744,1.195,0x9d8673,48);
       const trace=[[0,.795],[1.402,2.228],[2.037,3.107],[2.082,3.889],[1.784,4.458],[1.257,4.706],[.568,4.582],[0,3.962]];
       for(let s of [-1,1])for(let i=1;i<trace.length;i++){
          const [x0,y0]=trace[i-1],[x1,y1]=trace[i];
          for(let [scale,hue,th] of [[1,0xc33230,.361],[.575,0xff6545,.163]]){
             const pt=(dx,y)=>[7.446+s*dx*scale,2.792+scale*(y-2.792),D+2.014];
             longBeam(b,heart,...pt(x0,y0),...pt(x1,y1),th,hue)
          }
       }
       longBeam(b,heart,7.446,.672,D+2.014,7.446,1.696,D+2.014,.166,brick)
    }else{
       for(let side of [-1,1]){
          for(let s of [-1,1]){
             const X=s*1.764,Y=1.794,Z=side*(D+.371);
             const door=block(b,0,'trim',X,Y,Z,3.39,3.584,.241,0x2d5c69,6);
             panel(b,door,X,Y,Z+side*.156,.115,3.602,.151,iron);
             panel(b,door,X,3.02,Z+side*.156,3.426,.116,.151,iron);
             panel(b,door,X+1.618*s,Y,Z+side*.156,.221,3.644,.19,white);
             for(let r of [-1,1])panel(b,door,X+.16*r,1.569,Z+side*.279,.069,1.039,.095,opal)
          }
          boardAt(b,1,0,6.382,side*(D+.586),9.998,2.103,442,side>0?0:PI);
          for(let j=-2;j<=2;j++){
             const X=j*8,gate=block(b,0,'core',X,2.057,side*(D+1.078),.535,4.114,.591,cream);
             longBeam(b,gate,X,1.95,side*(D+1.078),X+side*.889,4.33,side*(D+2.736),.269,cream);
             panel(b,gate,X,4.31,side*(D+1.163),8.216,.273,3.578,cream);
             panel(b,gate,X,4.137,side*(D+2.808),8.185,.083,.144,0xffebbd,7);
             panel(b,gate,X,8.581+cos(j)*.282,side*D*.67,8.239,.638,D+.476,white)
          }
       }
    }
 };
 restHouse(false);restHouse(true);
 // Low timber-clad concessions on the southern greenway. These intentionally
 // do not imply that any named shop is a real operator in this park.
 for(let [i,[u,v,W,D,a,id]] of stalls.entries()){
    const w=W*R*.47,d=D*R*.46,t=4.11,k=i%3;
    const col=[0x477661,0x853d36,0xa8753e][k],sgn=i===1||i===3?1:-1;
    const b=newHouse(['好耍茶铺','熊猫便利店','锦城小馆','锦江咖啡','锦江书店','好耍茶铺','锦城小馆','好耍茶铺'][i],u,v,w*2,d*2,t,1,a+(sgn>0?0:PI));
    const X=w*2/ceil(2*w/3.88),Z=d*2/3;
    b.frame=col;b.tex=6;
    for(let s of [-1,1]){
       for(let j=0;j<3;j++){
          const x=w*s,z=(j-1)*Z;
          const p=block(b,0,j===0?'core':'wall',x,t*.5,z,.297,t,Z,cedar,51);
          panel(b,p,x+s*.174,t*.5,z,.113,3.094,Z*.87,0x3c6871,6);
          panel(b,p,x+s*.189,t*.5,z,.13,3.207,.136,coal)
       }
    }
    for(let x=-w+X*.5;x<w;x+=X){
       for(let j=0;j<3;j++)block(b,0,'floor',x,t-.163,(j-1)*Z,X+.031,.329,Z+.06,k===0?iron:0x796057,48);
       for(let s of [-1,1]){
          const z=s<0?-d:d-2.16;
          const f=block(b,0,'wall',x,t*.5,z,X+.023,t-.056,.274,s<0?0xb07d52:0x346470,s<0?51:6);
          panel(b,f,x-X*.5,2,z+.166*s,.188,4,.22,coal);
          panel(b,f,x,.444,z+.168*s,X+.02,.893,.124,bronze,51);
          panel(b,f,x,3.058,z+.176*s,X+.031,.134,.142,iron);
          panel(b,f,x,4.096,d*s,X+.043,.437,.547,coal);
          if(s>0){
             panel(b,f,x,3.427,d-.35,X+.047,.154,3.482,col,4,0,.105);
             panel(b,f,x,3.142,d+1.33,X+.044,.34,.117,col);
             panel(b,f,x,3.098,d+1.403,X+.034,.043,.053,0xffd68a,7);
             for(let n of [-1,0,1])panel(b,f,x+n*X*.333,3.497,d-.35,X*.132,.066,3.487,0xffecc2,4,0,.105)
          }
       }
    }
    boardAt(b,0,0,4.305,d+.493,min(5.28,w*.732),1.327,id);
    for(let s of [-1,1]){
       const x=s*(w-.334);
       const o=block(b,0,'core',x,1.933,d,.334,3.86,.346,bronze,51);
       panel(b,o,x,2.612,d+.329,.34,.357,.337,0xffcc6c,7);
       panel(b,o,x,2.829,d+.318,.437,.072,.434,coal)
    }
    if(id===444||id===127){
       const p=block(b,0,'bench',0,.602,d-.448,5.445,1.205,1.048,bronze,51);
       panel(b,p,0,1.219,d-.448,5.686,.115,1.167,opal);
       for(let s of [-1,1]){
          panel(b,p,s*1.9,1.62,d-.549,.663,.683,.566,coal);
          panel(b,p,s*1.9,1.707,d-.237,.456,.196,.099,0xf6cb81,7)
       }
       for(let j=-2;j<=2;j++)panel(b,p,j*.39,1.39,d-.214,.187,.219,.168,i?white:opal);
       const [x,z]=local(b,0,d+.112),[px,pz]=local(b,0,d+1.842);
       outdoorStop(id===444?'锦江咖啡 · 西园外带':'熊猫便利店 · 取饮料',id===444?'coffee':'vending',p,x,1.25,z,b.rot,2.451,{b,px,pz})
    }
 }
 for(let [id,u,v,a] of marks)kioskSign(48,u,v,id===111?3.576:3.342,a,id);
 {
    const a=.248,[x,z]=P(349,1116);
    const o=piece(null,'trim',x,1.21,z,7.031,2.42,.677,0x30433d,4,0,a);
    const f=(u,y,d,w,h,t,c,tex=4)=>form(o,x+u*cos(a)+d*sin(a),y,z-u*sin(a)+d*cos(a),w,h,t,c,tex,a);
    f(0,.217,.027,8.235,.431,1.576,0xa89a80,48);
    f(0,1.431,.355,6.888,1.847,.099,0xffffff,111);
    f(0,2.493,0,7.37,.177,.938,iron);
    f(0,2.383,.463,7.24,.049,.093,0xffdb98,7);
    for(let s of [-1,1])for(let k=0;k<3;k++){
       const h=2.781-(k===1?-.251:k*.354);
       f(s*(3.605+.185*k),h*.5,-.027,.136,h,.308,cedar,51);
       f(s*(3.605+.185*k),h,-.027,.143,.082,.328,0xffc76a,7)
    }
 }
