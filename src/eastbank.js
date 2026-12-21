// Jin River, east bank. Survey point 90 is a live satellite registration, 5.4987 m/px.
// Only centres of the compounds are georeferenced. Small shared entrances and rows
// use a repeatable kit so a driver can still enter the lanes and cross the courtyards.
function boxesClear(a,b,space=0){
  const dx=b.x-a.x,dz=b.z-a.z;
  if(abs(dx)>space+(a.w+b.w+a.d+b.d)*.54||abs(dz)>space+(a.w+b.w+a.d+b.d)*.54)return true;
  for(const t of [a,b]){
    const co=t.co??cos(t.rot),si=t.si??sin(t.rot);
    for(const k of [0,1]){
       const X=k?si:co,Z=k?co:-si;
       const radius=c=>.5*(c.w*abs(X*(c.co??cos(c.rot))-Z*(c.si??sin(c.rot)))+c.d*abs(X*(c.si??sin(c.rot))+Z*(c.co??cos(c.rot))));
       if(abs(X*dx+Z*dz)>space+radius(a)+radius(b))return true
    }
  }
  return false
}
let streetLots=null;
// Secondary compounds try several rotations and setbacks per address.
// Bin only the broad phase using the SAME conservative radii as before.
// The fitted shell, exact box test, road margin and RNG stay unchanged.
const plotSearch=(()=>{
  const cells=new Map(),size=96;
  let scanned=0,serial=0,first=null;
  function put(b,r,road){
    const item={b,r,road,seen:0};
    for(let u=floor((b.x-r)/size);u<=floor((b.x+r)/size);u++)
      for(let v=floor((b.z-r)/size);v<=floor((b.z+r)/size);v++){
        const k=u*4096+v;
        if(!cells.has(k))cells.set(k,[]);
        cells.get(k).push(item)
      }
  }
  return (plot,R,margin)=>{
    if(!cells.size||first!==parcels[0]||scanned>parcels.length){
      cells.clear();scanned=0;first=parcels[0];
      for(const b of streetLots)put(b,b.R,true)
    }
    while(scanned<parcels.length){
      const actual=parcels[scanned++],b=actual.yard?.prior||actual;
      put(b,b.w+b.d,false)
    }
    const {x,z}=plot;serial++;
    for(let u=floor((x-R)/size);u<=floor((x+R)/size);u++)
      for(let v=floor((z-R)/size);v<=floor((z+R)/size);v++){
        const list=cells.get(u*4096+v);if(!list)continue;
        for(const item of list){
          if(item.seen===serial)continue;
          item.seen=serial;
          const {b,r,road}=item,dx=abs(b.x-x),dz=abs(b.z-z);
          if(road?dx>R+r||dz>R+r:dx>=R+r||dz>=R+r)continue;
          if(!boxesClear(plot,b,margin))return false
        }
      }
    return true
  }
})();
function freePlot(x,z,w,d,rot,margin=1.55,waterMargin=8.51){
  const co=cos(rot),si=sin(rot),plot={x,z,w,d,rot,co,si},R=hypot(w,d)*.5+margin;
  if(x-R<west||x+R>east||z-R<north||z+R>coast)return false;
  if(!streetLots){
    streetLots=[];
    const segment=(pts,width)=>{
      for(let k=1;k<pts.length;k++){
        const [u,v]=pts[k-1],[p,q]=pts[k];
        const dx=p-u,dz=q-v,L=hypot(dx,dz);if(L<.08)continue;
        streetLots.push({x:(u+p)*.5,z:(v+q)*.5,w:L+width*.23,d:width+1.1,rot:0,si:-dz/L,co:dx/L,R:hypot(L,width)*.56+3})
      }
    };
    for(let r of [...RoadReal.roads,...RoadReal.bridges,...sideStreets])segment(r.pts,r.width);
    segment(byMap(90,[545.33,381.36],[549.91,384.44],[553.5,388],[557.4,386.6],[564,382.38],[575.8,375.11]),7);
    for(let [a,b,c,d] of [[-162,-32,260,274],[-2131,-1994,-1262,-1248],[-229,-94,-2813,-2799],[-490,-408,1782,1910]])streetLots.push({x:(a+b)*.5,z:(c+d)*.5,w:b-a,d:d-c,rot:0,co:1,si:0,R:114})
  }
  if(!plotSearch(plot,R,margin))return false;
  const a=w*.5+waterMargin,b=d*.5+waterMargin;
  for(const i of [-a,0,a])for(const j of [-b,0,b])if(ranStep(x+i*co+j*si,z+j*co-i*si))return false;
  return true
}
// A small house is just four subdividable wall panels and a separate tiled roof.
// Larger blocks have individual cores, balconies, rooftop water boxes and AC grilles.
function neighborhoodHome(name,x,z,w,d,F,rot=0,opt={}){
 const yard=courtyardFit(name,x,z,w,d,rot);
 if(yard)[x,z,w,d,rot]=yard.shell;
 const h=opt.pitch||3.075,H=opt.H||h*F+.37,skin=opt.skin||412,terrace=!!opt.roof;
 const cream=skin===413,frame=opt.frame||(cream?0xc4b496:0xc4c9c7),base=cream?0x86654e:0x6b7979;
 const rim=cream?0xf6e9cb:0xebece6,tile=typeof opt.roof==='number'?opt.roof:0x844634;
 const n=max(1,ceil(F/(F<=10?5:7))),b=site(name,x,z,w,d,H,n,rot,opt.kind||'suburb');
 if(yard)b.yard=yard;
 b.tex=skin;b.storeys=F;b.frame=frame;b.tint=opt.tint||0xffffff;if(terrace)b.tiles=tile;
 const pitch=opt.window||3.55;
 for(let l=0;l<n;l++){
   const a=floor(l*F/n),u=floor((l+1)*F/n),rows=u-a,y=a*H/F,h2=rows*H/F,Y=y+h2*.5;
   const top=l===n-1,bays=!terrace&&w>21;
   for(let k=0;k<4;k++){
     const f=streetSide(b,k),len=f.len;
     const N=len>34?2:1,W=len/N;
     for(let i=0;i<N;i++){
        const U=W*(i+.5-N*.5),o=towerStrip(f,l,'wall',U,Y,W,h2,skin,rows,pitch,b.tint);
        if(!l){
           f.trim(o,U,.298,.102,W+.024,.594,.35,base,48);
           if(k===0&&i===0){
             f.trim(o,U,1.33,.145,terrace?2.01:3.632,2.68,.39,0x2f3d3e,5);
             f.trim(o,U,1.282,.354,terrace?1.6:3.27,2.51,.076,cream?0x805d41:0x627681,6);
             f.trim(o,U,2.694,.631,terrace?2.92:5.33,.237,1.615,base,4);
             f.trim(o,U,2.544,1.31,1.145,.063,.105,0xe8dca2,7)
           }
        }
        if(top&&!terrace)f.trim(o,U,H-.142,.1,W+.054,.35,.428,rim,48);
        if(bays&&k===0){
           const off=U-(i?1:-1)*W*.32;
           f.trim(o,off,Y,.302,3.22,h2,.753,frame,48);
           f.trim(o,off,Y,.678,2.97,h2,.15,b.tint,skin,.25,rows/4)
        }
        if(!terrace&&k===2&&i===0){
          f.trim(o,0,Y,.28,4.699,h2,.936,frame,48);
          f.trim(o,0,Y,.788,2.281,h2,.12,0xc5c8c8,183,.236,rows/5)
        }
     }
   }
   if(top||l%2===1)horizontalSlab(b,l,y+h2-.13,w+.3,d+.3,top&&!terrace?0xbabbb1:frame,48,27.3,.275);
   if(F>6)blockAt(b,l,'core',.119,Y,0,1.315,h2,1.367,0x86898a,48)
 }
 const L=n-1;
 if(terrace){
    const rise=min(2.521,d*.206),R=d*.5+.62,A=atan2(rise,R),len=hypot(R,rise);
    for(const s of [-1,1]){
       const a=blockAt(b,L,'trim',0,H+rise*.33,s*d*.2,w*.993,rise*.707,d*.396,frame,48);
       band(b,a,0,H+rise*.5+.027,s*R*.49,w+1.229,.275,len+.175,tile,49,0,s*A,0,w/5,len/4);
       band(b,a,0,H+.044,s*R,w+1.194,.242,.35,0x594636,4)
    }
    blockAt(b,L,'trim',0,H+rise+.101,0,w+1.17,.257,.422,0x553832,49);
    if(w>13)blockAt(b,L,'trim',w*.268,H+rise-.12,d*.1,.86,2.061,.848,0x7e6153,48)
 }else{
    const W=min(w*.48,9.09),Y=F>11?3.363:1.86;
    const q=blockAt(b,L,'trim',0,H+.5*Y,-d*.238,W,Y,min(6,d*.406),frame,48);
    band(b,q,0,H+Y,-d*.238,W+.366,.211,min(6,d*.406)+.48,rim,48);
    if(w>26)band(b,q,-w*.3,H+.763,d*.18,5.446,1.517,2.381,0x83918e,49)
 }
 return b
}
const EastBank=(()=>{
 let n=0,skip=0,flats=0,rows=0,plots=[];
 function row(ref,name,pts,w,d,F,rot=0,opt={},adapt=true){
   let j=0;
   for(const p of pts){
     let [px,pz,f=F,a=rot,W=w,D=d]=p;
     const [X,Z]=gp(ref,px,pz),co=cos(a),si=sin(a);
     let x=X,z=Z,ok=false;
     const steps=adapt?[[0,0],[3,0],[-3,0],[0,4],[0,-4],[6,0],[-6,0],[0,8],[0,-8],[6,6],[6,-6],[-6,-6],[-6,6],[12,0],[-12,0],[0,12],[0,-12]]:[[0,0]];
     for(let [i,k] of steps){
       x=X+i*co+k*si;z=Z+k*co-i*si;
       if(freePlot(x,z,W,D,a,opt.roof?2.96:5.1,opt.roof?4:6.07)){ok=true;break}
     }
     if(!ok){skip++;continue}
     let args=typeof opt==='function'?opt(j,f):opt;
     const b=neighborhoodHome(name+' · '+(++j)+' 栋',x,z,W,D,f,a,args);
     ++n;if(args.roof)rows++;else flats++;
     plots.push(b)
   }
 }
 function gardens(){
   for(const b of plots){
      const seed=~~abs(b.x+b.z*17),A=b.H>15,side=seed%2===0?-1:1;
      for(let i=0;i<(A?4:1);i++){
         const j=i<2?side:-side;
         const [x,z]=worldPair(b,(i%2?.387:-.382)*b.w,j*(b.d*.5+(A?5.228:4.696)));
         if(ranStep(x,z)||obAt(x,.04,z,1.41,3.4))continue;
         compactTree(x,z,(.74+.527*abs(sin(seed+i*2.13)))*(A?1.21:.87),seed+i*5)
      }
   }
 }
 function build(){
   plots=[];n=skip=rows=flats=0;
   eastVillas(row);zhonghe(row);bayGroups(row);
   gardens()
 }
 return {build,row,stats:()=>[n,skip,rows,flats]}
})();
function eastBank(){EastBank.build()}

