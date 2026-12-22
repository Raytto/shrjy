// One coordinate system and one brush for the editor and the wall.
// Coordinates are quantised independently, so distances use the 3:1 slate.
const ink=(()=>{
 const width=1536,height=512,limit=4095;
 const colors=['#fffced','#ffdc60','#ff9eae','#89dcff','#ffa55c','#acf591'];
 const widths=[3.5,5.6,8,12,18],fonts=[36,48,62,80,108];
 const clip=n=>Math.max(0,Math.min(limit,Math.round(n)));
 function point(rect,x,y){
   return [clip((x-rect.left)*limit/rect.width),clip((y-rect.top)*limit/rect.height)]
 }
 function words(text){
   return Array.from(String(text).replace(/[\x00-\x1f\x7f-\x9f\u200b\u202a-\u202e\u2066-\u2069]/g,'').trim()).slice(0,30).join('')
 }
 // Reduce one gesture to one packet and one undo unit. Split at the
 // largest deviation first so corners survive even on a long, slow line.
 function simplify(pts,budget=128){
   if(pts.length<=budget*2)return pts.slice();
   const kept=[0,pts.length-2],ranges=[];
   function segment(a,b){
     if(b<=a+2)return;
     const x=pts[a]*3,y=pts[a+1],dx=pts[b]*3-x,dy=pts[b+1]-y,l=dx*dx+dy*dy;
     let best=.25,cut=0;
     for(let i=a+2;i<b;i+=2){
       const u=pts[i]*3-x,v=pts[i+1]-y,t=l?Math.max(0,Math.min(1,(u*dx+v*dy)/l)):0;
       const d=(u-t*dx)**2+(v-t*dy)**2;
       if(d>best){best=d;cut=i}
     }
     if(cut)ranges.push({a,b,cut,best})
   }
   segment(0,pts.length-2);
   while(ranges.length&&kept.length<budget){
     let j=0;
     for(let i=1;i<ranges.length;i++)if(ranges[i].best>ranges[j].best)j=i;
     const {a,b,cut}=ranges.splice(j,1)[0];
     kept.push(cut);segment(a,cut);segment(cut,b)
   }
   const result=[];
   for(const i of kept.sort((a,b)=>a-b))result.push(pts[i],pts[i+1]);
   return result
 }
 function append(path,x,y){
   const p=path.pts,n=p.length;
   if(n&&Math.abs(p[n-2]-x)*3+Math.abs(p[n-1]-y)<4)return;
   p.push(x,y);
   if(p.length>1024)path.pts=simplify(p,256)
 }
 function stroke(g,row){
   const pts=row?.pts;
   if(!pts||pts.length<2)return;
   const index=(row.size||2)-1,color=colors[row.color]||colors[0];
   const x=pts[0]*width/limit,y=pts[1]*height/limit;
   g.fillStyle=g.strokeStyle=color;g.globalAlpha=.95;
   if(row.text){
     const size=fonts[index]||48,text=words(row.text);
     g.font='600 '+size+'px "Kaiti SC","KaiTi","Microsoft YaHei",sans-serif';
     g.textAlign='center';g.textBaseline='middle';
     const half=Math.min(width-24,g.measureText(text).width)/2+10;
     g.fillText(text,Math.min(width-half,Math.max(half,x)),
       Math.min(height-size*.65,Math.max(size*.65,y)),width-24);
   }else{
     const w=widths[index]||5.6;
     g.lineWidth=w;g.lineJoin=g.lineCap='round';g.beginPath();
     if(pts.length===2){g.arc(x,y,w*.5,0,Math.PI*2);g.fill()}
     else{
       g.moveTo(x,y);
       for(let i=2;i<pts.length;i+=2)g.lineTo(pts[i]*width/limit,pts[i+1]*height/limit);
       g.stroke()
     }
   }
   g.globalAlpha=1
 }
 function paint(g,rows){
   g.clearRect(0,0,width,height);
   for(const row of rows)stroke(g,row)
 }
 return {width,height,limit,clip,colors,point,words,simplify,append,stroke,paint}
})();
