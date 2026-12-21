Object.assign(civicSigns,{
 656:['世 豪 中 心','基坑施工  /  注意高差','#19504f','#fff3c5']
});
// A square in the atlas represents an integral number of bays and floors.
// The bronze spandrel and the blue ventilator use the same pane grid at
// night, so opening lights never wash out the embossed herringbone.
function parkWindows(id,g){
 const deco=id===669,cols=deco?4:8,rows=deco?3:4;
 g.save();g.scale(512/(128*cols),512/(144*rows));
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const u=i*128,v=j*144,k=(i*31+j*13+i*j*7)%17;
    g.save();g.translate(u,v);
    g.fillStyle=deco?'#544840':'#183341';g.fillRect(-.5,-.5,129,145);
    const glass=g.createLinearGradient(22,0,99,145);
    glass.addColorStop(0,deco?'#9fb5c5':'#6792ad');
    glass.addColorStop(1,deco?'#586972':'#2e5068');
    g.fillStyle=glass;g.fillRect(3,3,122,deco?106:135);
    g.fillStyle=k<6?'#faffff24':'#142d4317';g.fillRect(3,4,122,deco?105:135);
    g.fillStyle=deco?'#433a36':'#96bbcf';g.fillRect(0,deco?30:38,128,deco?3:2);
    if(deco){
       g.fillRect(62,0,4,111);g.fillStyle='#413632';g.fillRect(0,81,128,3);
       g.fillStyle='#d3c7ab';g.fillRect(3,0,2,110);g.fillRect(64,0,1,110);
       g.fillStyle='#917857';g.fillRect(0,111,128,31);
       for(let a=0;a<2;a++)for(let r=0;r<3;r++){
          const x=a*64,y=110+r*8;
          g.lineWidth=6;g.strokeStyle='#443830';
          g.beginPath();g.moveTo(x,y);g.lineTo(x+32,y+11);g.lineTo(x+64,y);g.stroke();
          g.lineWidth=2.5;g.strokeStyle='#e3c79f';g.stroke()
       }
    }else{
       g.fillStyle='#b3c6cc';g.fillRect(3,3,1.8,135);g.fillRect(2,134,125,2);
       g.fillStyle='#244355b0';g.fillRect(2,111,124,21);
       g.fillStyle='#c3d3de';g.fillRect(0,131,128,2.5)
    }
    // Occasional top-hinged vents in relief against a dark return.
    if(k===4||k===11||!deco&&k===9){
       const x=deco?(j%2?4:66):4,w=deco?56:120,h=deco?28:55;
       g.fillStyle='#13232d';g.fillRect(x,4,w,h);
       g.fillStyle='#b3ccd5';g.beginPath();g.moveTo(x,4);g.lineTo(x+w,4);
       g.lineTo(x+w-6,h-6);g.lineTo(x-4,h-6);g.fill()
    }
    g.restore()
 }
 g.restore()
}
const parkDestinations=[
 {id:1800,local:true,name:'世豪中心 · 基坑工地',short:'皇庭北工地',x:-954,z:-1828,a:-988,b:-1756,h:0,
  side:1,hint:'从南侧围挡的黄黑护栏沿施工梯进出',shot:[-941,-1662,174,-853,-1852,-6,64]},
 {id:1801,local:true,name:'蜀都赢品广场',short:'蜀都赢品',x:-901,z:-1482,a:-901,b:-1543,h:12,
  side:1,hint:'从吉瑞四路穿过花廊，到环形花园和弧形铺地',shot:[-954,-1427,59,-901,-1501,5,62]},
 {id:1802,local:true,name:'环球时代中心 C 座',short:'环球时代',x:-990,z:-1591,a:-1043,b:-1614,h:86,
  side:1,hint:'西侧镜面拱门对着古铜色入口，往东可到皇庭钟楼',shot:[-1075,-1559,58,-971,-1619,50,76]},
 {id:1803,local:true,name:'花样年香年广场',short:'香年广场',x:-877,z:-509,a:-879,b:-459,h:156,
  side:1,hint:'吉泰五路 88 号，T2 入口朝南，穿过商街可到 T3',shot:[-802,-430,174,-882,-523,86,76]},
 {id:1804,local:true,name:'易上·OCG国际中心',short:'OCG国际中心',x:-1062,z:-342,a:-1106,b:-310,h:166,
  side:1,hint:'吉泰路与天府四街交会处东北角，A 座在南、B 座在北',shot:[-1182,-349,170,-1064,-345,98,70]},
 {id:1805,local:true,name:'中石油 · CPECC 大厦',short:'中石油',x:-705,z:-494,a:-690,b:-537,h:127,
  side:1,hint:'升华路 6 号，沿北边 2 号楼的连廊进入中庭',shot:[-584,-428,77,-714,-511,65,68]},
 {id:1806,local:true,name:'天府软件园 A 区 · A1',short:'软件园 A1',x:-513,z:-1144,a:-531,b:-1144,h:18.33,
  side:1,hint:'天府大道东侧，浅石材外墙和挑空玻璃门廊',shot:[-554,-1188,12,-507,-1145,10,59]},
 {id:1807,local:true,name:'天府软件园 B 区 · 空中步道',short:'软件园 B 区',x:-449,z:-606,a:-435,b:-607,h:4.45,
  side:1,hint:'在 B2 东面，可沿长廊走向 B3、B4',shot:[-411,-619,23,-451,-590,12,64]},
 {id:1808,local:true,name:'天府软件园 C 区 · 桁架连廊',short:'C8 连廊',x:-417,z:-82,a:-414,b:-114,h:31,
  side:1,hint:'从城市展厅沿中轴向南，抬头看连廊与透空顶棚',shot:[-412,-130,3,-410,-71,17,70]},
 {id:1809,local:true,name:'天府软件园 G 区 · G1',short:'软件园 G 区',x:-1852,z:154,a:-1821,b:155,h:35.62,
  side:1,hint:'益州大道西边，过天府五街可以到 G5 至 G8',shot:[-1737,209,91,-1925,152,9,56]},
 {id:1810,local:true,name:'天府软件园 E 区 · E1',short:'软件园 E 区',x:-658,z:-11,a:-637,b:-12,h:50.74,
  side:1,hint:'天府大道西侧的竖格栅楼群，沿步道向南经过凌空连廊',shot:[-560,-88,35,-665,38,24,61]},
 {id:1811,local:true,name:'龙湖 · 世纪峰景',short:'世纪峰景',x:388,z:-1756,a:407,b:-1752,h:149,
  side:1,hint:'新会展东侧，面向江滩公园的弧形阳台和三层商街',shot:[637,-1762,74,363,-1756,63,68]}
].map(d=>({...d,cityLandmark:true,pitch:d.h<2?-.17:d.h<6?.048:d.h>40?.23:.161}));
function parkAddress(x,z){
 if(x> -2045&&x< -1802&&(z>71&&z<202||z>256&&z<375))return '天府软件园 G 区';
 if(z> -1554&&z< -1418&&x> -995&&x< -841)return '蜀都赢品广场';
 if(z> -578&&z< -457&&x> -914&&x< -804)return '花样年香年广场';
 if(z> -578&&z< -457&&x> -783&&x< -675)return '中石油 · CPECC 大厦';
 if(z> -439&&z< -275&&x> -1082+(z+439)*-.341&&x< -934)return '易上·OCG国际中心';
 if(z> -1727&&z< -1570&&x> -1057&&x< -1038)return '环球时代中心 · 镜拱水庭'
}
