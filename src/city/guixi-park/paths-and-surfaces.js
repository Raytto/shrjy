 const metrics=(q,d,offset=0)=>{
    d=clamp(d,0,q.len);
    let j=1;while(j+1<q.p.length&&q.s[j]<d)j++;
    const a=q.p[j-1],b=q.p[j],len=q.s[j]-q.s[j-1]||1,t=(d-q.s[j-1])/len,
          c=(b[0]-a[0])/len,s=(b[1]-a[1])/len;
    return [a[0]+t*(b[0]-a[0])-s*offset,a[1]+t*(b[1]-a[1])+c*offset,c,s]
 };
 const edge=(g,q,d,paint,width)=>{
    const line=[];
    for(let j=0;j<q.p.length;j++){
       const a=q.p[max(0,j-1)],b=q.p[min(q.p.length-1,j+1)],L=hypot(b[0]-a[0],b[1]-a[1])||1;
       line.push([q.p[j][0]-(b[1]-a[1])*d/L,q.p[j][1]+(b[0]-a[0])*d/L])
    }
    cityStroke(g,line,paint,width)
 };
 const pathways=({g,v,box,circle,rect,path,pavers,radar,x0,z0,x1,z1})=>{
    const here=(x,z,span)=>gx(48,x)+span>=x0&&gx(48,x)-span<=x1&&gz(48,z)+span>=z0&&gz(48,z)-span<=z1;
    if(here(1966,827,81)){
       circle(1965,827,53,42,radar?'#82746b':'#bd9379',.39);
       circle(1965,827,43,37,radar?'#777062':'#d6c5a3',.39);
       circle(1965,827,37,34,radar?'#777062':'#9a9587',.39);
       if(!radar)for(let j=0;j<28;j++){
          const a=j*TAU/28;
          path('#a49983',.29,[1965+34*cos(a),827+31*sin(a)],[1965+43*cos(a),827+35*sin(a)])
       }
    }
    for(let [u,z,w,d,a] of [[349,1116,12,4,.248],[211,677,60,37,-.563],[1431,682,53,98,.53],[1856,652,93,58,align],[1649,1091,22,7,.18],[826,579,15,6,.339],[1262,593,15,6,.169],[848,688,17,12,-2.798],[855,657,40,23,.21],[1183,583,35,18,.05],...stalls]){
       if(!here(u,z,max(w,d)))continue;
       box(u,z,w+5,d+5,radar?'#5a7571':'#bea889',a);
       if(!radar)box(u,z,w,d,'#cfc3ac',a)
    }
    const active=paths.filter(q=>q.ax<x1&&q.az<z1&&q.bx>x0&&q.bz>z0);
    for(let rank of ['spur','walk','lane','entry','red','lap']){
       const group=active.filter(q=>q.kind===rank);
       if(!group.length)continue;
       const speed=rank==='lap'||rank==='entry',main=rank==='red',run=speed||main;
       if(radar&&rank==='spur')continue;
       const base=run?speed?'#c16550':'#bc5852':rank==='lane'?'#bc8e6f':rank==='spur'?'#c1b08a':'#d1c7a7';
       for(let q of group)cityStroke(g,q.p,radar?run?'#c68056':'#587c69':run?'#d1c9ad':rank==='lane'?'#d2bea1':'#958e70',q.w+(radar?2:run?.79:.335));
       if(radar)continue;
       for(let q of group)cityStroke(g,q.p,base,q.w);
       if(run)for(let q of group){
           for(let s of [-1,1])edge(g,q,s*(q.w*.5-.184),'#efdfb7',.135);
           if(main){
              g.setLineDash([2.61,4.87]);cityStroke(g,q.p,'#f7d486',.127);g.setLineDash([])
           }else if(rank==='lap'){
              edge(g,q,-q.w*.5+.49,'#fbba4a',.32);
              for(let d=8;d<q.len;d+=39.7){
                 const [x,z,c,s]=metrics(q,d,-2.69);
                 if(x<x0-3||x>x1+3||z<z0-3||z>z1+3)continue;
                 const point=(f,r)=>[x+c*f-s*r,z+s*f+c*r];
                 for(let f of [-.38,.64])cityStroke(g,[point(f-.57,-.48),point(f+.25,0),point(f-.57,.48)],'#fae9c6',.338)
              }
              for(let j=0;j<12;j++)for(let k=0;k<4;k++){
                 const [x,z,c,s]=metrics(q,6.47+.56*k,(j-5.5)*.56);
                 yard(g,x,z,.554,.554,(j+k)%2?'#f6e9ce':'#343d38',-atan2(s,c))
              }
           }
       }
    }
    if(!radar)for(let [u,z] of [[535,729],[1412,923],[1205,746],[1417,858],[1954,742]]){
       if(!here(u,z,25))continue;
       const wood=u===1412;
       for(let k=0;k<3;k++)circle(u,z,22-3*k,22-3*k,wood?['#7dab54','#b7c175','#9aac5b'][k]:['#e6ddc6','#76a7a6','#608ea1'][k]);
       if(wood)for(let k=-8;k<=8;k++){
          const d=Math.sqrt(16*16-k*k*3.24);
          path('#735c43',.23,[u-d,z+1.8*k],[u+d,z+1.8*k])
       }
       else for(let j=0;j<12;j++){
          const a=j*PI/6;
          circle(u+sin(a)*12.7,z+cos(a)*12.7,1.26,1.26,j%2?'#eabd5a':'#dfdad0')
       }
    }
    if(here(1774,713,68)){
       const c=cos(align),s=sin(align),pt=(x,z)=>[1774+(x*c+z*s)/R,713+(-x*s+z*c)/R],line=(a,b,w=.21)=>path('#f6efdf',w/R,pt(...a),pt(...b));
       box(1774,713,103,60,radar?'#4c8771':'#538958',align);
       if(!radar){
          for(let i=-4;i<=4;i++)box(...pt(i*8.44,0),10.57,53.75,i%2?'#4b9a60':'#519856',align);
          line([0,-21.5],[0,21.5]);
          circle(1774,713,8.98,8.98,'#f6efdf',0,.239);circle(1774,713,.37,.37,'#fff6dd');
          for(let side of [-1,1]){
             line([38*side,-21.5],[38*side,21.5]);
             line([-38,side*21.5],[38,side*21.5]);
             for(let [s0,t] of [[26,11.8],[33.2,6.25]]){
                line([s0*side,-t],[s0*side,t]);
                for(let v of [-t,t])line([s0*side,v],[38*side,v])
             }
             const arc=Array.from({length:19},(_,i)=>{const a=i*.1-.9;return pt(side*(30-6*cos(a)),6*sin(a))});
             path('#f6efdf',.16,...arc);
             circle(...pt(side*30,0),.315,.315,'#fff6dd');
             for(let t of [-1,1])circle(...pt(side*38,t*21.5),1.13,1.13,'#f6efdf',0,.138)
          }
       }
    }
    if(here(1609,868,12))box(1609,868,16.54,10.4,radar?'#37989a':'#58978f');
    for(let [u,z] of tennis){
       if(!here(u,z,24))continue;
       box(u,z,22,43,radar?'#457686':'#414984');
       if(!radar){
          const line=(x,z0,X,Z)=>path('#e7e8de',.144,[u+x,z+z0],[u+X,z+Z]);
          box(u,z,13.7,29.7,'#496cb3');
          for(let s of [-1,1]){
             line(s*6.85,-14.85,s*6.85,14.85);line(s*5.14,-14.85,s*5.14,14.85);
             line(-6.85,s*14.85,6.85,s*14.85);line(-5.14,s*8,5.14,s*8)
          }
          line(0,-8,0,8)
       }
    }
 };
 plantYard(48,-4,407,2195,1143,treesAndGrass,0);
 plantYard(48,-4,444,2195,1148,pathways,1);
 if(typeof pitchDesign==='function')pitchDesign([48,1856,652,'桂溪运动馆',0]);
