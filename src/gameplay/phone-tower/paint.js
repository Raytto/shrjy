// Hand-painted shapes are drawn in local block space. Physics supplies
// the complete pose of every loose floor, including the slipping pivot.
function skyIllustration(canvas){
 const c=canvas.getContext('2d',{alpha:false}),sky=skyScenery(c);
 const TAU=Math.PI*2,H=SkyPhysics.H,ink='#16364c';
 const colors=[['#fff2c4','#ffaf47','#a65432'],['#cbf0ed','#2bb2ab','#24627a'],
              ['#ffe5d1','#ef745d','#9f4952'],['#deeaff','#6292db','#3b4e87'],
              ['#efe8c6','#8db64d','#486c67'],['#f6e3fd','#ab81d8','#645094']];
 const motion=!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 let w=0,h=0,u=1,base=0,shift=0,day=1;
 function resize(){
   w=canvas.clientWidth;h=canvas.clientHeight;
   if(!w||!h)return;
   const ratio=Math.min(2,window.devicePixelRatio||1,Math.sqrt(780000/(w*h)));
   const W=Math.round(w*ratio),H=Math.round(h*ratio);
   if(W!==canvas.width||H!==canvas.height){canvas.width=W;canvas.height=H}
   c.setTransform(W/w,0,0,H/h,0,0)
 }
 function rect(x,y,width,height,r,fill,line=null,l=1){
    c.beginPath();c.roundRect(x,y,width,height,r);
    if(fill){c.fillStyle=fill;c.fill()}
    if(line){c.strokeStyle=line;c.lineWidth=l;c.stroke()}
 }
 const dot=(x,y,r,f)=>{c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=f;c.fill()};
 function stroke(x,y,a,b,f,l=1){
   c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.lineWidth=l;c.strokeStyle=f;c.stroke()
 }
 function poly(points,f,line,l=1){
   c.beginPath();c.moveTo(points[0],points[1]);
   for(let j=2;j<points.length;j+=2)c.lineTo(points[j],points[j+1]);
   c.closePath();c.fillStyle=f;c.fill();
   if(line){c.strokeStyle=line;c.lineWidth=l;c.stroke()}
 }
 function label(s,x,y,size,f,weight=850){
   c.font=weight+' '+size+'px "Segoe UI","Microsoft YaHei UI",sans-serif';
   c.textAlign='center';c.textBaseline='middle';c.fillStyle=f;c.fillText(s,x,y)
 }
 const X=x=>shift+x*u,Y=y=>base-y*u;
 function platform(){
   c.save();c.translate(X(0),Y(0));c.scale(u*.01,u*.01);
   rect(-102,40,204,54,11,'#29475c',ink,2.3);
   rect(-96,42,192,20,7,'#526f78');
   rect(-69,4,138,44,4,'#345973',ink,2.2);
   for(const x of [-59,37]){
     rect(x,12,22,23,2,'#16374b');rect(x+2,14,18,8,1,'#779bad');
     stroke(x+11,14,x+11,34,ink,2)
   }
   rect(-26,11,52,32,4,'#263e51',ink,2);
   for(let j=0;j<5;j++)stroke(-21,15+j*5,21,15+j*5,'#628391',3);
   rect(-79,0,158,10,3,'#f9ba4d',ink,2.2);
   for(let i=-7;i<8;i+=2)poly([i*10-3,1,i*10+6,1,i*10+1,9,i*10-8,9],ink);
   rect(-77,40,154,5,2,'#f5e7c5');
   for(const side of [-1,1]){
     const x=side*84;
     rect(x-2,18,4,25,.5,ink);dot(x,17,4,'#ff6f43');dot(x-1,16,1.7,'#ffe7b1')
   }
   c.restore()
 }
 function building(x,y,n,angle=0,press=0){
   if(Y(y)<-u||Y(y)>h+u||X(x)<-u||X(x)>w+u)return;
   c.save();c.translate(X(x),Y(y));c.rotate(angle);
   c.scale(u*.01,u*.01);c.translate(0,38*press);c.scale(1+.024*press,1-press);
   const [wall,cap,shade]=colors[n%colors.length];
   rect(-49.5,-37.5,99,75,4.4,shade,ink,2.4);
   rect(-48,-31,87.5,62,2,wall);
   rect(-47,-31,86,5,1,'#b1745440');
   rect(-49.6,-37.3,99.2,9,2.7,cap,ink,2.2);
   stroke(-46,-34.6,35,-34.6,'#fff9ddac',2.2);
   rect(-49.3,29.3,98.6,8.1,2.7,cap,ink,2.2);
   stroke(40,-28,40,29,ink,1.9);
   for(let j=-1;j<2;j++)stroke(43,j*15,46,j*15,'#0e2d4b57',2.5);
   rect(-26,-22,42,42,3.6,shade,ink,2);
   rect(-23,-20,36,36,2.2,day>.43?'#3581a5':'#f28c47',ink,1.8);
   const glow=day>.43?'#8ddde1':'#ffeb89';
   rect(-21,-18,32,29,1.2,glow);
   poly([-20,-15,0,-18,-20,2],'#ffffff7d');
   stroke(-5,-19,-5,15,ink,2.2);
   stroke(-22,-5,12,-5,ink,2.1);
   rect(-29,17,48,5.3,1.8,'#fff0c9',ink,1.8);
   if(n%3===1){
     rect(21,0,12,13,3,'#e6b17e',shade,1.5);
     for(const q of [-1,1])dot(27+q*3,-2,4.9,q===1?'#3d9658':'#7ab563')
   }else if(n%3===0){
     rect(20,-17,15,14,2.5,cap,shade,1.2);dot(27.5,-10,3.1,wall)
   }else{
     stroke(-40,-15,-40,19,shade,3);
     stroke(-37,-15,-37,19,'#ffffffa6',1.6)
   }
   for(const x of [-38,23]){
     rect(x,21,8,3,1,shade+'75');rect(x+2,25,7,2,1,shade+'52')
   }
   if(n>0&&(n+1)%5===0){
     rect(-45,-20,15,18,2,ink);
     label(String(n+1),-37.5,-11,n>98?7.8:10.4,'#ffdf7c')
   }
   c.restore()
 }
 function crane(g){
    const q=g.hook,t=g.phase==='swing'?0:Math.min(1,g.elapsed*3.9);
    const bx=X(q.base),by=Y(q.anchor),x=X(q.x),y=Y(q.y+H*.5+.115);
    const tx=x+(bx-x)*t,ty=y+(by-y)*t;
    c.save();c.lineCap='round';c.lineJoin='round';
    const cable=Math.max(1.5,u*.045);
    stroke(bx,0,bx,by,'#173a54',cable*1.62);
    stroke(bx-.2*cable,0,bx-.2*cable,by,'#f0a645',cable*.73);
    stroke(bx,by,tx,ty,ink,cable*1.52);
    stroke(bx,by,tx,ty,'#ffcc68',cable*.60);
    c.translate(bx,by);c.scale(u*.01,u*.01);
    rect(-18,-10,36,18,4,ink);
    rect(-16,-8,32,13,3,'#ffbf47');
    for(const n of [-1,0,1])stroke(n*10-2,2,n*10+2,-5,'#a65631',3.35);
    dot(0,5,6,ink);dot(0,5,2.5,'#fff0a8');c.restore();
    if(t>=1)return;
    c.save();c.translate(tx,ty);c.scale(u*.01,u*.01);
    const open=t*16;
    for(const s of [-1,1]){
       stroke(0,-1,(25+open)*s,8,ink,4.5);
       rect((25+open)*s-5,5,10,9,2,'#f6b044',ink,2.2)
    }
    rect(-8,-5,16,11,3,'#ffa93d',ink,2.3);
    dot(0,-.3,2.3,'#fff5c4');c.restore()
 }
 function guide(g){
    const q=g.hook,x=X(q.landing),y=Y(q.bottom),a=X(q.base);
    const perfect=q.perfect&&q.safe;
    const paint=!q.safe?'#ff735e':perfect?'#caff78':'#fff8ce';
    c.save();c.lineCap='round';c.globalAlpha=.94;
    c.setLineDash([Math.max(1.5,u*.026),Math.max(2.2,u*.068)]);
    stroke(X(q.x),Y(q.y-H*.5)+2,x,y-4,ink+'8f',2.4);
    stroke(X(q.x),Y(q.y-H*.5)+2,x,y-4,'#fff9db',1.17);
    c.setLineDash([]);
    const d=Math.max(3,u*q.tolerance);
    const l=X(q.lo),r=X(q.hi);
    if(g.height>1){
      if(l>a-.47*u)stroke(a-.48*u,y-.5,l,y-.5,'#fb7157',2.6);
      if(r<a+.47*u)stroke(r,y-.5,a+.48*u,y-.5,'#fb7157',2.6)
    }
    if(!q.correct)rect(a-d,y-3.1,d*2,4.2,1.6,'#bfff79',ink,1);
    else{
      const from=q.correct>0?Math.max(a+d,l):l,to=q.correct<0?Math.min(a-d,r):r;
      if(to>from)rect(from,y-3.1,to-from,4.2,1.6,'#bfff79',ink,1)
    }
    poly([x-4.3,y-10,x+4.3,y-10,x,y-3.5],paint,ink,1.3);
    if(perfect)stroke(l,y-.6,r,y-.6,paint,1.6);
    c.restore()
 }
 function celebration(g,en){
    if(!g.last||g.phase==='over'||g.phase==='debris'||g.phase==='tip')return;
    const q=g.last,t=g.clock-q.at;
    if(t>.88)return;
    const x=X(q.x),y=Y(q.y-H);
    c.save();c.globalAlpha=Math.min(1,(.88-t)*3);
    if(motion&&t<.68){
      for(let i=0;i<(q.perfect?20:9);i++){
         const side=i%2?1:-1,s=t*(1+(i*13%11)*.09),px=x+side*(.43+s*.83)*u;
         const py=y+u*(-s*(1.12+.44*Math.sin(i*14))+s*s*1.22);
         c.save();c.translate(px,py);c.rotate(s*11+i);
         c.fillStyle=['#ffce49','#fff6d1','#8dffcb'][i%3];c.fillRect(-1.5,-2,3,5);c.restore()
      }
    }
    const size=Math.max(10,Math.min(15,w*.046)),score='+'+q.points;
    const popup=q.perfect?(en?'Perfect':'完美')+' ×'+q.combo+'   '+score:score;
    const py=Y(q.y)+u*.38-Math.min(1,t*1.7)*u*.12;
    c.font='850 '+size+'px "Segoe UI","Microsoft YaHei UI",sans-serif';
    const width=c.measureText(popup).width+17;
    rect(x-width/2,py-size*.78,width,size*1.56,size*.75,'#17314eea',q.perfect?'#ffc54b':'#fff9df',1.2);
    label(popup,x,py,size,q.perfect?'#ffde76':'#fff4d9');c.restore()
 }
 function paint(g,en){
    if(!w||!h)return;
    const alt=g.camY/H,level=Math.min(1,alt/15),small=h<=265;
    const top=small?31:Math.min(50,Math.max(37,w*.14)),space=h-top-(small?12:22);
    // Keep the roof and aim marker above the text and tap target even
    // with a 320-pixel landscape screen or browser controls visible.
    const field=Math.max(22,h-top-49);
    u=Math.max(3,Math.min(w/4.12,space/(small?5.09:5.86),field/3.76))*(1-.21*level);
    const edge=top+Math.min(field,Math.max(3.76*u,space*(.704-.153*level)));
    const age=g.last?g.clock-g.last.at:2;
    base=edge+g.camY*u+(motion&&age<.27?Math.sin(age*48)*Math.exp(-age*17)*u*.048:0);
    shift=w*.5-g.camX*u;day=1-Math.min(1,Math.max(0,(alt-8)/15));
    c.lineJoin='round';c.lineCap='round';sky(w,h,alt,motion?g.clock:0);
    if(Y(0)<h+u)platform();
    const start=Math.max(0,Math.floor((base-h-u)/(u*H)));
    for(let i=start;i<g.blocks.length;i++){
      const b=g.blocks[i],s=i===g.height-1&&age<.16?Math.sin(age/.16*Math.PI)*.065:0;
      building(b.x,b.y,b.n,0,s)
    }
    if(g.phase==='swing'){
       guide(g);building(g.hook.x,g.hook.y,g.height);crane(g)
    }else if(g.phase==='fall'){
       const b=g.payload;building(b.x,b.y,b.n);crane(g)
    }else if(g.phase==='tip'||g.phase==='debris'||g.phase==='over'){
       for(const p of g.fall)building(p.x,p.y,p.n,p.angle)
    }
    celebration(g,en)
 }
 resize();return {resize,paint}
}
