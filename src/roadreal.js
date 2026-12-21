// Chengdu south axis. All distances, profile widths and elevations are in metres.
const RoadReal=(()=>{
 const roads=[],bridges=[],tunnels=[],nodes=[];
 const piR=Math.PI,halfPi=piR/2,near=(x,a,b)=>Math.max(a,Math.min(b,x));
 const P=(i,x,z)=>gp(i,x,z);
 const S=(i,...pairs)=>pairs.map(p=>P(i,p[0],p[1]));
 const R=(id,name,kind,width,drive,lanes,pts,aux=0)=>{
    const q={id,name,kind,width,drive,lanes,aux,pts};
    roads.push(q);return q
 };
 const major=(id,name,pts,width=34,drive=23,lanes=3)=>R(id,name,'major',width,drive,lanes,pts);
 const street=(id,name,pts,width=21,drive=14,lanes=2)=>R(id,name,'street',width,drive,lanes,pts);
 const local=(id,name,pts,width=13,drive=7.6)=>R(id,name,'local',width,drive,1,pts);
 const park=(id,name,w,pts)=>R(id,name,'park',w,w,1,pts);
 const B=(id,name,kind,width,lanes,pts,piers=true)=>{
    const o={id,name,kind,width,lanes,pts,piers};bridges.push(o);return o
 };
 const Bmap=(id,...pairs)=>pairs.map(([x,z,y])=>[...P(id,x,z),y]);
 const spine=[...S(54,[1155,6],[1167,500],[1177,1063]),...S(48,[1059,420],[1077,1141]),...S(42,[1011,633],[1025,1247]),...S(35,[937,15],[948,567]),...S(27,[881,107],[892,580],[901,1038]),...S(52,[937,537],[950,1036],[956,1265])];
 const avenueX=z=>{
   let j=1;while(j<spine.length-1&&spine[j][1]<z)j++;
   const [x0,z0]=spine[j-1],[x1,z1]=spine[j];return x0+(x1-x0)*((z-z0)/(z1-z0))
 };
 const A=z=>[avenueX(z),z],X=(id,z)=>A(gz(id,z));
 const groundSpan=(a,b,x=0)=>[A(a),A(b)].map(([m,n])=>[m+x,n]);
 const axisRoute=R('avenue','天府大道','avenue',80,61,4,
   [A(north),...spine.filter(p=>p[1]>north+1),A(1880)],2);
 const n=(id,z,road,span,angle=0,signal=true,extra={})=>{
   const q=Object.assign({id,x:avenueX(z),z,road,span,angle,signal},extra);
   nodes.push(q);return q
 };
 const t1=gz(48,1141),t2=gz(42,1247),t3=gz(35,567),t4=gz(27,107),t5=gz(27,1039);
 const hfx=gz(52,1036),farEast=gz(52,898),jinYue=gz(54,500);
 n('jinyue',jinYue,'锦悦西路',20,-.024,true,{service:true});
 n('plaza',gz(54,1063),'锦城广场',9,.003,true,{service:true,walk:true});
 n('t1',t1,'天府一街',23,-.009,true,{service:true});
 n('t2',t2,'天府二街',23,-.017,true,{right:true});
 n('t3',t3,'天府三街',22,-.012,true,{right:true});
 n('t4',t4,'天府四街',21.6,-.018,true,{right:true});
 n('t5',t5,'天府五街',22,-.007,true,{right:true,westOnly:true});
 n('yuanda',farEast,'老成仁路',15.2,-.021,true,{eastOnly:true});
 n('huafu',hfx,'华府大道',23,-.008,true,{westOnly:true});
 // Jincheng Avenue is an at-grade crossing, 136 m north of the portal.
 n('jincheng',gz(54,11),'锦城大道',30,-.021,true);
 n('jinshang',gz(92,185.35),'锦尚路',23,-.015,true);
 const tunnel=(id,name,from,to,cover)=>{
    const prof=[[from,0],[from+19,-.28],[cover[0]-25,-7.45],[cover[0],-8.2],[cover[1],-8.2],[cover[1]+25,-7.45],[to-19,-.28],[to,0]];
    tunnels.push({id,name,kind:'tunnel',width:34.3,lanes:8,cover,pts:prof.map(([z,y])=>[...A(z),y])})
 };
 const oceanEnd=gz(48,358);
 tunnel('ocean','海洋公园下穿隧道',oceanEnd-900,oceanEnd,[jinYue-48,gz(54,1085)]);
 tunnel('expo','新会展中心下穿隧道',t1-313,t1+306,[t1-112,t1+103]);
 /* @include city/roads/routes.js */
 /* @include city/roads/geometry.js */

 /* @include city/roads/links-and-verges.js */
 /* @include city/roads/lane-markings.js */

 /* @include city/roads/crossings-and-stops.js */
 /* @include city/roads/layout.js */
 /* @include city/roads/street-furniture.js */
 function dress(){for(const _ of dressSteps()){}}
 function* dressSteps(){
   setup();placed=drawn=postN=0;counts={};
   const firstPart=parts.length,atPoint=at;
   if(typeof Junctions!=='undefined'&&Junctions.dress)Junctions.dress();
   for(let i=firstPart;i<parts.length;i++)if(parts[i].roadKind==='signal')count(parts[i],'signal');
   yield;
   let block=0;
   for(let s of stations){s.actual=null;s.anchor=null;settleStation(s)}
   for(let p of streetStops){crossCanopy(p);if(++block%12===0)yield}
   for(let n of nodes){
      yield;
      if(!n.walk)for(let s of [-1,1])overhead(n,s);
      for(let s of [-1,1]){
         const z=n.z+s*(n.span*.5+21.39),x=avenueX(z);
         if(!n.walk)litter(x+s*35.82,z,s);
         if(!n.eastOnly||s>0)chair(x+s*37.581,z+4.22*s,s);
         if(!n.service){
            const zz=n.z+s*(n.span*.5+31.4);
            barrier(avenueX(zz)+s*37.66,zz,s)
         }
      }
   }
   for(let [u,z,s] of [[1387,226,1],[1387,334,1],[1344,383,-1],[1347,657,-1],[1292,125,-1],[1033,126,-1],[936,351,-1],[1384,524,1]]){
       let [a,b]=P(27,u,z);litter(a,b,s)
   }
   for(let [u,z,s] of [[1351,167,-1],[1382,716,1],[940,744,1],[1011,142,1]]){
       let [a,b]=P(27,u,z);barrier(a,b,s)
   }
   // Double rows of pruned trees, with silver-gold petal lamps down the splitter islands.
   for(let z=-4870.5;z<1875;z+=39.1){
      if(++block%32===0)yield;
      if(sight(avenueX(z),z,2.54))continue;
      for(let s of [-1,1]){
        const side=insideDeck(z)?18.02:19.74;
        if(pocket(z,s)||s<0&&nodes.some(q=>q.right&&z<q.z-8&&z>q.z-131))continue;
        flowerLamp(avenueX(z)+s*side,z,s)
      }
   }
   for(let z=-4874.34;z<1872;z+=12.46){
      if(++block%32===0)yield;
      const x=avenueX(z),u=insideDeck(z)?18.05:19.69;
      if(sight(x,z,2.4))continue;
      for(let s of [-1,1]){
         if(!pocket(z,s)&&!(s<0&&nodes.some(q=>q.right&&z<q.z-8&&z>q.z-125)))avenueTree(x+s*u,z,.943,3,insideDeck(z));
         const h=z+5.62,y=avenueX(h)+s*37.68;
         if(!sight(y,h,2)&&!stations.some(q=>s===q.side&&Math.abs(h-q.z)<12))avenueTree(y,h,1.087,3,false)
      }
   }
   for(let s of [-1,0,1]){
      yield;
      axisSlots(exclusion(8.63).concat(s?windows(s):deckRanges()),(a,b)=>{
        const total=b-a,steps=Math.ceil(total/8.22);
        if(total<3)return;
        const n=total/steps;
        for(let i=0;i<steps;i++){
           const z=a+n*(i+.5),edge=insideDeck(z)?18.01:19.667;
           if(s<0&&nodes.some(q=>q.right&&z<q.z-5&&z>q.z-128))continue;
           const color=i===0||i===steps-1||i%17===7;
           verge(avenueX(z)+s*edge,z,n-.131,!s?3.681:insideDeck(z)?1.08:3.08,color)
        }
      })
   }
   // Scale distribution with length. No secondary planting inside campus courtyards.
   const roomAlong=(m,d,r)=>!m.cuts.some(([a,b])=>d>=a-r&&d<=b+r);
   for(let m of meta){
      if(++block%8===0)yield;
      const {q,len}=m;
      if(q.kind==='avenue'||q.kind==='park'||q.kind==='local')continue;
      for(let v=22;v<len-6&&enough(8);v+=q.kind==='major'?51:67){
         if(!roomAlong(m,v,4))continue;
         const s=Math.floor(v/60)%2===0?1:-1;
         for(let dir of q.kind==='major'?[-1,1]:[s]){
            const [x,z]=atPoint(m,v,dir*(q.drive*.5+1.95));
            if(sight(x,z,2)||Math.abs(avenueX(z)-x)<42)continue;
            const [u,w]=atPoint(m,v);
            lineLamp(x,z,Math.atan2(u-x,w-z),q.kind==='major'?8.2:6.984)
         }
      }
   }
   for(let m of meta){
      if(++block%8===0)yield;
      let {q,len}=m;
      if(!['major','street'].includes(q.kind)||q.width-q.drive<4.3)continue;
      for(let v=13.27;v<len-7&&enough(4);v+=q.kind==='major'?22.8:30.72){
         if(!roomAlong(m,v,4.4))continue;
         for(let s of [-1,1]){
            const [x,z]=atPoint(m,v,s*(.5*q.width-1.38));
            if(sight(x,z,.71)||Math.abs(avenueX(z)-x)<45)continue;
            avenueTree(x,z,q.kind==='major'?.965:.837,2,false)
         }
      }
   }
 }

 return {roads,ringLawns,bridges,tunnels,nodes,localNodes,stations,streetStops,placard,plazaStop,links,clearLane,tallies,axis,avenueX,mask,paint,dress,dressSteps,signal}
})();


