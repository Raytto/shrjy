 function stopStrip(s){
    const {x,z,side:d}=s,r=avenueX(z);
    axisLine(z-14.83,z+14.83,d*31.33,3.52,'#767f7b');
    axisLine(z-14.83,z+14.83,d*32.317,.18,'#f8e5ac',[1.2,.9]);
    axisLine(z-13.42,z+13.42,d*28.29,2.96,'#747b77');
    axisLine(z-13.42,z+13.42,d*26.84,.16,'#f2cc6e',[1.67,.94]);
    for(let k of [-1,1])straight(r+d*26.78,z+13.41*k,r+d*29.82,z+13.41*k,.16,'#edca6b');
    flat(x,z,3.61,16.57,'#bcc4b8',-.023);
    for(let a=-7.6;a<=7.7;a+=.49)flat(x-d*1.52+a*.023,z+a,.36,.22,'#ecbe4a')
 }
 function setup(){
    if(meta.length)return;
    for(let r of roads)metric(r);
    crossings();markStreets();
    const priority={park:0,local:1,street:2,major:3,avenue:4};
    plantBasins();
    let bySize=meta.slice().sort((a,b)=>priority[a.q.kind]-priority[b.q.kind]);
    for(let m of bySize){
       const q=m.q;
       strip(m,0,q.width,q.kind==='park'?'#747f82':stone,null,'#d1c6ac');
       if(q.width-q.drive>.42)strip(m,0,q.drive+.49,chrome,null,null);
    }
    for(let m of bySize){
       let q=m.q;
       strip(m,0,q.drive,q.kind==='park'?'#717c7f':q.kind==='local'?'#737b7c':q.kind==='street'?auxGrey:mainGrey,null,q.kind==='avenue'?'#fbdda7':q.kind==='park'?'#cbd1bd':'#ebe1c9')
    }
    axisLine(north,1880,0,64.62,mainGrey,null,'#f0dca5');
    for(let m of bySize)routeSlots(m);
    avenuePaint();paintLinks();paintSlip();plazaMouths();
    for(let s of stations)stopStrip(s);
    mapStops();
    for(let n of nodes){corners(n);markings(n)}
    for(let n of localNodes)walkPaint(n)
    // Keep all furniture IDs stable. Only add painted turns at the two
    // ends of the foothill lane, over the old six-lane street stubs.
    for(const [z,s] of [[t4+20,1],[gz(52,128),-1]]){
       flat(west+7,z,14,21.42,mainGrey);
       straight(west+.53,z-10.5,west+.53,z+10.5,.4,gold);
       for(let j=-2;j<=2;j++){
         flat(west+1.22,z+j*3.75,.95,2.46,j%2?'#242d32':gold)
       }
       arrow(west+32,z-1.87,-halfPi,-s,1.27);
       arrow(west+32,z-5.57,-halfPi,-s,1.27);
       const line=[];
       for(let j=0;j<=12;j++){
         const a=halfPi*j/12;
         line.push([west+21-15.8*Math.sin(a),z+s*15.8*(1-Math.cos(a))])
       }
       ink(line,.18,gold,[2.6,1.7])
    }
 }
 let fillToken=0;
 function paint(g,x0=-2200,z0=-4000,x1=1160,z1=1960,radar=false,minMark=0){
   setup();
   let ops=[],amount=0;
   if((x1-x0)*(z1-z0)>1100000)ops=plain;
   else{
     const mark=++fillToken;
     for(let a=Math.floor(x0/128);a<=Math.floor(x1/128);a++)for(let b=Math.floor(z0/128);b<=Math.floor(z1/128);b++){
        const list=pool.get(a*2048+b);if(!list)continue;
        for(let j=0;j<list.length;j++){
          const q=list[j];
          if(q.t===mark||q.a>x1||q.b>z1||q.d<x0||q.e<z0||radar&&!q.shade)continue;
          q.t=mark;ops.push(q)
        }
     }
     ops.sort((a,b)=>a.id-b.id)
   }
   g.save();
   g.beginPath();g.rect(x0-.01,z0-.01,x1-x0+.02,z1-z0+.02);g.clip();
   g.lineJoin='round';g.lineCap='butt';
   const empty=[];
   let lastDash=null;
   g.setLineDash(empty);
   for(let j=0;j<ops.length;j++){
     let q=ops[j],p=q.p;
     if(radar&&!q.shade||q.a>x1||q.b>z1||q.d<x0||q.e<z0)continue;
     const color=radar?q.shade:q.c;
     g.beginPath();g.moveTo(p[0][0],p[0][1]);
     for(let k=1;k<p.length;k++)g.lineTo(p[k][0],p[k][1]);
     if(!q.w){g.fillStyle=color;g.closePath();g.fill()}
     else{
        if(q.dash!==lastDash){g.setLineDash(q.dash||empty);lastDash=q.dash}
        // Keep thin paint visible when a metre covers only one or two texels.
        // No change to the surveyed kerbs, paved width, collision mask or chart.
        g.lineDashOffset=q.off;g.lineWidth=q.w<.25?Math.max(q.w,minMark):q.w;g.strokeStyle=color;g.stroke()
     }
     amount++
   }
   g.restore();
   return amount
 }
 function signal(c,t){
   return typeof Junctions!=='undefined'&&Junctions.signal?Junctions.signal(c,t):Infinity
 }

 const roomCells=new Map();
 function clearLane(x,z,pad=.31,includePavement=false){
    const row=roomCells.get(dot(x,z));
    if(row)for(let p of row){
       const a=x-p.x,b=z-p.z,k=near(a*p.dx+b*p.dz,0,p.len);
       const radius=includePavement?p.paved:p.r;
       if((a-k*p.dx)**2+(b-k*p.dz)**2<(radius+pad)**2)return false
    }
    return true
 }
 function reserveLine(x,z,x1,z1,r,paved=r){
    const len=Math.hypot(x1-x,z1-z)||.00001;
    const p={x,z,dx:(x1-x)/len,dz:(z1-z)/len,len,r,paved};
    const bound=Math.max(r,paved)+9;
    for(let a=Math.floor((Math.min(x,x1)-bound)/128);a<=Math.floor((Math.max(x,x1)+bound)/128);a++)
       for(let b=Math.floor((Math.min(z,z1)-bound)/128);b<=Math.floor((Math.max(z,z1)+bound)/128);b++){
        const id=a*2048+b;if(!roomCells.has(id))roomCells.set(id,[]);
        roomCells.get(id).push(p)
       }
 }
 function markStreets(){
    for(const q of roads){
       if(q.kind==='avenue')continue;
       for(let i=1;i<q.pts.length;i++){
          const a=q.pts[i-1],b=q.pts[i];
          reserveLine(a[0],a[1],b[0],b[1],q.drive*.5,q.width*.5)
       }
    }
    for(let i=1;i<westSlip.length;i++)reserveLine(...westSlip[i-1],...westSlip[i],4.72);
    for(const q of bridges){
       if(q.kind!=='ramp')continue;
       for(let i=1;i<q.pts.length;i++){
          const a=q.pts[i-1],b=q.pts[i];
          if(Math.min(a[2],b[2])<4.7)reserveLine(a[0],a[1],b[0],b[1],q.width*.5)
       }
    }
 }
 // Street-level furnishings stay outside drive lanes. Do not put a tree in a river
 // or on top of the parent renderer's bridge, tunnel lip or vaulted rail.
 let placed=0,drawn=0,counts={},postN=0,hardLimit=34200;
 const tallies=()=>({anchors:placed,forms:drawn,counts:{...counts}});
 const enough=(n=8)=>placed<11700&&drawn+n<hardLimit;
 function count(o,kind){
   placed++;drawn+=o.draw.length;
   counts[kind]=(counts[kind]||0)+1;
   if(kind!=='tree'&&kind!=='hedge'&&kind!=='flower'&&kind!=='hydrant')o.roadKind=kind
 }
 function deckNear(x,z,r=0,all=false){
   for(const b of bridges){
      if(!all&&(b.kind==='express'||b.kind==='ramp'||b.kind==='walk'))continue;
      const cap=b.width*.5+r;
      for(let i=1;i<b.pts.length;i++){
         let a=b.pts[i-1],v=b.pts[i];
         if(x<Math.min(a[0],v[0])-cap||x>Math.max(a[0],v[0])+cap||z<Math.min(a[1],v[1])-cap||z>Math.max(a[1],v[1])+cap)continue;
         const dx=v[0]-a[0],dz=v[1]-a[1],t=near(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz),0,1);
         if((x-a[0]-dx*t)**2+(z-a[1]-dz*t)**2<cap*cap)return true
      }
   }
   return false
 }
 function room(x,z,w,d,h,pad=.36){
    if(!clearLane(x,z,Math.min(1.27,Math.max(.37,pad*.5)))||x<-2119||x>=1079||z<north+1||z>1877||deckNear(x,z,Math.min(4,d*.44),h>5.3))return false;
    const width=w*.5,depth=d*.5;
    if(typeof isRiver==='function'&&(isRiver(x,z)||isRiver(x+width,z+depth)||isRiver(x-width,z-depth)||isRiver(x-width,z+depth)||isRiver(x+width,z-depth)))return false;
    let clear=true;
    region(x,z,Math.max(width,depth)+pad+2.5,q=>{
       if(!clear||q.dead||q.type==='pave'||q.y-q.h*.5>h+.15||q.y+q.h*.5<.032||q.roadLow&&h>1.52)return;
       const a=q.type==='tree'||q.type==='pole'||q.type==='stop'?Math.max(.64,pad):pad;
       if(Math.abs(q.x-x)<(w+q.w)*.5+a&&Math.abs(q.z-z)<(d+q.d)*.5+a)clear=false
    });
    return clear
 }
