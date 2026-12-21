// The bonnet and shoulder heights are independent. All stations are in metres.
// Cabin starts at the base of the windscreen, then A crown, C crown and rear sill.
function special(id,w,d,h,axle,track,r,tyre,rim,rise,roof,cabin,slices){
 let p=classic[id]={id,w,d,h,axle,track,r,tyre,rim,rise,roof,cabin,slices,
   H:d*.5,W:w*.5,race:id===2||id===5||id===6,field:id===3||id===4||id===7,
   dash:id===4||id===3||id===7,estate:id===0||id===7,
   aw:r+(id===4?.105:id===3||id===7?.082:.058)};
 return p
}
// Civic wagon. Long cargo glass and full-height rear lights.
special(0,1.846,4.624,1.513,2.768,1.576,.337,.222,0,.176,1.513,
 [-1.117,-.458,1.382,1.981,.713,.901,.987],
 [[-2.312,.761,.657,.632],[-2.159,.881,.711,.714],[-1.878,.914,.761,.788],[-1.42,.923,.819,.861],[-1.09,.917,.856,.876],[-.68,.907,.805,.887],[.29,.903,.739,.907],[1.401,.923,.816,.939],[1.881,.902,.934,.976],[2.241,.869,1.01,.965],[2.312,.822,.939,.892]]);
// Airport cab, a short notchback with a raised trunk.
special(1,1.848,4.699,1.728,2.78,1.576,.338,.221,0,.182,1.518,
 [-1.116,-.427,.882,1.654,.712,.894,.996],
 [[-2.3495,.771,.629,.623],[-2.215,.883,.693,.725],[-1.813,.918,.754,.792],[-1.363,.924,.826,.852],[-1.105,.913,.85,.869],[-.406,.904,.811,.887],[.446,.905,.804,.915],[1.37,.924,.946,.96],[1.961,.898,.983,.981],[2.29,.874,.96,.933],[2.3495,.803,.894,.836]]);
// Red coupe with a long nose, short deck, two raised dorsal creases.
special(2,1.92,4.565,1.331,2.681,1.631,.354,.26,5,.119,1.331,
 [-.802,-.034,.655,1.843,.657,.84,.906],
 [[-2.2825,.717,.479,.463],[-2.103,.878,.535,.644],[-1.824,.946,.587,.795],[-1.403,.959,.659,.852],[-1.085,.947,.749,.79],[-.899,.916,.794,.799],[-.39,.888,.702,.791],[.42,.922,.679,.819],[.956,.955,.762,.883],[1.389,.96,.87,.939],[1.823,.937,.877,.904],[2.124,.899,.912,.864],[2.2825,.781,.774,.718]]);
// Compact utility pickup. Deep inset bed behind a short double cabin.
special(3,1.91,5.08,1.785,3.071,1.599,.378,.274,3,.245,1.785,
 [-1.262,-.68,.79,1.031,.778,1.103,1.149],
 [[-2.54,.789,.854,.811],[-2.411,.902,.981,.941],[-2.149,.94,1.022,1.027],[-1.537,.954,1.063,1.069],[-1.186,.938,1.091,1.087],[-.233,.926,.977,1.092],[.88,.933,.961,1.113],[1.087,.948,.729,1.126],[1.541,.955,.721,1.129],[2.391,.942,.726,1.121],[2.54,.894,.763,1.082]]);
// Trail scout with an open top, tubular roll cage and folded soft roof.
special(4,1.989,4.91,2.059,2.96,1.661,.424,.307,3,.299,1.931,
 [-1.106,-.802,1.6,1.728,.786,1.144,1.192],
 [[-2.455,.754,.595,.609],[-2.294,.841,.66,.713],[-2.185,.914,1.034,.936],[-2.05,.981,1.087,1.022],[-1.535,.992,1.113,1.044],[-1.115,.941,1.136,1.108],[-.57,.901,.957,1.114],[.88,.901,.948,1.131],[1.521,.994,.972,1.141],[1.97,.957,1.164,1.11],[2.128,.903,1.156,1.102],[2.223,.831,.832,.829]]);