// Printed signs. id 240 through 255 occupy sixteen independent atlas cells.
function roadRealSkin(id,g){
 if(id<240||id>255)return false;
 g.save();g.textAlign='center';g.textBaseline='middle';
 const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const disk=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()};
 const text=(label,x,y,w,h,c,weight=850)=>{
   g.save();g.translate(x,y);g.fillStyle=c;g.font=weight+' 100px "Microsoft YaHei UI","Microsoft YaHei",Arial,sans-serif';
   g.scale(w/Math.max(1,g.measureText(label).width),h/100);g.fillText(label,0,0);g.restore()
 };
 const names=[
   ['天府大道','TIANFU AVENUE'],['天府一街','TIANFU 1ST ST'],['天府二街','TIANFU 2ND ST'],['天府三街','TIANFU 3RD ST'],
   ['天府四街','TIANFU 4TH ST'],['天府五街','TIANFU 5TH ST'],['老成仁路','LAOCHENGREN RD'],['华府大道','HUAFU AVENUE']
 ];
 if(id<=247){
   const labels=id===246?[names[6],['锦城大道','JINCHENG AVE'],['锦尚路','JINSHANG RD'],['锦悦西路','JINYUE WEST RD']]:[names[id-240]];
   for(let i=0;i<labels.length;i++){
   const a=labels[i];g.save();
   if(id===246){g.translate((i%2)*256,(i>>1)*256);g.scale(.5,.5)}
   box(0,0,512,512,'#f4f9ed');box(6,13,500,486,'#175b9e');
   box(15,38,8,437,'#e7f2e5');box(489,38,8,437,'#e7f2e5');
   text(a[0],256,182,370,244,'#fff');
   box(60,316,392,8,'#e6efee');
   text(a[1],256,404,341,98,'#e3f2f8',700);g.restore()
   }
 }else if(id<=251){
   const a=[['锦城广场','JINCHENG SQUARE'],['世纪城','CENTURY CITY'],['天府三街','TIANFU 3RD ST'],['天府五街','TIANFU 5TH ST']][id-248];
   box(0,0,512,512,'#08775d');box(8,14,496,484,'#fcfff3');box(15,24,482,304,'#078663');
   text(a[0],256,184,a[0].length===3?292:368,213,'#fcfff7');
   text(a[1],256,417,369,107,'#0e5648',800)
 }else if(id===252){
   box(0,0,512,512,'#fffced');
   g.save();g.scale(1,1.9);
   disk(131,132,112,'#ca251b');disk(131,132,93,'#fffef4');
   disk(379,132,112,'#c4201d');disk(379,132,94,'#244e86');
   g.save();g.translate(379,132);for(let j=0;j<2;j++){g.rotate(j?Math.PI*.5:Math.PI*.25);box(-10,-96,20,192,'#d2221e')}g.restore();
   text('80',131,139,143,127,'#1c2528',900);g.restore()
 }else if(id===253||id===254){
   box(0,0,512,512,'#1b292c');box(8,17,496,478,'#f6f6eb');
   text(id===253?'主道':'辅道',256,270,376,338,'#202728')
 }else{
   box(0,0,512,512,'#0f525b');box(0,6,512,27,'#83c1b6');
   box(0,441,512,58,'#f1b02b');
   text('天  府  公  交',159,237,256,282,'#fcfbe9');
   box(309,85,3,272,'#e6eedc');
   text('CHENGDU',402,161,142,111,'#ecf8f2',800);
   text('TRANSIT',402,300,142,106,'#e2ebda',700)
 }
 g.restore();return true
}
