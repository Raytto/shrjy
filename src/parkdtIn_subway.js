// Surface only. Stations are in Line 1 north-to-south order. A metro portal
// faces its own +Z. Walk toward it with player.a = -portal.rot, slightly to
// the right of the centre rail so W alone cleanly enters its open passage.
civicSigns[570]=['孵化园','地铁   1   9   18  号线','#02599b','#fffefa'];
civicSigns[571]=['锦城广场','地铁   1  号线','#02599b','#fffefa'];
const MetroMap=(()=>{
 const stops=[],bindings=[];
 const defs=[
  ['孵化园',[
    ['B',54,875.3,46.4,.5,0,1],
    ['E2',54,1219,65,1,0,1]
  ]],
  ['锦城广场',[
    ['A',54,974,1007,1],
    ['B',54,963,1095,.5],
    ['E1',54,1264,1131,-.5]
  ]],
  ['世纪城',[
    ['A',42,941,714,0],
    ['B',42,947,831,1]
  ]],
  ['天府三街',[
    ['C2',35,1029,613,1],
    ['A',35,873,609,-.5],
    ['B',35,874,515,.5]
  ]],
  ['天府五街',[
    ['C2',27,961.727,766.128,0,.012],
    ['C1',27,963.5,899,0,-.019],
    ['A',27,836.2,709,1,-.025],
    ['B',27,842,928,0,-.025]
  ]],
  ['华府大道',[
    ['A',52,912.138,1086.826,0,.025],
    ['C2',52,987.438,1081.046,0,.025]
  ]]
 ];
 for(let i=0;i<defs.length;i++){
    const [name,rows]=defs[i];
    const exits=rows.map(([code,map,u,v,half,delta=0,extra=0],j)=>{
       const [x0,z0]=gp(map,u,v),r=half*Math.PI+delta,a=-r;
       const c=Math.cos(r),s=Math.sin(r),d=i===5?8.57:7.21,w=i===5 ? .92 : 1.15;
       const x=x0+c*w+s*d,z=z0-s*w+c*d;
       bindings.push({x0,z0,r,extra,code,i,j,b:null,w});
       return {code,x,z,a}
    });
    const {x,z,a}=exits[0];stops.push({name,x,z,a,exits})
 }
 /* @include city/metro/south-portals.js */
 // Existing stations and Jincheng exits keep their original side walls.
 // Tie signs and paving to existing breakable parts rather than adding a
 // second shelter, hidden volumes, or separate colliders in the footway.
 const detailed=new WeakSet(),white=0xffffff,brass=0xffdf83;
 function keycap(b,o,s,x,y,z,k,color=brass){
    // Pixel characters for the original Jincheng signs.
    const glyph={
       A:'01110/10001/10001/11111/10001/10001/10001',
       B:'11110/10001/10001/11110/10001/10001/11110',
       E:'11111/10000/10000/11110/10000/10000/11111',
       1:'00100/01100/10100/00100/00100/00100/11111',
       2:'01110/10001/00001/01110/10000/10000/11111'
    };
    for(let j=0;j<s.length;j++){
       const rows=glyph[s[j]].split('/');
       const X=x+(j-(s.length-1)*.5)*6*k;
       for(let h=0;h<7;h++)for(let i=0;i<5;){
          if(rows[h][i]!=='1'){i++;continue}
          let r=i+1;while(rows[h][r]==='1')r++;
          band(b,o,X+((i+r)*.5-2.5)*k,y+(3-h)*k,z,(r-i)*k+.002,k+.003,.037,color,7);
          i=r
       }
    }
 }
 function mapBoard(b,o,X,Y,Z,here){
    // A miniature Line 1 diagram on the host's own breakable backing.
    // A gold marker picks out this stop. No unrelated campus bus routes.
    const pane=(x,y,z,w,h,d,c,t=4)=>band(b,o,X+x,Y+y,Z+z,w,h,d,c,t);
    pane(0,0,0,5.466,2.253,.068,0x10233b);
    pane(0,1.059,.041,5.324,.057,.019,0x48cee1,7);
    pane(0,-1.059,.041,5.324,.057,.019,0x76acc6,5);
    pane(.043,0,.047,4.829,.083,.028,0x499cbf,7);
    const start=clamp(here-2,0,tiles.length-6);
    for(let i=0;i<6;i++){
       const u=(i-2.5)*.796,s=i%2?-1:1,t=start+i===here;
       pane(u,s*.238,.06,.034,.443,.024,t?brass:0x92cce8,7);
       if(t)pane(u,0,.069,.279,.279,.024,brass,7);
       pane(u,0,.084,.16,.16,.021,t?0x583c15:0xfefdec,7);
       if(t)pane(u,s*.67,.069,1.374,.558,.025,brass,7);
       pane(u,s*.67,.09,1.293,.487,.024,white,tiles[start+i])
    }
 }
 function faceDetails(q){
    const {b,i,code}=q;
    if(!b||detailed.has(b))return;
    detailed.add(b);
    // A few ornamental trees predate these vestibules. Keep both passages
    // open. C1 at Tianfu 5th St also needs a clear 3 m entrance path.
    const clearApproach=i===4&&code==='C1';
    region(b.x,b.z,clearApproach?15.6:9,o=>{
       if(o.type!=='tree'||o.b)return;
       const dx=o.x-b.x,dz=o.z-b.z,u=Math.abs(dx*b.co-dz*b.si),v=dx*b.si+dz*b.co;
       if(u<b.w*.5&&Math.abs(v)<b.d*.5+.28||clearApproach&&u<1.5&&v>0&&v<15.6)setHidden(o)
    });
    if(i===5)return;
    const part=(type,Y)=>b.all.find(o=>o.type===type&&Math.abs(o.y-Y)<.027);
    const roof=part('floor',i===1?3.911:3.695);
    const back=part('wall',i===1?1.818:1.707);
    if(!roof||!back)return;
    mapBoard(b,back,0,i===1?1.932:1.748,i===1?-5.288:-5.887,i);
    if(i>1&&!q.south)return;
    if(!i&&code==='E2'){
       const sign=part('trim',3.274),pole=part('trim',1.922);
       if(sign)keycap(b,sign,code,2.522,3.258,6.519,.102);
       if(pole)keycap(b,pole,code,-3.064,2.776,6.997,.071,white)
    }
    if(i===1){
       band(b,roof,0,3.954,6.303,8.499,1.16,.115,0x093859,4);
       band(b,roof,-3.54,3.963,6.389,1.014,1.028,.057,white,232);
       band(b,roof,-.32,3.964,6.39,5.117,1.038,.057,white,571);
       band(b,roof,3.253,3.964,6.393,1.651,1.041,.065,0x0c1c2c,4);
       keycap(b,roof,code,3.248,3.957,6.447,.114);
       band(b,roof,0,3.327,6.29,8.502,.083,.301,0xa8f6ff,7);
       for(let s of [-1,1]){
          band(b,roof,2.498*s,3.653,-.054,.158,.082,10.988,0xffefd7,7);
          band(b,back,2.828*s,1.591,-5.324,.084,2.632,.101,0x4f88ac,5)
       }
       band(b,back,0,.023,.522,7.087,.046,11.539,0x808c94,48,0,0,0,2,4);
       for(const o of b.all)if(o.type==='trim'&&Math.abs(o.y-.483)<.01){
          const x=(o.x-b.x)*b.co-(o.z-b.z)*b.si;
          band(b,o,x,1.036,-1,.244,.161,7.503,0x384855,5);
          band(b,o,x,.19,-1,.27,.256,7.492,0x465a6a,5);
          if(x<1)for(let p=0;p<10;p++)band(b,o,x+1.16,.075,-4.266+p*.676,2.035,.065,.586,0x50595e,5)
       }
    }
    const start=i===1?6.282:6.208,end=i===1?11.91:10.72;
    band(b,back,0,.023,(start+end)/2,6.55,.046,end-start,0x87939b,48,0,0,0,2,2);
    band(b,back,-1.154,.053,(start+end)/2,.376,.014,end-start,0xe0b661,4);
    for(let side of [-1,1]){
      band(b,back,side*3.194,.053,(start+end)/2,.103,.014,end-start,0xc7c9c4,4);
      band(b,back,1.1*side,.057,start+.36,1.844,.02,.154,0xe0b661,4)
    }
 }
 function build(){
    for(const q of bindings){
       if(q.south)continue;
       const {i,x0,z0,r,code}=q;
       q.b=houses.find(b=>Math.abs(b.x-x0)<.065&&Math.abs(b.z-z0)<.065&&['station','portal','canopy'].includes(b.kind));
       if(!q.b&&q.extra)q.b=parkMetro(x0,z0,r,570,stops[i].name+'站',code==='E2'?'':code);
       faceDetails(q);
    }
 }
 function live(i,j){
    const b=bindings.find(q=>q.i===i&&q.j===j)?.b;
    return !!b&&b.active>0&&!b.fall
 }
 function nearest(c){
    let d2=Infinity,i=-1,j=-1;
    for(const q of bindings){
       if(!q.b||q.b.active<1||q.b.fall)continue;
       const e=stops[q.i].exits[q.j],x=c.x-e.x,z=c.z-e.z,r=x*x+z*z;
       if(r<d2){i=q.i;j=q.j;d2=r}
    }
    return {i,j,d:Math.sqrt(d2)}
 }
 // Keep the floor trigger and the cutout within the original jambs.
 const standard={threshold:1.12,face:.832,side:1.15,width:6.03,height:2.75};
 const plaza={...standard,face:1.04,width:7.19,height:3.2};
 const huafu={threshold:1.81,face:.85,side:.92,width:6.03,height:2.89};
 const portal=i=>i===5?huafu:i===1?plaza:standard;
 // Both stair lanes use the canopy's real axes. An individual passing
 // beside the entrance, standing on its roof or walking out will not enter.
 function walkIn(c,px,pz){
    for(const q of bindings){
       const e=stops[q.i].exits[q.j],dx=c.x-e.x,dz=c.z-e.z;
       if(Math.abs(dx)>4||Math.abs(dz)>4)continue;
       const u=Math.sin(e.a),v=-Math.cos(e.a);
       const depth=dx*u+dz*v,side=q.w-dx*v+dz*u;
       const step=(c.x-px)*u+(c.z-pz)*v;
       if(step<=0||step>1.25||depth<portal(q.i).threshold||depth>3.1||
          Math.abs(side)>(q.i===5?1.82:2.35)||!live(q.i,q.j))continue;
       return {i:q.i,j:q.j,walk:true}
    }
 }
 return {stops,nearest,build,live,walkIn,buildSouth,reserved,portal}
})();
