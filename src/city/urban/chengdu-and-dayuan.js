// Two split arcs descending into a shared garden. Glass bays, end walls, fins, cut roofs
// remain independently removable. There is no collision box over the internal walk.
function chengduCollaboration(){
 const [x,z]=gp(42,151.26,335.88),a=.068,N=21;
 const R=69.34,S=53.23,D=20.44;
 const glass=0xd8ebf4,frame=0xebece6,end=0xd4d9d4;
 for(const j of [0,1]){
   const name='高新创合中心 · '+(j?'北翼':'南翼');
   const b=site(name,x,z,R*2,S*2,65,3,a,'splitArc');
   const start=.996+j*PI,endT=3.77+j*PI,at=k=>start+(endT-start)*k/N;
   const gap=q=>D*(q<.02?1:.988);
   const Q=(t,r=0)=>[(R-r)*cos(t),(S-r)*sin(t)];
   // Roof falls to the south, following the height of the northern and southern streets.
   const roof=t=>51.535-14.01*sin(t)-1.287*cos(t);
   b.poly=[...Array.from({length:N+1},(_,k)=>Q(at(N-k))),...Array.from({length:N+1},(_,k)=>Q(at(k),D))];
   const level=(k,i)=>i===0?0:i===1?8.92:i===2?24.973:roof(at(k));
   const F=i=>max(1,round((level(i,3)-level(i,2))/4.068));
   for(let i=0;i<N;i++){
      const A=at(i),B=at(i+1),P=Q(A),T=Q(B),M=Q(A,D),U=Q(B,D),a=(A+B)*.5,inside=Q(a,D*.5);
      for(let l=0;l<3;l++){
         const low=level(i,l),hA=level(i,l+1),hB=level(i+1,l+1),top=(hA+hB)*.5,dy=min(hA,hB)-low;
         for(let inner=0;inner<2;inner++){
            const L=inner?M:T,E=inner?U:P,f=TianfuSky.ribbonSide(b,L,E),W=f.len;
            const panes=l===0?2:l===1?4:F(i);
            let base=low;
            if(!l&&(i===5||i===15)){arcadeDoor(f,l,0,W,6.3,inner?0:361,frame);base=6.3}
            const o=towerStrip(f,l,'wall',0,(min(hA,hB)+base)*.5,W+.073,min(hA,hB)-base,l?185:183,panes,l?1.655:1.816,l?glass:0xa7bdc8,.5,-.169);
            if(l===2){
               if(abs(hA-hB)>.001){
                  const v=inner?hA:hB,w=inner?hB:hA;
                  const q=[L[0],min(v,w),L[1]],r=[E[0],min(v,w),E[1]],p=v>w?[L[0],v,L[1]]:[E[0],w,E[1]];
                  triPanel(b,o,q,r,p,0x96b4be,4)
               }
               for(let y of [0,.834])longBeam(b,o,P[0]*(1-inner)+M[0]*inner,hA-y,P[1]*(1-inner)+M[1]*inner,T[0]*(1-inner)+U[0]*inner,hB-y,T[1]*(1-inner)+U[1]*inner,y?.186:.595,frame);
               if(!inner&&i===11)f.board(2,0,top-5.07,.733,10.72,2.58,361,0x274359)
            }
            if(l<2){
               f.trim(o,0,top-.191,.221,W+.341,.43,.882,frame,48);
               f.light(o,0,top-.441,.593,W+.082,.098,.083,0xd1e2ed,0xd7edff)
            }
            for(let m=0;m<=(inner?0:2);m++)f.trim(o,(-.5+m/3)*W,low+dy*.5,.067,.125,dy,.262,m?0xcdd7dc:frame,4)
         }
         if(i===0||i===N-1){
            const f=TianfuSky.ribbonSide(b,...(i?[U,T]:[P,M]));
            const top=i?hB:hA;
            const o=towerStrip(f,l,'wall',0,.5*(top+low),f.len,top-low,184,l?l===1?4:F(i):2,1.821,0xc8dada);
            for(let k of [-1,1]){
               f.trim(o,k*(f.len*.5-.377),.5*(top+low),.05,1.03,top-low,.726,frame,4);
               f.light(o,k*(f.len*.5-.231),.5*(top+low),.424,.075,top-low,.084,0xfffefe,0xfdf2cc)
            }
            for(let h=low+1.31;h<top-.451;h+=2.03)f.trim(o,0,h,.183,f.len,.173,.501,frame,4)
         }
         if(i%3===1){
           const o=blockAt(b,l,'core',inside[0],low+.5*(top-low),inside[1],.984,top-low,1.652,0xb0b8b6,48,-a)
         }
         const L=Q((B+A)/2,D*.5),w=hypot(T[0]-P[0],T[1]-P[1]),r=hypot(P[0]-M[0],P[1]-M[1]);
         const mat=blockAt(b,l,'floor',L[0],min(hA,hB)-.27,L[1],r*.901,.367,w*.81,end,48,-a);
         const tri=(p,y)=>[p[0],y,p[1]];
         triPanel(b,mat,tri(P,hA),tri(T,hB),tri(U,hB),l===2?0xb6c3c6:end,48);
         triPanel(b,mat,tri(M,hA),tri(P,hA),tri(U,hB),l===2?0xb6c3c6:end,48);
         if(l===2)for(let m=0;m<3;m++){
            const p=Q(mix(A,B,m/3),.321),u=Q(mix(A,B,m/3),D-.349),h=mix(hA,hB,m/3)+.17;
            longBeam(b,mat,p[0],h,p[1],u[0],h,u[1],.313,frame);
            if(m===1&&i%3===1)longBeam(b,mat,p[0],h+.218,p[1],u[0],h+.218,u[1],.107,0xdbfaff,7)
         }
      }
   }
 }
 // Alternating planted beds on the edge of the elliptical plaza.
 for(let j of [0,1])for(let k=0;k<14;k++){
   const v=1.159+PI*j+.174*k,dx=37.87*cos(v),dz=23.356*sin(v);
   if(k%4!==0){
     compactTree(x+dx,z+dz,.856+.15*cos(k),k+7);
     const a=-atan2(23.356*cos(v),-37.87*sin(v));
     const q=piece(null,'trim',x+dx,.316,z+dz,4.811,.483,1.95,0xbeb7a6,48,0,a);
     form(q,x+dx,.764,z+dz,4.277,.516,1.69,0x679442,52,a)
   }else{
     const a=atan2(-dx,-dz);
     if(typeof addOutdoorSeat==='function'){
       const o=piece(null,'bench',x+dx,.29,z+dz,3.311,.567,.867,0x826346,51,0,a);
       addOutdoorSeat(o,a,'创合庭院')
     }
   }
 }
 kioskSign(42,195,397,7.125,.307,361)
}
plantYard(42,34,243,267,411,({box,rect,circle,path,pavers,radar})=>{
 const C=radar?'#526263':'#b5b4aa',P=radar?'#4c7065':'#729951';
 rect(43,247,260,403,C);pavers(44,251,258,398,'#999d98',2.97);
 for(let k=0;k<4;k++)circle(151,336,108-k*6,78-k*4,k%2?C:'#999b8c',.068,1.32);
 circle(151,336,59,40,P,.068);
 for(let k=0;k<6;k++)circle(151,336,46+k,29+k*.892,k%2?C:'#acc295',.068,.74);
 path(C,8.41,[89,242],[94,279],[114,311],[151,343],[216,376],[242,412]);
 path('#dcdace',4.97,[94,287],[113,325],[152,350],[181,357],[224,376],[262,395]);
 circle(151,336,36.2,22,C,.068);circle(151,336,17.22,11.17,'#aac2bc',.068);
 for(let k of [-1,1])box(151+k*12,336-k*11,17,3.23,'#6d915c',.36)
});
breezeway(42,10.66,[30,28],[33,229],[34,414],[38,641],[45,866],[46,1035]);
breezeway(42,9.14,[36,414],[3,428],[-48,502],[-181,500],[-316,502],[-418,501]);
breezeway(42,12.3,[38,628],[18,608],[-77,598],[-138,607],[-232,618],[-317,618],[-427,622]);
breezeway(42,8.86,[183,235],[3,241],[-138,248],[-316,247],[-425,246]);
breezeway(42,7.41,[32,865],[-90,865],[-206,874],[-326,871],[-429,878]);
breezeway(42,7.1,[35,664],[146,639],[262,625],[277,619],[463,605],[508,600]);
breezeway(42,6.86,[-188,503],[-193,383],[-193,250],[-195,215],[-195,138],[-195,45]);
breezeway(42,6.94,[-27,423],[-36,338],[-43,267],[-47,228],[-47,50]);
breezeway(42,6.32,[-162,874],[-166,790],[-203,664],[-196,611]);
breezeway(42,5.94,[-49,1034],[-43,925],[-56,861],[-59,749],[-67,663],[-81,608]);

