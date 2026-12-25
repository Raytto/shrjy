 // Group names and the two street-facing ends stay independent of the
 // procedural room number. Suffixes are local to each floor, facing out.
 const dormNames=['硕28 硕27','留4','硕22','硕23 硕21','硕26','硕1 硕2','硕3','硕4 学21',
   '研北1 研北2','硕8 硕6','硕5','硕24 学23','硕7','学22 学20','研北3 学25','研北4',
   '学24 学28','学1 学3','学27 留1','学4 学7','学26','学2 学5','学10','学6','硕9 硕11',
   '学8 学11','学9','学15','硕10','硕12 硕15','学12 学13','硕13','学14 学19','学16 学17',
   '硕14 硕20','学18','硕19','博1 博3','硕18 硕17','博5 博6','留2 博7','硕16','博2 博4',
   '硕30 硕31','硕33 硕32','博9'];
 const dormitories=[];
 // In No. 24 the east doorway sits below a bedroom. The opposite
 // ground-floor bay is shared circulation space upstairs. Reading the
 // front row from the left at the landing, then returning on the back
 // row, gives both the door plate and the bed address.
 function eastDormRows(count,width){
   const outward=Array.from({length:count},(_,j)=>4.58+width*(j+.5));
   const west=outward.slice().reverse(),east=outward.map(x=>-x);
   return [0,1].map(upper=>[
     ...[...west,2.29,...east.slice(upper?0:1)].map(u=>[u,1]),
     ...[...east.slice(1).reverse(),...(upper?[]:[2.29]),...outward].map(u=>[u,-1])
   ])
 }
 function dormWing(row,index,side){
   const [x,z,w,depth,,angle]=row,d=max(15.6,depth),a=angle+(cos(angle)>0?PI:0);
   const {pos,wall,bar,face,label}=campusFrame(x,z,a);
   const tag=dormNames[index].split(' ')[side];
   const title=({学:'学知苑',硕:'硕丰苑',博:'博翰苑',留:'留学生公寓'}[tag[0]]||'研究生公寓')+tag.replace(/[^0-9]/g,'')+'栋';
   const rise=3.31,H=6*rise+.15,L=w/2,D=d/2,C=4.58,span=L-C-.12;
   const count=Math.floor(span/4.45),width=span/count,back=D-1.84;
   const color=[0xd6b597,0xc1826b,0xe1c3a1,0xca9380][index%4];
   const seed=index*71+side*11;
   const info={x,z,w,d,a,title,pos,count,width,back,rise,rooms:count*4*6};
   const offset=title==='学知苑24栋'?-(C+width*.5+2.26):0;
   if(offset){
     info.east=offset;
     info.rows=eastDormRows(count,width)
   }
   dormitories.push(info);
   // Two long-side entry halls face the first flight across the transverse
   // corridor. Each half of the core has its own return flight and landing.
   for(const f of [-1,1]){
     const origin=f>0?offset:0,u=origin+f*1.18,v=f*(D-.115),turn=f<0?PI:0;
     wall(f*(L-.085),0,.17,d,0,H,color);
     const left=offset?-C-width:-C,right=offset?0:C;
     const outer=f<0?left+.077:right-.077;
     wall(outer,-(D+1.27)/2,.154,D-1.27,0,H,ivory);
     wall(outer,(D+1.27)/2,.154,D-1.27,0,H,ivory);
     const seam=offset?-C:0;
     const lo=f>0?left:seam,hi=f>0?seam:right;
     for(const t of [-1,1]){
       const edge=u+t*1.09,bound=offset?(t<0?lo:hi):t*C;
       wall((edge+bound)*.5,v,abs(bound-edge),.23,0,2.7,color);
       bar(u+t*1.154,f*(D+.08),.131,.28,0,2.7,0x425553)
     }
     if(offset){
       const core=f>0?-C/2:-C-width/2;
       wall(core,v,f>0?C:width,.23,0,H,color);
       wall((lo+hi)/2,v,hi-lo,.23,2.7,f>0?rise+.15:H,color)
     }else wall(0,v,2*C,.23,2.7,H,color);
     wall(seam,f*(D+1.34)*.5,.16,D-1.34,0,H,0xede4d1);
     bar(u,f*(D+.138),4.19,.301,2.7,3.45,0x305453);
     label(title,u,f*(D+.314),3.96,3.067,.526,0xffedcd,turn);
     bar(u,f*(D+.703),5.12,1.84,offset?3.28:3.45,offset?3.43:3.67,ledge);
     bar(u,f*(D+.913),2.5,.28,offset?3.233:3.403,offset?3.28:3.45,0xfff3c2,251);
     const indexU=offset?(f>0?-C/2:-C-width/2):-f*1.96;
     label('学生公寓',indexU,f*(D+.034),1.83,1.94,.312,0x553c2e,turn);
     label('楼层索引',indexU,f*(D+.034),1.43,1.42,.246,0x553c2e,turn)
   }
   const owner=model.hit.at(-1);
   info.owner=owner;
   // Parapets and service blocks are visible from above. Each closer
   // facade adds rails, split lights and clothes independently of its rooms.
   interiors.decorate(owner,x,z,w,d,a,H,title+' · 阳台',
     (solid,piece,plane)=>balconyStacks(piece,plane,info,seed),75);
   for(const f of [-1,1]){
     wall(0,f*(D+.09),w+.32,.19,H+.16,H+.65,0xc5b9a5);
     wall(f*(L+.06),0,.2,d+.16,H+.16,H+.65,0xc5b9a5);
     bar(f*(L-.27),0,.53,d+.41,H-.82,H-.45,ivory);
     wall(f*(L*.51),.63,4.96,2.18,H+.17,H+.8,0x667b80)
   }
   wall(0,0,w+.52,d+.51,H-.17,H+.19,0x827973);
   wall(-.29,.2,8.61,3.74,H+.15,H+1.41,color);
   wall(-.29,.2,9.12,4.04,H+1.37,H+1.68,ledge);
   for(const f of [-1,1]){

     // Keep the sight line from the upstairs balcony. At grade, stop
     // the dividing wall and landing rail at the entrance, not across it.
     for(const t of [-1,1]){
       for(let j=offset&&t<0?1:0;j<count;j++){
         const u=t*(C+(j+.5)*width);
         if(j&&!(offset&&t<0&&j===1))wall(t*(C+j*width),f*(D+1.26)/2,.122,D-1.26,0,H,0xd4b99d);
         rear(u,0)
       }
     }
     if(offset){
       wall(C+.02,f*(D+1.26)/2,.122,D-1.26,0,H,0xd4b99d);
       rear(C/2,0);
       if(f>0)rear(-C-width*.5,rise+.15)
     }
     function rear(u,y){
       const wide=(width-1.39)*.5;
       for(const g of [-1,1])wall(u+g*(width-wide)/2,f*back,wide,.137,y,H,
         g===f?0x587688:ivory,g===f?lattice:0)
     }
   }
   const stack={base:.15,levels:6};
   // The paint atlas is sealed before the first interior streams in.
   if(dormitories.length===1)for(let level=1;level<=stack.levels;level++){
     const name=level+'F';
     if(!signs.includes(name))signs.push(name);
     if(level>1&&!signs.includes(name+'  →'))signs.push(name+'  →')
   }
   for(let k=0;k<stack.levels;k++){
     const y=stack.base+k*rise;
      if(!k)wall(0,0,w-.12,d-.12,-.034,y,0xc6b292,paver);
      else{
        // Split slabs at the two opposed stair wells. The full width of
        // the through corridor stays usable at both ends of each climb.
        wall(0,0,w-.12,2.68,y-.169,y,0xc7b89d,paver);
        for(const f of [-1,1]){
          if(offset){
            const centre=f>0?-C/2:-C-width/2;
            for(const t of [-1,1]){
              const end=t*(L-.06),edge=centre+t*2.21;
              wall((end+edge)*.5,f*(D+1.28)*.5,abs(end-edge),D-1.4,y-.169,y,0xc7b89d,paver)
            }
          }else{
             wall(f*(L-.06)*.5,f*(D+1.28)*.5,L-.06,D-1.4,y-.169,y,0xc7b89d,paver);
             wall(-f*(L+4.36)*.5,f*(D+1.28)*.5,L-4.48,D-1.4,y-.169,y,0xc7b89d,paver)
          }
        }
      }
     for(const f of [-1,1]){
       const v=f*(D-.111);
       for(const t of [-1,1]){
         const a=!offset?C:t>0?0:f>0&&k?C:C+width;
         const len=offset?L-.12-a:span,mid=t*(a+len*.5);
         wall(mid,v,len,.151,y,y+.845,k?color:0x987b67);
         bar(mid,v,len,.228,y+.845,y+.948,ledge)
       }
     }
     interiors.add(owner,x,z,w,d,a,y,rise,title,
        (solid,piece,plane,word,draw)=>dormFloor(solid,piece,plane,word,draw,info,k,seed),5.6,stack)
   }
 }
 function dormFloor(wall,bar,face,label,draw,plan,k,seed){
   const {w,d,width,count,back,rise}=plan,D=d/2,L=w/2;
   const beige=0xede4d1,wood=0xb38a5a,frame=0x51646a,iron=0x35434b;
   const h=rise-.17,colors=[0x6296ac,0xc87866,0x5b8781,0x788cc2,0xc99c44,0x757777];
   const p=(u,m,z)=>{const [X,Z]=plan.pos(u,z);return [X,.15+k*rise+m,Z]};
   for(const f of [-1,1]){
     const off=f>0&&plan.east||0;
     // Looking in from f*D the near flight goes away from the entrance.
     const start=1.34,run=3.78,end=start+run,n=9,step=run/n;
     if(k<5){
       for(let leg=0;leg<2;leg++){
         const u=off+f*(1.18+2.16*leg),sign=leg?-1:1,v=leg?end:start;
         for(let j=0;j<n;j++){
           const l=rise*(leg+(j+1)/n)*.5,z=-f*(v+sign*(j+.5)*step);
           wall(u,z,2.16,step,l-.226,l,0xc3b7a5);
           bar(u,z+f*sign*.17,2.134,.07,l+.001,l+.012,0x977a55)
         }
         if(draw)for(const edge of [u-f*1.01,u+f*1.01]){
           const high=rise*leg*.5+1.048;
           rod(p(edge,high,-f*v),p(edge,high+rise*.5,-f*(v+sign*run)),.043,0x8e5e36,0,6);
           for(let j=0;j<n;j+=2){
             const l=rise*(leg+(j+.5)/n)*.5;
             bar(edge,-f*(v+sign*(j+.5)*step),.052,.045,l,l+1.055,iron)
           }
         }
       }
       wall(off+f*2.26,-f*(D+end-.12)*.5,4.32,D-end-.12,rise*.5-.219,rise*.5,0xd2c5ac);
       if(draw){
         bar(off+f*2.25,-f*(D-.26),3.68,.047,rise*.5+.63,rise*.5+2.21,0x6790a0,pane);
         for(let j=1;j<=3;j++)bar(off+f*1.12*j,-f*(D-.32),.058,.054,rise*.5+.59,rise*.5+2.29,ivory);
         bar(off+f*2.25,-f*(D-.32),3.71,.055,rise*.5+1.69,rise*.5+1.747,ivory);
         bar(off+f*2.25,-f*(D-.35),3.84,.21,rise*.5+.55,rise*.5+.635,ivory);
         const at=-f*(D+end-.12)*.5,y=rise*.5+1.617;
         bar(off+f*4.385,at,.067,1.63,y-.379,y+.379,teal);
         bar(off+f*4.334,at-f*.72,.022,.05,y-.321,y+.321,0xf8c451);
         label((k+2)+'F  →',off+f*4.326,at+f*.05,1.11,y,.481,0xffefcd,f*PI*.5);
         bar(off+f*2.26,-f*6.21,2.18,.223,rise+.78,rise+.856,0xfff5d3,251)
       }
     }else{
       wall(off+f*1.18,-f*start,2.16,.124,0,1.03,teal);
       bar(off+f*1.18,-f*start,2.19,.161,1.03,1.112,wood)
     }
     if(!draw)continue;
     // Above the east lobby there is a real doorway instead of a
     // noticeboard. Keep the level visible beside the opening.
     const facingRoom=off&&k;
     if(!facingRoom){
       bar(off+f*1.19,f*3.68,1.58,.212,h-.119,h-.054,0xfff1c1,251);
       bar(off+f*3.39,f*1.945,1.74,.109,1.16,2.25,wood);
       bar(off+f*3.39,f*1.88,1.66,.031,1.2,2.19,teal);
       for(let j=-1;j<=1;j++)bar(off+f*3.39+j*.49,f*1.85,.404,.022,1.43+j*.081,2+j*.081,j?0xf6e9d9:0xedbe77);
     }
     bar(off+f*.099,-f*2.17,.057,1.42,1.51,2.34,teal);
     label((k+1)+'F',off+f*.15,-f*2.17,.862,1.93,.556,0xffe9ca,-f*PI*.5);
     const badge=facingRoom?off+3.81:off+f*3.39,atHall=facingRoom?1.147:f*1.89;
     bar(badge,atHall,.846,.068,2.338,2.797,teal);
     label((k+1)+'F',badge,atHall-f*.054,.52,2.568,.336,0xffedb5,f===1?PI:0);
     if(!k)for(let i=-2;i<=2;i++){
       bar(off+f*4.28,f*(5.12+i*.59),.25,.57,.24,2.08,0x5f787a);
       for(let j=0;j<5;j++)bar(off+f*4.14,f*(5.12+i*.59),.043,.48,.36+j*.342,.637+j*.342,0x9eb4b3)
     }
   }
   if(plan.rows&&k){
     // Shared study niche off the back corridor, over the ground-floor room.
     wall(2.29,-back,1.405,.14,0,h,0x64808c,pane);
     wall(2.29,-4.99,3.37,.91,0,.79,wood);
     bar(2.29,-4.99,3.42,.98,.79,.857,0xd6b485);
     for(const u of [1.12,2.29,3.46]){
       wall(u,-3.97,.48,.48,0,.45,teal);
       bar(u,-3.76,.48,.064,.45,.91,teal);
       bar(u,-4.88,.338,.252,.857,.9,ivory)
     }
     bar(2.29,-3.69,2.4,.28,h-.12,h-.02,0xfff6e0,251)
   }
   if(plan.rows){
     const row=plan.rows[k?1:0];
     row.forEach(([u,side],index)=>roomAt(u,side,Math.round((abs(u)-4.58)/width-.5),index+1))
   }else for(const side of [-1,1])for(const direction of [-1,1])for(let j=0;j<count;j++){
     const num=1+(side>0?count*2:0)+(direction>0?count+j:count-1-j);
     roomAt(direction*(4.58+width*(j+.5)),side,j,num)
   }
   function roomAt(u,side,j,num){
     const direction=u>0?1:-1,v=side*1.281,gap=1.35;
     const n=seed+37*k+19*j+(side>0?9:0)+(direction>0?4:0);
     for(const f of [-1,1]){
       wall(u+f*(width+gap)*.25,v,(width-gap)*.5,.135,0,h,beige);
       face(u+f*(width+gap)*.25,v-side*.078,(width-gap)*.495,.09,.98,0x9ab9ac,0,side>0?PI:0)
     }
     wall(u,v,gap,.137,2.38,h,beige);
     wall(u,side*back,1.394,.136,2.38,h,beige);
     if(plan.rows&&side>0&&num===8&&k){
       // Swing the leaf back against the bedroom wall. The short aisle
       // between the door and the first ladder stays usable.
       bar(u-1.223,v+.133,1.16,.07,0,2.36,0x745141);
       bar(u-1.291,v+.133,.756,.084,1.25,2.08,0x8caeb1,pane);
       bar(u-1.646,v+.146,.055,.184,1.006,1.077,0xd7b276)
     }else{
       bar(u-.643,v+side*.531,.07,1.12,0,2.36,0x745141);
       bar(u-.643,v+side*.63,.084,.75,1.25,2.08,0x8caeb1,pane);
       bar(u-.622,v+side*.98,.184,.055,1.006,1.077,0xd7b276)
     }
     for(const f of [-1,1])bar(u+f*.715,side*1.204,.092,.073,0,2.41,0x795643);
     bar(u,side*1.205,1.52,.071,2.378,2.448,0x8a694e);
     bar(u,side*1.198,1.26,.036,2.52,2.94,0x356161);
     if(draw)digits(bar,u,side*1.17,2.73,(k+1)*100+num,side>0?-1:1)
     if(side>0)bar(u,0,1.3,.275,h-.077,h,0xffedcd,251);
     bar(u,side*3.55,1.23,.24,h-.115,h-.028,0xfffad9,251);
     for(const f of [-1,1]){
       const x=u+f*(width/2-.662);
       for(let b=0;b<2;b++){
         const z=side*(2.69+2.088*b),pick=n+b+(f===1?2:0);
         // A desk, wardrobe and ladder under each of four loft beds.
         if(!draw){
           wall(x,z,1.19,2.013,0,2.15,wood);
           continue
         }
         bar(x,z,1.133,2.024,1.69,1.795,frame);
         bar(x,z,1.084,1.976,1.795,1.905,0xeee9d3);
         bar(x,z+side*.739,1,.421,1.908,2.029,0xf3ebd8);
         bar(x,z-side*.237,1.064,1.456,1.909,2.006,colors[pick%colors.length]);
         bar(x-f*.54,z+side*.28,.053,1.465,2.117,2.188,iron);
         for(const m of [-1,1]){
           bar(x-f*.531,z+m*.981,.051,.048,0,2.176,frame);
           bar(x+f*.507,z+m*.981,.049,.048,0,2.122,frame)
         }
         bar(x+f*.136,z+side*.26,.827,1.317,.705,.788,wood);
         bar(x+f*.212,z-side*.712,.717,.489,0,1.69,0xb6c5b2);
         // One open notebook per desk. The display pivots at the back of
         // the same deck as the keyboard, palm rest and recessed trackpad.
         const laptop=z+side*.204,alloy=[0xc0c7ca,0x627482,0xacb7bc,0x6f8088][pick%4];
         bar(x,laptop,.332,.47,.788,.813,alloy);
         bar(x+f*.04,laptop,.142,.423,.813,.818,0x263339);
         bar(x-f*.094,laptop,.078,.151,.813,.817,0x96a0a6);
         bar(x+f*.149,laptop,.032,.372,.812,.842,iron);
         bar(x+f*.162,laptop,.021,.47,.824,1.121,0x243038);
         bar(x+f*.148,laptop,.008,.443,.843,1.1,pick%3?0x417b97:0x365083);
         bar(x+f*.142,laptop-.048,.005,.28,.879,1.059,pick%3?0xbee3e5:0x95a2ac);
         bar(x-f*.355,z+side*.184,.434,.473,.393,.468,0x47666a);
         bar(x-f*.355,z+side*.184,.119,.109,.013,.394,iron);
         for(let i=0;i<5;i++)bar(x-f*.547,z-side*.741,.06,.405,.28+i*.305,.331+i*.305,0x859093);
         bar(x-f*.539,z-side*.528,.061,.067,0,1.751,frame);
         bar(x+f*.537,z+side*.247,.107,1.35,1.449,1.501,wood);
         for(let m=0;m<5;m++){
           bar(x+f*.462,z+side*(.381+m*.097),.169,.079,1.5,1.64+.046*(m%2),colors[(pick+m)%6])
         }
         for(const t of [-1,1])bar(x-f*.155,z-side*(.722+t*.064),.042,.039,.761,1,0xd6c394);
         bar(x-f*.088,z+side*.629,.115,.125,.789,.938,colors[(pick+1)%6]);
         bar(x-f*.169,z+side*.66,.155,.085,.825,.885,colors[(pick+1)%6])
       }
     }
     // Facing out, right is -U on the +V side and +U on the -V side.
     const right=-side,edge=width/2-.07,toilet=u+right*(edge-.66),at=back+.77;
     wall(u+right*(edge-1.31),side*(back+1.492),.102,.356,0,2.41,0xc3d3cb);
     wall(u+right*(edge-1.31),side*(back+.135),.105,.11,0,2.41,beige);
     wall(u+right*(edge-1.31),side*at,.11,1.49,2.29,2.47,beige);
     wall(toilet,side*(D-.213),1.34,.09,.82,2.34,0xadcccf,pane);
     wall(toilet,side*(back+1.328),.526,.579,0,.397,0xeceee9);
     bar(toilet,side*(back+1.55),.556,.165,.4,.848,0xf6f5ef);
     bar(toilet,side*(back+1.282),.313,.402,.398,.404,0x759397);
     bar(toilet,side*(D-.258),.763,.016,1.14,1.77,0x659295,pane);
     bar(toilet,side*(D-.272),.77,.026,1.67,1.72,0xf3ede6);
     bar(u+right*(edge-1.31),side*(back+.226),.08,.152,.012,2.29,0x6e998f);
     bar(u+right*(edge-1.31),side*(back+1.29),.091,.093,.014,2.29,frame);
     bar(toilet-right*.472,side*(D-.303),.16,.28,1.071,1.18,0xecefe3);
     const left=u+side*(edge-.618);
     wall(left,side*(back+.47),.887,.643,0,.795,0xabc1bb);
     bar(left,side*(back+.47),.903,.66,.795,.848,0xf9f4e8);
     bar(left,side*(back+.47),.641,.361,.848,.859,0x709598);
     bar(left,side*(back+.213),.071,.061,.838,1.13,iron);
     bar(left,side*(back+.3),.07,.23,1.093,1.146,iron);
     const rodX=u+side*1.128;
     bar(rodX,side*(back+1.287),1.934,.045,2.652,2.704,iron);
     for(const f of [-1,1])bar(rodX+f*.884,side*(back+1.287),.025,.045,2.689,h-.018,iron);
     if(n%5||j===0)for(let i=0;i<(n%3?2:3);i++){
       const tx=rodX+(i-1)*.597*side,tz=side*(back+1.287),tone=colors[(n+i)%colors.length];
       bar(tx,tz,.03,.04,2.451,2.661,iron);
       bar(tx,tz,.29,.035,2.404,2.459,wood);
       if(i===1&&n%3){
         for(const f of [-1,1])bar(tx+f*.103,tz,.18,.077,1.752,2.324,tone);
         bar(tx,tz,.417,.088,2.24,2.449,tone);
         bar(tx,tz,.424,.093,2.389,2.429,frame)
       }else{
         bar(tx,tz,.384,.066,1.843,2.447,tone);
         bar(tx,tz,.573,.07,2.214,2.427,tone);
         bar(tx,tz,.162,.077,2.411,2.476,0xf3dfc5);
         if(n%2)for(const dy of [1.89,1.946])bar(tx,tz,.386,.073,dy,dy+.021,ivory)
       }
     }
   }
 }
 function balconyStacks(bar,face,t,seed){
   const {w,d,count,width,back,rise}=t,D=d/2,L=w/2;
   const rail=0x675f56,cream=0xe9dec9,trim=0xbcb19f;
   for(const side of [-1,1]){
     const angle=side<0?PI:0,v=side*(D+.03);

     for(const f of [-1,1]){
       const begin=t.east?(f>0?-1:side>0?0:1):0;
       const limit=t.east?(f>0?0:4.58+width):4.58;
       bar(f*(limit-.29),v,.176,.22,0,19.95,cream);
       for(let j=begin;j<count;j++){
         const u=j<0?2.29:f*(4.58+width*(j+.5));
         const bottom=t.east&&f<0&&j===0?1:0;
         bar(u+f*width*.482,v,.131,.151,bottom*rise,19.95,trim);
         if(j%2)bar(u-f*(width*.5-.126),v,.091,.114,0,19.81,0x8c7864);
         for(let k=bottom;k<6;k++){
           const y=.15+k*rise;
           for(const m of [-1,0,1])face(u+m*width*.326,side*(D-.112),.051,y+.921,y+1.261,rail,0,angle);
           if(t.east&&j<0&&side<0&&k)continue;
           const x=u-side*(width*.5-.71),q=side*(D-.162);
           face(x,q,1.25,y+.951,y+2.46,0xb8cdcf,pane,angle);
           face(x,side*(D-.147),1.25,y+2.08,y+2.16,cream,0,angle);
           face(x,side*(D-.145),.074,y+1,y+2.43,rail,0,angle);
           const door=side*(back+.093);
           face(u,door,1.452,y+2.38,y+2.85,0x5b808f,pane,angle);
           face(u,side*(back+.11),1.47,y+2.82,y+2.89,cream,0,angle);
           for(const m of [-1,1])face(u+m*.711,side*(back+.119),.088,y,y+2.89,cream,0,angle);
           if((j+seed+k)%3!==1){
             const pipe=u+side*(width*.5-.58);
             bar(pipe,side*(back+.316),.883,.476,y+2.39,y+2.94,0xdedcd2);
             face(pipe,side*(back+.56),.668,y+2.44,y+2.87,0x8a9493,0,angle);
             for(let m=0;m<4;m++)face(pipe,side*(back+.572),.684,y+2.47+m*.09,y+2.49+m*.09,cream,0,angle)
           }
         }
       }
       for(let k=0;k<6;k++){
         const y=.15+k*rise;
         const edge=t.east&&f<0&&side>0&&k?4.58:limit;
         const mid=f*(L+edge)*.5,span=L-edge;
         bar(mid,side*(D-.111),span,.076,y+1.221,y+1.272,rail);
         bar(mid,v,span,.095,y-.089,y+.046,cream)
       }
       if(!t.east)bar(f*1.91,side*D,.13,.094,3.81,19.83,cream)
     }
     const centre=t.east?(side>0?-2.26:t.east+2.26):0;
     for(let k=1;k<6;k++){
       const y=.15+k*rise;
       face(centre,v,3.04,y+.8,y+2.66,0x527481,pane,angle);
       bar(centre,v,3.39,.31,y+.68,y+.82,cream);
       bar(centre,v,3.34,.24,y+2.6,y+2.73,cream);
       for(let m=-1;m<=1;m++)bar(centre+m*.7,v,.065,.108,y+.76,y+2.63,trim)
     }
   }
 }
 function digits(bar,x,z,y,n,side){
   for(let i=0;i<3;i++){
     const mask=[63,6,91,79,102,109,125,7,127,111][n%10],u=x+side*(1-i)*.194;
     n=Math.floor(n/10);
     for(let j=0;j<7;j++)if(mask>>j&1){
       const dx=[0,1,1,0,-1,-1,0][j]*.058,dy=[2,1,-1,-2,-1,1,0][j]*.057;
       bar(u+side*dx,z,dx?.023:.123,.018,y+dy-(dx?.058:.011),y+dy+(dx?.058:.011),0xfff2b8)
     }
   }
 }