// Wide, sharply creased wedge, mid-mounted canopy.
special(5,1.994,4.679,1.247,2.713,1.672,.358,.282,1,.106,1.247,
 [-1.209,-.198,.587,1.442,.692,.787,.867],
 [[-2.3395,.688,.457,.418],[-2.151,.883,.485,.527],[-1.911,.966,.522,.643],[-1.532,.991,.631,.814],[-1.279,.972,.692,.807],[-1.101,.949,.75,.764],[-.752,.914,.693,.749],[-.142,.901,.671,.739],[.536,.934,.72,.796],[.928,.987,.798,.879],[1.393,.997,.834,.941],[1.773,.984,.812,.882],[2.152,.949,.846,.831],[2.3395,.851,.776,.704]]);
// Two-tone streamliner. Compound swell over the front arch and a continuous tail.
special(6,2.002,4.787,1.295,2.757,1.674,.366,.287,2,.116,1.295,
 [-1.153,-.248,.702,1.73,.681,.821,.943],
 [[-2.3935,.689,.495,.483],[-2.281,.834,.531,.581],[-2.081,.935,.551,.653],[-1.893,.971,.617,.758],[-1.553,.994,.691,.851],[-1.321,.986,.72,.863],[-1.069,.94,.769,.796],[-.726,.911,.668,.781],[-.067,.914,.604,.798],[.533,.954,.713,.865],[.943,.994,.825,.938],[1.407,1.001,.866,.994],[1.858,.981,.881,.959],[2.19,.945,.902,.885],[2.333,.88,.846,.805],[2.3935,.741,.763,.719]]);
special(7,1.993,5.032,1.754,2.984,1.667,.396,.266,0,.211,1.737,
 [-1.311,-.512,1.125,2.241,.752,1.082,1.217],
 [[-2.516,.783,.738,.795],[-2.386,.923,.838,.95],[-2.16,.968,.935,1.047],[-1.507,.996,1.082,1.056],[-1.284,.983,1.095,1.079],[-.664,.97,1.038,1.102],[.693,.971,.943,1.135],[1.568,.996,1.028,1.173],[2.151,.979,1.202,1.199],[2.419,.945,1.214,1.175],[2.516,.865,1.094,1.04]]);
special(12,1.938,4.971,1.712,2.911,1.631,.358,.251,0,.175,1.503,
 [-1.148,-.394,.882,1.78,.751,.913,1.034],
 [[-2.4855,.784,.612,.581],[-2.352,.895,.731,.726],[-2.047,.939,.807,.823],[-1.431,.969,.874,.874],[-1.098,.951,.897,.918],[-.606,.942,.818,.903],[.333,.942,.865,.951],[1.49,.969,.994,.996],[2.032,.951,1.02,.997],[2.392,.918,1.013,.965],[2.4855,.814,.939,.854]]);
