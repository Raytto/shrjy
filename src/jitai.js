// West of Xidun. Projected from the 100 m Gaode tiles; study models use public heights where known.
yardBase(35,404,-7,525,164,'#b8b7b0');
yardBase(35,555,-7,695,168,'#bbb9b4');
yardBase(35,358,208,521,348,'#bcb8b3');
yardBase(35,558,206,690,349,'#b2b6b1');
yardBase(35,393,389,529,551,'#bfbab1');
plantYard(35,374,-18,711,566,({rect,circle,path,box,radar,pavers})=>{
 rect(450,127,501,172,'#557f6b');rect(455,130,496,169,'#596495');
 for(const z of [140,159]){
  for(let d of [-1,1])for(let n of [14.86,7.969])box(475.5+n*d,z,.39,n>14?13.713:10.46,'#f6efe4');
  for(let d of [-1,1])for(let n of [6.85,5.23])box(475.5,z+n*d,29.74,.39,'#f6efe4');
  box(475.5,z,15.91,.38,'#f6efe4')
 }
 rect(516,18,526,143,'#658455');
 rect(588,52,648,70,'#5d7c46');
 rect(667,75,692,153,'#6a8d55');
 circle(622,59,14,9,'#839ea8');
 path('#d4cabc',3,[572,71],[604,53],[633,70],[682,69],[674,109],[685,136],[688,184]);
 rect(400,309,449,349,'#657649');
 rect(460,229,482,342,'#779659');
 rect(627,214,642,286,'#648454');
 rect(570,304,614,339,'#6a8056');
 circle(595,318,15,18,'#cccbb9');
 rect(388,468,498,490,'#b2a795');
 for(let i of [474,484])path('#708e49',4,[414,i],[433,i],[452,i]);
 if(radar)return;
 for(let i=0;i<7;i++)box(381+i*7.262,337,4.29,8,'#94978d');
 pavers(575,290,609,329,'#a5a095',5)
});
breezeway(35,4.89,[543,168],[555,143],[554,43],[558,9.5],[566,-.5],[596,-1],[612,-44]);
breezeway(35,5.62,[346,377],[350,322],[344,266],[352,221],[367,210],[459,211],[471,238],[474,346],[485,360]);
breezeway(35,5.36,[551,347],[567,350],[663,348],[686,342],[692,317],[701,313]);
breezeway(35,5.1,[542,464],[506,467],[479,464],[388,468],[362,474]);
function fanTruss(b,k,base,ht,n,radius,edge,frame=0xd9d5c2){
 const f=streetSide(b,k),p=(f.len-1.16)/n;
 for(let i=0;i<n;i++){
   const u=(i+.5-n*.5)*p,[x,z]=f.pt(u,radius);
   if(abs(u)<1.17)continue;
   const o=blockAt(b,0,'trim',x,base+ht*.11,z,edge*1.18,ht*.22,edge*1.16,frame,48,f.a);
   for(let a of [-1,1]){
     const L=hypot(ht*.78,p*.48),[X,Z]=f.pt(u+p*.24*a,radius);
     band(b,o,X,base+ht*.61,Z,.484,L,edge,frame,48,f.a,0,-a*atan2(p*.48,ht*.78))
   }
   f.trim(o,u,base+ht-.23,radius,p+.04,.57,edge*1.081,frame,48)
 }
}
function jitaiBusiness(){
 // The convex blue-glass corner and stone stair spine are visible from the cross street.
 const water=cornerOffice(35,456,63,67.214,53.475,110,27,'中国水电大厦',{frame:0x727f89,top:0xc2cbd4,rad:24.3,rot:.274,arcs:5,side:0,skin:185,lip:.079,bar:2.834});
 for(let k of [1,3]){
   const f=streetSide(water,k);
   for(let l=0;l<water.levels;l++){
     const o=f.put(l,'wall',.381,(l+.5)*water.step,.624,10.85,water.step+.01,3.39,0x727982,48);
     for(let j of [-1,1])f.trim(o,j*5.151+.392,(l+.5)*water.step,2.461,.556,water.step,.47,0xbcc5cb,48)
   }
 }
 for(let z of [140,159]){
   const item=site('水电网球场',...gp(35,475.5,z),.16,13.6,1.2,1,0,'prop');
   const net=[];
   for(let side of [-1,1]){
     const n=blockAt(item,0,'trim',0,.557,side*6.2,.087,1.121,.1,STEEL,4);
     const mesh=anchor(item,'guardrail',item.x,.577,item.z+side*3.1,.054,.941,6.21,0x253237);
     mesh.lowSolid=true;mesh.fracture='metal';net.push(n,mesh);
     for(let j=0;j<7;j++){
       band(item,mesh,0,.145+j*.148,side*3.1,.035,.037,6.21,j===6?0xede7dd:0x253237,4);
       band(item,mesh,0,.565,side*(j+.25)*.917,.035,.88,.031,0x253237,4)
     }
   }
   Tennis.add(item.x,item.z,HPI,item.name,net)
 }
 const finance=cornerOffice(35,608,109,53.34,61.12,142.4,35,'天府金融大厦 · 平安银行',{frame:0x797f80,skin:184,side:0,rad:2.824,arcs:1,lip:.56,clad:2.63,bar:5.4,edge:true,light:true,poster:388});
 const ledge=pavilionAt(35,620,24,78.162,25.15,23.361,'金融商务服务厅',{side:2,floors:5,skin:185,trim:1,cap:0xced2c5,retail:1,roof:false});
 greenDeck(ledge,1,0,0,23.55,34.14,14.79,.58);
 const sw=cornerOffice(35,410,267,76.11,51.317,96.93,22,'中国石化 · 西南科研办公基地',{side:0,skin:183,frame:0xe1dccf,lip:.924,clad:3.13,bar:8.4,rad:1.884,arcs:1});
 const lab=pavilionAt(35,502,296,25.6,69.1,43.12,'西南科研办公基地 · 实验楼',{side:3,skin:182,frame:0xf4f3ef,trim:1,floors:10});
 arcadeWing(35,453,273,492,273,9.1,18.13,'西南科研连廊',0x8b999f,9.81,6);
 // Energy conservation towers: 40 and 24 floors. Warm metal blinds and tall forked lobby columns.
 for(let k of [0,1]){
   const b=pavilionAt(35,k?664:595,k?273:269,k?25.933:38.584,k?75.47:41.61,k?86:163,'成都国际科技节能大厦 · '+(k?'B 座':'A 座'),
    {frame:0xab9078,cap:0xd4c7b9,glass:0xffefe2,floors:k?24:40,skin:187,side:k?3:0,chunk:5,roof:false,banding:.36,trim:0});
   for(let q=0;q<4;q++){
     const f=streetSide(b,q),n=round(f.len/(k?2.053:1.622));
     for(let l=0;l<b.levels;l++){
       const base=l?l*b.step:9.52,h=b.step*(l+1)-base;
       const gold=0xdfbd91;
       const a=f.put(l,'trim',0,base+h*.5,.27,.553,h,.73,gold,48);
       for(let j=0;j<n;j++){
         const u=(j+.5-n/2)*f.len/n;
         if(abs(u)<.21)continue;
         f.trim(a,u,base+h*.5,.179,.396,h,j%4===1?.988:.644,j%7===3?0x736655:gold,48)
       }
       if(!l)fanTruss(b,q,0,9.52,2*ceil(f.len/12.3),1.223,.772,gold);
       if(l===b.levels-1){
          f.trim(a,0,b.H-.894,0,f.len+.713,1.832,1.27,0xcbbb9d,48);
          f.light(a,0,b.H-.713,.712,f.len+.76,.185,.14,0xffedb6,0xfaba68)
       }
     }
   }
 }
 for(let i of [0,1]){
   const h=158.1;
   const b=pavilionAt(35,i?421:442,i?425:525,i?46.676:48.606,35.227,h,'花样年 · 福年广场 T'+(i?2:1),
    {side:0,skin:185,glass:0xbabdc6,frame:0x334354,cap:0x717f85,floors:29,chunk:4,retail:2,pitch:1.39,roof:false});
   for(let q=0;q<4;q++)for(let l=0;l<b.levels;l++){
     const f=streetSide(b,q),L=f.len,top=l*b.step+b.step,n=round(L/8.14);
     const o=f.put(l,'trim',0,top-.29,.179,L+.114,.517,.783,0x202b35,4);
     if(!l&&(q===0||q===1))f.light(o,0,top-.376,.62,12.618,.54,.151,0xe4a94f,0xffaf4d);
     for(let j=0;j<n;j++){
       let u=(j+.5-n/2)*L/n;
       if(l===0&&abs(u)<4.6)continue;
       const d=(l*17+j*11+q*7)%6,c=d===4&&l<2?0xd49156:0x213241;
       f.trim(o,u-L/n*.5+.17,top-b.step*.5,.29,d===2?.52:.25,b.step+.09,.83,0x1b2630,48);
       if(d<2||d===4)f.trim(o,u,top-b.step*(d===1?.22:d===0?.503:.71),.324,L/n+.051,d===4?.821:.263,.844,c,48)
     }
   }
 }
 const podium=pavilionAt(35,501,424,37.61,38.17,20.114,'福年广场 · 美食街',{skin:185,floors:4,frame:0x473e36,cap:0x948879,side:1,retail:2,roof:false});
 greenDeck(podium,0,0,0,20.223,27.19,23.54,1.1);
 pavilionAt(35,500,517,25.552,48.25,44.372,'福年广场 · 商务酒店',{skin:182,floors:11,trim:1,frame:0xbebeb6,side:1,retail:1,roof:true});
 for(let a of [[517,14,517,96],[571,56,649,63],[670,77,678,157],[551,173,676,174],[373,348,432,345],[471,330,471,289],[627,328,627,215],[574,331,615,331],[393,399,518,398],[384,464,412,463],[398,550,509,554]])hedgerow(35,...a,.77,5,6.87);
 for(let a of [[422,474,456,474,1.65,0xf59293],[570,342,608,342,1.193,0xede8c5],[675,118,675,154,1.341,0xe1cb7a]])rowBed(35,...a)
}
