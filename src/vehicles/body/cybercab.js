// 赛博出租 · Cybercab（style = 48）：纯代码原生 MeshKit 建模（方案 A 终版）
// 包含：香槟金平滑溜背车身、补满前后圆弧轮眉、齐平嵌入前贯穿白灯+琥珀角灯+后贯穿绯红尾灯、
// 无外后视镜 FSD 三角侧视饰件、无后挡风全封闭溜背（无车背字母）、100% 无方向盘双座+悬浮巨屏内饰、
// 独立前小后大纯平金色封闭圆盘轮盖，以及左右斜向上掀开无框蝴蝶门实时动画！
const cybercabModels=[];
const cybercabHinge=[.86,.80,-.82];

function cyberHull(g,halfProfiles,col,mat=0,capStart=true,capEnd=true,smoothGroup=2){
 const prevS=g.s;g.s=smoothGroup;
 const rows=halfProfiles.map(pts=>{
   const ring=[];
   for(let i=0;i<pts.length;i++)ring.push(pts[i]);
   for(let i=pts.length-2;i>=1;i--)ring.push([-pts[i][0],pts[i][1],pts[i][2]]);
   return ring
 });
 g.strip(rows,col,true,mat);
 if(capStart){g.s=0;g.face(rows[0].slice().reverse(),col,mat)}
 if(capEnd){g.s=0;g.face(rows[rows.length-1],col,mat)}
 g.s=prevS
}

function cyberWheelMesh(r,w,side){
 const g=new MeshKit(0);
 // 低扁平哑黑橡胶外胎 + 微收胎肩
 g.disc(0,0,0,r,w,0x16191e,0,tyre,28);
 g.disc(side*(w*.47),0,0,r*.94,.024,0x1f242c,0,tyre,24);
 // 标志性纯平微凸香槟金封闭大圆盘轮盖（绑定 body 主漆面！）+ 中心微凹轴心点
 const discR=r*.815,rimX=side*(w*.50);
 g.disc(rimX+side*.010,0,0,discR,.018,body,0,0,28);
 g.disc(rimX+side*.017,0,0,discR*.62,.012,body,0,0,24);
 g.disc(rimX+side*.024,0,0,.032,.008,0x8c7038,0,alloy,14);
 return g.batch(48)
}

