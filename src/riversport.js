// Jiangtan Park, GP88. Paddling lagoon, riverside island, 6200 m² of sand on the south edge.
Object.assign(civicSigns,{
 514:['成都江滩公园','J I A N G T A N    P A R K','#206557','#f5f9e7'],
 515:['沙滩排球','B E A C H   V O L L E Y','#e7773a','#fafff7'],
 516:['锦江夜游','J I N    R I V E R    T O U R','#2c3956','#fff0c7'],
 517:['创意树屋','T R E E    H O U S E','#884b3a','#fff8e0'],
 518:['世纪峰景','S K Y L I N E','#655447','#ead6a0']
});
const RiverSport=(()=>{
 const sand=[],Y=5.4987,R=88,cx=610.87,cz=405.29,A=-.29887;
 const P=(u,v)=>gp(R,u,v);
 const S=(x,z)=>[cx+(x*cos(A)+z*sin(A))/Y,cz+(-x*sin(A)+z*cos(A))/Y];
 const U=(x,z)=>P(...S(x,z));
 const D=(x,z)=>S(x,z);
 
 function lakes(){
    // Width normal to each local tangent. The north and south ends meet the main stem behind the island.
    for(const row of [
      [[605.47,350.1,4.85],[608.78,351.3,38],[612.62,351.47,72],[614.55,354.26,105],[615,359,130],[615,365,121.86],[617.27,371.31,106.27],[620.47,378.02,107],[620.76,382.52,106.21],[620.45,387.22,85.04],[620.71,390.42,53.01],[620.366,391.41,6.04]],
      [[645,311.1,15.21],[653,314.92,21.4],[663,318.07,20.53],[670.06,324.43,16.77],[673.65,331.55,19.42],[674.482,343.47,20.93],[673.09,354.8,19.64],[670.05,366.41,18.96],[667.41,375.61,17.14],[663.37,382.46,15.05],[657.09,387.34,13.34]]
    ]){
       const q=spline(byMap(R,...row),3.496);shoreRow(q);
       riverRows[riverRows.length-1].planted=true;parkWaterways.push(q)
    }
 }
 // Sand, promenade, volley markings, sun deck and winding runner's loop.
 plantYard(88,543,275,676,444,({circle,path,rect,box,radar})=>{
    const green=radar?'#477357':'#698e45',P=radar?'#6c7170':'#cab790',buff=radar?'#8b8769':'#ebcd8c',glade=radar?'#49734d':'#7b9d4f';
    for(let [u,v,a,b] of [[620,363,30.4,34.23],[605,390,24,31],[610,395,21,29],[600,334,19.3,28],[616,408,19.54,15.47],[634,342,12.67,19.37],[670,342,7.24,18.38]])circle(u,v,a,b,green);
    for(let j=0;j<33;j++){
      const x=611+sin(j*2.16)*27.392,z=393+cos(j*.724)*18;
      circle(x,z,3.37+cos(j)*1.39,4.264+sin(j)*2.399,glade,j)
    }
    for(let p of [
      [[594,307],[603,310],[617,314],[626,329],[633,345],[634,359],[636,368],[631,385],[632,393],[638,397],[656,386],[667,378],[670,365],[670,336],[667,328]],
      [[590,321],[599,334],[605,339],[615,342],[626,338],[645,335]],
      [[584,408],[591,418],[606,427],[617,424],[632,409],[643,400],[645,386],[644,374],[638,369],[636,365]],
      [[583,372],[592,373],[597,378],[596,390],[602,397],[613,396],[622,397],[631,394]],
      [[596,375],[598,366],[592,362],[597,350],[611,345],[618,333],[621,327]],
      [[594,303],[597,319],[595,333],[602,337],[598,350],[600,364],[599,371],[606,379],[604,388],[609,397]],
      [[564,412],[570,422],[574,427],[591,428],[598,422],[605,418],[615,423],[630,422],[641,407]],
      [[577,387],[591,393],[599,399],[598,405],[584,414],[573,409]],
      [[630,405],[635,398],[642,400],[655,395],[655,387],[665,386]]
    ]){
       path('#9eb964',2.8,...p);path(P,1.16,...p);if(!radar)path('#e0ead1',.074,...p)
    }
    circle(597,345,3.6,3.6,P);circle(597,345,3,3,'#8cab66');
    circle(620,328,7.6,5.62,'#4b9461',.1);
    for(let k=0;k<3;k++)circle(620,327.7,5+k*.24,3.55+k*.25,P,-.14,.14);
    box(cx,cz,100.84/Y,63.12/Y,P,A);box(cx,cz,100/Y,62/Y,buff,A);
    for(let i=-2;i<=2;i++)for(let j of [-1,1]){
       const x=i*18.5,z=j*14.68;
       box(...D(x,z),8.29/Y,16.29/Y,'#f7f7ea',A);
       box(...D(x,z),7.87/Y,15.87/Y,'#e7c48d',A);
       box(...D(x,z),8.15/Y,.154/Y,'#fffefd',A)
    }
    path(P,1.84,[600,393],[612,393.57],[629,395.77],[642,398.9]);
    path('#ebb8a4',1.481,[575,389],[588,398],[595,410],[608,422],[617,422],[627,416],[638,405],[641,389]);
    box(640.172,386.821,8.99,12.15,radar?'#467868':'#d4b181',.083);
    box(612.23,394.43,9.83,3.89,radar?'#44706b':'#c09d78',-.076);
    circle(624,397.1,3.4,3.4,P);circle(624,397.1,2.99,2.99,'#d7caaf');
    circle(610.6,394.1,2,2,'#786443');
    if(!radar){
       for(let i=0;i<45;i++)box(640.18+(i-22)*.192,386.342,.033,11.47,'#a38869',.083)
    }
 });
 function take(x,z,y,w,h,d,tint,rot=A,t=48,B=stat){
    return piece(null,'trim',x,y,z,w,h,d,tint,t,0,rot,1,1,1,B)
 }
 function net(index,j){
   const x=index*18.5,z=j*14.68;
   const [X,Z]=U(x,z),poles=[];
   for(let sign of [-1,1]){
      const [u,v]=U(x+4.69*sign,z);
      const o=take(u,v,1.337,.154,2.674,.154,0xffb825);poles.push(o);
      form(o,u,.747,v,.283,1.493,.28,sign>0?0xf67530:0x36a0ba,4,A,0,0,1,1,1,pillars)
   }
   const o=anchor(null,'trim',X,1.903,Z,abs(cos(A))*9.44,1.134,abs(sin(A))*9.44,0x3e4b4a,0,false);
   for(let i=0;i<=6;i++)form(o,X,1.363+i*.18,Z,9.477,i===0||i===6?.088:.021,.04,i===0||i===6?0xfffbe1:0x354044,4,A);
   for(let i=-20;i<=20;i++){
      const [u,v]=U(x+i*.225,z);form(o,u,1.903,v,.018,1.079,.023,0x303e41,4,A)
   }
   for(let p of poles){p.footRails=[o]}
   const [s,t]=U(x,z+7.536);
   sand.push({x:s,z:t,mid:{x:X,z:Z},idx:sand.length,o,poles,b:null,times:0,miss:0,success:0,chain:0})
 }
 function parasol(x,z,rot,k){
   const c=[0xd1694a,0x3db9b3,0xf7ca53,0xf19764][k%4],o=take(x,z,1.213,.112,2.426,.112,0xb29b79,rot,49,pillars);
   form(o,x,2.28,z,3.824,.217,3.824,c,4,rot,0,0,1,1,1,pillars);
   form(o,x,2.516,z,2.901,.328,2.901,0xfff2d6,4,rot,0,0,1,1,1,pillars);
   form(o,x,2.78,z,1.941,.262,1.941,c,4,rot,0,0,1,1,1,pillars);
   for(let s of [-1,1]){
       const u=x+cos(rot)*s*1.755,v=z-sin(rot)*s*1.755;
       form(o,u,.417,v,.813,.225,1.481,0xf6e4cf,4,rot);
       form(o,u-sin(rot)*.918,.625,v-cos(rot)*.918,.812,.184,.75,c,4,rot,.573)
   }
 }
 function house(a,b,k){
    const [x,z]=P(a,b),F=k?10.63:12.255,c=k?0xe2a459:0xb86c3a;
    const h=site(k?'江滩公园 · 树梢观景台':'江滩公园 · 创意树屋',x,z,10.16,10.16,F,1,.3,'block');
    const q=blockAt(h,0,'core',0,F*.291,0,1.38,F*.582,1.38,0x654733,51);
    for(let i=0;i<9;i++){
       const t=i*TAU/9,X=sin(t),Z=cos(t);
       const p=blockAt(h,0,'wall',X*3.53,F*.683,Z*3.53,2.638,2.57,.293,i===0||i===4?0x4e8991:c,i===0||i===4?6:51,t);
       band(h,p,X*3.644,F*.817,Z*3.644,2.741,.25,1.875,0x7a493c,51,t,-.39);
       for(let j=0;j<3;j++)band(h,p,X*(2.634-.824*j),F*(.87+j*.056),Z*(2.634-.824*j),2.141-.611*j,.321,1.397,0x764133,49,t,-.566);
       band(h,q,X*1.676,F*.443,Z*1.676,.378,F*.367,.361,0x754632,51,t,.71);
       band(h,p,X*3.823,F*.559,Z*3.823,3.211,.247,2.355,0x8b5f42,51,t);
       band(h,p,X*4.712,F*.661,Z*4.712,3.269,.134,.133,0x72472b,51,t)
    }
    blockAt(h,0,'floor',0,F*.559,0,7.181,.315,7.181,0xa9815a,51);
    return h
 }

function build(row,array){
    sand.length=0;
    for(let k=0;k<2;k++)house(633.577+k*2.498,372.72+k*2.981,k);
    kioskSign(88,633.29,374.56,5.026,-1.97,517);
    kioskSign(88,584.32,391.513,7.033,-1.143,514);
    kioskSign(88,598.26,405.11,6.131,-HPI,515);
    kioskSign(88,640.19,390.956,6.831,-2,516);
    for(let i=-2;i<=2;i++){
       for(let j of [-1,1])net(i,j);
       for(let j of [1,-1]){
          const [x,z]=U(i*18.73,j*29.08);
          parasol(x,z,j>0?A+PI:A,i+2);
          parkBench(...U(i*18.73+5.325,j*29.09),j>0?A+PI:A,'江滩 · 沙排场')
       }
    }
    for(let i=0;i<8;i++){
       const [x,z]=P(637.4+i*.761,389.22);
       parasol(x,z,3.191,i)
    }
    // Sculptural twin white canopies over the water-sports desk.
    for(let k=0;k<2;k++){
       const [x,z]=P(k?621.013:613.48,k?394.421:394.105);
       const b=site(k?'江滩 · 水上运动馆':'江滩 · 皮划艇码头',x,z,k?31:26,k?20.22:26.24,9.1,1,k?-.14:.11,'block');
       const n=18,w=b.w*.44,r=b.d*.435;
       for(let j=0;j<n;j++){
          const a=j*TAU/n,X=sin(a),Z=cos(a),q=blockAt(b,0,'wall',X*w,2.28,Z*r,4.83,4.56,.47,0x79b1c4,6,a);
          band(b,q,X*w,2.28,Z*r,.48,4.755,.789,0xe5e2d8,4,a);
          band(b,q,X*w,4.668,Z*r,5.19,.351,4.61,0xe3dcd1,4,a)
       }
       for(let i=0;i<9;i++){
          const s=i*.111,z=sqrt(1-s*s);
          const q=blockAt(b,0,'trim',0,4.711+s*5,0,b.w*z,.809,b.d*z,0xf3f5f8,4,0,1,1,1,pillars)
       }
    }
    for(let [x,z,a] of [[600.524,371.111,2.451],[627.09,364.252,-1.157],[597,349,.89],[623,335,1.01],[631.21,389,4.03],[636.622,391.199,2.582],[604.14,382.7,1.134],[616.872,397.136,3.14],[624.691,399.11,3.051],[642,398.08,3.11],[646.99,397.947,2.17],[631.824,417.913,1.207],[599.41,422.282,1.79]]){
       const [X,Z]=P(x,z);
       if(freePlot(X,Z,2.702,2.31,a,1,1.648))parkBench(X,Z,a,'江滩 · 观水台')
    }
    for(let [u,v,sign] of [[596,318,1],[599,330,-1],[599,340,1],[606,321,-1],[614.83,318.4,1]]){
        const x=P(u,v),w=31.836,d=20.522,a=sign<0?.177:-.31;
        if(!freePlot(...x,w,d,a,1.58,3.344))continue;
        const b=cornerOffice(R,u,v,w,d,141.44,45,'龙湖 · 世纪峰景',{skin:412,glass:0xf2ece6,frame:0xc7b9a0,arcs:2,rad:4.08,poster:0,side:1,rot:a,pitch:3.47,lip:.272,clad:2.141,edge:true});
        for(let l=0;l<9;l++){
           let x=streetSide(b,0);
           for(let j=0;j<5;j++){
             const y=b.H/45*(l*5+j)+.063;
             const t=x.put(l,'trim',1.721,y,.851,14.82,.226,1.75,0xc1b89e,48);
             x.trim(t,1.72,y+.595,1.713,14.67,.99,.176,0x7194a2,6,3,.262)
           }
        }
    }
    row(88,'龙湖 · 世纪峰景','ivory',45,32.994,20.68,-.119,[[597.21,302.88],[609.24,308.96],[596.72,310],[616.77,327.97,42,.157],[606.99,335.72,45,-.274]],2);
    row(88,'世纪 · 河畔驿站','white',2,33.12,15.184,.077,[[600.38,385.03,2,1.222],[592.28,393.721,1,-.45],[631.438,400.61,1,.336],[632.351,406.861,1,.727]]);
    row(88,'成达佳园','ash',29,41.115,17.79,.335,[[570.72,406.16,29,.648],[578.83,405.64,26,.811],[574.73,415.477,23,.742],[580.63,420.32,24,.402],[578.591,432.773,26,.283],[572.732,425.64,25,.013],[558.817,421.713,27,.314],[563.413,432.284,25,-.096]]);
    row(88,'新会展 · 桐梓林','sky',24,39.7,17.884,.228,[[557.84,438.321],[568.3,439.17],[585.29,431.81,23,-.151],[589.056,422.34,4,.269,44.44,26.938,'gold'],[594.488,428.31],[604.17,429],[603.122,421.499,7,-.043,33.177,18.026,'fog'],[617.57,422,4,.463,49.41,24.312,'warm'],[610.274,427.26,5,.613,35.199,20.113,'ink']]);
    row(88,'江心 · 草坪展厅','white',2,25.24,15.15,.23,[[660.774,326.441,2,-.377],[666.92,327.3,1,-.561],[665.433,342.29,2,-1.265]]);
    row(88,'府河人家','ash',13,41.6,17.83,.137,[[686.66,316.56,9,.772],[693.128,311.368],[685.28,327.71,17,-.155],[693.63,332.421,14,-.766],[685.066,339.77],[692.973,344.74],[687.817,352.8],[686.112,363.924,13,.571],[693.81,369.79],[688.22,380.62,5,.061,56.718,23.007,'ink']]);
    for(let j of [[660.26,329,669.83,371.82,121,28,1.36],[570,281,630,344,398,553,1.286],[636,319,652,379,212,81,1.389],[568,349,597,415,393,72,1.142],[600,339,633,387,240,715,1.344],[554,404,602,437,276,122,1.286],[624,364,650,380,171,212,1.268],[622,395,648,429,133,269,1.38],[680,283,697,391,121,512,1.126]])grove(88,...j,(x,z)=>x>597&&x<626&&z>392&&z<414||x>630&&x<637&&z>369&&z<380||x>633&&x<646&&z>379&&z<395);
    for(let a of [[591.981,369,595.41,344],[606.62,305.13,593.18,317.68],[639.48,399.237,632.558,411.997],[637.913,368.18,629.84,358.34],[583.16,379.82,593.88,384.19],[608.168,343.38,596,351.35],[571,416,581.147,407.349]])hedgerow(88,...a,1.263,536,7.83);
 }

 const sandColors=[0xffc934,0xf8fcff,0x1789ca];
 const netOn=c=>!c.o.dead&&c.poles.every(p=>!p.dead);
 const ring=(x,y,z,r,color,n=21,angle=0)=>{
    for(let j=0;j<n;j++){
       const a=angle+TAU*j/n;
       drops.add(trs(m1,x+sin(a)*r,y,z+cos(a)*r,5.47*r/n,.041,.068,a),color,7)
    }
 };
 function target(c){
    const n=c.times%5,u=[0,1.889,-2.45,2.59,-1.644][n],v=-[4.944,3.551,5.94,6.285,3.447][n];
    return {x:c.mid.x+u*cos(A)+v*sin(A),z:c.mid.z-u*sin(A)+v*cos(A),r:[2.19,1.843,1.577,1.443,1.33][n]}
 }
 function near(){
    if(!guard||vehicle||shootout||race||playing(guard)||player.fly||player.swim||player.stool||player.y>1.02||player.y<-.442||director)return null;
    for(let c of sand)if(abs(player.x-c.x)<2.96&&abs(player.z-c.z)<2.96&&netOn(c)&&blip(c,player)<2.74)return c;
    return null
 }
 // The dotted arc and the physics step use the same initial velocity and the same gravity.
 function flight(c){
    const y=1.875,h=6.987,G=14.22;
    const T=(h+sqrt(h*h+2*G*(y-.128)))/G;
    const L=clamp(13.29+player.p*18.71,7.056,20.165);
    const a=player.a,x=player.x+sin(a)*.413,z=player.z-cos(a)*.413;
    const dx=L*sin(a),dz=-L*cos(a);
    const v=(x-c.mid.x)*sin(A)+(z-c.mid.z)*cos(A),dv=dx*sin(A)+dz*cos(A);
    const net=-v/(abs(dv)>.0001?dv:.0001);
    const u=(x+net*dx-c.mid.x)*cos(A)-(z+net*dz-c.mid.z)*sin(A);
    const time=net*T,y2=y+h*time-.5*G*time*time;
    const blocked=net>0&&net<1&&abs(u)<4.815&&y2<2.549;
    return {x,z,y,T,h,G,dx,dz,blocked,net,t:0}
 }
 function serve(){
    const c=near();if(!c)return false;
    if(c.b||c.miss>0)return true;
    c.b=flight(c);
    player.wave=.419;kick=.098;handFire=fireKey=false;sfx('bonk',.67);return true
 }
 function hint(){
   const c=near();if(!c)return '';
   if(c.b)return '沙排发球  '+(c.times%5+1)+' / 5';
   return (touchUI?'点发球':'按 E 发球')+'　转向瞄准，抬头增加距离'
 }
 const proj=(b,s)=>[b.x+b.dx*s,b.y+b.h*b.T*s-.5*b.G*b.T*b.T*s*s,b.z+b.dz*s];
 function result(c,b){
    const dest=target(c),r=hypot(b.x+b.dx-dest.x,b.z+b.dz-dest.z),hit=r<dest.r+.1&&!b.blocked;
    c.times++;
    if(hit){
       c.chain++;c.success++;
       guard.serves=(guard.serves||0)+1;
       award(r<.55?240:165,'江滩 · 落点');sfx('chime',.7)
    }else c.chain=0;
    const tick=(hit?(r<.55?'压中圆心':'漂亮发球'):b.blocked?'触网了，抬高点':'偏了 '+max(.1,r-dest.r).toFixed(1)+' 米');
    if(c.times%5===0){
       const gain=c.success>=3&&typeof addSnacks==='function'&&addSnacks(1);
       guard.bestServe=max(guard.bestServe||0,c.success);
       toast('沙排五球　命中 '+c.success+' / 5'+(gain?'　零食 +1':''),2.82);c.success=0
    }else toast(tick+'　'+c.success+' 中 / '+c.times%5+' 球',1.35)
 }
 function tick(dt){
   for(const c of sand){
      c.miss=max(0,c.miss-dt);
      const b=c.b;if(!b)continue;
      if(!guard||!netOn(c)||playing(guard)||vehicle||blip(player,c)>31||director){c.b=null;continue}
      b.t+=dt;
      if(!b.end&&b.t>=b.T*(b.blocked?b.net:1)){
         b.end=b.t;result(c,b);sfx('bonk',.326)
      }
      if(b.end&&b.t-b.end>.624){c.b=null;c.miss=.122}
   }
 }
 function paintBall(x,y,z,spin){
   frag.add(trs(m1,x,y,z,.273,.273,.273,spin),sandColors[0],4);
   for(let i=1;i<3;i++){
      const h=spin*1.46+i*PI;
      frag.add(trs(m1,x+sin(h)*.043,y+cos(h)*.043,z,.228,.228,.284,h,0,spin),sandColors[i],4)
   }
 }
 function draw(){
   const c0=near();
   for(let c of sand){
      if(blip(camera.position,c)>96||!netOn(c))continue;
      const b=c.b;
      if(!b){
         const y=groundAt(c.x,c.z,.28);
         paintBall(c.x,y+.155,c.z,.4);
         if(guard&&blip(player,c)<42&&!playing(guard))ringFloorCross(c)
      }else{
         const s=b.end?(b.blocked?b.net:1):min(1,b.t/b.T);
         let [x,y,z]=proj(b,s);
         if(b.end){
            const f=b.t-b.end;
            if(b.blocked){x-=f*b.dx*.139;z-=f*b.dz*.139;y=max(.128,y-f*4)}
            else{x+=f*b.dx*.239;z+=f*b.dz*.239;y+=abs(sin(f*7.42))*.713*(1-f)}
         }
         paintBall(x,y,z,b.t*6.467)
      }
      if(c0!==c||b?.end)continue;
      const t=target(c);
      ring(t.x,.089,t.z,t.r,0xffcd3a,26,sim*.437);
      ring(t.x,.089,t.z,.55,0xff7c4f,12);
      if(!b){
         const f=flight(c);
         for(let j=2;j<=13;j++){
            const [x,y,z]=proj(f,j/13);
            drops.add(trs(m1,x,y,z,.086,.076,.076,sim),f.blocked?0xfb6731:0x97ffe9,7)
         }
         ring(f.x+f.dx,.081,f.z+f.dz,.308,0xa0ffdc,10)
      }
   }
 }
 function hud(){
    if(!guard||vehicle||playing(guard)||director||!sand.length||abs(player.x-sand[0].x)>119)return;
    const c=near();
    if(c&&!c.b?.end){
       const t=target(c),a=projected(t.x,1.085,t.z),heading=atan2(t.x-player.x,player.z-t.z),delta=atan2(sin(heading-player.a),cos(heading-player.a));
       const advice=abs(delta)>1.023?(delta<0?'← 向左转到球网':'向右转到球网 →'):'发球靶　'+(c.times%5+1)+' / 5';
       if(a.in)worldText(advice,a.x,a.y-10,'#ffe269',15);
       else worldText(advice,innerWidth*.5,innerHeight*.339,'#ffdb71',14)
    }else if(!c){
       let n=0;for(let p of sand){
          if(blip(player,p)>32||!netOn(p))continue;
          const a=projected(p.x,1.119,p.z);
          if(a.in){worldText('沙排发球',a.x,a.y,'#ffda7d',13);if(++n>=2)break}
       }
    }
 }
 return {lakes,build,sand,near,serve,hint,tick,hud,draw,target}
})();