// Dabang/Dayuan group. The open lawn in front of the office is kept clear of an unbuilt tower.
function dayuanGroup(){
 chengduCollaboration();
 const O=(u,v,w,d,h,f,name,skin,sign=0,rot=.018,options={})=>
 cornerOffice(42,u,v,w,d,h,f,name,{skin,side:0,sign,poster:sign,rot,arcs:1,rad:min(2.4,min(w,d)*.08),floorsPer:5,stepW:16,frame:0xd9ddd8,top:0xc0c7ca,glass:0xedf4f8,lip:.17,edge:true,...options});
 const L=(x,z,w,d,F,title,skin=185,side=0,rot=.017,sign=0)=>{
    return pavilionAt(42,x,z,w,d,F*4.37,title,{skin,dense:0,trim:1,side,rot,floors:F,retail:1,cap:0xc7ccd1,frame:0xd3d6d7,sign,banding:.216,pent:0})
 };
 // White ceramic grid and a recessed glass seam on the Yizhou junction.
 for(let i=0;i<2;i++){
   const W=43.36,D=40.91,H=i?167.25:179.55;
   const b=O(i?-86:-158.22,i?148:98,W,D,H,i?42:43,'两江国际 · '+(i?'B':'A')+' 座',186,496,.018,{rad:1.404,side:i?1:3,lip:.108,clad:1.53,stepW:17.94,light:true});
   for(let s of [-1,1])for(let l=0;l<b.levels;l++){
      const h0=floor(l*b.storeys/b.levels)*H/b.storeys,h1=floor((l+1)*b.storeys/b.levels)*H/b.storeys,dy=h1-h0;
      const f=streetSide(b,s===1?0:2),off=W*.303;
      const v=towerStrip(f,l,'trim',off,(h1+h0)*.5,6.42,dy,185,round(dy/4.1),1.67,0x9bacb8,.875,.349);
      f.trim(v,off-3.106,(h1+h0)*.5,.771,.176,dy,.268,0xedf0eb,4);
      f.trim(v,off+3.106,(h1+h0)*.5,.771,.176,dy,.268,0xedf0eb,4)
   }
 }
 L(-124,203,96,18.336,4,'两江国际 · 商业裙楼',185,0);
 L(-137,155,30,34.3,4,'两江国际 · 大堂',186,3);
 L(-92,78,33.189,37.451,5,'两江国际 · 商务中心',185,2);
 O(-256,104,41.38,43.32,134.55,31,'两江国际 · 西塔',185,496,.026,{side:3,bar:2.71});
 O(-265,190,37.14,40.73,121.9,28,'两江国际 · 商务楼',186,0,.022,{side:3});
 // Asymmetric commercial base, stone fins and light shelves.
 const residence=O(187,119,80,29.774,157.73,43,'先锋 · 若水居',185,497,.595,{clad:1.79,bar:2.82,rad:2.1,arcs:2,frame:0xc4b598,light:true,stepW:13.9});
 const hotel=O(103.223,183.774,43.179,26.29,99.14,25,'美仑美奂酒店',187,498,.57,{clad:1.86,bar:2.332,frame:0xdcc9b1});
 L(220,190,53.31,37.18,5,'先锋 · 若水居商业街',183,0,.008,497);
 L(160,195,42.61,14.82,5,'美仑商业 · 连廊',184,1,.93);
 const plate=streetSide(residence,2);
 for(let l=0;l<residence.levels;l++){
    const H=residence.step,Y=H*(l+.5);
    for(let m=-2;m<=2;m++){
      const p=plate.put(l,'trim',m*14.45,Y,.413,2.784,H,.906,0xbaa579,48);
      plate.trim(p,m*14.45,Y,.94,2.183,H,.17,0xacb9c9,6)
    }
 }
 // Xingchen: four slender glass blocks around the lower plaza.
 for(let [i,x,z,H] of [[0,-251.34,302.1,99.37],[1,-239.06,414.673,99.34],[2,-145.81,329.88,111.48],[3,-152.1,430.37,103.81]]){
   const a=O(x,z,35.63,33.944,H,i<2?26:round(H/4.01),'星宸国际 · '+(i+1)+' 栋',183,i?0:501,.017,{side:i>1?1:3,edge:true,frame:0x746f68,glass:0xd5cdc9,bar:1.92});
   for(let m of [0,1,2,3]){
     const f=streetSide(a,m);
     for(let l=0;l<a.levels;l++){
        const h=a.step,y=h*(l+.5),o=f.put(l,'trim',0,y,.416,.374,h,.647,0x74685d,4);
        for(let v of [-2,-1,1,2])f.trim(o,6.085*v,y,.257,.326,h,.621,0xb3a687,4);
        if(l===a.levels-1)f.light(o,0,a.H+.194,.121,f.len-.37,.113,.13,0xffefd4,0xffce91)
     }
   }
 }
 L(-249,366,45.68,32.59,5,'星宸国际 · 商业长街',187,3,.111,501);
 L(-156,377,43.76,24.09,4,'星宸国际 · 创业广场',183,1);
 L(-181,557,89.89,23.669,4,'航天城上城 · 商业街',68,2,.027,502);
 O(-263,550.47,33.6,44.71,100.22,23,'航天城上城 · 高层办公',184,502,.017,{side:3,rad:2.12,frame:0xa2acae});
 O(-79,547,34.82,41.32,123.9,30,'航天城上城 · 东座',184,502,.422,{side:0,rad:2.46,clad:3.107});
 O(88,580.23,33.424,40.7,73.6,18,'朗丽兹酒店',187,0,.03,{side:0,bar:4.63,clad:2.198,glass:0xe6decf});
 L(121,466,47,40.51,4,'航天城 · 云台',184,0);
 for(let [x,z,w,d,a] of [[206,468,56.91,36.71,.335],[228.5,531,40.47,33.3,.134],[153,540,58.47,48.71,-.049],[186,594,35.99,23.697,.244]]){
   const b=L(x,z,w,d,5,'保利时光里 · 文化商业',184,2,a,x>220?503:0);
   let W=w*.44,D=d*.46,y=b.H+.23;
   const q=blockAt(b,b.levels-1,'trim',0,y,0,W,.46,D,0x495865,4,.132);
   for(let s of [-1,1])longBeam(b,q,s*.5*W,y+.412,-.5*D,-s*.5*W,y+.412,.5*D,.672,0xe6e4de)
 }
 L(95,776.33,47.64,69.73,6,'保利国际广场 · 商业楼',183,0,.012,499);
 const poly=O(233.36,773.616,51.863,50.318,177.55,42,'保利国际广场 · 二期',185,499,.023,{rad:4.79,arcs:3,frame:0xd2dce0,glass:0xbdd1df,edge:true,side:1,lip:.221,light:true});
 for(let k=0;k<4;k++){
   const f=streetSide(poly,k),l=poly.levels-1;
   for(const y of [14,27,39.9]){
      const h=poly.H/42*y,q=f.put(min(l,floor(h/poly.step)),'trim',0,h-1.65,.345,f.len-7.18,3.01,.5,0x526570,49);
      f.trim(q,0,h-.117,.613,f.len-7.075,.23,.407,0xd6dedd);
      f.light(q,0,h-.339,.733,f.len-7.13,.09,.122,0xdef2f6,0x66dfff)
   }
 }
 L(226.487,680.64,49.79,38.217,4,'保利国际 · 北庭',184,0,.026);
 L(164.03,822,36.03,31.38,4,'保利国际 · 画廊',185,0);
 const fin=O(232.1,940.57,43.44,40.58,135.882,32,'金控时代广场 · 东楼',185,500,.024,{side:0,bar:3.23,edge:true});
 O(101.6,941.67,49.55,43.211,119.833,28,'金控时代广场 · 西楼',187,500,.011,{side:0,edge:true});
 L(169.15,939.4,45.381,31.149,4,'金控时代广场 · 商业裙房',187,0,.029,500);
 L(163.38,996,82.331,26.1,5,'金控时代广场 · 南翼',185,0);
 L(114,890,50.183,20.71,4,'金控时代广场 · 北翼',187,2,.023);
 for(const [u,v,d] of [[-231,45,2],[-219,614,3],[-19,862,3],[45,111,1],[260,525,1],[55,719,1],[48,731,1],[-190,795,0],[-43,470,3]]){
   kioskSign(42,u,v,5.431,d*HPI,d===2?496:d===3?506:505)
 }
 for(const r of [[44,237,259,238],[43,433,262,436],[261,82,262,222],[262,261,261,399],[261,460,261,605],[264,672,264,844],[266,828,185,833],[211,854,68,856],[57,908,57,996],[-29,32,-27,202],[-304,53,-316,514],[-297,531,-321,848],[-284,636,-111,638],[-228,841,-87,841],[-205,328,-194,486],[24,338,27,594],[-288,453,-34,453]])hedgerow(42,...r,1.067,313,9.71,1);
}
plantYard(42,-323,25,279,1040,({rect,path,circle,pavers,radar})=>{
 const p=radar?'#53615e':'#b4b4aa',q=radar?'#60746b':'#ddd7c2';
 for(const [x,z,X,Z] of [[44,38,265,219],[-277,52,-79,231],[-291,256,-53,463],[-303,524,-57,588],[46,449,264,617],[48,654,268,838],[56,875,267,1027]]){
    rect(x,z,X,Z,p);pavers(x,z,X,Z,'#a7a598',6.26)
 }
 path('#788e49',13.74,[65,59],[75,173],[167,86],[233,53]);
 rect(79,656,191,731,radar?'#487251':'#719751');path('#d7cbb1',3.58,[70,684],[137,664],[185,710],[176,739],[128,711],[138,657]);
 path('#6b8a41',14.75,[-316,651],[-227,648],[-101,647]);
 for(let [x,z] of [[125,164],[-211,353],[-213,178],[79,490],[153,635],[142,783]]){
   circle(x,z,17.32,15.11,q);circle(x,z,14,12.77,'#95ac8c');
   circle(x,z,8.27,7.98,'#7a9d48')
 }
});

