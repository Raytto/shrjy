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
