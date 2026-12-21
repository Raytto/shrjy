// The survey uses the same WGS84 metre grid as CDData. Model each cluster
// rather than reserving a full kilometre of campus; the streets, old shop
// keys and mapped buildings between clusters remain in service.
const parcels=[],walks=[],visibleSites=[],oldKeys=new Set([
 'l9.-317.3p','l8.-317.30', // Mingde Hall, old generic kiosk on its steps
 'l-17.-345.1m','l-17.-345.05' // Shude Hall and its entrance projection
]);
const {patch,trim,shadeTree,roofShape}=schools;
const shale=0x485059,verm=0x983e34,paper=0xeae3cf,sand=0xb87260,
      pale=0xc9c2b4,leaf=0x5d8940,iron=0x273441,wood=0x633832;
function replaced(key,b){return oldKeys.has(key)||!!b&&b.x>-7800&&b.x<460&&b.z< -1450&&b.z> -11200&&mallInteriors.overlap(parcels,b)}
function walkLinks(){return walks}
function campus(i,name,x,z,w,d,a,h){
 place(i,name,x,z,w,d,a*PI/180,h,355,2080);
 model.infill=true;model.tint=[];visibleSites.push(model);
 const clear=model.greenery=[];
 model.detailReserve=(x,z,r)=>clear.some(o=>{
   const u=x-o.x,v=z-o.z;
   return abs(u*o.c+v*o.s)<o.w+r&&abs(v*o.c-u*o.s)<o.d+r
 })
}
function keep(x,z,w,d,a=0,tint){
 const [X,Z]=world(x,z),A=model.angle+a;
 parcels.push({x:X,z:Z,w:w/2,d:d/2,c:cos(A),s:sin(A),r:(w+d)*.5});
 model.greenery.push(parcels[parcels.length-1]);
 if(tint)model.tint.push({x,z,w,d,a,tint})
}
function path(name,...array){
 const pts=array.map(([u,v,h=0])=>[...world(u,v),h]);
 pts.name=name;walks.push(pts);return pts
}
function pin(idx,short,hint,h,x,z,cam,aliases,pitch=.14){
 mark(idx,model.name,short,hint,h,x,z,cam,pitch);
 const dest=marks[marks.length-1];dest.aliases=aliases
}
function* sections(){
 yield* wangjiang();
 yield* westChina();
 yield* jiangan();
 for(const s of visibleSites){
   s.outlines=s.hit.filter(o=>o.parcel&&o.top>2&&o.w*o.d>5&&(o.roof||o.top-o.base>=2.1));
   yield
 }
}
function drawMap(g,x,z,rx,rz,alpha){
 if(alpha<=0)return;
 for(const s of visibleSites){
   if(abs(x-s.x)>rx+s.rx||abs(z-s.z)>rz+s.rz)continue;
   g.save();g.globalAlpha*=alpha;g.translate(s.x,s.z);g.rotate(s.angle);
   function ink(u,v,w,d,a,tint){
     g.save();g.translate(u,v);g.rotate(a);g.fillStyle=tint;
     g.fillRect(-w*.5,-d*.5,w,d);g.restore()
   }
   for(const o of s.tint)ink(o.x,o.z,o.w,o.d,o.a,o.tint);
   for(const o of s.outlines||[])if(!o.parcel.down)ink(o.x,o.z,o.w*2,o.d*2,atan2(o.t,o.c),o.roof?'#728797':'#afc2c9');
   if(s.lotus){
     g.beginPath();for(const [u,v] of s.lotus)g.lineTo(u,v);
     g.closePath();g.fillStyle='#3a95af';g.fill()
   }
   if(s.bridge&&!s.plots[0]?.lots[0].down){
     ink(10,0,410,23,0,'#cdc0ac');ink(10,0,410,4,0,'#77af62')
   }
   g.restore()
 }
}
// Inward-curving grey fish-scale tiles. Cap, point and hips all share
// the same pitch as the walkable / ray-cast shell, including the tips.
function tiled(x,z,y,w,d,h,ridge,a=0,curl=.65,tone=shale){
 const C=cos(a),S=sin(a);
 const p=(u,Y,v)=>[x+u*C-v*S,Y,z+v*C+u*S],surface=roofShape(x,z,w,d,y,a);
 function edge(i,j,q){
   const l=(w*(1-q)+ridge*q)*.5,b=d*(1-q)*.5;
   const Y=y+h*(.36*q+.64*q*q)+curl*(1-q)**2*j**6+.17*curl*j**8;
   return p(i%2?(i===1?l:-l):l*j,Y,i%2?b*j:(i===0?b:-b))
 }
 for(let i=0;i<4;i++){
   const n=i%2?4:8;
   for(let j=0;j<n;j++){
     const a=j*2/n-1,b=a+2/n;
     for(let k=0;k<3;k++){
       const v=k/3,V=(k+1)/3,A=edge(i,a,v),B=edge(i,b,v),D=edge(i,a,V),E=edge(i,b,V);
       quad(A,B,E,D,k?tone:0x39454b,shingle);surface(A,B,E,D);
       if(!j&&i%2===0)rod(A,D,.128,0xb1a699,0,4);
       if(j===n-1&&i%2===0)rod(B,E,.128,0xb1a699,0,4);
       if(!k){
         const low=([u,H,v])=>[u,H-.246,v];
         quad(A,B,low(B),low(A),wood);
         fine(()=>rod(low(A),low(B),.078,0x9d8467))
       }
     }
   }
 }
 if(ridge>.2){
   box(x,z,ridge+.64,.47,y+h-.08,y+h+.31,0x999388,0,a);
   for(const side of [-1,1])rod(p(side*(ridge*.5-.45),y+h+.16,0),p(side*(ridge*.5+.43),y+h+.76,0),.163,0xb6b1a7)
 }
}
function glazing(x,z,a,w,b,h,n,shade=0x3a5160,columns=2){
 const C=cos(a),S=sin(a);
 const p=(u,v)=>[x+u*C-v*S,z+u*S+v*C];
 const l=w/n;
 for(let i=0;i<n;i++){
   const u=l*(i+.5)-w*.5,paneW=l*.664;
   trim(...p(u,.026),paneW+.23,b-.1,h+.2,iron,0,a);
   trim(...p(u,.059),paneW,b,h,shade,mirrorGlass,a);
   fine(()=>{
     trim(...p(u,.081),paneW,b+h*.684,.078,paper,0,a);
     for(let j=1;j<columns;j++)trim(...p(u+paneW*(j/columns-.5),.079),.084,b,h,paper,0,a);
     box(...p(u,.1),paneW+.32,.24,b-.17,b-.069,pale,0,a)
   })
 }
}
function stairs(x,z,w,depth,n,rise,lo=0){
 const q=depth/n;
 for(let i=1;i<=n;i++){
   const v=z+(i-.5)*q,Y=lo+i*rise;
   hit(x,v,w,q+.007,lo-.04,Y);
   patch(x,v,w,q+.007,Y,i%5===0?0xb69a88:0xceae99);
   trim(x,v-q/2,w,Y-rise,rise,0x9e7965);
   fine(()=>patch(x,v-q*.399,w,.051,Y+.008,0xe7dacc))
 }
}
function alley(x,z,width,depth,n,h){
 patch(x,z,width,depth,.058,0x66974a,grass);
 for(let i=0;i<n;i++)for(const side of [-1,1]){
   const u=x+side*(width*.5-3.35),v=z+depth*((i+.5)/n-.5);
   if(i%3===1)tree(u,v,h+1.2,true);else shadeTree(u,v,h+(i%2)*1.62)
 }
}