// Along Yizhou. Start and end blocks are the same GCJ-02 aerial frame as the central avenue.
for(const [x,z,X,Z,count=6,r=1] of [
 [196,75,216,109,19],[219,77,248,111,15],[197,117,222,152,8],[225,116,249,152,22],
 [193,164,199,190],[208,165,247,188,20],[220,197,249,242,5,0],[193,202,209,240,10],
 [263,162,289,190,9,0],[264,200,285,216,7],[265,222,287,242,8,0],
 [297,193,311,212,6,0],[297,223,316,241,7],[329,223,353,240,14,0],
 [195,257,210,287,11],[218,257,247,296,12,0],[216,302,247,333,10],
 [264,255,289,284,6,0],[264,294,288,313,6,0],[265,319,286,334,7,0],
 [296,255,321,290,9,0],[294,293,323,333,22],[328,254,357,280,5,0],[327,291,366,307,5,0],[329,315,375,333,8,0],
 [195,348,224,362,3,0],[226,348,250,378,8,0],[223,386,248,420,16],
 [265,345,290,376,4],[297,347,335,377,13,0],[341,345,376,373,6,0],
 [264,386,288,421,8],[298,388,330,422,8,0],[346,387,372,411,0,0]
])lawnCompound(89,x,z,X,Z,count,r);
for(const [w,...p] of [
 [13.5,[218,72],[218,103],[222,122],[226,152],[229,160]],
 [14.42,[192,115],[220,114],[256,113]],[8.45,[214,73],[223,90],[248,90],[256,89]],
 [18.87,[190,161],[206,161],[230,161],[256,161]],
 [16.2,[192,196],[216,195],[252,193]],[8.71,[226,160],[226,175],[228,194],[229,205],[230,226],[230,249]],
 [16.58,[197,154],[200,168],[207,188],[212,198],[213,218],[214,249],[214,276],[214,292],[211,301],[205,309],[199,315],[192,319]],
 [15.78,[211,299],[253,298],[290,297]],[9.51,[226,300],[225,339]],
 [12.62,[211,88],[206,110],[205,127],[213,145]],[8.67,[192,88],[212,98],[216,101]],
 [11.33,[192,133],[213,135],[246,135],[255,135]],
 [14.65,[290,159],[290,191],[291,218],[291,250],[291,298],[291,340]],
 [15.68,[290,218],[267,218],[254,219]],[9.8,[263,192],[288,191]],
 [13.55,[324,218],[324,246],[324,271],[326,311],[326,337]],[13.31,[257,285],[291,285],[323,285],[370,284]],
 [14.96,[325,310],[381,310]],[11.33,[258,314],[291,314],[325,313]],
 [9.89,[342,285],[344,309],[344,338]],
 [14.2,[256,382],[293,382],[338,382],[382,381]],
 [12.46,[293,339],[293,382],[294,427]],[16.28,[337,339],[337,382],[336,427]],
 [12.45,[220,340],[221,378],[221,394],[220,428]],
 [10.8,[193,366],[220,366]],[12.33,[221,381],[240,382],[255,382]],
 [9.34,[294,403],[334,402],[362,402],[376,404]],[8.53,[213,393],[198,424]]
])breezeway(89,w,...p);
