// South landing of the Jin River. The atlas holds two main signs, four
// neighbourhood nameplates and an original repeating residential balcony.
Object.assign(civicSigns,{
  450:['育 才 竹 岛','JINJIANG    /    BAMBOO ISLAND','#384c46','#f3e8c9'],
  451:['瑞庭竹岛酒店','RUITING ZHUDAO HOTEL','#4c3d33','#ffe7a6']
});
skinRepeat[453]=[4,4];
function zhuSouthSkin(id,g){
  if(id!==452&&id!==453)return false;
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  function words(t,x,y,w,h,c,bold){
    g.save();g.font=(bold?800:600)+' 96px "Microsoft YaHei UI","Microsoft YaHei",Arial,sans-serif';
    g.textBaseline='middle';g.textAlign='center';g.fillStyle=c;g.translate(x,y);
    g.scale(w/max(1,g.measureText(t).width),h/96);g.fillText(t,0,0);g.restore()
  }
  g.save();g.clearRect(0,0,512,512);
  if(id===452){
    const rows=[
      ['齐 盛 艺 境','QISHENG    •    TIANFU','#695344','#f6edd7'],
      ['远大 · 优悠风景','YUANDA    /    YOUYOU','#334d42','#f8dfb0'],
      ['远大 · 朗朗风景','YUANDA    /    LANGLANG','#774932','#ffe6b8'],
      ['远大 · 都市风景','YUANDA    /    DUSHI','#56493d','#f3e0c5']
    ];
    rows.forEach(([main,sub,bg,fg],k)=>{
      const y=128*k;rect(0,y,512,128,bg);
      for(let v of [12,113])rect(21,v+y,470,2,fg);
      words(main,256,y+48,k?384:301,56,fg,true);words(sub,256,y+94,328,22,fg,false)
    })
  }else{
    for(let i=0;i<4;i++)for(let j=0;j<4;j++){
      const x=128*i,y=128*j,k=(31*i+43*j+17*i*j)%23;
      rect(x,y,128,128,'#65503c');rect(x,y+16,128,95,'#463e3b');
      rect(x,y+14,12,98,'#b29269');rect(x+11,y+13,5,101,'#836142');
      const colors=['rgba(56,65,76,.59)','rgba(102,133,144,.55)','rgba(69,90,98,.54)','rgba(109,138,146,.68)'];
      for(let a=0;a<3;a++){
        const u=x+18+36*a;
        g.clearRect(u,y+19,33,87);rect(u,y+19,33,87,colors[(k+a)%4]);
        rect(u,y+19,33,6,'rgba(49,42,39,.38)');rect(u,y+32,33,2,'#62544b');
        if((k+a*7)%8===2)for(let r=0;r<5;r++)rect(u+1+r*5,y+24,4,71,r%2?'#ddcbaa':'#c3ad8b')
      }
      if(k%4===2){
        rect(x+81,y+82,32,17,'#b88b63');rect(x+78,y+81,38,4,'#965f48');
        rect(x+82,y+72,29,10,'#617544');rect(x+84,y+67,14,7,'#8a9954');rect(x+105,y+74,13,8,'#456345')
      }
      rect(x,y+72,128,35,'rgba(41,42,44,.23)');
      for(let u=0;u<8;u++)rect(x+16*u,y+73,2.5,35,'#403a36');
      rect(x,y+70,128,3.75,'#392e29');rect(x,y+70,128,1.25,'#ad9980');
      rect(x,y+94,128,2,'#5b4b42');
      rect(x,y+106,128,16,'#ece1ca');rect(x,y+112,128,9,'#d6c9af');
      rect(x,y+105,128,4,'#fff6e1');rect(x,y+121,128,3,'#b2997a');
      rect(x,y+124,128,4,'#665342')
    }
  }
  g.restore();return true
}
// Bamboo Island and the south landing. All positions come from survey 52 in
// east/south pixels, building sections and decorations are in game metres.
const ZhuSouth=(()=>{
  const scale=refPoints[52][2],P=(x,z)=>gp(52,x,z),sides=[-1,1];
  const warm=0xffdcad,stone=0xd2c7b5,ink=0x27343b,milk=0xf1ebdb,iron=0x475668,ivory=0xecdebc;

  // These streets are outside the arterial RoadReal.clearLane list. Protect these
  // right-of-ways together with the adjacent driveways in the Yuanda block.
  const paths=[
    [[1028,644],[1027.47,612],[1029.03,588],[1022.67,571],[1029.34,556.82],[1046.3,545.76],
      [1077.29,533.7],[1118.55,496.2],[1159.72,454.16],[1191.54,437.13],[1217.58,433.3],[1223.8,425.51],
      [1225.22,413.66],[1237.15,383.66],[1263.35,369.79],[1293.84,375.66],[1322.55,385.6],[1335.51,396.5],[1345.37,411.16]],
    [[1226.26,554],[1192.73,538.31],[1151.32,541.26],[1133.83,552.4],[1128.6,579.42],[1128.91,607.88],[1123.35,641.05]],
    [[1240.23,529.35],[1265.38,544.39],[1288.7,570.97],[1312.74,580.5],[1339.92,589.89],[1349.22,604.38],[1349.38,628.17],[1343.2,652.13],[1336.21,671.71]],
    [[1178.41,660.66],[1194.61,672.22],[1223.58,707.91],[1220.04,733.47],[1215.68,761.61],
      [1201.76,778.92],[1172.85,799.2],[1132.41,815.6]],
    [[1336.21,671.71],[1321.78,701.22],[1310.16,717.19],[1294.88,730.12],[1281.35,749.48],
      [1275.9,783.68],[1273.9,822.31],[1268.64,850.71],[1254.42,891.93]]
  ];
  const service=[
    [[1360.7,401.72],[1370.47,420],[1377.84,430.36],[1388,438],[1451,464]],
    [[1108.3,827.74],[1104,840],[1085,888],[1088,978]]
  ];
  function surveyStrips(data,margin){
    return data.flatMap(line=>line.slice(1).map(([x,z],i)=>{
      const [x0,z0]=P(...line[i]),[x1,z1]=P(x,z),dx=x1-x0,dz=z1-z0,L=hypot(dx,dz);
      return {x:(x1+x0)*.5,z:(z1+z0)*.5,w:L+margin*.57,d:margin*2,co:dx/L,si:-dz/L}
    }))
  }
  const corridors=[...surveyStrips(service,8.09),...surveyStrips(paths,4.887)];
  const lawn={x:gx(52,1346),z:gz(52,793),w:84.52*scale,d:102.38*scale,rot:0,co:1,si:0};
  function fits(x,z,w,d,r,pad){
    const box={x,z,w,d,rot:r,co:cos(r),si:sin(r)};
    if(!boxesClear(box,lawn,1.39)||corridors.some(o=>!boxesClear(box,o,pad)))return false;
    return freePlot(x,z,w,d,r,pad,5.479)
  }
  function siteAt(px,pz,w,d,r,pad=3.478){
    const [u,v]=P(px,pz);
    if(fits(u,v,w,d,r,pad))return [u,v];
    // Fit to the nearest open building bay if the curved road surface or a
    // neighbouring parcel has moved slightly since the aerial registration.
    for(let R of [2.64,5.537,8.329,11.19])for(let i=0;i<12;i++){
      const a=i*TAU/12,x=u+R*sin(a),z=v+R*cos(a);
      if(fits(x,z,w,d,r,pad))return [x,z]
    }
    return null
  }
  function available(x,z,R=.637,h=4.41,keep=true){
    const box={x,z,w:2*R,d:2*R,rot:0,co:1,si:0};
    return boxesClear(box,lawn,.175)&&!(keep&&corridors.some(o=>!boxesClear(box,o,.453)))&&
      !ranStep(x,z)&&RoadReal.clearLane(x,z,R+1.097)&&!obAt(x,.048,z,R,h)
  }
  /* @include city/zhudao/apartments-and-hotel.js */
  /* @include city/zhudao/venues.js */
  /* @include city/zhudao/park.js */
  /* @include city/zhudao/landscape.js */
  function build(){
    const stat0=stat.mesh.count,street0=street.mesh.count;
    layout();
    rounds();
    hotel();
    gates();
    venues();
    park();
    const ok=openSpace();
    walksides(stat0+10583,ok);
    grove(street0+5538,ok);
  }
  // Roads painted through plantYard also need to drive like paved roads.
  function mask(g){
    g.save();g.lineJoin=g.lineCap='round';g.strokeStyle='#fff';g.lineWidth=6.718*scale;g.setLineDash([]);
    for(let points of paths){
      g.beginPath();g.moveTo(...P(...points[0]));
      for(let j=1;j<points.length;j++)g.lineTo(...P(...points[j]));
      g.stroke()
    }
    g.restore()
  }
  return {build,mask}
})();
function zhuSouth(){ZhuSouth.build()}

function zhuSouthMask(g){ZhuSouth.mask(g)}
