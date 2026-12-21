 // North Station, Renmin South–Tianfu corridor and historic walks.
 // Dimensions use east and south metres. Source map in tests/secondring.md.
 // Only remove the decoded non-shop lots that overlap the rebuilt footprints.
 const gone=new Set([
   // 92
   'l15.86.6x',
   // 93
   'l16.363.4x','l18.364.4y',
   // 94
   'l98.526.35','l99.527.6f',
   // 95
   'l-7.-539.50','l0.-539.0y','l-14.-539.72',
   // 96
   'l116.-308.57','l118.-310.19',
   // 97
   'l-146.-412.37','l-146.-411.6a','l-145.-412.5u','l-145.-411.5l','l-145.-413.56','l-144.-413.0s','l-143.-414.2b','l-143.-416.3e','l-142.-412.0r','l-140.-412.3c','l-140.-411.68','l-140.-410.2b','l-140.-407.40','l-143.-413.4z',
   // 98
   'l-79.-359.1e','l-79.-361.59','l-79.-360.2n','l-79.-363.5q','l-79.-361.41','l-79.-363.4p','l-78.-361.18','l-78.-362.62','l-78.-364.0k','l-78.-360.56','l-78.-363.1k','l-78.-361.17','l-77.-363.5x','l-75.-361.1t','l-75.-362.38','l-75.-363.6a','l-75.-363.07','l-75.-364.41','l-76.-365.52','l-75.-365.00','l-78.-359.50',
   // 99
   'l-62.-420.0o','l-62.-420.3y','l-70.-428.28','l-70.-424.5e','l-69.-428.6i','l-68.-425.5u','l-68.-426.1j','l-68.-424.2w','l-68.-427.3g','l-68.-425.4h','l-67.-424.72','l-67.-426.67','l-66.-422.25','l-66.-426.21','l-66.-424.35','l-65.-423.6f','l-65.-426.6r','l-65.-423.3n','l-64.-425.6s','l-63.-422.52','l-63.-424.05','l-62.-422.0c',
 ]);
 const walks=[],{patch,trim,shadeTree,roofShape,tileRoof}=schools;
 function replaced(key){return gone.has(key)}
 function* sections(){
   for(const create of [financialPlaza,fintech,exchangeHall,wanDa,oppo,cccc,supercomputer,chengduStation,icc,duFu,wuhou,kuanzhai]){
     yield* create();
     const s=model;
     s.plan=s.hit.filter(o=>o.parcel&&o.w*o.d>2.9&&(o.top-o.base>2.1||o.base>2&&o.top-o.base>.25));
     walks.push(s);yield
   }
 }
 function zone(id,name,x,z,w,d,a,h,near=520,far=2550){
   place(id,name,x,z,w,d,a,h,near,far);
   // No blanket reservation over pre-existing roads, shop or dwelling keys.
   model.infill=true;model.gardens=[];
 }
 function entry(short,hint,u,v,frame,pitch,aliases=[],opts={}){
   mark(opts.id??model.avenue-1,opts.name||model.name,short,hint,opts.h||model.h*.49,u,v,frame,pitch,opts.y||0,opts.x||0,opts.z||0);
   const d=marks.at(-1);d.avenue=true;d.aliases=aliases;
   if(opts.yaw!=null)d.yaw=model.angle+opts.yaw
 }
 function drawMap(g,x,z,rx,rz,alpha){
   if(alpha<=0)return;
   for(const s of walks){
     if(abs(s.x-x)>s.rx+rx||abs(s.z-z)>s.rz+rz)continue;
     g.save();g.globalAlpha*=alpha;g.translate(s.x,s.z);g.rotate(s.angle);
     for(const [x,z,w,d,c,r] of s.gardens){
       g.fillStyle=c;
       if(r){g.save();g.translate(x,z);g.rotate(r);g.fillRect(-w/2,-d/2,w,d);g.restore()}
       else g.fillRect(x-w/2,z-d/2,w,d)
     }
     g.fillStyle=s.avenue>=97?'#bc9681':'#93acbf';
     for(const o of s.plan)if(!o.parcel.down){
       if(abs(o.t)<.001)g.fillRect(o.x-o.w,o.z-o.d,2*o.w,2*o.d);
       else{
         g.save();g.translate(o.x,o.z);g.rotate(atan2(o.t,o.c));
         g.fillRect(-o.w,-o.d,2*o.w,2*o.d);g.restore()
       }
     }
     g.restore()
   }
 }
 const pale=0xe4d9c4,basalt=0x424953,pine=0x426e49,coral=0xb95636,
       cobalt=0x47667d,copper=0xb8814c,sand=0xd4cabe,ice=0xafc5cc;
 function pad(x,z,w,d,tint=sand,kind=paver,y=.054,a=0){
   patch(x,z,w,d,y,tint,kind,a);
   model.gardens.push([x,z,w,d,kind===grass?'#7eb882':kind===water?'#66a7b9':'#c3bbaa',a])
 }
 function lineTrees(x,z,X,Z,n,h=8,large=false){
   for(let i=0;i<n;i++){
     const t=(i+.5)/n;
     (large?shadeTree:tree)(x+(X-x)*t,z+(Z-z)*t,h*(1+.12*sin(x+z+10*i)))
   }
 }
 // All upper solids, detail panels and piers are inside a single parcel.
 // These are fixed-profile mullions, not extra wall cuts.
 function fins(x,z,w,d,y,h,n,color=silver,depth=.24){
   for(const s of [-1,1]){
     for(let j=0;j<=n;j++){
       const t=j/n-.5;
       box(x+t*w,z+s*(d*.5+.08),.21,depth,y,h,color);
       box(x+s*(w*.5+.08),z+d*t,depth,.21,y,h,color)
     }
   }
 }
 function cap(x,z,w,d,y,c=carbon){
   block(x,z,w,d,y,y+.49,c);
   box(x,z,w+.17,d+.17,y-.22,y+.015,lamp,whiteLight);
   fine(()=>{
     for(const k of [-1,1]){
       box(x+k*w*.27,z,w*.263,d*.25,y+.49,y+1.008,0x60737a);
       for(let i=-2;i<=2;i++)box(x+k*w*.27,z+d*i*.046,w*.236,.27,y+1,y+1.11,silver)
     }
   })
 }
 function porch(x,z,w,y,h,a=0,depth=4.2){
   const c=cos(a),s=sin(a);
   block(x,z,w,depth,y+h-.27,y+h,toneStone,0,a);
   box(x,z,w+.06,depth+.06,y+h-.35,y+h-.27,0xffd79e,light,a);
   for(const k of [-1,1])block(x+k*c*(w/2-.62)-s*(depth*.5-.66),z+k*s*(w/2-.62)+c*(depth*.5-.66),.55,.55,y,y+h-.26,basalt,bronze,a)
 }
 const toneStone=0xbebdb7;
 // Open doorway facing +Z, rotated together with the other walls.
 function frontDoor(x,z,w,h,a=0,door=6,c=glass,lo=0){
   const l=(w-door)/2,u=(w+door)/4,capY=lo+min(5.3,(h-lo)*.72);
   for(const k of [-1,1]){
     block(x+k*u*cos(a),z+k*u*sin(a),l,.3,lo,h,c,mirrorGlass,a);
     box(x+k*door*.5*cos(a),z+k*door*.5*sin(a),.28,.51,lo,capY,copper,bronze,a)
   }
   block(x,z,door,.3,capY,h,c,mirrorGlass,a)
 }
 // Level changes are short enough for the walking capsule in both directions.
 function stair(x,z,w,n,base,rise,run,a=0,paint=0xaca69a){
   const c=cos(a),s=sin(a);
   for(let j=0;j<n;j++){
     const t=(n/2-j-.5)*run,y=base+rise*(j+1);
     block(x-s*t,z+c*t,w,run+.01,max(base,y-rise-.19),y,paint,paver,a);
     fine(()=>patch(x-s*(t+run*.43),z+c*(t+run*.43),w,.042,y+.008,0xe7dfcc,0,a))
   }
 }
