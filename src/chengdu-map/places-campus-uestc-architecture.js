 // The long teaching and research wings use one walk-in ground plan.
 // Keep the actual street facade on each side of the recessed entrance.
 function institute(x,z,w,d,h,a,tone){
   const {pos,wall,bar,face}=campusFrame(x,z,a);
   const L=w*.5,D=d*.5,r=min(13.63,L-1.19),depth=min(d-1.4,9.58),Y=.146;
   const levels=max(2,round(h/4.03)),rise=h/levels,high=rise-.21;
   // The wall ends inside the eave. Exactly one outer top at each
   // height, including the lift enclosure, is visible and walkable.
   const stop=h-.29;
   wall(0,-depth/2,w,d-depth,0,stop,tone,lattice);
   const owner=model.hit.at(-1);
   for(const f of [-1,1]){
     wall(f*(L+r)/2,D-depth*.5,L-r,depth,0,stop,tone);
     wall(f*(r+1.69)/2,D-.182,r-1.69,.364,0,high,tone);
     bar(f*1.61,D-.07,.17,.62,.146,high,0x354951);
     bar(f*1.49,D-.641,.079,1.36,.146,2.85,0x618696,pane);
     bar(f*1.425,D-.999,.063,.066,1.04,1.69,0xe6d6b9);
     bar(f*1.98,D+.18,.41,.43,.1,high,0x9d9381)
   }
   wall(0,D-depth/2,2*r,depth,high,stop,tone);
   wall(0,D-depth/2,2*r,depth,-.035,Y,0xc4b096,paver);
   wall(0,D-.18,3.4,.36,2.87,high,0x52737c,pane);
   bar(0,D+.76,8.27,2.78,high-.39,high-.092,0x837964);
   bar(0,D+.77,8.56,2.91,high-.102,high+.017,ivory);
   bar(0,D+.78,4.23,.337,high-.45,high-.39,0xfbeab8,251);
   wall(0,0,w+.72,d+.67,h-.382,h,ledge);
   wall(0,0,w-1,d-1,h-.04,h+.166,0x909089);
   wall(-w*.206,0,w*.188,d*.46,h+.13,h+1.28,0xc3bbaa);
   wall(-w*.206,0,w*.188+.44,d*.46+.59,h+1.235,h+1.497,0x817e77);
   for(const f of [-1,1]){
     wall(f*(L-.17),0,.34,d,h-.06,h+.631,tone);
     wall(0,f*(D-.16),w-.68,.32,h-.06,h+.631,tone);
     face(f*(L+1.7)/2,D+.112,L-1.7,.14,.635,0x9c968b)
   }
   for(let i=1;i<levels;i++)bar(0,D+.126,w,.32,i*rise-.16,i*rise+.04,shade);
   // Large-scale strips survive the aerial view. Nearer each opening
   // receives its own recessed glazing, sill, transom and shade.
   const n=max(2,round(L/4.03)),pitch=L/n;
   for(const side of [-1,1]){
     for(let j=0;j<n;j++){
       const u=side*(j+.5)*pitch;
       if(!j)continue;
       face(u,D+.137,pitch*.715,.89,h-.97,0x425763,pane);
       bar(u+side*pitch*.381,D+.127,.216,.281,.84,h-.57,0xe8ddc4)
     }
   }
   face(0,D+.137,pitch*1.53,rise+.66,h-.87,0x4b6977,pane);
   for(const f of [-1,1])bar(f*pitch*.79,D+.175,.3,.414,0,h-.21,ivory);
   for(const f of [-1,1])bar(f*(L-.175),0,.412,d+.27,0,h-.23,0xd2c4ab,lattice);
   interiors.add(owner,...pos(0,D-depth*.5),2*r,depth,a,Y,high-Y,'学院 · 门厅',
     (solid,part,panel,word,draw)=>workroom(solid,part,panel,draw,r,depth,high-Y),11);
   interiors.decorate(owner,x,z,w,d,a,h,'学院 · 窗廊',(solid,part,panel)=>{
     for(let k=0;k<levels;k++){
       const y=rise*k;
       for(const side of [-1,1])for(let j=0;j<n;j++){
         if(!j&&!k)continue;
         const u=side*(j+.5)*pitch;
         part(u,D+.17,pitch*.82,.36,y+.7,y+.886,0xd8cab3);
         panel(u,D+.203,pitch*.749,y+.01,y+.698,0xbbb3a6);
         panel(u,D+.205,pitch*.74,y+rise-.66,y+rise-.09,tone);
         panel(u,D+.221,pitch*.73,y+rise-1.24,y+rise-1.16,0xe1d9c8);
         for(const f of [-1,1])panel(u+f*pitch*.119,D+.251,.082,y+.842,y+rise-.566,0xb3b5aa);
         if(k===0&&j*side<0)panel(u,D-.391,pitch*.698,.964,high-.39,0x7197a2,pane,PI)
       }
     }
     for(let j=0;j<4;j++){
       const u=w*.069+j*1.59;
       if(u>=L-1)break;
       part(u,D*.31,1.24,1.39,h+.19,h+1.09,0xccc5b7);
       part(u,D*.31,1.02,1.09,h+1.09,h+1.18,0x53616a)
     }
   },102)
 }
 function workroom(solid,part,face,draw,r,d,H){
   const D=d/2;
   for(const side of [-1,1]){
     const w=r-2.55,u=side*(r-w/2);
     // The central passage opens on a pair of seminar / study rooms.
     solid(side*2.55,D-.847,.165,1.694,0,H,ivory);
     solid(side*2.55,-1.84,.165,d-3.68,0,H,ivory);
     solid(side*2.55,D-2.696,.165,2.07,2.52,H,0x608089,pane);
     part(side*2.55,-1.83,.184,d-3.78,0,1.01,0x8bafa4);
     if(w>4.2){
       for(let j=0;j<(w>8?2:1);j++)for(let k=0;k<2;k++){
         const x=w>8?u+(j-.5)*4.353:u;
         longTable(solid,part,draw,x,-D+2+k*3.58,j+k+1,true);
         part(x,-D+2+k*3.58,2.39,.193,H-.112,H-.018,0xfff1c7,251)
       }
       part(u,-D+.055,w*.71,.082,.91,2.57,0x855842);
       part(u,-D+.11,w*.695,.043,.98,2.49,0x2a5751)
     }
   }
   solid(0,-D+.59,4.01,.978,.01,1.04,0xa47850);
   part(0,-D+.59,4.18,1.13,1.04,1.138,0xeae3d1);
   part(0,-D+.58,1.77,.219,1.15,1.81,teal);
   for(let i=-1;i<=1;i++)part(0,i*2.82,2.11,.436,H-.15,H-.018,0xfff4d3,251)
 }