function cyberDoorBuild(s){
 const dg=new MeshKit(2.12),dv=new MeshKit(2.12);
 const hx=s*cybercabHinge[0],hy=cybercabHinge[1],hz=cybercabHinge[2];
 const lx=x=>s*x-hx,ly=y=>y-hy,lz=z=>z-hz;
 const doorStations=[
   [-.82,.915,.950,.885,.275,.59,.875],
   [-.45,.920,.958,.885,.275,.61,.900],
   [ .05,.922,.962,.880,.275,.63,.930],
   [ .62,.918,.952,.862,.275,.64,.965]
 ];
 dg.s=3;
 const dRows=doorStations.map(([z,wl,wm,wt,yl,ym,yt])=>{
   const ring=[
     [lx(wl-.055),ly(yl),lz(z)],
     [lx(wl),ly(yl),lz(z)],
     [lx(wm),ly(ym),lz(z)],
     [lx(wt),ly(yt),lz(z)],
     [lx(wt-.055),ly(yt-.008),lz(z)],
     [lx(wm-.085),ly(ym),lz(z)]
   ];
   return s>0?ring:ring.reverse()
 });
 dg.strip(dRows,body,true,0);
 dg.s=0;
 dg.face(dRows[0].slice().reverse(),body,0);
 dg.face(dRows[dRows.length-1],body,0);

 // 车门内侧极简炭灰饰板与扶手
 dg.box(lx(.838),ly(.58),lz(-.08),.055,.40,1.30,0x252a32,matte);
 dg.box(lx(.790),ly(.56),lz(-.02),.078,.072,.76,0x151920,matte);

 // 车门下中段斜向赛博风格 CYBERCAB 几何贴饰折线（纯几何零外部贴图，离线包轻量化呈现！）
 const strokes=[
   [-.68,.43,-.61,.47],[-.68,.43,-.61,.40],
   [-.56,.47,-.52,.43],[-.48,.47,-.52,.43],[-.52,.43,-.55,.36],
   [-.43,.49,-.45,.39],[-.43,.46,-.37,.46],[-.37,.46,-.44,.42],[-.44,.42,-.36,.40],[-.36,.40,-.45,.39],
   [-.31,.46,-.24,.46],[-.31,.46,-.33,.39],[-.33,.39,-.25,.39],[-.32,.425,-.26,.425],
   [-.19,.46,-.21,.39],[-.19,.46,-.12,.46],[-.12,.46,-.19,.42],[-.19,.42,-.12,.39],
   [-.05,.46,-.10,.42],[-.10,.42,-.03,.40],
   [ .01,.39, .07,.48],[ .07,.48, .09,.39],[ .01,.42, .11,.43],
   [ .16,.50, .13,.39],[ .14,.44, .22,.44],[ .22,.44, .14,.40],[ .14,.40, .23,.40],
   [-.08,.45, .03,.34]
 ];
 for(const [z1,y1,z2,y2] of strokes){
   // 左门(s<0)从外看左→右为 -Z→+Z；右门(s>0)从外看左→右为 +Z→-Z，须绕字标中心 z=-0.22 翻转 z 保持正常正序阅读！
   const Z1=s>0?-.44-z1:z1,Z2=s>0?-.44-z2:z2;
   const x1=.950+(1-abs((y1-.31)/.24-.35)*1.1)*.012+.006;
   const x2=.950+(1-abs((y2-.31)/.24-.35)*1.1)*.012+.006;
   dg.pipe([lx(x1),ly(y1),lz(Z1)],[lx(x2),ly(y2),lz(Z2)],.008,.010,0x14181e,matte)
 }

 // 全密封无框侧窗玻璃（上沿压入 A 柱与车顶纵梁、下沿压入车门顶槽、后沿贴齐 z=0.628）
 const wRows=[
   [[lx(.878),ly(.862),lz(-.825)],[lx(.768),ly(.948),lz(-.825)]],
   [[lx(.879),ly(.874),lz(-.640)],[lx(.722),ly(1.078),lz(-.640)]],
   [[lx(.878),ly(.896),lz(-.320)],[lx(.652),ly(1.258),lz(-.320)]],
   [[lx(.876),ly(.912),lz(-.080)],[lx(.614),ly(1.344),lz(-.080)]],
   [[lx(.872),ly(.928),lz( .160)],[lx(.605),ly(1.358),lz( .160)]],
   [[lx(.866),ly(.944),lz( .420)],[lx(.603),ly(1.338),lz( .420)]],
   [[lx(.858),ly(.954),lz( .628)],[lx(.602),ly(1.300),lz( .628)]]
 ];
 const wFixed=s>0?wRows:wRows.map(r=>[r[1],r[0]]);
 dv.strip(wFixed,0x162431,false,pane);
 // 背面一层确保蝴蝶门打开时从内侧看侧窗玻璃也完整可见
 const wBack=wFixed.map(r=>[r[1],r[0]]);
 dv.strip(wBack,0x162431,false,pane);

 return {g:dg.batch(24),v:dv.batch(24,true)}
}

