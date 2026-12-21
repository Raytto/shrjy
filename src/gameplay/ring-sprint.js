// Shared ground-level signup south of Rennan. The grid is on the requested
// carriageway above it. Never funnel five cars through a one-lane slip road.
// Directed deck spans © OpenStreetMap contributors, ODbL 1.0. The game roads
// include reprofiling at flyovers, so follow CDRoads, not the raw GPS line.
const RingSprint=(()=>{
 const signup={x:-810,z:-8736,y:0,a:0,r:14};
 const title='二环街头赛';
 const pair=[];
 const specs=[
   ['ringse','二环东南段','人南立交　→　双桥子　→　万年场',37,
     [90935,99347,99663,99483,99530,99883,100269,100201,107838,107593,107815,
      108115,108041,108109,107764,108409,108470,108573,108763]],
   ['ringsw','二环西南段','人南立交　→　永丰立交　→　光华村',129,
     [90967,95711,94906,95145,95172,95041,91139]]
 ];
 // The two mainline lengths average 27,824.41 m. Each timed run starts
 // 18 m into its guide. Trim the last deck segment, not the last gate.
 const metres=6956;
 function path(start,spans){
   const raw=[];
   let left=metres+18;
   for(const index of spans){
     const list=CDRoads.segments,road=list[index].r;
     for(let i=index;list[i]?.r===road;i++){
       const s=list[i];
       if(s.k!==1||s.r.name!=='二环高架路'||!s.r.oneway||s.r.link)throw Error('Ring deck changed at '+index);
       const point=u=>({x:s.a[0]+s.co*u,z:s.a[1]+s.si*u,y:s.y+s.dy*u/s.len});
       if(!raw.length)raw.push(point(start));
       else if(blip(raw.at(-1),point(0))>.05||abs(raw.at(-1).y-s.y)>.05)throw Error('Broken ring at '+index);
       const d=min(s.len-start,left);
       raw.push(point(start+d));start=0;
       left-=d;if(left<.001)return raw
     }
   }
   throw Error('Short ring route')
 }
 function mount(make,courses){
   if(pair.length){courses.push(...pair);return}
   for(const [id,name,caption,start,spans] of specs){
     make(id,name,caption,path(start,spans),false,true);
     const q=courses.at(-1);
     q.signup=signup;q.stageId=specs[0][0];q.label=title;
     pair.push(q)
   }
 }
 function pin(){
   if(!pair.length||districts[pair[0].pin]?.ringSprint)return;
   const {x,z}=signup,id=districts.length;
   // The usual terrainDeck(x,z) returns the highway overhead. Keep the
   // walk-in point at street level beside the loaner, clear of the columns.
   districts.push({id,activity:true,ringSprint:true,cityLandmark:true,name:title+' · 人南立交',short:title,
     x,z,a:x,b:z+6,h:1.46,feet:.046,side:1,u:invU(x),v:invV(z),
     shot:[x+7,z+21,4.9,x,z,2,53],aliases:['二环路','二环高架','天府大道','人南立交','二环东南段','二环西南段','街头赛车'],
     hint:'到人南立交桥下南侧报名，选东南段或西南段。比赛期间正常通车。'});
   for(const q of pair)q.pin=id
 }
 function park(){
   const {x,y,z}=signup;
   const m=civilian(x+3.4,z+1.4);
   Object.assign(m,{y,a:-.62,heading:-.62,name:'发车员',palette:0xffb32a,wait:Infinity,wave:Infinity,variant:2,guest:true});
   for(const q of pair)q.starter=m;
   const c=addCar(x-2.05,z+6,0,0x1ccede,2,false,false);
   c.y=y;c.stageCar=pair[0].id
 }
 function pick(id){return pair.find(q=>q.id===id)}
 function switcher(id,button){
   if(pair.length!==2)return '';
   // Both previews share one north-up scale so the two bends line up at
   // the bridge. West is on the left, east on the right, as on the map.
   const xy=p=>[round(34+(p.x-signup.x)*.006),round(31+(p.z-signup.z)*.006)];
   for(const q of pair)if(!q.preview){
     let path='M34 31';
     for(let s=0;s<q.length;s+=130)path+='L'+xy(q.at(s));
     q.preview=path+'L'+xy(q.at(q.length))
   }
   return '<div class="cupButtons ringDirections">'+[pair[1],pair[0]].map(q=>{
     const [x,y]=xy(q.at(q.length));
     const route='<svg viewBox="0 0 68 36" fill="none" aria-hidden="true">'+
       '<path d="'+pair[0].preview+pair[1].preview+'" stroke="currentColor" stroke-width="2.2" opacity=".26"/>'+
       '<path d="'+q.preview+'" stroke="currentColor" stroke-width="3.1" stroke-linejoin="round"/>'+
       '<circle cx="34" cy="31" r="3.4" fill="#fff"/><circle cx="'+x+'" cy="'+y+'" r="3.4" fill="#ff9d4c"/></svg>';
     return button(q.id,route+'<span>'+q.name+'</span>',q.id===id?'picked':'')
   }).join('')+'</div>'
 }
 // Each ordinary vehicle follows its own path. Plan the next lane against
 // real chassis positions and closing speeds, including a car on a slip
 // road only if its deck meets ours. Keep the outer line inside the
 // short bridge narrowing at Shuangqiaozi.
 function pass(r,p,cars){
   if(p.scan>r.time)return;
   p.scan=r.time+.12;
   const q=r.course,c=p.car,here=q.at(p.s),v=abs(c.sp);
   const co=cos(here.a),si=sin(here.a);
   const lateral=(c.x-here.x)*co+(c.z-here.z)*si;
   const old=p.ringLane??Math.sign(p.lane)*3.33;
   let choice=old,best=-Infinity,cap=Infinity;
   const nearby=[];
   for(const b of cars){
     if(b===c||b.dead||b.cupDone||b.cupWaiting||abs(b.x-c.x)>76||abs(b.z-c.z)>76)continue;
     const ds=(b.x-c.x)*si-(b.z-c.z)*co;
     if(ds< -16||ds>72)continue;
     const at=q.at(p.s+ds);
     if(abs(b.y-at.y)>2.6)continue;
     const d=(b.x-at.x)*cos(at.a)+(b.z-at.z)*sin(at.a);
     if(abs(d)>7.5)continue;
     const a=b.a-at.a,speed=max(0,b.sp*cos(a));
     const w=(c.def.w+abs(cos(a))*b.def.w+abs(sin(a))*b.def.d)*.5+.36;
     nearby.push({ds,d,speed,w})
   }
   for(const lane of [-3.33,0,3.33]){
     const swap=abs(lane-old)>1;
     let score=swap?-3-abs(lane-old)*.4:0,limit=44;
     for(const b of nearby){
       const across=b.d>=min(lateral,lane)-b.w&&b.d<=max(lateral,lane)+b.w;
       if(!across)continue;
       if(swap&&b.ds<max(6,(v-b.speed)*.45+5)&&b.ds>min(-7,(v-b.speed)*.3-5))score-=90;
       if(b.ds<0||abs(b.d-lane)>b.w)continue;
       const gap=max(0,b.ds-6),cruise=max(2,sqrt(b.speed*b.speed+2*8*gap));
       limit=min(limit,cruise);
       score-=max(0,44-b.speed)*max(0,1-b.ds/72)
     }
     if(score>best){best=score;choice=lane;cap=limit}
   }
   p.ringLane=choice;p.ringCap=cap
 }
 return {mount,park,pin,pick,switcher,pass}
})();