function eastVillas(row){
 const villa={skin:413,roof:0x905540,frame:0xe8d0ac},dark={skin:412,roof:0x626368,frame:0xd6dedf};
 const pts=[];
 function along(x,z,u,v,N,F,a,W,D,extra=0){
   for(let j=0;j<N;j++){
     const t=N===1?.5:j/(N-1);
     pts.push([mix(x,u,t),mix(z,v,t),F,a+extra*t,W,D])
   }
 }
 // The west lane of the island follows the narrowing bank. The second lane
 // bends north, leaving a gap at the little plaza on the way to the hotel.
 along(512.7,297.1,525.6,351.9,9,3,1.803,17.64,13.76,-.14);
 along(520.5,296.4,533.9,351.4,10,3,1.835,16.2,12.86,-.181);
 along(528.8,297.4,542.2,306,4,3,-.5,15.34,12.1,-.2);
 along(532.7,305.4,540.7,337.1,6,3,1.81,15.94,11.75,-.116);
 along(546.8,313.5,547.7,347.5,7,3,1.61,17.78,13.17,-.137);
 row(90,'十八步岛',pts,16,12,3,0,villa);
 pts.length=0;
 along(566.5,320.1,561.5,366,8,3,1.41,19.48,12.9,.061);
 along(573.6,309.7,572.3,362.7,9,3,1.62,20.46,13.28,-.2);
 along(582.7,311.5,581.7,355.8,8,3,1.54,19.56,12.34,-.1);
 along(592.6,312.9,591.4,349.8,7,3,1.507,17.18,13.744);
 along(599.6,320.8,605.7,343.6,5,3,1.93,16.999,12.707);
 along(608.7,324.22,618.1,338.85,4,3,.516,17.2,12.2);
 row(90,'三利宅院一期',pts,17,12,3,0,dark);
 pts.length=0;
 // Rows change bearing either side of the compound's long diagonal promenade.
 for(let k=0;k<5;k++)along(607+k*7.3,303.9+k*5.5,689,261.5+k*9.24,9-k,4,.494,36.33,13.82);
 row(90,'三利宅院二期',pts,38.67,13.5,4,.481,{...dark,roof:0x535450});
 pts.length=0;
 for(let k=0;k<4;k++)along(646+k*10.607,338+k*7,691,315.9+k*13.147,5-k,5,.482,37.51,13.706);
 row(90,'三利宅院三期',pts,37.8,14.91,5,.48,{...dark,roof:0x56524d});
 const lodge=pavilionAt(90,537.6,371.62,51.27,25.84,19.42,'十八步岛 · 庭院酒店',{rot:.114,floors:4,dense:0,retail:1,skin:185,frame:0xe5dbcc,banding:.211});
 const roof=lodge.all.find(o=>o.type==='floor');
 if(roof){
    for(let side of [-1,1])band(lodge,roof,0,20.6,6.8*side,52.2,.433,14.214,0x514f4e,49,0,.202*side,0,10,3)
 }
 kioskSign(90,540.63,376.1,4.677,.34,440);
 const hall=cornerOffice(90,535.96,360.571,46.77,33.123,27.86,6,'十八步岛 · 合一星球',{skin:183,frame:0xe6e7e3,edge:true,rad:11.86,rot:.167,sign:440});
 loopwork(90,535.01,365.52,.95);
 for(const [x,z,X,Z] of [[515.8,295,530.61,352.2],[535.25,290.9,550.23,314.54],[554,315,547,360],[567,309,557.8,369],[577.15,308,575.84,359.13],[581.67,372.03,627.66,344.23],[578.72,375.46,625.61,347.14],[611,301,689,261.42],[644,336,692,312]])hedgerow(90,x,z,X,Z,1.19,176,11.47);
 // The field opposite the school stays open for construction, practice and aircraft.
 // Traffic is confined to the perimeter. Short packed-dirt tracks run along the river.
 grove(90,567,378.55,594,404.36,136,198,.961,(x,z)=>x>574&&z<388);
 grove(90,602.77,394,648,427,131,632,1.09,(x,z)=>x>613&&z<405);
 grove(90,653,379,693,419,108,1179,1.01);
 for(let [x,z,X,Z] of [[569,379,579,389],[578,389,595,397],[595,397,602,414],[603,414,606.8,433],[609.8,437,638,421],[637,421,650,416],[650,416,663,406]])
   hedgerow(90,x,z,X,Z,1.31,922,8.195,1);
}
civicSigns[440]=['十八步岛','R I V E R    /    1 8','#664834','#ffe5ba'];
plantYard(90,494,240,699,458,({rect,box,path,circle,radar})=>{
 const P=radar?'#5f666a':'#989987',T=radar?'#486f60':'#b4a078',grass=radar?'#304f3d':'#6d924f';
 path(grass,31.4,[510,292],[531,348],[543,366],[549,386]);
 path('#719249',17,[536,300],[549,314],[545,352]);
 path(P,1.42,[517,293],[525,329],[529,352],[532,364.8],[546.1,381.77]);
 path(P,1.37,[519,294],[531.85,295.66],[539,301.2],[548.06,311.1],[550.4,332.03],[544.7,357.29],[543,377.1],[545,381.77]);
 path(P,1.18,[527,338.12],[550,334.9]);path(P,1.28,[532,357.26],[539.1,351.51],[545,350.4]);
 box(537.5,365.6,13.78,22.16,radar?'#47585e':'#b3ada1',.14);
 circle(535,365.52,1.83,1.79,'#d0bd97');
 path(P,1.4,[573.9,375.7],[613.23,352.68],[651.18,328],[699,303]);
 path(P,1.8,[555,301],[569,308.81],[583.61,303.52],[598,309.53],[619.33,327.6],[627.252,343.9]);
 path(P,1.4,[566.92,311],[562,361],[565.1,371.1],[574.84,376.38]);
 path(P,1.3,[587,311],[585.8,349],[582,370.33]);
 path(P,1.35,[579.6,326.2],[591,327],[611.64,316.8]);
 for(let i=0;i<6;i++){
   let x=604.31+8.46*i,z=299.64+6.67*i;
   path(P,1.519,[x,z],[698,z-(698-x)*.505])
 }
 path(P,1.6,[672,267],[690,302],[694,319]);
 path(P,1.67,[628,296.44],[652,340],[683,371.3]);
 path(radar?'#435e44':'#98aa70',42,[603,382],[632,381],[662,389]);
 path(T,1.16,[576,375],[579.49,386.1],[597,396],[601.05,400],[608,436],[647.1,415],[679.34,397],[689,392.1]);
 path(T,.68,[579.46,386],[612,380.62],[633.09,373.89],[642.2,353.6]);
 path(T,.82,[608,435.8],[610.31,404.64],[619.83,397.96],[643.88,391],[665.91,382.41],[668.13,361.33]);
 path(T,.51,[634,372],[638,388.37],[643,393.22],[649,415])
});

