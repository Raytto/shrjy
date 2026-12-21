 // Timber play tower: a 3 m module, blue corner guards, slatted panels and
 // silver chutes. A separate playable switchback fits an adult view camera.
 const playTower=()=>{
    const b=newHouse('木立方',1411,923,3.07,6.05,9.17,3),cyan=0x2aa6c6,honey=0x925f3b,walnut=0x594637;
    b.tex=51;b.frame=honey;
    for(let i=0;i<3;i++){
       const y=i*3;
       for(let s of [-1,1]){
          for(let d of [-1,0,1]){
             const x=1.449*s,z=d*2.942,o=block(b,i,'core',x,y+1.535,z,.169,3.021,.159,walnut,51);
             for(let side of [-1,1]){
                const h=y+1.553+side*1.337;
                panel(b,o,x,h,z,.234,.354,.232,cyan);
                panel(b,o,x-s*.139,h+.132*side,z,.367,.123,.226,cyan)
             }
          }
          for(let j=0;j<2;j++){
             const x=1.449*s,z=1.5-j*3;
             const q=anchor(b,'trim',b.x+x,y+1.479,b.z+z,.098,2.879,2.84,honey,i);
             for(let k=-1;k<=1;k++){
                panel(b,q,x,y+1.559,z+k*.888,.069,2.864,.052,iron);
                panel(b,q,x,y+1.559+k*.869,z,.057,.072,2.887,walnut)
             }
             for(let k=-6;k<=6;k++){
                if((i+j)%2===0)panel(b,q,x+.079*s,y+1.554,z+k*.216,.094,2.846,.101,honey,51);
                else panel(b,q,x+.041*s,y+1.543,z+k*.212,.036,2.876,.022,0x849091)
             }
             for(let h of [.112,2.962])panel(b,q,x,y+h,z,.146,.135,3.085,walnut,51)
          }
          if(s>0&&i===0){
             const top=block(b,0,'wall',0,2.742,2.942,2.878,.595,.143,honey,51);
             panel(b,top,0,2.733,3.037,2.281,.109,.073,0xa8e4ee,7);
             for(let t of [-1,1])block(b,0,'wall',t*1.265,1.25,2.942,.387,2.466,.153,0x364a51);
             continue
          }
          const z=2.942*s;
          for(let k=-1;k<=1;k++){
             const x=.945*k,o=block(b,i,'wall',x,y+.552,z,.952,1.032,.097,walnut,51);
             panel(b,o,x,y+.557,z+.067*s,.881,.913,.079,i===1&&k===0?cyan:0x385354);
             for(let row of [1,2]){
                const h=y+.587+.961*row;
                if(i===1&&((k+row)&1)===0)block(b,i,'trim',x,h,z,.914,.922,.073,cyan);
                else{
                   for(let n=-1;n<=1;n++)panel(b,o,x+n*.252,h,z,.029,.935,.047,iron);
                   panel(b,o,x,h,z,.93,.03,.031,iron)
                }
                panel(b,o,x,h+.485,z,.952,.071,.09,walnut);
                panel(b,o,x-.483,h,z,.081,.982,.086,walnut)
             }
          }
       }
       if(i===0)block(b,i,'floor',0,.043,0,2.946,.086,5.783,0xbc935b,51);
       if(i===2){
          const roof=block(b,i,'floor',0,9.004,0,3.049,.156,6.024,honey,51);
          for(let j=-6;j<=6;j++)panel(b,roof,j*.222,9.084,0,.051,.021,5.97,walnut);
          continue
       }
       const side=i===0?-1:1,x=.666*side;
       for(let j=0;j<13;j++){
          let h=y+.086+(j+1)*3/13,z=side*((j+.5)*.24-1.56);
          const st=block(b,i,'floor',x,h-.118,z,1.26,.236,.241,honey,51);
          panel(b,st,x,h-.007,z-side*.117,1.26,.021,.032,opal);
          if(!(j%4))panel(b,st,x+side*.589,h+.187,z,.086,.168,.055,0xffd48e,7)
       }
       block(b,i,'floor',0,y+2.997,side*2.22,2.951,.179,1.331,0xb5844c,51);
       if(i===1){
          block(b,i,'floor',-.686,5.997,-.651,1.354,.179,4.338,honey,51);
          const rail=block(b,2,'trim',.019,6.649,-.587,.087,1.118,4.258,walnut,51);
          panel(b,rail,.026,7.211,-.587,.148,.119,4.326,cyan)
       }
    }
    for(let [s,p] of [
       [-1,[[-1.5,4.661,1.623],[-2.81,4.633,1.617],[-3.668,4.298,1.755],[-4.294,3.747,2.016],[-4.67,3.121,2.508],[-4.448,2.536,3.195],[-3.658,1.999,3.626],[-2.97,1.468,4.039],[-2.937,.959,4.692],[-3.679,.686,5.132],[-4.704,.679,5.147]]],
       [1,[[1.5,7.489,-1.682],[3.421,7.18,-1.672],[4.7,6.712,-1.152],[5.05,6.238,.134],[4.454,5.548,1.301],[3.57,4.815,1.4],[2.643,4.118,.864],[2.498,3.542,-.337],[3.248,2.811,-1.548],[4.289,2.141,-2.403],[4.996,1.33,-3.444],[4.852,.739,-4.309],[4.027,.606,-4.808],[2.826,.601,-4.854]]]
    ]){
       for(let j=1;j<p.length;j++){
          const a=p[j-1],q=p[j],x=(a[0]+q[0])*.5,y=(a[1]+q[1])*.5,z=(a[2]+q[2])*.5;
          const dx=q[0]-a[0],dy=q[1]-a[1],dz=q[2]-a[2],l=hypot(dx,dy,dz),A=atan2(dx,dz),B=-Math.asin(dy/l);
          const o=anchor(b,'trim',b.x+x,y,b.z+z,abs(dx)+.766,abs(dy)+.766,abs(dz)+.766,0xa8bdc4,min(2,floor(y/3)));
          for(let r of [0,.785]){
             panel(b,o,x,y,z,.873,.873,l+.326,0xb8c6c9,4,A,B,r);
             panel(b,o,q[0],q[1],q[2],.957,.957,.122,0x768589,4,A,B,r)
          }
       }
       const a=p[1];
       block(b,0,'core',a[0],(a[1]-.449)*.5,a[2],.162,a[1]-.449,.175,0x6a7f84);
       const out=p.at(-1);
       const lip=block(b,0,'trim',out[0]-s*.614,.235,out[2],1.335,.154,1.107,0x9fb4b9);
       for(let t of [-1,1])panel(b,lip,out[0]-s*.614,.386,out[2]+.47*t,1.26,.381,.111,0xb9ccd0)
    }
 };
 playTower();
 // Accessible small slides, a pair of play squares and wooden swing frames.
 for(let [u,v,scale,clr,wide] of [[535,729,1,0xca5c31,1],[1205,746,1,0x147d95,1],[1419,858,.775,0xe48934,0],[1949,739,.709,0x34775c,0]]){
    const h=1.87*scale,run=(wide?7.9:6.32)*scale,tint=0xefaf41;
    // Keep the original parcel, serial number and map extent. Each chute
    // owns a separate world-space contact volume beyond its play tower.
    const b=newHouse('游乐坡',u,v,7.25*scale,3.9*scale,4.31*scale,1,0);
    ParkSlides.build('桂溪生态公园',b.x,b.z,0,h,run,0xffcc54,clr,0,b);
    if(wide){
       const j=newHouse('木秋千',u,v+7.1,5.696,2.48,3.319,1,0);
       for(let s of [-1,1]){
          for(let d of [-1,1]){
             const base=block(j,0,'core',s*2.47,.526,d*.917,.151,1.052,.174,bronze,51);
             longBeam(j,base,s*2.47,.423,d*.917,s*2.47,3.15,0,.198,cedar,51)
          }
          const o=block(j,0,'bench',s*.917,.514,0,.719,.119,.371,clr);
          for(let k of [-1,1])longBeam(j,o,s*.917+.331*k,.547,0,s*.917+.329*k,3.163,0,.024,coal)
       }
       block(j,0,'trim',0,3.121,0,5.513,.214,.235,tint)
    }
 }
 // Human-scale edge furniture. Path normals face the lamps and seats back
 // toward the public way. The largest clearing is kept free for driving.
 const furniture=()=>{
    const slimLight=(x,z,a)=>{
       const o=piece(null,'pole',x,1.962,z,.183,3.924,.186,coal,4,0,a);
       const ux=sin(a),uz=cos(a);
       form(o,x,.331,z,.271,.662,.283,iron,4,a);
       form(o,x+.305*ux,3.893,z+.305*uz,.216,.167,.898,iron,4,a);
       form(o,x+.468*ux,3.772,z+.468*uz,.195,.081,.48,0xffd49c,7,a);
       lamps.push({o,x:x+.468*ux,y:3.731,z:z+.468*uz})
    };
    for(let j=0;j<12;j++){
       const q=paths[j],gap=j===0?27.43:j<=5?32.1:42.4;
       for(let n=0,d=8.94;d<q.len-5;d+=gap,n++){
          if(stat.mesh.count-s0>7092)break;
          for(let sign of n%2?[-1,1]:[1,-1]){
             const [x,z,c,s]=metrics(q,d,sign*(q.w*.5+1.639));
             if(!spaceAt(x,z,1.14)||obAt(x,.01,z,1.521,4,.015)||bridgeTop(x,z)>-.07)continue;
             slimLight(x,z,atan2(s*sign,-c*sign));break
          }
       }
    }
    const seat=(x,z,a,name)=>{
       if(stat.mesh.count-s0>7653||!spaceAt(x,z,1.361)||obAt(x,.11,z,2.59,3)||bridgeTop(x,z)>-.13)return;
       parkBench(x,z,a,name)
    };
    for(let line of ownBanks){
       for(let j=4;j<line.length-3;j+=5){
          const s=(j%2?1:-1),q=line[j],[x,z]=shoreCurve(line,j,s*(q[2]*.5+4.18));
          seat(x,z,atan2(q[0]-x,q[1]-z),line===ownBanks[0]?'银石滩 · 看水':'阳光草坪 · 望湖')
       }
    }
    for(let j=0;j<65;j++){
       const q=paths[j],side=(j%2)?1:-1,k=j<6?111:154;
       for(let d=25+unit()*46;d<q.len-17;d+=k+unit()*21){
          const [x,z,c,s]=metrics(q,d,side*(q.w*.5+2.827));
          seat(x,z,atan2(s*side,-c*side),j<6?'桂溪绿道 · 补给点':'桂溪公园 · 林下长椅')
       }
    }
 };
 furniture();