function buildCybercabModel(level){
 const g=new MeshKit(2.12),v=new MeshKit(2.12);
 const close=level===0,far=level===2;
 const zF=-1.30,zR=1.30,rF=.365,rR=.395,fAw=rF+.036,rAw=rR+.040;
 const matteBlk=0x1b2028,glossBlk=0x0d1117,cabinGray=0x262c35,seatBlk=0x14181f;
 const fCut=z=>{const u=abs(z-zF);return u<fAw?rF+sqrt(max(0,fAw*fAw-u*u)):(z<zF?.175:.270)};
 const rCut=z=>{const u=abs(z-zR);return u<rAw?rR+sqrt(max(0,rAw*rAw-u*u)):(z<zR?.275:.435)};

 // 1. 底部哑光黑电池底盘 + 左右防刮侧裙 + 轮拱内衬罩
 g.box(0,.20,.02,1.34,.11,3.68,0x14181e,matte);
 for(const s of both){
   const sk=[
     [[s*.72,.15,-.84],[s*.90,.16,-.84],[s*.935,.28,-.84],[s*.76,.28,-.84]],
     [[s*.72,.15, .00],[s*.91,.16, .00],[s*.945,.28, .00],[s*.76,.28, .00]],
     [[s*.72,.16, .82],[s*.90,.17, .82],[s*.935,.29, .82],[s*.76,.29, .82]]
   ];
   const rows=s>0?sk:sk.map(r=>r.slice().reverse());
   g.strip(rows,matteBlk,true,matte);
   g.face(rows[0].slice().reverse(),matteBlk,matte);g.face(rows[2],matteBlk,matte)
 }
 if(!far){
   const liner=(zAxle,r,aw,xT,w)=>{
     for(const s of both){
       const rows=[];
       for(let i=0;i<=10;i++){
         const ang=mix(-.15,PI+.15,i/10),cz=zAxle-cos(ang)*(aw-.01),cy=max(.16,r+sin(ang)*(aw-.01));
         rows.push([[s*(xT-w*.65),cy,cz],[s*(xT+w*.40),cy,cz]])
       }
       g.strip(s>0?rows:rows.map(r=>[r[1],r[0]]),0x0c0f14,false,matte);
       g.disc(s*(xT-w*.60),r+.03,zAxle,aw-.02,.04,0x0b0e13,0,matte,14)
     }
   };
   liner(zF,rF,fAw,.835,.22);liner(zR,rR,rAw,.845,.24)
 }

 // 2. 前段车壳：紧贴前轮圆弧补满下角，并在 z=-0.82 与车门前沿 100% 平滑对齐
 const frontA=[
   [-2.12,.65,.72,.60,.23,.44,.562,.582],
   [-2.04,.78,.85,.72,.195,.46,.585,.625],
   [-1.88,.87,.92,.81,.175,.50,.640,.678],
   [-1.71,.915,.948,.855,.175,.54,.700,.725],
   [-1.67,.920,.952,.862,fCut(-1.67),.60,.715,.738],
   [-1.58,.926,.956,.868,fCut(-1.58),.70,.745,.762],
   [-1.44,.930,.960,.874,fCut(-1.44),.77,.782,.790],
   [-1.30,.932,.960,.878,fCut(-1.30),.79,.808,.812],
   [-1.14,.928,.958,.880,fCut(-1.14),.76,.830,.832],
   [-.98,.922,.954,.882,fCut(-.98),.68,.850,.850],
   [-.90,.918,.952,.884,fCut(-.90),.62,.862,.858],
   [-.875,.916,.951,.884,.270,.60,.866,.860],
   [-.82,.915,.950,.885,.275,.59,.875,.864]
 ];
 cyberHull(g,frontA.map(([z,wl,wm,wt,yl,ym,yb,yc])=>{
   const midY=max(yl+.018,min(yb-.018,ym));
   return [[0,max(.20,yl*.45+.12),z],[wl,yl,z],[wm,midY,z],[wt,yb,z],[0,yc,z]]
 }),body,0,true,true,2);

 // 底部熏黑梯形进气前唇 + 细格栅 + 前视鱼眼摄像头
 cyberHull(g,[
   [[0,.155,-2.10],[.64,.155,-2.10],[.67,.255,-2.10],[0,.255,-2.10]],
   [[0,.148,-2.02],[.76,.152,-2.02],[.79,.275,-2.02],[0,.275,-2.02]],
   [[0,.150,-1.84],[.83,.158,-1.84],[.86,.275,-1.84],[0,.275,-1.84]]
 ],matteBlk,matte,true,true,0);
 g.box(0,.215,-2.082,1.04,.084,.032,0x080a0e,matte);
 if(close){
   for(let i=-1;i<=1;i++)g.box(0,.215+i*.024,-2.096,.98,.010,.012,0x2a313c,matte);
   g.disc(0,.236,-2.098,.024,.020,0x0a0d12,2,matte,10)
 }

 // 齐平贴壳前贯穿亮白 LED 日行灯带 + 两端琥珀角灯 + 侧竖条示廓灯 + 齐平 FSD 侧视三角饰件
 const frontEdge=[
   [0,.566,-2.124,0,.530,-2.124],
   [.30,.564,-2.124,.30,.528,-2.124],
   [.58,.562,-2.124,.62,.524,-2.124],
   [.65,.574,-2.082,.70,.536,-2.082],
   [.72,.586,-2.041,.77,.548,-2.041],
   [.768,.613,-1.960,.815,.574,-1.960],
   [.796,.629,-1.912,.840,.590,-1.912]
 ];
 const fullEdge=[];
 for(let i=frontEdge.length-1;i>=1;i--){const e=frontEdge[i];fullEdge.push([-e[0],e[1],e[2],-e[3],e[4],e[5]])}
 for(let i=0;i<frontEdge.length;i++)fullEdge.push(frontEdge[i]);
 const band=(i0,i1,fb,ft,eps)=>{
   const rows=[];
   for(let i=i0;i<=i1;i++){
     const [xt,yt,zt,xb,yb,zb]=fullEdge[i];
     const nx=xt===0?0:(xt>0?1:-1)*(abs(xt)>.57?.68:0),nz=abs(xt)>.57?-.72:-1;
     rows.push([
       [mix(xb,xt,fb)+nx*eps,mix(yb,yt,fb),mix(zb,zt,fb)+nz*eps],
       [mix(xb,xt,ft)+nx*eps,mix(yb,yt,ft),mix(zb,zt,ft)+nz*eps]
     ])
   }
   return rows
 };
 g.strip(band(0,fullEdge.length-1,0,1,.003),glossBlk,false,matte);
 g.strip(band(1,fullEdge.length-2,.34,.90,.006),led,false,0);
 g.strip(band(0,1,.34,.90,.006),indic,false,0);
 g.strip(band(fullEdge.length-2,fullEdge.length-1,.34,.90,.006),indic,false,0);
 if(!far){
   for(const s of both){
     const xLow=mix(.87,.915,.58),xMid=mix(.92,.948,.58);
     const sm=[
       [[s*(mix(xLow,xMid,.22)+.004),.25,-1.795],[s*(mix(xLow,xMid,.22)+.004),.25,-1.768]],
       [[s*(mix(xLow,xMid,.68)+.004),.40,-1.795],[s*(mix(xLow,xMid,.68)+.004),.40,-1.768]]
     ];
     g.strip(s>0?sm:sm.map(r=>[r[1],r[0]]),indic,false,0);
     // 齐平 FSD 侧视三角摄像头饰件（无外后视镜）
     const tri=[
       [[s*.908,.818,-.955],[s*.908,.818,-.855]],
       [[s*.924,.778,-.908],[s*.924,.778,-.902]]
     ];
     g.strip(s>0?tri:tri.map(r=>[r[1],r[0]]),glossBlk,false,matte)
   }
 }

 // 3. 后段车壳：紧贴后轮拱补满下角 + 平滑弧线无后窗全封闭溜背（无车背字母！）+ 垂直切尾
 const rearZ=[.62,.855,.90,.98,1.12,1.30,1.48,1.62,1.71,1.76,1.94,2.08];
 const rearTopY=z=>{
   const t=clamp((z-.62)/(2.08-.62)),ease=t*t*(1.32-.32*t);
   return mix(1.316,.956,ease*.65+t*.35)
 };
 cyberHull(g,rearZ.map(z=>{
   const t=clamp((z-.62)/(2.08-.62));
   const wl=mix(.918,.835,Math.pow(t,1.55)),wm=mix(.952,.855,Math.pow(t,1.75));
   const ws=mix(.862,.805,Math.pow(t,1.35)),wr=mix(.605,.715,Math.pow(t,1.65));
   const yl=rCut(z),yb=.965+sin(t*PI)*.055-t*.017,yr=rearTopY(z);
   const ym=max(yl+.022,min(yb-.022,mix(.64,.72,t)));
   return [[0,max(.28,yl*.45+.16),z],[wl,yl,z],[wm,ym,z],[ws,yb,z],[wr,yr-.010,z],[0,yr,z]]
 }),body,0,true,true,2);

 // 齐平嵌入亮黑尾饰条 + 贯穿式绯红尾灯带 + 厚实哑黑后杠 + 黑金 CYBERCAB 牌照 + 齐平红反光条
 g.box(0,.922,2.082,1.48,.044,.010,glossBlk,matte);
 g.box(0,.884,2.084,1.46,.030,.010,stop,0);
 g.box(0,.862,2.082,1.40,.014,.008,stop,0);
 cyberHull(g,[
   [[0,.17,1.86],[.87,.18,1.86],[.895,.435,1.86],[0,.435,1.86]],
   [[0,.19,2.09],[.79,.20,2.09],[.835,.435,2.09],[0,.435,2.09]]
 ],matteBlk,matte,true,true,0);
 g.box(0,.312,2.093,.46,.142,.010,0x11151b,matte);
 g.box(0,.312,2.099,.42,.012,.005,0xd8b468,alloy);
 for(const s of both)g.box(s*.675,.422,2.092,.22,.018,.008,stop,0);

 // 4. 座舱顶部结构：平滑收口 A/C 柱纵梁 + 零缝隙前风挡与全景天幕 + 平滑后侧三角黑小窗
 const archPts=[
   [-.94,.855,.785],[-.64,1.075,.725],[-.32,1.255,.655],
   [-.08,1.342,.618],[.16,1.358,.608],[.42,1.338,.606],
   [.62,1.298,.605],[.74,1.274,.603]
 ];
 for(const s of both){
   g.s=2;
   const rows=archPts.map(([z,y,x],idx)=>{
     const taper=idx>=archPts.length-2?(idx===archPts.length-1?.25:.75):1;
     const ring=[
       [s*(x-.062),y+.008*taper,z],
       [s*(x-.002*(1-taper)),y+.008*taper,z],
       [s*(x+.006*taper),y-.032*taper,z],
       [s*(x-.055),y-.028*taper,z]
     ];
     return s>0?ring:ring.reverse()
   });
   g.strip(rows,body,true,0);
   g.s=0;g.face(rows[0].slice().reverse(),body,0);g.face(rows[rows.length-1],body,0)
 }
 // 全景天幕 + 前风挡（共用 z=-0.20 顶边顶点，边缘压入 A 柱纵梁内部彻底零缝隙！）
 const roofGlass=[
   [[-.635,1.305,-.20],[0,1.328,-.20],[.635,1.305,-.20]],
   [[-.608,1.348, .16],[0,1.368, .16],[.608,1.348, .16]],
   [[-.606,1.330, .42],[0,1.346, .42],[.606,1.330, .42]],
   [[-.605,1.300, .63],[0,1.314, .63],[.605,1.300, .63]]
 ];
 v.strip(roofGlass,0x14222f,false,pane);
 const windGlass=[
   [[-.815,.848,-.94],[0,.858,-.98],[.815,.848,-.94]],
   [[-.735,1.066,-.64],[0,1.084,-.67],[.735,1.066,-.64]],
   [[-.665,1.248,-.32],[0,1.270,-.34],[.665,1.248,-.32]],
   [[-.635,1.305,-.20],[0,1.328,-.20],[.635,1.305,-.20]]
 ];
 v.strip(windGlass,0x162533,false,pane);

 // 平滑贴壳后侧三角黑小窗
 const rearSurf=(z,hR)=>{
   const t=clamp((z-.62)/(2.08-.62));
   const ws=mix(.862,.805,Math.pow(t,1.35)),wr=mix(.605,.715,Math.pow(t,1.65));
   const yb=.965+sin(t*PI)*.055-t*.017,yr=rearTopY(z)-.010;
   return [mix(ws,wr,hR)+.012,mix(yb,yr,hR),z]
 };
 for(const s of both){
   const pt=(z,h)=>{const p=rearSurf(z,h);return [s*p[0],p[1],p[2]]};
   const qRows=[
     [pt(.620,.03),pt(.620,.94)],
     [pt(.750,.04),pt(.750,.78)],
     [pt(.900,.06),pt(.900,.52)],
     [pt(1.040,.08),pt(1.040,.28)],
     [pt(1.150,.12),pt(1.150,.15)]
   ];
   g.strip(s>0?qRows:qRows.map(r=>[r[1],r[0]]),0x0b121a,false,matte)
 }

 // 5. 100% 无方向盘双座内饰 + 悬浮横屏 + 梯形密闭后隔板（去掉顶部双白板，全景天幕完全通透）
 if(!far){
   g.box(0,.275,-.08,1.54,.035,1.50,0x10141a,matte);
   cyberHull(g,[
     [[0,.28,.58],[.74,.28,.58],[.74,.90,.58],[.52,1.24,.58],[0,1.24,.58]],
     [[0,.28,.62],[.74,.28,.62],[.74,.90,.62],[.52,1.24,.62],[0,1.24,.62]]
   ],0x0f1217,matte,true,true,0);
   // 极简深灰横向中控台 + 贯穿拉丝亮银槽（零方向盘、零踏板！）
   cyberHull(g,[
     [[0,.64,-.92],[.78,.64,-.92],[.80,.83,-.92],[0,.83,-.92]],
     [[0,.61,-.60],[.79,.61,-.60],[.80,.825,-.60],[0,.825,-.60]],
     [[0,.64,-.49],[.77,.64,-.49],[.78,.775,-.49],[0,.775,-.49]]
   ],cabinGray,matte,true,true,0);
   g.box(0,.736,-.486,1.50,.022,.020,0xd8e0ea,alloy);
   // 正中超大窄边框悬浮横屏（从车外透过前风挡和开门时清晰可见！）
   g.box(0,.77,-.465,.09,.06,.08,0x161a21,matte);
   g.box(0,.845,-.425,.596,.336,.022,0x0d1117,matte,0,-.15,0);
   g.box(0,.845,-.412,.560,.300,.008,0x16324a,refl,0,-.15,0);
   // 风挡顶内侧 FSD 双目摄像头黑盒
   cyberHull(g,[
     [[0,1.215,-.34],[.105,1.222,-.34],[.120,1.268,-.34],[0,1.270,-.34]],
     [[0,1.202,-.22],[.090,1.210,-.22],[.105,1.280,-.22],[0,1.282,-.22]]
   ],0x12161d,matte,true,true,0);
   // 双座纯黑皮质座椅 + 中央平直扶手
   for(const s of both){
     const sx=s*.405;
     g.box(sx,.415,.08,.56,.13,.54,seatBlk,matte,0,-.06,0);
     g.box(sx,.66,.35,.54,.44,.12,seatBlk,matte,0,-.22,0);
     g.box(sx,1.075,.445,.28,.18,.11,0x1b2028,matte,0,-.10,0)
   }
   g.box(0,.59,.16,.21,.10,.56,0x1b1f27,matte,0,-.08,0);
   g.box(0,.44,.14,.22,.22,.52,0x13171d,matte)
 }

 // 远景 LOD 把车门直接合并进主壳减少绘制开销，近/中景使用独立铰链蝴蝶门！
 if(far){
   for(const s of both){
     g.box(s*.915,.60,-.10,.08,.64,1.46,body,0);
     v.box(s*.74,1.12,-.10,.04,.42,1.40,0x162431,pane,0,0,s*.46)
   }
   return {g:g.batch(24),v:v.batch(24,true)}
 }
 return {
   g:g.batch(24),v:v.batch(24,true),
   doorL:cyberDoorBuild(-1),doorR:cyberDoorBuild(1),
   wFL:cyberWheelMesh(rF,.22,-1),wFR:cyberWheelMesh(rF,.22,1),
   wRL:cyberWheelMesh(rR,.24,-1),wRR:cyberWheelMesh(rR,.24,1)
 }
}

