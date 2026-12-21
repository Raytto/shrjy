 // Straight panels need unequal inside/outside overhang at an angular joint.
 // Only adjust attached curb strips, never the decks or contact mesh.
 function matchEdges(b,r,i){
   const tangent=(a,d)=>a&&d?(a.co*d.si-a.si*d.co)/(1+a.co*d.co+a.si*d.si):0;
   r.m0=tangent(b.steps[i-1],r);r.m1=tangent(r,b.steps[i+1]);
   if(r.ext<.097)return;
   for(const q of both){
      const o=owner(r,q*r.width*.48);
      for(const a of o.draw){
         if(a.B!==stat||a.t>=260)continue;
         const e=a.m.elements,span=hypot(e[0],e[2]),v=(e[14]-r.z)*r.co-(e[12]-r.x)*r.si;
         if(abs(span-2*(r.half/cos(Math.atan(r.grade))+r.ext))>.035||e[13]<r.y+.039||abs(v)<r.width*.5-1.28||q*v<0)continue;
         const lo=v*r.m0,hi=-v*r.m1,u=(hi+lo)*.5,L=max(.042,2*r.half+hi-lo+.04)/span;
         e[0]*=L;e[1]*=L;e[2]*=L;e[12]+=u*r.co;e[13]+=u*r.grade;e[14]+=u*r.si;
         a.B.mesh.setMatrixAt(a.k,a.m);a.B.dirty=true;count('matched')
      }
   }
 }
 function removeEdge(r,q,lampsOnly=false){
    const o=owner(r,q*r.width*.49);
    for(let k=o.draw.length-1;k>=0;k--){
       const a=o.draw[k],p=a.m.elements;
       if(a.B!==stat||p[13]<r.y+(lampsOnly?2:.14))continue;
       const v=(p[14]-r.z)*r.co-(p[12]-r.x)*r.si;
       if(q*v<r.width*.5-1.68)continue;
       a.B.mesh.setMatrixAt(a.k,m1.makeScale(0,0,0));a.B.dirty=true;
       o.draw.splice(k,1);count('trimmed')
    }
 }
 function isParkway(b){return b.route.id==='guilong'||b.route.id==='tianfu'}
 function railings(b){
   const key=b.route.id,foot=b.route.kind==='walk',trunk=key==='ring',ramp=b.route.kind==='ramp',park=isParkway(b),ruby=key==='expo';
   const whole=park||ruby||key==='moon',n=b.steps.length;
   for(let i=0;i<n;i++){
      const r=b.steps[i],s=b.points[i][3]+r.half;
      matchEdges(b,r,i);
      const vessel=key==='kehua'&&s>2911&&s<3102||trunk&&s>2711&&s<2897;
      const sideDetail=whole||vessel||ramp||trunk&&r.x> -921&&r.x<101||key==='butterfly';
      for(const q of both){
         const v=(r.width*.5-.197)*q,o=owner(r,v);
         const open=opening(b,r,q);
         if(open){removeEdge(r,q);count('merge')}
         if(trunk){
            // Lane edge outside the third lane is a paved shoulder, also used at diverges.
            if(open)ribbon(o,r,q*11.792,.025,.031,.618,0x50595e);
            if(i%2===0&&!open)bar(o,r,q*11.98,.052,.52,.054,.173,white,7)
         }
         if(ramp){
            if(open)ribbon(o,r,q*(r.width*.5-.934),.041,.034,1.824,0x515d61);
            if(key==='ringSE'&&s>658&&q>0)ribbon(o,r,0,.044,.034,2.42,0x50595f);
         }
         if(open)continue;
         if(vessel||ruby&&s>44&&s<290)removeEdge(r,q,true);
         if(sideDetail){
            const footH=foot?.329:.664;
            if(!ramp||r.y>1.8)ribbon(o,r,q*(r.width*.5+.022),-.184,.204,.107,key==='moon'?0xf7bc6d:ramp?0x458e8b:0x2f6b7c,4);
            if(!ramp&&!trunk&&!vessel||i%2===1){
              const c=ruby?0xff7745:key==='moon'?0xffc669:park||vessel?0x86ddf8:0xffca6b;
              bar(o,r,q*(r.width*.5+.097),-.184,r.half*1.84,.095,.095,c,7,0,stat)
            }
            if(park||ruby||foot){
               for(const u of foot?[]:[-.7,.7]){
                  bar(o,r,v,.722,.093,.572,.107,steel,4,r.half*u);
               }
               bar(o,r,q*(r.width*.5-.347),1.045,.557,.126,.068,white,7,r.half*.66)
            }else if(!trunk||i%2===1){
               bar(o,r,q*(r.width*.5-.457),footH,.178,.244,.096,q>0?0xffc46d:0xe3faff,7);
            }
         }
         if(park)walkway(b,r,i,q);
         if(key==='moon')crescent(b,r,i,q,s);
      }
   }
   if(park||ruby||key==='moon')bridgeName(b);
 }
 function bridgeName(b){
   const k=b.route.id,tian=k==='tianfu',walk=k==='moon',g=k==='guilong';
   const val=tian?0:g?1:walk?5:2;
   for(const q of both){
      const d=q>0?(tian?26:g?34:walk?23:39):b.total-(tian?29:g?36:walk?24:46);
      const r=at(b,d),v=q*(tian?18.87:g?12.52:walk?3.617:13.41),H=walk?3.48:4.65,width=walk?3.362:5.723;
      const o=support(r,v,H*.5,.3,H,.33,steel,false,owner(r,v),'pole');
      pier(o,r,q,v,0,H,.172);
      const dx=q*(tian?-.53:walk?-.86:g?.97:-.18);
      sign(o,r,q,v+dx*.5,H-.12,abs(dx)+.45,.153,.13,steel,4);
      panel(o,r,q,v+dx,H,width,walk?.82:1.344,val)
   }
 }
 function walkway(b,r,i,q){
   const avenue=b.route.id==='tianfu',edge=avenue?30.30:12.02;
   const base=avenue?.149:.09,bike=avenue?3.97:3.31;
   const center=q*(edge+bike*.5+.258),rider=q*(edge+bike+.27),ped=q*(edge+bike+1.443);
   if(!avenue)ribbon(null,r,q*15.89,.043,.083,7.77,0xcbc5b3,48);
   const o=owner(r,center);
   ribbon(o,r,center,base+.019,.027,bike,avenue?0x41998c:0x428476);
   ribbon(o,r,rider,base+.044,.026,.112,white);
   ribbon(o,r,ped,base+.028,.045,.384,0xdca84b,4);
   const edgeStart=o.draw.length;
   ribbon(o,r,q*(edge+.12),base+.052,.164,.24,0x9b9e96,48);
   Streetscape.take(o,edgeStart,'curb','stone');
   if(i%2===1){
      bar(o,r,center,base+.044,r.half*.72,.026,.106,0xf6e6ba);
      const post=o.draw.length;
      bar(o,r,q*(edge+.12),base+.446,.146,.69,.156,steel,4);
      bar(o,r,q*(edge+.12),base+.704,.16,.099,.164,gold,7);
      Streetscape.take(o,post,'bollard')
   }
   if(i%7===3){
      for(const off of [-.744,.744]){
         const u=q*.87,v=center+q*off;
         bar(o,r,v,base+.046,1.521,.026,.117,white,0,-u*.39);
         for(const j of both)beam(o,point(r,v,base+.047,u*.47),point(r,v+.27*j,base+.047,-u*.19),.115,.028,white,0,street)
      }
   }
   // Box planters occupy the bridge medians only.
   if(avenue){
      const v=q*19.42,k=owner(r,v),contrast=i%8<4;
      const first=k.draw.length;
      ribbon(k,r,v,.723,.235,2.811,contrast?0x588c45:0x417946,52);
      if(i%5!==3)for(const side of both){
          const flower=contrast?0xff9264:0xeaa3ba;
          for(let j=-1;j<=1;j++)draft(k,...point(r,v+side*.935,.914,j*1.21),1.627,.419,.98,flower,0,-atan2(r.si,r.co),0,0,greens)
      }
      // The art pass runs after the concrete strip. Attach the flowers to
      // their original planter even when it straddles two separate slabs.
      const garden=r.trim?.find(t=>t.kind==='hedge'&&Math.sign((t.draw[0].m.elements[14]-r.z)*r.co-(t.draw[0].m.elements[12]-r.x)*r.si)===q);
      if(garden){
         const flowers=k.draw.splice(first);
         garden.panel.draw.push(...flowers);garden.draw.push(...flowers);
         garden.height=i%5===3?.841:1.124
      }
      if(q>0&&i%2===0){
         bar(owner(r,0),r,0,.964,r.half*1.92,.39,2.672,0x477e49,52);
         const centre=r.trim?.find(t=>t.kind==='median');
         if(centre)centre.height=1.159
      }
   }
 }
 function crescent(b,r,i,q,s){
    const o=owner(r,q*4);
    ribbon(o,r,q*2.31,.018,.026,3.053,0xd7b57f,48);
    ribbon(o,r,q*.62,.028,.033,.119,0xd99c4e);
    const u=s/b.total,H=1.23+.79*sin(PI*u)+.42*sin(TAU*u)*q;
    const t=q*4.11,z=q*4.439;
    const p=at(b,s-r.half),n=at(b,s+r.half);
    const first=o.draw.length;
    const cap=S=>1.23+.79*sin(PI*S/b.total)+.42*sin(TAU*S/b.total)*q;
    beam(o,point(p,t,cap(s-r.half)),point(n,t,cap(s+r.half)),.198,.154,0x8c6b48,4,street);
    beam(o,point(p,t,cap(s-r.half)-.126),point(n,t,cap(s+r.half)-.126),.121,.108,0xffd17b,7,street);
    sign(o,r,q,t,(H+.99)*.5,.12,H-.92,.137,0x73573c,4);
    Streetscape.take(o,first,'walkRail','wood');
    if(i%3===0)bar(o,r,z,.121,1.83,.18,.163,0xffbd67,7,0,stat);
    if(i===25||i===46){
       const j=point(r,q*2.97,-r.y+.37);
       for(const dir of both)beam(o,j,point(at(b,s+dir*5.17),q*2.67,-.39),.74,.69,0xcfc7ad,48)
    }
 }
 // Taper pavement, join the remaining outer rails and mark the split tips.
 function edgeJoin(a,s,q,b,t,k,gore=0){
    const r=at(a,s),v=q*(r.width*.5-.23),c=at(b,t),x=k*(c.width*.5-.23);
    const o=owner(r,v),other=owner(c,x),u=point(r,v,.03),w=point(c,x,.03);
    const len=hypot(w[0]-u[0],w[2]-u[2]);
    if(len>20||abs(w[1]-u[1])>1.4)return;
    const dependent=mount(other,mount(o,anchor(null,'trim',(u[0]+w[0])*.5,(u[1]+w[1])*.5+.52,(u[2]+w[2])*.5,.49,1.06,.49,alloy,0,false)));
    dependent.roadPiece='joint';
    for(const [h,c0,wd,hd,tex] of [[.22,0xd6d1c4,.47,.55,48],[.985,0x397783,.152,.175,4],[.585,alloy,.145,.056,4]])beam(dependent,point(r,v,h),point(c,x,h),wd,hd,c0,tex,street);
    if(!gore||len>7.46)return;
    const C=q*(r.width*.5-.204),h=1.319;
    sign(dependent,r,gore,C,.698,.92,1.314,.512,steel,4);
    for(let i=0;i<3;i++)for(const j of both){
       const yaw=atan2(-gore*r.co,-gore*r.si);
       draft(dependent,...point(r,C+j*.187,.321+i*.36,-gore*.282),.49,.144,.071,0xffb535,7,yaw,0,-j*.533)
    }
    pulse(dependent,r,C,h+.116,0,s*.18,gold,.27);
    // Diagonal rumble marks stop short of the playable lane.
    for(let i=0;i<8;i++){
       const d=.233*i+.18,near=at(a,s-gore*(i*3.179+3.39)),slab=owner(near,C);
       beam(slab,point(near,C,.063,1.07*gore),point(near,C-q*d,.063,-.52*gore),.189,.034,white,0,street,.013)
    }
    count('gore')
 }