function zhonghe(row){
 const gray={skin:412,frame:0x9ca5a1,kind:'suburb'},cafe={skin:413,frame:0xc2aa92,kind:'suburb'};
 row(90,'华楠半岛',[
    [509,247,4,.52],[517,234,4,.28],[525.5,228,4,.135],[534,224.64,4,.09],
    [522.41,242.37,4,.091],[532,238,4,.02],[543.11,234.83,4,.185],[550.88,231.26,4,.171],
    [527.84,249.74,4,-.156],[538.69,248,4,.08],[550,246.17,4,.14],[556.2,255.61,4,-.15]
 ],29.36,16.67,4,.14,{skin:413,roof:0x685548});
 row(90,'望江里一号',[[566,229,25],[573.811,231,27],[581,232,28],[566,248.12,28],[576.62,256.184,28]],27.68,19.89,28,.02,cafe);
 row(90,'锦江帆影',[[588.34,225.88],[601.7,219.69],[613.283,216.52,32,.198],[593.75,245.31],[609.323,244.42,32,.064]],36.662,22.884,32,.05,gray);
 row(90,'红树湾',[[622.5,211.46,28,.511],[635.41,204.18,28,.389],[623.44,231.59,28,.48],[638.51,224.42,28,.407],[653.868,219.37,28,.409],[635.68,247.9,30,.189],[650.244,238.73,30,.438],[667.432,233.64,32,.502]],34.14,23.16,28,.376,cafe);
 row(90,'红树湾三期',[[652.9,194,39,.556],[664.76,188.33,39,.552],[677.1,195.833,39,.567],[686,208.5,39,.712],[672.06,210.01,39,.532],[684.91,223.53,39,.521]],35.771,24.316,39,.531,{...gray,H:121.71});
 row(90,'中和 · 锦华',[[695.2,204,29],[686,180,25],[681.3,168.19,29],[692.63,235.14,18,.394]],29.74,17.31,25,.39,cafe);
 row(90,'南桥春天',[[642,12],[652.12,10.28],[663.46,10.38],[679.11,10],[682.86,19.44],[691.14,8],[680.88,33.332]],37.55,16.87,18,-.118,{...gray,H:55.12});
 const P=[];
 for(let i=0;i<3;i++)for(let j=0;j<5-i;j++)P.push([638.6+j*9.7+i*9.4,27.82+i*10.468+j*3.15,6,-.343]);
 for(let i=0;i<8;i++)P.push([680.65+(i%2)*11.2,86.76+i*7.1,6,.485]);
 row(90,'府河小区',P,39.6,13.286,6,0,{skin:412,roof:0x4e5255});
 row(90,'维也纳 · 江城港湾',[[534.78,275.67,11,-.112],[548.086,281.148,15,-.493],[558.143,288,12,-.535]],39.482,23.03,12,0,{skin:187,window:1.7,pitch:3.7,frame:0xe7dfd9});
 row(90,'锦江东岸 · 商务楼',[[596.34,260.76,7,.11],[584.266,269.1,6,-.021],[595.345,276.9,10,.005],[607.341,265.84,6,-.024],[618.59,258.7,8,.317]],48.726,25.406,7,0,{skin:185,pitch:4.24,window:1.89,frame:0xd9d7d1});
 for(const p of [[513,254,537,253],[512,250,527,231],[522,226,554,220],[565,218,608,215],[611,212,630,205],[635,202,658,184],[578,237,577,259],[642,203,659,238],[584,288,678,242],[604,276,633,258],[681,23,696,15],[619,5,657,12]])hedgerow(90,...p,1.158,431,9.84);
}
plantYard(90,490,-11,699,305,({path,rect,circle,box,radar})=>{
 const R=radar?'#465c62':'#abaaa0',P=radar?'#48595d':'#8f948e',B=radar?'#496061':'#959491';
 path(R,8.51,[590,250],[590,284],[605,279.46],[614,262]);
 path(P,1.93,[501,261.48],[517.36,230.63],[546.2,222.66],[585.35,222],[622.8,214],[649,200.96],[674.53,169.57]);
 path(P,2.28,[582,291.59],[583,269.6],[583,231.2],[596,223.5],[618,221],[641.6,211]);
 path(P,2.128,[631,211],[646,245.5],[660.24,263.1]);
 path(P,2.3,[566,274],[566.5,262],[559,248],[558.5,218]);
 path(B,1.8,[534,223],[536,257.8],[571,254.43],[581.51,254]);
 path(B,1.34,[513.38,248],[530.35,257.48],[542.64,252],[560,252]);
 circle(568.48,264.11,3.49,3.53,P);circle(568.48,264.11,2.65,2.59,'#859c66');
 path(P,2.06,[577,297],[603.3,275.1],[625.48,263.09],[697.9,227.47]);
 path(B,1.32,[677.04,234.12],[661.1,211],[648.56,189.36],[640.1,177.8]);
 path(B,1.76,[674.3,63],[677,103],[675.67,142],[694.6,134]);
 path(R,1.53,[610.5,26.1],[641.76,24.66],[667.88,36.67],[689.89,44.71]);
 path(P,2.5,[631.46,0],[652.74,14.34],[690.12,14.11])
});
// The last block of Zhonghe leads into the fictional coast. Streets around the
// compounds are quiet access lanes, leaving trial drives clear of through traffic.
civicSigns[446]=['翡翠半岛','JADE    /    PENINSULA','#235646','#f9efcc'];
civicSigns[447]=['嘉年华青年城','Y O U T H    /    C I T Y','#342845','#ffe875'];
civicSigns[448]=['林湾里','G R O V E    /    B A Y','#6c5346','#f7f0db'];
civicSigns[449]=['希尔顿惠庭','H O M E   2   /   S U I T E S','#126377','#e5ed6f'];
plantYard(91,516,154,700,493,({box,path,rect,circle,radar})=>{
 const park=radar?'#305049':'#72944c',flower=radar?'#42675d':'#8aab5b',trail=radar?'#626f64':'#d1c3a6',way=radar?'#45535b':'#83878a';
 path(park,24,[632,202],[629,218],[626,233]);
 path(park,18,[638,199],[640,207],[635,219]);
 path(flower,6,[645,204],[629.4,221.9],[628,238.3]);
 path(trail,1.39,[616,181],[619,196],[614.2,206],[620,222.8],[626.3,228.21],[629,237.8]);
 path(trail,1.08,[619.7,210.1],[641,199.5],[653,204.4],[649,210.4],[633.5,216.51],[620,211.2],[640,245.71]);
 path(trail,1.22,[623,206],[627.84,223.16],[634,233]);
 circle(630.52,216.85,4.8,3.84,trail,.41);
 circle(630.52,216.85,3.37,2.41,'#70a5ad',.41);
 path(way,2.98,[619.7,192.37],[662.74,172.36],[684.17,160.76]);
 path(way,2.061,[646.6,175.22],[655.64,190.81],[661.3,201.482]);
 path(way,1.74,[565.91,252.62],[597.76,240.2],[620,259.802]);
 path(way,2.47,[561.4,264],[578.83,256.34],[594.6,254.1],[604.91,247.34]);
 path(way,2.044,[557.1,260.9],[572,269.91],[613.33,282.87]);
 path(way,1.59,[591.33,228.5],[601.82,245],[616.42,235.6]);
 box(605.5,248.47,15.2,9,'#aba091',-.6);
 path(way,2.1,[640,251.27],[654.92,238.79],[663.25,223.14],[671.07,218.1],[694.81,218.07]);
 path(way,2.1,[639.71,248.17],[668.435,270.07],[686,267.25],[692.43,273.12]);
 for(const [x,z,w,d] of [[583,358,16,12],[568,411,27,17],[647,355,29,13],[656,405,29,24],[651,465,30,15]]){
   box(x,z,w,d,park);circle(x,z,w*.35,d*.26,flower);
   const a=w*.47,b=d*.49;
   path(trail,1.09,[x-a,z-1.08],[x-a*.8,z-b],[x-.23,z-b*.85],[x+.61*a,z-b*.69],[x+a,z],[x+.373*a,z+b*.618],[x-.185*a,z+b],[x-a,z-1.08]);
   path(way,1.88,[x-a-4,z-b-3.67],[x-a,z+b+1.8],[x+a+5,z+b+4.11])
 }
});
breezeway(91,11.3,[641.02,290.9],[699,290.9]);
breezeway(91,10.7,[602.71,327.86],[665.36,327.86],[700,327.88]);
breezeway(91,15.67,[546,349.41],[554,373.46],[566,379.62],[601,379.66],[655,379.59],[699,379.58]);
breezeway(91,13.97,[535,409],[542.41,434.05],[574,434.3],[600.79,434.82],[692.8,434.48],[699,434.2]);
breezeway(91,13.11,[683.89,200.71],[683,269.42],[685,291.02],[685.84,362],[684.51,434.1],[685,478.93]);
breezeway(91,14.3,[585,281.83],[571,331.61],[556.91,379.04],[548,406.94],[547,434.09],[548,476.83]);
breezeway(91,10.3,[655,291.09],[655.11,318.09],[647,327.74],[647,378.91]);
breezeway(91,11.3,[625,380.08],[625.55,417],[620.34,433.85],[620.15,479.72]);
function bayGroups(row){
 const pal={skin:413,frame:0xcabdb0},mist={skin:412,frame:0xadb1b4},tint={skin:412,tint:0xe6eaf4,frame:0xa5a6a5};
 row(91,'翡翠半岛',[[625.31,197.9,26,.382],[635.84,189.3,31,.148],[647,185.22,31,.605],[657.18,183.93,31,.55],[663.6,174.8,29,.511]],30.837,20,30,.489,tint);
 kioskSign(91,641.12,197.54,7.983,.176,446);
 const g=cornerOffice(91,587.1,266.87,57.93,35.814,74.21,20,'嘉年华青年城 · 1 栋',{skin:185,rot:-.366,rad:5.113,frame:0xdfdbe2,sign:447,poster:447,side:0,pitch:2.568});
 row(91,'嘉年华青年城',[[562.16,253.86,20,.38,33.9],[576.77,248.49,20,.38],[591.136,241.784,20,.39],[574.12,262.067,24,-.42],[603.6,236.363,20,.458],[607.83,252.94,20,-.69],[610.742,269.6,31,-.478]],49.5,23.199,20,.51,{...pal,pitch:3.38,skin:412});
 kioskSign(91,601.313,279.628,10.356,-.347,447);
 for(let s=0;s<2;s++){
    const q=cornerOffice(91,641.11+s*9,250.84+s*6,33.88,32.76,s?67.241:99.83,s?18:26,s?'林湾里 · 公寓':'高新会展 · 希尔顿惠庭',{skin:s?184:182,rot:-.56,rad:4.106,trim:1,side:3,frame:0xdad9c8,sign:s?448:449,poster:s?448:449,pitch:1.964})
 }
 row(91,'林湾里',[[670.46,207.45],[662,217.733],[655.37,231.57],[674,231.756],[668.08,254.37],[690.88,216.2],[691.088,232.58],[691.3,248.668],[694,263],[675,269.47]],33.768,20.264,28,.071,pal);
 row(91,'长冶南阳御龙府',[[653,277,32],[663.87,281.6,33],[676.282,279.55,28],[639.79,268,33,-.43],[627.882,276,33,-.439],[642,280.44,30,-.427],[658.7,259.62,32,-.172],[675.41,243.29,31],[691,281,30]],31.892,23.767,32,.087,mist);
 row(91,'中德 · 英伦联邦',[
   [583,307],[593,309],[582.73,322],[579.3,339],[591.219,340.2],[577.1,355.76],[592,364.47],[570.49,369.801],
   [565.44,391],[584,390],[591,407.245],[565.43,411.45],[579,423.16],[559.74,424],[590.44,426.1],
   [558.45,443.28],[570.18,443.2],[588.96,443.09],[558.7,455.44],[584.74,458.276],[563.2,470.7],[582.2,471.6]
 ],37.62,20.233,28,.02,{...pal,pitch:3.029,roof:0x4b4a51});
 const P=[];
 for(let i=0;i<3;i++)for(let j=0;j<3;j++)P.push([613.16+j*12.831,299.3+i*10.15,7]);
 for(let i=0;i<3;i++)for(let j=0;j<2;j++)P.push([663.16+j*10.883,299.3+i*10.15,7]);
 row(91,'新怡花园 · 北苑',P,42.33,14.68,7,.009,mist);
 row(91,'新怡花园',[[613.18,339.1],[626.27,339.3],[637.44,336.407],[655.45,339.34],[670.22,340],[677,352.68],[613.41,362.2],[631.2,360.86],[672.29,369.2],[656.5,369.27]],44.39,16.33,18,.042,mist);
 row(91,'新怡商业广场',[[616.76,372.131],[634.17,370.921],[652.321,370.971]],78.64,29.756,4,.004,{skin:185,pitch:4.352,frame:0xbcad9a});
 row(91,'南湾 · 缤纷里',[[613.13,390.41],[638.378,390.6],[656.757,391.8],[671.78,391.5],[614.13,405.33],[640,417.6],[669,414.6],[634.333,426.6],[662.67,425.67]],55,25.89,14,0,mist);
 row(91,'龙腾苑',[[611.61,445.57],[629.78,444.99],[646.714,445],[669.623,445.82],[673.32,460.3],[629.633,460.37],[667.97,473.31],[649.4,473.728],[631.25,473.22]],43.11,17.508,13,.043,pal);
 for(let [x,z,X,Z] of [[624,203,634,218],[627.48,236.6,648,207],[631,181,666,170],[623,194,651,185],[617.5,215,624.98,237.4],[555.47,260,597,239.433],[652,279.922,681,281.845],[546,416,588,390],[616.62,289.6,601.71,331],[652.17,305,653,321],[601,437,583,467]]){
    hedgerow(91,x,z,X,Z,1.22,116,9.4,1)
 }
 for(let [x,z,X,Z] of [[612,206,637,225],[637,173,661,195],[585,238,616,264],[663,240,684,283],[567,309,587,373],[557,383,592,425],[618,397,671,470]])grove(91,x,z,X,Z,59,~~(x*z),1.15)
}

