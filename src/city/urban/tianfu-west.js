// The west campus is split by Tianfu 5th Street. G1 and G5 are the
// square east markers. The other six buildings turn around open courts.
const SoftwareWest=(()=>{
 const white=0xe0dfd1,ink=0x354753,paper=0xc9c6b4,rare=0x807864;
 function building(id,x,z,w,d,h,k,main=true){
    const marker=id===1||id===5,storeys=marker?8:h>25?6:5;
    const b=pavilion(x,z,w,d,h,'天府软件园 G'+id+(main?'':' · 庭院侧翼'),{
       floors:storeys,skin:marker?670:187,frame:paper,cap:white,dark:ink,chunk:4,side:k,
       pitch:marker?2.39:1.919,roof:main,sign:main?509:0,rot:.006,portico:marker
    });
    for(let j=0;j<4;j++){
       const f=streetSide(b,j),L=f.len,M=round(L/(marker?3.17:4.86)),N=b.levels;
       for(let l=0;l<N;l++){
          const y=b.step*(l+.5),h=b.step;
          for(let i=0;i<=M;i++){
             const u=(i/M-.5)*(L-1.051);
             const base=!l&&j%2===k%2&&abs(u)<5.12?5.661:0;
             if(!main&&L<19&&i&&i<M)continue;
             const post=f.put(l,'trim',u,y+base*.5,.366,marker?1.218:.716,h-base,.91,white,48);
             if((i+j+id)%4===1)f.trim(post,u+.326,y+base*.5,.822,.142,h-base,.164,rare)
          }
          const rows=round((l+1)*storeys/N)-round(l*storeys/N);
          for(let i=1;i<=rows;i++){
             const p=f.put(l,'trim',0,l*h+i*h/rows-.324,.343,L+.031,.777,1.162,white,48);
             if((l+i+j)%3===1)f.trim(p,0,l*h+i*h/rows-.733,.796,L,.12,.263,ink,4)
          }
          if(l===N-1){
             const e=f.put(l,'wall',0,b.H+.331,.329,L+1.818,.842,2.031,white,48);
             f.trim(e,0,b.H-.219,.928,L+.789,.271,.413,rare,48);
             f.light(e,0,b.H-.381,1.103,L-.541,.073,.129,0xffebb8,0xffcc84)
          }
       }
    }
    if(marker){
       const f=streetSide(b,1);
       f.board(b.levels-1,0,b.H-1.82,1.127,18.388,2.434,509,ink);
       const roof=canopy(f,0,0,6.448,17.113,6.231,ink,paper,true);
       for(let i=-4;i<=4;i++)f.trim(roof,i*1.842,6.696,3.051,.119,.193,6.501,white);
       const p=blockAt(b,b.levels-1,'wall',0,h+1.121,0,19.42,2.29,11.42,0x768383,49);
       band(b,p,0,h+2.342,0,20.608,.253,12.27,white,48)
    }
 }
 function gCampus(){
   building(1,-1852,154,38.51,37.47,35.62,1);
   building(2,-1930.5,181,64.78,17.69,23.11,0);
   building(2,-1954.5,161,16.53,21.63,23.11,3,false);
   building(2,-1906.5,165,16.41,13.67,23.11,1,false);
   building(3,-2001.5,133.5,16.73,62.77,26.08,3);
   building(3,-1981.5,110,22.67,15.72,26.08,0,false);
   building(3,-1986,157.5,13.6,14.74,26.08,0,false);
   building(4,-1914.5,96,64.81,17.73,23.87,2);
   for(let x of [-1939,-1890])building(4,x,112,15.75,13.59,23.87,0,false);
   building(5,-1854,299,38.54,37.81,36.31,1);
   building(6,-1920.5,351,72.57,17.74,26.81,0);
   for(let x of [-1949,-1892.5])building(6,x,335,15.71,13.72,26.81,2,false);
   building(7,-1996,316,17.67,55.78,23.83,3);
   for(let z of [296.5,336])building(7,-1980,z,13.64,15.47,23.83,1,false);
   building(8,-1928.5,282,56.72,17.74,25.37,2);
   building(8,-1949,298,15.65,13.71,25.37,3,false);
   const span=(x,z,U,V,width)=>gallery(91,...refPixel(91,x,z),...refPixel(91,U,V),width,'天府软件园 G 区 · 花廊',false);
   span(-1984,125,-1901,125,3.249);
   span(-1889,124,-1854,124,3.249);
   span(-1974,316,-1875.6,316,3.187);
   for(const [x,z] of [[-1969,173],[-1966,118],[-1880,143],[-1964,331],[-1882,304],[-1906,301]]){
      compactTree(x,z,1.186,round(abs(x-z))%13);
      parkBench(x-2.364,z,-HPI,'天府软件园 G 区 · 绿荫庭院')
   }
   const entrance=(x,z,r)=>kioskSign(91,...refPixel(91,x,z),9.42,r,509);
   entrance(-1813,143,HPI);entrance(-1815,290,HPI);entrance(-1882,195,0);
 }
 // Recessed corner lanterns, red/ochre reveals and a deep rhythm of
 // bronze fins distinguish the E offices from the older stone courts.
 function eFins(b,id){
   const warm=id===1?0xc44033:id===3||id===6?0x9d6c3e:0xd89a38;
   const end=streetSide(b,2),L=end.len;
   for(let l=0;l<b.levels;l++){
      const h=b.step,base=l?0:5.879,H=h-base,y=(l+.5)*h+base*.5;
      const top=l===b.levels-1;
      const skin=end.put(l,'wall',0,y,.213,L-.69,H,.881,0xadd6f1,670,L/13,H/16);
      const inset=top?L*.25:-L*.297;
      for(let j=-12;j<=12;j++){
         const u=j*L/25;
         if(top&&u>0||!l&&u< -L*.136)continue;
         end.trim(skin,u,y,.803,.434,H,.551,0x897a62,48)
      }
      if(!l||top){
         end.trim(skin,inset,y,.824,L*.403,H,.46,top?0x5390b2:warm,top?6:48);
         for(let j=-2;j<=2;j++){
            const u=inset+j*L*.072;
            end.trim(skin,u,y,1.098,top?.091:.839,H-.38,.26,top?ink:0x324664,top?4:6)
         }
      }
      for(const [k,s] of [[1,1],[3,-1]]){
         const f=streetSide(b,k),u=s*f.len*.218;
         if(!top&&l)continue;
         const q=f.put(l,'wall',u,y,.272,f.len*.463,H,.884,top?0xd7e9ff:warm,top?670:48,1,1);
         if(!top)for(let i=-1;i<=1;i++)f.trim(q,u+i*f.len*.132,y,.751,.783,H-.716,.184,0x334655,6)
      }
      if(top){
         end.trim(skin,0,b.H+.176,.75,L+2.14,.451,2.675,white,48);
         end.light(skin,0,b.H-.097,1.884,L+.951,.147,.209,0xfff2ca,0xffd19e)
      }
   }
   if(id===1||id===8)end.board(b.levels-1,-L*.189,b.H-2.173,1.39,15.81,2.62,668,ink)
 }
 return {gCampus,eFins}
})();
plantYard(91,132,171,179,228,({g,radar})=>{
 // Paths and planted courts between the four north and four south wings.
 function path(c,w,...points){g.strokeStyle=c;g.lineWidth=w;g.beginPath();for(const p of points)g.lineTo(...p);g.stroke()}
 const stone=radar?'#737973':'#c5bcaf',sage=radar?'#3c674f':'#72a357';
 path(stone,8,[-2014,125],[-1806,125]);
 path(stone,8,[-2012,316],[-1805,316]);
 for(let x of [-1968,-1880]){
    path(stone,8,[x,79],[x,201]);path(stone,8,[x,260],[x,366])
 }
 for(let [x,z] of [[-1905,147],[-1976,84],[-1853,110],[-1912,300],[-1822,346],[-1998,267]]){
    path(sage,13,[x-11,z],[x+12,z]);
    if(!radar)path('#849453',2.1,[x-12,z+3],[x+11,z+3])
 }
},1);
