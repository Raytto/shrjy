 // Static BRT landmarks. Remeasure both directions locally, since a public
 // stop node can be on a carriageway or in the median. Double-sided stations
 // share a canopy. At Shuangqiaozi the busway follows separate lower decks.
 const brtStops=[];
 function prepareStops(){
   for(const [ref,x,z,name] of brtNodes){
     const anchor=nearest(x,z,null,41,v=>v.r.name==='二环高架路'||v.r.name.includes('快速公交'));
     if(!anchor)continue;
     const {s}=anchor,co=s.co,si=s.si,split=s.r.kind==='service';
     const isRing=b=>b.r.name==='二环高架路';
     const accept=b=>split?b.r.name.includes('快速公交'):isRing(b)&&b.co*co+b.si*si>.85;
     const opposite=b=>isRing(b)&&b.co*co+b.si*si<-.85;
     const pts=[];
     for(let i=0;i<=8;i++){
       const d=43.5*(i/8-.5),a=x+co*d,b=z+si*d;
       const u=nearest(a,b,null,46,accept),v=split?null:nearest(a,b,null,46,opposite);
       if(!u||!split&&!v)break;
       const left=(u.x-a)*(-si)+(u.z-b)*co-u.s.half;
       const right=split?left-3.24:(v.x-a)*(-si)+(v.z-b)*co+v.s.half;
       const offset=(left+right)*.5,median=max(.54,left-right),h=v?max(u.y,v.y):u.y;
       const X=a-si*offset,Z=b+co*offset;
       const upper=fine.get(cell(X,Z))?.ways.some(v=>nearCurve(v,X,Z,4.4)&&height(v,X,Z)>h+1.3&&height(v,X,Z)<h+6.53);
       pts.push({x:X,z:Z,y:h+.075,w:median*.5,upper})
     }
     if(pts.length!==9)continue;
     const p=pts[4],t=tile(p.x,p.z);
     const info={id:ref,name,x:p.x,z:p.z,y:p.y,pts,co,si,split,index:streetNameSlots+brtStops.length};
     brtStops.push(info);(t.stops??=[]).push(info)
   }
 }
 function stationSign(c,b){
   c.save();c.translate(b.index%8*256,floor(b.index/8)*64);
   c.fillStyle='#11475a';c.fillRect(0,0,256,64);
   c.fillStyle='#e59635';c.fillRect(0,56,256,8);
   c.fillStyle='#eeb443';c.font='900 22px sans-serif';c.textAlign='left';
   c.fillText('BRT',7,37,43);c.fillStyle='#fff5e6';
   c.textBaseline='middle';c.textAlign='center';c.font='700 31px "Microsoft YaHei UI",sans-serif';
   c.fillText(b.name.replace(/（.+?）/g,''),152,30,192);c.restore()
 }
 function station(g,b,lod){
   const {co,si,pts,index}=b,a=atan2(si,co);
   const point=(p,r,h,d=0)=>[p.x-r*si+co*d,p.y+h,p.z+r*co+si*d];
   const roof=2.69;
   for(let i=0;i<pts.length;i++){
     const p=pts[i];
     const L=(r,h,d)=>point(p,r,h,d);
     // Keep the boarding platform independent of the breakable shelter.
     const q=pts[i-1],M=(r,h)=>point(q,r,h),w=p.w,j=q?.w;
     if(i){
       g.quad(L(-w,.29),L(w,.29),M(j,.29),M(-j,.29),0xc0b9a4);
       g.quad(L(-w,-.54),L(w,-.54),M(j,-.54),M(-j,-.54),0x91938c);
       for(const s of [-1,1])g.quad(L(s*w,-.54),L(s*w,.29),M(s*j,.29),M(s*j,-.54),0xb8c2b8)
     }
     const first=g.index.length;
     if(lod===3&&!p.upper){
       box(g,p.x,p.y+.24,p.z,.25,4.13,.26,a,0x648a8d);
       box(g,p.x,p.y+4.06,p.z,.21,.19,roof*1.91,a,0xccdbce);
       if(i%4===2)for(const side of [-1,1]){
         const pos=side*1.82,d=side*2.38;
         const h=2.7;
         g.quad(L(pos,h,-d),L(pos,h,d),L(pos,h+1.14,d),L(pos,h+1.14,-d),index,-8,1,1);
         const k=L(pos,h+1.13,0);box(g,k[0],k[1],k[2],4.87,.49,.11,a,0x42686d)
       }
     }
     const canopy=i&&!p.upper&&!q.upper;
     if(canopy)for(const side of [-1,1]){
       const r=side*roof;
       g.quad(L(0,4.55),L(r,4.26),M(r,4.26),M(0,4.55),0x75a3a6);
       g.quad(L(r,4.26),L(r,4.02),M(r,4.02),M(r,4.26),0xe2aa48,-3);
       if(lod===2)continue;
       const x=side*min(2.36,w-.06),z=side*min(2.36,j-.06);
       g.quad(L(x,.27),L(x,1.37),M(z,1.37),M(z,.27),0x427078);
       g.quad(L(x,1.37),L(x,1.43),M(z,1.43),M(z,1.37),0xe9d59b,-3);
       g.quad(L(r*.86,4.05),L(r*.78,4.05),M(r*.78,4.05),M(r*.86,4.05),0xffedc2,-3)
     }
     if(g.index.length>first){
       const shade=canopy?CityProps.body((p.x+q.x)*.5,p.y+4.27,(p.z+q.z)*.5,
          hypot(p.x-q.x,p.z-q.z),.55,roof*2,0x75a3a6,-a):null;
       CityProps.tag(g,first,'stop',p.x,p.y+.24,p.z,.26,4.13,0x648a8d,shade)
     }
   }
 }
