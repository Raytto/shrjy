 // Hardscape and softscape use the same calibrated map as the road renderer.
 // The park layers never cover the road surface except for the marked foot crossings.
 function groundPlan(g,x0,z0,x1,z1,radar){
    // This bay is painted on the same sparse surface as the surrounding verge.
    // The ground tiler removes the actual paint when a slab is broken.
    if(x0<gx(27,960)&&x1>gx(27,947)&&z0<gz(27,-43)&&z1>gz(27,-58)){
       g.save();g.translate(gx(27,954.17),gz(27,-50.83));g.rotate(3-PI);
       g.fillStyle=radar?'#525e65':'#9f9f95';g.fillRect(-2.028,-3.744,5.645,7.488);
       if(!radar){
          g.strokeStyle='#edebcf';g.lineWidth=.117;g.beginPath();
          g.moveTo(1.661,-3.374);g.lineTo(-1.661,-3.374);g.lineTo(-1.661,3.374);g.lineTo(1.661,3.374);g.stroke();
          g.fillStyle='#e2b358';g.fillRect(-1.17,-2.964,2.34,.27)
       }
       g.restore()
    }
    // The bridge heads and their signed walks are all painted on terrain.
    // Crossings are centred on the surveyed centreline and stop at each kerb.
    if(x1>gx(27,1511)&&x0<gx(27,1851)&&z1>gz(27,714)&&z0<gz(27,1099)){
       g.save();g.translate(gx(27,0),gz(27,0));g.scale(.8,.8);
       g.lineJoin='round';g.lineCap='butt';
       const route=(p,w=5.15,b=false)=>{
          const line=(color,n)=>{
             g.beginPath();for(let q of p)g.lineTo(...q);
             g.lineWidth=n;g.strokeStyle=color;g.stroke()
          };
          line(radar?'#425d57':'#9c927b',w+.478);line(radar?'#5c756b':b?'#c3b498':'#c5c1ad',w);
          if(!radar)line(b?'#ecddba':'#d5aa61',b?.307:.478)
       };
       const stripes=(x,z,a,w,steps)=>{
          if(radar)return;
          g.save();g.translate(x,z);g.rotate(-a);g.fillStyle='#e4e3d4';
          for(let j=0;j<steps;j++)g.fillRect(-2.787,w*((j+.288)/steps-.5),5.574,w/steps*.474);
          g.restore()
       };
       // Short crossing from the driveway, then a sweep behind the jump line.
       route([[1534.355,719.871],[1534.197,724.641]],5.66);
       stripes(1534.355,729.38,.1038,8.052,9);
       route([[1535.062,734.124],[1537.278,741.778],[1541.715,749.227],[1548.718,753.422],[1577.49,753.333]],5.531);
       route([[1541.715,749.227],[1544,761.7],[1551.917,771.888],[1593.977,773.01],[1620.36,775.872],[1642.35,775.742],[1670.364,780.193],[1683.125,784.237],[1693.1,790.436],[1705.12,793.11],[1718.967,796.16],[1748.667,796.342],[1787.292,801.997],[1809.753,801.241],[1822.343,800.65],[1827.472,799.773],[1830.461,800.154]],4.815,true);
       route([[1577.49,753.333],[1596.77,754.775],[1611.99,757.985],[1620.36,775.872]],4.186,true);
       // Bridge-side forecourt and an outlet to the north-bank park.
       route([[1824.882,769.169],[1826.352,774.541],[1829.542,781.74],[1833.364,788.906]],4.362,true);
       stripes(1832.74,794.271,-.1359,7.83,9);
       route([[1832.044,799.381],[1829.29,802.698]],6.132);
       route([[1814.06,1055.818],[1810.216,1060.44],[1805.222,1063.07],[1795.033,1069.051],[1794.978,1072.394]],6.263,true);
       stripes(1799.469,1083.859,.3743336,18.652,17);
       route([[1803.885,1095.101],[1805.816,1099.987]],5.516);
       g.restore()
    }
    if(x1<gx(27,926)||x0>gx(27,1643)||z1<gz(27,117)||z0>gz(27,791))return;
    const scale=gx(27,2)-gx(27,1);
    const rect=(x,z,w,d,c,a=0)=>{
       g.fillStyle=c;
       if(!a)g.fillRect(x-w*.5,z-d*.5,w,d);
       else{g.save();g.translate(x,z);g.rotate(-a);g.fillRect(-w*.5,-d*.5,w,d);g.restore()}
    };
    const stroke=(p,c,w)=>{
       g.beginPath();for(let q of p)g.lineTo(...q);
       g.lineWidth=w;g.strokeStyle=c;g.stroke()
    };
    const paving=radar?'#52616a':'#b4afa5',dark=radar?'#425563':'#8e9290',edge=radar?'#505e60':'#d0c8b5';
    const lawn=radar?'#385b45':'#7c9a50',hedge=radar?'#2b503f':'#597938';
    const path=(x,z,w,d,dir=0)=>{
       rect(x,z,w,d,dark);
       rect(x,z,w-.74,d-.74,paving);
       if(!radar){
          const horizontal=w>d;
          if(!horizontal){
             rect(x+dir,z,.49,d-.22,'#d5b170');
             for(let j=z-d*.5+3.4;j<z+d*.5;j+=6.2)rect(x,j,w,.21,edge)
          }else{
             rect(x,z+dir,w-.22,.49,'#d2ae71');
             for(let j=x-w*.5+3.4;j<x+w*.5;j+=6.2)rect(j,z,.21,d,edge)
          }
       }
    };
    function garden(x,z,w,d){
       rect(x,z,w,d,edge);rect(x,z,w-1.14,d-1.14,hedge);
       rect(x,z,w-2.703,d-2.703,lawn)
    }
    function zebra(u,v,turn=false,w=10.974){
       if(radar)return;
       for(let k=-4;k<=4;k++)rect(u+(turn?0:k*w*.111),v+(turn?k*w*.111:0),turn?5.511:w*.048,turn?w*.048:5.511,'#dbdac7')
    }
    g.save();g.translate(gx(27,0),gz(27,0));g.scale(scale,scale);
    g.lineCap='butt';g.lineJoin='round';
    if(x1>gx(27,1377)){
      path(1534.355,515.229,6.543,411.821,.071);
      for(let [v0,v1] of [[306.25,471.774],[480.235,608.798],[617.211,722.024]]){
         path(1515.563,(v0+v1)*.5,6.61,v1-v0,-.136);
         for(let u of [1397.951,1412.59])path(u,(v0+v1)*.5,u<1400?4.88:5.87,v1-v0)
      }
      for(let z of [302,476,613]){
         path(1464.134,z+6.604,109.041,4.767);
         if(z>302)path(1464.134,z-6.604,109.041,4.767)
      }
      for(let [i,z] of [397,534,670].entries()){
        const length=i>0?99.9:115;
        rect(1463.554,z+49.42-length*.5,97.71,length,paving);
        rect(1463.003,z,85.611,91.012,dark);
        rect(1463.288,z,84.332,89.22,paving);
        rect(1487.428,z,60.13,37.761,'#a09c93');
        rect(1485.342,z,47.33,36.479,paving);
        for(let s of [-1,1]){
          garden(1474.963,z+s*9.687,24.417,12.719);
          garden(1498.789,z+s*9.687,12.575,12.719);
          path(1489.061,z+s*31.665,46.331,7.535);
          path(1514.827,z+s*27.104,8.037,6.181);
          zebra(1525,z+s*27.104);
          if(s>0)rect(1535.678,z+27.104,7.882,6.397,paving)
        }
        path(1487.371,z,60.582,5.477);
        if(i!==2){
           garden(1422.896,z-21.912,10.17,33.117);
           garden(1422.896,z+21.402,10.021,34.213)
        }else garden(1422.896,z-20.76,10.11,32.388);
        for(let d of [-1,1]){
           rect(1513.746,z+d*27.104,6.616,7.12,edge);
           rect(1512.171,z+d*27.104,4.31,6.762,'#828992')
        }
      }
      // Connect both side doors to the perimeter walk, leaving the south drive open.
      path(1423.763,670,22.642,6.184);
      path(1464.016,719.458,104.981,5.163);
      path(1470.824,716.254,6.981,6.588);
      garden(1422.896,694.865,10.118,24.789);
      // Keep the kerb at the edge of the south drive. The tactile walk
      // runs along the building behind it, without crossing the open ramp.
      g.save();g.translate(1472,670);g.scale(1.25,1.25);
      rect(-19,40.39,60,7.9,paving);
      path(-19,37.59,60,2.09);
      rect(-31.2,42.72,36.67,8.061,edge);
      rect(-31.2,42.72,36.67,7.7,radar?'#394855':'#9d9b93');
      if(radar)rect(-23,42.72,18.6,.21,'#ffd071');
      else for(let s of [-1,1])rect(-40.91,42.72+s*3.59,17.21,.115,'#eee9d7');
      g.restore();
      rect(1424.08,677.153,8.67,8.434,dark);
      if(!radar){
        for(let v of [674.717,678.331])rect(1424.08,v,8.636,.296,edge);
        rect(1470.834,716.354,8.251,1.136,edge)
      }
      g.save();g.beginPath();g.rect(1531.151,287.923,103.481,433.322);g.clip();
      for(let [i,z] of [340,479,614].entries()){
        const a=.73;
        rect(1590,z,84.271,49.592,paving,a);rect(1590,z,79.652,45.782,dark,a);
        rect(1590,z,78.41,44.31,paving,a);
        stroke([[1537.272,z+27.153],[1553.408,z+27.153],[1569.68,z+13.864]],edge,7.38);
        stroke([[1537.212,z+27.153],[1553.408,z+27.153],[1569.68,z+13.864]],dark,.411);
        path(1626.936,z-24.011,15.038,6.137);
        garden(1608.878,z+35.93,42.516,26.108);
        garden(1552.53,z-7.662,21.041,34.429);
        const v=z+65.62;
        if(i!==2)path(1585.481,v,96.116,5.364);
        else path(1563.52,v,52.194,5.364);
        if(!radar&&i!==2){
          rect(1554.326,v+14.662,31.852,16.244,'#777f80');
          for(let k=-3;k<=3;k++)rect(1554.326+k*4.733,v+18.407,.188,8.42,edge);
          rect(1554.326,v+22.441,28.494,.207,edge)
        }
      }
      // Continue the second crossing into a pocket garden. Split for the tower
      // and its east gate at the long bend, with no kerb across the bike route.
      const lane=(points,w)=>{
         stroke(points,dark,w+.946);stroke(points,paving,w);
         if(!radar)stroke(points,'#e1bb77',.451)
      };
      const island=(points,color)=>{
         g.beginPath();for(let p of points)g.lineTo(...p);g.closePath();
         g.fillStyle=radar?lawn:color;g.fill();g.strokeStyle=hedge;g.lineWidth=.876;g.stroke()
      };
      island([[1541,704],[1559,704],[1576,707.24],[1580,709.77],[1578,716.22],[1542,715.66]],'#86a760');
      island([[1589,706.5],[1604,688],[1612,685.3],[1629.1,685.3],[1629.1,714.5],[1599,713.9]],'#79994e');
      island([[1570.1,684.859],[1589.7,684.859],[1582.691,693.756],[1570.795,692.908]],'#86a658');
      garden(1549.87,658.871,18.357,17.983);
      rect(1547.774,691.334,8.843,7.742,dark);
      if(!radar)for(let v of [689.369,693.242])rect(1547.774,v,8.833,.262,edge);
      rect(1588.323,699.894,5.67,5.618,paving);
      lane([[1565.114,659.196],[1572.6,657.56],[1583.6,657.56]],3.883);
      lane([[1561.8,697.58],[1563.41,682],[1563.4,669.681],[1566.337,655.483],[1566.144,649.061],[1562.33,637.4],[1561.93,634.506]],4.68);
      // Round the north end of D7's court and rejoin the internal lane.
      lane([[1537.021,697.104],[1553.781,697.104],[1561.8,697.58],[1574.37,700.4],[1581.5,699.95],[1587.89,696.34],[1591,679.62],[1593,670.4],[1599,666],[1625.4,666],[1630.15,672.7],[1634.85,679.62]],5.114);
      g.restore();
      // D4 kerbs and entrance aprons. The colours are drawn into the same
      // destructible surface as the street, with no collider on the path.
      function apron(x,z,w,d){
         rect(x,z,w,d,dark);
         if(radar)return;
         const nx=round(w/1.68),nz=round(d/1.151);
         for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
            rect(x+w*((i+.5)/nx-.5),z+d*((j+.5)/nz-.5),w/nx-.085,d/nz-.077,
              ['#b6b4ae','#bdbab0','#b3b2af','#c1bdb4'][(i*7+j*j+2*j)%4])
         }
         for(let side of [-1,1])rect(x,z+side*(d*.5-.217),w,.284,'#747675')
      }
      apron(1514.269,642.898,8.992,12.158);
      apron(1425.464,670,14.163,7.528);
      if(!radar){
         rect(1515.427,642.901,.43,12.262,'#d4ac68');
         rect(1516.918,642.902,3.337,.565,'#e0bf78');
         for(let sign of [-1,1]){
            rect(1517.994,642.90+2.381*sign,.542,3.563,'#daba77');
            rect(1518.639,642.90+3.871*sign,.411,4.11,edge)
         }
      }
      // The west footpath goes behind the parking bays, connecting both
      // crossings and the garden path. All paint lives on the terrain.
      {
         const {left:L,right:R,start:V,step:S,slope:K,count:N}=d4Apron;
         const d=(R-L)*K,far=V+S*N,tail=far+d;
         g.save();g.translate(2*d4Apron.axis,0);g.scale(-1,1);
         // Keep the ramp mouth and the bicycle rack open. The pavement
         // follows the tail of the row and then returns to the existing walk.
         rect(1412.59,695.582,5.87,42.337,paving);
         lane([[1412.59,670.684],[1416.22,671.768],[1421.19,674.741],
               [1421.19,tail-.371],[1412.59,719.368]],2.651);
         const ink='#f2efd8';
         const asphalt=(q,c)=>{g.beginPath();for(let p of q)g.lineTo(...p);g.closePath();g.fillStyle=c;g.fill()};
         asphalt([[L,674.328],[1416.629,674.328],[1416.629,V],
                  [R,V+d],[R,tail],[L,far]],radar?dark:'#747c81');
         if(!radar){
            rect(1414.225,678.389,4.126,8.122,'#656d72');
            rect(1414.225,674.328,4.321,.205,ink);
            rect(1416.288,678.389,.202,8.122,ink);
            for(let side of [-1,1])rect(1412.162,678.389+side*3.018,.197,2.086,ink);
            stroke([[L,V],[1416.31,V],[R,V+d]],ink,.217);
            // Buffer chevrons at the transition from parallel to angled bays.
            for(let j=1;j<=3;j++){
               const u=L+(R-L)*j/4;
               stroke([[u,V+max(0,(u-1416.31)*d/(R-1416.31))],[u,V+(u-L)*K]],'#e7bf73',.235)
            }
            stroke([[R,V+d],[R,tail]],'#cdcaba',.372);
            for(let j=0;j<=N;j++){
               const v=V+j*S;
               stroke([[L,v],[R,v+d]],ink,.223);
               if(j<N){
                  rect(L,v+.514,.195,1.028,ink);
                  rect(L,v+S-.514,.195,1.028,ink);
                  for(let k of [-1,1])rect(R-.306,v+d+S*.5+k*.963,.397,1.275,'#e1b14d')
               }
            }
         }
         g.restore()
      }
      for(let [u,v] of [[1544,509],[1543,314]])rect(u,v,5,6.4,dark);
      // Road markings live on breakable terrain, below the player and tyres.
      rect(1413.727,670,10.506,6.661,radar?dark:'#777c7d');
      if(!radar){
        for(let j=0;j<9;j++)rect(1408.983+j*1.178,670,.571,6.018,'#e6e4d6');
        rect(1413.748,673.701,9.583,.238,'#e4e3d5');
        rect(1413.748,666.299,9.583,.238,'#e4e3d5')
      }
      for(let z of [476,613])zebra(1425.221,z,true,7.412)
    }
    if(typeof courtPaint==='function'&&x0<gx(27,1414))courtPaint(g,rect,path,stroke,garden,zebra,radar,paving,dark,edge);
    g.restore()
 }
