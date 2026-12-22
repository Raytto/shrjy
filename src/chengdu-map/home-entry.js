 // Distant walk-ups share the same opening, landing and first flight as
 // their playable storey. No room, furniture, light or collider allocation.
 function walkUpEntrance(g,p,artist){
   const {at,wall,edge,flat}=artist(g,p);
   const a=p.half,ceiling=p.h-.145;
   const stairs=p.count>1,end=stairs?p.turn:p.depth-.13;
   flat(-a,a,.012,end,.024,0xbbad92,-57);
   flat(-a,a,.012,stairs?p.front:end,ceiling,0xe6dfc8);
   for(const s of [-1,1]){
     const u=s*(a-.12);
     edge(u,.04,end,.023,.91,0x829d92);
     edge(u,.04,end,.91,ceiling,0xffe5ae,-3)
   }
   flat(-.513,.513,.934,1.118,ceiling-.028,0xffecc2,-3);
   flat(-.714,.714,.214,.781,.031,0x94543c);
   wall(-a,a,end,.018,ceiling,0xc4a47d,-3);
   wall(-a,a,end-.009,.024,.834,0x918563);
   if(!stairs)return;
   // Use the real rise and run on both sides, including the shorter steps
   // of a shallow floor plan. The open end of the landing faces the street.
   const w=p.run/p.steps,h=p.h/(2*p.steps);
   for(let i=0;i<p.steps;i++){
     const d=p.front+i*w,y=.024+(i+1)*h;
     wall(-a,-.037,d,y-h,y,i%2?0x896848:0xbd976c,-3);
     flat(-a,-.037,d,d+w,y,0xe5c899,-3);
     flat(.037,a,d,d+w,p.h-i*h-.14,0xccb68e);
     if(i%2===0)wall(-.065,-.028,d,y,y+.92,0x4f6460)
   }
   g.quad(at(-.071,.896,p.front),at(-.071,p.h*.5+.896,end),
     at(-.071,p.h*.5+.971,end),at(-.071,.971,p.front),0x684830,-56)
 }
