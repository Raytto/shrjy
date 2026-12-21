 function block(p,w,h,d,k,f=0,r=0,a=0){
    const c=cos(r),s=sin(r),ca=cos(a),sa=sin(a);
    const F=(x,y,z)=>{
       const Y=y*c-z*s,Z=z*c+y*s;
       return add(p,(x*ca+Z*sa)*.5,Y*.5,(Z*ca-x*sa)*.5)
    };
    const A=F(-w,h,d),B=F(w,h,d),C=F(w,-h,d),D=F(-w,-h,d);
    const E=F(-w,h,-d),G=F(w,h,-d),H=F(w,-h,-d),I=F(-w,-h,-d);
    quad(A,B,C,D,k,f);quad(G,E,I,H,k,f);
    quad(E,G,B,A,k,f);quad(D,C,H,I,k,f);
    quad(A,D,I,E,k,f);quad(C,B,G,H,k,f)
 }
 function ribbon(q,p,s){
    const t=q.t,fast=q.air*(.35+.65*q.speed),length=s>0?.472:.653;
    const dir=-q.bank*.31-.137;
    let top,low;
    for(let i=0;i<=14;i++){
       const u=i/14,w=t*8.22-u*10+s*.638;
       const x=s*.019+(dir+.073*sin(w*.56)+s*.101)*u;
       const y=-.038*u-(1-fast)*.092*u+.057*sin(w)*u+.077*fast*u;
       const z=-length*u*(.62+.38*fast);
       const a=add(p,x,y,z),v=.024-.008*u;
       const hi=add(a,.011*cos(w),v+.01*sin(w)*u,0);
       const lo=add(a,-.011*cos(w),-v+.01*sin(w)*u,i===14?.057:0);
       if(i){
          const k=i===12?gold:i===13?honey:(i%2===1?0xeb2022:0xf62c21);
          quad(top,hi,lo,low,k,.51,i===12?honey:0xff5827,.63);
          tube(top,hi,.0021,.0023,honey,gold,.83,.76,4)
       }
       top=hi;low=lo
    }
 }
 function tack(q){
    const a=q.air,t=q.t,v=q.speed;
    const leather=0x4d2423,velvet=0x9c3430,cloth=0x194054,blue=0x79cbd1;
    const y=q.mid+.226-.105*q.slope,z=-.113;
    const R=(x,u,w)=>P(x,y+u,z+w);
    // Conformal blanket, girth, stirrups and loose reins.
    const ridge=R(0,-.038,.017),rear=R(0,.041,-.144);
    for(let s of [-1,1]){
       const A=R(.134*s,-.045,.126),B=R(.148*s,-.087,-.151);
       const C=R(.209*s,-.213,.034),D=R(.182*s,-.168,-.182);
       const T=R(.209*s,-.268,-.122);
       const X=R(0,-.019,.12),Z=R(0,-.017,-.168);
       quad(A,B,Z,X,cloth,.17,ink,.17);
       quad(A,C,D,B,ink,.19,cloth,.34);
       tri(C,D,T,cloth,.32,cloth,0x0cbcd8,.31,.58);
       for(let [p,r] of [[A,C],[C,T],[T,D],[D,B],[B,Z]]){
          tube(p,r,.007,.006,brass,gold,.38,.53,5)
       }
       tube(R(s*.074,0,.083),R(s*.2,-.147,.082),.018,.015,leather,brass,.12,.23,6);
       tube(R(s*.189,-.109,.085),R(s*.189,-.278,.019),.016,.013,brass,leather,.31,.12,6);
       const badge=R(.213*s,-.182,-.105);
       gem(badge,.021,.044,.051,gold,.59);
       gem(add(badge,s*.013,0,0),.017,.027,.031,blue,.94);
       const bag=R(s*.123,-.085,-.128);
       block(bag,.086,.087,.118,leather,.19,.13);
       block(add(bag,0,.043,.003),.097,.029,.129,velvet,.24,.13);
       block(add(bag,0,.017,-.061),.022,.043,.014,gold,.48);
       const edge=R(s*.099,.038,-.131);
       tube(rear,edge,.018,.012,brass,honey,.3,.51);
       tube(edge,R(.084*s,.003,.091),.014,.013,velvet,gold,.36,.37);
       const a=skull(q,.163*s,-.047,.032),b=R(.108*s,.083,.104);
       const mid=lerp(a,b,.55);
       const loop=add(mid,s*.047,-.081+.02*sin(t*2.7+s),-.013);
       tube(a,loop,.0058,.0071,gold,leather,.52,.12,5);
       tube(loop,b,.0068,.0062,brass,honey,.3,.53,5);
       gem(a,.022,.023,.019,gold,.49);
       gem(add(a,.011*s,0,.007),.018,.014,.011,ice,.94)
    }
    block(ridge,.218,.086,.249,leather,.095);
    block(R(0,.008,.01),.202,.036,.233,velvet,.14);
    block(R(0,.056,-.116),.181,.101,.037,leather,.21,-.266);
    block(R(0,.089,-.126),.192,.02,.047,brass,.48,-.266);
    const key=R(0,.02,-.152);
    gem(key,.083,.09,.026,gold,.52);
    gem(add(key,0,0,-.015),.071,.071,.026,ink,.04);
    gem(add(key,0,0,-.028),.039,.058,.03,blue,.93);
    gem(add(key,0,0,-.046),.018,.038,.026,white,1.09);
    disc(key,.096,.109,blue,.16,.022);
    if(!q.ride||q.first)return;
    const k=clamp(7.45/q.scale,.968,1.183),lean=.143+.332*v+.144*burst;
    const bob=.005*sin(t*5.1)*a;
    const seat=R(0,.044,0);
    const at=(x,u,w)=>add(seat,x*k-.109*q.bank*u,u*k+bob,w*k+u*.31*lean);
    const ruby=0xdd2927,buck=0xa05931,boots=0x172337,skinTone=0xe69b67;
    const torso=at(0,.075,.013),face=at(0,.188,.023);
    block(torso,.118*k,.143*k,.091*k,cloth,.14,lean*.48);
    block(add(torso,0,-.026,-.046),.079*k,.092*k,.027,0x143854,.24,.088);
    block(add(torso,0,-.012,-.065),.049,.037,.016,blue,.89);
    block(add(torso,0,-.043,-.001),.134*k,.024,.098*k,buck,.14);
    for(let s of [-1,1]){
       const hip=at(s*.041,.004,.011),knee=at(s*.129,-.015,.072),foot=at(.158*s,-.106,.068);
       const salute=s===1?pow(sin(PI*a),2):0;
       const shoulder=at(s*.06,.125,.013),elbow=at(.094*s+.032*salute,.078+.124*salute,.049-.048*salute);
       const hand=R(.108*s+(.061+.031*sin(t*11))*salute,.084+.245*salute,.102-.101*salute);
       tube(hip,knee,.046,.034,0x31405a,boots,.17,.08,5,.91,null,true);
       tube(knee,foot,.035,.027,boots,buck,.11,.23,5,1,null,true);
       block(foot,.061,.046,.093,ink,.19);
       tube(add(foot,0,-.023,-.053),add(foot,0,-.023,.056),.007,.007,gold,honey,.32,.37,5);
       tube(shoulder,elbow,.028*k,.024*k,blue,cloth,.36,.26,6);
       tube(elbow,hand,.023,.017,leather,buck,.11,.29);
       block(hand,.039,.035,.04,boots,.21);
       block(shoulder,.049*k,.057,.074,brass,.31);
       tube(add(shoulder,0,0,-.043),at(-s*.044,.04,-.047),.007,.008,gold,buck,.45,.15,5)
    }
    const yaw=.23*q.sa-.157*q.bank;
    const F=(x,h,d)=>add(face,k*(cos(yaw)*x+sin(yaw)*d),k*h,k*(cos(yaw)*d-sin(yaw)*x));
    function hat(x,u,w,dx,dy,dz,c,e=.15){block(F(x,u,w),k*dx,k*dy,k*dz,c,e,0,yaw)}
    hat(0,0,0,.115,.108,.107,skinTone,.23);
    hat(0,.042,-.004,.129,.068,.124,boots);
    hat(0,.012,-.049,.123,.071,.046,ink);
    for(let s of [-1,1]){
       hat(s*.059,.003,-.007,.023,.055,.095,0x352330);
       hat(.064*s,.009,-.003,.013,.021,.126,gold,.43);
       hat(.031*s,.008,.058,.064,.042,.016,brass,.42);
       hat(.031*s,.009,.069,.049,.027,.01,0x39daff,.71)
    }
    hat(0,.012,-.071,.134,.021,.01,gold,.54);
    hat(0,.073,-.021,.041,.038,.063,lava,.39);
    hat(0,.1,-.041,.067,.041,.063,dark,.19);
    hat(0,.102,-.065,.048,.019,.038,ink,.1);
    const scarf=at(0,.132,.019);
    block(scarf,k*.14,k*.051,k*.126,ruby,.44);
    block(add(scarf,0,.019,0),k*.149,k*.021,k*.13,0xfe4222,.53);
    for(let s of [-1,1])ribbon(q,add(scarf,0,.013,-k*.049),s)
 }
