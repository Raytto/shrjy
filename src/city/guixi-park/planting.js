 // A deterministic mix of woods, lake edges and occasional ginkgo. Geometry
 // for distant crowns uses the normal tree pass, shared with the whole city.
 function* woodland(){
    const maxTree=18493;
    const enough=()=>street.mesh.count-q0>maxTree-4;
    const elm=(x,z,r,k,honey=false)=>{
       const pad=2.05+max(0,r-1);
       if(enough()||!spaceAt(x,z,pad)||obAt(x,.16,z,r*1.451+1.915,4.8,.015))return false;
       if(!honey)return Understory.oak(x,z,k,r);
       if(bridgeTop(x,z)>-.1||ranStep(x+1.647,z)||ranStep(x-1.647,z)||ranStep(x,z+1.647)||ranStep(x,z-1.647))return false;
       const a=k*.333,dx=sin(a),dz=cos(a),o=anchor(null,'tree',x,3.234*r,z,.417*r,6.47*r,.419*r,0x564232);
       o.groveShade=1;
       form(o,x,2.096*r,z,.347*r,4.192*r,.35*r,0x5c4630,51,a,0,.067,1,3,.966,street);
       const gold=[0xe4b545,0xd9a841,0xe2b854,0xb29c3a,0xb7a548,0xc8b452];
       form(o,x,4.119*r,z,3.45*r,2.65*r,3.274*r,gold[k%6],52,a,.06,.05,1,1,1,street);
       form(o,x-.163*dx*r,5.815*r,z+.418*dz*r,2.816*r,2.227*r,2.982*r,gold[(k+1)%6],52,a+.191,.088,.074,1,1,1,street);
       form(o,x+1.622*dz*r,4.559*r,z-1.662*dx*r,2.498*r,1.957*r,2.334*r,gold[(k+2)%6],52,a+.058,.05,.07,1,1,.981,street);
       greenings.push(o);return true
    };
    // Open waterfront, with intentional gaps for walking in and out of the
    // swimming water. Do not trim the shore by deleting its playable cells.
    for(let line of ownBanks)for(let s of [-1,1])for(let i=2;i<line.length-1;i++){
       if((i&63)===0)yield;
       if(i%11<4||i%7===1)continue;
       const [x,z]=shoreCurve(line,i,s*(line[i][2]*.5+5.183+unit()*9.5));
       elm(x,z,.941+unit()*.493,7*i+(s+1),i%13===2)
    }
    // Long lines of trees on the major paths, broken up by views and lawns.
    for(let j=0;j<12;j++){
       yield;
       const q=paths[j];
       for(let r=0;r<2;r++)for(let k=0,d=4.5+r*3.56;d<q.len;d+=6.898+unit()*4.95,k++){
          if(k%17>12||k%7===3||j>=6&&unit()<.24)continue;
          const [x,z]=metrics(q,d,(r?1:-1)*(q.w*.5+4.66+unit()*2.98));
          const sc=.899+unit()*.566;
          elm(x,z,sc,136*j+k+r*13,(j===0&&k%37<6)||(j===4&&k%20<5)||(j>5&&unit()<.114))
       }
    }
    // Sample every stand on every pass so the budget cannot empty the east.
    const clumps=grove.map(([u,v,r,d,a])=>[u,v,r,d,cos(a),sin(a)]);
    for(let row=0;row<13&&!enough();row++){
       yield;
       for(let i=0;i<clumps.length&&!enough();i++){
          const [u,v,w,d,c,s]=clumps[i],n=max(6,round(w*d*.0091));
          for(let j=0;j<n;j++){
             const f=TAU*unit(),q=Math.sqrt(unit()),X=w*q*cos(f),Z=d*q*sin(f),A=u+X*c+Z*s,B=v+Z*c-X*s;
             const h=.9+(i<6?.908:.796)*unit();
             elm(...P(A,B),h,31*i+92*row+j,(i%7===5&&unit()<.431)||(i%5===0&&unit()<.082))
          }
       }
    }
 };
 // Reeds, flowering beds and lily leaves are low, individually destructible
 // clusters. They do not displace a pedestrian or affect car suspension.
 function* underplant(){
    const ferns=[0x6c8639,0x8caa55,0x549046,0x537541,0x538054,0x6d9146];
    const blooms=[0xef9749,0xffd96a,0xe57649,0xe58076,0xf5c983,0xead5a2,0xe97644];
    const bloom=(o,x,y,z,w,h,d,c,a=0,rx=0,rz=0)=>form(o,x,y,z,w,h,d,c,52,a,rx,rz,1,1,1,greens);
    const cap=()=>greens.mesh.count-g0>5792;
    for(let line of ownBanks)for(let i=2;i<line.length-2;i++)for(let s of [1,-1]){
       const t=line[i],w=t[2]*.5;
       const wet=(h,k)=>{
          const [x,z]=shoreCurve(line,i,s*(w-h));
          return [x+unit()*k-k*.5,z+unit()*k-k*.5]
       };
       if((i+2*s)%13<6&&w>7){
          let [x,z]=wet(1.7+unit()*3.71,2.184);
          if(spaceAt(x,z,1.151,true)&&bridgeTop(x,z)<-.14&&!obAt(x,.014,z,1.56,1.31)){
             const o=anchor(null,'shrub',x,.174,z,1.63,.293,1.58,0x64934f,0,false);
             o.gxWet=true;
             for(let j=0;j<5;j++){
                let r=unit()*.421+.467,dx=x+.827*sin(2.37*j),dz=z+.794*cos(2.37*j);
                bloom(o,dx,.154+.016*unit(),dz,r,.084,r*1.149,ferns[(i+j)%6],j*1.73);
                if(j===0&&i%3)bloom(o,dx,.246,dz,.321,.189,.331,i%2?0xeba2a3:0xf0d8b6)
             }
          }
       }
       if((i+s)%8<5){
          let [x,z]=wet(.976,1.528);
          if(spaceAt(x,z,1.114,true)&&bridgeTop(x,z)<-.12&&!obAt(x,.013,z,1.351,1.816)){
             const c=ferns[i%6],o=anchor(null,'shrub',x,.412,z,1.576,1.151,1.424,c,0,false);
             o.gxWet=true;
             for(let j=0;j<4;j++){
                const r=unit()*.561+.653,dx=x+.488*sin(2.325*j),dz=z+.451*cos(2.325*j);
                bloom(o,dx,r*.44-.024,dz,.492,r*1.11,.368,ferns[(i+j+1)%6],j*1.497,.19,-.162)
             }
          }
       }
       if(i%6===0)continue;
       let [x,z]=wet(-1.889,1.108);
       if(!spaceAt(x,z,1.294)||bridgeTop(x,z)>-.19||obAt(x,.122,z,1.776,1.677,.023))continue;
       const waterStone=i%5<2,c=waterStone?0x87816e:ferns[i%6],o=anchor(null,'shrub',x,.273,z,1.767,.777,1.591,c,0,false);
       if(waterStone)o.fracture='stone';
       bloom(o,x,.274,z,2.415,.894,1.892,c,i*.749,.145,.166);
       bloom(o,x+.528,.238,z-.538,1.584,.874,1.388,waterStone?0xb6a27d:ferns[(i+1)%6],i*.678,.18)
    }
    const bed=(x,z,a,r,leaf,bud)=>{
       if(cap()||!spaceAt(x,z,r*.85)||obAt(x,.023,z,r+.326,1.34,.026)||bridgeTop(x,z)>-.3)return;
       const o=anchor(null,'shrub',x,.32*r,z,r*1.7,.72*r,r*1.52,leaf,0,false);
       bloom(o,x,.254*r,z,1.987*r,.827*r,1.738*r,leaf,a,.147,.155);
       for(let k of [-1,1]){
          const f=a+k*1.64;
          bloom(o,x+.413*r*cos(f),.62*r,z+.401*r*sin(f),.792*r,.373*r,.831*r,bud,f,.136,.166)
       }
    };
    for(let pass=0;pass<4&&!cap();pass++){
       yield;
       for(let [i,[u,v,w,d,a]] of beds.entries()){
          const n=max(8,round(w*.651));
          for(let j=0;j<n&&!cap();j++){
             const q=2*((j+unit())/n-.5),h=d*Math.sqrt(max(0,1-q*q)),m=h*(pass%2?1:-1)*(.182+.385*floor(pass/2)+unit()*.193);
             const x=u+w*q*cos(a)+m*sin(a),z=v+m*cos(a)-w*q*sin(a);
             bed(...P(x,z),a,.746+unit()*.852,ferns[(j+pass+i)%6],blooms[(i+pass)%blooms.length])
          }
       }
    }
    for(let i=0;i<3&&!cap();i++)for(let [u,v,w,d,a] of grove){
       for(let n=0;n<7&&!cap();n++){
          const x=u+w*(2*unit()-1),z=v+d*(2*unit()-1);
          bed(...P(x,z),a,.572+unit()*.96,ferns[(n+i)%6],ferns[(n+i+2)%6])
       }
    }
 };
