 // Low terraced planting inside the cloverleaf. Independent seed and ground
 // checks prevent trees on the roadway and preserve the eastbound launch line.
 function parkland(){
    const basins=RoadReal.ringLawns;if(!basins)return;
    let seed=8307292;
    const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    const contains=(p,x,z)=>{
       let in0=false;
       for(let j=0,k=p.length-1;j<p.length;k=j++){
         const a=p[j],b=p[k];
         if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])in0=!in0
       }
       return in0
    };
    const empty=(x,z,w,h)=>{
       if(!(RoadReal.clearLane(x,z,w+1.73)&&abs(RoadReal.avenueX(z)-x)>w+41)||isRiver(x,z))return false;
       if(z>-2827-w&&z< -2788+w&&x>-427-w&&x< -43+w)return false;
       const blocks=viaCells.get(dkHash(x,z));
       if(blocks)for(const r of blocks){
         const dx=x-r.x,dz=z-r.z;
         if(abs(dx*r.co+dz*r.si)<r.half+w+1.13&&abs(dz*r.co-dx*r.si)<r.width*.5+w+1.57)return false
       }
       let ok=true;
       region(x,z,w+1.38,o=>{
          if(o.dead||!ok||o.y-o.h*.5>h+.41||o.y+o.h*.5<.045||o.type==='pave')return;
          if(abs(o.x-x)<w+o.w*.5&&abs(o.z-z)<w+o.d*.5)ok=false
       });return ok
    };
    function plant(x,z,s,tone=0){
       if(dim[2]>3828||dim[1]>2862||!empty(x,z,2.91*s,7.39*s))return;
       const h=5.42*s,w=.346*s;
       const o=anchor(null,'tree',x,h*.5,z,w,h,w,0x634531);
       draft(o,x,1.919*s,z,w,3.799*s,w,0x68452e,51,0,0,0,stat);
       const set=tone===1?[0x957f2b,0xcdaf41,0xe6bf4b,0xfae88d]:tone===2?[0x275537,0x327342,0x3e8145,0x79a23d]:[0x3d742e,0x568736,0x80a443,0xa3b948];
       const k=rnd()*TAU;
       draft(o,x,4.29*s,z,4.058*s,3.97*s,4.04*s,set[0],52,k,0,0,greens);
       for(let i=0;i<5;i++){
          const a=k+TAU*(i*.2),d=(1.02+.49*rnd())*s,H=(3.92+.75*rnd())*s;
          draft(o,x+d*cos(a),H,z+d*sin(a),2.54*s,2.92*s,2.53*s,set[i<2?1:2],52,a,0,0,greens)
       }
       draft(o,x-.39*s,5.65*s,z+.138*s,3.292*s,2.544*s,3.233*s,set[3],52,k,0,0,greens);
       count('trees')
    }
    function bed(x,z,turn,col,flower=false,size=1){
       if(dim[2]>3826||dim[1]>2872||!empty(x,z,1.53*size,1.123))return;
       const c=cos(turn),s=sin(turn),L=size*3.224,W=size*1.336;
       const o=anchor(null,'trim',x,.355,z,abs(c)*L+abs(s)*W,.699,abs(c)*W+abs(s)*L,0x588638,0,false);
       draft(o,x,.294,z,L,.527,W,0x396e31,52,-turn,0,0,stat);
       for(let i=-1;i<=1;i++){
          const k=i*size*.987;
          draft(o,x+c*k,.616+rnd()*.18,z+s*k,1.53*size,.802,1.39*size,col,52,-turn,0,0,greens);
          if(flower)draft(o,x+c*k,.991,z+s*k,.887*size,.394,.726*size,i?0xffbc49:0xff7756,0,-turn,0,0,greens)
       }
       count('beds')
    }
    function border(p,rate,flowers=true){
       for(let i=0;i+1<p.length;i++){
          const [x,z]=p[i],dx=p[i+1][0]-x,dz=p[i+1][1]-z,L=hypot(dx,dz);
          for(let j=0;j<L;j+=rate)bed(x+dx*j/L,z+dz*j/L,atan2(dz,dx),j%10<4?0x83ab3b:0x56883f,flowers&&j%14<6,1.114)
       }
    }
    border([...basins[0],basins[0][0]],3.66);
    border([[-280,-2768],[-254,-2761],[-232,-2747],[-206,-2740],[-188,-2740]],3.78);
    border(basins[1],5.19,false);
    border([[-333,-2839],[-336,-2874],[-332,-2946],[-331,-3009]],4.51);
    for(const p of basins){
       const xx=p.map(t=>t[0]),zz=p.map(t=>t[1]);
       for(let i=0;i<286;i++){
          const x=mix(min(...xx),max(...xx),rnd()),z=mix(min(...zz),max(...zz),rnd());
          if(!contains(p,x,z)||p===basins[0]&&abs(x+232)<19&&abs(z+2747)<12)continue;
          plant(x,z,.64+rnd()*.547,rnd()<.16?1:rnd()<.5?2:0)
       }
    }
    // Clustered groves soften the concrete inside both north-side exits.
    for(const [x0,z0,W,D,n] of [[-260,-2884,35,32,32],[-170,-2927,86,37,49],[-488,-2866,97,16,39],[-372,-2972,17,72,29],[-171,-2748,14,15,14],[-327,-2860,13,35,24]]){
       for(let j=0;j<n;j++)plant(x0+(rnd()-.5)*W*2,z0+(rnd()-.5)*D*2,.68+rnd()*.44,rnd()<.12?1:2)
    }
    for(let s of [-1,1])for(let i=0;i<31;i++){
       const z=-3078+i*6.04;
       plant(-324+s*(s>0?33:24)+2.41*sin(i*.22),z,.873+.183*rnd(),i%8===1?1:0)
    }
    // Keep the southern park entrance and the whole race footprint unobstructed.
 }
 // The magnolia luminaires continue from the avenue across the central
 // planting. Unlike the edge trim, these independent columns can be knocked down.
 function petals(b){
    for(const q of both)for(let s=13.8;s<b.total-8;s+=39.15){
       const r=at(b,s),v=q*19.42,h=10.84,metal=0x936e4c;
       const o=support(r,v,h*.5,.369,h,.373,metal,true,owner(r,v),'pole');
       o.roadKind='lamp';o.avenueFlower=true;
       sign(o,r,1,v,h*.5,.214,h,.216,metal,4);
       sign(o,r,1,v,.56,.49,1.131,.482,0x665337,4);
       sign(o,r,1,v,1.153,.513,.16,.481,0xc8a268,4);
       function arm(k,j,height,c){
          const tip=point(r,v+k,height,j),base=point(r,v,h-1.79,0);
          beam(o,base,tip,.153,.157,metal,4,street);
          draft(o,tip[0],tip[1]+.365,tip[2],.456,.839,.443,c,7,0,-j*.123,k*.128,greens)
       }
       for(const side of both){
          arm(1.767*side,0,h+.158,0xffedcd);
          arm(.985*side,0,h+.78,0xffdeb2);
          arm(0,side*1.543,h+.246,0xfff4ce)
       }
       arm(0,0,h+1.423,0xffeed4);
       const [x,y,z]=point(r,v,h+.782,.027);
       lamps.push({o,x,y,z});
       count('magnolias')
    }
 }
 function airline(){
    const center=-2806;
    for(const q of both){
       for(let i=0;i<20;i++){
          const x=-266.7+i*9.82;
          if(x> -196&&x< -151)continue;
          const z=center+q*5.29,o=anchor(null,'trim',x,.103,z,.54,.207,.361,steel,0,true);
          draft(o,x,.07,z,.54,.138,.361,steel,4);
          draft(o,x,.166,z,.354,.081,.199,0xb783fc,7);
          pulse(o,{x,y:0,z,si:0,co:1,grade:0},0,.267,0,i*.913,0xe8c4ff,.192)
       }
    }
 }
