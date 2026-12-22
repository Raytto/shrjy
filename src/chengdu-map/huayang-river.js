 // Vienna Forest Park and the old-town music square face one another
 // across Hualong Bridge. The promenade follows the rendered shore.
 const huayangRiver=(()=>{
   const paths=[
     [[-1875,1883],[-1877,1922],[-1867,1944],[-1832,1947],[-1781,1960],[-1742,1970],[-1701,1990],[-1677,2016],[-1640,2029],[-1631,2072],[-1617,2100],[-1614,2143],[-1617,2182],[-1615,2204]],
     [[-1877,1922],[-1841,1903],[-1770,1898],[-1713,1917],[-1657,1960],[-1614,2033],[-1594,2112],[-1617,2182]],
     [[-1620,1940],[-1657,1960],[-1701,1990]],
     [[-1914,2187],[-1908,2157],[-1898,2120],[-1884,2094],[-1866,2077],[-1828,2072],[-1794,2088],[-1769,2108],[-1746,2154],[-1747,2207]],
     [[-1898,2120],[-1866,2117],[-1830,2108],[-1788,2116],[-1769,2108]],
     [[-1908,2157],[-1919,2153]],
     [[-1948,2184],[-1950,2147],[-1978,2120],[-2008,2139],[-2042,2179]],
     [[-1781,1960],[-1794,1929],[-1770,1898]],
     [[-1660,1907],[-1713,1917]],
   ];
   const walks=[],furniture=[],trees=[];
   let prepared=false;
   function prepare(){
     if(prepared)return;
     prepared=true;
     const rnd=cityRand(952395790);
     for(const [n,pts] of paths.entries()){
       let distance=0;
       for(let i=1;i<pts.length;i++){
         const [x,z]=pts[i-1],[X,Z]=pts[i],len=hypot(X-x,Z-z),co=(X-x)/len,si=(Z-z)/len;
         const half=n===3||n===0?2.26:1.8;
         walks.push({x,z,X,Z,len,co,si,n,distance,half});distance+=len
       }
     }
     function clear(x,z){
       if(x< -2070||x> -1581||z<1884||z>2213)return false;
       if(((x+1830)/34)**2+((z-2108)/24)**2<1)return false;
       for(const a of walks){
         const d=clamp((x-a.x)*a.co+(z-a.z)*a.si,0,a.len);
         if((x-a.x-d*a.co)**2+(z-a.z-d*a.si)**2<4.2**2)return false
       }
       return true
     }
     // Furniture sits in pairs of small bays outside the through path.
     // An empty centre leaves the square usable for informal gatherings.
     for(const [x,z,a] of [[-1853,1940,.08],[-1766,1946,.27],[-1664,1980,.92],
        [-1891,2089,-1.18],[-1828,2065,.04],[-1775,2092,.81],[-1996,2122,-.51]]){
       furniture.push([x,z,a,false],[x+3.2*cos(a),z+3.2*sin(a),a,true])
     }
     function add(x,z){
       if(!clear(x,z)||furniture.some(([u,v])=>(x-u)**2+(z-v)**2<21)||
          trees.some(([u,v])=>(x-u)**2+(z-v)**2<6.9**2))return;
       trees.push([x,z,rnd(),rnd(),rnd()])
     }
     for(const a of walks){
       if(a.n===4||a.n===5)continue;
       for(const side of [-1,1]){
         const step=side===1?14.8:18.1;
         for(let d=(step-(a.distance+(side===1?6:0))%step)%step;d<a.len;d+=step){
           const shift=(6.2+rnd()*1.7)*side;
           add(a.x+d*a.co-shift*a.si,a.z+d*a.si+shift*a.co)
         }
       }
     }
     for(const [x,z,r] of [[-1831,1922,18],[-1751,1934,24],[-1683,1961,20],
        [-1615,2074,14],[-1873,2097,11],[-1757,2136,10],[-1974,2156,14]]){
       for(let i=0;i<15;i++)add(x+(rnd()-.5)*r*2,z+(rnd()-.5)*r*2)
     }
   }
   // Only the stone surface gets a place name. Neither bank extends over
   // the carriageways, water, grass or another deck above/below the path.
   function paving(x,z,y){
     if(z<1880||z>2211||x< -2046||x> -1590||abs(y)>.52)return 0;
     if(((x+1830)/30)**2+((z-2108)/19.5)**2<=1)return 2;
     prepare();
     for(const a of walks){
       const dx=x-a.x,dz=z-a.z,u=dx*a.co+dz*a.si;
       if(u>=-.85&&u<=a.len+.85&&abs(dz*a.co-dx*a.si)<=a.half)
         return a.n===6?3:a.n>=3&&a.n<=5?2:1
     }
     return 0
   }
   function label(x,z,y){
     const n=paving(x,z,y);
     if(!n||onRoad(x,z,y)||water(x,z))return '';
     const en=!!globalThis.parkLanguage?.en;
     if(n===1)return en?'Vienna Forest Park':'维也纳森林公园';
     if(n===2)return en?'Huayang Music Square':'华阳音乐广场';
     return en?'Jinjiang Riverside Walk':'锦江 · 滨江步道'
   }
   function walkway(g,a,detail){
     const width=a.half;
     const point=(u,v,y)=>[a.x+a.co*u-a.si*v,y,a.z+a.si*u+a.co*v];
     const strip=(u,v,l,r,y,c)=>g.quad(point(u,l,y),point(u,r,y),point(v,r,y),point(v,l,y),c);
     strip(-.85,a.len+.85,-width,width,.048,0xb4ae9d);
     if(!detail)return;
     strip(0,a.len,-width,-width+.24,.055,0x887f70);
     strip(0,a.len,width-.24,width,.055,0x887f70);
     for(let u=1;u<a.len-.12;u+=4.6)strip(u,u+.11,-width+.24,width-.24,.056,0x9a9382)
   }
   function square(g){
     const centre=[-1830,.067,2108],n=36;
     const pt=(i,r)=>[-1830+cos(i*TAU/n)*r,.067,2108+sin(i*TAU/n)*r*.65];
     const bands=[[3.2,0x987a56],[4.1,0xe5d3ab],[10.5,0xb8ad96],
       [11,0x897c68],[19.7,0xc9bda6],[20.5,0x9b8d77],[28,0xc4b59c],[30,0x8b8172]];
     for(let i=0;i<n;i++){
       let prev=0;
       for(const [r,color] of bands){
         const c=i%3===0&&r===28?0xb7a68d:color;
         if(prev)g.quad(pt(i,prev),pt(i,r),pt(i+1,r),pt(i+1,prev),c);
         else g.triangle(centre,pt(i,r),pt(i+1,r),c);
         prev=r
       }
     }
   }
   function furnishing(g,x,z,a,lamp){
     const first=g.index.length;
     if(lamp){
       const steel=0x354849;
       box(g,x,0,z,.31,.28,.31,a,steel);
       box(g,x,.28,z,.13,3.24,.13,a,steel);
       box(g,x,3.46,z,.47,.52,.47,a,0xffdb94,-3);
       box(g,x,3.98,z,.64,.105,.64,a,steel);
       CityProps.tag(g,first,'lamp',x,0,z,.19,3.49,steel,
         CityProps.body(x,3.78,z,.6,.66,.6,steel,-a)).head=[x,3.72,z]
     }else{
       const wood=0xa56b43;
       for(const side of [-1,1])box(g,x+side*.78*cos(a),0,z+side*.78*sin(a),.18,.39,.55,a,0x625e5a);
       for(const j of [-1,0,1])box(g,x-j*.207*sin(a),.39,z+j*.207*cos(a),2.07,.085,.186,a,wood);
       CityProps.tag(g,first,'sign',x,0,z,.51,.47,wood,CityProps.body(x,.25,z,2.08,.46,.65,wood,-a))
     }
   }
   function* render(g,t,level){
     prepare();
     const detail=level===3,here=x=>floor(x/tileSpan)===t.i;
     for(const a of walks)if(here((a.x+a.X)*.5))walkway(g,a,detail);
     if(here(-1830))square(g);
     const open=(x,z,r)=>{
       const q=fine.get(cell(x,z));
       if(water(x,z)||q&&(q.ways.some(s=>nearCurve(s,x,z,r+1.8))||
         q.water.some(s=>nearCurve(s,x,z,r+1.4))||lotHit(q,x,0,z,r+1,8,.25,true)))return false;
       return !g.props?.some(o=>(o.x-x)**2+(o.z-z)**2<(r+1.1)**2)
     };
     for(const p of furniture)if(here(p[0])&&open(p[0],p[1],1.4))furnishing(g,...p);
     yield;
     let count=0;
     for(const [x,z,size,width,tint] of trees){
       if(!here(x)||!open(x,z,3.35))continue;
       if(detail)bed(g,x,z,.12,3.4+size,3.1+width,0x648745);
       streetOak(g,x,z,size,width,tint,detail);
       if(++count%22===0)yield
     }
   }
   return Object.assign(render,{paving,label})
 })();
