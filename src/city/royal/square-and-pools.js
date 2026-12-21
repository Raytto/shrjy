plantYard(42,515,642,744,850,({box,rect,path,circle,pavers,radar})=>{
 rect(515,642,744,850,radar?'#495a57':'#c0b3a2');
 if(!radar){
   pavers(517,649,744,850,'#a19585',3.67);
   for(let x of [526,612,642,690,715,739])box(x,750,.81,206,'#877d6d');
   for(let z of [664,697,721,764,788,842])box(627,z,224,.761,'#71675a');
   box(631,731,12.68,128,'#766b63');box(631,731,10.4,128,'#928885');
   for(let i=0;i<14;i++)box(631,675+8*i,.21,4,'#f2d89f');
   path('#817366',1.74,[719,692],[735,692],[735,780],[678,780],[678,841]);
   for(let s of [-1,1]){
     box(690+s*7,792,.568,52,'#84755e');
     box(660,665+s*8,141,.78,'#74634c')
   }
   for(let r of [8.5,12.09])circle(690,795,r,r,'#948169',0,1.1);
 }
 for(let i=0;i<5;i++)box(544+i*41,653,29,4,radar?'#4f7060':'#849d62');
 for(let s of [-1,1]){
   box(729,734+s*28.55,10,26.44,radar?'#49685c':'#84975c');
   box(690+s*21,798,17,6,radar?'#49685c':'#8d995f')
 }
});
plantYard(42,756,643,966,898,({box,rect,path,pavers,radar})=>{
 rect(758,647,969,861,radar?'#48575a':'#b3b2aa');
 if(!radar){
   pavers(771,657,966,857,'#83847b89',8.3);
   rect(783,685,943,837,'#95a18b');
   path('#657377',10,[934,636],[938,718],[937,817],[919,842],[850,842],[779,819],[774,650]);
   path('#ded4c4',7,[771,760],[947,758],[977,751]);
   rect(782,664,912,678,'#799466')
 }
});
function fountainsDraw(){
 const eye=camera.position;
 for(let entry of waterSteps){
   const {o,w,a,jet}=entry;if(o.dead||o.falling||abs(eye.x-o.x)>117||abs(eye.z-o.z)>117)continue;
   for(let i=0;i<jet;i++){
     const u=w*((i+.5)/jet-.5),h=o.y+o.h*.5+.071;
     const rise=entry.bronze?.13+.057*abs(sin(i*.596+sim*2.72)):.42+.204*abs(sin(i*.545+sim*3.8));
      const X=o.x+cos(a)*u+sin(a)*(entry.dist||0),Z=o.z-sin(a)*u+cos(a)*(entry.dist||0);
      if(entry.bronze){
         const d2=(eye.x-X)**2+(eye.z-Z)**2+(eye.y-h)**2;
         if(d2>4287)continue;
         const len=d2<181?7:d2<700?5:3,near=(i+2*jet)*1.114+sim*2.337;
         let x=X-.17*sin(a),y=h,z=Z-.17*cos(a);
         const metal=i%3?0x95b2ba:0x9e956d;
         for(let k=1;k<=len;k++){
           const t=k/len,R=-.17+.467*t;
           const px=X+sin(a)*R,pz=Z+cos(a)*R,py=h+3.993*rise*t*(1.-t)-.28*t*t;
           const A=px-x,B=py-y,C=pz-z,l=hypot(A,B,C),thick=.023+.017*t;
           drops.add(trs(m1,(px+x)*.5,(py+y)*.5,(pz+z)*.5,thick,thick*1.128,l+.022,a,-Math.asin(clamp(B/l,-1,1))),k===1||k===len?0xf1cc9b:metal,k===1||sin(2.6*k+near*2.41)>.59?7:4);
           x=px;y=py;z=pz;
           if(k===len&&d2<156&&sin(near)>0)drops.add(trs(m1,x+.041*cos(near*2.6),y+.054+.073*sin(near*1.64),z+.064*sin(near*3.71),.033,.041,.03,a,near,.72),0xadd1d1,7)
         }
         continue
      }
     const vv=[.25,.72,.58][i%3];
     drops.add(trs(m1,X,h+rise*.24,Z,.081,rise*.58,.093),0xc1e2da,6);
     let q=(sim*1.76+vv)%1,r=.69*q+.085;
     drops.add(trs(m1,X+sin(a)*r,h+.267+q*(1.14-1.967*q),Z+cos(a)*r,.083,.167,.089),0xb3e6e5,7)
   }
 }
}
function civicPool(px,pz,rot=0,W=13.7,D=4.92,n=3){
 let group=[];
 for(let i=0;i<n;i++){
   let w=W-i*1.594,d=D-i*1.09,h=i*.365+.342;
   const o=piece(null,'bench',px,h-.175,pz,w,.35,d,0xa17c52,48,0,rot);
   form(o,px,h-.063,pz,w+.078,.164,d+.089,0xc4ac81,48,rot);
   form(o,px,h+.031,pz,w-.185,.079,d-.17,0x599fa7,6,rot);
   for(let j of [-1,1]){
     for(let v=-3;v<=3;v++){
       let x=v*w/7,z=d*.499*j;
       form(o,px+cos(rot)*x+sin(rot)*z,h-.142,pz+cos(rot)*z-sin(rot)*x,.72*w/7,.304,.068,0x9ccfcd,6,rot);
       if(!i)form(o,px+cos(rot)*x+sin(rot)*(z+j*.089),.298,pz+cos(rot)*(z+j*.089)-sin(rot)*x,.139,.083,.098,0xfff4cd,7,rot)
     }
   }
   if(i===n-1)waterSteps.push({o,a:rot,w,jet:9});
   group.push(o)
 }
 return group
}
function clockSquare(){
 const [x,z]=clockSite;
 
 for(let j of [-1,1]){
   const v=z+j*22.83;
   for(let i=-1;i<=1;i++){
     const zz=v+i*6.166;
     const p=piece(null,'bench',x+31.2,.231,zz,3.16,.452,5.716,0x998570,48);
     form(p,x+31.2,.472,zz,3.31,.152,5.89,0xc6b295,48);
     form(p,x+31.2,.576,zz,3.093,.124,5.75,0x4a682d,52);
     for(let k=-1;k<=1;k++){
       form(p,x+30.421,.806,zz+k*1.59,.901,.547,1.461,k===0?0xde746c:0x87a047,52,.05,0,.132,1,1,.994,greens)
     }
     compactTree(x+31.3,zz,1.114+.07*i,1+i+(j===1?4:0))
   }
   for(let i of [-1,1])parkBench(x+29,v+5.62*i,-HPI);
   for(let i=0;i<2;i++){
      const px=x+13.641*j+i*4.603;
      compactTree(px,z+52.31,1.186,6+i);
      parkBench(px,z+50.213,PI)
   }
   const o=piece(null,'pole',x+j*6.21,3.02,z+26.07,.174,6.05,.179,0x413b39,4);
   for(let i of [-1,1]){
      form(o,o.x+i*.401,6.13,o.z,.92,.124,.19,0x414047,4);
      form(o,o.x+i*.821,5.816,o.z,.473,.61,.274,0xfbe5b8,7);
      form(o,o.x+i*.821,5.521,o.z,.54,.112,.29,0x302e2a,4)
   }
   lamps.push({o,x:o.x,y:5.91,z:o.z})
 }
 kioskSign(42,729,781,6.22,HPI,341);
 stripTrees(42,533,657,722,657,8.342,1.27,5);
 stripTrees(42,529,674,530,833,12.514,1.23,5);
 kioskSign(42,696,840,5.82,0,347);
 RoyalEnsemble.build();
 for(let [u,v,w,d,a] of [[644,826,30,14,0],[588,760,42,13,1],[704,826,29.5,15,0],[706,684,33.2,14.6,2]]){
   pavilionAt(42,u,v,w,d,12.7,'皇庭里 · 商业街',{floors:3,rot:.01,retail:2,skin:67,frame:0xc6af98,side:a,sign:347,trim:2,dense:2,roof:false})
 }
 for(let i=0;i<6;i++){
   let [X,Z]=gp(42,651+14.4*i,839);
   const o=piece(null,'trim',X,2.812,Z,9.74,.364,3.02,0x485359,4);
   for(let j of [-1,1]){
      form(o,X+j*4.46,1.352,Z,.168,2.709,.167,0x887763,4);
      form(o,X+j*4.58,2.551,Z,.092,.073,2.906,0xffca8a,7)
   }
 }
 metroHeadquarters()
}
