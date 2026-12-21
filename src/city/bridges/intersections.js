 function mast(b,d,q,board1,board2=-1,start=5.88){
    const r=at(b,d),wide=b.route.kind==='express',outside=q*(r.width*.5-.482),n=wide?(board2>=0?2:1):1;
    const H=wide?1.972:1.379,w=wide?7.927:5.64;
    const h=start+H*.5,reach=wide?(n===2?15.01:9.71):r.width*.75;
    const o=support(r,outside,h*.5,.394,h,.419,steel,false,owner(r,outside),'pole');
    pier(o,r,q,outside,0,h,.268,steel);
    const hinge=outside-q*reach;
    for(const y of [-.342,.326])sign(o,r,q,outside-q*reach*.5,h+y,reach+.25,.174,.214,alloy,4,.255,stat);
    beam(o,point(r,outside,h-1.741,.254),point(r,mix(outside,hinge,.354),h-.425,.254),.139,.139,steel);
    for(let i=0;i<n;i++){
       const v0=wide?q*(n===2?4.883+i*8.533:10.753):0;
       const width=wide&&i>0?7.944:w;
       const o1=support(r,v0,h,width,H,.23,steel,false,o);
       panel(o1,r,q,v0,h,width,H,i===0?board1:board2,true);
       for(const a of both)sign(o1,r,q,v0+width*.267*a,h+H*.5+.12,.58,.135,.37,steel,4,-q*.136);
       if(i===1)for(let k=0;k<3;k++)pulse(o1,r,v0+q*(k-1)*1.056,h-H*.5-.196,-q*.121,k*.836,gold,.217)
    }
    count('gantry')
 }
 function smallArrow(b,s,q,v,side=0){
    const r=at(b,s),o=owner(r,v),h=.087,z=.48*q;
    bar(o,r,v,h,3.624,.031,.258,white,0,-z);
    for(const j of both)beam(o,point(r,v+side*.82,h,2.99*q),point(r,v+j*.75+side*.53,h,1.43*q),.207,.038,white,0,street);
    if(side)beam(o,point(r,v,h,-.551*q),point(r,v+side*.819,h,2.91*q),.238,.039,white,0,street);
    count('arrow')
 }
 function turnPanel(b,s,q,k=1){
    const r=at(b,s),v=q*(r.width*.5-.191),o=support(r,v,1.192,.189,2.413,.19,alloy,false,owner(r,v),'pole');
    sign(o,r,1,v,1.292,.117,1.743,.133,alloy,4);
    sign(o,r,1,v,2.031,1.427,.931,.105,steel,4);
    sign(o,r,1,v,2.031,1.31,.812,.062,0xffc13e,0,-.072);
    const yaw=atan2(-r.co,-r.si);
    for(const direction of b.route.lanes===2?both:[1]){
       if(direction<0)sign(o,r,-1,v,2.031,1.31,.812,.062,0xffc13e,0,.072);
       for(const j of both)for(const edge of both)
          draft(o,...point(r,v+j*.298,2.031+edge*.171,-.125*direction),.506,.138,.041,0x1a2831,4,yaw,0,-k*edge*.776);
       sign(o,r,direction,v,2.413,1.272,.064,.06,gold,7,-.134*direction)
    }
    pulse(o,r,v,2.586,0,s*.147,0xffbd40,.228)
 }
 function interchange(){
    const get=id=>viaRoutes.find(b=>b.route.id===id),ring=get('ring'),nw=get('ringNW'),ne=get('ringNE'),sw=get('ringSW'),se=get('ringSE');
    if(!ring||!nw||!ne||!sw||!se)return;
    edgeJoin(ring,1695.8,-1,nw,290.6,1);
    edgeJoin(ring,1755.3,-1,nw,243.3,-1,1);
    edgeJoin(ring,1715.6,1,sw,55.3,1);
    edgeJoin(ring,1834.5,1,sw,164.8,-1,1);
    edgeJoin(ring,1964.6,-1,ne,130.6,-1,-1);
    edgeJoin(ring,2021.1,-1,ne,92.7,1);
    edgeJoin(ring,2096.4,1,se,689.8,-1,-1);
    edgeJoin(ring,2143.6,1,se,726.6,1);
    edgeJoin(se,566,-1,sw,352.6,-1);
    edgeJoin(se,538.1,-1,sw,369,1);
    edgeJoin(se,543.7,1,sw,385.6,-1);
    edgeJoin(se,491.4,1,sw,422,-1);
    // Early notice boards sit upstream of the turn; the two streams meet
    // again only on the one-way portion of the divided ramp.
    for(const [s,q,i] of [[1671,1,1],[2070,-1,5],[1677,-1,4],[2182,1,4]]){
       const r=at(ring,s),v=q*(r.width*.5-.485);
       const o=support(r,v,1.795,.231,3.561,.214,alloy,false,owner(r,v),'pole');
       pier(o,r,q,v,.125,3.121,.144);
       panel(o,r,q,v,3.271,4.925,1.216,i,true);
       if(i!==4){sign(o,r,q,v,2.562,4.81,.091,.142,gold,7,-q*.173);pulse(o,r,v,4.051,-q*.029,1.27,gold,.321)}
    }
    mast(ring,1591,1,3,1);
    mast(ring,2234,-1,2,5);
    mast(ring,1138,1,0);
    mast(ring,2582,-1,0);
    mast(nw,198,1,4,-1,5.28);
    mast(se,607,1,4,-1,5.3);
    mast(sw,198,1,5,-1,5.19);
    mast(ne,266,1,1,-1,5.22);
    mast(se,162,-1,5,-1,5.17);
    for(const [d,q] of [[1628,1],[1671,1],[2217,-1],[2169,-1]]){
       smallArrow(ring,d,q,9.83*q,q);
       smallArrow(ring,d,q,6.21*q)
    }
    for(const [b,array] of [[nw,[65,139,244]],[ne,[146,214,328]],[sw,[131,221,313]]])
       for(const s of array)smallArrow(b,s,1,0);
    for(let s of [137,216,359,465])for(let q of both)smallArrow(se,s,q,2.19*q);
    for(let [b,begin,end,side] of [[sw,265,350,-1],[nw,147,232,-1],[ne,194,295,-1],[se,359,477,1]])
       for(let d=begin;d<=end;d+=17.673)turnPanel(b,d,side,-side);
    // Short dashed guide line along the surface-to-deck split. Gap lengths
    // follow actual lane-bend lengths rather than fragment count.
    for(const [b,f,t,q] of [[ring,1719,1819,1],[ring,1969,2012,-1],[ring,1704,1749,-1],[ring,2099,2144,1]]){
       for(let d=f;d<t;d+=6.741){const r=at(b,d);bar(null,r,q*11.594,.067,2.779,.031,.157,white)}
    }
    for(let d of [252,290,329])smallArrow(sw,d,1,0);
    for(let d of [561,577,590])smallArrow(se,d,1,2.09);
 }
 // Lining and ceiling are different destructible objects in the host city.
 // Look them up once at construction; the fixtures inherit the exact owner.
 function substrate(r,q,roof){
    const [x,,z]=point(r,q*(roof?r.width*.245:r.width*.5-.23),0);
    let found=null;
    region(x,z,.12,o=>{
       if(o.type===(roof?'trim':'lining')&&abs(o.x-x)<.021&&abs(o.z-z)<.021&&(!roof||abs(o.y+1.34)<.081))found=o
    });
    if(!found)count('orphan');
    return found
 }
 function goArrow(o,r,q,v,h,u){
    const hue=0x46fc9c;
    sign(o,r,q,v,h,1.063,.611,.17,0x152431,4,u);
    const xy=q*.122;
    for(const side of both)draft(o,...point(r,v+.152*side,h-.032,u-xy),.403,.088,.074,hue,7,atan2(-q*r.co,-q*r.si),0,side*.615);
    sign(o,r,q,v,h+.067,.104,.294,.077,hue,7,u-xy)
 }
 function underpass(b){
    const expo=b.route.id==='expo',lamp=expo?0xffc472:0x7cdeff,accent=expo?0x994c30:0x167799;
    const closed=b.steps.map(r=>r.z>=b.route.cover[0]&&r.z<=b.route.cover[1]);
    const first=closed.indexOf(true),last=closed.lastIndexOf(true);
    for(let i=0;i<b.steps.length;i++){
       const r=b.steps[i];
       for(const q of both){
          const wall=substrate(r,q,false);if(!wall)continue;
          const v=q*(r.width*.5-.63),h=1.625;
          if(r.y< -2.46){
             // Reflective bands and distance rhythm on the center guard.
             const k=owner(r,0);
             bar(k,r,q*2.192,.542,r.half*.53,.201,.135,gold,7);
             if(i%3===1)bar(k,r,q*2.132,.918,.193,.298,.237,alloy,4)
          }
          if(!closed[i]){
             if(r.y< -2.34){
               ribbon(wall,r,v,1.47,.213,.156,accent);
               if(i%2===0)bar(wall,r,v,1.98,.279,.63,.136,lamp,7)
             }
             continue
          }
          const roof=substrate(r,q,true);if(!roof)continue;
          count('roof');
          const n=q>0?i-first:last-i;
          const top=-r.y-1.62;
          const mid=q*9.696;
          if(n===0){
             panel(roof,r,q,mid,top-.64,7.331,1.338,expo?4:3,false);
             sign(roof,r,q,mid,top-.036,14.38,.201,.279,steel,4);
             for(const side of both)sign(roof,r,q,mid+side*5.244,top-.616,2.49,.174,.251,lamp,7);
             count('portal')
          }else if(n%11===1||n%11===2){
             bar(roof,r,q*9.24,top-.132,.157,.176,15.397,steel,4);
             bar(roof,r,q*9.24,top-.192,.191,.123,14.966,lamp,7)
          }else if(n%11===4){
             bar(roof,r,q*9.6,top-.173,.271,.316,14.405,steel,4);
             for(let a=0;a<4;a++)goArrow(roof,r,q,q*(4.4+3.55*a),top-.497,0)
          }
          ribbon(wall,r,v,1.686,.574,.118,accent);
          ribbon(wall,r,v,2.03,.086,.134,lamp,7);
          if(n%3===1){
             bar(wall,r,v,2.517,.417,.825,.178,white,7);
             for(const sign of both)beam(wall,point(r,v-q*.081,1.624,q*.064),point(r,v-q*.081,1.624+sign*.231,-q*.311),.094,.114,white,7,street)
          }
          if(n%11===4)bar(roof,r,q*16.042,top-.682,.241,1.346,.328,lamp,7);
       }
    }
 }
