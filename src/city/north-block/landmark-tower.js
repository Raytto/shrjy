 // Street-facing pair: mirrored stepping shoulders on the inner elevations,
 // a chamfered lobby on the western corner and a clear walk through each tower.
 function landmarkTower(east){
    const N=east?43:42,H=east?204.5:204,W=east?49.2:53.7,D=east?47.6:48.5;
    const code=east?435:434,dir=east?-1:1,A=6.88,leg=13.14,K=leg*Math.SQRT2;
    const floors=[0,4,8,13,18,23,28,33,38,N],goal=n=>n===0?0:A+(n-1)*(H-A)/(N-1);
    const b=at(east?'国创中心':'中国太平金融大厦',east?1402.7:1278.7,east?416.75:389.1,W,D,H,9,.031);
    b.storeys=N;b.tex=436;b.frame=silver;
    const zx=-W*.5+leg*.5,zz=D*.5-leg*.5,a=-PI*.25,C=cos(a),S=sin(a);
    for(let l=0;l<9;l++){
      const y=goal(floors[l]),t=goal(floors[l+1]),h=t-y;
      const cut=[0,0,2.49,2.49,5.12,5.12,7.5,7.5,9.11][l],offs=-dir*cut*.5,w=W-cut;
      const slant=!east&&l<2;
      if(slant&&!l){
         horizontalSlab(b,l,t-.23,w-leg,D,edge,5,22.6,.46,leg*.5,0);
         horizontalSlab(b,l,t-.23,leg,D-leg,edge,5,22.6,.46,zx,-leg*.5)
      }else horizontalSlab(b,l,t-.231,w+.134,D+.165,l===8?0xb1bcc2:edge,5,22.6,.458,offs,0);
      for(let s of [-1,1]){
         const x=s*8.45-.5*dir,z=5.913*s;
         const o=blockAt(b,l,'core',x,(y+t)*.5,z,1.249,h,1.258,slate,48);
         if(!l)band(b,o,x,.462,z,1.55,.926,1.55,ink,48)
      }
      for(let side=0;side<4;side++){
         const front=side%2===0,diagonal=slant&&(side===0||side===3);
         const f=streetSide(b,side),F=front?w:D,L=F-(diagonal?leg:0),off=(front?offs*(side===0?1:-1):0)+(diagonal?(side===0?1:-1)*leg*.5:0);
         const dist=!front&&side===(east?3:1)?-cut:0;
         const n=l===0&&front?5:4,wide=L/n,Y=y||A;
         for(let i=0;i<n;i++){
           const u=off+(i+.5-n*.5)*wide;
           if(!l){
              if(front&&i===2)arcadeDoor(f,0,u,wide,A,side===0?code:0,silver,warm);
              else{
                const q=towerStrip(f,0,'wall',u,A*.5,wide,A,437,1,1.72,0xfaf9f0);
                f.trim(q,u,.423,.04,wide,.846,.722,ink,48);
                f.trim(q,u-wide*.5+.23,A*.5,.055,.46,A,.8,silver);
                f.trim(q,u,A-.47,.218,wide+.04,.938,.858,slate);
                f.light(q,u,A-1.038,.614,wide-.265,.112,.15,warm,0xffd687);
              }
           }
           const q=towerStrip(f,l,'wall',u,(Y+t)*.5,wide,t-Y,436,floors[l+1]-floors[l]-(l?0:1),2.35,east?0xe8effd:0xf5f7ff,.7,dist-.35);
           // Paired ribs run between the stepping shoulders.
           for(let j=0;j<2;j++){
              const U=u+wide*(j/2-.5)+.156;
              f.trim(q,U,(Y+t)*.5,dist+.104,j===0?.293:.165,t-Y,.422,j===0?silver:0x9fb5c7,5)
           }
           if(i===n-1||i===0){
              const U=u+(i===0?-1:1)*(wide*.5-.228);
              f.trim(q,U,(Y+t)*.5,dist+.122,.479,t-Y,.523,0xb8c6cd,5);
              if(i===0)f.light(q,U,(Y+t)*.5,dist+.429,.094,t-Y-.033,.159,0xb5c6d2,east?0x86bffc:0x8bddfc)
           }
           if(l===8||l%2===1)f.trim(q,u,t-.242,dist+.083,wide+.062,.483,.49,0x738799);
           if(l===8)f.light(q,u,t-.155,dist+.352,wide,.194,.259,frost,ice)
         }
         if(l===8&&(side===0||side===3)){
            const X=off+(side===3?.106:-.082)*L;
            f.board(l,X,t-3.052,dist+.622,east?15.6:19.641,3.93,code,ink)
         }
      }
      if(slant){
        const low=l?y:6.88;
        const p=blockAt(b,l,'wall',zx,(low+t)*.5,zz,K+.08,t-low,.74,0xab9368,437,a,2,1.25);
        band(b,p,zx+.56*S,(low+t)*.5,zz+.56*C,K-.633,t-low,.21,0x504a42,49,a);
        for(let i=-4;i<=4;i++)band(b,p,zx+.718*S+C*i*1.899,(low+t)*.5,zz+.718*C-S*i*1.899,.136,t-low,.178,0xa8885f,4,a);
        if(l===0){
           const p=blockAt(b,0,'trim',zx,.081,zz,K+.124,.168,2.265,0xafafa8,48,a);
           for(let s of [-1,1]){
              const o=blockAt(b,0,'wall',zx+C*(K*.5-.506)*s,4.312,zz-S*(K*.5-.506)*s,1.318,8.622,1.986,slate,48,a);
              band(b,o,zx+C*(K*.5-.514)*s+.765*S,.422,zz-S*(K*.5-.514)*s+.765*C,1.617,.859,1.317,0x8b796e,48,a)
           }
           boardAt(b,0,zx+1.264*S,7.972,zz+1.264*C,10.3,2.06,code,a,0x41413e)
        }
      }
    }
    if(!east){
      const pos=t=>[K*.495*sin(t),7.019+29.769*cos(t)];
      for(let i=0;i<22;i++){
         const [u,y]=pos(-HPI+i*PI/22),[U,Y]=pos(-HPI+(i+1)*PI/22);
         const x=(u+U)*.5,h=(y+Y)*.5,W=hypot(U-u,Y-y),roll=atan2(Y-y,U-u),l=h<goal(4)?0:1;
         const X=zx+x*C,Z=zz-x*S;
         const q=blockAt(b,l,'trim',X+.964*S,h,Z+.964*C,1.032,1.03,1.13,slate,4,a);
         band(b,q,X+1.04*S,h,Z+1.04*C,W+.263,1.391,1.889,pale,48,a,0,roll);
         band(b,q,X+2.014*S,h,Z+2.014*C,W+.23,.194,.193,0xffde95,7,a,0,roll)
      }
    }
    const x=-dir*4.62;
    const cap=blockAt(b,8,'trim',x,H+1.163,0,20.21,2.327,22.673,edge,5);
    for(let k=-2;k<=2;k++)band(b,cap,x,H+2.716,k*4.117,17.44,.893,2.771,0x839397,49);
    return b
 }
 landmarkTower(false);landmarkTower(true);
