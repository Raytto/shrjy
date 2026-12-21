 // The two passage roofs are actually open between the edge beams.
 // The grid, soffits and diagonal bridge trusses follow their own bay
 // when a floor is broken. Nothing spans the ground-level axis.
 function skyBay(b,edge,x,dx,j,gap,top,step){
    const y=step*2,h=3.628,post=0x375361;
    for(const s of [-1,1]){
       const z=s*8.363;
       const p=blockAt(b,4,'floor',x,top+.041,z,dx+.026,.527,5.162,ivory,48);
       band(b,p,x,top-.326,s*10.87,dx+.036,.25,.322,cream,48);
       wLight(p,edge,x,top-.443,s*10.97,dx+.011,.157,.31,0xffd595);
       band(b,p,x,top-.171,s*5.91,dx+.061,.78,.395,alum,48);
       band(b,p,x,top+.337,s*7.39,dx+.014,.079,.434,metal);
       for(let k=0;k<3;k++){
          const u=x+dx*(k-1)/3;
          longBeam(b,p,u-dx/6,top-.258,s*8.216,u,top-1.581,s*8.216,.114,post);
          longBeam(b,p,u,top-1.581,s*8.216,u+dx/6,top-.258,s*8.216,.114,post)
       }
       band(b,p,x,top-1.592,s*8.216,dx+.034,.126,.137,post)
    }
    for(let i=0;i<8;i++){
       const u=x+dx*((i+.5)/8-.5);
       const q=blockAt(b,4,'trim',u,top+.065,0,.216,.246,11.78,0xd9d9d1,4);
       if(i===0||i===4)band(b,q,u,top-.154,0,.258,.376,11.92,alum);
       for(let k=-2;k<=2;k++)band(b,q,u,top+.177,k*2.29,dx/8+.025,.072,.094,ivory)
    }
    if(!j||j===gap-1)blockAt(b,4,'floor',x+(j?1:-1)*(dx/2-.856),top,.001,1.764,.551,11.97,ivory,48);
    const bridge=edge.p(2,'floor',x,y-.175,0,dx+.041,.372,5.585,ivory,4);
    edge.f(bridge,x,y+h,0,dx+.031,.317,5.692,ivory);
    for(let k of [-1,1]){
       const z=k*2.51;
       edge.f(bridge,x,y+h*.5,z,dx+.027,h-.07,.202,0x8aa8b8,6);
       edge.f(bridge,x,y+.815,k*2.626,dx+.041,.132,.197,alum,5);
       for(let j=0;j<4;j++){
          const u=x+dx*(j/4-.5),dy=j%2?h-.19:.196;
          edge.f(bridge,u,y+h*.5,k*2.646,.133,h,.164,post);
          longBeam(b,bridge,u,y+dy,k*2.751,u+dx/4,y+h-dy,k*2.751,.178,post)
       }
       for(let v of [.187,h-.181])edge.f(bridge,x,y+v,k*2.73,dx+.023,.171,.273,post);
       wLight(bridge,edge,x,y-.272,k*2.807,dx-.082,.119,.144,lit)
    }
 }
 // Set the top offices back one bay. The final strip is a real
 // walkable roof deck below a white cap, visible in street silhouette.
 function cTerrace(b,x,dx,y,H,j){
    const slab=blockAt(b,3,'floor',x,y-.144,0,dx+.021,.287,20.249,ivory,48);
    const h=H-y;
    for(let s of [-1,1]){
       const p=blockAt(b,3,'wall',x,y+h/2,s*5.62,dx+.014,h-.013,.244,0xdbe1e8,j%4===2?666:226,0,1,.5);
       band(b,p,x,y+.32,s*5.79,dx+.011,.648,.227,matte);
       const rail=blockAt(b,3,'trim',x,y+.547,s*9.648,dx+.02,1.086,.126,0x83a5b6,6);
       band(b,rail,x,y+1.098,s*9.658,dx+.027,.103,.183,dark);
       for(let i of [-1,1]){
          const u=x+i*dx*.25;
          const post=blockAt(b,3,'core',u,y+h/2,8.324*s,.448,h,.438,cream,48);
          band(b,post,u,y+h-.278,s*8.324,.597,.55,.633,ivory);
          band(b,rail,u,y+.54,s*9.712,.086,1.093,.108,metal)
       }
       if(j%3===1){
          band(b,slab,x,y+.201,s*6.764,dx*.79,.398,.883,porch,48);
          for(let k=-1;k<=1;k++)band(b,slab,x+k*dx*.248,y+.721,s*6.782,dx*.235,.691,.849,k===0?0x688751:0x557635,52)
       }
    }
 }
 function cLouvres(o,d,u,Y,h,stripe,l){
    const brown=[0xb97052,0xd17e61,0xd28561,0xb25e4a][l];
    wLight(o,d,u,Y+h*.5,.22,stripe,h-.041,.27,0xffede4,666);
    for(let k=-2;k<=2;k++){
       const x=u+stripe*k*.243;
       d.f(o,x,Y+h*.5,.388,k%2?.099:.177,h-.083,.217,brown,4)
    }
    for(let n of [-1,1]){
       d.f(o,u+n*(stripe*.5+.113),Y+h*.5,.326,.23,h-.029,.39,0x492e2c);
       d.f(o,u+n*(stripe*.5+.113),Y+h*.5,.569,.08,h-.181,.14,0xb07b62)
    }
 }
 function dCornice(b,no){
    const top=b.H,l=b.levels;
    // Ventilation screens do not cover the D4 courtyard, terrace or lift.
    for(const s of [-1,1]){
       const z=s*28.78;
       for(let i=-2;i<=2;i++){
          const x=i*9.39-4.16;
          const p=blockAt(b,l,'trim',x,top+1.104,z,9.38,1.91,.213,0x70777b,49);
          band(b,p,x,top+2.116,z,9.446,.239,.606,ivory,48);
          for(const t of [-1,1])band(b,p,x+t*4.537,top+1.136,z,.183,2.281,.359,metal)
       }
       const v=face(b,s>0?0:2,36.683);
       for(let j=-2;j<=2;j++){
          const u=12.926*j;
          const e=v.p(l,'trim',u,top+.099,.161,12.985,.369,.831,0xb8bbbd,48);
          wLight(e,v,u,top-.132,.483,12.883,.088,.13,0xffe7bd)
       }
    }
    if(no===4)return;
    const f=face(b,3,32.684);
    for(const s of [-1,1])for(let i=1;i<5;i++){
       const u=s*26.913,h=b.step;
       const q=f.p(i,'wall',u,h*(i+.5),0,4.737,h,.302,0x536778,49);
       for(let j=-2;j<=2;j++)f.f(q,u+j*.973,h*(i+.5),.212,.173,h,.42,0xa7b3b3);
       if(i===4)f.f(q,u,top-.793,.544,4.91,.591,.31,Dcol[no-2])
    }
 }