function drawCybercab(c){
 if(c.dead)return;
 if(c===vehicle&&!viewer&&!director&&!mutedUI&&(modeCam===1||c.nearLens))return;
 const q=camera.position,d2=(q.x-c.x)**2+(q.y-c.y)**2+(q.z-c.z)**2;
 const level=c===vehicle||d2<48**2?0:d2<115**2?1:2;
 let model=cybercabModels[level];
 if(!model)model=cybercabModels[level]=buildCybercabModel(level);
 const hp=StreetDamage.mask(c)?1:c.hullMax?clamp(c.hull/c.hullMax):1;
 const col=c.color??c.def?.color??0xcba45a;
 const condition=StreetDamage.pack(c,hp+(strike(c)?.mask||0));
 trs(O,c.x,Tyres.bodyY(c)+(c.heave||0)+pavingLift(c)-(c.def?.rideDrop||0),c.z,1,1,1,-(c.a||0),c.pitch||0,c.roll||0);
 const bm=brakeMode(c),lp=lightPack(c);
 put(model.g,O,col,condition,bm,lp,0);
 put(model.v,O,col,condition,0,0,0);
 if(level===2)return;

 // 标志性左右斜向上掀开无框蝴蝶门（由 c.door 实时驱动：上/下车自动丝滑展翼！）
 const openRaw=clamp((c.door||0)/1.15,0,1);
 const ease=openRaw*openRaw*(3-2*openRaw);
 // 根据乘客靠近侧决定哪扇门先掀开；静止迎宾或双侧开门时可同步展翼
 const openSide=c.cyberDoorSide||0; // 0=双门齐开，-1=左门，1=右门
 for(const s of both){
   const dEase=openSide===0||openSide===s?ease:0;
   const door=s<0?model.doorL:model.doorR;
   fit(O,B,s*cybercabHinge[0],cybercabHinge[1],cybercabHinge[2],1,1,1,-s*.30*dEase,-.76*dEase,s*.50*dEase);
   put(door.g,B,col,condition,bm,lp,0);
   put(door.v,B,col,condition,0,0,0)
 }

 // 四只前小后大纯平金色封闭圆盘轮（独立跟随物理悬架、前轮转向与轮转相位）
 const phase=c.tyrePhase||0;
 const steer=c.wheels?.[0]?.turn??-(c.turn||0);
 const susp=c.susp||[0,0,0,0];
 const wheelCfg=[
   [model.wFL,-.835,.365+(susp[0]||0),-1.30,steer],
   [model.wFR, .835,.365+(susp[1]||0),-1.30,steer],
   [model.wRL,-.845,.395+(susp[2]||0), 1.30,0],
   [model.wRR, .845,.395+(susp[3]||0), 1.30,0]
 ];
 for(const [wm,wx,wy,wz,st] of wheelCfg){
   fit(O,B,wx,wy,wz,1,1,1,st,phase,0);
   put(wm,B,col,hp)
 }

 // 车内乘客（无真人司机！仅在有乘客时把乘员画在右前/左前双座上）
 if(level<2){
   const seatRider=c===vehicle?player:c.passenger;
   if(seatRider&&!Takeover.leaving(c)){
     const side=(c.motorSeat===1||c.motorSeat===3)?1:-1;
     const style=seatRider===player?People.playerStyle?.():People.of?.(seatRider);
     if(style&&typeof People!=='undefined'&&People.art?.seated){
       fit(O,E,side*.405,.52,.18,1,1,1,PI,0,0);
       People.art.seated(style,E,sim,{yaw:0,nod:0,roll:0,shock:0,offset:1.71,belt:side,legs:true,hands:false})
     }
   }
 }
}
