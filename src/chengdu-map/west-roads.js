// Dayuan occupies the former urban snow strip. The paired entries meet
// opposite halves of the hand-built east streets and keep one-way travel.
function* westRoads(){
  const seams={'天府二街':5.75,'天府三街':5.75,'天府四街':5.4,'天府五街':5.5,'华府大道一段':5.75};
  for(let j=0;j<dayuanWays.length;j++){
    const [way,name,kind,lanes,width,one,line]=dayuanWays[j];
    connect({id:63000+j,way,name,kind,lanes,width,oneway:!!one,bridge:false,tunnel:false,postSurvey:true,
      link:false,seamWidth:seams[name],cityLanding:way===243148082||way===298681672,
      pts:line.map(([x,z])=>[x,z,0])},false);
    if((j&31)===31)yield
  }
  for(let j=0;j<dayuanStreams.length;j++){
    const [way,name,width,line]=dayuanStreams[j];
    connect({id:63500+j,way,name,width,kind:'stream',pts:line.map(([x,z])=>[x,z,width])},true)
  }
  // Two-way access from Hangshu 1st Road. The last straight and mountain
  // turns follow exactly the same local coordinates as the two time trials.
  function link(id,name,width,pts){
    connect({id,name,width,lanes:2,kind:'tertiary',oneway:false,bridge:false,tunnel:false,
      link:false,pts:pts.map(([x,z])=>[x,z,0])},false)
  }
  link(63998,'西岭山道',22,[[CDTerrain.xilingFoot,-1223.344],[-11002,-1226],[-10856,-1228],
    [-10408,-1241],[-10256,-1241],[-10228,-1238],[-10219,-1233],[-10215,-1223],[-10210,-1199],
    [-10166,-1113],[-10131,-1030],[-10107,-977],[-10088,-902],[-10072,-824],[-10061,-758],
    [-10056,-750],[-10049,-748],[-9860,-747],[-9698,-748]]);
  link(63999,'西岭联络路',14,[[-9698,-748],[-9655,-748],[-9619,-756],[-9589,-781],[-9560,-833],
    [-9510,-1046],[-9499,-1147],[-9495,-1183],[-9488,-1202],[-9476,-1214],[-9458,-1221],
    [-9442,-1223],[-9423,-1221],[-9398,-1209.3]])
}
