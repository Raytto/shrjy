 function courtPaint(g,rect,path,stroke,garden,zebra,radar,paving,dark,edge){
    g.save();
    g.beginPath();g.moveTo(969.67,179.754);g.lineTo(978.47,173.717);g.lineTo(1318.88,161.807);
    g.lineTo(1327.11,174.221);g.lineTo(1333.487,757.641);g.lineTo(1214.116,765.761);
    g.lineTo(1088.349,778.384);g.lineTo(975.825,777.462);g.closePath();g.clip();
    // The spine runs under both portals and the four internal bridges.
    rect(1146.787,471.636,368.433,622.876,radar?'#355342':'#88a262');
    for(let b of wings){
       const u=(b.x-gx(27,0))/.8,v=(b.z-gz(27,0))/.8;
       rect(u,v,b.w/.8+9,39.329,dark,b.rot);
       rect(u,v,b.w/.8+8.33,38.42,paving,b.rot)
    }
    const trace=(p,w=5.7)=>{
       stroke(p,edge,w+.895);stroke(p,paving,w);
       if(!radar)stroke(p,'#dac08b',.477)
    };
    trace([[975,300],[1075,273],[1176,246],[1325,212]]);
    trace([[1017.871,174.111],[1022.457,285.893]]);
    trace([[1179.447,166.817],[1190.049,243.148]]);
    trace([[1090,169],[1091,268]]);
    trace([[1119,212],[1174,213],[1172,254]]);
    // Access lane from the north loop and an off-street bay at C1.
    stroke([[1101,168.7],[1101,236.7]],dark,8.24);
    rect(1107.83,216,22.272,41.534,dark);
    if(!radar){
       for(let j=0;j<5;j++)rect(1110.65,196.05+j*9.984,11.48,.173,'#f1dec0');
       for(let j=0;j<4;j++)rect(1115.26,201.13+j*9.994,.263,2.834,'#f3dc88')
    }
    trace([[974,441],[1017,445],[1084,446],[1121,446],[1140,448.742],[1186,449.059],[1221,448]]);
    trace([[1017.469,445],[1017.469,451]],4.86);
    trace([[972,392.601],[1028,392.601],[1033,378.71],[1083,377.9]]);
    trace([[972,526.2],[984,526.2],[990.814,552.034],[1018.876,552.034],[1028.38,529],[1089,529],[1122,530],[1219,532]]);
    trace([[974,599],[1089,604],[1131,604],[1148,601.652],[1159.52,601.744],[1162.25,602.715],[1166.774,610.668],[1189,610.731],[1210,603.46],[1226,603.46]]);
    trace([[975,711.2],[1042.4,711.2],[1077,708],[1116,711],[1225,709]]);
    trace([[1149.45,710],[1149.45,772.52]]);
    for(let i of [0,1])trace([[1083.26+29.43*i,302],[1085.22+29.43*i,445],[1091.921+29.43*i,616],[1094.862+29.43*i,701],[1094.862+20.971*i,729],[1094.86+20.971*i,776]],5.683);
    const spine=[[1091,265],[1094,290],[1095,337],[1097,373],[1098.23,445],[1099.81,486],[1101.22,530],[1103.4,604],[1104.91,648],[1106.55,708],[1107,736],[1108,778]];
    stroke(spine,edge,9.353);stroke(spine,dark,8.284);stroke(spine,radar?paving:'#bda991',7.422);
    if(!radar){
       for(let i=0;i<83;i++){
          const v=273+i*6.123;
          rect(v>340?1095.406+(v-340)*.0296:1091.32+(v-267)*.053,v,7.442,.172,'#e0c399',.03)
       }
    }
    trace([[1222,281],[1221,448],[1229,769]],7.15);
    trace([[1284,270],[1287,472],[1296,646],[1297,763]]);
    trace([[1243,332],[1280,305],[1325,300]]);
    for(let v of [385,464,548,584,703,742]){
       trace([[1222,v+8],[1252,v],[1322,v+1],[1336,v]])
    }
    for(let [u,v] of [[1290,402],[1295,552],[1297,703]]){
       rect(u,v,56.581,56.581,dark,.735);
       rect(u,v,55.093,55.093,paving,.735);
       // Rose paving returns on the forecourts of the three high-rise blocks.
       if(!radar)for(let row=0;row<2;row++)for(let j=0;j<6;j++){
          const x=-26.073-row*5.323,z=(j-2.5)*5.323,a=.735;
          const U=u+x*cos(a)+z*sin(a),V=v+z*cos(a)-x*sin(a);
          rect(U,V,5.58,5.58,edge,a);rect(U,V,4.314,4.314,(j+row)%2?'#b77a69':'#c58c74',a)
       }
    }
    // Circular forecourt at the north bridge and a diamond of tree wells in
    // the southern cloister. The clear line down the centre remains rideable.
    const arc=(r,c)=>{
       g.beginPath();g.arc(1094.43,446.292,r,0,TAU);g.fillStyle=c;g.fill()
    };
    arc(13.933,dark);arc(13.326,edge);
    rect(1104.703,446.292,20.693,16.752,dark);
    rect(1104.489,446.292,20.473,15.467,edge);
    if(!radar){
       arc(12.69,'#c4b39f');arc(10.726,'#d9c7b3');arc(10.274,'#c2b099');
       for(let j=0;j<20;j++){
          const a=j*TAU/20;
          rect(1094.43+9.819*cos(a),446.292-9.819*sin(a),6.612,.237,'#e2d2ba',a)
       }
       arc(6.896,'#c9b7a4');arc(5.533,'#d9c9ac');
       rect(1098.23,446.447,7.291,26.249,'#bcab93',.026);
       for(let k of [-1,1])rect(1098.23+3.717*k,446.447,.244,26.249,'#d9c296',.026)
    }
    rect(1109.324,604.328,5.124,19.673,dark);rect(1109.182,604.328,4.553,18.619,paving);
    rect(1090.114,604.329,24.278,24.278,dark,PI*.25);
    rect(1090.114,604.329,23.139,23.139,edge,PI*.25);
    if(!radar){
       for(let j=-2;j<=2;j++)for(let k=-2;k<=2;k++){
          const x=1090.114+(j+k)*3.181,z=604.329+(j-k)*3.181;
          rect(x,z,3.927,3.927,(j+k)%2?'#c4baaa':'#b0b1a7',PI*.25)
       }
       for(let x of [1084.82,1095.407])for(let z of [599.19,609.467]){
          rect(x,z,4.219,4.219,'#e2d4bf',.785);rect(x,z,3.263,3.263,'#738c49',.785)
       }
    }
    for(let [u,v] of [[1100.14,530.343],[1107.221,708.173]]){
       rect(u,v,38.515,20.678,dark);rect(u,v,37.123,19.198,paving);
       if(!radar){
          rect(u,v,11.881,11.881,'#e7c78e',.79);
          rect(u,v,9.221,9.221,'#b8966b',.79)
       }
    }
    rect(1020,226,81.38,69.443,paving,.041);rect(1186,214,96.712,63.39,paving,.138);
    // Narrow approach bands land between the paired forecourt beds.
    for(let [x,z,a,d] of [[1020,226,.041,72],[1186,214,.138,62]])for(let s of [-1,1]){
       rect(x+sin(a)*s*d*.421,z+cos(a)*s*d*.421,6.55,d*.193,edge,a);
       if(!radar)rect(x+sin(a)*s*d*.421,z+cos(a)*s*d*.421,.511,d*.193,'#d5a862',a)
    }
    for(let [u,v] of [[1070,246],[1128,186],[1288,192],[1049,394],[1154,449],[1048,551],[1151,605],[1051,694],[1253,492],[1253,669]]){
       garden(u,v,22.119,19.383)
    }
    // Short paving cut-outs land at the actual openings across C7 and C6.
    trace([[1139,448.726],[1169.254,448.939]],4.15);
    trace([[1137,603.161],[1148,601.652],[1159.52,601.744],[1162.25,602.715],[1166.774,610.668]],4.122);
    // Two compact multi-use courts on the west strip.
    for(let [x,z] of [[1017.469,463.383],[1023.227,622.045]]){
       rect(x,z,31.178,26.094,'#4d9073');
       rect(x,z,26.459,21.421,'#e6ead2');
       rect(x,z,25.974,20.936,'#67b089');
       rect(x,z,.315,21.254,'#e4ebd3');
       for(let s of [-1,1]){
         rect(x+s*10.551,z,5.307,9.873,'#e3ead4');
         rect(x+s*10.551,z,4.812,9.241,'#539273')
       }
       if(!radar){
          g.beginPath();g.arc(x,z,3.889,0,TAU);g.strokeStyle='#e3ead2';g.lineWidth=.264;g.stroke()
       }
    }
    g.restore();
    path(953.71,773.052,23.613,6.47);
    rect(963.091,143.206,37.467,7.161,edge,-2.427);
    rect(963.091,143.206,36.893,6.322,dark,-2.427);
    // Walk round the flower bed, then join the marked crossing at Tianhua 2.
    trace([[955,777],[954,726],[951,646],[951,579],[949,495],[949,421],[949,332],[948,247],[947,182],[946.18,158],[944.321,145.538],[936.438,130.081],[927.783,120.148]],6.538);
    trace([[945.384,154.026],[959.823,157.026],[971.38,158.11],[980,158.901],[1017.005,157.38],[1017.54,163.41]],4.824);
    zebra(1017.555,167.604,true,8.145);
    trace([[1017.695,171.72],[1017.921,177.12]],4.843);
    // A verge broken by frequent crossings keeps a broad sightline to the W.
    for(const [u,v] of westRows()){
       rect(u,v,2.158,13.814,'#789952',.0118);
       rect(u,v,1.137,12.112,'#5d8349',.0118)
    }
    for(let [u,v] of [[965.43,300],[966.27,392.6],[966.84,442],[967.81,526.19],[968.71,599],[970.1,711.19]]){
       path((946+u-4)*.5,v,u-950.073,5.591);
       zebra(u,v,false,8.384)
    }
    path(1105.71,774.877,28.891,5.674);
    path(1107.992,776.437,8.344,6.435);
    path(1149.45,772.523,5.631,6.237);
    // Links to the D campus. Pavement stops at the kerbs and a painted crosswalk
    // continues over each drive. No raised geometry is placed in the road.
    trace([[1349,173.55],[1349.54,451],[1350.93,745]],5.65);
    // Three diagonal walks carry the ends of the W courtyards through the
    // tower portals. Stop at each ring-road kerb, including the shallow bend.
    for(let [u,v,x0,y0,y1] of [[1290,402,1221,448,371],[1295,552,1225.79,603.46,524],[1297,703,1228.34,742,673]]){
       const c=cos(.735),s=sin(.735),left=u+(v-y0)*c/s,right=u+(v-y1)*c/s;
       const ring=y1<458?1332+4*(y1-171)/287:1336+2*(y1-458)/307;
       trace([[x0,y0],[left,y0],[u-c*19.334,v+s*19.334]],4.971);
       trace([[u+c*19.334,v-s*19.334],[right,y1],[ring-4.04,y1]],4.971);
       zebra(ring,y1,false,8.197);
       trace([[ring+4.04,y1],[1350.53,y1]],4.971)
    }
    trace([[1379,124],[1380.8,318],[1380,750]],5.438);
    for(let [v,t] of [[301,309.4],[464,469.5],[584,606.4]]){
       const c=1332+(v-171)*.01235;
       zebra(c,v,false,8.497);
       path((c+4.161+1359.86)*.5,v,1359.86-c-4.161,5.616);
       zebra(1366.12,v,false,12.224);
       trace([[1372.214,v],[1380,v],[1397.93,t]],5.226);
       if(v>301){
          zebra(1405,t,false,9.414);
          path(1398.365,(t+v)*.5,4.789,abs(t-v)+4.37)
       }
    }
 }
 function miniCourt(u,v){
    for(let k of [1,-1]){
       const d=local(null,...gp(27,u+k*14.353,v),-HPI*k),{p,f}=d;
       const post=p(0,'pole',0,1.713,0,.15,3.418,.181,0x305151);
       f(post,0,3.227,.474,.179,.112,1.099,0x387266,5,0,-.18);
       f(post,0,3.526,1.092,1.868,1.097,.154,ivory);
       f(post,0,3.411,1.174,.813,.476,.051,0x28545d);
       f(post,0,3.41,1.199,.726,.387,.045,ivory);
       for(let i=0;i<7;i++){
          const a=TAU*i/7;
          f(post,.243*cos(a),3.018,1.521+.242*sin(a),.246,.057,.058,0xef6133,4,-a+HPI)
       }
       f(post,0,3.019,1.254,.19,.064,.184,0xe7543b,4)
    }
 }
