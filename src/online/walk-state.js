// Row 0–4 is common to ZoneNet. Keep route continuation separate from the
 // cosmetic pose. A citizen must keep the same outfit across object pools.
 const gestures=['','stretch','chat','photo','notes','call','route','sip','watch','shield','help','phew','listen','wave','point','duck'];
 const q=v=>round((v||0)*100)/100;
 const timer=v=>clamp(round((v||0)*20),0,255);
 function pack(n){
    const state=clamp(round(n.down*100),0,1500)|(clamp(round(n.panic*100),0,1023)<<11)|(timer((n.walkStun||0)-sim)<<21);
    const pose=(timer(n.look)|(timer(n.wait)<<8)|(timer(n.wave)<<16)|(timer(n.stuck)<<24))>>>0;
    const health=clamp(round(n.vital),0,64)|(clamp(round((n.rescuedDown||0)*100),0,1500)<<7)|
         (clamp(round(n.tilt*100),0,100)<<18)|(n.swim?1<<25:0);
    const outfit=(n.variant&7)|((n.role&15)<<3)|((n.carry&7)<<7)|(n.work?1024:0)|(n.courier?2048:0)|
         (((n.roadWalk?.phone??n.phoneAt)&15)<<12)|(max(0,colleagues.indexOf(n.name))<<16);
    const act=n.rn?.end>sim?max(0,gestures.indexOf(n.rn.act)):0;
    const row=[n.walkId,q(n.x),q(n.y),q(n.z),q(n.a),n.walkKind,q(n.speed),q(n.heading),q(n.vx),q(n.vy),q(n.vz),
         state,pose,health,n.palette>>>0,n.skin>>>0,n.hair>>>0,n.pants>>>0,n.card>>>0,outfit,n.goal||0,
         act?act+(timer(n.rn.end-sim)<<4):0];
    if(n.walkKind===1)row.push(q(n.path[0][0]),q(n.path[0][1]),q(n.path[1][0]),q(n.path[1][1]));
    if(n.walkKind===2)row.push(...RoadWalks.snapshot(n));
    return row
 }
 function valid(r){
    if(!Array.isArray(r)||![0,1,2].includes(r[5])||r.length!==[22,26,27][r[5]]||r[0]?.[0]!=='n')return false;
    for(let i=1;i<r.length;i++)if(!Number.isFinite(r[i])||abs(r[i])>=1e10)return false;
    if(r[5]===0?!homes.has(r[0]):homes.has(r[0]))return false;
    if(r[1]<=-24500||r[1]>37800||abs(r[3])>=33000||abs(r[2])>=6000||r[6]<0||r[6]>22||
       abs(r[4])>1000||abs(r[7])>1000||max(abs(r[8]),abs(r[9]),abs(r[10]))>240)return false;
    for(let i=11;i<=21;i++)if(!Number.isInteger(r[i])||r[i]<0||r[i]>0xffffffff)return false;
    if(r[20]>64||((r[19]>>3)&15)>8||(r[19]>>>16)>=colleagues.length)return false;
    if(r[5]===1&&(r[20]>1||hypot(r[22]-r[24],r[23]-r[25])>90||hypot(r[22]-r[1],r[23]-r[3])>500))return false;
    if(r[5]===2&&!r.slice(22).every(Number.isInteger))return false;
    return true
 }
 function unpack(n,r,mine){
    const state=r[11],pose=r[12],health=r[13],outfit=r[19],act=gestures[r[21]&15];
    const left=((state>>>21)&255)/20;
    Object.assign(n,{speed:r[6],heading:r[7],vx:r[8],vy:r[9],vz:r[10],down:min(13,(state&2047)/100),
       panic:((state>>11)&1023)/100,look:(pose&255)/20,wait:((pose>>8)&255)/20,wave:((pose>>16)&255)/20,stuck:(pose>>>24)/20,
       vital:min(64,health&127),rescuedDown:min(13,((health>>7)&2047)/100),tilt:min(1,((health>>18)&127)/100),swim:!!(health&(1<<25)),
       palette:r[14]&0xffffff,skin:r[15]&0xffffff,hair:r[16]&0xffffff,pants:r[17]&0xffffff,card:r[18]&0xffffff,
       variant:outfit&7,role:(outfit>>3)&15,carry:(outfit>>7)&7,work:!!(outfit&1024),courier:!!(outfit&2048),
       phoneAt:(outfit>>12)&15,name:n.walkFriend?n.name:colleagues[outfit>>16],goal:r[20]%(n.path?.length||1),walkStun:left?sim+left:0});
    if(n===sayWho&&n.down>0)talkEnd=now;
    // Future writers resume the walk, not a conversation with an object
    // whose local pool index happened to match the previous writer's.
    if(n.rn){
       const rn=n.rn;
       if(rn.act!==act)rn.start=sim;
       rn.act=mine?'':act;rn.end=mine?0:sim+((r[21]>>4)&255)/20;rn.patient=null;rn.curb=false;rn.turn=n.a
    }
 }
 function drift(n,t){
    const r=n.walkRow;
    if(!r||t<=0)return;
    const elapsed=n.walkAge=min(.55,n.walkAge+t);
    const lead=min(n.down?.115:.20,elapsed),fade=1-exp(-t*(n.down?22:14));
    const dx=sin(r[4])*r[6]+r[8],dz=cos(r[4])*r[6]+r[10],x=n.x,z=n.z;
    n.x+=clamp(r[1]+dx*lead-n.x,-5,5)*fade;
    n.y+=(r[2]+(r[9]>0?max(0,r[9]*lead-9.5*lead*lead):0)-n.y)*fade;
    const prev=n.a;
    n.z+=clamp(r[3]+dz*lead-n.z,-5,5)*fade;n.a+=ang(n.a,r[4])*fade;
    if(typeof StreetSkaters!=='undefined')StreetSkaters.mirror(n,t,prev);
    Footwork.advance(n,x,z,t)
 }
