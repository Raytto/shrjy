function swunMarks(byCode){
 // Atlas IDs 81000500–81000507 are emitted directly onto their owning
 // Campus district sites, converting campus (u, v) to site-local coords.
 const english=()=>globalThis.window?.parkLanguage?.en;
 function add(code,idx,name,short,hint,en,shortEn,h,u,v,frame,aliases){
   const prev=model;
   model=byCode[code];
   const at=(U,V)=>[U-model.swun.cu,V-model.swun.cv];
   const [su,sv,sy,tu,tv,ty,fov]=frame;
   const [su0,sv0]=at(su,sv),[tu0,tv0]=at(tu,tv);
   mark(idx,name,short,hint,h,...at(u,v),[su0,sv0,sy,tu0,ty,tv0,fov],.1,0,...at(u,v));
   const d=marks.at(-1);d.id=idx;
   d.yaw=Math.atan2(d.shot[3]-d.shot[0],d.shot[1]-d.shot[4]);
   d.swun=true;
   d.aliases=[name,short,en,shortEn,'SMU','Southwest Minzu University',...aliases];
   Object.defineProperties(d,{
     name:{get:()=>english()?en:name},
     short:{get:()=>english()?shortEn:short},
     hint:{get:()=>english()&&typeof UI!=='undefined'?(UI.swunText?UI.swunText(hint):UI.text(hint)):hint}
   });
   model=prev;
 }
 add('D1',81000500,'西南民族大学（航空港校区南大门）','民大南门','从南门内安全广场看银弧、校名立柱与门亭。',
   'Southwest Minzu University · Aviation Port Campus South Gate','SMU South Gate',4,225.7,236.0,
   [225.7,350,4.5,225.7,298.5,8,60],
   ['西南民族大学','西南民大','民大航空港','航空港校区','西南民族大学南门','银弧','校名立柱','南大门','SMU','Southwest Minzu University','SMU Aviation Port Campus','SMU South Gate']);
 add('D1',81000501,'腾飞广场与南馆钟塔','腾飞广场','从太阳纹圆盘轴线看双翼雕塑、南馆与钟塔。',
   'Tengfei Plaza and South Library Clock Tower','Tengfei Plaza',4,223.2,144.0,
   [223.2,194,4.4,223.2,144,8,58],
   ['腾飞广场','南馆','南馆钟塔','钟塔','太阳纹圆盘','双翼雕塑','群言堂','同辉堂','Tengfei Plaza','South Library','South Library Clock Tower','Clock Tower','Qunyan Hall','Tonghui Hall']);
 add('D3',81000502,'梦云湖与民族团结碑','梦云湖','从中心圆岛或东桥西望民族团结纪念碑。',
   'Mengyun Lake and Unity Monument','Mengyun Lake',4,-55.5,138.7,
   [-18,177,5,-55.5,138.7,4,58],
   ['梦云湖','梦云湖三桥','民族团结碑','民族团结纪念碑','中心圆岛','东桥','Mengyun Lake','Unity Monument','Minzu Unity Monument']);
 add('D5',81000503,'西南民大图书馆（北馆）','民大北馆','从石榴籽广场看弧形玻璃幕墙、景石与仿古观景门。',
   'Southwest Minzu University North Library','North Library',4,174.0,13.0,
   [204,14,5.5,168,17,8.5,58],
   ['图书馆北馆','西南民大图书馆','北馆','一站式学生社区综合服务中心','一站式学生社区','综合服务中心','仿古观景门','石榴籽广场','圖書館','弧形玻璃幕墙','弧形玻璃墙','SMU North Library','North Library','One-Stop Student Service Centre','Antique Viewing Gate','Pomegranate Seed Plaza','Library']);
 add('D5',81000504,'博知堂与北区行政楼','博知堂','从北区行政楼前看蓝玻璃竖条与红砖圆柱报告厅。',
   'Bozhi Hall and North Administrative Building','Bozhi Hall',4,196.0,-84.0,
   [226,-62,6,196,-84,6,57],
   ['博知堂','博知堂礼堂','民大博知堂','北区行政楼','北行政楼','Bozhi Hall','Bozhi auditorium','North Administrative Building','North Admin']);
 add('D8',81000505,'映月潭','映月潭','沿曲桥与映月广场看和立方、智远楼倒影。',
   'Yingyue Pond','Yingyue Pond',3,74.0,-142.0,
   [144,-166,5.2,105,-142,2.5,56],
   ['映月潭','映月潭步道','映月广场','和立方','智远楼','民大锦鲤','朱红栏杆','曲折桥','Yingyue Pond','Yingyue Pond Walk','Yingyue Plaza','He Lifang','Zhiyuan Building']);
 add('D6',81000506,'春晖广场','春晖广场','从黑石回字纹轴线望向四博楼与英华广场。',
   'Chunhui Plaza','Chunhui Plaza',3,225.7,-168.0,
   [225.7,-220,5,225.7,-168,4,58],
   ['春晖广场','博学楼','博闻楼','博才楼','博识楼','英华广场','红继木花台','黑石回字纹','Chunhui Plaza','Boxue Building','Bowen Building','Bocai Building','Boshi Building','Yinghua Plaza']);
 add('D4',81000507,'西南民大体育馆与运动场','民大体育馆','从体育馆口看拱壳银顶、泳池、南北跑道与新星剧场。',
   'Southwest Minzu University Gymnasium and Sports Fields','SMU Sports Fields',4,-426.2,254.9,
   [-356,204,9.5,-426.2,254.9,7,60],
   ['民大体育馆','西南民大体育场','航空港西区体育场','西区体育场','体育馆','南区运动场','北区运动场','新星剧场','田径场','拼搏雕塑','SMU Gymnasium','SMU Sports Fields','West Sports Field','South Sports Field','North Sports Field','Xinxing Theatre','Running Track']);
}
