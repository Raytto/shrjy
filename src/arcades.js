/* @include city/downtown/excavations.js */
// Keep the same SKP Y bridge, light box and two planted terraces at -7.20.
// Bounds follow the 2 m paving grid. An empty quadtree leaf never emits road
// geometry and cannot later be picked as a piece of floating pavement.
const Arcades=(()=>{
 const X=-497,Z=-3252,base=-7.2;
 const mallAt=(x,z)=>x>=-556&&x< -438&&z>=-3306&&z< -3198;
 const inside=(x,z)=>mallAt(x,z)||!!CenturyWorks.at(x,z);
 const level=(x,z)=>CenturyWorks.at(x,z)?.level??base;
 const soil=(x,z)=>mallAt(x,z)?base-.275:level(x,z);
 function cut(x,z,s){
   const works=CenturyWorks.overlap(x,z,s);
   if(!works&&(x>=-438||z>=-3198||x+s<=-556||z+s<=-3306))return null;
   const n={x,z,s,i:-1,sub:null};
   if(s>2&&(works?works>0:!(mallAt(x,z)&&mallAt(x+s-.01,z+s-.01)))){
      const r=s*.5;
      n.sub=[slabNode(x,z,r),slabNode(x+r,z,r),slabNode(x,z+r,r),slabNode(x+r,z+r,r)]
   }
   return n
 }
 function shift(o,y){
   o.y+=y;
   for(const r of o.draw){r.m.elements[13]+=y;r.B.mesh.setMatrixAt(r.k,r.m);r.B.dirty=true}
 }
 function build(){
   for(const o of parts){
     const mall=o.b?.name==='成都 SKP · K 大道'||o.b?.name==='成都 SKP · 露台';
     if(!mall&&(o.b||!mallAt(o.x,o.z)))continue;
     if(mall){
       o.b.kind='sunken';o.b.basement=base
     }
     if(!mall&&(abs(o.z-Z)>41||abs(o.x-X)>48)){
       // The existing park trees at the edge sit on the planted lip.
       // Suppress the old prop only where a gallery replaces its footprint.
       setHidden(o);continue
     }
     shift(o,base)
   }
   const b=site('成都 SKP · 下沉广场',X,Z,118,108,7.2,2,0,'sunken');
   b.basement=base;
   const put=(type,x,y,z,w,h,d,c,t=48,l=0)=>blockAt(b,l,type,x,y,z,w,h,d,c,t);
   const light=0xffdf9e,brass=0x926940,stone=0xd6c6b0,coal=0x4e4944;
   for(let i=0;i<18;i++)for(let j=0;j<16;j++){
     const x=(i-8.5)*118/18,z=(j-7.5)*108/16;
     put('floor',x,base-.137,z,118/18,.274,108/16,(i===8||i===9||j%6===3)?0xe7dace:(i+j)%3?0xbca897:0xcdbca9)
   }
   // Retaining walls, bronze coping, planted upper edges and a continuous
   // lit B1 balcony. The landing on the north side connects both floors.
   for(const s of [-1,1]){
     for(let i=-7;i<=7;i++){
       const x=118*i/15,z=s*53.55;
       const gap=s<0?i===0:abs(i)===2||abs(i)===3;
       put('wall',x,-3.74,z,7.873,6.92,.86,stone);
       if(gap)continue;
       const o=put('wall',x,-.46,z,7.87,1.82,.83,brass,5,1);
       band(b,o,x,.476,z,7.874,.104,.87,light,7);
       band(b,o,x,.37,z+s*.58,7.87,.68,1.12,i%2?0x45683c:0x66804a,52);
       put('floor',x,-3.42,s*48.1,7.872,.4,10.99,0xcbaf88,48,1);
       put('trim',x,-3.42,s*42.584,7.86,.11,.067,light,7,1);
       if(i&&abs(i)<6&&!(s===1&&abs(i)===1)){
         const m=(i+7+Number(s>0))%4;
         const id=[602,603,604,607][m];
         put('wall',x,-1.64,s*51.33,7.84,3.16,3.54,0x362a25,4,1);
         put('wall',x,-2.05,s*49.445,7.42,2.28,.34,0xb1d4d6,391,1);
         boardAt(b,1,x,-.65,s*49.21,6.86,.84,id,s>0?PI:0,coal);
         for(const a of [-1,1])put('core',x+a*3.756,-1.64,s*49.12,.2,3.19,.33,brass,5,1)
       }
       if(abs(i)>1)put('trim',x,-2.76,s*42.78,7.86,.92,.17,0x92b5bd,6,1)
     }
     for(let j=0;j<14;j++){
       const z=(j-6.5)*108/14;
       put('wall',s*58.53,-3.55,z,.94,7.1,108/14+.008,stone);
       put('trim',s*58.3,.38,z,1.45,.76,108/14+.009,0x739853,52,1);
       if(j<2||j>11)continue;
       put('floor',s*54.4,-3.42,z,9.4,.4,108/14+.014,stone,48,1);
       put('trim',s*49.64,-3.41,z,.14,.127,108/14+.015,light,7,1);
       put('trim',s*49.9,-2.76,z,.18,.92,108/14,0x91b5b6,6,1);
       const q=put('core',s*50.23,-5.39,z-3.6,.54,3.62,.54,brass,5);
       band(b,q,s*49.91,-5.4,z-3.6,.083,3.38,.081,light,7);
       for(let f=0;f<2;f++){
         const y=base+f*3.98;
         put('wall',s*57.32,y+1.54,z,1.5,3.08,7.71,0x785841,4,f);
         put('wall',s*56.5,y+1.16,z,.32,2.32,7.45,0x9ebec5,391,f);
         boardAt(b,f,s*56.28,y+2.72,z,6.77,.79,[602,603,604,607][(j+f)%4],-s*HPI,coal)
       }
     }
   }
   // Finish the B1 corners and connect the south stair landings. A
   // visitor can loop the light well without returning to the street.
   for(const s of [-1,1]){
     for(const t of [-1,1]){
       put('floor',s*54.34,-3.42,t*40.57,9.32,.4,4.04,stone,48,1);
       put('trim',s*49.801,-2.765,t*40.57,.242,.91,4.04,0x9eb6c1,6,1);
       put('trim',s*49.641,-3.39,t*40.57,.11,.115,4.04,light,7,1)
     }
     put('floor',s*25.99,-3.42,43.68,2.99,.4,4.14,stone,48,1);
     put('floor',s*13.22,-3.42,43.68,3.19,.4,4.14,stone,48,1)
   }
   // Brass-edged garden islands and seats. Their open side faces the
   // lower avenue. The trunks and the leaves are ordinary breakable props.
   for(const s of [-1,1])for(const [dx,z] of [[14.3,10.8],[31.8,-28.4],[42,37.5],[11,-27]]){
     const x=s*dx;
     const ring=blockAt(b,0,'bench',x,base+.31,z,4.94,.62,4.94,brass,4,0,1,1,1,pillars);
     band(b,ring,x,base+.608,z,5.08,.105,5.08,light,7,0,0,0,1,1,pillars);
     band(b,ring,x,base+.689,z,4.927,.06,4.927,0x4a7841,52,0,0,0,1,1,pillars);
     const o=anchor(null,'tree',X+x,base+2.7,Z+z,.32,4.24,.32,0x684832);
     form(o,X+x,base+2.33,Z+z,.316,3.77,.316,0x76523c,51,0,0,0,1,1,1,pillars);
     for(let i=0;i<4;i++){
       const a=i*PI*.5+x*.051;
       form(o,X+x+.814*sin(a),base+4.14+.35*i,Z+z+.844*cos(a),3.158,2.67,3.4,i%2?0x527e36:0x769742,52,a,.31,0,1,1,1,greens)
     }
     for(let j=-3;j<=3;j++){
       const a=j*.344+(s>0?-HPI:HPI),u=x+sin(a)*2.83,v=z+cos(a)*2.83;
       const seat=blockAt(b,0,'bench',u,base+.496,v,.965,.16,.83,0xb88c66,51,a);
       band(b,seat,u,base+.23,v,.33,.464,.348,coal,4,a)
     }
   }
   function stairs(x,s,w){
     let q=54,y=0;
     for(let phase=0;phase<2;phase++){
       const n=phase?18:15,h=phase?3.98:3.22;
       if(phase){put('floor',x,y-.19,s*(q-1.935),w+.04,.38,3.88,stone,48,1);q-=3.87}
       for(let i=0;i<n;i++){
         const z=s*(q-.285),top=y-(i+1)*h/n;
         const o=put('floor',x,top-.176,z,w,.352,.572,stone,48,phase?0:1);
         band(b,o,x,top-.062,z-s*.286,w,.06,.047,i%3?brass:light,i%3?4:7);
         for(let t of [-1,1]){
           const a=x+t*w*.5;
           const r=put('trim',a,top+.396,z,.25,.868,.58,brass,5,phase?0:1);
           band(b,r,a,top+.85,z,.28,.084,.605,light,7)
         }
         q-=.57
       }
       y-=h
     }
     boardAt(b,0,x,-4.38,s*(54-15*.57-1.94),w-.45,1.06,605,s<0?0:PI,coal);
     boardAt(b,1,x+w*.5+2.83,1.08,s*54.24,5.2,1.16,606,s>0?0:PI,coal);
     for(const i of [-1,1])put('trim',x+w*.5+2.83+i*2.25,.32,s*54.24,.139,.65,.176,brass,4,1)
   }
   stairs(0,-1,7.86);for(const s of [-1,1])stairs(s*19.67,1,9.8);
   CenturyWorks.build()
 }
 return {inside,cut,shift,build,level,soil}
})();