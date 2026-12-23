// Utility and service vehicles retain custom animated machinery and signage
// from Motor. The inset hull replaces only the old solid contact and glass slabs.
const trucks={
 39:{L:4.16,W:1.183,tail:4.062,front:-4.026,camber:.175,end:-2.022,
       y:1.871,top:2.847,rim:3.045,lip:1.858,base:.497,
       seat:[.615,1.883,-2.953],seats:2,ax:[-2.61,1.36,2.61],fold:.112},
 8:{L:4.016,W:1.229,tail:3.971,front:-4.004,camber:.032,end:3.909,
       y:1.417,top:2.74,rim:3.109,lip:1.558,base:.425,
       seat:[.702,1.836,-3.195],seats:1,ax:[-2.28,2.28],fold:.118},
 9:{L:1.967,W:.548,X:-.549,tail:1.899,front:-1.672,camber:.197,end:.063,
       y:1.761,top:2.862,rim:2.981,lip:1.768,base:.71,
       seat:[.54,2.151,-.739],seats:1,ax:[],fold:.064},
10:{L:2.98,W:1.208,tail:2.931,front:-2.285,camber:.34,end:-.699,
       y:1.659,top:2.183,rim:2.292,lip:1.793,base:.802,
       seat:[.606,1.597,-1.539],seats:2,ax:[-2.215,-.738,.738,2.215],fold:.133},
11:{L:2.71,W:1.343,ax:[],seats:0},
13:{L:2.911,W:1.043,tail:2.827,front:-2.332,camber:.484,end:-1.043,
       y:1.219,top:2.307,rim:2.632,lip:1.218,base:.384,
       seat:[.511,1.551,-1.57],seats:2,ax:[-1.71,1.71],fold:.151},
14:{L:3.511,W:1.235,tail:3.451,front:-3.482,camber:.128,end:-1.048,
       y:1.461,top:2.556,rim:2.767,lip:1.481,base:.419,
       seat:[.654,1.854,-2.613],seats:2,ax:[-2.125,.932875,2.125],fold:.123}
};
function shellSkip(id,part){
 const e=part.m.elements,x=abs(e[12]),y=e[13],z=e[14],t=part.id;
 const w=hypot(e[0],e[1],e[2]),h=hypot(e[4],e[5],e[6]),d=hypot(e[8],e[9],e[10]);
  // Glass inserts in these lamp clusters replace the old flat amber caps.
  if(t===7&&z>2.871&&x>.83&&y>2.38&&h>.151&&(id===13||id===14))return true;
  if(t===7&&id===10&&z>3.04&&x>.91&&abs(y-1.125)<.04)return true;
  if(t===7&&z>2.94&&x>.91&&y>.785&&y<.961&&(id===8||id===13||id===14))return true;
 if(t===6){
    if(id===8||id===9)return true;
    if(id===10)return z<-.677;
    if(id===13||id===14)return z<-.951
 }
 if(id===8){
    if(x<.05&&d>7&&y<3.094)return true;
    if(x>1.217&&abs(abs(z)-2.28)<.661&&y<1.091&&t!==80)return true;
    if(z<-3.901&&t===5&&w>2.2)return true;
    if(x>1.17&&y>1.838&&y<2.395&&z< -3.75)return true;
    return false
 }
 if(id===9)return (w>1.249&&y>2.78&&z<-.569)||(z>1.76&&w>2.26&&y<1.78);
 if(id===10){
    if(z< -1.603&&w>2.32&&y>1.154)return true;
    if(x>1.12&&x<1.19&&y>1.81&&d>4.81)return true;
    if(x<.1&&d>5&&y<1.31)return true;
    if(x>1.17&&w>.23&&d>5.32)return true;
    return false
 }
 if(id===13){
    if(x<.023&&d>5.432&&y<1.01)return true;
    if(x<.1&&z<-1.15&&w>2.005&&(y>2.15||abs(y-1.142)<.021))return true;
    if(x>1.014&&y<.951&&y>.576&&abs(abs(z)-1.711)<.657)return true;
    return false
 }
 if(id===14){
    if(x<.1&&(d>6.53||z< -1.901&&d>2.349&&w>2.41))return true;
    if(x>1.23&&w<.137&&d>4.2&&abs(y-1.034)<.031)return true;
    if(x>1.249&&w<.2&&y>1.099&&y<1.185&&d>1.144)return true;
    if(y>1.521&&y<2.552&&x>1.137&&x<1.239&&z< -3.19)return true;
    return false
 }
 return false
}
function truckDeck(g,p,id,k,level){
 let {W,L,lip,base,rim,ax,tail}=k,close=!level;
 let {axle,r,tyre,track}=p;
 const interior=track*.5-tyre*.5-.094;
 const front=-L+(id===8?.017:id===13?.058:.047);
 let radi=r+(id===10?.083:.065);
 let all=new Set([front,front+.047,front+.097,front+.162,front+.289,front+.485,-.491,0,.449,tail-.247,tail-.088,tail]);
 let count=close?13:7;
 for(let z of ax){
   all.add(z-radi-.001);all.add(z+radi+.001);
   for(let i=0;i<=count;i++)all.add(z-radi*cos(i*PI/count))
 }
 if(id===13)all.add(-2.305);if(id===14)all.add(-.951);
 let coords=[...all].filter(z=>z>=front&&z<=tail).sort((a,b)=>a-b);
 let wAt=z=>{
   let a=clamp((z-front)/.299),b=clamp((tail-z)/.241);
   const width=id===13?mix(1.081,1.133,clamp((z+1.42)/.349)):id===14?1.252:id===10?1.239:W;
   return width-.178*(1-a)**2-.104*(1-b)**2
 };
 g.box(0,base+.216,(front+tail)*.5,interior*2,.355,tail-front-.081,carbon,matte);
 g.box(0,lip-.118,(front+tail)*.5,interior*2,.117,tail-front-.067,iron,matte);
 for(let s of both){
   let previous=null;
   for(let z of coords){
      let w=wAt(z),dz=min(...ax.map(o=>abs(o-z))),h=dz<=radi?r+sqrt(max(0,radi*radi-dz*dz)):base;
      let upper=id===13&&z<-2.229?lip-.099*clamp((-z-2.23)*1.72):lip;
      if(id===10)upper=z<-.943?mix(1.349,1.832,clamp((z-front)*1.276)):1.819;
      const x=s*w,inner=s*interior;
      const q=[
        [inner,h-.03,z],[s*(w-.043),h,z],[s*(w-.012),h+.067,z],[x,mix(h,upper,.748),z],
        [s*(w-.006),upper-.058,z],[s*(w-.042),upper-.017,z],[s*(w-.102),upper,z],
        [0,upper,z]
      ];
      if(previous){
         for(let j=0;j<7;j++){
            g.s=j<1?0:44+(j<3?1:j<5?2:3);
            g.q(previous[j],q[j],q[j+1],previous[j+1],j===0?black:j===1?carbon:id===10&&j===2?0x365740:body)
         }
      }else for(let j=1;j<7;j++)g.q(q[j],q[j+1],[0,q[j+1][1],z],[0,q[j][1],z],body);
      previous=q
   }
   g.s=0;
   for(let j=1;j<7;j++)g.q(previous[j],previous[j+1],[0,previous[j+1][1],tail],[0,previous[j][1],tail],body);
   for(let z0 of ax){
      const arc=[];
      for(let i=-1;i<=count+1;i++){
         const a=PI*clamp(i/count),z=z0-radi*cos(a),u=radi*sin(a),drop=i<0||i>count?r-base:0;
         const row=(dx,k)=>[s*(wAt(z)+dx),r+(radi+k)*sin(a)-drop,z0-(radi+k)*cos(a)];
         arc.push([row(-.044,-.006),row(.023,-.007),row(.049,.019),row(.053,.082),row(-.024,.113)])
      }
      for(let j=0;j<4;j++){
         g.s=57+j;
         g.strip(arc.map(row=>[row[j],row[j+1]]),j===2?id===8?0x1a4852:id===10?0x3b5943:iron:j===0?black:0x374453);
      }
      g.s=0;
      g.face(arc.map(q=>[s*interior,q[0][1],q[0][2]]),black,matte);
      if(close){
         g.rail(arc.map(q=>q[2]),.016,.014,0x8493a4,alloy);
         for(let t of both)g.box(s*(W+.017),r+.033,z0+t*(radi+.05),.051,.133,.056,silver,alloy)
      }
   }
   let left=ax[0]+radi+.147,right=ax[1]-radi-.147;
   if(id!==10&&right>left){
      const d=right-left;
      g.box(s*(W-.062),base+.059,(left+right)*.5,.167,.122,d,iron);
      if(close)for(let i=0;i<=d/.244;i++)g.box(s*(W+.025),base+.098,left+i*.244,.026,.019,.16,grey)
   }
 }
}
function serviceCab(g,v,p,id,k,level){
 const {W,X=0,front:z,end,camber,y,top,rim,fold:F,seat,seats}=k,close=!level;
 const bus=id===8,digger=id===9,relief=id===10,medic=id===13,pump=id===14;
 const lip=bus?0x19445a:relief?0x526b47:body;
 const shade=bus?0x5d708a:relief?0x36516b:0x3d556d;
 const trim=bus?0x13a98e:medic?0xf3f7eb:relief?0x75865e:body;
 const crown=bus?0xe5efe9:relief?0x52734f:body;
 const ledge=bus?2.589:top;
 let lo=bus?1.392:relief?1.749:y,hi=ledge;
 for(let s of both){
    const rows=[],n=close?10:5;
    for(let i=0;i<=n;i++){
       const a=i/n;
       const u=a>.8?(a-.8)*5:0;
       let inner=(W-F)*min(a/.818,1);
       let c=inner+F*sin(u*HPI);
       function curve(t){
          const f=relief?.119:medic?.052:digger?.009:.023;
          return [X+s*(c-t*f*a),mix(lo,hi,t),z+camber*t+a*a*.046+F*(1-cos(u*HPI))-.019*sin(PI*t)]
       }
       rows.push([curve(0),curve(.49),curve(1)])
    }
    v.s=34;v.strip(rows,shade,false,pane);v.s=0;
    const base=rows.map(v=>v[0]),topLine=rows.map(v=>v[2]);
    g.rail(base,.056,.041,carbon);
    g.rail(topLine,.062,.064,ink);
    g.link(base,base.map(q=>shift(q,0,-.134,.019)),lip);
    let post=rows[rows.length-1];
    g.rail(post,digger?.081:.094,relief?.128:.091,trim);
    const edge=s*(W-(medic?.051:bus?.028:.007))+X;
    const a=[X+s*W,lo,post[0][2]],b=[edge,hi,post[2][2]];
    const q=(x,y,z)=>[x,y,z];
    if(bus){
       const rear=3.894;
       let intervals=s===1?[[-2.776,-.228],[.992,3.885]]:[[-3.853,3.884]];
       for(let [u,x] of intervals){
          v.q([a[0],lo,u],[a[0],lo,x],[b[0],hi,x],[b[0],hi,u],shade,pane);
          g.pipe([edge,hi,u],[edge,hi,x],.087,.124,lip);
          g.pipe([a[0],lo,u],[a[0],lo,x],.112,.121,silver)
       }
       g.pipe([a[0],lo,rear],[b[0],hi,rear],.101,.113,crown);
       v.q([X,lo,rear],[a[0],lo,rear],[edge,hi,rear],[X,hi,rear],shade,pane);
    }else if(id!==39){
       const i=[a[0],lo,end],j=[edge,hi,end];
       v.q(a,i,j,b,shade,pane);
       g.q(a,i,upward(i,-.167),upward(a,-.167),trim);
       g.q(b,j,upward(j,.084),upward(b,.084),trim);
       g.pipe(i,j,.101,.095,lip);
       g.pipe(a,i,.052,.053,carbon);
       g.pipe(b,j,.065,.077,iron);
       if(!relief){
          v.q(i,[X,lo,end],[X,hi,end],j,shade,pane);
          g.pipe(i,[X,lo,end],.089,.061,lip)
       }
    }
    const path=topLine.map(q=>shift(q,0,.012,-.017));
    let topEdge=path.map(q=>shift(q,s*.027,.079,-.042));
    let upper=path.map((q,i)=>[q[0]+s*.017,rim-.041,q[2]+(medic?.184:.022)]);
    g.s=68;
    g.link(path,topEdge,lip);
    g.link(topEdge,upper,lip);
    g.s=0;
    g.link(topEdge.map(q=>shift(q,0,.012,.009)),topEdge.map(q=>shift(q,s*.017,.021,-.011)),silver);
    let roof=upper.map((q,i)=>shift(q,-s*.032,.041,.058));
    g.link(upper,roof,crown);
    g.face([...roof,[roof[roof.length-1][0],rim,end],[X,rim,end]],crown);
    let ze=end;
    let ru=upper[upper.length-1],a2=roof[roof.length-1];
    g.q(ru,[ru[0],ru[1],ze],[a2[0],a2[1],ze],a2,crown);
    g.q(ru,[ru[0],ru[1],ze],[edge,hi,ze],b,lip);
    g.q([a2[0],rim,ze],[X,rim,ze],[X,hi,ze],[edge,hi,ze],crown);
    if(close){
       if(!bus&&!relief&&id!==39){
          let mid=(a[2]+end)*.5;
          g.box(a[0]+s*.014,y-.097,mid,.039,.055,.213,silver,alloy);
          g.box(a[0]+s*.014,y-.147,mid,.047,.035,.163,iron)
       }
       let field=windscreens[id];
       if(s<0)field=windscreens[id]=[[],[],[]];
       for(let i=0;i<rows.length;i++)for(let j=0;j<3;j++){
          field[j][rows.length-1+s*i]=rows[i][j]
       }
    }
 }
 for(let i=0;i<seats;i++){
    const x=i===0?-seat[0]:seat[0],y=seat[1],z=seat[2];
    g.box(x,y-.202,z,.562,.111,.434,carbon);
    g.box(x,y+.066,z+.208,.543,.581,.167,0x2c4050,matte,0,.091);
    g.box(x,y+.338,z+.246,.341,.201,.178,0x324957);
    if(close){
       for(let s of both)g.box(x+s*.221,y+.063,z+.124,.047,.367,.046,0x6b8190);
       g.box(x,y-.371,z,.237,.264,.246,carbon)
    }
 }
 const zx=seat[2]-(relief?.183:.465);
 g.box(X,lo-.083,zx-.056,W*1.735,.218,.392,iron);
 if(bus||pump||medic||digger)g.box(X,k.lip+.011,(z+end)*.5,W*1.76,.035,(end-z)*.981,0x293444,matte);
 g.box(X,lo+.029,zx-.074,W*1.793,.054,.353,carbon);
 if(bus||pump)g.box(X,seat[1]-.227,z+.319,W*1.377,.252,.362,0x364554,matte,0,.123);
 g.box(-seat[0],lo+.066,zx,.429,.109,.181,ink);
 if(close)for(let i=-1;i<=1;i++)g.box(-seat[0]+i*.105,lo+.089,zx+.093,.077,.034,.011,i?refl:indic)
}
function serviceTrim(g,id,k,level){
 const close=!level;
 // These tiny reflectors are baked into the existing near mesh only.
 if(close&&k.ax.length){
    const {L,W,base,lip}=k;
    for(const side of both){
       for(const end of [-1,1]){
          const z=end*(L-.36),x=side*(W+.016),y=mix(base,lip,.544);
          g.box(x,y,z,.042,.081,.204,carbon);
          g.box(x+side*.023,y,z,.019,.045,.161,end<0?indic:stop)
       }
       if(id===13||id===14||id===10){
          const z=id===10?3.133:id===13?2.966:3.664;
          const y=id===10?.921:id===13?.473:.54;
          for(let j=0;j<4;j++){
             const x=side*(.361+j*.15);
             g.box(x,y,z-.046,.148,.149,.117,j%2?bright:id===13?0x16bfaf:indic);
             g.pipe([x-side*.056,y-.068,z+.021],[x+side*.042,y+.069,z+.021],.032,.015,0xd53129)
          }
       }
    }
 }
 if(close&&id===9){
    for(const side of both){
       const x=k.X+side*.383;
       g.box(x,k.rim+.031,-1.479,.225,.128,.199,black);
       g.box(x,k.rim+.035,-1.586,.182,.083,.026,led)
    }
 }
 if(id===8){
    const rails=0xffb33a,velour=0x207978;
    g.box(0,1.603,.233,.587,.038,6.993,grey,matte);
    for(let s of both)g.box(s*.274,1.628,.233,.029,.013,6.98,rails);
    for(let z of [-3.351,.385]){
       g.box(1.209,.983,z,.078,1.124,1.109,0x173043,matte);
       g.box(1.224,1.462,z,.067,.213,1.104,ink,matte);
       for(let i=0;i<4;i++)g.box(1.252,.552+i*.159,z,.041,.069,1.117,0x435265)
    }
    g.box(0,2.642,.128,2.223,.099,7.714,0xf1f1d7,matte);
    for(let s of both){
       const x=s*1.245;
       g.box(s*.668,2.518,.306,.074,.055,6.978,rails);
       g.box(x,2.811,0,.049,.161,7.673,0x1e9f8b);
       g.box(x,2.876,0,.056,.029,7.655,0xe9ebd4);
       for(let i=0;i<7;i++){
          const z=-2.712+i*.939;
          if(s>0&&(i===3||i===4))continue;
          g.box(s*.821,1.624,z,.573,.087,.479,velour);
          g.box(s*.821,1.761,z+.229,.539,.479,.097,velour,matte,0,.085);
          g.box(s*.821,2.022,z+.256,.409,.092,.096,0x65bcb0);
          if(i%2===0&&close){
             g.box(s*.521,2.049,z-.338,.036,.975,.036,rails);
             g.box(s*.668,2.408,z,.042,.207,.031,grey);
             g.box(s*.668,2.319,z,.06,.056,.147,rails)
          }
       }
       g.box(s*1.192,3.011,.041,.106,.106,7.798,bright);
       g.box(s*1.383,2.075,-3.444,.132,.329,.031,mirror);
       g.box(s*1.386,1.938,-3.435,.125,.047,.022,indic);
       g.box(s*.948,.978,-4.109,.367,.041,.016,led);
       g.pipe([s*.945,1.127,-4.092],[s*1.11,1.041,-4.084],.024,.027,led);
       g.box(s*.951,.606,-4.071,.494,.043,.026,silver);
       g.box(s*1.083,1.283,4.069,.067,.414,.027,stop);
       g.box(s*1.028,.863,4.107,.147,.106,.032,indic);
       g.box(s*1.121,2.828,4.052,.139,.071,.072,indic);
       g.box(s*1.028,.749,4.113,.132,.066,.021,rLamp);
       if(close){
          for(let j=-3;j<=3;j++)g.box(s*1.229, .569,j*.447,.045,.017,.399,grey);
          g.box(s*.711,2.557,.431,.047,.033,5.917,0xf5dea9,refl);
          g.box(s*.611,2.251,3.934,.181,.146,.04,0x44606a);
          for(let j=0;j<5;j++)g.box(s*.861,.936+.046*j,4.006,.203,.021,.029,grey)
       }
    }
    g.box(0,2.765,3.978,2.241,.416,.099,0x20444b);
    g.box(0,1.285,-4.014,2.225,.137,.113,0x1c4e55);
    g.box(0,1.153,-4.021,2.311,.104,.111,0xd7ebdd);
    g.box(0,.515,-4.002,2.272,.169,.131,0xe5f1e2);
    g.box(0,.519,-4.079,1.237,.058,.037,carbon);
    g.box(0,.521,4.014,2.337,.141,.176,0x226576);
    g.box(0,2.127,3.921,2.116,.042,.021,stop);
    if(close){g.box(0,.69,4.117,.459,.131,.009,0x1d6391);districtTag(g,id,.69,4.127)}
    g.box(0,2.963,-4.016,2.176,.036,.051,0x9ebeb9);
    for(let j=0;j<4;j++)g.box(0,.765+.071*j,-4.01,1.083,.034,.054,j%2?0x3a6c77:0x27605a);
 }
 if(id===13||id===14){
    const a=id===13,flare=a?0xff742e:0xffca42;
    const z=a?-2.951:-3.579;
    for(let s of both){
      const x=s*(a?1.277:1.41);
      g.box(x,a?1.666:1.98,a?-1.803:-2.636,.124,.257,.033,mirror);
      g.box(x,a?1.522:1.809,a?-1.811:-2.651,.128,.051,.026,indic);
      const tail=a?3.006:3.612,x0=(a?.991:1.026)*s;
      g.box(x0,a?.895:.917,tail,a?.136:.179,a?.101:.084,.024,indic);
      g.box(x0,a?.797:.835,tail,a?.13:.175,.061,.021,rLamp);
      if(!a)g.box(s*1.004,1.164,z,.238,.034,.029,led);
      if(a){
        g.box(s*.883,1.022,-2.923,.292,.059,.041,led,0,-s*.145);
        g.box(s*1.141,1.062,.007,.051,.033,3.91,bright);
        g.box(s*1.159,2.479,.873,.047,.046,3.671,0x198b91);
        g.box(s*.893,1.291,-2.17,.103,.083,.154,grey);
        g.box(s*.999,.877,-2.787,.069,.238,.098,flare);
        g.box(s*1.11,.969,2.513,.051,.164,.167,indic);
        g.box(s*1.087,1.794,2.806,.094,.966,.068,0xd0dcd4);
        if(close)for(let i=0;i<4;i++)g.box(s*1.15,.718,-.646+i*.33,.041,.049,.242,0xf1f2eb)
      }else{
        g.rail([[s*.729,1.326,-3.552],[s*1.174,1.291,-3.536],[s*1.247,1.227,-3.422],[s*1.288,1.227,-3.127]],.036,.055,flare);
        for(let i=0;i<6;i++)g.box(s*1.342,1.502+i*.134,1.282,.017,.024,3.591,0xdae3e5);
        for(let j=0;j<3;j++){
           const r=.014+j*1.262;
           g.box(s*1.351,1.852,r,.021,.909,.017,0x738998);
           g.box(s*1.36,1.431,r,.051,.071,.323,0x566778)
        }
        if(close){
           for(let i=0;i<7;i++){
              g.box(s*.714,.475+i*.021,-3.587,.289,.012,.061,grey);
              g.box(s*1.358,1.131,-.711+i*.57,.031,.031,.39,flare)
           }
           for(let i=0;i<3&&s<0;i++){
             const a=.196+i*.038;
             g.disc(.532,3.018,.246,a,.033,0xd9662a,1,0,24,a-.019);
             g.disc(.532,3.018,2.103,a,.033,0xd9662a,1,0,24,a-.019)
           }
        }
      }
      if(close){
         const width=a?1.153:1.299;
         g.box(s*width,a?.483:.519,a?-.888:-1.221,.174,.109,.55,grey);
         for(let j=0;j<4;j++)g.box(s*(width+.043),a?.547:.583,(a?-1.069:-1.401)+j*.118,.139,.016,.046,silver)
      }
    }
    if(a){
      g.box(0,1.173,-2.533,1.976,.106,.453,0xeff5ea,0,0,-.129);
      g.box(0,1.233,-2.556,1.875,.057,.214,flare,0,0,-.13);
      g.box(0,1.241,-2.291,1.873,.076,.122,body);
      g.box(0,2.511,-1.92,1.924,.145,.164,0xe1e8e3,0,0,.224);
      g.box(0,2.503,-2.007,1.425,.046,.021,0x16898d);
    }else{
      for(let s of both)g.box(s*1.321,1.182,1.248,.033,.064,4.234,0xffcf47);
      g.box(0,1.211,-3.556,1.352,.036,.039,silver);
      g.box(0,2.511,-3.401,1.7,.049,.091,iron);
      for(let i=-2;i<=2;i++)g.box(i*.228,2.541,-3.445,.132,.039,.031,led)
    }
 }
}
