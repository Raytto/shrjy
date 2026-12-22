 // Qingyang school parcels, in east / south metres. OSM data ©
 // OpenStreetMap contributors, ODbL 1.0. Keep both shops in place.
 // These IDs do not overlap address IDs. Keep the old survey byte stream
 // intact — the order still determines the keys of all the adjoining lots.
 const replaces=new Set([
   'l-69.-407.0w','l-69.-406.52','l-68.-405.0l','l-68.-405.3a','l-67.-405.1n',
   'l-53.-390.1d','l-53.-388.0t','l-52.-386.43','l-52.-387.59','l-52.-382.08',
   'l-51.-388.6c','l-50.-382.3s','l-50.-388.2m','l-49.-387.5k','l-48.-386.2h','l-47.-385.2g'
 ]);
 const replaced=key=>replaces.has(key)||park.parkReplaced(key)||wen.wenLots.has(key)||extras.some(area=>area.replaced(key)),campuses=[];
 const jade=0x285749,ochre=0xeba445,ivory=0xf1ede2,brick=0x9b3e32,
       sandstone=0xdebaac,iron=0x343e44,grey=0x908c84,warm=0xc7c2b8;
 function* schoolSteps(){
   for(const campus of [wenmiao,shuhua]){
     yield* campus();
     // Top view follows destruction and repair even while detail is culled.
     // The red gate has only thin side walls and a broad, shallow roof.
     // Include its roof projection without filling the opening in physics.
     model.school.ink=model.hit.filter(o=>o.parcel&&
       (o.top-o.base>2.2&&(o.w*o.d>1.6||o.parcel.fence)||o.base>=6&&o.top-o.base>1&&o.w*o.d>12||o===model.school.bridge));
     campuses.push(model);yield
   }
   yield* wenmiaoShops()
 }
 function drawMap(g,x,z,rx,rz,alpha){
   if(alpha<=0)return;
   for(const s of campuses){
     if(abs(x-s.x)>rx+s.rx||abs(z-s.z)>rz+s.rz)continue;
     const {border,track,ink}=s.school;
     g.save();g.globalAlpha*=alpha;g.translate(s.x,s.z);g.rotate(s.angle);
     g.beginPath();
     for(const [u,v] of border)g.lineTo(u,v);
     g.closePath();g.lineWidth=.96;g.strokeStyle='#86c4a4';g.stroke();
     g.fillStyle='rgba(64,132,90,.43)';g.fill();
     g.fillStyle='#9bb3bf';
     for(const o of ink)if(!o.parcel.down){
       g.save();g.translate(o.x,o.z);g.rotate(atan2(o.t,o.c));
       g.fillRect(-o.w,-o.d,2*o.w,2*o.d);g.restore()
     }
     const [u,v,r,l,angle,n,stride,tone]=track;
     g.translate(u,v);g.rotate(angle);g.beginPath();
     g.arc(0,-l,r,PI,twice);g.arc(0,l,r,0,PI);g.closePath();
     g.fillStyle='#4d9e8d';g.fill();g.lineWidth=n*stride;
     g.strokeStyle='#'+tone.toString(16).padStart(6,'0');g.stroke();
     g.restore()
   }
 }
 // A patch in the local XZ plane and a detail in a local facade plane.
 function patch(x,z,w,d,y,tint,m=0,a=0){
   const c=cos(a)*w/2,s=sin(a)*w/2,u=sin(a)*d/2,v=cos(a)*d/2;
   quad([x-c+u,y,z-s-v],[x-c-u,y,z-s+v],[x+c-u,y,z+s+v],[x+c+u,y,z+s-v],tint,m)
 }
 function trim(x,z,w,y,h,tint,m=0,a=0){
   const u=cos(a)*w/2,v=sin(a)*w/2;
   quad([x-u,y,z-v],[x+u,y,z+v],[x+u,y+h,z+v],[x-u,y+h,z-v],tint,m)
 }
 // Walls stop at the surveyed street openings. Divide long spans to keep
 // their broad-phase bounds local even along Wenweng Road's diagonal.
 function fence(points,h=2.3,c=ivory,clay=jade,extra){
   // Reserve the 40s and above so adding a wall never reassigns a building.
   // Short returns at the gates belong to the adjacent panel run.
   const runs=[],short=[];
   for(let i=1;i<points.length;i++){
     const [x,z]=points[i-1],[X,Z]=points[i],dx=X-x,dz=Z-z;
     const d=hypot(dx,dz),count=ceil(d/32);
     for(let j=0;j<count;j++){
       const part=[x+dx*j/count,z+dz*j/count,dx/count,dz/count];
       if(d<10)(runs.at(-1)||short).push(part);
       else runs.push([...short.splice(0),part])
     }
   }
   for(let i=0;i<runs.length;i++){
     const seq=model.school.wall=(model.school.wall||39)+1,key='a'+(model.avenue*100+seq);
     section(()=>{
       for(const [x,z,dx,dz] of runs[i]){
         const a=atan2(dz,dx),d=hypot(dx,dz),n=d<10?1:max(4,ceil(d/5.3)),w=d/n;
         for(let j=0;j<n;j++){
           const u=x+dx*(j+.5)/n,v=z+dz*(j+.5)/n;
           block(u,v,w,.37,0,h,c,0,a);
           block(u,v,w,.57,h,h+.17,clay,shingle,a);
           fine(()=>{
             box(u,v,w,.44,.03,.42,grey,0,a);
             box(x+dx*j/n,z+dz*j/n,.53,.53,.03,h+.21,c,0,a)
           })
         }
       }
       extra?.(i)
     },key);
     const lot=plots.get(key).lots[0];lot.limit=7;lot.fence=true
   }
 }
 // Split crowns keep the arcade visible between the branches. The main
 // and secondary lobes share the body and destruction span of one tree.
 function shadeTree(x,z,h){
   const first=target.i.length,r=h*.233;
   drum(x,z,0,1.21,.207,.171,0xe6dfca,0,7,1,false);
   drum(x,z,1.21,h*.66,.172,.086,0x6d5442,0,7,1,false);
   for(let i=0;i<4;i++){
     const a=2.08*i+x*7.83+z,u=x+(i===3?0:r*.73*cos(a)),v=z+(i===3?0:r*.73*sin(a));
     const y=h*(.57+.054*i),R=r*(.81+.14*sin(x+i));
     rod([x,h*.34,z],[u,y,v],.083,0x6b5041,0,4);
     drum(u,v,y-.49*R,y,R*.52,R,i%2?0x224d35:0x335d38,0,7,1,true);
     drum(u,v,y,y+.69*R,R,R*.67,i%2?0x4f8045:0x477440,0,7,1,false);
     drum(u,v,y+.69*R,y+.91*R,R*.67,.08,0x779d56,0,7,1,false)
   }
   if(typeof CityProps==='undefined')return diskHit(x,z,.197,0,h*.57);
   const [X,Z]=world(x,z);
   CityProps.tag(target,first,'tree',X,0,Z,.39,h*.57,0x4e783e,CityProps.crown(X,h*.69,Z,r*1.4,h*.52,0x4e783e))
 }
 function garden(x,z,w,d,n,h=8,along=false){
   box(x,z,w,d,.049,.19,warm,paver);
   box(x,z,w-.31,d-.31,.19,.24,0x62924e,grass);
   for(let i=0;i<n;i++){
     const s=(i+.5)/n-.5,u=x+(along?sin(i)*.27:w*s),v=z+(along?d*s:cos(i)*.37);
     (n<=3?shadeTree:tree)(u,v,h*(1+.17*sin(x+z+i*5)));
   }
   fine(()=>{
     const tone=[0x47804b,0x76a04b,0x356340,0x68934c];
     for(let j=0;j<n*2;j++){
       const t=(j+.5)/(2*n)-.5,u=x+(along?w*.21:w*t),v=z+(along?d*t:d*.21);
       const r=.54+.31*abs(sin(t*15));
       drum(u,v,.19,.54,r*.88,r,tone[j%4],grass,6,1,false);
       drum(u,v,.54,.89,r,r*.63,tone[(j+1)%4],grass,6)
     }
   })
 }
 // A clear arcade in front of the classroom wall. The repeated bays, AC
 // units and window glazing are expressed in the wing's own coordinate frame.
 // Changing the orientation rotates the gallery, posts and contact together.
 function wing(x,z,w,d,levels,a=0,opt={}){
   const {rise=3.65,gallery=0,hall=0,tiles=ivory,rail=ivory,posts=sandstone,
          cap=jade,mullion=iron,openRail=false,shutters=false,crest=0}=opt;
   const c=cos(a),s=sin(a),height=levels*rise,bays=max(2,round(w/3.85)),pitch=w/bays;
   const pos=(u,v)=>[x+c*u-s*v,z+s*u+c*v];
   function strip(u,v,l,y,h,color,m=0){trim(...pos(u,v),l,y,h,color,m,a)}
   function beam(u,v,l,t,y,Y,color,m=0){box(...pos(u,v),l,t,y,Y,color,m,a)}
   const e=d/2-gallery;
   let opening;
   if(opt.shuttle)opening=shuttleGallery(opt.shuttle,{pos,a,w,d,levels,gallery,rise,pitch,bays});
   else if(opt.court||opt.classes)classWing(x,z,w,d,levels,a,gallery,rise,hall,opt.classes);
   else if(hall>0){
     for(const side of [-1,1])block(...pos(side*(w+hall)/4,-gallery/2),(w-hall)/2,d-gallery,0,rise,tiles,0,a);
     block(...pos(0,-gallery/2),w,d-gallery,rise,height,tiles,0,a)
   }else block(...pos(0,-gallery/2),w,d-gallery,0,height,tiles,0,a);
   if(opt.classes)shuGallery(x,z,w,d,levels,a,gallery,rise,opt);
   else if(opt.court) courtWing(x,z,w,d,levels,a,gallery,rise);
   else if(gallery&&!opening){
     block(...pos(0,(d-gallery)/2),w,gallery,0,.17,warm,paver,a);
     // A single overhead contact covers the inaccessible upper corridors.
     hit(...pos(0,(d-gallery)/2),w,gallery,rise-.21,height,a);
     for(let k=0;k<=bays;k++){
       const u=k===0?-w/2+.22:k===bays?w/2-.22:k*pitch-w/2;
       if(hall&&abs(u)<hall*.5)continue;
       const p=pos(u,d/2-.36);
       block(...p,.39,.42,0,rise,posts,0,a);
       beam(u,d/2-.36,.31,.34,rise,height,rail);
       fine(()=>{
         beam(u,d/2-.36,.5,.52,.08,.61,grey);
         if(openRail){
           for(let j=0;j<18;j++)strip(u,d/2-.137,.38,.68+j*.157,.008,0x958b83);
           for(let j=-1;j<=1;j++)strip(u+j*.124,d/2-.137,.008,.63,2.77,0x9a8f89)
         }
       })
     }
     for(let k=1;k<levels;k++){
       const y=k*rise;
       beam(0,(d-gallery)/2,w+.08,gallery+.13,y-.21,y+.06,rail);
       beam(0,d/2,w,.18,y,y+(openRail?.32:1.04),rail);
       fine(()=>{
         if(openRail){
           beam(0,d/2,w,.073,y+.99,y+1.07,iron);
           strip(0,d/2,w,y+.41,.063,iron);
           const n=ceil(w/.19);
           for(let j=0;j<n;j++)strip((j/n-.5)*w,d/2,.031,y+.3,.7,iron)
         }else{
           beam(0,d/2,w,.245,y+1.01,y+1.12,warm);
           strip(0,d/2+.1,w,y+.18,.11,0xbfb7a9)
         }
       })
     }
   }
   // Four separate parapets surround a recessed roof. There is no second
   // sheet a centimetre above the slab to flicker in the aerial camera.
   const roof=height+.31+crest;
   if(!opening){
     block(x,z,w+.44,d+.49,height-.11,roof,0x9b9c91,0,a);
     for(const b of [-1,1]){
       block(...pos(0,b*(d-.20)*.5),w+.2,.43,roof,roof+.29,cap,shingle,a);
       block(...pos(b*(w-.215)*.5,0),.415,d-.63,roof,roof+.29,cap,shingle,a)
     }
   }
   for(let k=0;k<levels;k++)for(const side of [-1,1]){
     if((opt.court||opt.classes)&&side>0)continue;
     const y=k*rise,v=side<0?-d/2:e;
     for(let i=0;i<bays;i++){
       const u=(i+.5)*pitch-w/2,halfWidth=pitch*.362;
       if(opening?.(i,k,side)||k===0&&abs(u)<hall*.5+halfWidth)continue;
       const door=gallery&&side>0&&i%4===0,base=y+(door?.2:.96),H=y+rise-.51-base;
       const frame=2*halfWidth;
       const surface=opt.court?0x4e5d62:door?0x485057:0x627a83;
       strip(u,v+side*.045,frame,base,H,surface,pane);
       fine(()=>{
         if(opt.court){
           // Front wall returns reveal the depth of the glazing behind them.
           const V=v+side*.14;
           for(const b of [-1,1])beam(u+b*(halfWidth+.053),V,.125,.277,base,base+H,0x5f554c);
           beam(u,V,frame+.24,.27,base+H-.033,base+H+.105,0x777165);
           if(i%3!==1)beam(u+halfWidth*.51,V,.091,.132,base,base+H,0x784f44)
         }
         strip(u,v+side*.068,frame+.1,base+H*.734,.085,mullion);
         for(let j=-1;j<=1;j++)
           strip(u+halfWidth*j,v+side*.071,.085,base,H,mullion);
         beam(u,v+side*.08,frame+.21,.21,base-.11,base+.02,warm);
         if(!door&&shutters&&i%3===1){
           const X=u+pitch*.37;
           beam(X,v+side*.27,.85,.47,y+.44,y+1.1,ivory);
           for(let j=0;j<4;j++)strip(X,v+side*.51,.65,y+.57+j*.112,.052,grey)
         }
       })
     }
     fine(()=>{if(k&&!(gallery&&side>0))beam(0,v,w,.17,y-.11,y+.13,rail)})
   }
   fine(()=>{
     for(const b of [-1,1]){
       const U=b*(w*.5-.67);
       beam(U,-d/2-.135,.16,.2,0,roof+.29,rail);
       for(let j=0;j<levels;j++)beam(U,-d/2-.13,.23,.25,j*rise+.53,j*rise+.61,grey)
     }
   })
 }
