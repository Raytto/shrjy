 // Electronic Science and Technology, west (Qingshuihe) and east
 // (Shahe). Local offsets use the city coordinate grid.
 const sitesHere=[],hiddenLots=new Set([
   'l65.-462.4n','l65.-463.04','l66.-464.0q','l66.-464.3w','l73.-473.5e','l77.-457.41',
   'l-441.-698','l-441.-697','l-440.-697','l-415.-738','l-411.-734','l-409.-734',
   'l-409.-733','l-416.-722','l-415.-723','l-414.-721','l-457.-708','l-454.-707',
   'l-454.-706','l-454.-705','l-453.-704','l-447.-701','l-423.-747','l-423.-746',
   'l-423.-745',
   // Footprints intersecting the gym apron, running track or court lines.
   // Keep the outside streets and the original seed stream unchanged.
   'l-438.-697','l-417.-710','l-416.-711','l-413.-713','l-412.-714','l-412.-713',
   'l-411.-713','l-410.-714','l-410.-713','l-414.-726','l-412.-726','l-412.-725',
   'l-412.-724','l-412.-720','l-411.-720','l-411.-717','l-410.-721'
 ]);
 function replaced(key){return hiddenLots.has(key)}
 function campus(border,track,ponds=[]){
   const s=model,fields=[];
   s.infill=true;
   s.uestc={border,track,ponds,fields,walks:new Map()};
   s.detailReserve=(x,z,r)=>{
     const u=(x-s.x)*s.c+(z-s.z)*s.t,v=(z-s.z)*s.c-(x-s.x)*s.t;
     for(const [a,b,c,t,w,d] of fields)
       if(abs((u-a)*c+(v-b)*t)<w+r&&abs((v-b)*c-(u-a)*t)<d+r)return true;
     return false
   };
   sitesHere.push(s)
 }
 // Cartography follows the *split* walks. Neither the line behind a
 // missing span nor a pre-trimmed shoreline reappears on the radar.
 function inkWalk(line,w){
   if(typeof Path2D==='undefined'||line.length<2)return;
   const layer=model.uestc.walks;
   const width=w<4?2.84:w<8?5.86:9.82;
   if(!layer.has(width))layer.set(width,new Path2D());
   const p=layer.get(width);p.moveTo(...line[0]);
   for(let i=1;i<line.length;i++)p.lineTo(...line[i])
 }
 function ballField(x,z,w,d,a=0){model.uestc.fields.push([x,z,cos(a),sin(a),w*.5,d*.5])}
 function* sections(){
   for(const build of [qingshui,shahe]){
     yield* build();
     const ink=model.uestc.ink=model.hit.filter(o=>o.parcel&&o.w*o.d>5&&o.top-o.base>=2.1&&!o.roof);
     if(model.avenue===83){
       // Open dormitories have no solid core. Use the envelope of each
       // wing instead of enlarging individual balcony rails on the map.
       for(const {x,z,w,d,a,owner} of dormitories)
         ink.push({x,z,w:w/2,d:d/2,c:cos(a),t:sin(a),parcel:owner.parcel});
       for(const {u,v,w,d,a,support} of CDData.qDecks.concat(CDData.campusSpans))
         ink.push({x:u,z:v,w:w/2,d:d/2,c:cos(a),t:sin(a),parcel:support})
     }
     yield
   }
 }
 function drawMap(g,x,z,rx,rz,alpha){
   if(alpha<=0)return;
   for(const site of sitesHere){
     if(abs(x-site.x)>rx+site.rx||abs(z-site.z)>rz+site.rz)continue;
     const {border,ponds,ink,track}=site.uestc;
     g.save();g.globalAlpha*=alpha;g.translate(site.x,site.z);g.rotate(site.angle);
     g.beginPath();for(const p of border)g.lineTo(...p);g.closePath();
     g.fillStyle='rgba(89,145,89,.42)';g.fill();g.lineWidth=1.2;g.strokeStyle='#77bd90';g.stroke();
     for(const [w,p] of site.uestc.walks){
       g.lineWidth=w;g.lineJoin=g.lineCap='round';
       g.strokeStyle=w>=8?'#a7ad8c':w>4?'#7c9986':'#5e806b';g.stroke(p)
     }
     for(const [x,z,c,t,w,d] of site.uestc.fields){
       g.save();g.translate(x,z);g.rotate(atan2(t,c));
       g.fillStyle='#529574';g.fillRect(-w,-d,w*2,d*2);g.restore()
     }
     for(const {pts,shape} of ponds){
       g.beginPath();let ofs=0;
       for(const n of shape){
         g.moveTo(...pts[ofs]);for(let j=1;j<n;j++)g.lineTo(...pts[ofs+j]);g.closePath();ofs+=n
       }
       g.fillStyle='#478ba5';g.fill('evenodd')
     }
     g.fillStyle='#b9c8c8';
     for(const o of ink){
       if(o.parcel.down)continue;
       g.save();g.translate(o.x,o.z);g.rotate(atan2(o.t,o.c));
       if(o.round){g.beginPath();g.arc(0,0,o.w,0,twice);g.fill()}
       else g.fillRect(-o.w,-o.d,2*o.w,2*o.d);
       g.restore()
     }
     const [u,v,a,r,l,n]=track;
     g.translate(u,v);g.rotate(a);g.beginPath();
     g.arc(0,-l,r+4,PI,twice);g.arc(0,l,r+4,0,PI);g.closePath();
     g.fillStyle='#529968';g.fill();g.lineWidth=1.18*n;
     g.strokeStyle='#b35d48';g.stroke();g.restore()
   }
 }
 // Endpoints coincide exactly with the surveyed road graph. All intermediate
 // vertices are in campus coordinates, including junctions shared by paths.
 function walkLinks(){
   const routes=[];
   for(const s of sitesHere){
     const add=(...lines)=>{
       for(const line of lines)routes.push(line.map(([u,v,y])=>y===undefined?[s.x+s.c*u-s.t*v,s.z+s.t*u+s.c*v,0]:[u,v,y]))
     };
     if(s.avenue===83)add(
       [[-14357.8,-22337.6,0],[-6.79,355.76],[-7,344],[-7,323],[-5,181],[8.5,155],[11.5,127],[8.5,104],[1,87],[-1.5,74]],
       [[1,87],[99,86],[99,53],[99,26],[97,-4],[97,-87],[97,-125],[97,-316],[97,-389],[97,-451],[97,-526],[91,-548],[58,-581]],
       [[1,87],[-99,86],[-99,53],[-99,26],[-99,-4],[-99,-87],[-4,-87],[97,-87]],
       [[-99,-4],[-44,-4],[-4,-4],[36,-4],[97,-4]],
       [[-44,-4],[-44,-68],[-4,-68],[36,-68],[36,-4]],
       [[-4,-68],[-4,-87]], [[-4,-4],[-4,15]],
       [[97,-389],[-4,-389],[-78,-389]],
       [[-4,-389],[-4,-312],[-43,-312],[-120,-312],[-168,-312]],
       [[97,-389],[128,-389],[137,-427],[139,-449]],
       [[99,86],[158,86],[216,108],[267,104],[287,97]],
       [[158,86],[154,236],[187,270],[242,261],[339,231],[393,168],[427,115],[505,112],[537,97],[530,45]],
      [[339,231],[337,162]],...innerPaths,
      [[-14201.9,-23587.9,0],[-619,-725]]
     );
     else add(
       [[2466.7,-14585.4,0],[-7.59,116.59],[-8,105],[-8,92],[0,59.32],[0,43.9]],
       [[0,59.32],[131,59.32],[131,0],[131,-76],[131,-141.5]],
       [[0,59.32],[-131,59.32],[-131,0],[-131,-76],[-131,-141.5],[-131,-226],[-109,-226],[-33,-226],[-33,-360]],
       [[-170,0],[-131,0]],[[-59,0],[0,0],[59,0]],
       [[-131,-76],[-59,-76],[0,-76],[59,-76],[131,-76],[251,-76]],
       [[-59,0],[-59,-76],[-59,-89]],[[59,0],[59,-76],[59,-89]],
       [[0,0],[0,-38],[0,-76],[0,-141.5]], [[-131,-141.5],[0,-141.5],[131,-141.5]]
     )
   }
   return routes
 }
