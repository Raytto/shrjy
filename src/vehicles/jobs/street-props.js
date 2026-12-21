 // All prop shapes share the existing dynamic batch. Lights are atlas cell 7.
 const b=(x,y,z,w,h,d,c,id=0,a=0,p=0,r=0)=>model(mark,x,y,z,w,h,d,c,id,a,p,r);
 const basis=(p,s=1,a=p.a,h=0)=>trs(mark,p.x,p.y+h,p.z,s,s,s,-a);
 function cone(x,z){
    b(x,.064,z,.426,.106,.426,deep);b(x,.213,z,.277,.222,.277,0xf47428);b(x,.361,z,.199,.114,.199,ivory,7);
    b(x,.495,z,.135,.153,.135,0xed6521);b(x,.629,z,.086,.118,.086,gold,7)
 }
 function reliefSign(x,y,z,s=1){
    b(x,y,z,1.016*s,.249*s,.081*s,ivory,7);b(x,y,z,.252*s,1.014*s,.084*s,ivory,7)
 }
 function crate(x,y,z,s,shade=0xc79a69){
    b(x,y,z,.702*s,.515*s,.501*s,shade);
    for(let t of [-1,1])b(x+t*.184*s,y,z,.049*s,.535*s,.518*s,0x465d62);
    b(x,y+.019*s,z+.26*s,.192*s,.118*s,.018*s,ivory);
    b(x,y+.023*s,z-.26*s,.192*s,.118*s,.018*s,ivory)
 }
 function cup(x,y,z,s=1){
    b(x,y,z,.15*s,.232*s,.15*s,0xe4bd86);b(x,y+.131*s,z,.183*s,.049*s,.183*s,ivory);
    b(x,y+.028*s,z,.169*s,.083*s,.169*s,0x27a087)
 }
 function markerStop(q,medical,bus=false){
    basis(q);
    b(0,.08,0,.42,.152,.42,deep);b(0,1.204,0,.062,2.272,.062,0x83a2a3);
    b(0,2.321,0,.747,.729,.132,medical?0x168f87:bus?0x158f70:0x186a9d);
    b(0,2.686,0,.835,.068,.167,mint,7);
    for(let f of [-1,1]){
       if(medical){reliefSign(0,2.313,.084*f,.461);continue}
       b(-.11,2.298,.079*f,.088,.48,.041,ivory,7);b(.011,2.504,.079*f,.301,.083,.041,ivory,7);
       b(.011,2.306,.079*f,.301,.083,.041,ivory,7);b(.132,2.406,.079*f,.081,.21,.041,ivory,7)
    }
 }
 function roadWorks(j,s,near){
    const rail=j.barrier;
    basis(rail);
    for(let i of [-1,1]){
       cone(i*.94,.508);
       b(i*.638,.637,0,.099,1.269,.108,deep);
       b(i*.638,.063,0,.339,.12,.664,deep);
       b(i*.638,1.37,0,.178,.181,.136,i*sin(10.22*sim)>0?gold:0xcc5c25,7)
    }
    b(0,.612,0,1.761,.445,.128,0xf5a51c);b(0,.28,0,1.764,.088,.086,ivory,7);
    for(let i=-3;i<=3;i++)b(i*.233,.612,.076,.115,.446,.041,ink,0,0,0,.476);
    b(0,1.067,0,1.631,.394,.167,deep);
    for(let i=-1;i<=1;i++)for(let f of [-1,1]){
       b(i*.366-.028,1.061+f*.069,.093,.231,.071,.047,gold,7,0,0,f*.668)
    }
    const x=j.pile,y=s>.33?Motor.tip(j.c):null;
    const cx=y?cos(j.c.a):0,sz=y?sin(j.c.a):0;
    for(let i=0;i<(near?19:8);i++){
       const t=2.369*i,u=.213+i%5*.062,r=i<10?.762:i<16?.43:.166;
       const f=clamp((s-.337-(i%7)*.014)/.219),g=f*f*(3-2*f);
       const sx=cos(t)*r,sy=u*.436+(i<10?.034:i<16?.391:.683),sz0=sin(t)*r*.989;
       const h=(1-.593*g)*clamp((1-s)*9);
       if(!i)basis(x);
       if(y&&f>0){
          const rx=sx*.44,rz=-.212+sz0*.172;
          const ax=x.x+cos(x.a)*sx-sin(x.a)*sz0,az=x.z+sin(x.a)*sx+cos(x.a)*sz0;
          trs(mark,mix(ax,y.x+cx*rx-sz*rz,g),mix(x.y+sy,y.y+.172+sy*.376,g)+.357*sin(PI*g),mix(az,y.z+sz*rx+cx*rz,g),h,h,h,-x.a);
          b(0,0,0,u*1.47,u,u*1.291,i%2?0xbb9474:0x758594,48,t+g,.161,.242)
       }else{
          if(y)basis(x);
          b(sx,sy,sz0,u*1.47,u,u*1.291,i%2?0xbb9474:0x758594,48,t,.161,.242)
       }
    }
 }
 function sideStand(j){
    const {k,p,c}=j,s=j.loading?j.t/j.duration:0,near=j.d<38,q=p.curb;
    if(p.actual)return;
    basis(q);
    if(k==='works'){
       roadWorks(j,s,near)
    }else if(k==='rescue'||k==='beacon'){
       if(!j.bike)j.bike={style:16,x:q.x,y:q.y,z:q.z,a:p.a+.12,color:0xdc8444,turn:.29,roll:.26};
       j.bike.roll=(1-s)*.26;drawCycle(j.bike);basis(q);cone(-.87,1.23);cone(-.86,-1.23);
       const flash=sin(sim*16.8)>.04;
       b(.62,.544,.45,.368,.087,.248,ink);
       b(.62,.629,.45,.267,.107,.182,s>.4?mint:flash?gold:red,7);
       for(let d of [-1,1])b(.62+d*.131,.319,.45,.037,.464,.037,0xafbec6)
    }else if(k==='fire'){
       for(let i=-1;i<2;i++){
          const x=i===0?.04:.229,z=i*.709,h=i?.734:.916;
          b(x,h*.5,z,.613,h,.57,i===1?0x555756:0x397b78);
          b(x,h,z,.66,.132,.602,i===1?0x303436:0x215451);
          b(x-.323,h*.7,z,.07,.113,.472,0xb6d7bf)
       }
       if(near)for(let i=0;i<3;i++)crate(.11+i*.076,1.051+i*.216,.63-i*.57,.77,i===1?0xb3804a:0x675552)
    }else if(k==='medic'){
       if(!j.i){
          b(0,.423,0,.521,.11,.487,0x349a95);
          for(let d of [-1,1])b(.177*d,.209,0,.055,.363,.39,ink);
          b(0,.258,.727,.421,.416,.298,0xe66842);reliefSign(0,.252,.901,.241);
          cone(-.65,-1.32)
       }else{
          basis(j.table);
          for(let d of [-1,1]){
             b(.477,.964,d*.85,.074,1.94,.068,0x2e5860);
             b(.12,.313,d*.58,.21,.596,.067,deep)
          }
          b(.11,.639,0,.617,.156,1.526,ivory);b(.11,.517,0,.649,.122,1.557,0x209889);
          b(.34,2.19,0,1.767,.211,2.614,0x1e9c87);b(-.528,2.124,0,.181,.355,2.597,0x1d887d);
          b(.33,2.38,0,1.469,.23,2.446,ivory);b(.33,2.511,0,.923,.115,2.35,0x70e1c7);
          b(.066,.831,0,.408,.279,.488,red);b(-.159,.85,0,.059,.162,.057,ivory,7);b(-.159,.85,0,.059,.049,.177,ivory,7);
          if(near){
             for(let d of [-1,1]){
                b(-.636,2.131,d*.883,.034,.228,.068,ivory,7);b(-.636,2.131,d*.883,.034,.062,.228,ivory,7)
             }
          }
          markerStop(j.sign,true)
       }
    }else if(k==='coffee'&&!j.i||k==='cargo'){
       basis(j.table);
       for(let d of [-1,1]){
          b(0,.431,d*.636,.556,.761,.072,deep);
          b(0,.114,d*.636,.719,.142,.131,0x485a63)
       }
       b(0,.849,0,.792,.114,1.561,0xc38957);
       if(k==='coffee'){
          b(0,.519,0,.729,.497,1.292,0x219884);
          for(let d of [-1,1])b(.318,1.578,d*.65,.057,1.371,.064,0x465b55);
          for(let i=-3;i<=3;i++){
             const col=i%2?0x2a9689:0xfff2cb;
             b(0,2.22,i*.244,1.344,.134,.241,col);b(-.571,2.13,i*.244,.174,.21,.241,col)
          }
          if(s<.226){cup(-.138,1.036,.361);cup(-.13,1.036,.109)}
          b(.047,1.112,-.387,.395,.459,.421,deep);
          b(-.185,1.204,-.387,.114,.224,.317,0xd3e3da);b(-.245,1.209,-.387,.028,.045,.177,mint,7)
       }else{
          b(0,.528,0,.729,.519,1.293,0x21637d);
          for(let i=-1;i<=1;i++)b(-.374,.543,.322*i,.043,.168,.174,ivory,7,0,.31)
       }
    }else if(k==='show'){
       basis(j.table,1,p.a+HPI);
       for(let d of [-1,1])b(d*.192,.612,.031,.043,1.246,.053,deep,0,0,.07,-d*.271);
       b(0,.611,.133,.044,1.239,.054,deep,0,0,-.215);
       b(0,1.266,.013,.39,.231,.22,deep);b(0,1.267,.177,.168,.168,.219,ink);
       b(0,1.267,.293,.153,.152,.025,0x719dae,6);
       b(.09,1.437,.011,.151,.093,.126,j.flash>sim?ivory:0xb5cbd0,j.flash>sim?7:0);
       if(j.flash>sim)for(let i=0;i<4;i++)b(.09,1.444,.252,.048,.921,.056,ivory,7,0,0,i*.785)
    }else if(k==='bus'&&!p.site)markerStop(j.sign,false,true);
    else if(k==='cab'&&j.i)markerStop(j.sign,false)
 }