// Tangents for the shoulder and both shut-lines. Locally monotone interpolation
// keeps the wheelbase and all measured station extents intact, even on the short
// return from the bonnet to the nose. Calculated once when baking the body.
function tangents(p){
 const a=p.slices;
 return p.tan=a.map((cur,i)=>{
    const a0=a[max(0,i-1)],a1=a[min(i+1,a.length-1)];
    return cur.map((x,j)=>{
       if(!i||i===a.length-1)return (a1[j]-a0[j])/(a1[0]-a0[0]);
       const l=cur[0]-a0[0],r=a1[0]-cur[0],u=(x-a0[j])/l,v=(a1[j]-x)/r;
       return u*v<=0?0:3*(l+r)/((2*r+l)/u+(2*l+r)/v)
    })
 })
}
function profile(p,z){
 const a=p.slices;
 for(let i=1;i<a.length;i++){
   const m=a[i-1],n=a[i];
   if(z>n[0]&&i<a.length-1)continue;
   const t=clamp((z-m[0])/(n[0]-m[0]));
   if(p.race||p.id===4){
     const A=p.tan||tangents(p),u=t*t*(3-2*t),v=t*(1-t)*(n[0]-m[0]);
     const at=j=>mix(m[j],n[j],u)+v*((1-t)*A[i-1][j]-t*A[i][j]);
     return [at(1),at(2),at(3)]
   }
   return [mix(m[1],n[1],t),mix(m[2],n[2],t),mix(m[3],n[3],t)]
 }
}
function belt(p,z){
 const [a,b,c,d,w,f,r]=p.cabin;
 return mix(f,r,clamp((z-a)/(d-a)))
}
function shoulder(p,z){
 const [w,h,k]=profile(p,z);
 const u=abs(abs(z)-p.axle*.5),m=u<p.aw;
 const y=m?p.r+sqrt(max(0,p.aw*p.aw-u*u)):p.rise;
 const d=k-y-.052;
 const q=max(k,y+.052)+(p.race&&m?max(0,.065-abs(d))**2*3.846:0);
 return [w,h,q,y]
}
// Sample the two ends transversely instead of fanning all the triangles at
// the deck centre. The outer shoulder can now roll over the boot with its own
// radius while keeping the optical strips and the wheel opening independent.
function closeHull(g,p,s,R,e,level){
 const U=[5,6,7,8,9].map(j=>abs(R[j][0]/R[5][0]));
 const vertical=[];
 const main=R[1],top=R.slice(5),z=main[2];
 for(let k=1;k<=4;k++){
    const edge=R[k],row=[];
    for(let j=0;j<U.length;j++){
       const x=U[j],q=x*x;
       let a=mix(z,edge[2],q);
       if(k===4)a=mix(a,R[5][2],.238*(1-q));
       const y=mix(edge[1],min(edge[1],top[j][1]-.018),1-q);
       row.push([edge[0]*x,y,a])
    }
    vertical.push(row)
 }
 const toe=vertical[0].map(v=>[v[0]*.895,v[1]-.005,v[2]-.087*e]);
 g.link(toe,vertical[0],carbon,false,matte);
 g.q(main,R[0],[0,R[0][1],R[0][2]],[0,main[1],main[2]],carbon,matte);
 // Narrow highlight follows the tail edge, rather than a row of flat triangles.
 if(!level)vertical.push(top.map((v,j)=>{
    const q=lerp3(vertical[3][j],v,.593);
    q[2]+=e*.012*(1-U[j]**2);return q
 }));
 vertical.push(top);
 g.s=e>0?178:179;
 for(let i=1;i<vertical.length;i++){
    const a=vertical[i-1],b=vertical[i];
    for(let j=1;j<5;j++){
       const c=p.id===6&&e>0&&i===vertical.length-1&&j>1?0x142652:body;
       if(s<0)g.q(a[j-1],a[j],b[j],b[j-1],c);
       else g.q(a[j-1],b[j-1],b[j],a[j],c)
    }
 }
 g.s=0
}
// Two extra strips carry the rolled upper return without changing any of the
// landmark vertices used for glazing, adaptive lamps and opening doors.
function shoulderBridge(R,j,s){
 const a=R[j],b=R[j+1],q=lerp3(a,b,.5);
 const l=hypot(a[0]-b[0],a[1]-b[1]);
 if(j===3)q[0]+=s*min(.008,l*.084);
 else if(j===4){q[0]+=s*min(.009,l*.117);q[1]+=min(.008,l*.125)}
 else if(j===5){q[1]+=clamp((a[1]-b[1])*.127,-.009,.019);q[0]+=s*.004}
 return q
}
function shell(g,p,level){
 const {H,W,id,axle,track,aw,r,rise,slices,race,field,cabin}=p;
 const [front,fTop,rTop,rear]=cabin;
 const lamps=race||p.sleek||id===7;
 if(lamps){g.port=[];g.starboard=[]}
 const rows=new Set(slices.map(v=>v[0])), hi=!level,mid=level===1;
 rows.add(front);rows.add(rear);rows.add(0);
 const graded=race||id===4;
 const n=hi?(graded?22:16):mid?(graded?11:9):5;
 if(graded&&level<2){
    for(let i=1;i<slices.length;i++){
       const a=slices[i-1][0],b=slices[i][0],m=ceil((b-a)/(hi?.125:.226));
       for(let j=1;j<m;j++)rows.add(mix(a,b,j/m))
    }
    if(race&&hi)for(let d of [.03,.053,.106,.177]){
       rows.add(-H+d);rows.add(H-d)
    }
 }
 for(let s of both){
   const z=axle*.5*s;
   rows.add(z-aw-.003); rows.add(z+aw+.003);
   for(let i=0;i<=n;i++)rows.add(z-aw*cos(PI*i/n))
 }
 const Z=Array.from(rows).sort((a,b)=>a-b);
 const end=slices[slices.length-1][0];
 let base=track*.5-p.tyre*.5-.057;
 g.box(0,rise+.128,0,base*2,.234,H*1.856,black,matte);
 g.box(0,rise+.214,0,W*1.872,.195,axle-2*aw-.036,carbon,matte);
 for(let s of both){
   let prev=null,last=Z[0],nearSeat=false;
   for(let i=0;i<Z.length;i++){
     const z=Z[i],u=abs(abs(z)-axle*.5),[w,h,q,y]=shoulder(p,z);
     const inArch=u<=aw+.0001;
     const f=clamp((aw+.174-u)/.342);
     const lower=p.field?.026:.043;
     const back=(z>=rear-.002),inside=(z>=front+.0001&&z<=rear-.0001);
     const wind=z>=front-.001&&z<=rear+.001;
     const open=id===3&&back;
     const k=wind?max(q,belt(p,z)-.049):q;
     const peak=wind?max(q+.031,belt(p,z)+.007):q+.037;
     const blend=race?clamp(min(z-front+.124,rear+.144-z)/.209):0;
     const t=race?mix(h,mix(peak,h,.529),blend*blend*(3-2*blend)):wind?mix(peak,h,.529):open?peak:h;
     const skirt=w-lower*(1-f),tuck=race?.053:.034;
     const d=field?.026:.016;
     const hip=race?.678:.589;
     const edge=min(peak-.018,max(k-.052,y+.022));
     const close=abs(z)>H*.76?sqrt(clamp((abs(z)-H*.76)/(H*.254))):0;
     const lean=field?.024:id===5?.104:.071;
     const arc=clamp((abs(z)-H*.774)/(H*.226));
     const zr=z-(z<0?-1:1)*(race?arc*arc*lean:close*close*lean);
     const a=s*base;
     let ring=[
        [a,y-.011,z],
        [s*skirt,y,z],
        [s*(w-.013+f*.013),mix(y,edge,hip),z],
        [s*w,edge,zr*.242+z*.758],
        [s*(w-.009),k+.007,zr],
        [s*w*(id===4?.901:.939),peak,zr],
        [s*w*.808,t+(race?.018:.008),zr],
        [s*w*(id===5?.539:.604),t+(id===2?.013:id===5?-.008:.013),zr],
        [s*w*.427,t+(race?.006:.012),zr],
        [0,t+(id===2?.028:.015),zr]
     ];
     if(race&&inArch){
        // Clear the full inner tyre width. Wide arches sit above the low bonnet.
        ring[6][1]=max(ring[6][1],y+.034);
        ring[7][1]=max(ring[7][1],y-.037)
     }
     if(race){
        // Carry the fender crest into a narrow sill. Each coupe has a distinct
        // break line: chisel (5), convex (6), or long-nose double ridge (2).
        const flare=(id===6?.021:id===5?.013:.016)*(1-clamp((abs(z)-H+.5)/.5));
        ring[4][0]-=s*flare*.137;ring[4][1]-=.007;
        ring[5][0]-=s*flare*.69;
        ring[6][1]+=flare*(id===6?.78:.346);
        if(id===6)ring[7][1]+=flare*.437;
        ring[2][0]+=s*(1-f)*.012
     }
     if(lamps&&z<=front+.0001)(s>0?g.starboard:g.port).push({z,r:ring});
     if(open){
       ring[5][0]=s*(w-.097);ring[5][1]=peak;
       for(let j=6;j<=9;j++)ring[j][1]=h+.013
     }
     if(field&&id===4&&!wind){
        ring[5][0]=s*(w-.102);ring[6][0]=s*(w-.226)
     }
     if(prev){
        const mid=(z+last)*.5;
        const interior=mid>front&&mid<rear;
        const openBed=id===3&&mid>rear;
        const split=id===6?mid>1.02:id===12&&mid>-.94&&mid<1.103;
        for(let j=0;j<(interior?6:9);j++){
           if(level===2&&(j===7||j===8))continue;
           let col=j===0?0x101820:j===1&&id===4?carbon:
             (openBed&&j>5?0x25303b:id===6&&j>=6&&mid>.56?0x142652:body);
           if(id===4&&j===5&&mid<front)col=0x323f4e;
           if(level===2&&j===6){g.q(prev[6],ring[6],ring[9],prev[9],col);continue}
           g.j=(!level&&j>=6&&mid<front-.009&&mid>-H+.172)?-front:0;
           if(race){
              g.s=!j?0:j>=6?92:j>=3?91:90;
              const patch=(a,b,u,v)=>s<0?g.q(a,b,v,u,col,j===0?tyre:0):g.q(a,u,v,b,col,j===0?tyre:0);
              if(hi&&j>=3&&j<=5){
                 const a=i===1?lerp3(prev[j],prev[j+1],.5):shoulderBridge(prev,j,s),b=i===Z.length-1?lerp3(ring[j],ring[j+1],.5):shoulderBridge(ring,j,s);
                 patch(prev[j],ring[j],a,b);
                 patch(a,b,prev[j+1],ring[j+1])
              }else patch(prev[j],ring[j],prev[j+1],ring[j+1])
           }else{
              g.s=(j===0||j===5)?0:2+(s+1)*12+(j>=6?3:j>=3?2:1);
              g.q(prev[j],ring[j],ring[j+1],prev[j+1],col,j===0?tyre:0)
           }
           if(hi&&race&&g.j>0){
              // A turned-down lip and the black inner stamping are visible
              // from the driver's seat when the front panel no longer sits flush.
              const skin=[prev[j],ring[j],ring[j+1],prev[j+1]];
              const lining=skin.map(u=>upward(u,-.027));
              g.face(lining,0x162633,matte);
              if(j===6)g.q(skin[0],skin[1],lining[1],lining[0],0x3f515d);
              if(i===1||last<=-H+.17||(i>1&&.5*(Z[i-2]+last)<=-H+.172)){
                 g.q(skin[0],skin[3],lining[3],lining[0],0x344453);
                 g.pipe(shift(lining[0],0,.005,.024),shift(lining[3],0,.005,.024),.018,.014,iron)
              }
           }
           g.s=0;g.j=0
        }
        if(interior)g.q(prev[6],ring[6],[ring[6][0],rise+.201,z],[prev[6][0],rise+.201,last],carbon,matte);
        if(hi&&mid<front-.018&&mid>-H+.165){
           const a=upward(prev[6],.002),b=upward(ring[6],.002);
           g.q(a,b,shift(b,.009*s,-.001),shift(a,.009*s,-.001),sc(iron,1.18),matte)
        }
        
     }
     if(open&&i===Z.length-1){
       // A real opening behind the independent gate avoids folded faces and
       // leaves the dark ribbed cargo floor visible if the gate comes off.
       const mid=[s*.667,.799,z-.051],bot=[s*.694,.576,z-.053];
       g.q(ring[0],ring[1],ring[2],bot,body);
       g.q(ring[0],bot,[0,.576,z-.053],[0,y-.011,z],body);
       g.face([ring[2],mid,bot],body);
       g.q(bot,[0,.573,z-.053],[0,.793,z-.049],mid,body);
       g.q(ring[2],ring[3],ring[4],mid,body);
       g.q(ring[4],ring[5],ring[6],mid,body);
       g.q([0,.804,z-.055],mid,[s*.678,.804,z-.131],[0,.804,z-.131],carbon,matte)
     }else if(race&&(i===0||i===Z.length-1)){
       closeHull(g,p,s,ring,z<0?-1:1,level)
     }else if(i===0||i===Z.length-1){
       for(let j=0;j<5;j++){
          const a=ring[j],b=ring[j+1];
          g.q(a,b,[0,b[1],b[2]],[0,a[1],a[2]],j<1?carbon:body)
       }
       for(let j=5;j<9;j++)g.face([ring[j],ring[j+1],[0,ring[5][1],ring[5][2]]],body);
     }
     if(abs(z-front)<.0001||abs(z-rear)<.0001){
       const c=ring[6],b=ring[9];
       g.q(c,b,[0,rise+.201,z],[c[0],rise+.201,z],black,matte)
     }
     prev=ring;last=z
   }
   if(level===2)continue;
   for(let t of both){
      const u=axle*.5*t;
      const arc=(a,rr,dx,lower=0)=>{
         const z=u-rr*cos(a),x=profile(p,z)[0]+dx;
         return [s*x,r+rr*sin(a)-lower,z]
      };
      let rows=[];
      const trim=field?id===4?.089:.064:race?.029:.038;
      for(let i=-1;i<=n+1;i++){
         let a=PI*clamp(i/n),dy=i<0||i>n?r-rise:0;
         rows.push([arc(a,aw,-.054,dy),arc(a,aw-.005,.006,dy),arc(a,aw+.012,.009,dy),arc(a,aw+trim,.002,dy),arc(a,aw+trim+.012,-.021,dy)])
      }
      for(let j=0;j<4;j++){
         g.s=j+81;g.strip(rows.map(v=>[v[j],v[j+1]]),j===0?black:j===1?iron:field?j===2?0x283340:0x46525a:body)
      }
      g.s=0;
      const arcCap=rows.map(row=>[s*base,row[0][1],row[0][2]]);
      g.face(arcCap,0x121923,tyre);
      if(hi)g.rail(rows.map(row=>row[2]),.008,.011,field?0x576977:sc(carbon,1.52))
   }
   const low=race?.126:field?.291:.183;
   const z=axle*.5-aw,a=z-.033;
   const stepW=id===4?.126:.055;
   const step=(t,k)=>{const w=profile(p,t)[0];return [s*(w+k),rise,t]};
   const skirt=[step(-a,-.041),step(-a+.178,.008),step(a-.287,.013),step(a,-.017)];
   const skirt2=skirt.map(([x,y,z],i)=>[x+s*stepW*.417,y-.017+.018*abs(i-1.5),z]);
   g.link(skirt,skirt2,iron);
   g.link(skirt2,skirt2.map(q=>upward(q,.055)),id===4?iron:carbon);
   g.link(skirt2.map(q=>upward(q,.054)),skirt.map(q=>upward(q,.113)),field?grey:body);
   if(hi){
      g.rail(skirt.map(q=>shift(q,s*stepW*.291,.068)),.012,.013,id===5?amber:id===6?sea:0x92a4ad);
      if(field)for(let i=-3;i<=3;i++)g.box(s*(profile(p,i*.232)[0]+.03),rise+.044,i*.232,.092,.083,.037,black,matte);
      g.box(s*.489,rise+.044,-.082,.111,.103,axle+.541,0x354451,matte);
      g.box(s*.427,rise+.081,axle*.5,.214,.194,.633,carbon,matte);
   }
 }
 if(!level&&id!==4){
   // Recess, louvers and a matching inner bonnet make the hinge readable at low HP.
   const [,t]=profile(p,front-.08);
   g.box(0,t-.287,front-.376,1.239,.118,.753,ink,matte,0,-.146);
   for(let j=-4;j<=4;j++)g.box(.124*j,t-.21,front-.354,.071,.063,.599,0x394451,matte,0,-.157)
 }
}
