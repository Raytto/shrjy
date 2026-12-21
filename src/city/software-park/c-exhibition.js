 // Small, invented exhibition pieces. Everything on a table shares that
 // table's damage state. Seats use the same spatial lookup as street benches.
 function hallDisplay(b,east){
    const s=east?1:-1,X=4.986*s,{p,f}=local(b,X,.04),facing=-s*HPI;
    const desk=p(0,'trim',0,.42,0,4.672,.799,8.155,0x294045,48);
    f(desk,0,.151,0,4.686,.177,8.177,matte,5);
    f(desk,0,.782,0,4.798,.051,8.268,0xffc379,7);
    f(desk,0,.847,0,4.867,.091,8.323,ivory,4);
    f(desk,0,.904,0,4.666,.048,8.137,0x779e75,4);
    f(desk,-s*2.351,.49,0,4.841,.154,.068,0x969faa,5,facing);
    // A small city model, scaled to read at eye level from the benches.
    const model=(x,z,w,d,h,c=ivory,r=0,t=4,up=0)=>f(desk,x,.927+h*.5+up,z,w,h,d,c,t,r);
    model(1.93,0,.484,8.108,.016,0x579bab);
    model(.781,0,.261,8.075,.021,0x575e69);
    if(east){
       // Folded court, bridges and three angled towers.
       model(-.833,-3.611,2.5,.214,.337,ivory,.171);
       model(-.784,3.616,2.61,.211,.313);
       for(let i=-1;i<=1;i++){
          const z=i*2.516;
          model(-1.973,z,.211,1.406,.326);
          model(-1.424,z-.626,1.202,.224,.312,ivory,.16);
          model(-1.431,z+.665,1.206,.219,.324);
          model(.331,z-.138,.431,.431,.789,0x4e7c8c,.723,6);
          model(.331,z-.138,.458,.458,.068,ivory,.723,4,.789);
          model(1.327,z-.113,.722,.312,.617,0x849aa5,.731,48)
       }
       for(let z of [-1.261,1.261]){
          model(-.399,z,.216,1.38,.316);
          for(let side of [-1,1]){
             model(-.625,z+.561*side,.744,.216,.302);
             model(-.976,z+.561*side,.502,.088,.089,0xdcb46d,0,7,.186)
          }
       }
    }else{
       // Global Center's raised corners and blue saddle roof, facing the six columns.
       model(-.735,-.363,2.678,4.891,.232,0xf3ead5);
       for(let k=-5;k<=5;k++){
          const z=k*.421-.361,span=.689+.33*cos(k*.654),h=.217+span*.557;
          model(-.763,z,2.337,.414,h,0x548599,0,6,.227);
          model(-.763,z,2.488,.424,.063,ivory,0,4,.227+h)
       }
       model(1.333,-.617,.728,2.736,.091,0x57848c);
       for(let i=0;i<6;i++)model(1.323,-1.517+i*.37,.12,.142,.292+i*.062,0xa0e2eb,0,7,.083);
       for(let j of [-1,1])model(-.44,2.843+j*.33,3.201,.213,.209,0xcdc0a1,.143)
    }
    const r=local(b,9.793*s,.04,facing);
    const wall=r.p(0,'trim',0,1.976,0,10.38,3.911,.429,0x203c47,48);
    r.f(wall,0,2.995,.24,5.42,1.099,.078,0xffffff,east?80:91);
    r.f(wall,0,3.938,.01,10.72,.182,.866,0x435665,5);
    r.f(wall,0,3.811,.353,10.36,.073,.096,0xffe4b8,7);
    r.f(wall,0,.713,.211,10.249,1.342,.13,0xa27547,51);
    r.f(wall,0,1.39,.266,10.267,.046,.071,0xf5bf7e,7);
    for(let k of [-1,1]){
       for(let j=0;j<5;j++)r.f(wall,k*(3.066+j*.416),2.634,.276,.202,2.337,.127,j%2?0xb05d3b:0xcb914d,51);
       const x=-s*3.779,z=k*1.337,a=atan2(X-x,-z),o=seat(b,0,x,z,a);
       if(typeof addOutdoorSeat==='function'){
          const q=addOutdoorSeat(o,b.rot+a,east?'C1 · 园区沙盘':'C1 · 城市沙盘',.042);
          q.openAir=false
       }
    }
    // Keep light rails attached to the ceiling slabs above each display.
    for(let slab of b.all)if(slab.type==='floor'&&slab.l<2){
       const x=(slab.x-b.x)*b.co-(slab.z-b.z)*b.si,z=(slab.z-b.z)*b.co+(slab.x-b.x)*b.si;
       if(slab.l){
          if(abs(x)>8.71)continue;
          f(slab,x-X,4.758,z-.04,6.713,.143,.531,0x3b474a,5);
          f(slab,x-X,4.67,z-.04,6.431,.061,.222,0xffedbe,7)
       }else{
          if(abs(x)>4.477)continue;
          const split=abs(x)>.01,offset=split?Math.sign(x):0,len=b.d*.25;
          f(slab,offset*.947-X,.031,z-.04,split?1.907:3.815,.019,len+.009,0x46656a,48);
          for(let k of (split?[offset]:[-1,1]))f(slab,k*1.777-X,.043,z-.04,.062,.013,len+.01,0xd8ad6b,5)
       }
    }
 }
 function exhibition(east){
    const [x,z]=east?gp(27,1186,214):gp(27,1020,226),a=east?.138:.041;
    const w=east?61.418:49.683,d=east?39.669:42.2,H=10.34;
    const b=site(east?'软件园 C1 · 新经济场景馆':'软件园 C1 · 城市展厅',x,z,w,d,H,2,a,'expoPark');
    const amberStone=east?0xb39667:0xaeaea6;
    for(let l=0;l<=2;l++){
       const roof=l===2,y=b.step*l,r=roof?1.816:l?1.091:0;
       const body=local(b,0,0),n=ceil(w/9.818),dx=(w+2*r)/n,dz=(d+2*r)*.25;
       for(let j=0;j<n;j++){
          for(let k=0;k<4;k++){
             const x=(j+.5-n*.5)*dx,z=(k-1.5)*dz;
             const slab=body.p(l,'floor',x,y+(l?-.175:-.159),z,dx+.01,.361,dz+.013,roof?ivory:0xbcb29e,48);
             if(roof&&abs(z)<d*.25&&abs(x)<w*.351)body.f(slab,x,y+.163,z,dx-.109,.319,dz-.116,east?0x7e9cab:0x767e85,6)
          }
       }
       if(roof)break;
       for(let j=0;j<4;j++){
          const width=j%2?d:w,depth=j%2?w:d;
          const front=face(b,j,depth*.5-.134),n=ceil(width/7.47),span=width/n;
          for(let k=0;k<n;k++){
             const u=(k+.5-n*.5)*span;
             if(!l&&!(j%2)&&k===floor(n*.5)){
                const canopy=front.p(l,'trim',u,3.721,1.189,span+2.521,.319,5.022,amberStone,5);
                front.f(canopy,u,3.553,3.471,span+2.304,.101,.324,0xffdb95,7);
                const t=front.p(l,'wall',u,4.537,0,span+.014,1.201,.268,matte,5);
                front.f(t,u,4.542,.176,span-.089,1.076,.082,0xffffff,east?238:228);
                cSign(front,t,1,u,3.758,3.738,.113)
             }else{
                const o=!l&&!(j%2)&&abs(u)<span*1.21?front.clear(l,'wall',u,y+b.step*.5,0,span+.018,b.step-.022,.297,116):front.p(l,'wall',u,y+b.step*.5,0,span+.018,b.step-.022,.297,l?amberStone:0x809ca8,l?48:6);
                if(l===0){
                  for(let m=-1;m<=1;m++)front.f(o,u+span*m/3,2.614,.158,.147,5.108,.203,matte,5);
                  front.f(o,u,.311,.058,span,.619,.389,0x314550)
                }else{
                  front.f(o,u,y+2.781,.179,span+.027,2.561,.186,east?0x5b7887:0x7494a3,6);
                  for(let m=-1;m<=1;m++)front.f(o,u+span*m/3,y+2.367,.413,.202,4.512,.733,ivory,.0);
                  front.f(o,u,y+1.13,.31,span,.13,.427,0xf3e7c8)
                }
             }
          }
       }
       for(let s of [-1,1])for(let k of l?[-2,-1,0,1,2]:[-2,-1,-.342,.342,1,2])
          body.p(l,'core',k*w*.219,y+b.step*.5,s*d*.361,.724,b.step,.735,cream,48)
    }
    hallDisplay(b,east);
    return b
 }
 function* czone(){
    wBlock();yield;
    for(let [n,u,v] of [[12,1290,402],[11,1295,552],[10,1297,703]]){cTower(n,u,v);yield}
    exhibition(false);yield;exhibition(true);yield;
    metro(...gp(27,961.727,766.128),.012,125,'天府五街站','C2');
    const [x,z]=gp(27,963.827,143.268);
    const b=site('天府软件园 C 区 · 入口',x,z,20.981,1.352,3.373,1,-2.427,'landmark');
    const d=local(b,0,0),{p,f}=d;
    for(let j=-4;j<=4;j++){
       const x=j*2.281,h=3.182;
       const o=p(0,'wall',x,h*.5,0,2.287,h,.776,0x182c35);
       f(o,x,.181,.023,2.291,.363,1.143,metal,5);
       f(o,x,.479,.431,2.294,.093,.107,0x506e79,5);
       f(o,x,3.171,.098,2.287,.101,1.03,0x68797c,5);
       if(!j)f(o,0,1.725,.554,20.291,2.727,.181,0xffffff,228)
    }
    // Keep the flower boxes clear of the northbound walk around the sign.
    beds(953.22,149.874,3.72,.941,0xe79c4c,-2.427);
    beds(972.85,130.36,5.014,1.104,0xe79c4c,-2.427)
 }
