// One vector set for both canvases, the category switches and the list.
const AtlasMarks=(()=>{
 const shapes={
   avenue:'M3 21L8 3M21 21L16 3M12 3V6M12 10V13M12 17V21',
   monster:'M3 5L7 8L12 4L17 8L21 5L20 15L16 20H8L4 15ZM7 11L10 13M17 11L14 13M10 16H14',
   parking:'M3 3H21V21H3ZM9 17V7H13A3 3 0 0 1 13 13H9',
   hospital:'M4 4H20V20H4ZM9 8V16M15 8V16M9 12H15',
   dealer:'M3 17V11L6 5H18L21 11V17ZM3 11H21M5 17V20H7V17M17 17V20H19V17M7 14H8M16 14H17',
   shop:'M21 5L17 9L14 6L18 2Q9 1 10 10L3 17Q1 22 7 21L14 14Q23 15 21 5Z',
   charge:'M14 2L4 14H11L10 22L20 10H13Z',
   wash:'M3 9V5H21V9M8 8V10M12 8V11M16 8V10M4 20V16L7 13H17L20 16V20ZM6 18H8M16 18H18M5 20V22M19 20V22',
   fuel:'M3 21H15M5 21V4H14V21M5 11H14M14 13H17V17Q21 21 21 16V8L17 4M18 5V9H21',
   highway:'M3 18V11H21V18M2 8H22M6 8V5M18 8V5M6 18Q12 6 18 18M2 20H22',
   custom:'M12 22C10 19 4 14 4 10A8 8 0 0 1 20 10C20 14 14 19 12 22ZM15 10A3 3 0 1 1 9 10A3 3 0 1 1 15 10',
   race:'M5 21V4H20V15H5M10 4V15M15 4V15M5 9.5H20M7.5 6.5V7M12.5 12V12.5M17.5 6.5V7',
   fish:'M3 12Q9 3 17 10L21 6V18L17 14Q9 21 3 12ZM8 11.5V12M12 7L10 4H15L16 8',
   landmark:'M3 21H21M5 20V6L14 3V20M14 9H19V20M9 8H10M9 12H10M9 16H10',
   tea:'M3 10H17V13Q17 19 10 19Q3 19 3 13ZM17 10H19A3 3 0 0 1 19 16H16M4 21H17M8 6L9 3M12 6L13 3',
   hotpot:'M4 10H20V14Q20 19 15 19H9Q4 19 4 14ZM2 12H4M20 12H22M7 21H17M7 7Q4 5 7 3M12 7Q9 5 12 3M17 7Q14 5 17 3',
   gym:'M1 12H3M3 9V15M6 6V18M6 12H18M18 6V18M21 9V15M21 12H23',
   dance:'M11 3A9.8 9.8 0 1 0 21.5 12M10 15V8L18 5V13M10 15A2.3 2 0 1 1 5.4 15A2.3 2 0 1 1 10 15M18 13A2.3 2 0 1 1 13.4 13A2.3 2 0 1 1 18 13M15.8 1V3M20 3L22 1',
   burger:'M3 10Q4 3 12 3Q20 3 21 10ZM3 14H21M4 18Q4 21 8 21H16Q20 21 20 18Z',
   food:'M3 12H21Q20 20 12 20Q4 20 3 12ZM8 21H16M6 9L18 2M9 10L21 5M11 7V11M14 5V11',
   clothes:'M8 3Q12 9 16 3L22 6L20 12L17 10V21H7V10L4 12L2 6ZM13 11H15',
   pool:'M21 12A9 9 0 1 1 3 12A9 9 0 0 1 21 12ZM14.6 9.6A2.6 2.4 0 1 1 9.4 9.6A2.6 2.4 0 1 1 14.6 9.6ZM15 14.5A3 2.5 0 1 1 9 14.5A3 2.5 0 1 1 15 14.5Z',
   tiles:'M5 3H19V21H5ZM9 9H15V15H9ZM12 6V18',
   tennis:'M12 5A6 7 37 1 1 9 14Q10 10 12 5ZM6 14L7 17L10 18M7 17L3 21M15 19A3 3 0 1 1 21 19A3 3 0 1 1 15 19',
   beach:'M21.5 12A9.5 9.5 0 1 1 2.5 12A9.5 9.5 0 1 1 21.5 12ZM12 12Q10 6 14 3M12 12Q17 12 20 17M12 12Q9 17 4 17M8 4Q5 8 7 13M14 7Q18 7 21 11M10 20Q14 19 16 16',
   basket:'M21.5 12A9.5 9.5 0 1 1 2.5 12A9.5 9.5 0 1 1 21.5 12ZM3 12H21M12 3V21M6 5Q12 12 6 19M18 5Q12 12 18 19',
   ping:'M4 20L8 14C3 7 12 0 18 5C24 10 17 21 10 16L5 21ZM7 11L14 18M20.5 18.5A1 1 0 1 1 18.5 18.5A1 1 0 1 1 20.5 18.5',
   metro:'M6 17Q4 17 4 14V6Q4 3 8 3H16Q20 3 20 6V14Q20 17 18 17ZM4 11H20M8 14H8.4M16 14H16.4M9 17L5 21M15 17L19 21',
   other:'M12 21Q4 14 4 10A8 8 0 1 1 20 10Q20 14 12 21M15 10A3 3 0 1 1 9 10A3 3 0 1 1 15 10'
 };
 const paths={},colour=k=>(AtlasPlaces.types[k]||AtlasPlaces.types.other)[2];
 for(const k in shapes)paths[k]=new Path2D(shapes[k]);
 const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true" style="color:'+colour(k)+'"><path d="'+(shapes[k]||shapes.other)+'"/></svg>';
 const circle=(g,x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()};
 // Reserve both lines in the layout. Price or respawn time must survive
 // even when there's no room for the optional place-name label.
 const huntSize=r=>r<12?16:18;
 function huntBadge(g,hunt,r,tint,selected){
   const a=huntSize(r),bg='#0b1929';
   g.beginPath();g.roundRect(-a+1,-a+2,2*a-2,2*a-4,6);
   if(selected){g.lineWidth=5;g.strokeStyle='#ffe590';g.stroke()}
   g.fillStyle=bg;g.fill();g.strokeStyle=tint;g.lineWidth=1.6;g.stroke();
   g.beginPath();g.roundRect(-a+1,-a+2,2*a-2,a-2,[6,6,0,0]);g.fillStyle=tint;g.fill();
   g.save();g.translate(-7,-a*.39);g.scale(.57,.57);g.translate(-12,-12);
   g.strokeStyle=bg;g.lineWidth=2.6;g.lineJoin='round';g.stroke(paths.monster);g.restore();
   g.textAlign='center';g.textBaseline='middle';g.fillStyle=bg;
   g.font='900 '+(a-5)+'px Arial';g.fillText('L'+hunt.lv,7,1-a*.43,a-3);
   g.fillStyle=hunt.mode===3?'#dfebff':'#ffe199';
   g.font='bold '+(a===16?10:11)+'px Arial';g.fillText(BossAtlas.caption(hunt),0,a*.45,2*a-4)
 }
 function badge(g,m,r,mini){
   const {p,x,y,selected,count}=m,k=p.kind,hunt=p.d.bounty,tint=hunt?(hunt.mode===3?'#8b9bb2':hunt.count?'#ff8161':'#f9c758'):colour(k);
   g.save();g.translate(x,y);
   if(hunt&&!mini){huntBadge(g,hunt,r,tint,selected);g.restore();return}
   if(selected){
     circle(g,0,0,r+6,'#ffcc4290');circle(g,0,0,r+4,'#ffe695')
   }
   circle(g,0,1,r+2.3,'#041323db');circle(g,0,0,r,tint);
   g.lineJoin=g.lineCap='round';g.strokeStyle='#082031';g.lineWidth=mini?2.65:2.22;
   g.save();g.scale(r/14,r/14);g.translate(-12,-12);g.stroke(p.d.counter?.burger?paths.burger:paths[k]||paths.other);g.restore();
   if(count>1){
      const v=r*.85,w=r*.62;
      circle(g,v,-v,w+1.1,tint);circle(g,v,-v,w,'#0b1d2e');
      g.font='800 '+round(r*.84)+'px Arial';g.textBaseline='middle';g.textAlign='center';g.fillStyle='#fff';
      g.fillText(count,v,-v+.5,w*1.82)
   }
   g.restore()
 }
 const boost=new Set([0,2,7,11,15,17,20,22,26]);
 // While looking up a school gate or its stall, keep the other target
 // independently tappable even when the two share a few map pixels.
 const gateNeighbour=new Map([[1647,1967],[1967,1647],[1770,1968],[1968,1770]]);
 // Work in screen pixels. The most important real point is the cluster
 // anchor. It never drifts to the centre of a lake or across a road.
 function layout(pool,project,r,mini,selected,playerAt,allowed,viewport){
   const list=[],gap=mini?r*2.62:r*3.24,paired=mini?null:gateNeighbour.get(selected);
   for(const p of pool){
     if(!AtlasPlaces.live(p))continue;
     const id=p.d.id,pos=project(p.x,p.z);
     if(!pos)continue;
     let rank=AtlasPlaces.types[p.kind][3]+(p.d.venue?16:boost.has(id)?7:0);
     // Wenmiao is a single destination even at city scale. Keep its name
     // and hit target separate from nearby landmarks on the full map.
     const school=!mini&&id===1647,neighbour=paired===id;
     const direct=school||neighbour||paired!=null&&id===selected||!mini&&!!p.d.bounty;
     if(school)rank+=300;
     else if(neighbour)rank+=100;
     // Keep every camp separately selectable even in the mixed city view.
     if(!mini&&p.d.bounty)rank+=400+(p.d.bounty.count?50:0)+(p.d.bounty.mode===3?0:100);
     if(id===selected&&(mini||!p.d.bounty))rank+=1000;
     if(id===pin)rank+=200;
     const near=playerAt?hypot(playerAt.x-pos.x,playerAt.y-pos.y):1e4;
     if(near<r*5)rank+=8;
     const size=!mini&&p.d.bounty?huntSize(r):r;
     list.push({x:pos.x,y:pos.y,ax:pos.x,ay:pos.y,p,rank,near,size,school,direct,selected:id===selected||mini&&id===pin,count:1})
   }
   list.sort((a,b)=>b.rank-a.rank||(mini?a.near-b.near:0)||a.p.d.id-b.p.d.id);
   const groups=[],placed=[];
   for(const m of list){
     const near=!m.direct&&groups.find(t=>!t.direct&&m.p.kind===t.p.kind&&hypot(m.x-t.ax,m.y-t.ay)<gap);
     if(near){
       (near.members||=[near.p]).push(m.p);near.count++;
     }else groups.push(m)
   }
   for(const m of groups){
     const {ax,ay}=m,spread=m.direct;
     const fits=(x,y)=>{
       if(!allowed(x,y,m))return false;
       if(playerAt&&hypot(x-playerAt.x,y-playerAt.y)<m.size+(mini?23:spread?22:16))return false;
       return placed.every(t=>{
         if(spread||t.direct){
           const gap=m.size+t.size+(m.count>1||t.count>1?7:3);
           return abs(x-t.x)>=gap||abs(y-t.y)>=gap
         }
         return hypot(x-t.x,y-t.y)>r*(t.count>1||m.count>1?2.72:2.34)
       });
     };
     if(!fits(ax,ay)){
       // Close to the player allow a short leader; away from them a lower
       // priority type waits for the next zoom level or a category filter.
       if(!mini&&!spread&&!m.selected&&m.near>5*r)continue;
       const a=playerAt?atan2(ay-playerAt.y,ax-playerAt.x):0;
       let ok=false;
       for(const d of (spread?[r*1.38,r*2.55,r*3.3,r*4.7,r*6.2]:[r*1.38,r*2.55,r*3.3])){
         for(const k of [0,1,-1,2,-2,3,-3,4]){
           const x=ax+d*cos(a+k*PI/4),y=ay+d*sin(a+k*PI/4);
           if(fits(x,y)){m.x=x;m.y=y;ok=true;break}
         }
         if(ok)break
       }
       // Corners and small landscape screens can exhaust the short offsets.
       // Keep individual destinations selectable there as well.
       if(!ok&&spread&&viewport){
         let best=Infinity;
         for(let y=r+6;y<viewport.h-r-6;y+=r)
           for(let x=r+6;x<viewport.w-r-6;x+=r){
             const d=(x-ax)**2+(y-ay)**2;
             if(d<best&&fits(x,y)){best=d;m.x=x;m.y=y;ok=true}
           }
       }
       if(!ok)continue
     }
     placed.push(m);
     if(m.school)viewport?.reserve?.(m,placed);
     if(mini&&placed.length>=6)break
   }
   return placed
 }
 function paint(g,list,r,mini=false){
   g.save();
   for(const m of list)if(m.x!==m.ax||m.y!==m.ay){
     g.beginPath();g.moveTo(m.ax,m.ay);g.lineTo(m.x,m.y);
     g.lineWidth=mini?5:3;g.strokeStyle='#092335';g.stroke();
     g.lineWidth=mini?2.5:1.5;g.strokeStyle=colour(m.p.kind);g.stroke();
     circle(g,m.ax,m.ay,mini?3.4:2,colour(m.p.kind))
   }
   for(let i=list.length-1;i>=0;i--)badge(g,list[i],r,mini);
   g.restore()
 }
 function pinsForRadar(){
   const target=MapLanding.get(pin);return target?[target,...AtlasPlaces.all]:AtlasPlaces.all
 }
 function mini(g,x,z,a,s){
   if(race||Circuits.practice()||!player)return;
   AtlasPlaces.sync();
   const u=sin(a),v=cos(a),r=touchUI?31:21;
   const project=(X,Z)=>{
     const dx=(X-x)*s,dz=(Z-z)*s;
     if(dx*dx+dz*dz>151**2)return;
     return {x:v*dx+u*dz,y:v*dz-u*dx}
   };
   const sites=pinsForRadar();
   const list=layout(sites,project,r,true,pin,{x:0,y:0},
     (X,Y)=>X*X+Y*Y<(168-r)**2&&hypot(X+149*u,Y+149*v)>r+14);
   paint(g,list,r,true);return list
 }
 return {layout,paint,icon,colour,mini,path:k=>paths[k]||paths.other}
})();
