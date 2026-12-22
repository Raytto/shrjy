const districtSigns=[
 ['天府软件园','TIANFU SOFTWARE PARK','#133b51','#ffcf4f'],
 ['D 区　D5','TIANFU SOFTWARE PARK','#147b83','#effff8'],
 ['天府大道','TIANFU AVE.　 ↑','#1b765e','#f5fff4'],
 ['天府三街','TIANFU 3RD ST.　 →','#224f91','#f2f6ff'],
 ['中国-欧洲中心','CHINA • EUROPE CENTER','#1b3a54','#f4f5ef'],
 ['HILTON','成都希尔顿酒店','#173452','#faf6e1'],
 ['希顿国际广场','XIDUN PLAZA','#3b4754','#f0d3a0'],
 ['腾讯成都大厦','TENCENT　 /　 CHENGDU','#edf5ff','#225da6'],
 ['皇庭国际中心','ROYAL PALACE','#443f43','#efd096'],
 ['成都轨道','CHENGDU RAIL TRANSIT','#e8f5fb','#2162a0'],
 ['成达大厦','CHENGDA','#0a4957','#fdffed'],
 ['环球中心','GLOBAL CENTER','#173549','#f3deb3'],
 ['SKP','C H E N G D U','#252833','#fcf8ea'],
 ['世纪城国际会议中心','CENTURY CITY CONFERENCE','#2a3b4e','#eecb98'],
 ['新国际会展中心','CENTURY CITY　 EXPO','#275279','#ebf5ff'],
 ['世纪城','地铁　1　18   号线','#02599b','#fffefa'],
 ['锦 江','JINJIANG　RIVER','#007683','#ffffed'],
 ['成都当代美术馆','MUSEUM OF CONTEMPORARY ART','#e4dfd4','#212f38'],
 ['软件园 C 区','RIVERSIDE　 /　 C','#453230','#f8e2ae'],
 ['软件园 B 区','TIANFU　 /　 B','#213b51','#f9ecbd'],
 ['软件园 A 区','TIANFU　 /　 A','#372f30','#fbca7d'],
 ['软件园 E 区','TIANFU　 /　 E','#265263','#e2f6ff'],
 ['D　区','天府软件园','#f8b932','#152f3f'],
 ['锦城小馆','JINCHENG NOODLES','#b9412c','#fff2cc'],
 ['好耍茶铺','CHENGDU TEA','#17645c','#ffdf93'],
 ['锦江码头','MARINA　 ↑','#1c5468','#d2f9ff'],
 ['天府一街','TIANFU 1ST ST.','#25558b','#fbfeff'],
 ['天府二街','TIANFU 2ND ST.','#25558b','#fbfeff'],
 ['天府四街','TIANFU 4TH ST.','#25558b','#fbfeff'],
 ['天府五街','TIANFU 5TH ST.','#25558b','#fbfeff'],
 ['绕城高速','G5　 /　 环城','#146747','#ffffe5'],
 ['桂溪生态公园','GUIXI PARK','#25604c','#f3edb2'],
 ['锦江书店','JINJIANG BOOKS','#e8d3ac','#614630'],
 ['世纪城路','CENTURY CITY ROAD','#24538c','#fff'],
 ['上闲里','COURTYARD','#833b2b','#ffdaae'],
 ['锦江绿道','RIVERSIDE PARK','#377760','#fff2b8'],
 ['D 1','SOFTWARE PARK','#2a505e','#fce176'],
 ['D 2','SOFTWARE PARK','#2a505e','#fce176'],
 ['D 3','SOFTWARE PARK','#2a505e','#fce176'],
 ['D 4','SOFTWARE PARK','#2a505e','#fce176'],
 ['D 5','SOFTWARE PARK','#2a505e','#fce176'],
 ['D 6','SOFTWARE PARK','#2a505e','#fce176'],
 ['D 7','SOFTWARE PARK','#2a505e','#fce176'],
 ['南湾客运港','SOUTHERN PORT','#056384','#ffdc80'],
 ['天府三街','地铁　1  号线','#046594','#eeeede'],
 ['天府五街','地铁　1  号线','#046594','#eeeede'],
 ['锦江咖啡','BREW & CO.','#694a38','#eeeede'],
 ['熊猫便利店','OPEN　 /　 24 H','#e69a28','#183835']
];
function* districtTextures(){
 const n=lightScene?128:isTouch?192:384,old=seed,C=document.createElement('canvas');C.width=C.height=8*n;
 const g=C.getContext('2d',{willReadFrequently:true});seed=783;g.textAlign='center';g.textBaseline='middle';
 function box(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h)}
 function line(x1,y1,x2,y2,w,c){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke()}
 function panel(i){
   g.save();g.translate((i%8)*n,floor(i/8)*n);g.scale(n/384,n/384);g.beginPath();g.rect(0,0,384,384);g.clip();
 }
 const themes=[
  ['#7ea4c2','#253f56','#aabad1','#314961'],['#5696a0','#1c3945','#97b1b7','#4a7481'],
  ['#4c687d','#13263a','#7293ac','#394457'],['#c4a582','#483d38','#dacfc1','#5e4a3e'],
  ['#719aa4','#1d3b45','#edf0e7','#f0f2eb'],['#6594aa','#334b5e','#dcd7cc','#c6c6bd'],
  ['#4e7689','#162b34','#d4d8d2','#e8e1d9'],['#6f8991','#2d3545','#9c5b44','#764233'],
  ['#a0b8c8','#426076','#e6eaeb','#9ca6b1'],['#739cbb','#223f5f','#c3d5dd','#47566c'],
  ['#43586c','#152c3a','#8c9da7','#1c4559'],['#709bad','#284763','#aabac7','#2e4f63'],
  ['#7196af','#23374c','#e3e3db','#7992a1'],['#b6d2e2','#6695b3','#dfebef','#c2d9df'],
  ['#7affff','#0d77cf','#c5ffff','#37a1f7'],['#719bbe','#224063','#cad1d5','#517984']
 ];
 for(let i=0;i<16;i++){
   panel(i);
   let [a,b,c,d]=themes[i],off=[4,6,8,9,10,12,15].includes(i),w=[4,6,4,5,6,4,6,5,5,7,9,9,10,8,18,4][i],h=[3,3,4,3,3,3,2,3,3,5,5,7,4,7,1,4][i];
   let cw=384/w,ch=384/h;box(0,0,384,384,d);
   for(let k=0;k<h;k++){
     const bottom=(k+1)*ch;
     for(let q=0;q<w;q++){
       let left=q*cw,top=k*ch,F=g.createLinearGradient(left,top,left+cw*.07,top+ch);
       F.addColorStop(0,a);F.addColorStop(.85,b);F.addColorStop(1,b);
       box(left,top,cw,ch,F);
       if(i!==14&&rnd()<.42)box(left+2,top+.32*ch,cw-4,.58*ch,pick(['#f2b25736','#010d292d','#faf0bd1a','#b2e0f222','#fee6b945','#15243039']));
       if(i===5||i===6||i===7){
        if(rnd()<.39){
          box(left+4,top+ch*.6,cw*.68,ch*.26,'#1e2935b3');box(left+4,top+ch*.62,cw*.7,ch*.03,'#f7d894ac')
        }
        if(rnd()<.36)box(left+1,top+ch*.22,cw-2,ch*.055,'#ffde97a9')
       }
       box(left,top,i===8?9:i===5?8:i===7?7:i===14?1.3:2.85,ch,c);box(left+1,top,1.02,ch,'#edf8ff95');
       if(i!==14)box(left+cw-2,top,1.9,ch,'#1018296b')
     }
     if(i!==14){
       let size=[.073,.084,.052,.14,.253,.19,.181,.24,.03,.08,.02,.033,.11,.012,0,.102][i];
       box(0,bottom-ch*size,384,ch*size,[5,7].includes(i)?c:d);
       box(0,bottom-2,384,2,'#23323e98');box(0,bottom-ch*size,384,2,c);box(0,bottom-ch*size+1,384,1,'#edf5f986');
       box(0,k*ch,384,4,'#192a3a69')
     }else for(let j=0;j<81;j++)box(rr(0,384),0,rr(1,2.8),rr(81,384),'#96fffa48')
   }
   if(i===10){line(0,0,384,384,2.6,'#dcefffc0');line(384,0,0,384,2.6,'#dcefffbd')}
   if(i===12){line(0,0,192,384,10,'#d8e0ed');line(192,384,384,0,10,'#d8e0ed')}
   g.restore();
   let p=g.getImageData((i%8)*n,floor(i/8)*n,n,n),data=p.data;for(let f=0;f<data.length;f+=4)if(data[f]<172&&data[f+2]>data[f]-26)data[f+3]=155;
   g.putImageData(p,(i%8)*n,floor(i/8)*n);yield
 }
 for(let j=0;j<districtSigns.length;j++){
   let [a,b,bg,fg]=districtSigns[j];panel(j+16);box(0,0,384,384,bg);
   box(4,8,376,4,fg);box(4,368,376,5,fg);
   function words(t,y,h,w,bold){g.save();g.translate(192,y);g.fillStyle=fg;g.font=(bold?'900':'600')+' 84px "Microsoft YaHei UI","Microsoft YaHei",Arial,sans-serif';g.scale(w/g.measureText(t).width,h/84);g.fillText(t,0,0);g.restore()}
   words(a,155,a.length>6?135:167,min(333,67*a.length+67),true);
   words(b,296,b.length>12?60:76,min(315,20*b.length+77),false);
   g.restore();yield
 }
 const tex=new T.CanvasTexture(C);tex.colorSpace=T.NoColorSpace;tex.anisotropy=min(renderer.capabilities.getMaxAnisotropy(),8);
 uniforms.facadeMap.value=tex;yield;yield* extraTextures();seed=old
}
