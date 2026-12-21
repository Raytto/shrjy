 function rider(n,s,y,z){
    People.chair(n,mark,s*.422,y,z,{scale:.666,yaw:.115*sin(sim*.98+n.id),belt:s>0?-1:1})
 }
 function passengerDoor(j,c){
    const suv=c.style===7,q=clamp(min(j.t/.24,(j.duration-j.t)/.277)),s=sin(q*1.10),f=cos(q*1.10);
    const side=(j.p.curb.x-c.x)*cos(c.a)+(j.p.curb.z-c.z)*sin(c.a)>=0?1:-1;
    const x=(c.def.w*.462+s*.449)*side,z=.186+f*.449,y=suv?1.046:.747;
    const a=q*1.10*side,w=suv?.511:.392;
    b(x,y,z,.083,suv?.638:.511,.896,c.color,5,a);
    b(x,y+w,z,.056,suv?.349:.324,.865,0x6cb3c4,6,a);
    for(let d of [-1,1])b(x+d*.421*s*side,y+w,z+f*.421*d,.071,suv?.413:.36,.061,ink,0,a);
    b(x,y+w+(suv?.215:.184),z,.074,.046,.909,c.color,5,a);
    b(x+side*s*.273+.045*f*side,y+.153,z+.273*f-.045*s,.056,.038,.162,ivory,5,a);
    b(x+.044*f*side,y-.16,z-.044*s,.029,.062,.889,ink,0,a)
 }
 function cabin(j){
    const {c,k}=j;if(c===vehicle&&(modeCam===1||c.nearLens))return;
    trs(mark,c.x,c.y,c.z,1,1,1,-c.a,c.pitch||0,c.roll||0);
    if(k==='cab'&&j.loading)passengerDoor(j,c);
    let seats=0;
    function putPassenger(n){
       if(k==='bus'){
          const row=[-1.773,1.983,-.834,2.922][seats%4];
          rider(n,seats%4===2?-1.93:1.93,1.885,row)
       }else if(k==='medic')rider(n,.99,1.522,.892);
       else rider(n,1,c.style===7?1.198:.845,c.style===7?.504:.539);
       seats++
    }
    for(const n of j.people)if(!j.out.includes(n)||!j.loading||n.hide)putPassenger(n);
    if(j.loading)for(const n of j.queue)if(n.hide)putPassenger(n);
    if(k==='medic'&&j.i){
       b(0,2.307,2.918,.754,.108,.052,0x1c8c87);b(0,2.302,2.948,.358,.061,.037,mint,7)
    }
 }
 const beds={
    3:[[-.354,1.078,1.85,.91,0xbd8d5a],[.381,1.078,1.84,.94,0xdaaa68],[0,1.081,1.316,.937,0xf5b659]],
    4:[[-.356,1.426,1.564,.817,0xca965f],[.332,1.412,1.573,.815,0xe1b773]],
    11:[[-.743,1.654,1.935,.951,0x8da5a1],[.743,1.654,1.935,.951,0xa4ae83]]
 };
 function insulated(x,y,z){
    b(x,y,z,.39,.338,.34,0xf4b43e);b(x,y+.178,z,.422,.061,.374,deep);
    b(x,y+.016,z+.18,.25,.108,.026,0xfbf4de);b(x,y+.028,z+.198,.142,.027,.022,0x38aca2);
    for(let s of [-1,1])b(x+s*.163,y,z,.03,.428,.355,ink)
 }
 function parcels(j){
    const c=j.c,k=j.k,coffee=k==='coffee',a=c.style,src=coffee&&j.i?j.p.curb:j.table,t=j.loading?j.t/j.duration:0;
    if(coffee&&a===16&&c.passenger)return;
    const rack=beds[a],n=coffee?1:rack.length;
    for(let i=0;i<n;i++){
       const u=clamp((t-.078-i*.143)/.552),g=j.i?1-u:u;
       const x=coffee?0:rack[i][0],y=coffee?a===15?.821:1.015:rack[i][1],z=coffee?a===15?.586:.604:rack[i][2];
       if(g>=1){
          if(c.nearLens||modeCam===1)continue;
          trs(mark,c.x,c.y,c.z,1,1,1,-c.a,c.pitch||0,c.roll||0);
          if(coffee)insulated(x,y,z);else crate(...rack[i]);
          continue
       }
       if(g===0&&coffee||g===0&&j.d>=61)continue;
       const z0=coffee?0:i===2?0:i?-.358:.354,y0=coffee?1.11:i===2?1.636:1.16;
       const x0=coffee?-.307:0,u1=g*g*(3-2*g),high=.53+min(1.328,dist(src,c)*.212);
       const px=mix(src.x+x0*cos(src.a)-z0*sin(src.a),c.x+x*cos(c.a)-z*sin(c.a),u1);
       const pz=mix(src.z+x0*sin(src.a)+z0*cos(src.a),c.z+x*sin(c.a)+z*cos(c.a),u1);
       const py=mix(src.y+y0,c.y+y,u1)+sin(PI*u1)*high;
       trs(mark,px,py,pz,1,1,1,-src.a-u1*ang(src.a,c.a),.144*sin(PI*u1));
       if(coffee)insulated(0,0,0);
       else crate(0,0,0,rack[i][3],rack[i][4])
    }
 }
