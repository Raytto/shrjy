// Read-only local search. The road-name index is built lazily and kept
// separate from the stamp IDs. No geocoder, data fetch or stored history.
const StreetFinder=(()=>{
 let index=null;
 const alternate=new Map([[1601,['四川展览馆','成都展览馆','原展览馆']],[1603,['成都绿地中心','绿地中心','蜀峰大厦','468大厦','468塔']],[1604,['339','339电视塔','成都电视塔','猛追湾电视塔']],[1701,['人民南路立交','人南立交桥']],[1702,['双桥子立交桥']],[1700,['天府立交桥']]]);
 const clean=t=>String(t).toLowerCase().replace(/[\s·（）()，/]/g,'');
 // Exact spoken aliases share the destination, category and rank of the official name.
 const aliases=new Map([['香奈',1803],['香奈广场',1803],['ogc',1804],['ogc国际',1804],['ogc国际中心',1804]]);
 for(const key of ['四中','4中','第四中学','石室中学','文翁校区','四中石室校区','shishi'])aliases.set(key,1647);
 for(const key of ['十四中','14中','14中学','第十四中学','蜀华校区','蜀华小区'])aliases.set(key,1646);
 // Distinguish the mall, the opposite corner screen and the street itself.
 for(const [id,words] of [
   [1961,['贺记','贺记蛋烘糕','贺记蛋烘糕理想大厦店','文庙西街1号','heji']],
   [1962,['时代学生','文具店','学生时代文具','文庙前街92号附1号','studentstationery']],
   [1963,['沙县全味小吃','沙县小吃','shaxian']],
   [1965,['吉泰一号','吉泰壹号','吉泰一号大厦','天府五街777号','jitai']],
   [1966,['太平洋保险','太平洋保险大厦','天府三街太平洋保险大厦','天府三街199号','太保大厦','cpic']],
   [1964,['石室中学对外交流中心','文翁天桥','石室天桥','四中天桥','shishiexchange']],
   [1627,['ifs','国际金融中心','熊猫墙']],[1628,['太古里','成都太古里','taikooli']],
   [1674,['春熙路','春熙路步行街','中山广场']],[1675,['王府井','总府路','王府井百货','王府井大圆球']],
   [1676,['茂业','茂业百货']],[1677,['群光','群光广场']],[1678,['香槟广场']],[1679,['银石广场']],
   [1680,['盈嘉大厦','太古里大屏','裸眼3d','裸眼3d大屏']],[1681,['大慈寺']]
 ])for(const key of words)aliases.set(key,id);
 // Native names, short campus names and English map searches share one pin.
 for(const [id,words] of [
   [1682,['电子科技大学','电子科大','成电','成电清水河','成电新校区','电子科大新校区','电子科大清水河','电子科技大学清水河校区','清水河校区','UESTC Qingshuihe','Xiyuan Avenue']],
   [1764,['郫县','郫都','郫都区','郫筒','郫县城区','望丛中路','Pidu','Pixian','Pitong']],
   [1765,['郫县西站','成灌西路','Pixian West']],
   [1766,['龙湖时代天街','时代天街','天润路','Longfor Times Paradise Walk']],
   [1969,['麦当劳','龙湖时代天街麦当劳','McDonalds','McDonald’s']],
   [1780,['银杏大道','电子科大银杏','成电银杏大道','UESTC Ginkgo Avenue']],
   [1781,['品学楼','品学楼B区','电子科大教学楼','阶梯教室','Pinxue','Pinxue Hall']],
   [1782,['学知苑','电子科大宿舍','成电宿舍','学生宿舍','宿舍楼','Xuezhiyuan','UESTC Dorms']],
   [1783,['成电图书馆','电子科技大学图书馆','清水河图书馆','UESTC Library']],
   [1784,['黑天鹅','清水河东湖','成电东湖','黑天鹅湖','Black Swans','UESTC East Lake']],
   [1785,['学生活动中心','成电会堂','活动中心','Student Centre']],
   [1786,['家园餐厅','思源餐厅','学子餐厅','电子科大食堂','学生食堂','UESTC Canteen']],
   [1787,['银桦餐厅','紫荆餐厅','芙蓉餐厅','清水河食堂']],
   [1260,['清水河网球','电子科大网球','成电网球','UESTC Tennis']],
   [1816,['清水河篮球','电子科大篮球','成电篮球','UESTC Basketball']],
   [1788,['清水河羽毛球','电子科大羽毛球','成电羽毛球','UESTC Badminton']],
   [1789,['清水河西湖','成电西湖','UESTC West Lake']],
   [1790,['校医院','电子科大医院','电子科技大学医院','清水河校区医院','UESTC Hospital']],
   [1791,['成电足球','电子科大足球场','清水河体育场','电子科大体育场','清水河田径场','UESTC Football']],
   [1792,['电子科大西门','电子科技大学西门','清水河西门','UESTC West Gate']],
   [1683,['成电沙河','成电老校区','电子科大老校区','电子科大沙河','电子科技大学沙河校区','沙河校区','UESTC Shahe']],
   [1684,['四川大学','川大','川大望江','四川大学望江校区','望江校区','SCU Wangjiang']],
   [1685,['川大华西','华西校区','四川大学华西校区','华西坝','SCU West China']],
   [1686,['川大江安','四川大学江安校区','江安校区','SCU Jiangan',"SCU Jiang'an"]],
   [1770,['西财','西南财大','西南财经大学','西财东门','西南财大东门','财大东门','西南财经大学东门',
     '柳林校区','柳林校区东门','西财柳林','温江','温江西财','柳浪湾','西南财经大学柳林校区','西南财经大学柳林校区东门',
     'SWUFE','SWUFE Liulin','SWUFE Liulin Campus','SWUFE East Gate']],
   [1720,['凯德金牛','凯德广场金牛','金牛凯德','CapitaMall Jinniu']],
   [1721,['凯德新南','凯德广场新南','新南凯德','CapitaMall Xinnan']],
   [1722,['万象城','万象城一期','万象城二期','MixC']],
   [1723,['金牛万达','万达金牛','万达广场金牛店']],[1724,['锦华万达','万达锦华','万达广场锦华店']],
   [1725,['上城天街','龙湖上城']],[1726,['SM广场','成华SM','SM城市广场']],
   [1727,['富力广场','富力天汇']],[1728,['印象城']],[1729,['三千集','龙湖三千集']],
   [1730,['动物园','动物园北门','动物园正门','Chengdu Zoo']],
   [1731,['动物园熊猫馆','熊猫馆','Panda House']],[1732,['狮虎苑','狮子馆','Lion House']],[1733,['动物园水禽湖','水禽湖','Waterfowl Lake']],
   [1736,['仁和春天','仁和春天百货']],[1737,['双楠伊藤','伊藤洋华堂双楠店']]
 ]){
   const list=words.map(clean);
   alternate.set(id,[...(alternate.get(id)||[]),...list]);
   for(const word of list)aliases.set(word.replace(/^成都市?/,''),id)
 }
 alternate.set(11,['皇庭国际a座','皇庭国际中心a座','环球时代中心a座']);
 alternate.set(1802,['皇庭国际c座','皇庭国际中心c座']);
 alternate.set(1803,['吉泰五路88号','香年广场t2','香年广场t3']);
 alternate.set(1804,['天府四街158号','ocg国际中心a座','ocg国际中心b座']);
 alternate.set(1805,['升华路6号','中国石油','中国石油工程建设']);
 alternate.set(1630,['海昌海洋公园','海昌极地海洋公园','成都海昌极地海洋公园','海合安成都极地海洋公园','海洋路68号']);
 alternate.set(1631,['三利爱琴海','成都爱琴海购物中心']);
 alternate.set(1632,['麓山大道二段199号']);
 alternate.set(1633,['麓湖云树','汉州路566号']);
 alternate.set(1634,['麓湖黑珍珠','雅州路78号']);
 alternate.set(1635,['麓湖白玉台']);
 alternate.set(1638,['大悦城天府','天府大悦城','兴康三街505号']);
 alternate.set(1639,['蜀州路3333号','秦皇湖']);
 alternate.set(1640,['西部博览城','福州路东段88号']);
 alternate.set(1642,['中信书店','湖畔书店','兴隆湖书店','中信湖畔书店','兴隆湖中信书店']);
 alternate.set(1645,['柏影公园','柏影小筑','柏树林荫道']);
 alternate.set(1646,['成都十四中','成都14中','14中学','成都市第十四中学','成都市蜀华学校','石室联中蜀华分校','蜀华小区','蜀华校区','蜀华街43号','蜀华路','石室蜀华','shuhua']);
 alternate.set(1647,['成都四中','成都4中','成都市第四中学','文庙校区','石室校区','文庙前街93号','文翁校区','文翁路','文翁石室','文翁','石室文庙','shishi']);
 alternate.set(1004,['江滩公园皮划艇','江滩公园快艇','江滩划船','江滩游船']);
 alternate.set(1007,['兴隆湖皮划艇','兴隆湖快艇','兴隆湖划船','兴隆湖游船']);
 alternate.set(1649,['成都市图书馆','成都图书馆','文翁路98号','chengdulibrary']);
 alternate.set(1668,['彩虹桥','文翁路彩虹桥','锦江彩虹桥','通祠路彩虹桥','南河桥']);
 alternate.set(1669,['文翁路天桥','文翁路人行天桥','图书馆天桥','金盾路天桥']);
 const roadsByName=new Map([
   ['g4215','蓉遵高速'],['成自泸','蓉遵高速'],['成自泸高速','蓉遵高速'],['成仁高速','蓉遵高速'],
   ['g76','厦蓉高速'],['成渝高速','厦蓉高速'],['g319','成简快速通道'],['成龙简快速路','成简快速通道'],
   ['g5','京昆高速'],['g318','沪聂线'],['天府国际机场高速','天府机场高速'],['筑蓉高速','天府机场高速'],['s3','天府机场高速'],
   ['南薰大道','南熏大道'],['南薰大道三段','南熏大道三段'],['nanxunavenue','南熏大道'],['nanxunavenuesection3','南熏大道三段'],
   ['guanghuaavenue','光华大道'],['guanghuaavenuesection3','光华大道三段'],['liulangwannorth1ststreet','柳浪湾北一街'],['liulinroad','柳林路'],
   ['天府大道南延线','天府大道南'],['大安园路','大安桥路'],['汉洲路','汉州路'],['汉洲路566号','汉州路566号']
 ]);
 function names(){
   if(index)return index;
   index=new Map();
   const add=(name,kind,s)=>{
     if(!name)return;
     const key=name+'\0'+kind;
     let a=index.get(key);
     if(!a)index.set(key,a={name,kind,key:clean(name),segments:[]});
     a.segments.push(s)
   };
   for(const s of CDRoads.segments){
     if(s.k<0||!s.r.name)continue;
     const level=s.y+s.dy*.5;
     const kind=s.r.kind==='pedestrian'?'步行':s.r.link?'匝道':level< -4.4?'下穿':level>4.6?'桥上':'街面';
     add(CDRoads.displayName(s.r.name),kind,s)
   }
   function addLine(r,kind){
     if(!r.name||!r.pts?.length)return;
     for(let j=1;j<r.pts.length;j++){
       const a=r.pts[j-1],b=r.pts[j],len=hypot(b[0]-a[0],b[1]-a[1]);if(len<1)continue;
       add(r.name,kind,{r,x:(a[0]+b[0])*.5,z:(a[1]+b[1])*.5,len,co:(b[0]-a[0])/len,si:(b[1]-a[1])/len,local:true})
     }
   }
   for(const r of RoadReal.roads)addLine(r,'园区');
   // Campus paths can include a street crossing to join the route graph.
   // Only their signed, walkable section is a search destination.
   if(typeof CDPlaces!=='undefined')for(const area of CDPlaces.extras||[]){
     for(const line of area.walkLinks?.()||[])if(line.searchable)addLine({name:line.name,pts:line.searchable,kind:'pedestrian'},'步行')
   }
   return index
 }
 function matches(raw,c,pois){
   const key=roadsByName.get(clean(raw))||clean(raw).replace(/^(g4202|成都绕城高速|绕城(高速)?公路|绕城高速|绕城)$/,'四环路');
   if(!key)return [];
   const alias=aliases.get(key.replace(/^成都市?/,'')),found=[];
   for(const p of pois){
     // 四中 and 4中 also occur inside 十四中 and 14中. A nearby campus
     // must not displace or masquerade as the requested school.
     if(alias===1647&&p.d.id===1646||alias===1646&&p.d.id===1647)continue;
     const k=clean(p.d.name),short=clean(p.d.short);
     const exact=k===key||short===key||(alias!=null&&p.d.id===alias);
     if(exact||k.includes(key)||short.includes(key)||p.d.aliases?.some(s=>clean(s).includes(key))||alternate.get(p.d.id)?.some(s=>s.includes(key)))found.push({name:p.d.name,kind:AtlasPlaces.label(p.kind),p,
        gap:hypot(p.x-c.x,p.z-c.z),rank:exact?-1:k.startsWith(key)?.3:1.5})
   }
   for(const v of names().values())if(v.key.includes(key)){
     let gap=Infinity;
     for(const s of v.segments)gap=min(gap,(s.x-c.x)**2+(s.z-c.z)**2);
     const rank=v.key===key?0:v.key.startsWith(key)?1:2;
     found.push({...v,rank,gap:sqrt(gap)})
   }
   return found.sort((a,b)=>a.rank-b.rank||a.gap-b.gap||a.name.length-b.name.length).slice(0,22)
 }
 function connect(c,pois,select){
   const trigger=$('mapSearch'),box=$('roadSearch'),field=$('roadName'),results=$('roadMatches'),en=window.parkLanguage.en;
   const levels={'街面':'Street level','桥上':'Bridge','下穿':'Underpass','匝道':'Ramp','步行':'Footpath','园区':'Campus'};
   const level=hit=>en&&hit.segments?levels[hit.kind]||hit.kind:hit.kind;
   const samples=['天府广场','科华南路','二环高架路','蜀峰 468','春熙路','绕城高速'];
   let hits=[];
   function open(on){
     box.hidden=!on;trigger.setAttribute('aria-expanded',String(on));
     if(on){populate();field.focus();field.select()}else field.blur()
   }
   function pick(i){
     const hit=hits[i];if(!hit)return;
     let p=hit.p;
     if(!p){
       const score=s=>(s.x-c.x)**2+(s.z-c.z)**2+(s.len<14?4096:0);
       const options=[...hit.segments].sort((a,b)=>score(a)-score(b));
       for(const s of options){
         p=MapLanding.road(s,level(hit));if(p)break
       }
       // Selected survey roads are created after the static city directory.
       // Keep the same proper name on the sign, map and arrival toast.
       if(p)UI.locations([p.d],[],[])
     }
     if(!p){results.textContent=en?'No safe landing found':'该处没有安全落点，请选其他路段';return}
     open(false);select(p.d.id,true)
   }
   function populate(){
     results.replaceChildren();
     if(!field.value.trim()){
       hits=[];
       for(const name of samples){
         const b=document.createElement('button');b.type='button';b.textContent=name;
         b.onclick=()=>{field.value=name;populate();field.focus()};results.appendChild(b)
       }
       return
     }
     hits=matches(field.value,c,pois);
     if(!hits.length){results.textContent=en?'No match. Try a shorter name.':'没搜到，试试更短的名称';return}
     hits.forEach((p,i)=>{
       const b=document.createElement('button'),name=document.createElement('span'),hint=document.createElement('small');
       name.textContent=p.name;hint.textContent=level(p)+' · '+StreetNav.metres(p.gap);
       b.append(name,hint);b.type='button';b.onclick=()=>pick(i);results.appendChild(b)
     })
   }
   trigger.onclick=()=>open(box.hidden);$('roadClose').onclick=()=>open(false);
   field.oninput=e=>{if(!e.isComposing)populate()};
   field.oncompositionend=populate;
   box.onkeydown=e=>{
     e.stopPropagation();if(e.isComposing)return;
     if(e.key==='Escape'){e.preventDefault();open(false);trigger.focus()}
     else if(e.key==='Enter'&&e.target===field){e.preventDefault();pick(0)}
   };
   box.onkeyup=e=>e.stopPropagation();
   $('sheet').querySelector('.citySheet').addEventListener('pointerdown',e=>{
     if(!box.hidden&&!box.contains(e.target)&&!trigger.contains(e.target))open(false)
   },true)
 }
 return {connect,matches}
})();
