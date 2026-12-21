 // Build short, indexed runs once. A tile never needs to redraw an entire city path.
 const meta=[],plain=[],pool=new Map(),overlays=[];
 const dot=(x,z)=>Math.floor(x/128)*2048+Math.floor(z/128);
 const mainGrey='#555e61',auxGrey='#61696a',light='#eff0df',gold='#eec14e',softGrey='#71797b',stone='#b5b9ad',chrome='#d4d9c8',grass='#638d49',lightGrass='#789f56',green='#477f42';
 function stroke(g,p,w,c,dash=[]){
   g.strokeStyle=c;g.lineWidth=w;g.setLineDash(dash);g.beginPath();g.moveTo(p[0][0],p[0][1]);
   for(let i=1;i<p.length;i++)g.lineTo(p[i][0],p[i][1]);
   g.stroke()
 }
 function mask(g){
   g.save();g.lineJoin='round';g.lineCap='butt';
   for(const q of roads)stroke(g,q.pts,q.drive,'#fff');
   stroke(g,westSlip,7.03,'#fff');
   g.restore()
 }
 function ink(p,w,c,dash=null,shade=null,off=0){
   if(p.length<2)return;
   const margin=w*.5+.76;
   let a=1e9,b=a,d=-a,e=d;
   for(let i=0;i<p.length;i++){
      const v=p[i];
      a=Math.min(a,v[0]);b=Math.min(b,v[1]);d=Math.max(d,v[0]);e=Math.max(e,v[1]);
   }
   a-=margin;b-=margin;d+=margin;e+=margin;
   const o={id:plain.length,p,w,c,dash,shade,off,a,b,d,e,t:0};
   plain.push(o);
   for(let ix=Math.floor(a/128);ix<=Math.floor(d/128);ix++)for(let iz=Math.floor(b/128);iz<=Math.floor(e/128);iz++){
      let key=ix*2048+iz,list=pool.get(key);
      if(!list)pool.set(key,list=[]);
      list.push(o)
   }
 }
 function straight(x,z,ex,ez,w,c,dash,shade){ink([[x,z],[ex,ez]],w,c,dash,shade)}
 function metric(q){
   const pts=q.pts,P=pts.map(([x,z])=>({x,z,s:0,dx:0,dz:0,ux:0,uz:0}));
   for(let j=0;j<P.length-1;j++){
      let a=P[j],b=P[j+1],len=Math.hypot(b.x-a.x,b.z-a.z)||.000001;
      a.dx=(b.x-a.x)/len;a.dz=(b.z-a.z)/len;a.d=len;b.s=a.s+len
   }
   for(let j=0;j<P.length;j++){
      const h=P[Math.max(0,j-1)],k=P[Math.min(j,P.length-2)],m=1/Math.max(.68,1+h.dx*k.dx+h.dz*k.dz);
      P[j].ux=-(h.dz+k.dz)*m;P[j].uz=(h.dx+k.dx)*m
   }
   const r={q,P,len:P[P.length-1].s,cuts:[],runs:[]};
   meta.push(r);return r
 }
 function at(m,s,ofs=0){
   const P=m.P;
   let i=0;while(i<P.length-2&&P[i+1].s<=s)i++;
   const h=P[i],j=P[i+1],r=near((s-h.s)/h.d,0,1);
   return [h.x+h.dx*h.d*r+ofs*(h.ux+(j.ux-h.ux)*r),
       h.z+h.dz*h.d*r+ofs*(h.uz+(j.uz-h.uz)*r)]
 }
 function strip(m,ofs,w,c,dash,shade,a=0,b=m.len){
   for(let u=a;u<b-.001;u+=164){
      const v=Math.min(u+164,b),p=[at(m,u,ofs)];
      for(const j of m.P)if(j.s>u+.01&&j.s<v-.01)p.push([j.x+ofs*j.ux,j.z+ofs*j.uz]);
      p.push(at(m,v,ofs));ink(p,w,c,dash,shade,-u)
   }
 }
 function crossings(){
   for(let i=0;i<meta.length;i++)for(let j=i+1;j<meta.length;j++){
      const a=meta[i],b=meta[j];
      for(let l=0;l<a.P.length-1;l++)for(let k=0;k<b.P.length-1;k++){
         const p=a.P[l],q=b.P[k],s=p.dx*q.dz-p.dz*q.dx;
         if(Math.abs(s)<.22)continue;
         const dx=q.x-p.x,dz=q.z-p.z;
         let u=(dx*q.dz-dz*q.dx)/s,v=(dx*p.dz-dz*p.dx)/s;
         if(u<-.45-b.q.drive*.5||u>p.d+.45+b.q.drive*.5||v<-.45-a.q.drive*.5||v>q.d+.45+a.q.drive*.5)continue;
         if((u<0&&l>0)||(u>p.d&&l<a.P.length-2)||(v<0&&k>0)||(v>q.d&&k<b.P.length-2))continue;
         if(a.q.drive<b.q.drive*2.42){const d=b.q.drive*.5/Math.abs(s)+.78;a.cuts.push([p.s+u-d,p.s+u+d])}
         if(b.q.drive<a.q.drive*2.42){const d=(a.q.kind==='avenue'?40.6:a.q.drive*.5)/Math.abs(s)+.78;b.cuts.push([q.s+v-d,q.s+v+d])}
      }
   }
   for(let m of meta){
      m.cuts.sort((a,b)=>a[0]-b[0]);
      let t=0;for(const [a,b] of m.cuts){
         if(a-t>2.1)m.runs.push([t,Math.min(a,m.len)]);
         t=Math.max(t,b)
      }
      if(m.len-t>1.45)m.runs.push([t,m.len])
   }
 }
 const axisLine=(z0,z1,dx,w,c,dash,shade)=>{
    if(z1<=z0+.011)return;
    const m=meta[0];
    for(let z=z0;z<z1-.001;z+=144){
       const end=Math.min(z1,z+144),p=[[avenueX(z)+dx,z]];
       for(let i=0;i<m.P.length;i++){let a=m.P[i];if(a.z>z+.001&&a.z<end-.001)p.push([a.x+dx,a.z])}
       p.push([avenueX(end)+dx,end]);ink(p,w,c,dash,shade,-z)
    }
 };
 function axisSlots(holes,paintRange){
    let cursor=north;
    for(let [a,b] of holes.sort((u,v)=>u[0]-v[0])){
       if(a>cursor+.025)paintRange(cursor,a);
       cursor=Math.max(b,cursor)
    }
    if(cursor<1880)paintRange(cursor,1880)
 }
 function routeSlots(m){
   const q=m.q,km=q.kind;
   if(km==='avenue')return;
   const d=q.drive*.5;
   for(let [a,b] of m.runs){
     if(b-a<2)continue;
     if(km==='major'||km==='street'){
        for(let sign of [-1,1]){
           strip(m,sign*(d-.17),.148,light,null,null,a,b);
           if(km==='major')strip(m,sign*.225,.154,gold,null,null,a,b);
           const lane=(d-.58)/q.lanes;
           for(let i=1;i<q.lanes;i++)strip(m,sign*(.32+lane*i),.158,'#e8e9da',[3.83,6.02],null,a,b);
           if(q.width>15&&q.width-q.drive>2.9){
              strip(m,sign*(d+.85),.385,'#b4a05a',null,null,a,b);
              strip(m,sign*(d+.85),.086,'#cfba7a',[.52,.22],null,a,b)
           }
        }
        if(km==='street')strip(m,0,.144,gold,null,null,a,b);
     }else if(km==='local'&&q.drive>7.3&&b-a>21){
        strip(m,0,.127,gold,[2.31,3.88],null,a,b)
     }else if(km==='park'){
        for(let sign of [-1,1]){
           strip(m,sign*(d-.21),.121,'#f5eed8',null,null,a,b)
        }
        if(q.width>8.3)strip(m,0,.13,'#f8d164',[2.46,3.6],null,a,b)
     }
   }
 }
