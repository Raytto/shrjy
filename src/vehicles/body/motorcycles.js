// Cycle fittings use the same steering and pedal origins as the animated rider.
function cyclePlan(e,rows){
 if(sidecars[+e])return sidecars[+e];
 const g=new MeshKit(),b=new MeshKit(),v=new MeshKit(),wheel=new MeshKit(),arch=new MeshKit();
 const f=e?scooterSpec:cycleSpec,r=f.r,t=f.tyre,pivot=e?-.476:-.347;
 const z=q=>q-pivot;
 const copper=0xae7251,ivory=0xffefd5,damper=0x404c57;
 const masked=rows.map(p=>{
    if(!p.l&&!p.m)return false;
    const a=p.m.elements,w=hypot(a[0],a[1],a[2]),h=hypot(a[4],a[5],a[6]),d=hypot(a[8],a[9],a[10]),x=abs(a[12]),y=a[13],u=a[14]+(p.branch?pivot:0);
    if(e){
       if(p.branch){
          if(p.id===6&&x<.011)return true;
          if(x<.132&&y>1.012&&y<1.099&&w>.118)return true
       }else{
          if(x<.016&&y>.704&&y<.833&&w>.415&&d>.312)return true;
          if(x<.017&&u>.136&&w>.418&&y>.412&&y<.671)return true;
          if(x<.019&&u<-.379&&w>.374&&y>.461&&y<.81)return true;
          if(x>.189&&x<.256&&y>.505&&y<.658&&d>.137&&p.id===5)return true
       }
    }else{
       if(p.branch&&abs(x-.156)<.001&&y>.79&&d>.294&&h>.103)return true;
       if(!p.branch&&x<.009&&y>.859&&u>.08&&w>.096)return true
    }
    return false
 });
 if(e){
    spindle(g,[[-.031,0,.491,.153,.118],[.052,0,.543,.211,.19],[.207,0,.564,.243,.203],[.431,0,.599,.272,.181],
        [.647,0,.631,.274,.147],[.787,0,.674,.217,.106],[.836,0,.688,.178,.061]],
        [body,body,body,body,body,body],18,.736);
    spindle(g,[[-.142,0,.777,.149,.031],[-.066,0,.787,.202,.057],[.186,0,.784,.22,.056],
       [.369,0,.804,.231,.064],[.626,0,.811,.223,.062],[.775,0,.812,.176,.046]], [carbon,iron,ink,carbon,ink],16,.688);
    let shield=[[.286,.167,-.381],[.394,.206,-.418],[.558,.232,-.46],[.741,.251,-.493],[.812,.231,-.502],[.851,.144,-.488]];
    for(let s of both){
       const rows=shield.map(([y,w,z])=>[[0,y,z-.094],[s*w*.652,y,z-.087],[s*w*.973,y,z-.049],[s*w,y,z+.047],[s*w*.796,y,z+.116],[0,y,z+.134]]);
       g.s=173;g.strip(rows,body);g.s=0;g.face(rows[0],ink);g.face(rows[rows.length-1],body);
       const border=rows.map(q=>q[3]);
       g.rail(border,.019,.017,silver,alloy);
       g.rail([[-.003,.352,-.522],[s*.149,.373,-.512],[s*.211,.525,-.526],[s*.225,.669,-.548],[s*.187,.776,-.571]],.024,.026,ivory);
       let path=[[s*.106,.768,-.131],[s*.197,.761,-.046],[s*.225,.758,.179],[s*.244,.772,.396],[s*.226,.782,.617],[s*.161,.795,.777]];
       g.rail(path,.014,.014,ivory);
       let panel=[[s*.201,.468,.047],[s*.267,.491,.212],[s*.296,.545,.442],[s*.289,.592,.611],[s*.254,.618,.749],[s*.21,.601,.834]];
       g.link(panel,panel.map(v=>upward(v,.096)),body);g.rail(panel,.027,.024,grey);
       const side=panel.map(([x,y,z])=>[x,y+.122,z]);
       g.rail(side,.029,.037,ivory);
       g.rail([[s*.274,.567,.312],[s*.301,.603,.434],[s*.295,.637,.612],[s*.258,.66,.747]],.012,.019,0x5befe1);
       if(s>0)g.pipe([.258,.572,.328],[.292,.646,.454],.021,.013,teal,refl);
       for(let i=0;i<3;i++)g.pipe([s*.286,.581,.453+i*.051],[s*.289,.642,.497+i*.051],.019,.023,carbon);
       g.box(s*.189,.711,.951,.085,.056,.034,carbon);
       g.box(s*.192,.711,.971,.069,.044,.014,indic);
       g.pipe([s*.195,.561,.752],[s*.221,.676,.812],.043,.034,iron);
       g.box(s*.245,.289,-.176,.036,.026,.512,grey);
       b.disc(s*.298,1.053,z(-.438),.048,.133,carbon,0,matte,12);
       for(let i=0;i<6;i++)b.disc(s*(.236+i*.022),1.054,z(-.437),.048,.007,grey,0,matte,10);
       b.pipe([s*.228,1.064,z(-.462)],[s*.265,1.164,z(-.524)],.021,.024,silver);
       b.box(s*.307,1.303,z(-.569),.159,.092,.024,body,0,-.313*s,.197,.143*s);
    }
    spindle(b,[[z(-.668),0,1.052,.147,.072],[z(-.603),0,1.055,.193,.122],
      [z(-.504),0,1.058,.212,.114],[z(-.412),0,1.06,.168,.103]], [ink,body,body],16,.719);
    b.box(0,1.041,z(-.662),.294,.159,.032,navy);
    b.box(0,1.042,z(-.683),.259,.131,.024,silver);
    b.box(0,1.041,z(-.698),.223,.099,.016,led);
    for(let i=-2;i<=2;i++)b.box(.044*i,1.041,z(-.708),.019,.081,.008,0xe2f7fc,refl);
    let paneRow=[];
    for(let j=-5;j<=5;j++){
       const u=j/5;
       paneRow.push([[u*.161,1.105,z(-.593+.041*u*u)],[u*.187,1.248-.026*u*u,z(-.561+.061*u*u)]])
    }
    v.strip(paneRow,0x344f63,false,pane);b.rail(paneRow.map(x=>x[1]),.012,.012,silver,alloy);
    b.box(0,1.034,z(-.428),.119,.044,.021,ink);
    b.box(0,1.113,z(-.481),.151,.018,.064,0x36d3f1,refl)
 }else{
    spindle(g,[[.121,0,.886,.046,.019],[.192,0,.887,.068,.034],[.254,0,.891,.095,.039],[.327,0,.892,.113,.041],[.373,0,.884,.092,.031]],
      [ink,carbon,ink,carbon],16,.687);
    for(let s of both){
       g.rail([[s*.04,.878,.12],[s*.067,.878,.199],[s*.111,.893,.324],[s*.09,.903,.363]],.009,.009,grey);
       g.rail([[s*.044,.86,.206],[s*.044,.822,.252],[s*.043,.871,.313]],.011,.012,alloy);
       g.box(s*.061,.729,-.013,.016,.021,.301,bright);
       g.pipe([s*.038,.541,-.173],[s*.038,.623,-.254],.021,.028,0xffda52);
       g.box(s*.087,.664,.687,.026,.052,.099,indic);
       g.pipe([s*.034,.534,-.164],[s*.034,.679,-.303],.017,.038,body);
       g.pipe([s*.043,.548,-.181],[s*.048,.639,-.263],.018,.012,silver);
       const y=.753;
       for(let i=-3;i<=3;i++)b.pipe([.134*s,y,z(-.546+i*.043)],[.161*s,.928,z(-.58+i*.044)],.012,.012,iron);
       for(let i=0;i<3;i++)b.box(s*(.146+i*.003),.806+i*.046,z(-.587),.013,.011,.323,ink);
       b.box(s*.161,.928,z(-.579),.027,.032,.361,body);
       b.rail([[s*.171,.998,z(-.327)],[s*.213,.939,z(-.341)],[s*.188,.862,z(-.36)],[s*.137,.774,z(-.368)],[s*.058,.716,z(-.407)]],.011,.009,carbon);
       for(let i=0;i<6;i++)b.disc(s*(.182+i*.021),1.046,z(-.304),.038,.005,grey,0,matte,10);
       b.pipe([s*.173,1.034,z(-.356)],[s*.256,.999,z(-.385)],.022,.018,silver);
       g.box(s*.076,.662,.676,.033,.046,.077,body);
       g.box(s*.069,.643,.738,.024,.019,.019,stop);
       g.rail([[s*.061,.623,.737],[s*.056,.623,.631],[s*.051,.63,.445]],.017,.019,grey);
    }
    g.rail([[.095,.289,.037],[.095,.277,.295],[.092,.293,.518]],.015,.014,grey);
    g.disc(.121,.332,.022,.099,.023,silver,0,alloy,18,.089);
    for(let i=0;i<8;i++){
       const u=i*PI/4;
       g.disc(.133,.332+cos(u)*.077,.022+sin(u)*.077,.009,.011,grey,0,alloy,5)
    }
    b.disc(.129,1.097,z(-.331),.036,.033,grey,1,alloy,12);
    b.disc(.129,1.112,z(-.331),.029,.019,silver,1,alloy,12);
    b.box(0,.954,z(-.756),.231,.015,.014,grey);
    b.rail([[0,.73,z(-.466)],[0,.666,z(-.549)],[0,.669,z(-.694)]],.026,.023,iron)
 }
 const range=e?1.112:.635,arc=[];
 for(let j=0;j<=16;j++){
   const a=mix(-range,range,j/16),w=t*(e?.741:.836);
   const rad=r+(e?.043:.026);
   const P=(f,k)=>[w*f,(rad+k)*cos(a),(rad+k)*sin(a)];
   arc.push([P(-1,-.021),P(-.906,.004),P(-.541,.011),P(.44,.011),P(.906,.004),P(1,-.021)])
 }
 arch.s=192;arch.strip(arc,body);arch.s=0;
 for(let s of both)arch.rail(arc.map(row=>row[s>0?5:0]),.012,.009,carbon);
 arch.rail(arc[0],.013,.013,e?ivory:grey);
 for(let s of both){
    let r0=e?.124:.099;
    wheel.disc(s*(t*.5+.012),0,0,r0,.011,grey,0,alloy,20,r0-.021);
    wheel.disc(s*(t*.5+.014),0,0,r*.907,.008,e?0x617484:0xbcddd6,0,alloy,24,r*.881);
    const n=e?5:9;
    for(let j=0;j<n;j++){
       let a=j/n*TAU;
       wheel.pipe([s*t*.313,.051*cos(a),.051*sin(a)],[s*t*.255,r*.866*cos(a+.261),r*.866*sin(a+.261)],e?.022:.007,e?.027:.006,e?silver:grey);
       if(e)wheel.disc(s*(t*.5+.021),.109*cos(a),.109*sin(a),.009,.009,carbon,0,0,6)
    }
    const nubs=e?18:14;
    for(let j=0;j<nubs;j++){
       const a=TAU*j/nubs;
       wheel.pipe([s*t*.411,r*.986*cos(a),r*.986*sin(a)],[s*.004,r*.996*cos(a+.082),r*.996*sin(a+.082)],.009,.006,carbon,tyre)
    }
 }
 return sidecars[+e]={g:g.batch(64),b:b.batch(64),v:v.batch(64,true),wheel:wheel.batch(128),arch:arch.batch(128),masked}
}
function cycleParts(p,m,bar,c,hp,paint){
 put(p.g,m,paint,hp,brakeMode(c),lightPack(c));put(p.b,bar,paint,hp);put(p.v,bar,paint,hp);
 stamps(c,(camera.position.x-c.x)**2+(camera.position.y-c.y)**2+(camera.position.z-c.z)**2,hp)
}
function rimCycle(c,e,front,rotor,frame,y,z,paint){
 const p=sidecars[+e];if(!p)return;
 const hp=c.hullMax?clamp(c.hull/c.hullMax):1;
 put(p.wheel,rotor,paint,hp);
 if(c.mods?.rubber)bikeCompound(c,rotor,c.def.tyre,c.def.r,false);
 if(c.mods?.brakes){
    const kit=c.mods.brakes,s=front?-1:1;
    cubeAt(frame,s*(c.def.tyre*.5+.021),y+.055,z+.064,.034,.061+.02*kit,.049,kit===1?0x4795d6:0xe74031,5,0,-.427)
 }
 if(front){
   fit(frame,C,0,y,z);put(p.arch,C,paint,hp)
 }
}
// 26款 天影 TX250（方案C 银黑摩旅 · 加高风挡尾箱版）— 游戏原生 MeshKit 曲面烘焙
let tx250Cache=null;
function tx250Plan(){
 if(tx250Cache)return tx250Cache;
 const g=new MeshKit(),b=new MeshKit(),v=new MeshKit();
 const bodyBlack=0x11151b,matteDark=0x1d232b,seatCol=0x1d2026,goldCol=0xc99c3e,blueAcc=0x2b7cb3;
 const zF=-.721,zR=.656,rF=.282,rR=.258;
 // 闭合多截面实体辅助（输入右半截面点列 [x>=0,y,z]，自动镜像成密封体块）
 const closedHull=(kit,profiles,col,mat=0)=>{
   const rows=profiles.map(pts=>{
     const ring=[];
     for(let i=0;i<pts.length;i++)ring.push([pts[i][0],pts[i][1],pts[i][2]]);
     for(let i=pts.length-2;i>=1;i--)ring.push([-pts[i][0],pts[i][1],pts[i][2]]);
     return ring
   });
   kit.s=177;kit.strip(rows,col,true,mat);kit.s=0;
   kit.face(rows[0],col,mat);kit.face([...rows[rows.length-1]].reverse(),col,mat)
 };
 // 有厚度的对称平滑折面辅助（用于绝对平滑的红圈银色回旋镖侧板与尾翼）
 const slab=(kit,pts,dx,dy,dz,col,mat=0)=>{
   for(const s of both){
     const out=pts.map(p=>[s*p[0],p[1],p[2]]);
     const inn=pts.map(p=>[s*(p[0]-dx),p[1]+dy,p[2]+dz]);
     const a=s<0?[...out].reverse():out,c2=s<0?[...inn].reverse():inn;
     kit.link(a,c2,col,true,mat);kit.face(a,col,mat);kit.face([...c2].reverse(),col,mat)
   }
 };
 // 1. 前散热百叶格栅 + 短促高耸 X 形熏黑中央灯腔
 g.box(0,.40,-.44,.24,.44,.14,bodyBlack,matte,0,.14);
 for(let i=0;i<8;i++)g.box(0,.22+i*.048,-.505+i*.006,.22,.014,.024,0x27303a,matte);
 closedHull(g,[
   [[0,.63,-.74],[.10,.66,-.73],[.13,.84,-.75],[0,.91,-.76]],
   [[0,.56,-.60],[.21,.62,-.58],[.25,.95,-.60],[0,1.07,-.62]],
   [[0,.50,-.42],[.24,.54,-.40],[.25,.98,-.44],[0,1.08,-.48]]
 ],bodyBlack,matte);
 // 2. 银灰 X 形前脸双翼 + 4颗矩阵LED透镜 + X/V型日行灯 + 金属圆标
 slab(g,[[.05,.74,-.755],[.22,.70,-.64],[.28,.86,-.42],[.25,1.06,-.44],[.14,1.04,-.63]],.032,-.01,.035,body);
 for(const s of both){
   g.disc(s*.278,.92,-.39,.028,.012,0x1e252e,0,alloy,12);
   g.disc(s*.285,.92,-.39,.018,.008,silver,0,alloy,10);
   g.disc(s*.088,.80,-.725,.024,.018,bright,2,led,12);
   g.disc(s*.155,.85,-.685,.025,.018,bright,2,led,12);
   g.rail([[s*.035,.82,-.758],[s*.145,.91,-.705],[s*.225,.99,-.605]],.019,.019,bright,led);
   g.rail([[s*.04,.73,-.745],[s*.15,.68,-.665],[s*.22,.65,-.57]],.016,.016,amber,indic)
 }
 // 3. 【图2实车平滑修正】左右对称绝对平滑的银灰“回旋镖”前侧护板
 slab(g,[[.275,.72,-.44],[.260,.66,-.55],[.258,.44,-.43],[.268,.45,-.31]],.030,0,.012,body);
 slab(g,[[.268,.45,-.31],[.258,.44,-.43],[.242,.17,-.49],[.248,.17,-.38]],.030,0,.012,body);
 // 4. 加高巡航曲面大风挡（半透明玻璃材质）+ 支架 + 封闭内腿护板与TFT大屏
 const wsRows=[];
 for(let i=0;i<=6;i++){
   const t=i/6,y=mix(.95,1.48,t),z=mix(-.67,-.34,t)-sin(t*PI)*.028,w=mix(.21,.21,t);
   wsRows.push([[-w,y,z+.048],[-w*.55,y+.012,z+.01],[0,y+.018,z],[w*.55,y+.012,z+.01],[w,y,z+.048]])
 }
 v.s=178;v.strip(wsRows,0x243b4d,false,pane);v.s=0;
 for(const s of both)g.pipe([s*.12,.99,-.60],[s*.11,1.36,-.37],.018,.018,matteDark,matte);
 closedHull(g,[
   [[0,.26,-.42],[.22,.28,-.42],[.24,.72,-.40],[.21,.96,-.42],[0,1.00,-.43]],
   [[0,.24,-.30],[.20,.26,-.30],[.22,.70,-.31],[.19,.94,-.35],[0,.96,-.36]]
 ],matteDark,matte);
 g.box(0,1.01,-.45,.25,.12,.14,bodyBlack,matte,0,.34);
 g.box(0,1.04,-.39,.20,.105,.016,0x38dcff,refl,0,.42);
 // 5. 低趴亮黑中段车身主体 + 饱满12L中置龙骨 + 银灰上扬下裙护条 + 银灰锋利尾翼
 closedHull(g,[
   [[0,.16,-.46],[.21,.17,-.45],[.24,.34,-.43],[.14,.36,-.42],[0,.34,-.42]],
   [[0,.15,-.14],[.23,.17,-.14],[.25,.36,-.14],[.16,.38,-.14],[0,.35,-.14]],
   [[0,.16,.18],[.24,.20,.18],[.27,.56,.18],[.22,.72,.18],[0,.70,.18]],
   [[0,.32,.46],[.24,.36,.46],[.28,.66,.46],[.23,.80,.46],[0,.78,.46]],
   [[0,.54,.76],[.20,.58,.76],[.23,.78,.76],[.18,.86,.76],[0,.85,.76]],
   [[0,.68,.94],[.11,.71,.94],[.13,.83,.94],[.09,.87,.94],[0,.86,.94]]
 ],bodyBlack);
 closedHull(g,[
   [[0,.32,-.34],[.12,.36,-.34],[.13,.54,-.33],[0,.59,-.33]],
   [[0,.32,-.06],[.14,.37,-.06],[.15,.57,-.06],[0,.62,-.06]],
   [[0,.36,.20],[.17,.42,.20],[.18,.64,.20],[0,.69,.20]]
 ],matteDark,matte);
 g.disc(0,.625,-.08,.034,.012,silver,1,alloy,12);
 for(const s of both){
   g.box(s*.20,.28,-.22,.14,.028,.26,0x1b2128,matte,0,.42);
   g.box(s*.21,.22,.04,.15,.028,.36,0x1b2128,matte);
   const sill=[
     [[s*.215,.155,-.40],[s*.252,.165,-.40],[s*.248,.225,-.40],[s*.215,.215,-.40]],
     [[s*.225,.150,-.04],[s*.262,.165,-.04],[s*.258,.235,-.04],[s*.225,.220,-.04]],
     [[s*.228,.195,.28],[s*.268,.215,.28],[s*.264,.315,.28],[s*.228,.290,.28]],
     [[s*.215,.305,.46],[s*.255,.325,.46],[s*.245,.435,.46],[s*.215,.410,.46]]
   ].map(r=>s<0?[...r].reverse():r);
   g.strip(sill,body,true);g.face(sill[0],body);g.face([...sill[3]].reverse(),body)
 }
 slab(g,[[.275,.65,.32],[.285,.77,.46],[.252,.85,.78],[.150,.86,.94],[.170,.72,.88],[.255,.59,.56]],.036,-.008,0,body);
 // 6. 加厚舒适双人阶梯座垫（带方正腰托）
 spindle(g,[[.02,0,.68,.14,.076],[.18,0,.73,.215,.087],[.34,0,.76,.225,.092],[.44,0,.84,.215,.106],[.64,0,.87,.205,.098],[.86,0,.89,.155,.072]],
   [seatCol,seatCol,seatCol,seatCol,seatCol],16,.72);
 // 7. 鹰翼LED尾灯 + 牌照架 + 摩旅版铝合金尾架与黑银拼色流线快拆尾箱
 g.box(0,.80,.945,.22,.075,.035,bodyBlack,matte,0,-.15);
 for(const s of both){
   g.rail([[s*.025,.79,.96],[s*.10,.82,.95],[s*.16,.83,.87]],.024,.024,ruby,stop);
   g.disc(s*.18,.58,.86,.022,.015,amber,0,indic,10)
 }
 g.pipe([0,.72,.90],[0,.56,.98],.042,.034,matteDark,matte);
 g.box(0,.55,.995,.155,.11,.016,0xe9f0f5,matte,0,-.34);
 g.rail([[-.18,.86,.58],[-.19,.91,1.02],[.19,.91,1.02],[.18,.86,.58]],.034,.034,silver,alloy);
 closedHull(g,[
   [[0,.94,.78],[.18,.95,.78],[.21,1.09,.79],[.18,1.21,.81],[0,1.23,.81]],
   [[0,.93,1.00],[.21,.95,1.00],[.23,1.10,1.00],[.20,1.23,1.00],[0,1.25,1.00]],
   [[0,.95,1.18],[.17,.97,1.18],[.19,1.09,1.17],[.16,1.20,1.16],[0,1.21,1.15]]
 ],matteDark,matte);
 g.box(0,1.235,.99,.35,.032,.28,body);
 g.box(0,1.07,.77,.25,.16,.04,seatCol,matte);
 g.box(0,1.08,1.185,.24,.030,.016,ruby,stop);
 g.box(0,1.04,1.19,.18,.014,.012,blueAcc);
 // 8. 左侧CVT传动箱 + 双后减震 + 右侧粗壮上扬六边形黑排气 + 后挡泥板
 spindle(g,[[.14,-.14,.33,.072,.09],[.42,-.15,.31,.078,.095],[.68,-.14,.28,.072,.085]],[0x262e38,0x262e38],12,.8);
 for(const s of both){
   g.pipe([s*.155,rR+.02,zR-.03],[s*.165,.65,.45],.042,.042,0x2a313a,alloy);
   g.pipe([s*.17,.44,.54],[s*.17,.59,.48],.056,.056,bodyBlack,matte)
 }
 g.pipe([.13,.26,.24],[.22,.31,.44],.046,.052,0x8e9ba6,alloy);
 spindle(g,[[.42,.22,.31,.048,.056],[.54,.245,.39,.068,.085],[.84,.26,.54,.072,.092],[.93,.265,.58,.050,.066]],
   [matteDark,matteDark,matteDark],6,1);
 g.disc(.265,.585,.94,.038,.026,0x2e3640,2,alloy,8);
 g.box(.23,.46,.46,.035,.16,.08,silver,alloy,0,-.25);
 const rArc=[];
 for(let j=0;j<=8;j++){
   const a=mix(-1.15,.28,j/8),rad=rR+.032;
   rArc.push([[-.085,rR+rad*cos(a),zR+rad*sin(a)],[0,rR+(rad+.01)*cos(a),zR+(rad+.01)*sin(a)],[.085,rR+rad*cos(a),zR+rad*sin(a)]])
 }
 g.strip(rArc,matteDark,false,matte);
 // 9. 转向总成(b)：银色前挡泥板+护耳、黑波纹套前叉、包盖车把、摩旅护手罩与后视镜
 const fArc=[];
 for(let j=0;j<=10;j++){
   const a=mix(-.95,.58,j/10),rad=rF+.032;
   fArc.push([[-.078,rF+rad*cos(a),zF+rad*sin(a)],[0,rF+(rad+.012)*cos(a),zF+(rad+.012)*sin(a)],[.078,rF+rad*cos(a),zF+rad*sin(a)]])
 }
 b.s=179;b.strip(fArc,body,false);b.s=0;
 slab(b,[[.088,.54,zF-.06],[.094,.53,zF+.09],[.092,.37,zF+.07],[.082,.40,zF-.02]],.018,0,0,body);
 b.box(0,1.03,-.34,.17,.075,.11,bodyBlack,matte,0,-.15);
 for(const s of both){
   b.pipe([s*.095,rF,zF],[s*.092,.62,zF+.15],.048,.048,bodyBlack,alloy);
   for(let k2=0;k2<6;k2++){
     const t=k2/5;b.disc(s*.092,mix(.62,.78,t),mix(zF+.15,zF+.23,t),.031,.018,0x1b2026,1,tyre,10)
   }
   b.pipe([s*.092,.78,zF+.23],[s*.090,.96,zF+.31],.042,.042,0x2d3540,alloy);
   b.rail([[0,1.02,-.35],[s*.17,1.06,-.31],[s*.37,1.06,-.24]],.034,.034,0x272f3a,alloy);
   b.pipe([s*.27,1.06,-.27],[s*.39,1.06,-.23],.044,.044,0x15181e,tyre);
   b.box(s*.24,1.06,-.28,.048,.056,.052,matteDark,matte);
   b.pipe([s*.25,1.06,-.31],[s*.37,1.06,-.28],.014,.012,silver,alloy);
   b.box(s*.35,1.07,-.31,.15,.088,.028,matteDark,matte,s*.15,-.2,0);
   b.pipe([s*.24,1.07,-.29],[s*.36,1.26,-.31],.016,.016,matteDark,matte);
   b.box(s*.39,1.27,-.31,.145,.074,.026,bodyBlack,matte,-s*.22,0,s*.10)
 }
 return tx250Cache={g:g.batch(32),b:b.batch(32),v:v.batch(32,true)}
}
function tx250Draw(c,rootMat,forkMat,paint){
 const p=tx250Plan();
 const hp=c.hullMax?clamp(c.hull/c.hullMax):1;
 put(p.g,rootMat,paint,hp,brakeMode(c),lightPack(c));
 put(p.b,forkMat,paint,hp);
 put(p.v,rootMat,paint,hp)
}
// 路王-猫王定制版（方案A：炫亮阳光橙 + 极纯雪白边箱/座椅包壳 + 镜面镀铬 + 满配水箱机械舱）
let rkCache=null;
function roadKingPlan(){
 if(rkCache)return rkCache;
 const g=new MeshKit(),b=new MeshKit(),v=new MeshKit();
 const white=0xffffff,tankSide=0x15181e,darkMetal=0x1e232b,seatBlack=0x191c22,chromeCol=0xe6eef5;
 const zF=-.908,zR=.769,rF=.340,rR=.325;
 const closedHull=(kit,profiles,col,mat=0)=>{
   const rows=profiles.map(pts=>{
     const ring=[];
     for(let i=0;i<pts.length;i++)ring.push([pts[i][0],pts[i][1],pts[i][2]]);
     for(let i=pts.length-2;i>=1;i--)ring.push([-pts[i][0],pts[i][1],pts[i][2]]);
     return ring
   });
   kit.s=182;kit.strip(rows,col,true,mat);kit.s=0;
   kit.face(rows[0],col,mat);kit.face([...rows[rows.length-1]].reverse(),col,mat)
 };
 // 1. 后挡泥板 + 车架底盘 + 双摇篮黑钢前主车架下管 + 饱满前置水箱/油冷总成
 const rArc=[];
 for(let j=0;j<=12;j++){
   const a=mix(-1.05,1.28,j/12),rad=rR+.034;
   rArc.push([[-.108,rR+rad*cos(a),zR+rad*sin(a)],[0,rR+(rad+.012)*cos(a),zR+(rad+.012)*sin(a)],[.108,rR+rad*cos(a),zR+rad*sin(a)]])
 }
 g.s=183;g.strip(rArc,body,false);g.s=0;
 g.box(0,.34,-.02,.36,.26,.72,darkMetal,matte);
 g.box(0,.20,-.05,.32,.065,1.12,darkMetal,matte);
 for(const s of both){
   g.rail([[s*.06,.88,-.52],[s*.13,.68,-.49],[s*.14,.24,-.45],[s*.15,.20,.25]],.044,.044,0x181d24,matte);
   g.pipe([s*.10,.74,-.46],[s*.10,.68,-.18],.030,.030,chromeCol,mirror);
   g.box(s*.148,.44,-.43,.024,.36,.145,chromeCol,mirror,0,-.16);
   g.rail([[s*.12,.56,-.37],[s*.15,.50,-.28],[s*.13,.44,-.18]],.028,.028,0x1a1f26,tyre);
   g.rail([[s*.11,.30,-.36],[s*.14,.28,-.24],[s*.14,.30,-.12]],.026,.026,chromeCol,mirror)
 }
 // 前置大尺寸水箱 + 镀铬顶框 + 10层散热鳍片 + 亮橙前下巴导流罩 + 镀铬电压调节器
 g.box(0,.44,-.43,.29,.36,.14,0x151a21,matte,0,-.16);
 g.box(0,.62,-.46,.31,.042,.14,chromeCol,mirror,0,-.16);
 g.box(0,.26,-.40,.30,.048,.15,0x1b212a,matte,0,-.16);
 for(let i=0;i<10;i++){
   const ry=.29+i*.032,rz=-.475-(ry-.44)*.16;
   g.box(0,ry,rz,.26,.012,.035,0x3c4756,alloy,0,-.16)
 }
 closedHull(g,[
   [[0,.17,-.52],[.11,.18,-.51],[.13,.25,-.49],[0,.27,-.50]],
   [[0,.16,-.36],[.15,.18,-.36],[.16,.28,-.36],[0,.29,-.36]]
 ],body);
 g.box(0,.31,-.495,.18,.055,.055,chromeCol,mirror,0,-.16);
 // 2. 45° V2 114 双缸引擎 + 镀铬摇臂盖 + 椭圆大空滤 + 114 超大镀铬初级大边盖 + 缸间电镀喇叭
 for(const [cz,rx] of [[-.14,.34],[.06,-.34]]){
   g.box(0,.56,cz,.28,.27,.17,darkMetal,matte,0,rx);
   g.box(0,.70,cz+(cz<0?-.05:.05),.30,.075,.19,chromeCol,mirror,0,rx);
   for(let f=-2;f<=2;f++)g.box(0,.56+f*.036,cz,.31,.010,.185,chromeCol,alloy,0,rx)
 }
 spindle(g,[[-.18,.21,.56,.045,.088],[-.04,.22,.56,.058,.105],[.10,.21,.56,.045,.088]],[chromeCol,chromeCol],14,.8);
 g.disc(-.20,.38,.08,.135,.065,chromeCol,0,mirror,18);
 g.disc(.20,.36,-.04,.115,.055,chromeCol,0,mirror,16);
 g.disc(-.21,.62,-.04,.078,.052,chromeCol,0,mirror,14);
 g.disc(-.235,.62,-.04,.056,.018,0x161a20,0,matte,12);
 // 前缸镀铬弯头排气管
 g.rail([[.12,.62,-.22],[.22,.52,-.31],[.24,.30,-.28],[.24,.24,.14]],.050,.050,chromeCol,mirror);
 // 3. 宽大通透 U 形粗电镀前保险护杠（对照图1正前官图去掉护腿大箱）+ 美式巡航搁脚板 + 亮橙侧盖
 g.rail([[-.17,.21,-.44],[-.36,.25,-.48],[-.40,.44,-.48],[-.37,.65,-.46],[-.16,.72,-.44],[.16,.72,-.44],[.37,.65,-.46],[.40,.44,-.48],[.36,.25,-.48],[.17,.21,-.44]],.046,.046,chromeCol,mirror);
 for(const s of both){
   g.box(s*.25,.24,-.22,.12,.026,.34,chromeCol,mirror);
   g.box(s*.25,.255,-.22,.10,.012,.30,0x16191f,tyre);
   g.box(s*.21,.56,.30,.075,.22,.26,body,0,0,.12);
   g.box(s*.25,.56,.30,.012,.12,.16,tankSide,matte,0,.12)
 }
 // 4. 水滴形亮橙/钢琴黑双拼大油箱 + 纯白细双边 + 镀铬仪表脊梁
 spindle(g,[[-.48,0,.85,.16,.12],[-.28,0,.90,.255,.165],[-.04,0,.86,.245,.155],[.18,0,.78,.175,.115]],[body,body,body],16,.78);
 for(const s of both){
   spindle(g,[[-.36,s*.235,.84,.032,.072],[-.14,s*.242,.85,.040,.082],[.08,s*.195,.80,.032,.062]],[tankSide,tankSide],12,.8);
   g.rail([[s*.23,.89,-.36],[s*.262,.90,-.14],[s*.215,.84,.08],[s*.215,.76,.08],[s*.258,.79,-.14],[s*.225,.79,-.36]],.016,.016,white);
   g.box(s*.268,.84,-.16,.012,.038,.18,chromeCol,mirror)
 }
 g.box(0,1.02,-.22,.11,.038,.44,chromeCol,mirror,0,.24);
 g.disc(0,1.055,-.30,.048,.025,0x161c24,1,matte,14);
 g.disc(0,1.06,-.30,.054,.014,chromeCol,1,mirror,14);
 // 5. 极纯雪白下包壳单人马鞍座 + 黑皮革顶坐面 + 座后弧形亮镀铬小扶手环与中央垂直立柱（对照图2）
 spindle(g,[[.14,0,.72,.165,.068],[.34,0,.70,.220,.075],[.54,0,.76,.210,.082],[.70,0,.83,.168,.068]],[white,white,white],16,.75);
 spindle(g,[[.16,0,.765,.140,.032],[.34,0,.748,.195,.036],[.54,0,.812,.182,.038],[.68,0,.870,.135,.030]],[seatBlack,seatBlack,seatBlack],16,.7);
 g.rail([[-.17,.71,.56],[-.18,.85,.72],[-.11,.92,.76],[0,.94,.77],[.11,.92,.76],[.18,.85,.72],[.17,.71,.56]],.022,.022,chromeCol,mirror);
 g.pipe([0,.72,.74],[0,.94,.77],.024,.024,chromeCol,mirror);
 // 6. 通体极纯雪白复古硬边箱 + 侧面/尾部细长亮红反光条 + 双层镜面镀铬防撞护栏 + 双出加长镀铬直排气
 for(const s of both){
   spindle(g,[[.44,s*.305,.51,.11,.165],[.74,s*.315,.51,.125,.185],[1.04,s*.305,.50,.115,.165],[1.14,s*.29,.50,.085,.135]],[white,white,white],14,.78);
   spindle(g,[[.46,s*.305,.68,.105,.048],[.76,s*.312,.70,.118,.056],[1.08,s*.302,.66,.095,.045]],[white,white],12,.75);
   g.box(s*.425,.64,.78,.014,.026,.24,0xd92522,stop);
   g.box(s*.305,.57,1.145,.145,.020,.014,0xd92522,stop);
   g.box(s*.428,.51,.78,.012,.022,.44,chromeCol,mirror);
   for(const gy of [.43,.59])g.rail([[s*.25,gy,.42],[s*.445,gy,.46],[s*.445,gy,1.12],[s*.26,gy,1.16]],.028,.028,chromeCol,mirror);
   g.pipe([s*.18,.46,-.10],[s*.24,.24,.14],.054,.058,chromeCol,mirror);
   g.pipe([s*.24,.24,.14],[s*.25,.24,.64],.066,.074,chromeCol,mirror);
   g.pipe([s*.25,.24,.64],[s*.26,.245,1.20],.106,.110,chromeCol,mirror);
   g.disc(s*.26,.245,1.205,.044,.018,0x12151a,2,matte,12)
 }
 // 对照图2正后视图：横贯亮镀铬尾灯架 + 中央圆角方红复古尾灯 + 左右双琥珀圆转向灯 + 灰黑尾牌
 g.box(0,.51,1.135,.36,.038,.045,chromeCol,mirror);
 g.box(0,.56,1.14,.15,.125,.075,chromeCol,mirror,0,.12);
 g.box(0,.57,1.178,.12,.105,.032,ruby,stop,0,.12);
 g.box(0,.41,1.15,.185,.115,.018,0x5d646d,matte,0,-.12);
 for(const s of both){
   g.disc(s*.195,.51,1.145,.040,.048,chromeCol,2,mirror,12);
   g.disc(s*.195,.51,1.172,.034,.014,amber,2,indic,12)
 }
 // 7. 转向总成(b) + 分色复古大风挡(v)：深裙边亮橙前挡泥板、粗电镀前叉、三联圆灯、双琥珀转向灯、羊角把与后视镜
 const fArc=[];
 for(let j=0;j<=14;j++){
   const a=mix(-1.16,1.48,j/14),rad=rF+.036;
   fArc.push([[-.099,rF+rad*cos(a),zF+rad*sin(a)],[0,rF+(rad+.014)*cos(a),zF+(rad+.014)*sin(a)],[.099,rF+rad*cos(a),zF+rad*sin(a)]])
 }
 b.s=184;b.strip(fArc,body,false);b.s=0;
 b.box(0,.21,zF+.365,.185,.085,.025,chromeCol,mirror,0,.18);
 b.box(0,.59,zF-.31,.048,.045,.08,chromeCol,mirror,0,.45);
 // 大尺寸电镀头灯罩壳 + 中央超大主圆头灯 + 双辅助射灯 + 双琥珀圆转向灯
 spindle(b,[[-.78,0,.94,.145,.135],[-.68,0,.96,.175,.155],[-.54,0,.98,.160,.145]],[chromeCol,chromeCol],14,.85);
 b.disc(0,.94,-.78,.112,.065,chromeCol,2,mirror,18);
 b.disc(0,.94,-.812,.095,.016,0xfff8e6,2,led,16);
 b.pipe([-.26,.92,-.72],[.26,.92,-.72],.030,.030,chromeCol,mirror);
 b.rail([[-.29,1.24,-.52],[-.15,1.25,-.56],[0,1.255,-.57],[.15,1.25,-.56],[.29,1.24,-.52]],.026,.026,chromeCol,mirror);
 for(const s of both){
   b.rail([[s*.105,.56,zF-.33],[s*.108,.56,zF+.04],[s*.105,.38,zF+.32]],.022,.022,chromeCol,mirror);
   b.box(s*.115,.46,zF+.02,.010,.095,.024,amber,indic,0,-.45);
   b.pipe([s*.122,rF,zF],[s*.118,.76,zF+.22],.072,.076,chromeCol,mirror);
   b.pipe([s*.118,.72,zF+.20],[s*.118,1.04,zF+.35],.086,.086,chromeCol,mirror);
   b.disc(s*.245,.94,-.74,.068,.095,chromeCol,2,mirror,16);
   b.disc(s*.245,.94,-.788,.056,.014,0xfff5d6,2,led,14);
   b.disc(s*.225,.78,-.72,.042,.055,chromeCol,2,mirror,12);
   b.disc(s*.225,.78,-.748,.035,.012,amber,2,indic,12);
   b.pipe([s*.145,.94,-.66],[s*.145,1.25,-.555],.030,.030,chromeCol,mirror);
   b.rail([[0,1.05,-.52],[s*.14,1.13,-.44],[s*.34,1.16,-.34],[s*.46,1.13,-.22]],.036,.036,chromeCol,mirror);
   b.pipe([s*.36,1.15,-.32],[s*.47,1.13,-.21],.050,.050,0x16191f,tyre);
   b.pipe([s*.32,1.16,-.35],[s*.41,1.29,-.34],.018,.018,chromeCol,mirror);
   b.box(s*.43,1.30,-.34,.13,.078,.026,chromeCol,mirror,-s*.18,0,s*.08)
 }
 // 半透明亮橙宽下段 + 饱满大半圆拱顶全透明上段分色复古风挡（对照图1正前！）
 const lowWs=[],hiWs=[];
 for(let i=0;i<=4;i++){
   const t=i/4,y=mix(.95,1.24,t),z=mix(-.69,-.57,t),w=mix(.31,.295,t);
   lowWs.push([[-w,y,z+.06],[-w*.55,y+.01,z+.015],[0,y+.015,z],[w*.55,y+.01,z+.015],[w,y,z+.06]])
 }
 v.s=185;v.strip(lowWs,0xff9b22,false,pane);v.s=0;
 for(let i=0;i<=7;i++){
   const t=i/7,y=mix(1.24,1.56,t),z=mix(-.57,-.43,t),arch=Math.sqrt(max(.02,1-pow(t*.96,2.2))),w=.295*arch;
   hiWs.push([[-w,y,z+.055*arch],[-w*.55,y+.01,z+.014],[0,y+.015,z],[w*.55,y+.01,z+.014],[w,y,z+.055*arch]])
 }
 v.s=186;v.strip(hiWs,0xeef6fc,false,pane);v.s=0;
 return rkCache={g:g.batch(32),b:b.batch(32),v:v.batch(32,true)}
}
function roadKingDraw(c,rootMat,forkMat,paint){
 const p=roadKingPlan();
 const hp=c.hullMax?clamp(c.hull/c.hullMax):1;
 put(p.g,rootMat,paint,hp,brakeMode(c),lightPack(c));
 put(p.b,forkMat,paint,hp,brakeMode(c),lightPack(c));
 put(p.v,forkMat,paint,hp)
}
// 26款 升仕 368G（方案A 官图原厂精雕版：冰川银白 + 电光蓝拉花 + 硬边多面体机甲 + 镜面不锈钢全包围护杠）
let g368Cache=null;
function g368Plan(){
 if(g368Cache)return g368Cache;
 const g=new MeshKit(),b=new MeshKit(),v=new MeshKit();
 const accent=0x0d74e8,blackShell=0x161a20,gunmetal=0x262d37,chromeCol=0xe2eaf2,seatBlack=0x1c2027;
 const zF=-.783,zR=.775,rF=.332,rR=.295;
 // 硬边封闭多截面实体（保持 kit.s=0 实现锐利机甲折面棱线）
 const hardHull=(kit,profiles,col,mat=0)=>{
   const rows=profiles.map(pts=>{
     const ring=[];
     for(let i=0;i<pts.length;i++)ring.push([pts[i][0],pts[i][1],pts[i][2]]);
     for(let i=pts.length-2;i>=1;i--)ring.push([-pts[i][0],pts[i][1],pts[i][2]]);
     return ring
   });
   kit.s=0;kit.strip(rows,col,true,mat);
   kit.face(rows[0],col,mat);kit.face([...rows[rows.length-1]].reverse(),col,mat)
 };
 // 对称锐利切角机甲护板（带真实立体厚度与硬边法线）
 const armor=(kit,pts,dx,dy,dz,col,mat=0)=>{
   for(const s of both){
     const out=pts.map(p=>[s*p[0],p[1],p[2]]);
     const inn=pts.map(p=>[s*(p[0]-dx),p[1]+dy,p[2]+dz]);
     const a=s<0?[...out].reverse():out,c2=s<0?[...inn].reverse():inn;
     kit.s=0;kit.link(a,c2,col,true,mat);kit.face(a,col,mat);kit.face([...c2].reverse(),col,mat)
   }
 };
 // 扁平斜切几何拉花饰带（替代圆管，精准还原368G官图锐利电光蓝折线）
 const ribbon=(kit,pts,thick,col,mat=0)=>{
   for(const s of both){
     const rows=pts.map(([x,y,z,h])=>[
       [s*(x-thick),y-h,z],[s*x,y-h*.85,z],[s*x,y+h*.85,z],[s*(x-thick),y+h,z]
     ]);
     if(s<0)rows.forEach(r=>r.reverse());
     kit.s=0;kit.strip(rows,col,true,mat);kit.face(rows[0],col,mat);kit.face([...rows[rows.length-1]].reverse(),col,mat)
   }
 };
 // 1. 车头下黑散热水箱百叶网 + 圆形喇叭
 g.box(0,.44,-.45,.26,.34,.10,blackShell,matte,0,.18);
 for(let i=0;i<8;i++)g.box(0,.29+i*.04,-.502+i*.006,.23,.010,.022,0x2f3742,matte);
 g.disc(.042,.66,-.57,.040,.026,0x2a323c,2,alloy,12);
 g.disc(.042,.66,-.585,.022,.010,chromeCol,2,mirror,10);
 // 2. 多面体机甲鹰眼车头：黑基底 + 梯形额头银脊 + 电光蓝双斜杠 + 前突蓝下巴 + 双层腮颊装甲 + 4透镜鹰眼
 hardHull(g,[
   [[0,.74,-.84],[.15,.76,-.82],[.22,.96,-.76],[.16,1.07,-.74],[0,1.09,-.75]],
   [[0,.67,-.58],[.24,.72,-.56],[.26,1.02,-.56],[.19,1.13,-.58],[0,1.15,-.60]],
   [[0,.62,-.38],[.22,.68,-.38],[.24,1.00,-.40],[.17,1.09,-.43],[0,1.11,-.45]]
 ],blackShell,matte);
 hardHull(g,[
   [[0,.855,-.865],[.055,.865,-.860],[.068,.895,-.850],[0,.905,-.858]],
   [[0,.910,-.815],[.095,.925,-.805],[.115,.995,-.785],[0,1.015,-.798]],
   [[0,1.015,-.755],[.120,1.035,-.745],[.145,1.115,-.720],[0,1.135,-.735]],
   [[0,1.060,-.620],[.135,1.080,-.615],[.160,1.155,-.600],[0,1.170,-.615]]
 ],body);
 ribbon(g,[[.048,.905,-.848,.012],[.092,.985,-.798,.013],[.062,1.080,-.748,.012]],.012,accent);
 g.box(0,1.125,-.725,.15,.045,.12,blackShell,matte,0,.42);
 // 标志性前突电光蓝“胡须”下巴 + 哑黑收窄下颌 + 摄像头圆点
 hardHull(g,[
   [[0,.785,-.868],[.105,.792,-.860],[.120,.832,-.855],[0,.838,-.865]],
   [[0,.780,-.810],[.220,.818,-.785],[.235,.858,-.775],[0,.842,-.815]],
   [[0,.770,-.730],[.255,.825,-.700],[.260,.860,-.695],[0,.830,-.735]]
 ],accent);
 hardHull(g,[
   [[0,.748,-.855],[.095,.755,-.848],[.110,.790,-.845],[0,.792,-.855]],
   [[0,.742,-.755],[.195,.768,-.745],[.215,.805,-.740],[0,.798,-.755]]
 ],blackShell,matte);
 g.disc(0,.855,-.868,.016,.012,gunmetal,2,alloy,10);
 // 左右多折面机甲上颊 + 下颊装甲板 + 侧脸蓝条 + 4颗LED透镜 + 锐利日行灯眉 + 刀锋转向灯
 armor(g,[[.145,1.115,-.725],[.242,1.075,-.640],[.278,1.045,-.455],[.268,.845,-.440],[.256,.842,-.695],[.228,.945,-.730]],.036,-.008,.025,body);
 armor(g,[[.262,.840,-.680],[.272,.835,-.445],[.245,.695,-.450],[.215,.725,-.645]],.032,0,.018,body);
 ribbon(g,[[.248,.855,-.725,.011],[.276,.842,-.580,.010],[.270,.818,-.485,.009]],.010,accent);
 for(const s of both){
   g.box(s*.148,.915,-.785,.175,.092,.085,0x0c1015,matte,-s*.36,-.20,s*.25);
   g.disc(s*.098,.888,-.838,.022,.016,bright,2,led,12);
   g.disc(s*.168,.922,-.796,.023,.016,bright,2,led,12);
   g.rail([[s*.056,.858,-.864],[s*.175,.888,-.815],[s*.232,.962,-.745],[s*.244,1.062,-.655]],.016,.016,bright,led);
   g.box(s*.298,1.075,-.555,.088,.018,.022,amber,indic);
   g.box(s*.262,1.075,-.555,.032,.024,.028,blackShell,matte)
 }
 // 3. 沙漏收腰高透明风挡(v) + 黑色Y形支架与4颗银螺栓 + 8寸悬浮横屏TFT + 内控六角电光蓝锁圈
 const wsRows=[];
 for(let i=0;i<=7;i++){
   const t=i/7,y=mix(1.06,1.455,t),z=mix(-.76,-.60,t)-sin(t*PI)*.024;
   const waist=1-.16*sin(t*PI*1.15)-.12*t*t,w=.205*waist;
   wsRows.push([[-w,y,z+.044],[-w*.52,y+.010,z+.010],[0,y+.015,z],[w*.52,y+.010,z+.010],[w,y,z+.044]])
 }
 v.s=187;v.strip(wsRows,0xd9e9f4,false,pane);v.s=0;
 for(const s of both){
   g.rail([[s*.068,1.08,-.74],[s*.115,1.175,-.685],[s*.095,1.255,-.648]],.028,.028,blackShell,matte);
   g.pipe([s*.068,1.08,-.74],[s*.042,1.16,-.68],.022,.022,blackShell,matte);
   g.disc(s*.068,1.09,-.752,.013,.012,chromeCol,2,mirror,10);
   g.disc(s*.095,1.245,-.662,.013,.012,chromeCol,2,mirror,10)
 }
 g.box(0,1.245,-.575,.255,.148,.032,blackShell,matte,0,.24);
 g.box(0,1.245,-.556,.228,.122,.010,0x1c3d59,matte,0,.24);
 g.box(-.045,1.255,-.550,.105,.075,.008,0x3ad8ff,refl,0,.24);
 g.box(.068,1.250,-.550,.072,.070,.008,0x62f2c8,refl,0,.24);
 hardHull(g,[
   [[0,.56,-.45],[.23,.60,-.45],[.255,.99,-.44],[.185,1.09,-.46],[0,1.12,-.48]],
   [[0,.54,-.35],[.205,.58,-.35],[.23,.96,-.36],[.16,1.06,-.39],[0,1.08,-.41]]
 ],body);
 hardHull(g,[
   [[0,.78,-.36],[.095,.80,-.36],[.115,.98,-.36],[0,1.05,-.37]],
   [[0,.79,-.32],[.078,.81,-.32],[.092,.97,-.33],[0,1.02,-.34]]
 ],blackShell,matte);
 g.disc(0,.935,-.322,.040,.016,accent,2,0,6);
 g.disc(0,.935,-.312,.026,.018,blackShell,2,matte,6);
 // 4. 全包围镜面不锈钢护杠 + 前防撞黑胶套 + 侧防摔胶垫 + 护杠下双珠方形LED射灯
 g.rail([
   [-.225,.305,.16],[-.278,.285,-.18],[-.295,.455,-.43],[-.312,.725,-.53],
   [-.300,.795,-.66],[-.235,.795,-.80],[-.105,.755,-.885],[.105,.755,-.885],
   [.235,.795,-.80],[.300,.795,-.66],[.312,.725,-.53],[.295,.455,-.43],
   [.278,.285,-.18],[.225,.305,.16]
 ],.036,.036,chromeCol,mirror);
 g.box(0,.755,-.888,.13,.042,.044,blackShell,tyre);
 for(const s of both){
   g.pipe([s*.308,.675,-.55],[s*.23,.655,-.71],.026,.026,chromeCol,mirror);
   g.pipe([s*.296,.485,-.45],[s*.22,.485,-.52],.026,.026,chromeCol,mirror);
   g.box(s*.295,.445,-.43,.038,.068,.042,blackShell,tyre,0,-.45);
   g.box(s*.268,.688,-.725,.074,.048,.056,blackShell,matte);
   g.box(s*.252,.688,-.754,.024,.026,.010,bright,led);
   g.box(s*.284,.688,-.754,.024,.026,.010,bright,led);
   g.box(s*.302,.455,-.52,.032,.052,.048,blackShell,matte)
 }
 // 5. 4层台阶式“Z-机甲”车身中段 + 龙骨油箱 + 银色铝合金底护板 + 硬边V形冰川白侧翼 + 扁平电光蓝V拉花
 hardHull(g,[
   [[0,.22,-.52],[.19,.25,-.50],[.24,.48,-.48],[.15,.58,-.48],[0,.56,-.48]],
   [[0,.185,-.16],[.225,.21,-.16],[.275,.44,-.16],[.17,.56,-.16],[0,.54,-.16]],
   [[0,.20,.18],[.24,.24,.18],[.285,.58,.18],[.21,.74,.18],[0,.72,.18]],
   [[0,.38,.52],[.23,.44,.52],[.275,.74,.52],[.21,.87,.52],[0,.85,.52]],
   [[0,.64,.84],[.165,.68,.84],[.205,.86,.84],[.155,.94,.84],[0,.92,.84]],
   [[0,.77,.99],[.105,.80,.99],[.128,.91,.99],[.090,.95,.99],[0,.94,.99]]
 ],blackShell,matte);
 hardHull(g,[
   [[0,.46,-.34],[.115,.49,-.34],[.125,.62,-.33],[0,.66,-.33]],
   [[0,.46,-.08],[.135,.50,-.08],[.145,.65,-.08],[0,.69,-.08]],
   [[0,.48,.14],[.155,.53,.14],[.165,.70,.14],[0,.74,.14]]
 ],gunmetal,matte);
 g.box(0,.695,-.10,.075,.016,.085,blackShell,matte);
 g.disc(0,.705,-.10,.026,.010,chromeCol,1,mirror,10);
 hardHull(g,[
   [[0,.255,-.48],[.11,.270,-.48],[.125,.295,-.47],[0,.285,-.48]],
   [[0,.180,-.30],[.145,.190,-.30],[.155,.215,-.30],[0,.210,-.30]],
   [[0,.180,.18],[.140,.190,.18],[.150,.215,.18],[0,.210,.18]]
 ],chromeCol,mirror);
 armor(g,[[.245,.245,-.48],[.268,.425,-.44],[.270,.265,-.22],[.235,.195,-.36]],.028,0,.01,body);
 armor(g,[[.268,.705,-.43],[.278,.535,-.16],[.286,.615,-.15],[.272,.775,-.40]],.032,-.008,.01,body);
 armor(g,[[.278,.535,-.16],[.296,.745,.42],[.252,.895,.84],[.168,.945,.98],[.180,.825,.92],[.274,.645,.44],[.286,.615,-.15]],.036,-.008,.012,body);
 ribbon(g,[[.276,.675,-.43,.018],[.286,.505,-.16,.020],[.304,.702,.42,.019],[.262,.848,.80,.014]],.012,accent);
 ribbon(g,[[.286,.768,.50,.011],[.276,.802,.61,.011],[.264,.835,.72,.010]],.008,accent);
 ribbon(g,[[.288,.735,.53,.008],[.278,.768,.64,.008],[.266,.800,.75,.007]],.008,accent);
 armor(g,[[.282,.465,-.14],[.296,.615,.34],[.288,.545,.38],[.276,.375,-.12]],.022,0,0,gunmetal,matte);
 for(const s of both){
   g.box(s*.286,.385,.04,.012,.036,.24,chromeCol,mirror,0,-.34);
   g.box(s*.274,.295,.28,.038,.14,.065,gunmetal,alloy,0,-.22);
   g.pipe([s*.27,.34,.30],[s*.33,.34,.32],.026,.022,chromeCol,mirror)
 }
 armor(g,[[.195,.935,.52],[.205,.968,.78],[.172,.992,.97],[.165,.958,.96],[.198,.938,.78],[.188,.908,.54]],.034,0,0,body);
 // 6. 阶梯雕塑双人座垫 + 标志性腰靠电光蓝嵌块
 g.s=188;
 spindle(g,[[-.08,0,.72,.145,.064],[.10,0,.75,.195,.072],[.28,0,.77,.212,.076],[.42,0,.885,.200,.088],[.64,0,.915,.192,.076],[.86,0,.932,.145,.056]],
   [seatBlack,seatBlack,seatBlack,seatBlack,seatBlack],16,.74);
 g.s=0;
 g.box(0,.865,.355,.155,.038,.095,accent,0,0,.22);
 // 7. 左侧多阶梯CVT箱 + 双螺旋黑弹簧银气瓶减震 + 右侧六边形三槽亮银机甲大排气 + 分体眯眼尾灯
 spindle(g,[[.24,-.17,.36,.092,.105],[.54,-.185,.35,.106,.122],[.80,-.172,.31,.090,.098]],[gunmetal,gunmetal],12,.8);
 g.box(-.275,.355,.52,.025,.11,.34,blackShell,matte);
 for(let r=0;r<5;r++)g.box(-.290,.355,.40+r*.055,.010,.072,.016,0x323a45,matte);
 for(const s of both){
   g.pipe([s*.155,rR+.03,zR-.03],[s*.165,.69,.58],.028,.028,chromeCol,mirror);
   for(let c=0;c<7;c++){
     const t=(c+.5)/7;g.disc(s*.160,mix(rR+.08,.64,t),mix(zR-.05,.60,t),.031,.015,blackShell,1,matte,10)
   }
   g.pipe([s*.192,.50,.65],[s*.192,.68,.61],.046,.046,chromeCol,mirror);
   g.disc(s*.192,.50,.65,.026,.018,0xd89b28,1,alloy,10)
 }
 g.pipe([.14,.30,.24],[.22,.35,.45],.050,.056,0x86929e,alloy);
 spindle(g,[[.43,.235,.36,.052,.068],[.58,.258,.44,.072,.098],[.72,.268,.51,.075,.105]],[blackShell,blackShell],6,1);
 const exhRows=[
   [[.215,.37,.55],[.308,.39,.56],[.322,.51,.57],[.275,.55,.57],[.215,.52,.55]],
   [[.222,.46,.76],[.314,.48,.77],[.326,.62,.78],[.280,.66,.78],[.222,.62,.76]],
   [[.225,.55,.96],[.306,.57,.96],[.316,.70,.96],[.275,.73,.96],[.225,.70,.96]]
 ];
 g.s=0;g.strip(exhRows,chromeCol,true,mirror);g.face(exhRows[0],chromeCol,mirror);g.face([...exhRows[2]].reverse(),chromeCol,mirror);
 for(let s3=0;s3<3;s3++)g.box(.328,.61+s3*.018,.80+s3*.044,.010,.068,.014,blackShell,matte,0,-.42);
 g.disc(.272,.642,.972,.056,.028,chromeCol,2,mirror,6);
 g.disc(.272,.642,.986,.036,.022,0x0e1217,2,matte,6);
 for(const s of both){
   g.box(s*.118,.905,.975,.138,.036,.045,ruby,stop,-s*.24,-.14,s*.16);
   g.box(s*.128,.742,1.045,.078,.018,.018,amber,indic)
 }
 g.disc(0,.855,.995,.038,.024,body,2,0,6);
 g.disc(0,.855,1.008,.024,.022,blackShell,2,matte,6);
 g.pipe([0,.81,.97],[0,.68,1.05],.056,.042,blackShell,matte);
 g.box(0,.665,1.065,.175,.128,.016,blackShell,matte,0,-.22);
 g.box(0,.735,1.072,.085,.018,.014,ruby,stop);
 // 8. 转向总成(b)：硬边多面体前挡泥板+蓝白ABS护叉翼+黑倒叉/银内管+变径裸把+带银铆钉宽护手罩+六角后视镜
 hardHull(b,[
   [[0,.652,zF-.22],[.055,.642,zF-.21],[.072,.625,zF-.20],[0,.670,zF-.22]],
   [[0,.688,zF-.06],[.074,.680,zF-.05],[.088,.652,zF-.04],[0,.706,zF-.06]],
   [[0,.665,zF+.11],[.076,.658,zF+.11],[.090,.618,zF+.12],[0,.682,zF+.11]],
   [[0,.595,zF+.21],[.068,.590,zF+.21],[.080,.562,zF+.21],[0,.610,zF+.21]]
 ],body);
 b.box(0,.682,zF-.175,.028,.012,.046,accent,0,0,.34);
 armor(b,[[.092,.665,zF+.02],[.106,.625,zF+.09],[.102,.455,zF+.07],[.084,.495,zF-.03]],.018,0,.005,body);
 armor(b,[[.109,.605,zF+.03],[.112,.585,zF+.085],[.108,.468,zF+.068],[.098,.495,zF+.015]],.008,0,0,accent);
 b.box(0,1.11,-.42,.12,.055,.075,gunmetal,alloy);
 armor(b,[[.29,1.185,-.39],[.455,1.195,-.37],[.462,1.115,-.34],[.375,1.095,-.375],[.295,1.125,-.40]],.022,0,-.015,blackShell,matte);
 armor(b,[[.34,1.385,-.325],[.405,1.430,-.320],[.455,1.410,-.305],[.440,1.355,-.310],[.365,1.350,-.320]],.016,0,-.022,blackShell,matte);
 for(const s of both){
   b.pipe([s*.104,rF,zF],[s*.102,.64,zF+.14],.042,.042,chromeCol,mirror);
   b.box(s*.104,rF+.01,zF+.01,.044,.062,.058,blackShell,matte);
   b.pipe([s*.102,.59,zF+.12],[s*.100,1.03,zF+.31],.064,.066,blackShell,matte);
   b.disc(s*.102,.59,zF+.12,.036,.022,gunmetal,1,matte,10);
   b.disc(s*.125,.525,zF+.10,.024,.012,amber,0,indic,10);
   b.rail([[0,1.11,-.42],[s*.17,1.145,-.37],[s*.41,1.145,-.29]],.032,.032,blackShell,matte);
   b.pipe([s*.30,1.145,-.33],[s*.43,1.145,-.28],.044,.044,0x13161c,tyre);
   b.box(s*.26,1.145,-.34,.048,.058,.054,gunmetal,matte);
   b.pipe([s*.27,1.14,-.375],[s*.40,1.14,-.335],.014,.012,chromeCol,mirror);
   b.disc(s*.438,1.128,-.355,.007,.012,chromeCol,2,mirror,8);
   b.disc(s*.414,1.122,-.363,.007,.012,chromeCol,2,mirror,8);
   b.pipe([s*.25,1.155,-.35],[s*.37,1.38,-.32],.018,.018,blackShell,matte)
 }
 return g368Cache={g:g.batch(32),b:b.batch(32),v:v.batch(32,true)}
}
function g368Draw(c,rootMat,forkMat,paint){
 const p=g368Plan();
 const hp=c.hullMax?clamp(c.hull/c.hullMax):1;
 put(p.g,rootMat,paint,hp,brakeMode(c),lightPack(c));
 put(p.b,forkMat,paint,hp,brakeMode(c),lightPack(c));
 put(p.v,rootMat,paint,hp)
}
// KTM 1290 Super Duke R EVO（方案B 银橙短轴距单座战斗版：金属银白低油箱 + 爆裂橙编织车架 + 分裂螳螂眼 + 蓝环EVO倒叉 + 单摇臂橙星轮）
let ktm1290Cache=null;
function ktm1290Plan(){
 if(ktm1290Cache)return ktm1290Cache;
 const g=new MeshKit(),b=new MeshKit(),v=new MeshKit();
 const tankSilver=0xdde2e8,blackMatte=0x181c22,gunmetal=0x2a313b,tiSilver=0xc6cdd4,evoBlue=0x1455d8,seatGrey=0x2c3038;
 const zF=-.695,zR=.675,rF=.305,rR=.315;
 const hardHull=(kit,profiles,col,mat=0)=>{
   const rows=profiles.map(pts=>{
     const ring=[];
     for(let i=0;i<pts.length;i++)ring.push([pts[i][0],pts[i][1],pts[i][2]]);
     for(let i=pts.length-2;i>=1;i--)ring.push([-pts[i][0],pts[i][1],pts[i][2]]);
     return ring
   });
   kit.s=0;kit.strip(rows,col,true,mat);
   kit.face(rows[0],col,mat);kit.face([...rows[rows.length-1]].reverse(),col,mat)
 };
 const armor=(kit,pts,dx,dy,dz,col,mat=0,sym=true)=>{
   for(const s of (sym?both:[1])){
     const out=pts.map(p=>[s*p[0],p[1],p[2]]);
     const inn=pts.map(p=>[s*(p[0]-dx),p[1]+dy,p[2]+dz]);
     const a=s<0?[...out].reverse():out,c2=s<0?[...inn].reverse():inn;
     kit.s=0;kit.link(a,c2,col,true,mat);kit.face(a,col,mat);kit.face([...c2].reverse(),col,mat)
   }
 };
 // 1. 爆裂橙编织钢管主车架(Trellis) + 前置水箱 + 裸露 LC8 1301cc V2 引擎 + 引擎后部饱满机械舱
 for(const s of both){
   g.pipe([s*.09,.88,-.43],[s*.180,.65,.16],.034,.034,body);
   g.pipe([s*.12,.72,-.38],[s*.180,.65,.16],.030,.030,body);
   g.pipe([s*.180,.65,.16],[s*.155,.38,.20],.032,.032,body);
   g.pipe([s*.14,.68,-.14],[s*.155,.38,.20],.028,.028,body);
   g.pipe([s*.12,.72,-.31],[s*.155,.48,-.15],.028,.028,body);
   g.pipe([s*.155,.48,-.15],[s*.172,.66,.05],.026,.026,body);
   g.box(s*.175,.64,-.38,.055,.26,.16,blackMatte,matte,s*.15,.20);
   g.pipe([s*.12,.68,-.39],[s*.12,.72,-.30],.024,.024,blackMatte,alloy)
 }
 g.box(0,.52,-.39,.34,.32,.07,0x151920,matte,0,.20);
 for(let i=0;i<8;i++)g.box(0,.39+i*.035,-.43+i*.005,.31,.008,.016,0x2b323d,matte);
 g.box(0,.44,-.02,.32,.30,.44,gunmetal,matte);
 g.box(0,.58,-.16,.24,.24,.18,0x242a33,matte,0,.50);
 g.box(0,.60,.07,.24,.24,.18,0x242a33,matte,0,-.46);
 for(const s of both){
   g.disc(s*.185,.41,.02,.112,.055,blackMatte,0,matte,16);
   g.disc(s*.214,.41,.02,.086,.016,gunmetal,0,alloy,14);
   g.box(s*.224,.385,.02,.008,.018,.058,body);
   g.pipe([s*.14,.58,-.24],[s*.16,.52,-.34],.032,.032,blackMatte,tyre)
 }
 // 引擎后部铸铝枢轴座 + 座下电瓶护罩 + 8圈白弹簧WP中置后减震与连杆 + 主驾黑CNC脚踏/护跟/油杯
 hardHull(g,[
   [[0,.28,.14],[.175,.30,.14],[.185,.52,.14],[.135,.58,.14],[0,.59,.14]],
   [[0,.28,.26],[.170,.30,.26],[.175,.48,.26],[.120,.54,.26],[0,.55,.26]]
 ],gunmetal,matte);
 hardHull(g,[
   [[0,.54,.12],[.14,.56,.12],[.15,.70,.12],[0,.71,.12]],
   [[0,.52,.36],[.13,.55,.36],[.14,.70,.36],[0,.71,.36]]
 ],blackMatte,matte);
 g.pipe([0,.28,.34],[0,.63,.23],.030,.030,tiSilver,mirror);
 for(let c=0;c<7;c++){
   const t=(c+.5)/7;g.disc(0,mix(.32,.59,t),mix(.325,.245,t),.038,.016,0xeef3f8,1,0,10)
 }
 g.disc(0,.625,.235,.032,.026,tiSilver,1,mirror,10);
 g.pipe([0,.27,.22],[0,.28,.38],.042,.034,tiSilver,alloy);
 armor(g,[[.195,.50,.17],[.205,.48,.27],[.202,.32,.29],[.192,.31,.18]],.022,0,0,blackMatte,matte);
 armor(g,[[.212,.44,.22],[.210,.48,.31],[.205,.39,.30],[.208,.37,.23]],.008,0,0,blackMatte,matte);
 for(const s of both){
   g.disc(s*.202,.36,.23,.024,.018,gunmetal,0,alloy,10);
   g.pipe([s*.195,.335,.235],[s*.275,.335,.235],.024,.024,gunmetal,alloy)
 }
 g.pipe([.215,.335,.235],[.225,.345,.115],.016,.016,tiSilver,mirror);
 g.pipe([.165,.50,.27],[.165,.545,.29],.010,.010,blackMatte,alloy);
 g.disc(.165,.562,.29,.015,.024,amber,1,indic,8);
 // 2. 双蛇形钛银前弯管 + 催化鼓 + 黑色三角防烫罩 + 右侧五边形斜切钛银大尾段
 g.rail([[.08,.52,-.23],[.18,.44,-.31],[.22,.36,-.28],[.14,.31,-.35],[.16,.24,-.22],[.18,.24,.20],[.225,.29,.34]],.050,.050,tiSilver,mirror);
 g.rail([[-.04,.54,.08],[.14,.40,.16],[.17,.28,-.16],[.17,.28,.18],[.225,.31,.35]],.046,.046,tiSilver,mirror);
 g.box(0,.21,.06,.22,.09,.34,0x8e969e,alloy);
 g.box(.228,.33,.33,.045,.082,.16,blackMatte,matte,0,-.45);
 spindle(g,[[.34,.225,.31,.045,.052],[.48,.248,.40,.064,.084],[.72,.258,.53,.068,.092],[.80,.262,.57,.048,.068]],[tiSilver,tiSilver,tiSilver],6,1);
 g.disc(.263,.575,.805,.036,.020,0x20262e,2,alloy,10);
 g.disc(.263,.575,.816,.024,.014,0x0b0e12,2,matte,8);
 // 3. 压低1/3的金属珠光银白高油箱 + 爆裂橙下油箱裙 + 前刺刀锋双层油箱护翼(黑白闪电拼色)
 hardHull(g,[
   [[0,.80,-.40],[.13,.82,-.39],[.155,.915,-.36],[.10,.965,-.34],[0,.978,-.35]],
   [[0,.78,-.16],[.185,.82,-.16],[.215,.925,-.16],[.14,.992,-.16],[0,1.005,-.16]],
   [[0,.76,.08],[.165,.80,.08],[.185,.895,.08],[.11,.950,.08],[0,.960,.08]]
 ],tankSilver);
 g.disc(0,.996,-.25,.048,.014,blackMatte,1,alloy,12);
 hardHull(g,[
   [[0,.70,-.24],[.205,.73,-.24],[.215,.835,-.24],[0,.825,-.24]],
   [[0,.68,.08],[.195,.71,.08],[.195,.815,.08],[0,.805,.08]],
   [[0,.67,.22],[.14,.70,.22],[.14,.765,.22],[0,.755,.22]]
 ],body);
 armor(g,[[.210,.84,-.14],[.240,.88,-.33],[.232,.63,-.59],[.228,.55,-.53],[.210,.71,-.10]],.032,0,.018,body);
 armor(g,[[.244,.83,-.27],[.240,.75,-.44],[.234,.66,-.50],[.232,.72,-.34]],.009,0,0,blackMatte,matte);
 armor(g,[[.238,.79,-.20],[.244,.82,-.31],[.238,.72,-.41],[.234,.70,-.29]],.008,0,0,0xe8edf2);
 // 4. 紧凑哑黑复合副车架 + 方案B爆裂橙单座战斗驼峰尾 + 后挡泥板与一体连接的双后脚踏 + 左侧单摇臂
 hardHull(g,[
   [[0,.66,.15],[.16,.69,.15],[.17,.77,.15],[0,.78,.15]],
   [[0,.70,.42],[.15,.74,.42],[.16,.84,.42],[0,.85,.42]],
   [[0,.82,.70],[.12,.86,.70],[.13,.94,.70],[0,.95,.70]],
   [[0,.90,.86],[.06,.92,.86],[.07,.96,.86],[0,.97,.86]]
 ],blackMatte,matte);
 g.s=189;
 spindle(g,[[.13,0,.77,.14,.036],[.28,0,.78,.175,.038],[.43,0,.81,.165,.036]],[seatGrey,seatGrey],14,.7);
 g.s=0;
 hardHull(g,[
   [[0,.86,.52],[.12,.88,.52],[.12,.96,.54],[0,.98,.54]],
   [[0,.92,.82],[.09,.95,.82],[.09,1.00,.82],[0,1.02,.82]]
 ],body);
 g.box(0,.90,.85,.15,.042,.045,ruby,stop,0,-.22);
 // 后挡泥板与护颊 + 双后座脚踏内连后挡泥板 + 右侧排气吊耳
 const rHug=[];
 for(let j=0;j<=9;j++){
   const a=mix(-1.25,.06,j/9),rad=rR+.032;
   rHug.push([[-.088,rR+rad*cos(a),zR+rad*sin(a)],[0,rR+(rad+.010)*cos(a),zR+(rad+.010)*sin(a)],[.088,rR+rad*cos(a),zR+rad*sin(a)]])
 }
 g.strip(rHug,blackMatte,false,matte);
 armor(g,[[.118,.66,.36],[.122,.72,.54],[.115,.56,.52],[.108,.44,.35]],.018,0,0,blackMatte,matte);
 for(const s of both){
   g.pipe([s*.142,.75,.42],[s*.195,.54,.48],.022,.022,blackMatte,alloy);
   g.pipe([s*.128,.82,.58],[s*.195,.54,.48],.022,.022,blackMatte,alloy);
   g.pipe([s*.195,.54,.48],[s*.116,.55,.45],.024,.024,blackMatte,alloy);
   g.pipe([s*.195,.54,.48],[s*.255,.54,.50],.022,.022,tiSilver,mirror)
 }
 g.pipe([.195,.54,.48],[.242,.48,.54],.024,.024,blackMatte,alloy);
 // 左侧单摇臂 + 链轮链条（右侧完全镂空外露爆裂橙五辐星形轮！）
 armor(g,[[-.172,.43,.18],[-.172,.38,.65],[-.168,.27,.67],[-.168,.28,.22]],-.042,0,0,gunmetal,matte,false);
 g.disc(-.145,rR,zR,.122,.014,0x2a313b,0,alloy,18);
 g.disc(-.160,rR,zR,.056,.026,tiSilver,0,mirror,10);
 g.pipe([-.148,.44,.20],[-.148,rR+.112,zR],.018,.018,tiSilver,alloy);
 g.pipe([-.148,.34,.20],[-.148,rR-.112,zR],.018,.018,tiSilver,alloy);
 // 5. 转向总成(b) + 熏黑短风挡(v)：零悬空上下联板/实体大灯后壳/分裂螳螂眼LED/EVO蓝环倒叉/TFT仪表/街霸宽把
 const fArc=[];
 for(let j=0;j<=10;j++){
   const a=mix(-.82,.38,j/10),rad=rF+.028;
   fArc.push([[-.066,rF+rad*cos(a),zF+rad*sin(a)],[0,rF+(rad+.010)*cos(a),zF+(rad+.010)*sin(a)],[.066,rF+rad*cos(a),zF+rad*sin(a)]])
 }
 b.strip(fArc,body,false);
 armor(b,[[.088,.56,zF+.02],[.098,.53,zF+.11],[.095,.35,zF+.09],[.082,.38,zF+.01]],.015,0,0,blackMatte,matte);
 b.pipe([0,.72,-.51],[0,.97,-.41],.054,.050,blackMatte,alloy);
 b.box(0,.76,-.50,.255,.044,.082,blackMatte,alloy,0,.38);
 b.box(0,.965,-.415,.245,.032,.075,gunmetal,alloy,0,.38);
 hardHull(b,[
   [[0,.74,-.73],[.095,.78,-.71],[.115,.90,-.66],[.075,.96,-.63],[0,.97,-.63]],
   [[0,.75,-.61],[.105,.79,-.60],[.112,.91,-.57],[.080,.96,-.55],[0,.97,-.55]],
   [[0,.77,-.51],[.085,.79,-.51],[.090,.91,-.49],[.065,.95,-.48],[0,.96,-.48]]
 ],blackMatte,matte);
 b.box(0,.85,-.69,.042,.24,.14,0x0d1015,matte,0,.44);
 armor(b,[[.032,.99,-.63],[.145,.93,-.66],[.155,.83,-.71],[.042,.72,-.78],[.028,.74,-.75],[.105,.84,-.69],[.100,.91,-.65]],.028,0,.045,body);
 b.box(0,1.042,-.518,.188,.110,.026,blackMatte,matte,0,-.36);
 b.box(0,1.048,-.504,.166,.090,.008,0xff6a14,refl,0,-.36);
 for(const s of both){
   b.pipe([s*.102,rF,zF],[s*.100,.56,zF+.105],.042,.042,tiSilver,mirror);
   b.disc(s*.100,.565,zF+.105,.031,.028,evoBlue,1,0,12);
   b.pipe([s*.100,.58,zF+.115],[s*.096,.985,zF+.28],.060,.062,blackMatte,matte);
   b.box(s*.115,.49,zF+.085,.010,.075,.022,amber,indic,0,-.35);
   b.pipe([s*.055,.965,-.42],[s*.055,1.005,-.42],.028,.028,gunmetal,alloy);
   b.pipe([s*.098,.78,-.52],[s*.092,.79,-.64],.026,.026,gunmetal,alloy);
   b.pipe([s*.096,.93,-.46],[s*.090,.93,-.60],.026,.026,gunmetal,alloy);
   b.rail([[s*.035,.975,-.64],[s*.132,.922,-.67],[s*.138,.835,-.718],[s*.045,.735,-.785]],.021,.021,bright,led);
   b.box(s*.078,.845,-.705,.082,.17,.075,0x10141b,matte,-s*.25,.44);
   b.box(s*.076,.875,-.735,.052,.045,.018,bright,led,-s*.22,.44);
   b.box(s*.070,.805,-.765,.048,.042,.018,bright,led,-s*.22,.44);
   b.pipe([s*.098,.942,-.590],[s*.195,.945,-.595],.016,.016,blackMatte,tyre);
   b.box(s*.205,.945,-.595,.068,.026,.028,amber,indic,-s*.2);
   b.pipe([s*.088,.955,-.605],[s*.080,1.075,-.555],.018,.018,blackMatte,alloy);
   b.pipe([s*.080,1.050,-.560],[s*.068,1.035,-.525],.016,.016,blackMatte,alloy);
   b.pipe([s*.055,.975,-.425],[s*.055,1.028,-.515],.020,.020,gunmetal,alloy);
   b.pipe([s*.055,.960,-.545],[s*.055,1.015,-.522],.018,.018,gunmetal,alloy);
   b.rail([[0,1.005,-.42],[s*.18,1.025,-.39],[s*.39,1.02,-.33]],.032,.032,blackMatte,matte);
   b.pipe([s*.27,1.022,-.365],[s*.40,1.02,-.325],.042,.042,0x14171d,tyre);
   b.box(s*.23,1.024,-.375,.048,.056,.052,gunmetal,matte);
   b.pipe([s*.25,1.02,-.41],[s*.37,1.02,-.375],.014,.012,0x262d36,alloy);
   b.pipe([s*.205,1.024,-.382],[s*.192,1.055,-.400],.010,.010,blackMatte,alloy);
   b.disc(s*.192,1.068,-.400,.018,.026,amber,1,indic,10);
   b.pipe([s*.22,1.035,-.38],[s*.34,1.21,-.39],.016,.016,blackMatte,matte);
   b.box(s*.37,1.225,-.39,.135,.074,.028,blackMatte,matte,-s*.18,0,s*.14)
 }
 const sws=[];
 for(let i=0;i<=4;i++){
   const t=i/4,y=mix(.955,1.155,t),z=mix(-.635,-.515,t),w=mix(.138,.092,t);
   sws.push([[-w,y,z+.025],[0,y+.01,z],[w,y,z+.025]])
 }
 v.s=190;v.strip(sws,0x161c24,false,pane);v.s=0;
 return ktm1290Cache={g:g.batch(32),b:b.batch(32),v:v.batch(32,true)}
}
function ktm1290Draw(c,rootMat,forkMat,paint){
 const p=ktm1290Plan();
 const hp=c.hullMax?clamp(c.hull/c.hullMax):1;
 put(p.g,rootMat,paint,hp,brakeMode(c),lightPack(c));
 put(p.b,forkMat,paint,hp,brakeMode(c),lightPack(c));
 put(p.v,forkMat,paint,hp)
}
// 张雪 820RR（方案A WSBK #53 厂队赛道版：同色流线曲面车头 + 晴空蓝定风翼 + 中空TFT驾驶舱 + 镂空碳纤排气吊架）
let zx820Cache=null;
function zx820rrPlan(){
 if(zx820Cache)return zx820Cache;
 const g=new MeshKit(),b=new MeshKit(),v=new MeshKit();
 const skyBlue=0x2ba0ea,white=0xf4f7fb,raceBlue=0x134db8,blackFrame=0x181c22,darkCarbon=0x14171d,
       aluSilver=0xc8d2dc,goldFork=0xd9a11e,tiMetal=0xb8b3a8;
 const zF=-.695,zR=.695,rF=.305,rR=.315;
 const hardHull=(kit,profiles,col,mat=0)=>{
   const rows=profiles.map(pts=>{
     const ring=[];
     for(let i=0;i<pts.length;i++)ring.push([pts[i][0],pts[i][1],pts[i][2]]);
     for(let i=pts.length-2;i>=1;i--)ring.push([-pts[i][0],pts[i][1],pts[i][2]]);
     return ring
   });
   kit.s=0;kit.strip(rows,col,true,mat);
   kit.face(rows[0],col,mat);kit.face([...rows[rows.length-1]].reverse(),col,mat)
 };
 const armor=(kit,pts,dx,dy,dz,col,mat=0,sym=true)=>{
   for(const s of (sym?both:[1])){
     const out=pts.map(p=>[s*p[0],p[1],p[2]]);
     const inn=pts.map(p=>[s*(p[0]-dx),p[1]+dy,p[2]+dz]);
     const a=s<0?[...out].reverse():out,c2=s<0?[...inn].reverse():inn;
     kit.s=0;kit.link(a,c2,col,true,mat);kit.face(a,col,mat);kit.face([...c2].reverse(),col,mat)
   }
 };
 const ribbon=(kit,pts,thick,col,mat=0)=>{
   for(const s of both){
     const rows=pts.map(([x,y,z,h])=>[[s*(x-thick),y-h,z],[s*x,y-h*.85,z],[s*x,y+h*.85,z],[s*(x-thick),y+h,z]]);
     if(s<0)rows.forEach(r=>r.reverse());
     kit.s=0;kit.strip(rows,col,true,mat);kit.face(rows[0],col,mat);kit.face([...rows[rows.length-1]].reverse(),col,mat)
   }
 };
 // 1. 双层黑散热水箱 + 贴壳流线曲面同色车头 + 车头白盾/蓝顶弧/53几何拉花 + 中空驾驶舱
 g.box(0,.56,-.45,.34,.28,.07,darkCarbon,matte,0,.24);
 g.box(0,.34,-.40,.26,.16,.06,darkCarbon,matte,0,.16);
 for(let i=0;i<7;i++)g.box(0,.44+i*.035,-.49+i*.006,.31,.009,.018,0x2c333d,matte);
 const noseRows=[];
 for(let r=0;r<=6;r++){
   const t=r/6,yMid=mix(1.065,.775,t),zMid=mix(-.715,-.905,t)-sin(t*PI)*.018,halfW=mix(.165,.255,pow(t,.75))+sin(t*PI)*.032;
   const row=[];
   for(let c=0;c<=8;c++){
     const u=c/8,x=mix(halfW,-halfW,u),edge=abs(u-.5)*2;
     row.push([x,yMid-edge*edge*.048,zMid+edge*edge*(.145+.035*(1-t))])
   }
   noseRows.push(row)
 }
 g.s=191;g.strip(noseRows,body,false);g.s=0;
 g.strip(noseRows.map(row=>row.map(p=>[p[0]*.96,p[1]-.008,p[2]+.024])),darkCarbon,false,matte);
 // 紧贴车头曲面的白色盾牌 + 晴空蓝顶弧 + 几何蓝 53 喷涂标识（两侧完全露出同色红橙车壳！）
 const shieldRows=[];
 for(let r=0;r<=4;r++){
   const t=r/4,yMid=mix(1.028,.805,t),zMid=mix(-.738,-.888,t)-sin(t*PI)*.015,hw=mix(.072,.052,t)+sin(t*PI)*.038;
   shieldRows.push([[hw,yMid-.004,zMid+.010-.003],[0,yMid+.001,zMid-.003],[-hw,yMid-.004,zMid+.010-.003]])
 }
 g.strip(shieldRows,white,false);
 g.strip([shieldRows[0],shieldRows[1]].map(r=>r.map(p=>[p[0],p[1]+.001,p[2]-.002])),skyBlue,false);
 // 几何蓝 53 立体微浮喷涂笔画（左5右3，正面看清晰醒目！）
 g.box(.032,.912,-.815,.038,.012,.005,raceBlue,0,0,.52);
 g.box(.044,.896,-.826,.012,.024,.005,raceBlue,0,0,.52);
 g.box(.030,.884,-.834,.036,.012,.005,raceBlue,0,0,.52);
 g.box(.016,.868,-.844,.012,.024,.005,raceBlue,0,0,.52);
 g.box(.032,.856,-.852,.038,.012,.005,raceBlue,0,0,.52);
 g.box(-.030,.912,-.815,.038,.012,.005,raceBlue,0,0,.52);
 g.box(-.044,.884,-.834,.012,.056,.005,raceBlue,0,0,.52);
 g.box(-.028,.884,-.834,.032,.011,.005,raceBlue,0,0,.52);
 g.box(-.030,.856,-.852,.038,.012,.005,raceBlue,0,0,.52);
 // 车头外颊侧翼 + 驾驶舱黑内衬 + 下颌暗壳 + 冲压进气口 + 4颗LED眯眼透镜 + 巨大晴空蓝双层定风翼
 armor(g,[[.252,.90,-.73],[.265,.94,-.54],[.255,.80,-.50],[.245,.73,-.75]],.024,0,.01,body);
 armor(g,[[.228,.96,-.70],[.238,.95,-.52],[.225,.80,-.52],[.215,.82,-.70]],.014,0,0,darkCarbon,matte);
 hardHull(g,[
   [[0,.70,-.90],[.22,.72,-.84],[.25,.78,-.78],[0,.78,-.89]],
   [[0,.67,-.72],[.24,.70,-.70],[.25,.76,-.68],[0,.76,-.72]]
 ],darkCarbon,matte);
 g.box(0,.742,-.888,.135,.082,.12,0x0b0e13,matte,0,.12);
 g.box(0,.742,-.912,.108,.058,.05,0x05070a,matte,0,.12);
 for(const s of both){
   g.box(s*.145,.760,-.858,.145,.060,.08,0x0d1117,matte,-s*.34,-.14,s*.16);
   g.box(s*.115,.762,-.895,.045,.024,.016,bright,led,-s*.30,-.14,s*.15);
   g.box(s*.175,.772,-.868,.045,.024,.016,bright,led,-s*.36,-.14,s*.18);
   g.rail([[s*.08,.734,-.898],[s*.18,.748,-.855],[s*.22,.785,-.808]],.014,.014,bright,led)
 }
 armor(g,[[.21,.735,-.84],[.375,.752,-.78],[.345,.728,-.64],[.245,.765,-.58]],.018,-.028,.01,skyBlue);
 armor(g,[[.372,.750,-.78],[.348,.728,-.64],[.315,.652,-.64],[.335,.680,-.75]],.016,0,0,skyBlue);
 // 双泡高拱全透明风挡(v) + 两侧红耳 + 中空驾驶舱内 820RR TFT 仪表盘与双管支架
 const wsRows=[];
 for(let i=0;i<=7;i++){
   const t=i/7,y=mix(.985,1.255,t),z=mix(-.77,-.50,t)-sin(t*PI)*.030,arch=Math.sqrt(max(.03,1-pow(t*.94,2))),w=.210*arch;
   wsRows.push([[-w,y,z+.072*arch],[-w*.55,y+.018,z+.018],[0,y+.025,z],[w*.55,y+.018,z+.018],[w,y,z+.072*arch]])
 }
 v.s=192;v.strip(wsRows,0xeaf4fc,false,pane);v.s=0;
 armor(g,[[.202,.96,-.70],[.165,1.13,-.60],[.142,1.14,-.56],[.195,.96,-.61]],.018,0,.015,body);
 // 820RR 赛用 TFT 仪表盘立体结构（深黑表壳 + 荧光绿N档 + 亮蓝水温 + 红区转速条）
 g.box(0,1.010,-.635,.228,.122,.024,darkCarbon,matte,0,-.52);
 g.box(0,1.017,-.623,.206,.100,.008,0x0c1118,matte,0,-.52);
 g.box(0,1.019,-.618,.044,.058,.006,0x4ce834,refl,0,-.52);       // 正中荧光绿 N 档
 g.box(-.062,1.032,-.624,.044,.026,.006,0x38bbfa,refl,0,-.52);   // 亮蓝 WATER 33°C
 g.box(.065,1.045,-.631,.052,.010,.006,ruby,stop,0,-.52);        // 顶部 12-14 红区转速条
 for(const s of both){
   g.pipe([s*.062,.975,-.655],[s*.055,.910,-.560],.018,.018,darkCarbon,alloy);
   g.pipe([s*.095,1.020,-.655],[s*.165,.965,-.640],.014,.014,darkCarbon,alloy)
 }
 // 2. 哑黑双翼梁主车架 + 引擎/离合银盖 + 下底兜 + 全包红侧板/晴空蓝肩带/3道鲨鱼鳃/白53底围
 for(const s of both)g.rail([[s*.12,.86,-.48],[s*.19,.73,-.10],[s*.18,.56,.18],[s*.16,.36,.24]],.070,.070,blackFrame,matte);
 g.box(0,.44,-.05,.30,.34,.52,0x1a1f26,matte);
 g.disc(.18,.46,.02,.095,.045,aluSilver,0,mirror,14);
 hardHull(g,[
   [[0,.17,-.46],[.14,.18,-.45],[.17,.30,-.44],[0,.31,-.44]],
   [[0,.16,-.10],[.18,.18,-.10],[.20,.34,-.10],[0,.35,-.10]],
   [[0,.17,.34],[.14,.19,.34],[.16,.30,.34],[0,.30,.34]]
 ],darkCarbon,matte);
 armor(g,[[.245,.81,-.58],[.255,.72,-.32],[.235,.61,.06],[.205,.30,.18],[.195,.23,-.38],[.230,.56,-.56]],.035,0,.015,body);
 ribbon(g,[[.255,.805,-.58,.028],[.262,.750,-.34,.028],[.242,.625,.05,.022]],.014,skyBlue);
 ribbon(g,[[.252,.49,-.34,.058],[.240,.42,-.14,.058],[.222,.34,.08,.048]],.010,skyBlue);
 armor(g,[[.215,.29,-.26],[.210,.29,.24],[.190,.18,.32],[.190,.18,-.20]],.012,0,0,white);
 for(const s of both)for(let g3=0;g3<3;g3++)g.box(s*.252,.57-g3*.025,-.28+g3*.068,.012,.125,.018,darkCarbon,matte,0,.56);
 // 3. 高耸夹腿油箱 + 快拆黑盖 + 赛用薄海绵座垫 + 上翘蓝红单座驼峰尾 + 倒V拱形红LED尾灯
 hardHull(g,[
   [[0,.74,-.44],[.14,.76,-.43],[.17,.87,-.41],[.11,.95,-.40],[0,.97,-.41]],
   [[0,.72,-.20],[.18,.75,-.20],[.225,.89,-.20],[.15,1.01,-.20],[0,1.03,-.20]],
   [[0,.70,.04],[.16,.74,.04],[.195,.86,.04],[.13,.96,.04],[0,.97,.04]],
   [[0,.68,.18],[.11,.71,.18],[.13,.75,.18],[.09,.79,.18],[0,.80,.18]]
 ],body);
 g.disc(0,.995,-.31,.056,.016,darkCarbon,1,alloy,14);
 g.disc(0,1.005,-.31,.036,.012,0x262d36,1,alloy,10);
 hardHull(g,[
   [[0,.66,.14],[.15,.70,.14],[.17,.78,.14],[0,.79,.14]],
   [[0,.72,.42],[.15,.76,.42],[.17,.85,.42],[0,.86,.42]],
   [[0,.86,.74],[.13,.90,.74],[.15,.98,.74],[0,.99,.74]],
   [[0,.98,.96],[.06,1.00,.96],[.07,1.04,.96],[0,1.05,.96]]
 ],blackFrame,matte);
 g.s=193;
 spindle(g,[[.14,0,.795,.13,.028],[.30,0,.805,.165,.030],[.48,0,.835,.155,.028]],[0x1b1f26,0x1b1f26],14,.7);
 g.s=0;
 armor(g,[[.165,.84,.46],[.155,.98,.74],[.095,1.07,.96],[.085,1.01,.94],[.145,.88,.72],[.155,.79,.48]],.026,0,0,skyBlue);
 hardHull(g,[
   [[0,.85,.50],[.11,.87,.50],[.12,.96,.52],[0,.98,.52]],
   [[0,.92,.76],[.10,.95,.76],[.11,1.03,.76],[0,1.05,.76]],
   [[0,.99,.95],[.05,1.01,.95],[.06,1.05,.95],[0,1.06,.95]]
 ],body);
 g.rail([[-.105,.92,.86],[-.095,.98,.91],[0,1.025,.955],[.095,.98,.91],[.105,.92,.86]],.024,.024,ruby,stop);
 // 4. 拉丝银铝大后平叉 + 金气瓶后减震 + 链条牙盘 + 右侧钛合金碳盖竞技排气 + 红圈镂空碳纤三角排气吊架
 armor(g,[[.165,.42,.18],[.165,.39,.68],[.158,.29,.72],[.158,.29,.24]],.036,0,0,aluSilver,mirror);
 for(const s of both){
   g.box(s*.20,.43,.24,.024,.085,.11,aluSilver,mirror);
   g.pipe([s*.20,.42,.26],[s*.28,.42,.26],.024,.024,aluSilver,mirror)
 }
 g.pipe([.04,.56,.30],[.04,.58,.44],.050,.050,goldFork,alloy);
 g.pipe([0,.34,.36],[0,.56,.26],.060,.060,0xe8ecf0);
 g.disc(-.132,rR,zR,.125,.010,aluSilver,0,mirror,18);
 g.pipe([-.135,.44,.22],[-.135,rR+.115,zR],.018,.018,0x3b434d,alloy);
 g.pipe([-.135,.34,.22],[-.135,rR-.115,zR],.018,.018,0x3b434d,alloy);
 g.rail([[.12,.22,.16],[.18,.27,.32],[.225,.34,.46]],.054,.054,tiMetal,mirror);
 spindle(g,[[.45,.225,.34,.044,.056],[.64,.245,.46,.054,.074],[.84,.255,.58,.058,.080]],[tiMetal,tiMetal],6,1);
 spindle(g,[[.84,.255,.58,.058,.080],[.92,.260,.63,.042,.058]],[darkCarbon],6,1);
 g.disc(.260,.635,.925,.034,.018,0x090b0f,2,matte,6);
 // 红圈精准复刻：镂空碳纤三角排气吊架（上咬副车架、下带双银螺栓咬排气管！）+ 碳纤护跟 + 后内挡泥板
 g.box(.145,.775,.41,.034,.044,.145,darkCarbon,matte,0,-.26);
 g.pipe([.148,.760,.355],[.244,.555,.685],.026,.022,darkCarbon,matte);
 g.pipe([.146,.798,.470],[.248,.562,.718],.026,.022,darkCarbon,matte);
 g.pipe([.195,.665,.525],[.196,.682,.595],.020,.020,darkCarbon,matte);
 g.box(.245,.552,.700,.022,.052,.068,aluSilver,mirror,0,-.52);
 g.disc(.258,.564,.686,.008,.010,0xe8f0f6,0,mirror,8);
 g.disc(.258,.548,.714,.008,.010,0xe8f0f6,0,mirror,8);
 armor(g,[[.212,.48,.30],[.210,.53,.43],[.205,.46,.42],[.208,.43,.31]],.009,0,0,darkCarbon,matte);
 const rHug=[];
 for(let j=0;j<=8;j++){
   const a=mix(-1.15,-.15,j/8),rad=rR+.030;
   rHug.push([[-.082,rR+rad*cos(a),zR+rad*sin(a)],[0,rR+(rad+.010)*cos(a),zR+(rad+.010)*sin(a)],[.082,rR+rad*cos(a),zR+rad*sin(a)]])
 }
 g.strip(rHug,darkCarbon,false,matte);
 // 5. 转向总成(b)：红前挡泥板+护叉裙边、金倒叉/银内管、下联板、银色镂空CNC上联板、黑钛尺、油杯、分离把与右牛角护弓
 const fArc=[];
 for(let j=0;j<=12;j++){
   const a=mix(-.95,.72,j/12),rad=rF+.028;
   fArc.push([[-.071,rF+rad*cos(a),zF+rad*sin(a)],[0,rF+(rad+.010)*cos(a),zF+(rad+.010)*sin(a)],[.071,rF+rad*cos(a),zF+rad*sin(a)]])
 }
 b.strip(fArc,body,false);
 armor(b,[[.084,.56,zF-.08],[.091,.54,zF+.10],[.088,.34,zF+.07],[.078,.36,zF-.04]],.015,0,.005,body);
 b.pipe([0,.71,-.57],[0,.90,-.49],.046,.046,darkCarbon,alloy);
 b.box(0,.72,-.57,.24,.036,.075,darkCarbon,alloy,0,.34);
 hardHull(b,[
   [[0,.892,-.562],[.126,.892,-.552],[.144,.916,-.552],[0,.916,-.562]],
   [[0,.882,-.455],[.068,.882,-.465],[.072,.908,-.465],[0,.908,-.455]]
 ],aluSilver,mirror);
 b.disc(0,.912,-.482,.022,.016,0x2e3640,1,alloy,12);
 b.pipe([-.145,.932,-.568],[.145,.932,-.568],.022,.022,darkCarbon,alloy);
 b.disc(-.125,.932,-.568,.014,.016,goldFork,0,alloy,8);
 b.box(0,.928,-.566,.088,.026,.028,0x232932,alloy);
 b.pipe([0,.912,-.545],[0,.928,-.566],.022,.022,aluSilver,mirror);
 for(const s of both){
   b.pipe([s*.100,rF,zF],[s*.098,.54,zF+.10],.042,.042,aluSilver,mirror);
   b.pipe([s*.098,.52,zF+.09],[s*.096,.91,zF+.24],.058,.060,goldFork,alloy);
   b.box(s*.100,rF,zF,.044,.068,.062,aluSilver,mirror);
   b.disc(s*.096,.918,-.528,.028,.018,goldFork,1,alloy,14);
   b.disc(s*.096,.929,-.528,.022,.012,darkCarbon,1,matte,12);
   b.pipe([s*.140,.905,-.545],[s*.165,.958,-.585],.012,.012,darkCarbon,alloy);
   b.disc(s*.165,.978,-.585,.022,.034,0x2a313a,1,pane,10);
   b.disc(s*.165,.997,-.585,.024,.010,darkCarbon,1,matte,10);
   b.pipe([s*.105,.895,-.515],[s*.345,.835,-.435],.026,.026,darkCarbon,alloy);
   b.pipe([s*.215,.868,-.478],[s*.355,.832,-.430],.038,.038,0x15181e,tyre);
   b.box(s*.195,.878,-.482,.042,.052,.048,darkCarbon,matte);
   b.pipe([s*.20,.87,-.515],[s*.33,.835,-.475],.014,.012,0x262d36,alloy)
 }
 b.rail([[.355,.832,-.430],[.395,.822,-.450],[.390,.825,-.515],[.340,.836,-.525]],.016,.016,darkCarbon,matte);
 return zx820Cache={g:g.batch(32),b:b.batch(32),v:v.batch(32,true)}
}
function zx820rrDraw(c,rootMat,forkMat,paint){
 const p=zx820rrPlan();
 const hp=c.hullMax?clamp(c.hull/c.hullMax):1;
 put(p.g,rootMat,paint,hp,brakeMode(c),lightPack(c));
 put(p.b,forkMat,paint,hp,brakeMode(c),lightPack(c));
 put(p.v,rootMat,paint,hp)
}
// 迪卡杜 V4（方案 B 定稿 · 杜卡迪竞速红：全黑座椅 + 饱满后缸机械舱 + 连体护板 + 精雕鹰眼双灯 + 双层碳纤定风翼 + 红芯干离合 + 单摇臂）
let ducatiV4Cache=null;
function ducatiV4Plan(){
 if(ducatiV4Cache)return ducatiV4Cache;
 const g=new MeshKit(),b=new MeshKit(),v=new MeshKit();
 const carbonCol=0x16191f,carbonMid=0x222730,aluSilver=0xd2dae2,ohlinsGold=0xdca41c,ohlinsBlue=0x1284e8;
 const tiMetal=0xb9b4a8,accentRed=0xe41919,white=0xf5f8fb,triGreen=0x169c46;
 const zF=-.695,zR=.695,rF=.305,rR=.315;
 const hardHull=(kit,profiles,col,mat=0)=>{
   const rows=profiles.map(pts=>{
     const ring=[];
     for(let i=0;i<pts.length;i++)ring.push([pts[i][0],pts[i][1],pts[i][2]]);
     for(let i=pts.length-2;i>=1;i--)ring.push([-pts[i][0],pts[i][1],pts[i][2]]);
     return ring
   });
   kit.s=0;kit.strip(rows,col,true,mat);
   kit.face(rows[0],col,mat);kit.face([...rows[rows.length-1]].reverse(),col,mat)
 };
 const armor=(kit,pts,dx,dy,dz,col,mat=0,sym=true)=>{
   for(const s of (sym?both:[1])){
     const out=pts.map(p=>[s*p[0],p[1],p[2]]);
     const inn=pts.map(p=>[s*(p[0]-dx),p[1]+dy,p[2]+dz]);
     const a=s<0?[...out].reverse():out,c2=s<0?[...inn].reverse():inn;
     kit.s=0;kit.link(a,c2,col,true,mat);kit.face(a,col,mat);kit.face([...c2].reverse(),col,mat)
   }
 };
 const ribbon=(kit,pts,thick,col,mat=0)=>{
   for(const s of both){
     const outer=[],inner=[];
     for(const [x,y,z,h] of pts){
       outer.push([s*(x+thick),y+h*.5,z],[s*(x+thick),y-h*.5,z]);
       inner.push([s*x,y+h*.5,z],[s*x,y-h*.5,z])
     }
     for(let i=0;i<pts.length-1;i++){
       const o0=outer[i*2],o1=outer[i*2+1],o2=outer[i*2+2],o3=outer[i*2+3];
       const n0=inner[i*2],n1=inner[i*2+1],n2=inner[i*2+2],n3=inner[i*2+3];
       const f=s>0?[o0,o1,o3,o2]:[o0,o2,o3,o1];kit.face(f,col,mat);
       kit.face(s>0?[n0,o0,o2,n2]:[n0,n2,o2,o0],col,mat);
       kit.face(s>0?[o1,n1,n3,o3]:[o1,o3,n3,n1],col,mat)
     }
   }
 };
 // 1. 散热水箱 + 竞速红流线曲面车头 + 碳纤V鼻/银鼻梁/白斜线 + 连体衔接前颊板 + 精雕鹰眼双灯 + 双层碳纤定风翼
 g.box(0,.54,-.45,.34,.30,.07,0x10141a,matte,0,.24);
 for(let i=0;i<7;i++)g.box(0,.42+i*.034,-.49+i*.006,.31,.008,.016,0x262d36,matte);
 const noseRows=[];
 for(let r=0;r<=6;r++){
   const t=r/6,yMid=mix(1.060,.775,t),zMid=mix(-.715,-.915,t)-sin(t*PI)*.020,halfW=mix(.162,.258,pow(t,.74))+sin(t*PI)*.034;
   const row=[];
   for(let c=0;c<=8;c++){
     const u=c/8,x=mix(halfW,-halfW,u),edge=abs(u-.5)*2;
     row.push([x,yMid-edge*edge*.052,zMid+edge*edge*(.155+.032*(1-t))])
   }
   noseRows.push(row)
 }
 g.s=193;g.strip(noseRows,body,false);g.s=0;
 g.strip(noseRows.map(row=>row.map(p=>[p[0]*.96,p[1]-.008,p[2]+.022])),carbonCol,false,matte);
 hardHull(g,[
   [[0,1.055,-.725],[.092,1.050,-.742],[.065,.940,-.835],[0,.925,-.845]],
   [[0,1.052,-.718],[.086,1.046,-.735],[.060,.938,-.828],[0,.922,-.838]]
 ],carbonCol,matte);
 g.box(0,1.005,-.772,.042,.085,.012,aluSilver,mirror,0,.62);
 g.box(0,.968,-.802,.024,.032,.010,accentRed,0,0,.62);
 for(const s of both)g.rail([[s*.162,1.01,-.742],[s*.128,.87,-.845]],.016,.016,white);
 // 车头外颊 + 方案 B 连体衔接侧护板（严丝合缝无缺口）+ 驾驶舱内衬 + 下颌暗壳
 armor(g,[[.254,.90,-.73],[.266,.94,-.54],[.256,.80,-.50],[.246,.73,-.75]],.024,0,.01,body);
 armor(g,[[.246,.82,-.80],[.262,.86,-.52],[.242,.55,-.54],[.224,.62,-.78],[.232,.74,-.84]],.032,0,.012,body);
 armor(g,[[.228,.96,-.70],[.238,.95,-.52],[.225,.80,-.52],[.215,.82,-.70]],.014,0,0,carbonCol,matte);
 hardHull(g,[
   [[0,.70,-.90],[.22,.72,-.84],[.25,.78,-.78],[0,.78,-.89]],
   [[0,.67,-.72],[.24,.70,-.70],[.25,.76,-.68],[0,.76,-.72]]
 ],carbonCol,matte);
 // 精雕鹰眼双灯组：中央俯冲尖鼻梁 + 深邃斜三角灯窝 + 碳纤灯框 + 双段白光日行灯眉 + 深陷炮筒主透镜
 hardHull(g,[
   [[0,.805,-.892],[.036,.802,-.896],[.022,.728,-.928],[0,.716,-.934]],
   [[0,.800,-.820],[.048,.796,-.825],[.032,.720,-.855],[0,.712,-.860]]
 ],body);
 armor(g,[[.032,.732,-.916],[.214,.810,-.818],[.196,.742,-.828],[.105,.692,-.892]],.018,.004,.075,0x07090d,matte);
 for(const s of both){
   g.rail([[s*.026,.735,-.924],[s*.118,.778,-.882],[s*.218,.812,-.815]],.018,.018,carbonCol,matte);
   g.rail([[s*.024,.716,-.928],[s*.106,.686,-.902],[s*.194,.722,-.844],[s*.220,.796,-.815]],.020,.020,carbonCol,matte);
   g.rail([[s*.046,.744,-.918],[s*.132,.778,-.875],[s*.208,.804,-.822]],.012,.012,bright,led);
   g.rail([[s*.036,.724,-.922],[s*.108,.698,-.896],[s*.158,.714,-.868]],.010,.010,bright,led);
   const lx=s*.122,ly=.752,lz=-.878;
   g.pipe([lx,ly,lz+.032],[lx,ly,lz-.006],.056,.052,0x161b22,alloy);
   g.disc(lx,ly,lz-.008,.029,.008,0x5c6876,2,alloy,12);
   g.disc(lx,ly,lz-.012,.018,.008,bright,2,led,12);
   g.disc(s*.078,.738,-.900,.011,.006,bright,2,led,10)
 }
 // 上下双层 MotoGP 碳纤维大定风翼 + 翼梢小翼与端板
 armor(g,[[.215,.760,-.84],[.415,.782,-.77],[.388,.768,-.63],[.248,.805,-.58]],.016,-.024,.008,carbonCol,matte);
 armor(g,[[.412,.782,-.77],[.390,.768,-.63],[.376,.848,-.65],[.398,.855,-.74]],.012,0,0,carbonCol,matte);
 armor(g,[[.218,.652,-.76],[.382,.625,-.71],[.352,.692,-.48],[.238,.712,-.45]],.015,-.022,.008,carbonCol,matte);
 armor(g,[[.380,.625,-.71],[.352,.692,-.48],[.335,.635,-.49],[.362,.582,-.69]],.012,0,0,carbonCol,matte);
 // 高拱透明双泡风挡(v) + 细黑胶边 + 车头侧红耳 + 带 LED 转向灯的碳纤流线后视镜
 const wsRows=[];
 for(let i=0;i<=7;i++){
   const t=i/7,y=mix(.990,1.275,t),z=mix(-.77,-.49,t)-sin(t*PI)*.028,arch=Math.sqrt(max(.03,1-pow(t*.94,2))),w=.205*arch;
   wsRows.push([[-w,y,z+.072*arch],[-w*.55,y+.018,z+.018],[0,y+.025,z],[w*.55,y+.018,z+.018],[w,y,z+.072*arch]])
 }
 v.s=194;v.strip(wsRows,0xeaf4fc,false,pane);v.s=0;
 g.rail([...wsRows.map(r=>r[0]),[0,1.280,-.492],...wsRows.map(r=>r[4]).reverse()],.010,.010,carbonCol,matte);
 armor(g,[[.202,.96,-.70],[.165,1.13,-.60],[.142,1.14,-.56],[.195,.96,-.61]],.018,0,.015,body);
 for(const s of both){
   g.pipe([s*.175,1.03,-.66],[s*.295,1.155,-.67],.016,.014,carbonCol,matte);
   g.box(s*.335,1.165,-.67,.128,.056,.024,carbonCol,matte,-s*.24,0,s*.14);
   g.box(s*.338,1.152,-.684,.095,.009,.006,bright,led,-s*.24,0,s*.14)
 }
 // 驾驶舱内 5 寸 V4 TFT 仪表盘立体结构
 g.box(0,1.015,-.635,.228,.122,.024,carbonCol,matte,0,-.52);
 g.box(0,1.022,-.623,.206,.100,.008,0x0c1118,matte,0,-.52);
 g.box(0,1.044,-.632,.172,.014,.006,ruby,stop,0,-.52);
 g.box(.048,1.016,-.619,.044,.054,.006,0x48ea42,refl,0,-.52);
 g.box(-.062,1.022,-.622,.056,.022,.006,accentRed,refl,0,-.52);
 // 2. 碳纤前主车架 + V4 引擎 + 右侧开放式红芯干式离合器 + 碳纤腹兜 + 竞速红侧包围与双鲨鱼鳃
 for(const s of both)g.rail([[s*.115,.855,-.46],[s*.188,.765,-.10],[s*.175,.62,.16]],.066,.066,carbonCol,matte);
 g.box(0,.44,-.04,.30,.35,.50,0x22262e,matte);
 g.disc(.182,.415,.025,.098,.042,carbonCol,0,matte,18);
 g.disc(.196,.415,.025,.082,.016,aluSilver,0,mirror,16);
 g.disc(.204,.415,.025,.068,.014,0x16191f,0,matte,14);
 g.disc(.210,.415,.025,.046,.014,accentRed,0,0,12);
 g.box(.213,.415,.005,.012,.155,.072,carbonCol,matte);
 g.disc(-.182,.420,-.02,.082,.036,0x5c574d,0,alloy,14);
 hardHull(g,[
   [[0,.17,-.46],[.145,.18,-.45],[.185,.32,-.44],[0,.33,-.44]],
   [[0,.16,-.08],[.185,.18,-.08],[.210,.35,-.08],[0,.36,-.08]],
   [[0,.18,.32],[.145,.20,.32],[.165,.31,.32],[0,.31,.32]]
 ],carbonCol,matte);
 armor(g,[[.246,.81,-.58],[.258,.72,-.32],[.236,.61,.04],[.208,.32,.12],[.198,.28,-.38],[.232,.56,-.56]],.034,0,.015,body);
 ribbon(g,[[.256,.775,-.54,.016],[.264,.715,-.30,.018],[.248,.655,-.04,.014]],.010,white);
 ribbon(g,[[.222,.345,-.32,.018],[.218,.335,-.04,.018],[.212,.330,.10,.016]],.010,white);
 for(const s of both){
   g.box(s*.252,.545,-.34,.022,.215,.032,0x0b0e12,matte,0,.42);
   g.box(s*.246,.525,-.22,.022,.195,.028,0x0b0e12,matte,0,.42)
 }
 // 3. 方案 B 拉丝银铝高油箱 + 银色五孔红芯快拆油箱盖 + 全黑麂皮赛用单座 + 高翘碳纤顶驼峰尾 + 倒 U 拱门红尾灯
 hardHull(g,[
   [[0,.74,-.44],[.145,.76,-.43],[.175,.88,-.41],[.115,.96,-.40],[0,.98,-.41]],
   [[0,.72,-.18],[.188,.75,-.18],[.232,.90,-.18],[.155,1.02,-.18],[0,1.04,-.18]],
   [[0,.70,.05],[.165,.74,.05],[.198,.87,.05],[.130,.97,.05],[0,.98,.05]],
   [[0,.68,.19],[.110,.71,.19],[.132,.76,.19],[.090,.80,.19],[0,.81,.19]]
 ],aluSilver,mirror);
 g.disc(0,1.012,-.29,.060,.015,aluSilver,1,mirror,16);
 g.disc(0,1.021,-.29,.038,.010,carbonCol,1,alloy,12);
 g.disc(0,1.027,-.29,.016,.008,accentRed,1,0,10);
 hardHull(g,[
   [[0,.66,.14],[.15,.70,.14],[.17,.78,.14],[0,.79,.14]],
   [[0,.72,.42],[.15,.76,.42],[.17,.85,.42],[0,.86,.42]],
   [[0,.86,.74],[.13,.90,.74],[.15,.98,.74],[0,.99,.74]],
   [[0,.98,.96],[.06,1.00,.96],[.07,1.04,.96],[0,1.05,.96]]
 ],carbonCol,matte);
 g.s=195;
 spindle(g,[[.15,0,.796,.145,.030],[.32,0,.808,.175,.032],[.49,0,.842,.155,.028]],[0x15181e,0x15181e],14,.5);
 g.s=0;
 armor(g,[[.165,.84,.46],[.155,.99,.76],[.095,1.09,.98],[.085,1.02,.95],[.145,.89,.73],[.155,.79,.48]],.026,0,0,body);
 hardHull(g,[
   [[0,.86,.50],[.11,.88,.50],[.12,.97,.52],[0,.99,.52]],
   [[0,.93,.76],[.10,.96,.76],[.11,1.05,.76],[0,1.07,.76]],
   [[0,1.01,.97],[.055,1.03,.97],[.065,1.07,.97],[0,1.08,.97]]
 ],carbonCol,matte);
 for(const s of both){
   g.box(s*.132,.975,.79,.008,.014,.095,white,0,0,.36);
   g.box(s*.134,.978,.77,.009,.012,.026,triGreen,0,0,.36);
   g.box(s*.134,.972,.81,.009,.012,.026,accentRed,0,0,.36)
 }
 g.rail([[-.112,.915,.84],[-.118,.975,.89],[-.072,1.028,.945],[0,1.045,.965],[.072,1.028,.945],[.118,.975,.89],[.112,.915,.84]],.024,.024,ruby,stop);
 g.pipe([0,.90,.84],[0,.74,1.01],.028,.022,carbonCol,matte);
 g.box(0,.72,1.02,.165,.110,.012,accentRed,0,0,-.38);
 for(const s of both)g.box(s*.105,.81,.97,.058,.015,.016,bright,led);
 // 4. 方案 B 饱满发动机后方机械舱 + 左侧全碳纤单摇臂 + Öhlins 7圈黄簧蓝帽后减震 + 天蝎钛合金底排
 hardHull(g,[
   [[0,.48,.04],[.155,.50,.04],[.165,.68,.06],[.115,.72,.08],[0,.73,.08]],
   [[0,.46,.24],[.150,.48,.24],[.155,.66,.24],[.105,.70,.24],[0,.71,.24]]
 ],0x5c5850,alloy);
 for(const s of both){
   g.box(s*.156,.615,.145,.042,.135,.148,carbonCol,matte,s*.10,-.48);
   g.box(s*.172,.615,.145,.012,.095,.095,carbonMid,matte,s*.10,-.48);
   g.disc(s*.184,.395,.245,.032,.018,0x353c46,0,alloy,10);
   g.box(s*.20,.42,.24,.024,.088,.115,aluSilver,mirror);
   g.pipe([s*.20,.41,.26],[s*.285,.41,.26],.022,.022,aluSilver,mirror);
   g.pipe([s*.208,.405,.25],[s*.214,.385,.13],.014,.014,aluSilver,mirror)
 }
 armor(g,[[.168,.54,.14],[.172,.50,.30],[.166,.31,.32],[.162,.31,.16]],.022,0,0,aluSilver,mirror,true);
 armor(g,[[.205,.50,.22],[.206,.53,.35],[.200,.45,.34],[.202,.43,.23]],.009,0,0,carbonCol,matte,true);
 g.rail([[.125,.56,.18],[.175,.58,.30],[.185,.48,.36],[.165,.32,.32]],.062,.062,carbonCol,matte);
 g.rail([[.08,.62,.16],[.15,.56,.26],[.165,.42,.32],[.15,.26,.28]],.048,.048,0x9c8e78,alloy);
 g.box(.185,.48,.28,.024,.055,.024,aluSilver,mirror);
 g.disc(.188,.545,.295,.015,.024,amber,1,indic,8);
 g.pipe([-.06,.56,.32],[-.06,.60,.48],.048,.048,ohlinsGold,alloy);
 g.pipe([-.06,.59,.48],[-.06,.61,.51],.034,.034,ohlinsBlue,0);
 for(let ci=0;ci<7;ci++){
   const ct=(ci+.5)/7;g.disc(0,mix(.37,.55,ct),mix(.35,.27,ct),.039,.012,0xf5cc18,1,0,10)
 }
 g.pipe([0,.27,.22],[0,.31,.40],.036,.032,aluSilver,mirror);
 hardHull(g,[
   [[0,.58,.24],[.125,.60,.24],[.132,.72,.26],[0,.73,.26]],
   [[0,.60,.46],[.115,.62,.46],[.122,.74,.46],[0,.75,.46]]
 ],carbonCol,matte);
 armor(g,[[-.174,.43,.18],[-.178,.44,.68],[-.170,.27,.72],[-.168,.28,.22]],-.044,0,0,carbonCol,matte,false);
 g.box(-.198,.36,.48,.018,.062,.16,aluSilver,mirror);
 g.disc(-.160,rR,zR,.128,.010,aluSilver,0,mirror,16);
 g.pipe([-.163,.44,.22],[-.163,rR+.118,zR],.016,.016,0xc8a444,alloy);
 g.pipe([-.163,.34,.22],[-.163,rR-.118,zR],.016,.016,0xc8a444,alloy);
 g.disc(.146,rR,zR,.068,.028,aluSilver,0,mirror,14);
 const rFend=[];
 for(let j=0;j<=8;j++){
   const a=mix(-1.12,-.18,j/8),rad=rR+.032;
   rFend.push([[-.126,rR+rad*cos(a),zR+rad*sin(a)],[0,rR+(rad+.010)*cos(a),zR+(rad+.010)*sin(a)],[.126,rR+rad*cos(a),zR+rad*sin(a)]])
 }
 g.strip(rFend,carbonCol,false,matte);
 for(const s of both){
   g.rail([[s*.12,.22,.12],[s*.16,.25,.28],[s*.185,.31,.42]],.048,.048,0x9c8e78,alloy);
   spindle(g,[[.36,s*.185,.28,.038,.048],[.54,s*.198,.35,.042,.056]],[tiMetal],6,0);
   g.disc(s*.200,.355,.552,.030,.018,0x0b0e12,2,matte,8)
 }
 // 5. 前叉转向组件(b)：加宽全碳纤前泥瓦 + Öhlins 金倒叉 + 银色镂空 CNC 上联板 + 蓝盖电子倒叉顶盖 + 双油杯 + 分离手把
 const fFend=[];
 for(let j=0;j<=10;j++){
   const a=mix(-.98,.68,j/10),rad=rF+.024;
   fFend.push([[-.097,rF+rad*cos(a),zF+rad*sin(a)],[0,rF+(rad+.012)*cos(a),zF+(rad+.012)*sin(a)],[.097,rF+rad*cos(a),zF+rad*sin(a)]])
 }
 b.strip(fFend,carbonCol,false,matte);
 armor(b,[[.106,.56,zF-.08],[.113,.54,zF+.10],[.109,.34,zF+.07],[.099,.36,zF-.04]],.015,0,.005,carbonCol,matte);
 b.pipe([0,.71,-.57],[0,.90,-.49],.044,.044,carbonCol,alloy);
 b.box(0,.72,-.57,.24,.034,.074,aluSilver,mirror,0,.34);
 b.box(0,.902,-.495,.246,.024,.078,aluSilver,mirror,0,.34);
 b.disc(0,.918,-.502,.032,.018,carbonCol,1,alloy,12);
 for(const s of both){
   b.pipe([s*.100,rF,zF],[s*.098,.54,zF+.10],.042,.042,aluSilver,mirror);
   b.pipe([s*.098,.52,zF+.09],[s*.096,.91,zF+.24],.058,.060,ohlinsGold,alloy);
   b.box(s*.100,rF,zF,.044,.068,.062,aluSilver,mirror);
   b.disc(s*.096,.924,-.478,.026,.012,ohlinsBlue,1,0,12);
   b.pipe([s*.096,.930,-.478],[s*.088,.972,-.505],.012,.010,carbonCol,matte);
   b.disc(s*.118,.990,-.558,.022,.032,0x22272f,1,matte,10);
   b.disc(s*.118,1.008,-.558,.024,.009,carbonCol,1,matte,10);
   b.pipe([s*.100,.896,-.480],[s*.335,.842,-.398],.026,.026,aluSilver,mirror);
   b.pipe([s*.215,.870,-.440],[s*.340,.840,-.395],.038,.038,0x1a1e24,tyre);
   b.disc(s*.344,.838,-.393,.021,.014,accentRed,0,0,10);
   b.box(s*.195,.876,-.446,.044,.046,.042,carbonCol,matte)
 }
 b.rail([[.348,.836,-.392],[.378,.830,-.435],[.342,.836,-.485]],.013,.013,carbonCol,matte);
 return ducatiV4Cache={g:g.batch(32),b:b.batch(32),v:v.batch(32,true)}
}
function ducatiV4Draw(c,rootMat,forkMat,paint){
 const p=ducatiV4Plan();
 const hp=c.hullMax?clamp(c.hull/c.hullMax):1;
 put(p.g,rootMat,paint,hp,brakeMode(c),lightPack(c));
 put(p.b,forkMat,paint,hp,brakeMode(c),lightPack(c));
 put(p.v,rootMat,paint,hp)
}
