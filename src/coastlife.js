// 南湾。公路、码头与外海群岛共用一条水线。登陆区索引保存可破坏的实体引用。
const CoastLife=(()=>{
 const sand=0xf2d593,sun=0xffb439,red=0xee5837,ink=0x183247,navy=0x0b4763,ice=0x91eaf3,
       jade=0x008c97,white=0xfff8e9,steel=0x466879,wood=0xac6636,plank=0xc98c51,foam=0xd8fff6;
 const rng=(a,b=0)=>{let n=Math.imul(a*91|0,1597334677)^Math.imul(b*67|0,3812015801);n=Math.imul(n^n>>>16,2246822519);return((n^n>>>13)>>>0)*2.3283064365386963e-10};
 const tint=[0xf5b845,0x76c9ca,0x2e6798,0xf26747,0xe5e7d5,0x2b837a];
 const stripe=(i)=>tint[abs(i)%tint.length];
 const Y=dz=>coast+dz;
 const coastRd=[[-2113,1790],[-1984,1789],[-1844,1774],[-1726,1778],[-1550,1817],[-1350,1819],[-1150,1819],[-625,1819],[-606,1812],[-589,1780],[-570,1766],[-473,1766],[-380,1776],[-184,1794],[50,1794],[172,1780],[305,1780],[435,1796],[540,1800],[639,1804],[793,1785],[923,1781],[1069,1806]];
 const strip=13.6,road=spline(coastRd,4);
 const crossPts=[[-1150,1819,.024],[-1120,1819,.914],[-1043,1819,5.83],[-986,1819,7.36],[-916,1819,7.58],[-737,1819,7.58],[-713,1819,6.721],[-641,1819,.68],[-625,1819,.024]];
 const slip=spline([[-39,1794],[-35,1820],[-19,1831],[17,1831],[33,1819],[39,1794]],2);
 const baypath=Array.from({length:61},(_,i)=>[-450.5+32.5*cos(PI*i/60),1819-32.5*sin(PI*i/60)]);
 baypath.unshift([-418,1881]);baypath.push([-483,1839]);
 const paths=[road,slip,baypath],pathW=[strip,10.5,12.4];
 const isles=[
   [188,282,77,70,6,'白鹭灯塔岛'],[-158,283,85,72,6,'椰风岛'],
   [543,612,126,87,9,'东礁帆船港'],[312,1153,98,118,10,'小蓝洞'],
   [-719,704,156,92,10,'长鲸岛'],[-1287,388,118,86,8,'晚霞沙洲'],
   [-1831,1067,187,132,11,'海崖机场'],[-2230,573,121,104,10,'海松礁'],
   [-862,1310,79,65,9,'双帆岩'],[833,1352,64,67,8,'东海角']
 ];
 const tiles=new Map(),banks=[],beacons=[],wheels=[],rotors=[],seats=[];
 let counts={},lastSea=-111,seaCache=null;
 const hash=(x,z)=>floor(x/14)*8192+floor(z/14);
 function index(o,y){
    const x=o.x,z=o.z,w=o.w*.5,d=o.d*.5;
    const b={x,z,y,w,d,o};
    for(let i=floor((x-w)/14);i<=floor((x+w)/14);i++)for(let j=floor((z-d)/14);j<=floor((z+d)/14);j++){
       let n=i*8192+j,a=tiles.get(n);if(a)a.push(b);else tiles.set(n,[b])
    }
    if(o.type==='pier')banks.push(b);
    return o
 }
 function contact(x,z,limit=1e4){
    let q=tiles.get(hash(x,z)),top=null;if(!q)return null;
    for(let b of q)if(!b.o.dead&&b.y<=limit+.0001&&abs(x-b.x)<=b.w+.0001&&abs(z-b.z)<=b.d+.0001&&(!top||b.y>top.y))top=b;
    return top
 }
 function surface(x,z,limit=1e4){return contact(x,z,limit)?.y??null}
 function land(x,z){return tiles.has(hash(x,z))&&contact(x,z)!==null}
 const own=(base,o)=>{if(base&&o&&base!==o)(base.footRails||(base.footRails=[])).push(o);return o};
 const tie=(x,z,o)=>own(contact(x,z)?.o,o);
 const obj=(t,x,y,z,w,h,d,c,solid=true)=>anchor(null,t,x,y,z,w,h,d,c,0,solid);
 function box(o,x,y,z,w,h,d,c,t=0,a=0,p=0,r=0,B=stat,u=1,v=1){return form(o,x,y,z,w,h,d,c,t,a,p,r,u,v,1,B)}
 function post(o,x,y,z,w,h,c,t=4,d=w){return box(o,x,y,z,w,h,d,c,t,0,0,0,pillars)}
 function beam(o,x,y,z,X,H,Z,w,c,t=4,d=w,B=stat){
   const l=hypot(X-x,Z-z),a=atan2(X-x,Z-z),p=atan2(y-H,l);
   return box(o,(x+X)*.5,(y+H)*.5,(z+Z)*.5,w,d,hypot(l,H-y),c,t,a,p,0,B)
 }
 function flat(o,x,y,z,w,h,d,c,t=0,a=0,u=1,v=1){return box(o,x,y,z,w,h,d,c,t,a,0,0,street,u,v)}
 function solid(t,x,y,z,w,h,d,c,tex=0,a=0,B=stat){
   return piece(null,t,x,y,z,w,h,d,c,tex,0,a,1,1,1,B)
 }
 function plaque(o,x,y,z,w,h,id,a=0,back=false){
   box(o,x,y,z,w+.24,h+.24,.227,ink,4,a);
   for(let s of back?[1,-1]:[1]){
      box(o,x+sin(a)*.176*s,y,z+cos(a)*.176*s,w,h,.026,0xffffff,id,s>0?a:a+PI)
   }
 }
 function mark(x,z,top,w,d,type='pier',material=plank,bottom=-13){
   const o=obj(type,x,(top+bottom)*.5,z,w,top-bottom,d,material);o.deck=true;o.top=top;
   if(type==='pier'){
      flat(o,x,(top+bottom)*.5-.076,z,w,top-bottom-.156,d,0x435361,48,0,2,2);
      flat(o,x,top-.078,z,w+.014,.156,d+.014,material,51,0,w/2,d/2)
   }else{
      box(o,x,(top+bottom)*.5-.172,z,w,top-bottom-.345,d,0x887967,52,0,0,0,stat,1.7,1.7);
      flat(o,x,top-.17,z,w+.013,.341,d+.013,material,52,0,1.13,1.13)
   }
   return index(o,top)
 }
 function name(p){
   const x=p.x,z=p.z;if(z<1680)return;
   if(z>=coast){
      for(let [a,b,w,d,s,label] of isles)if(abs(x-a)<w+21&&abs(z-Y(b))<d+21)return label;
      if(abs(x)<138&&z<Y(79))return '南湾 · 灯塔港';
      if(abs(x)<375&&z<Y(531))return '南湾 · 环湾航线';
      if(abs(x+483)<69&&z<Y(144))return '南湾 · 飞跃入海';
      return '南湾外海'
   }
   if(abs(z-1819)<14&&x> -1150&&x< -625&&p.y>1)return '入海口 · 白帆大桥';
   if(x> -394&&x<186&&z<1751)return '南湾飞行俱乐部';
   if(z<1760)return;
   if(x< -1150)return x< -1730?'西岸 · 风车海滩':'西岸 · 落日沙滩';
   if(x< -755)return '锦江入海口';
   if(x< -390)return '南湾 · 海风之门';
   if(x< -140)return '南湾 · 潮汐之眼';
   if(x<207)return '南湾 · 灯塔港';
   return x<665?'东岸 · 金沙滩':'东岸 · 彩帆湾'
 }

 function mask(g){
   g.save();g.lineCap='round';g.lineJoin='round';
   for(let j=0;j<paths.length;j++)cityStroke(g,paths[j],'#fff',pathW[j]);
   g.fillStyle='#fff';g.fillRect(-387,1682,563,63);g.fillRect(-92,1831,182,49);
   g.restore()
 }
 function paint(g,x0,z0,x1,z1,mini=false){
   if(z1<1675||x0>=east||x1<west)return;
   g.save();g.lineCap='round';g.lineJoin='round';
   const fill=(l,z,w,d,col)=>{g.fillStyle=col;g.fillRect(l,z,w,d)};
   const line=(p,c,n,d=[])=>{g.setLineDash(d);cityStroke(g,p,c,n);g.setLineDash([])};
   const print=(s,x,z,size,col,ang=0)=>{
     if(mini||x<x0-45||x>x1+45||z<z0-24||z>z1+24)return;
     g.save();g.translate(x,z);g.rotate(ang);g.font='900 '+size+'px "Microsoft YaHei",sans-serif';g.textAlign='center';g.fillStyle=col;g.fillText(s,0,size*.32);g.restore()
   };
   // Backshore, walking trails, dry sand and wet edge.
   for(const [a,b] of [[west,-942],[-773,-605],[-581,east]]){
      let margin=max(a,x0-20),limit=min(b,x1+20);if(margin>limit)continue;
      fill(a,1750,b-a,130,mini?'#376565':'#8eb474');
      let edge=[];for(let i=floor(a/16);i<=ceil(b/16);i++)edge.push([clamp(i*16,a,b),1842+9*sin(i*.63)+4*sin(i*1.6)]);
      const coastBand=(dz,col)=>cityStroke(g,edge.map(([x,z])=>[x,z+dz]).concat([[b,coast],[a,coast]]),col,0,true);
      coastBand(-9,mini?'#a08d62':'#dfbc77');
      coastBand(0,mini?'#d9bd83':'#f0d899');
      if(!mini){
         line(edge,'#f9e9b5',2.52);line(edge,'#bc9160',1.76);line(edge,'#dfc693',1.35);
         for(let i=floor(margin/4);i*4<=limit;i++){
            const x=i*4,t=rng(i,8);
            for(let j=0;j<6;j++){
               const z=1857+rng(i,71+j)*21;
               fill(x+rng(i,j)*3,z,.97+rng(i,j+61)*.71,.31+rng(i,j+30)*.53,j&1?'#e7ce8e':'#f8e1a7')
            }
            fill(x,1873+t*4,4.02,6.99-t*4,'#d7bd84');
            fill(x,1877.56+t*1.2,4.02,2.44-t*1.2,'#adab83')
         }
      }
   }
   // Airfield and harbour hardstand.
   if(x0<=245&&x1>=-396){
      fill(-388,1680,566,68,mini?'#626d7a':'#858a87');
      fill(-377,1694,540,28,mini?'#434f5b':'#505560');
      fill(-378,1727,456,3,'#6c7477');
      fill(-238,1815,471,65,mini?'#62757d':'#adaca1');
      fill(-88,1769,176,111,mini?'#718591':'#c5c0ad');
      fill(-68,1842,136,36,mini?'#89969c':'#697980');
      if(!mini){
         for(let n of [1695,1720])fill(-377,n,540,.21,'#fffcde');
         line([[-329,1708],[115,1708]],'#fffdec',.439,[9.6,7.8]);
         for(let m of [-1,1])for(let j=0;j<6;j++){
            fill((m>0?134:-367)+j*4.4,1697,2.1,8,'#fffcdf');
            fill((m>0?134:-367)+j*4.4,1710,2.1,8,'#fffcdf')
         }
         print('09',-334,1708,6,'#fcfcdf',HPI);print('27',122,1708,6,'#fcfcdf',-HPI);
         for(let u of [-295,-233,-170,-107,-44,19,82])for(let m of [-1,1])fill(u,1707+m*7,3.5,1.66,'#efeddc');
         for(let x of [-327,121])line([[x,1708],[x,1720],[x+(x>0?-15:15),1737],[10,1737]],'#f7c547',.27);
         for(let x=-225;x<230;x+=38)if(abs(x)>82)for(let z of [1829,1848,1866])fill(x,z,33,.17,'#ebe2ce');
         for(let x=-222;x<230;x+=19)if(abs(x)>96)for(let z of [1827,1846,1864])fill(x,z,.2,12,'#dfddcc');
         for(let x of [-53,-13,12,52])for(let j=0;j<8;j++)fill(x-6+j*1.5,1876,1,.41,'#ffcd5d');
         print('南 湾 港',0,1851,4,'#fff4bc');print('N A N W A N    •    0 1',0,1857,2.01,'#fff2be')
      }
   }
   if(x0< -212&&x1> -406){
     g.beginPath();g.arc(-311,1842,43,0,TAU);g.fillStyle=mini?'#ad8b71':'#ecc583';g.fill();
     if(!mini)for(let n=39;n>1;n-=5){g.beginPath();g.arc(-311,1842,n,0,TAU);g.strokeStyle=n%2?'#d5a269':'#efdaaa';g.lineWidth=1.23;g.stroke()}
   }
   for(let k=0;k<paths.length;k++){
      const p=paths[k],w=pathW[k];if(!p.some(v=>v[0]>x0-20&&v[0]<x1+20&&v[1]>z0-20&&v[1]<z1+20))continue;
      const col=k===2?'#536573':'#5d6268';
      line(p,mini?'#91afb1':'#c6c2ad',w+5);
      if(mini){line(p,'#839297',w);continue}
      line(p,'#f7f1ce',w+.41);line(p,col,w);
      if(!k){
        line(p,'#eeaf47',.45);line(p,col,.182);
        for(let s of [-1,1]){const a=p.map((v,i)=>shoreCurve(p,i,s*3.41));line(a,'#efeada',.158,[4,6.5])}
      }
      if(k===2){
         line(p,'#9dddff',.21,[1.11,1.42]);for(let s of [-1,1])line(p.map((v,i)=>shoreCurve(p,i,s*5.4)),'#65dcf5',1.03,[2,3.1]);
         print('JUMP',-483,1826,2.26,'#b5f0ff',PI);print('03',-418,1831,2.5,'#b5f0ff');
      }
   }
   if(!mini){
     // Slip access to the main drive, and a wide promenade in front of the wheel.
     for(let x of [-1910,-1616,-1300,-310,-266,-57,61,322,694,858])if(x>=x0-14&&x<=x1+14){
       let p=road.reduce((a,b)=>abs(x-a[0])<abs(x-b[0])?a:b);let z=p[1]+9;
       fill(x-2.9,z,5.8,1877-z,'#eac387');
       for(let i=z;i<1877;i+=1.71)fill(x-2.7,i,5.4,1.49,'#c89965')
     }
     print('环 湾 大 道',-1364,1815,1.74,'#e5dda7');print('S E A   •   S I D E',343,1789,1.9,'#e9dfab')
   }
   g.restore()
 }
 const islandChart=[];
 function radar(g,x,z,scale){
   if(z<coast-320/scale)return;
   g.save();
   for(let [i,[a,b,w,d]] of isles.entries()){
     const t=islandChart[i];
     if(!t||abs(x-a)-w*1.23>300/scale||abs(z-Y(b))-d*1.23>300/scale)continue;
     let gone=0;for(const v of t.cells)if(v[5].dead)gone++;
     if(gone!==t.gone){
        t.gone=gone;t.sea=new Path2D();t.grass=new Path2D();
        for(const [X,Z,h,D,s,o,green] of t.cells)if(!o.dead){
           t.sea.rect(X-s*.5,Z-s*.5,s,s);
           if(green)t.grass.rect(X-s*.5,Z-s*.5,s,s)
        }
     }
     g.fillStyle='#e7ca82';g.fill(t.sea);g.fillStyle='#599666';g.fill(t.grass)
   }
   g.fillStyle='#b78355';for(const b of banks)if(!b.o.dead)g.fillRect(b.x-b.w,b.z-b.d,b.w*2,b.d*2);
   cityStroke(g,crossPts,'#aaa7a0',strip);
   for(let b of beacons)if(!b.o.dead){
      let r=max(3.2,2/scale);g.beginPath();g.arc(b.x,b.z,r,0,TAU);g.fillStyle='#f86735';g.fill();g.lineWidth=r*.27;g.strokeStyle='#fff6c7';g.stroke()
   }
   g.restore()
 }

 function palm(x,z,h=7,y=surface(x,z)??0,v=0){
   const t=rng(x+v,z),a=TAU*t,dx=sin(a),dz=cos(a);
   const o=tie(x,z,obj('tree',x,y+h*.53,z,.36+h*.032,h*1.06,.36+h*.032,wood));
   let X=x+dx*h*.084,Z=z+dz*h*.084;
   beam(o,x,y-.05,z,X,y+h,Z,.275+h*.022,0x93623b,51);
   for(let j=0;j<3;j++)box(o,X-dx*.052*j,y+h-.54-.54*j,Z-dz*.052*j,.51,.13,.51,0x68402e,51,a);
   for(let j=0;j<9;j++){
      const u=a+TAU*j/9,k=h*(.19+.06*rng(x+j,z)),up=j%2;
      const g=up?[0x739f36,0x548737,0x74a33f]:[0x186548,0x36763d,0x357d47];
      box(o,X+sin(u)*k*.78,y+h+(up?.31:-.27),Z+cos(u)*k*.78,k*.51,.425,k*2,g[(j+v+3)%3],52,u,up?-.25:.32,0,greens)
   }
   if(t>.36)box(o,X+.25,y+h-.61,Z,.49,.65,.54,0x975834,52,a,0,0,greens);
   return o
 }
 function parasol(x,z,i=0,top=surface(x,z)??0){
   const c=stripe(i),o=tie(x,z,obj('shade',x,top+1.22,z,.31,2.44,.31,wood));
   post(o,x,top+1.28,z,.099,2.56,0x795744);
   post(o,x,top+2.53,z,.28,.25,white);
   for(let j=0;j<8;j++){
      let a=TAU*j/8;
      box(o,x+.794*sin(a),top+2.25,z+.794*cos(a),.84,.119,1.73,j%2?white:c,4,a,.243)
   }
   for(let side of [-1,1]){
      let X=x+side*1.3,Z=z+1.3;
      box(o,X,top+.26,Z,.71,.135,1.88,0xffeed9,4);
      box(o,X,top+.49,Z-.94,.71,.145,.871,c,4,0,.625);
      for(let u of [-.64,.64])box(o,X,top+.126,Z+u,.636,.253,.082,0x966948,51)
   }
   return o
 }
 function pad(x,z,y,r,tag=0){
   let owner=contact(x,z)?.o??obj('platform',x,y+.044,z,r*1.96,.09,r*1.96,steel,false);
   if(z>Y(184))owner.feature=true;
   flat(owner,x,y+.036,z,r*2,.082,r*2,steel,4);
   for(let i=0;i<32;i++){
      const a=i*TAU/32;
      flat(owner,x+sin(a)*r*.78,y+.095,z+cos(a)*r*.78,.166*r,.026,.041*r,tag?white:sun,0,a)
   }
   for(let d of [-1,1])flat(owner,x+d*.253*r,y+.093,z,.095*r,.024,r*.84,white);
   flat(owner,x,y+.094,z,.5*r,.023,.096*r,white);
   for(let d of [-1,1])for(let q of [-1,1])box(owner,x+d*r*.946,y+.125,z+q*r*.946,.27,.12,.27,ice,7)
 }
 // Signed horizontal distance in metres. The radar, the tidal shelf and the
 // removable shoreline sample the same coves and headlands.
 function shoreDistance(q,n,dx,dz){
    const w=q[2],d=q[3],a=dx/w,b=dz/d,t=atan2(b,a),m=min(w,d);
    let u=a,v=b;
    if(n===0)v+=.12*a-.03;
    if(n===2)u-=.19*b;
    if(n===4)v+=.061*cos(5.73*a)-.163*a;
    if(n===5)v+=.128*cos(4.71*a);
    const r=.933+.093*sin(3*t+n)+.069*cos(5*t-n*.4)+.041*sin(7*t+.19*n)+.035*sin(11*t+1.25*n)+.019*cos(17*t-n);
    let k=r-hypot(u,v);
    // North-facing cove, lee-side sandspit, blue hole inlet, crescent beach.
    switch(n){
      case 0:k=min(k,hypot((a-.543)*1.03,(b+.72)*1.21)-.326,(hypot(dx-71,dz-9)-16)/m,.90+b);break;
      case 1:k=min(k,hypot((a-.864)*.874,b-.19)-.269,.883-a*.13+b*.928);break;
      case 2:k=min(k,hypot(a+.07,b+.948)-.397);break;
      case 3:k=min(k,hypot((a+.071)*.984,b*1.19)-.389,max(abs(a+.042+.078*sin(6.13*b))-.134,b+.14));break;
      case 4:k=min(k,hypot(a+.686,(b-.709)*.799)-.249);break;
      case 5:k=min(k,hypot(.94*a-.076,b+.66)-.499);break;
      case 6:k=max(k,.236-hypot(max(abs(dx)-126,0),max(abs(dz)-22,0))/m);break;
      case 7:k=min(k,hypot(a+.841,b-.582)-.29);break;
      case 8:k=min(k,hypot(.777*a,b-.891)-.527);break;
      case 9:k=min(k,hypot(a-.116,b+.974)-.456);break;
    }
    return k*m
 }
 // Use large volumes inland. Only cells on the waterline subdivide, down
 // to a 3 m lip on the closest islands. Area, damage and radar share cells.
 function islandBlocks(q,n,put){
    const [x,v,w,d,u]=q,N=ceil(w*1.19/u),M=ceil(d*1.19/u);
    const step=u*.5,stride=N*4+8,len=M*4+8;
    const at=(a,b)=>(M*2+3+round(b/step))*stride+N*2+3+round(a/step);
    const field=new Uint8Array(stride*len),blocks=[];
    function stamp(dx,dz,s){
       const k=at(dx-s*.5,dz-s*.5);
       field[k]=128;
       if(s===u)field[k+1]=field[k+stride]=field[k+stride+1]=128;
       blocks.push([dx,dz,s,k])
    }
    for(let i=-N;i<=N;i++)for(let j=-M;j<=M;j++){
       const a=i*u,b=j*u,D=shoreDistance(q,n,a,b);
       if(D< -u*.745)continue;
       if(D>=u*.745){stamp(a,b,u);continue}
       let cells=[];
       for(let p of [-1,1])for(let s of [-1,1]){
          const X=a+p*u*.25,Z=b+s*u*.25,L=shoreDistance(q,n,X,Z);
          if(L>0)cells.push([X,Z,u*.5])
       }
       if(cells.length===4)stamp(a,b,u);
       else for(const r of cells)stamp(...r)
    }
    // Two chamfer sweeps give every inner terrace a strict walkable slope,
    // even at sharp headlands. No separate physics mesh to drift out of sync.
    for(let s of [1,-1])for(let j=1;j<len-1;j++)for(let i=1;i<stride-1;i++){
       const k=s>0?j*stride+i:field.length-1-j*stride-i;
       if(field[k])field[k]=min(field[k],1+min(field[k-s],field[k-s*stride],field[k-s*(stride+1)],field[k-s*(stride-1)]))
    }
    for(let [dx,dz,s,k] of blocks){
       const D=(s===u?min(field[k],field[k+1],field[k+stride],field[k+stride+1]):field[k])-1;
       put(dx,dz,s,D*step)
    }
 }

 function beachY(q,n,dx,dz,D){
    const a=clamp(D*.022,0,1.517);
    const airstrip=n===6;
    if(!airstrip&&n!==1&&n!==2&&n!==4)return .253+a;
    const r=airstrip?max(abs(dx)-124,abs(dz)-34):max(abs(dx)-13,abs(dz)-13);
    return .253+min(a,(airstrip?.464:.762)+max(0,r)*.022)
 }

 // Keep scenic stops clear of the landing strip, the two pads and the race.
 // Island-local offsets. A positive Z points south towards open water.
 const cottages=[
    [[-42,-18,0],[-60,24,1]],
    [[48,-18,2],[6,30,0],[-18,48,1]],
    [[-54,-9,3],[-81,-45,4],[-81,18,1]],
    [[-10,70,1],[30,60,2]],
    [[60,-10,0],[90,10,2],[-90,-10,1]],
    [[-96,16,1],[40,56,2]],
    [[-33,-55,5],[0,-66,6],[33,-55,6],[66,55,1]],
    [[-80,0,0],[-30,50,1]],
    [],
    [[-40,-16,2]]
 ];
 const landings=[null,null,[-81,-45,0,-1,4],[-10,70,0,-1,2],[78,30,0,1,3],null,[66,55,0,1,3],[-80,0,-1,0,3],null,null];
 function blend(a,b,t){
   t=clamp(t);
   return (round((a>>>16)*(1-t)+(b>>>16)*t)<<16)|(round((a>>8&255)*(1-t)+(b>>8&255)*t)<<8)|round((a&255)*(1-t)+(b&255)*t)
 }
 function shelters(n,x,z){
    const stops=cottages[n],d=landings[n];
    // The pier begins just before the last sand voxel. Every section is
    // independently breakable, indexed and low enough to board from the sea.
    if(d){
       const [a,b,dx,dz,N]=d,w=3.74;
       let run=0;
       while(run<110&&land(x+a+dx*run,z+b+dz*run))run+=.5;
       if(run>=3&&run<110)for(let j=0;j<N;j++){
          const A=x+a+dx*(run+1.12+5*j),B=z+b+dz*(run+1.12+5*j),last=j===N-1;
          const h=.397,o=mark(A,B,h,dx?5:w,dx?w:5,'pier',plank,-11.94);
          for(let s of [-1,1]){
             const X=A+dz*s*1.747,Z=B+dx*s*1.747,H=last?2.114:.427;
             post(o,X,h+H*.5,Z,.251,H,navy);
             post(o,X,h+H,Z,.332,last?.449:.114,last?s<0?0xff5337:0x77ffeb:white,last?7:4);
             flat(o,X,h+.061,Z,dx?5.07:.108,.124,dx?.108:5.07,white)
          }
          for(let k=-2;k<=2;k++)flat(o,A+dx*k,h+.011,B+dz*k,dx?.036:3.51,.02,dx?3.51:.036,wood)
       }
    }
    if(n===6){
       for(let i=-4;i<=4;i++)for(let j=-5;j<=-1;j++){
          if(i< -1&&j< -3||j===-5&&abs(i)>1)continue;
          if(j===-1&&i!==-1&&i!==3)continue;
          if(j===-2&&i!==-1&&i!==3)continue;
          const A=x+i*11,B=z+j*11,b=contact(A,B);if(!b)continue;
          const p=b.o,y=b.y;p.feature=true;
          flat(p,A,y+.05,B,11.04,.101,11.04,j===-3?0x808487:0x8b8f89,4);
          if(j===-3)flat(p,A,y+.119,B,11.15,.028,.364,sun,4);
          if((i===-1||i===3)&&j>=-3||i===0&&j<=-3)
             flat(p,A,y+.129,B,.391,.03,j===-3?5.5:11.04,sun)
       }
       for(let i=-10;i<=10;i+=2)for(let s of [-1,1]){
          const X=x+i*11,Z=z+s*8.44,b=contact(X,Z);if(!b)continue;
          post(b.o,X,b.y+.147,Z,.41,.257,ink);
          post(b.o,X,b.y+.315,Z,.454,.182,abs(i)>7?0xff7732:0x9ef8f3,7)
       }
    }
    for(const [dx,dz,type] of stops){
       const X=x+dx,Z=z+dz,y=surface(X,Z);
       if(y==null)continue;
       if(type===1){
          const o=tie(X,Z,obj('shade',X,y+1.362,Z,.235,2.72,.235,wood));
          post(o,X,y+1.42,Z,.247,2.84,wood);
          for(let j=0;j<8;j++){
             const a=j*TAU/8,c=j%2?white:stripe(n+2);
             box(o,X+sin(a)*1.541,y+2.745,Z+cos(a)*1.541,2.006,.181,2.97,c,4,a,.139)
          }
          const seats=[[1.62,0,HPI],[-1.62,0,-HPI]];
          for(const [a,b,r] of seats)rest(X+a,Z+b,isles[n][5]+' · 观海',r);
          continue
       }
       if(type===5){
          const o=tie(X,Z,obj('tower',X,y+8.44,Z,4.36,16.88,4.36,white));o.feature=true;
          const level=(h,w,t,c,k=4)=>post(o,X,y+h,Z,w,t,c,k);
          level(6.51,4.65,13.41,white,48);
          for(let j=0;j<3;j++)level(1+4.36*j,4.76,.884,red);
          level(12.76,8.25,1.16,navy);
          level(14.7,7.47,3.16,0x5db8cf,6);
          level(16.629,8.65,.814,white);level(17.152,7.95,.494,red);
          for(let j=0;j<8;j++)post(o,X+3.711*sin(j*PI/4),y+14.6,Z+3.711*cos(j*PI/4),.183,3.11,steel);
          level(18.941,.196,3.726,steel);level(20.989,.448,.529,red,7);
          for(let s of [-1,1])box(o,X+s*1.212,y+5.75,Z+2.061,.491,10.67,.113,navy,6);
          continue
       }
       const large=type===6,store=type===3||type===4;
       const w=large?19.73:store?12.7:8.94,d=large?16.81:store?9.68:7.19,h=large?7.61:store?5.43:3.67;
       const c=large?0x558299:type===2?0x118382:store?type===3?0x156f85:0xd65c40:n===7?0x3a6566:0xd85732;
       const o=tie(X,Z,obj('cabin',X,y+h*.5,Z,w,h+.202,d,c));o.feature=true;
       box(o,X,y+.148,Z,w+.332,.793,d+.27,0x756e66,48);
       box(o,X,y+h*.537,Z,w,h-.46,d,large?0xd2e2df:store?0xfbdeb1:n===7?0xbf8958:white,large?49:48);
       for(let s of [-1,1]){
          box(o,X,y+h+.812,Z+s*d*.257,w+.96,.372,d*.589,c,4,0,s*(large?.178:.369));
          box(o,X+s*w*.483,y+h*.545,Z,.33,h-.489,d+.12,c,4);
          for(let k of [-1,1]){
             box(o,X+s*w*.319,y+h*.503,Z+k*(d*.5+.073),w*.207,h*.394,.151,navy,6);
             box(o,X+s*w*.319,y+h*.503,Z+k*(d*.5+.159),.091,h*.418,.069,white,4)
          }
       }
       box(o,X,y+h+1.561,Z,w+1.117,.27,.641,c,4);
       box(o,X,y+h*.45,Z+d*.5+.19,w*(large?.786:.216),h*.801,.43,large?0x45596a:wood,large?49:51);
       if(large){
          for(let i=1;i<=4;i++)box(o,X,y+h*(.14+.153*i),Z+d*.5+.428,w*.804,.104,.063,0xaccacd,4);
          box(o,X,y+h*.968,Z+d*.5+.37,w+.32,.65,.561,0xfcbe4e,4)
       }else{
          box(o,X,y+h*.944,Z+d*.5+.86,w*.61,.216,2.564,c,46,0,.186);
          for(let k of [-1,1]){
             box(o,X+k*w*.242,y+h*.756,Z+d*.5+.29,.364,.416,.451,0xffdf72,7);
             box(o,X+k*w*.344,y+.524,Z-d*.5-.583,1.31,.952,1.14,0x976442,51)
          }
       }
    }
 }

 function island(q,n){
   const [x,v,w,d,u]=q,z=Y(v),cells=[];
   islandChart[n]={cells,gone:-1};
   islandBlocks(q,n,(dx,dz,s,D)=>{
      const X=x+dx,Z=z+dz,H=beachY(q,n,dx,dz,D),t=rng(X,Z),L=rng(Z,X+117);
      const moss=sin(X*.116-Z*.051)+cos(Z*.161+X*.057)+.49*sin(Z*.276+X*.331);
      const shore=clamp((D-5.89-2.319*moss-(n===5?4:n===3?-2:0))*.109);
      const green=shore>.439;
      const grass=blend(n===7?0x5d9556:0x66a24d,n===7?0xabc16a:0xb8c766,.53+.151*moss+.126*t);
      const sand=blend(0xffe6ae,0xf6d697,.184+.39*L+.36*clamp(D*.118));
      const m=blend(sand,grass,shore);
      // The coloured solid reaches all the way to the seabed. No separate
      // cap can vanish at distance or z-fight with a shadow pass.
      const o=obj('shore',X,(H-16.37)*.5,Z,s,H+16.37,s,m);o.deck=true;o.top=H;
      // A cliff may be seen from an aircraft beyond normal detail range.
      // Pin its foundation to the same distance tier to avoid floating stacks.
      const B=s<u?street:stat,matrix=trs(m1,X,o.y,Z,s+.011,H+16.37,s+.011,0,0,0);
      const tex=52+65/8192,k=B.add(matrix,m,tex,.387,.387,1,4);
      if(k!==-1)o.draw.push({B,k,m:matrix.clone(),c:m,t:tex});
      index(o,H);cells.push([X,Z,H,D,s,o,green,t,L])
   });
   let trees=0;
   for(const [X,Z,h,D,s,o,green,t,l] of cells){
      const dx=X-x,dz=Z-z,f=rng(X+71,Z),r=max(abs(dx),abs(dz));
      const runway=n===6&&(abs(dz)<36||dz<0&&dz>=-55&&dx>=-55&&dx<=55),far=n===6||n===7;
      if(cottages[n].some(([a,b,t])=>abs(a-dx)<(t===6?18:12)&&abs(b-dz)<(t===6?15:10)))continue;
      const pier=landings[n];
      if(pier&&hypot(dx-pier[0],dz-pier[1])<97&&abs((dx-pier[0])*pier[3]+(dz-pier[1])*pier[2])<6.3)continue;
      if(runway||r<12||abs(dx)<25&&abs(dz)<21&&n!==3&&n!==8||n===4&&abs(dx)<45&&dz>0)continue;
      const theta=t*TAU;
      if(D===0){
         if(f>.7){
            const k=min(2.77,s*.41)*(.48+.71*l);
            box(o,X+.11*s*sin(theta),h-.12,Z+.14*s*cos(theta),k,.24+.63*l,k*.76,t>.5?0xaba292:0xb9ad93,52,theta,.17,.082,hills)
         }
         if(t>.427)flat(o,X+s*.051,-1.24,Z-.03*s,s*1.69,.86,s*1.63,l>.74?0xc4b682:0xb69f77,52,.22*l);
         continue
      }
      // Open radial trails give pedestrians room to land and walk in from the beach.
      const trail=abs(dx-4*sin(dz*.127))<4.113||abs(dz-5*cos(dx*.1))<4.21;
      if(trail){
         if(green)flat(o,X,h+.007,Z,s*.93,.02,s*.88,0xc7be75,52,.083);
         continue
      }
      const grove=sin(X*.144+Z*.09)+cos(Z*.15-X*.011)+.45*sin((Z+X)*.317);
      const A=X+.151*s*sin(theta),B=Z+.158*s*cos(theta);
      const pocket=n===7||n===8||n===3||n===4;
      if(green&&l<.594+.185*grove){
         for(let j=0;j<(l<.217?2:1);j++){
            const k=s*(.362+t*.423),r=1-j*2;
            box(o,X+s*.196*r*sin(theta),h+.215,Z+s*.219*r*cos(theta),k,.59+1.18*f,k*(.61+.24*l),j?0x74ad44:t>.4?0x5b963d:0x8dbb43,52,theta+.3*j,.096,.069,greens)
         }
      }
      if(D>6.6&&t<.347+.149*grove){
         if(!pocket&&f>.432||!green&&!far){palm(A,B,6.21+5.44*l,h,trees++);continue}
         const pine=n===7||n===6&&l<.32;
         const H=(pine?10.74:7.86)+(pine?8.27:6.3)*l;
         const b=own(o,obj('tree',A,h+H*.49,B,.61,H,.61,wood));
         post(b,A,h+H*.372,B,.43+.09*l,H*.75,0x744935,51);
         for(let j=0;j<(pine?4:3);j++){
            const k=pine?H*(.524-.112*j):H*(.864-.115*j);
            const c=(pine?[0x14514b,0x1f6556,0x357955,0x589156]:f>.54?[0x1e6045,0x338444,0x7bae39]:[0x275a39,0x4b9241,0x87b948])[j];
            box(b,A+(pine?0:sin(theta+j*2.1)*1.24),h+H*(.498+j*(pine?.147:.197)),B+(pine?0:cos(theta+j*2.1)*1.17),k,H*(pine?.273:.472),k*.917,c,52,theta+.28*j,.053,.004,pine?street:greens)
         }
         continue
      }
      if(D>4&&t>.902-(pocket?.043:0)){
         const H=(1.33+5.56*l)*(pocket?1.33:1),k=s*(.52+.27*f),c=f>.45?0x888572:0x686e67;
         const b=own(o,obj('reef',A,h+H*.5,B,k*.83,H,k*.79,c));
         box(b,A,h+H*.379,B,k*1.1,H*1.14,k,c,52,theta,.04,.061,hills);
         box(b,A+k*.167,h+H*.647,B-k*.133,k*.84,H*.68,k*.88,0xada38a,52,theta+.387,.074,.16,hills);
         if(green)box(b,A+.413,h+H*.92,B-.32,k*.727,.78,k*.612,0x91b34e,52,.19,.07,.094,greens)
      }
   }
   shelters(n,x,z);
   if(n===0||n===5||n===7||n===9){
      const py=surface(x,z);if(py!=null)lighthouse(x,z,n===0?32:n===5?28:20,py,n%2)
   }else if(n===1||n===2||n===4){
      const py=surface(x,z);if(py!=null)pad(x,z,py,7.2,n%2);
      for(let s of [-1,1])if(land(x+s*18,z))parasol(x+s*18,z,2+n)
   }
   if(n===6){
      const h=surface(x,z),center=contact(x,z)?.o;
      for(let i=-10;i<=10;i++){
         const A=x+i*u,py=surface(A,z),b=contact(A,z)?.o;
         b.feature=true;flat(b,A,py+.021,z,u+.02,.064,15.5,0x596269,4);
         flat(b,A,py+.127,z,4.92,.021,.36,white,0);
         for(let s of [-1,1])flat(b,A,py+.123,z+s*7.27,u,.026,.258,white)
      }
      for(let v of [-1,1])for(let j=0;j<6;j++)flat(contact(x+v*u*9,z)?.o,x+v*u*9,h+.131,z+(j-2.5)*2,5,.024,.815,0xffde70);
      pad(x,z+25,surface(x,z+25),6.6);
      antenna(x+35,z+22,16,surface(x+35,z+22),red)
   }
   if(n===3||n===8)for(let s of [-1,1]){
      const X=x+s*u*(n===3?6:2),h=surface(X,z);
      if(h!=null)crag(X,z,h,(s===1?29:43)*(n===3?.61:1),s)
   }
 }
 function crag(x,z,y,h,s){
    const t=rng(x,z),o=tie(x,z,obj('reef',x,y+h*.5,z,10.4,h,12.8,0x747367));
    const k=clamp(h/42,.68,1.21),tilt=.065*s;
    // Basalt outcrops are rooted in one breakable block. Side slabs have
    // their own support where they actually meet a second patch of land.
    const rock=t>.45?[0x69655e,0x897b6b,0xaba08c,0xc8b494]:[0x656866,0x837f75,0xa6a18d,0xbdb391];
    for(let j=0;j<5;j++){
       const a=j/5,m=(1-.411*a),X=x+s*2.35*a,Z=z+1.46*sin(t*5+a*4);
       const w=(13.57+4.1*k)*m,d=(14.76+1.67*k)*m,Y=y+h*(a+.069);
       box(o,X,Y,Z,w,h*.369,d,rock[min(j,3)],52,t+j*.38,.07,tilt,hills);
       box(o,X,Y-.104*h,Z,w*.641,h*.39,d*.644,rock[max(0,j-1)],52,.071*j,.023,tilt,stat,2,3);
       if(j>1)box(o,X,Y+h*.128,Z,w*.917,.814,d*.914,j===4?0x76a040:rock[j-1],52,t+.19*j,.046,.06,hills)
    }
    for(let j=0;j<5;j++){
       const a=t+TAU*j/5,dx=sin(a),dz=cos(a),X=x+dx*8.07,Z=z+dz*7.97;
       const b=contact(X,Z);if(!b)continue;
       const f=rng(X,Z),H=h*(.178+.534*f),w=5.81+4.9*k;
       const p=own(b.o,obj('reef',X,b.y+H*.5,Z,w*.755,H,w*.78,rock[1]));
       box(p,X,b.y+H*.419,Z,w,H*1.23,w*.905,rock[1],52,a,.087,.134*dz,hills);
       box(p,X-dx*1.17,b.y+H*.736,Z-dz*1.14,w*.842,H*.61,w*.913,rock[2],52,a+.48,-.093,.078*dx,hills);
       if(f>.32)box(p,X-dx,b.y+H*.977,Z-dz,w*.776,1.178,w*.71,0x809e46,52,a+.285,.19,.067,hills)
    }
    for(let j=0;j<5;j++){
       const a=t+TAU*j/5,X=x+s*2+sin(a)*3.116,Z=z+cos(a)*3.24;
       box(o,X,y+h*(.992+.018*rng(j,x)),Z,5.39,1.94*k,4.92,j%2?0x56914a:0x7ca143,52,a,.092,-.16,greens)
    }
 }
 function lighthouse(x,z,h,y=.04,alt=0){
    const c=alt?jade:red,w=clamp(h*.218,4.1,6.51),ill=alt?ice:0xffdd77;
    const o=tie(x,z,obj('beacon',x,y+h*.504,z,w,h*1.06,w,c));
    if(y<.12){
       let foot=obj('caisson',x,-6.72,z,w*1.33,14.73,w*1.33,0x79878b);
       post(foot,x,-6.67,z,w*1.39,14.91,0x656c61,48);
       own(foot,o)
    }
    post(o,x,y+.62,z,w*1.25,1.42,0x434b51,48);
    for(let j=0;j<8;j++){
       let r=w*(1-j*.048);
       post(o,x,y+h*(.057+.098*(j+.5)),z,r,h*.099,j%2?white:c,5);
       if(j%2)for(let d of [-1,1])box(o,x,y+h*(.097+j*.098),z+d*r*.491,.47,.79,.142,ink,6)
    }
    post(o,x,y+.851*h,z,w*1.02,.42,ink,4);
    post(o,x,y+.907*h,z,w*.58,h*.097,ill,7);
    for(let j=0;j<9;j++){
       const a=j*TAU/9;
       box(o,x+sin(a)*w*.492,y+.894*h,z+cos(a)*w*.492,.085,.094*h,.085,ink,4,a);
       box(o,x+sin(a)*w*.466,y+.933*h,z+cos(a)*w*.466,w*.35,.09,.11,ink,4,a)
    }
    post(o,x,y+.971*h,z,w*.861,.47,c,5);post(o,x,y+.992*h,z,w*.6,.71,c,5);
    post(o,x,y+h+.59,z,.21,1.4,ink);post(o,x,y+h+1.36,z,.43,.51,white,7);
    beacons.push({o,x,z,w,y:y+.911*h,c:ill})
 }

 const signs=[
   ['南 湾 港','NANWAN  •  HARBOR','#103851','#ffb535'],
   ['海风之门','N A N W A N   ／   B A Y','#006473','#93ffff'],
   ['白帆大桥','JINJIANG   /   ESTUARY','#147684','#f5e288'],
   ['环湾大道','COASTAL   DRIVE','#116452','#fff6dd'],
   ['飞行俱乐部','09   /   NANWAN  AIR   /   27','#2d435d','#feac42'],
   ['直行入海','A M P H I B I O U S','#bf4c26','#fff6bf'],
   ['落日沙滩','S U N S E T    B E A C H','#b95935','#ffdfa4'],
   ['潮汐之眼','T I D E    •    W H E E L','#306298','#aef2ff']
 ];
 function skin(id,g){
    const item=signs[id-479];if(!item)return false;
    const [title,sub,c,accent]=item;
    g.save();g.fillStyle=c;g.fillRect(0,0,512,512);
    g.strokeStyle=accent;g.lineWidth=7;g.strokeRect(9,14,494,484);
    g.save();g.translate(69,241);g.scale(1,2.2);
    g.beginPath();g.arc(0,-8,28,PI,TAU);g.fillStyle=accent;g.fill();
    for(let j=0;j<3;j++){
       g.beginPath();g.moveTo(-33,1+j*15);g.bezierCurveTo(-7,-16+j*15,7,12+j*15,33,-3+j*15);
       g.lineWidth=5.3;g.strokeStyle=j===0?'#fbfff1':accent;g.stroke()
    }g.restore();
    g.fillStyle='#feffff';g.textAlign='center';g.textBaseline='middle';
    g.save();g.translate(302,212);g.scale(1,2.44);g.font='900 81px "Microsoft YaHei",sans-serif';g.fillText(title,0,0,362);g.restore();
    g.save();g.translate(302,383);g.scale(1,2.05);g.fillStyle=accent;g.font='900 31px Arial,sans-serif';g.fillText(sub,0,0,362);g.restore();
    g.restore();return true
 }
 function antenna(x,z,h,y=0,c=red){
    const p=tie(x,z,obj('tower',x,y+h*.5,z,.67,h,.67,c));
    for(let i=0;i<7;i++)post(p,x,y+h*(i+.5)/7,z,1-i*.119,h/7+.06,i%2?white:c);
    for(let i of [-1,1])beam(p,x+i*2.2,y,z,x,y+h*.48,z,.132,steel);
    post(p,x,y+h+.21,z,.53,.54,0xff5838,7);return p
 }
 function streetLamp(x,z,i){
    const p=obj('pole',x,3.05,z,.29,6.1,.29,steel);
    post(p,x,3.05,z,.17,6.16,ink);post(p,x,.55,z,.35,1.1,steel);
    box(p,x,5.91,z,.74,.23,.74,navy,4);
    box(p,x,5.78,z,.681,.102,.681,0xffeaac,7);
    if(i%2===0){
       box(p,x-.56,4.02,z,1.09,2.29,.093,i%4?jade:red);
       box(p,x-.56,4.86,z+.058,.9,.055,.08,white);
       box(p,x-.56,3.2,z-.058,.91,.055,.08,white);
       box(p,x-.56,4.06,z,.62,.68,.16,sun,4,0,0,.83)
    }
    lamps.push({o:p,x,y:5.726,z})
 }
 function banner(x,z,id,a=PI,w=6.6,h=2.05,height=4.04,parent=null){
    const p=own(parent,obj('board',x,height/2,z,.28,height,.28,ink));
    post(p,x,height*.5,z,.166,height,steel);
    box(p,x,height-.92,z,.325,.57,.32,white,4);
    plaque(p,x,height,z,w,h,id,a,true);
    return p
 }
 function portal(){
    // Two offset white arcs frame the view from the avenue. Clear height at the centre is over 14 m.
    let X=-532.71,z=1809.4;
    for(let s of [-1,1]){
       const x=X+s*31.74;
       const base=obj('pylon',x,6,z,1.68,12.14,4.16,white);
       box(base,x,.54,z,2.63,1.08,5.2,ink,48);
       for(let t of [-1,1]){
          const Z=z+t*1.88;
          beam(base,x,.84,Z,x+s*1.6,22,Z,.697,white);
          beam(base,x+s*1.6,22,Z,X+s*10.17,16.8,Z+1.3,.464,white);
          beam(base,x+.26*s,.94,Z,x-s*6.44,13.8,Z+.95,.436,jade);
          for(let k=0;k<=9;k++){
            const a=k/10,u=x-s*6.52*a,v=x+s*1.6-s*23.12*a;
            beam(base,u,2.13+12.21*a,Z+a*.94,v,21.81-5.1*a,Z+a*1.3,.116,k%2?white:0xe7ad67)
          }
       }
       box(base,x+s*1.6,21.96,z,.78,.89,4.24,red,7);
       for(let j=0;j<11;j++){
         const a=j/11,b=a+1/11,y=r=>1.08+13.6*sqrt(r*(2-r)),x0=x-s*31.71*a,x1=x-s*31.71*b;
         beam(base,x0,y(a),z,x1,y(b),z,4.82,white,48,1.04);
         beam(base,x0,y(a)-.54,z-2.09,x1,y(b)-.54,z-2.09,.22,ice,7,.21);
         if(j%2)beam(base,x0,y(a)+.39,z,x0,22.17-5.91*a,z,.125,white)
       }
    }
    const o=obj('trim',X,15.7,z,18.32,4.19,4.85,navy);
    box(o,X,15.71,z,18.68,3.79,5.51,ink,4);
    for(let s of [-1,1]){
       plaque(o,X,15.77,z+s*2.83,18.13,4.07,480,s>0?0:PI);
       box(o,X,13.68,z+s*2.62,17.22,.16,.16,0x91fbff,7)
    }
 }
 function bridge(){
    const q={name:'白帆大桥',id:'estuary',kind:'bridge',width:16.12,lanes:4,piers:false,pts:crossPts};
    buildViaduct(q);
    const roadAt=x=>{for(let j=1;j<crossPts.length;j++){
       const [X,z,h]=crossPts[j],[A,Z,H]=crossPts[j-1];if(x>=A&&x<=X)return H+(x-A)/(X-A)*(h-H)
    }return 0};
    const z=1819;
    for(let x of [-1098,-1053,-1010,-957,-919,-790,-749,-712,-681]){
       const y=roadAt(x)-.83;
       for(let s of [-1,1]){
          let Z=z+s*5.92;
          if(ranStep(x,Z)===2&&x> -809||isRiver(x,Z))continue;
          const owner=solid('girder',x,y*.5,Z,1.82,y+.11,1.9,0xc2c7c4,48);
          box(owner,x,y-.49,Z,3.3,.885,3.46,0x819a96,4);
          box(owner,x,y-.96,Z,2.86,.184,2.87,jade,4)
       }
    }
    // A cable-supported span leaves the navigation channel open.
    for(let x of [-919,-790])for(let s of [-1,1]){
       const Z=z+8.42*s;
       const o=obj('pylon',x,23.3,Z,2.11,47.74,2.12,white);
       box(o,x,4.15,Z,3.74,8.31,3.42,steel,48);
       beam(o,x,4.03,Z,x,47.5,z+s*1.02,1.22,white,48,2.45);
       beam(o,x,4.03,Z,x,47.5,z+s*1.02,.14,0xffe7ae,7,2.57);
       box(o,x,47.5,z+s,2.96,1.81,2.03,red,4);
       box(o,x,48.6,z+s,.86,.45,.87,white,7);
       for(let k=1;k<=8;k++)for(let side of [-1,1]){
         const end=x+side*(6.9+6.9*k),H=28+k*2.23;
         beam(o,x,H,z+s*(8.42-7.4*(H-4.03)/43.47),end,roadAt(end)+.31,z+s*7.84,.091,k%4===0?0xffc179:white,4)
       }
    }
    banner(-1160,1806.6,481,HPI,5.6,1.71,3.35);
    banner(-623,1832,481,HPI,5.6,1.71,3.35)
 }
 function scenicRoad(){
    bridge();portal();
    let i=0;
    for(let x=-2083;x<1062;x+=23){
       if(x> -1166&&x< -387||abs(x+1842)<39||abs(x-537)<42||abs(x)<104)continue;
       const p=road.reduce((a,b)=>abs(a[0]-x)<abs(b[0]-x)?a:b);
       const z=p[1],X=p[0];i++;
       if(ranStep(X,z+12.7)||obAt(X,.02,z+12.7,1.61,1.78))continue;
       if(i%2===0)streetLamp(X,z+11.36,i/2);
       else palm(X,z+12.47,6.45+2.91*rng(X,z));
       if(i%3===0&&x> -1777&&x< -1173||i%3===0&&x>580){
          if(!obAt(X,.04,z-13,1.35,1.73))palm(X,z-13,7.25)
       }
    }
    for(let [x,z,a] of [[-1803,1764,HPI],[-1348,1831,HPI],[-393,1761,HPI],[-112,1806,HPI],[571,1789,HPI],[952,1797,HPI]])banner(x,z,482,a,5.2,1.61,3.7)
 }

 function rest(x,z,caption='南湾 · 看海长椅',a=0,y=surface(x,z)??0){
   const o=tie(x,z,obj('bench',x,y+.451,z,2.14,.91,.66,0xae6431));
   const f=(u,h,v,w,H,d,c,t=4,p=0)=>box(o,x+u*cos(a)+v*sin(a),y+h,z-u*sin(a)+v*cos(a),w,H,d,c,t,a,p);
   for(let v of [-1,0,1])f(0,.441,.194*v,2.212,.102,.181,plank,51);
   for(let h of [.646,.832])f(0,h,-.287,2.211,.152,.11,wood,51,-.112);
   for(let s of [-1,1]){
      f(s*.87,.24,0,.102,.47,.48,ink);
      f(s*.87,.61,-.23,.071,.61,.099,steel,4,-.122)
   }
   if(typeof addOutdoorSeat==='function')addOutdoorSeat(o,a,caption,y);seats.push(o)
 }
 function jetty(x,d,w=3.45,y=.27){
   let n=ceil(d/5.7),step=d/n;
   for(let i=0;i<n;i++){
      const z=Y((i+.5)*step),o=mark(x,z,y,w,step);
      for(let s of [-1,1]){
        const a=x+s*(w/2-.101);
        box(o,a,y+.02,z,.083,.108,step+.01,white,4);
        post(o,a,y+.245,z+.31*step,.233,.53,ink);
        post(o,a,y+.49,z+.31*step,.279,.091,sun,7)
      }
      for(let j=1;j<=6;j++)flat(o,x,y+.015,z+step*(j/7-.5),w-.11,.022,.036,wood,51);
      if(i===n-1)for(let s of [-1,1]){
         post(o,x+s*w*.377,y+.91,z+.46*step,.155,1.836,steel);
         post(o,x+s*w*.377,y+1.91,z+.46*step,.242,.32,s<0?0xff6456:0x4cfee0,7)
      }
   }
 }
 function yacht(x,z,c,large=false,angle=0){
   const h=large?27:16,d=h*.763,w=h*.239;
   const o=obj('sailboat',x,.528,z,abs(w*cos(angle))+abs(d*sin(angle)),2.92,abs(d*cos(angle))+abs(w*sin(angle)),c);
   const paint=(u,y,v,a,b,d,c,t=4,r=0,p=0)=>box(o,x+u*cos(angle)+v*sin(angle),y,z-u*sin(angle)+v*cos(angle),a,b,d,c,t,angle,p,r);
   for(let j=0;j<5;j++){
     const k=(j-2)/5,dx=w*(1-.937*max(.049,-k)*2);
     paint(0,.42,k*d,dx,1.861,d/5+.08,white);
     paint(0,.19,k*d,dx+.09,.414,d/5+.08,c);
     paint(0,1.39,k*d,dx-.18,.118,d/5+.03,wood,51)
   }
   paint(0,1.573,d*.16,w*.75,.48,d*.37,white);
   paint(0,1.975,d*.16,w*.48,.441,d*.29,navy,6);
   paint(0,h*.5,0,.147,h,.14,white);
   paint(0,2.996,d*.146,.18,.22,d*.616,white);
   const mast=own(o,obj('mast',x,h*.55,z,.224,h*.9,.231,white));
   for(let j=0;j<13;j++){
      const u=j/13,sz=(1-u)*d*.43,t=large?c:jade;
      paint(0,3.31+u*(h-4.5),sz*.513,.093,(h-4.46)/13+.023,sz,j<2||j===6||j===7?c:white);
      if(j<11)paint(.08,3.42+u*(h-4.51),-sz*.653-.171,.097,(h-4.469)/13+.026,sz*.83,j===5||j===2?t:0xf7e7ca)
   }
   paint(0,h-.29,.88,.28,.64,1.841,red,7)
 }
 function cargo(x,z,units=6,c=0xd95336){
   const colors=[c,jade,navy,0xccaa67,0x86a7be];
   for(let j=0;j<units;j++){
      const X=x+j*6.19,h=j%3===1?3:1+(j%4?1:0),Z=z+(j%2)*.43;
      let last=null;
      for(let i=0;i<h;i++){
         let D=colors[(j+i)%5],Y=1.328+i*2.65;
         const o=own(last,solid('container',X,Y,Z,6.02,2.63,2.51,D,49));
         for(let t of [-1,1]){
            box(o,X,Y+1.18*t,Z,6.091,.105,2.567,D,4);
            box(o,X+2.97*t,Y,Z,.145,2.65,2.587,steel,4)
         }
         if(i===h-1)box(o,X-1.88,Y+.34,Z+1.27,1.14,.57,.04,white,4);
         last=o
      }
   }
 }
 function port(){
    for(let x of [-15,15])jetty(x,23.6);
    for(let x of [-51,51])jetty(x,29.5,4.12);
    for(let x of [-369,254,-1415,736])jetty(x,20.4,3.71);
    for(let x of [-15,15]){
       const side=Math.sign(x);
       const o=tie(x,Y(4.66),obj('sign',x-side*1.34,1.99,Y(4.66),.134,3.92,.16,steel));
       post(o,x-side*1.34,2.1,Y(4.66),.14,3.86,navy);
       plaque(o,x-side*1.4,3.87,Y(4.66),3.71,1.18,479,PI,true)
    }
    for(let s of [-1,1]){
       const x=24*s;
       const o=solid('terminal',x,3.451,1821,7.4,6.9,11.184,white,48);
       box(o,x,3.05,1821,7.54,4.51,11.29,0x448798,6);
       for(let j=-3;j<=3;j++)box(o,x+j,3.18,1821,.122,4.821,11.48,white,48);
       for(let z of [1817,1824])for(let d of [-1,1])beam(o,x+2.62*d,0,z,x+6.41*d,7.39,z,.325,ink);
       box(o,x,6.71,1821,8.74,.45,12.45,navy,4);
       for(let j=0;j<13;j++){
           const a=j*2.31+1.12,X=s*a,H=12.86-4.88*sin(a*.048),Z=1821+.045*a;
           box(o,X,H,Z,2.42,.471,12.94,white,48,0,.14,-s*.218*cos(a*.048));
           box(o,X,H+.81,Z-6.39,2.43,.38,.313,j<2?sun:jade,4,0,0,-s*.189*cos(a*.048));
           box(o,X,H-.968,Z+6.12,2.363,.105,.161,0x95f0eb,7,0,0,-s*.189*cos(a*.048))
       }
       for(let z of [1816.2,1825.42]){
          beam(o,s*22.17,6.66,z,s*3.25,11.61,z,.23,0x8eb9b4);
          beam(o,s*23.47,6.5,z,s*16.15,9.19,z,.21,steel)
       }
    }
    const o=obj('port',0,9.62,1820.1,15.65,3.238,11.41,navy);
    box(o,0,9.68,1820.1,15.72,3.338,11.4,navy,5);
    for(let s of [-1,1])plaque(o,0,9.711,1820.1+s*5.842,15.47,3.76,479,s<0?PI:0);
    for(let x of [-75,-62,62,75])if(!obAt(x,.22,1851,1.73,2))rest(x,1851);
    for(let x of [-57,-45,45,57])palm(x,1830,6.317);
    for(let x of [-116,-95,96,124])palm(x,1816,8.5);
    cargo(-205,1861,9);cargo(-190,1856,5);cargo(-182,1849,7);cargo(93,1845,7,0x3c83ad);cargo(132,1854,6);cargo(192,1854,4,0xce9b35);
    for(let [x,z,a,c] of [[-62,19,.1,red],[62,19,-.16,navy],[-82,38,.71,0x278ea8],[81,34,-.53,red],[-348,33,.15,jade],[262,23,.24,sun]])yacht(x,Y(z),c,abs(x)>75,a);
 }

 function tideEye(x=-311,z=1842){
   const y=39.4,r=32.8,feet=[];
   for(let s of [-1,1])for(let t of [-1,1]){
      const X=x+s*16.67,Z=z+t*7.5;
      let o=solid('girder',X,1.12,Z,3.02,2.24,3.29,steel,48);feet.push(o);
      beam(o,X,.61,Z,x,y,z+t*2.86,1.19,white,48);
      beam(o,X+.54*s,.61,Z+t*.61,x+.63*s,y,z+t*3.55,.195,t>0?sun:ice,7);
      beam(o,X,1,Z,x+1.87*s,5.167,Z,.36,jade)
   }
   const o=obj('hub',x,y,z,5.21,5.21,7.48,navy);
   o.supports=feet;track.push(o);
   box(o,x,y,z,3.41,3.41,6.8,steel,4);
   for(let s of [-1,1]){
      for(let i=0;i<8;i++)box(o,x,y,z+s*3.47,4.68,4.68,.82,i%2?white:jade,4,0,0,i*.195);
      box(o,x,y,z+s*3.951,2.07,2.07,.21,0xffb74a,7,0,0,.68)
   }
   const rim=[];
   for(let j=0;j<48;j++){
      const a=TAU*j/48,si=sin(a),co=cos(a),X=x+si*r,Y=y+r*co;
      const w=own(o,obj('rim',X,Y,z,.846+4.2*abs(co),.846+4.2*abs(si),3.5,white));rim.push(w);
      for(let s of [-1,1]){
         box(w,X,Y,z+s*1.45,4.432,.544,.44,white,4,0,0,-a);
         box(w,X+si*.347,Y+co*.347,z+s*1.45,4.391,.152,.466,j%3?ice:sun,7,0,0,-a);
         box(w,X-si*.96,Y-co*.96,z+s,4.179,.22,.226,j%4?jade:0xc65035,4,0,0,-a)
      }
      if(j%2===0)box(w,X,Y,z,.31,.31,3.21,white,4,0,0,-a)
   }
   wheels.push({o,rim,x,y,z,r});
   let m=solid('pavilion',x,1.54,z+2,9.67,3.08,4.53,0x82cada,6);
   box(m,x,3.25,z+2,11.4,.32,5.933,white,4);plaque(m,x,2.2,z+4.41,8.9,2.21,486,0);
   plaque(m,x,2.2,z-.39,8.9,2.21,486,PI);
   for(let a of [-1,1])for(let i=0;i<3;i++)palm(x+a*(22+5*i),z+15.1+3*i,6.83+i*.38)
 }
 function windmill(x,z,h,y=surface(x,z)??0){
   const o=tie(x,z,obj('turbine',x,y+h*.52,z,2.03,h*1.044,1.98,white));
   for(let k=0;k<4;k++)post(o,x,y+(k+.5)*h/4,z,2.66-.52*k,h/4+.03,k===0?0xd1dfdc:white);
   post(o,x,y+3.35,z,2.83,.91,red);post(o,x,y+.65,z,4.18,1.35,navy);
   box(o,x,y+h,z,3.2,3.66,6.37,white,48);
   box(o,x,y+h+2,z,.51,.56,.49,0xff4429,7);
   box(o,x,y+h,z+3.75,2.32,2.32,2.078,jade,4);
   rotors.push({x,y:y+h,z:z+3.92,r:h*.615,o})
 }
 function climbSky(cam){
   for(let q of wheels){
     if(q.o.dead||abs(q.x-cam.x)>1440||abs(q.z-cam.z)>1420)continue;
     const near=hypot(q.x-cam.x,q.z-cam.z)<480;
     for(let i=0;i<24;i++){
       let a=i*TAU/24+sim*.0467,x=q.x+sin(a)*q.r,y=q.y+cos(a)*q.r,z=q.z,c=stripe(i);
       if(q.rim[round((a/TAU%1)*48)%48]?.dead)continue;
       pulse((q.x+x)/2,(q.y+y)/2,z,.15,q.r,.15,white,4,0,0,-a);
       if(near)pulse((q.x+x)/2,(q.y+y)/2,z,.05,q.r,.051,i%3?ice:sun,7,0,0,-a);
       pulse(x,y,z,.283,.345,4.34,ink,4);
       pulse(x,y-.661,z+1.846,.136,1.47,.14,steel,4);
       pulse(x,y-1.476,z+2.42,2.08,.37,2.31,c,4);
       pulse(x,y-2.122,z+2.42,1.94,1.19,2.12,0x5398b4,6);
       pulse(x,y-3.07,z+2.42,2.024,.811,2.27,c,4);
       if(near){
         pulse(x,y-2.696,z+2.42,2.041,.11,2.287,0xffe99f,7);
         pulse(x,y-2.15,z+2.42,.12,1.45,2.212,white,4);
         pulse(x,y-3.391,z+2.42,1.56,.24,1.78,ink,4)
       }
     }
   }
   for(let q of rotors){
      if(q.o.dead||abs(cam.x-q.x)>1550||abs(cam.z-q.z)>1550)continue;
      for(let i=0;i<3;i++){
         const a=i*TAU/3+sim*(.411+q.r*.0024)+q.x*.152,c=cos(a),s=sin(a),r=q.r;
         pulse(q.x+s*r*.293,q.y+c*r*.293,q.z,r*.068,r*.596,.518,white,5,0,0,-a);
         pulse(q.x+s*r*.763+.22*c,q.y+c*r*.763-.22*s,q.z,r*.043,r*.367,.44,white,5,0,0,-a);
         pulse(q.x+s*r*.958+.22*c,q.y+c*r*.958-.22*s,q.z,r*.042,r*.074,.446,red,5,0,0,-a)
      }
   }
 }
 function runway(){
   for(let z of [1694,1722]){
      for(let x=-371;x<=160;x+=18){
         const o=obj('beacon',x,.103,z,.44,.21,.44,ink,false);
         box(o,x,.089,z,.56,.158,.435,steel,4);
         box(o,x,.201,z,.42,.13,.317,x< -351||x>137?0xff6644:ice,7)
      }
   }
   for(let x of [-342,-300,114,152]){
      for(let s of [-1,1]){
         let o=solid('hangar',x+s*15.05,4.32,1737,.57,8.67,14.81,white,48);
         for(let j=0;j<5;j++){
            const X=x+s*j*3.38;
            box(o,X,10.44-.135*j*j,1737,3.63,.44,15.31,white,49,0,0,-s*.065*j);
            box(o,X,10.121-.135*j*j,1729.33,3.68,.53,.31,j>1?jade:navy,4,0,0,-s*.065*j)
         }
         box(o,x+s*7.53,3.81,1744.27,15.39,8.35,.83,steel,49);
         for(let j=0;j<4;j++)box(o,x+s*(2+j*3.74),5.78,1744.67,3.39,2.19,.136,0x4388ac,6)
      }
   }
   let x=-233,z=1738;
   const o=solid('control',x,10,z,7.63,20,7.61,white,48);
   for(let j=0;j<4;j++){
      box(o,x,2.433+j*4.84,z,7.8,.51,7.77,j%2?jade:ink);
      box(o,x,3.665+j*4.75,z,6.216,.931,7.89,0x4384a2,6)
   }
   box(o,x,20.5,z,14.21,1.2,11.343,ink,4);
   box(o,x,23,z,13.77,4.3,10.56,0x31869d,6);
   for(let j=0;j<7;j++)box(o,x+(j-3)*2.151,23.1,z,.204,4.27,10.93,white,4);
   box(o,x,25.36,z,15.61,.719,11.92,white,4);
   for(let s of [-1,1])for(let j of [-1,1])box(o,x+s*7.25,25.96,z+j*5.47,.53,.73,.518,red,7);
   for(let i=0;i<9;i++)box(o,x+2.011,28+i*.11,z,3.26-.2*i,4.34-.21*i,3.22-.21*i,white,52,.186*i,.034*i,.01*i,greens);
   own(o,antenna(x-5,z,9,25.54,jade));
   plaque(o,x,14,z+3.92,7.53,2.17,483);
   banner(-28,1743,483,0,10.6,3.01,5.87);
   for(let j=0;j<6;j++)streetLamp(-164+j*31,1751,j);
 }
 function skyline(){
   tideEye();runway();
   for(const [x,z,h] of [[-2025,1840,49],[-1918,1854,42],[-1724,1852,39],[-1265,1730,68],[-1425,1716,52],[-1587,1724,48],[-1818,2996,46],[606,2511,32],[-760,2590,48]])windmill(x,z,h);
 }

 function passRock(){
   // The seventh gate runs below a natural arch. Segmented rock keeps the channel open to boats and low flights.
   const x=87,z=Y(455),legs=[];
   for(let s of [-1,1]){
      const Z=z+s*46,X=x-26*s,w=24.16,h=s>0?36:41;
      let o=mark(X,Z,.273,27,28,'shore',sand,-16.39);
      const p=own(o,obj('reef',X,h/2,Z,20.72,h,21.55,0x8b7666));legs.push(p);
      for(let j=0;j<8;j++){
         const Y=h*(j+.5)/8,U=X+2.2*cos(.85*j),V=Z-3*s*sin(.63*j),r=w-j*.77;
         box(p,U,Y,V,r,h*.161,r*.83,j%3===0?0x83806b:j%3===1?0x978477:0xb59a79,52,.024*j,.024*sin(j),.091*cos(j));
         box(p,U,Y+.074*h,V,r+.51,.811,r*.85,j===7?0x8db74b:0xc2b392,52,.024*j,.012*j)
      }
      for(let n=0;n<5;n++){
         const X0=X+9.9*sin(n*1.93),Z0=Z+7.64*cos(n*1.93);
         box(p,X0,h+1.124,Z0,7.12,4.046,6.75,n%2?0x658845:0x7eb740,52,n*.11,.127,.16,greens)
      }
   }
   const stones=[];
   for(let i=-7;i<=7;i++){
      const u=i/7,X=x-u*25.138,H=35.27-11.31*u*u-hypot(u)*.52,Z=z+i*5.003;
      const h=7.11+2.669*abs(u),w=15.65-3.756*cos(i*.859);
      const o=obj('reef',X,H,Z,w,h,5.58,0x958371);stones.push(o);
      box(o,X,H,Z,w+1.22,h,6.75,i%3?0xab8f74:0x956f56,52,-.478,.433*u,0);
      box(o,X,H+h*.49,Z,w+.42,1.347,6.739,0xd2bf86,52,-.478,.422*u);
      if(i%3!==0)box(o,X,H+h*.6,Z,w*.94,1.56,6.596,0x8eb144,52,-.49,.465*u)
   }
   for(let i=0;i<stones.length;i++){
      const o=stones[i];o.supports=legs;track.push(o)
   }
   for(let [x,z,a,c] of [[118,171,.48,red],[259,291,-.42,jade],[-82,223,1.27,sun],[-243,343,.7,red],[488,490,1.18,red],[-623,802,.217,jade],[-1215,278,.121,sun],[-1650,972,2.028,jade]])yacht(x,Y(z),c,true,a)
 }
 function cliffs(){
    for(let [x,d,h,s] of [[223,306,36,1],[239,303,27,1],[211,317,20,-1],[218,292,15,1],
          [-196,249,37,1],[-178,243,23,-1],[-211,255,18,-1],[510,654,28,1],[566,654,35,-1],
          [-720,664,57,-1],[-740,659,42,1],[-700,646,36,1],[-751,640,29,1],
          [-1890,1147,64,-1],[-1871,1134,32,1],[-1930,1149,41,-1],[-1821,1167,32,-1],
          [-2198,524,32,1],[-2174,573,33,1],[-1326,425,19,-1],[-1226,412,23,1]]){
        const z=Y(d),h0=surface(x,z);if(h0==null)continue;
        crag(x,z,h0,h,s)
    }
    passRock()
 }

 // Bare-foot beaches have a shallow, rolling seabed. Keep the ferry entrance and river navigation channel deep.
 const shoals=[[-2097,-1192],[-725,-586],[-396,-244],[225,498],[579,1065]];
 function shelf(x,z,raw){
   const d=z-coast;if(d< -3.2||d>=34)return raw;
   for(let [a,b] of shoals){
      if(x<=a||x>=b)continue;
      const k=clamp(min(x-a,b-x)/21)*clamp((34-d)/14);
      const s=clamp(d/7),p=max(0,d),edge=-.136-p*(.152+.0026*p)+s*(.195*sin(x*.084+z*.219)+.125*cos(x*.31-z*.322));
      return raw+max(0,edge-raw)*k*k*(3-2*k)
   }
   return raw
 }
 function estuaryShore(x,z,n){
   for(let i=-n;i<=n;i++){
      let X=x+i*5,k=1-(i/(n+.41))**2,r=floor(k*(2.61+2*sin(i*.41+4)+.44*sin(i*1.22+3)));
      if(r<1)continue;
      for(let j=0;j<r;j++){
         const Z=coast+j*4+2,top=.201+.059*min(1,k)*rng(X,Z);
         const o=mark(X,Z,top,5,4,'shore',j===r-1?0xd6be82:0xf1d394,-7.7);
         if(j===r-1&&i%3===0){
            let s=abs(i)%5;
            box(o,X-.63,top+.172,Z+.62,1.19,.59,1.151,s%2?0x978673:0xb29e77,52,.74*s,.12,.33);
            box(o,X+.15,top+.098,Z+1.12,.75,.416,.813,0xc6ac86,52,.54,.082,-.031);
         }
         if(j===0&&r>3&&i%7===0)palm(X,Z,4.97,top)
      }
   }
 }
 function refuge(x,z,i=0){
   const c=stripe(i),o=obj('lookout',x,2.52,z,3.19,5.07,3.21,white);
   for(let s of [-1,1])for(let v of [-1,1])beam(o,x+s*1.513,0,z+v*1.32,x+s*.972,4.77,z+v*.99,.149,white);
   box(o,x,2.12,z,4.66,.39,4.215,plank,51);
   box(o,x,2.992,z,3.32,1.63,2.588,c,4);
   box(o,x,4.073,z,3.11,1.141,2.317,0x336b81,6);
   box(o,x,4.84,z,4.12,.28,3.72,white,4,0,.083);
   box(o,x,5.055,z,4.29,.172,3.82,red,4,0,.082);
   for(let s of [-1,1]){
      beam(o,x+s*.56,.09,z-3.99,x+s*.56,2.37,z-1.29,.129,wood);
      box(o,x,3.095,z+1.314*s,1.27,.406,.066,white);
      box(o,x,3.095,z+1.32*s,.392,1.212,.067,white)
   }
   for(let i=0;i<7;i++)box(o,x,.238+i*.304,z-3.827+i*.373,1.29,.124,.358,plank,51);
   post(o,x-1.271,6.21,z,.069,2.719,ink);
   box(o,x-.234,7.12,z,2.111,1.053,.14,i%2?red:sun,4,0,0,-.067)
 }
 function cabana(x,z,t,k=0){
   const c=stripe(t),o=obj('hut',x,1.885,z,5.126,3.771,4.131,c);
   box(o,x,1.737,z,5.09,3.491,4.11,c,49);
   for(let s of [-1,1]){
      box(o,x+s*1.332,3.731,z,3.117,.256,5.091,white,48,0,0,-s*.266);
      box(o,x+s*1.332,3.887,z,3.03,.152,5.022,s<0?c:0xc67c45,49,0,0,-s*.266);
      box(o,x+s*2.386,1.82,z, .18,3.626,4.3,white,48);
      for(let j of [-1,1])box(o,x+j*1.572,2.04,z+s*2.094,.979,1.125,.108,white,4);
      box(o,x,1.258,z+s*2.119,1.333,2.452,.081,wood,51);
      for(let j of [-1,1])box(o,x+j*1.57,2.04,z+s*2.179,.816,.928,.084,0x24647a,6)
   }
   if(k){
      for(let i=-3;i<=3;i++)box(o,x+i*.678,2.738,z+2.81,.691,.127,1.63,i%2?c:white,4,0,.192);
      flat(o,x,.18,z+3.17,5.49,.36,2.64,plank,51)
   }
 }
 function beachClub(x,z,i){
   for(let s of [-1,1])for(let j=0;j<4;j++)cabana(x+s*(12.5+j*7.819),z+1.2*cos(j*1.3),i+j,j%2);
   for(let s of [-1,1]){
      palm(x+7.68*s,z,8.51);
      palm(x+40.56*s,z+1.24,7.41);
      rest(x+6.04*s,z+10,'度假屋 · 临海长椅')
   }
   banner(x,z,i?485:479,0,7.42,2.29,4.89);
   for(let j=-3;j<=3;j++){
      if(i===2&&j===0)continue;
      parasol(x+10.47*j,z+16.11+(j%2)*2.856,abs(j)+i)
   }
 }
 function volleyball(x,z){
   const blank=obj('court',x,.031,z,17.6,.08,9.16,sand,false);
   for(let s of [-1,1]){
      flat(blank,x+s*8.02,.036,z,.105,.056,8.11,white);
      flat(blank,x,.037,z+s*4.014,16.11,.056,.105,white);
      const o=own(blank,solid('pole',x,1.32,z+s*4.634,.124,2.633,.123,sun));
      for(let j=0;j<3;j++)box(o,x,1.544+j*.428,z+s*2.314,.066,.069,4.626,j===2?white:steel);
      for(let j=0;j<10;j++)box(o,x,1.967,z+s*(.2+j*.456),.047,.838,.047,steel)
   }
   for(let j=0;j<2;j++)box(blank,x-4+j*.51,.217,z+1.2,.426,.441,.442,j?sun:white,4,.13+j,.33,.294,greens)
 }
 function beach(){
   for(let x of [-2043,-1646,-1315,-712,-288,372,668,1006])estuaryShore(x,coast,x===-712?8:18);
   for(let [x,z,i] of [[-1684,1846,1],[-1277,1855,4],[345,1840,2],[848,1833,3]])beachClub(x,z,i);
   for(let [x,z] of [[-1930,1862],[-1457,1861],[-1192,1862],[-602,1837],[-258,1862],[284,1862],[582,1865],[918,1860]])refuge(x,z,abs(x)%4);
   for(let [x,z] of [[-1891,1856],[-1518,1867],[-761,1867],[-322,1865],[414,1863],[637,1856],[958,1837]])volleyball(x,z);
   for(let [x,z,i] of [[-1780,1855,2],[-1591,1866,1],[-1381,1864,3],[-1145,1865,4],[-690,1869,2],[213,1867,0],[452,1864,1],[614,1863,2],[779,1855,3],[1001,1848,4]]){
      for(let j=0;j<4;j++)parasol(x+j*7.614,z+sin(j*.81)*5.74,j+i);
      palm(x+4,z-9,7.32);palm(x+13,z-9.5,7.78);
      rest(x+20.1,z-4.32,'沙滩观景椅')
   }
   for(let [x,z] of [[-1975,1818],[-1556,1848],[-1413,1856],[-361,1867],[-336,1858],[-147,1833],[205,1821],[285,1832],[619,1840],[746,1833],[964,1825]])rest(x,z);
 }

 function lightway(){
    // Give both southbound launches a readable direction. Their approaches are
    // kept entirely open for the coast race, and signs go dark with their posts.
    for(let x of [-551.16,-531.28]){
       const z=1876.62,o=solid('pole',x,3.81,z,.271,7.63,.297,navy,4);
       box(o,x,4.521,z,.347,4.92,.319,jade,4);
       box(o,x,5.51,z-.19,.178,3.874,.074,ice,7);
       box(o,x,7.94,z,.511,.781,.511,sun,7);
       for(let d of [-1,1])box(o,x+d*.54,6.936,z,1.374,.245,.341,ice,7,0,0,d*.51);
    }
    const p=obj('launch',-541.15,6.34,1876.63,19.91,.294,.56,white);
    box(p,-541.15,6.34,1876.63,19.91,.294,.56,white,4);
    plaque(p,-541.15,7.17,1876.08,7.741,2.19,484,PI,true);
    for(let s of [-1,1]){
       const x=-541.15+s*6.475;
       box(p,x,6.71,1876.18,1.67,1.81,.115,navy,4);
       for(let t of [-1,1])box(p,x+t*.342,6.57,1876.029,.933,.155,.098,0x65ffff,7,0,0,t*.736)
    }
    for(let i=0;i<4;i++){
       const z=1856.51+i*6.16,x=avenueX(z)-8.176;
       const owner=obj('launch',x,.048,z,3.14,.072,2.672,ice,false);
       for(let s of [-1,1]){
          flat(owner,x+s*.781,.031,z,2.56,.034,.571,navy,4,s*.78);
          flat(owner,x+s*.781,.052,z,2.42,.032,.271,ice,7,s*.78)
       }
    }
    for(let s of [-1,1]){
       const x=s*15,z=Y(19.68);
       let owner=tie(x,z,obj('mast',x+s*1.37,3.65,z,.16,6.991,.16,steel));
       post(owner,x+s*1.37,3.679,z,.115,6.84,white);
       for(let j=0;j<6;j++){
          const u=(.2+j*.342),c=s<0?0xff893d:0x17b3c2;
          box(owner,x+s*(1.37+u),5.74-u*.22,z+.14*sin(j),.418,2.62-.38*j,.093,j===0||j===4?white:c,4,.28*cos(j),0,-s*.101)
       }
       post(owner,x+s*1.37,7.114,z,.223,.263,s<0?sun:ice,7);
       for(let X of [x,s*51]){
         for(let k of [1.57,6.67,11.77,16.87]){
           const q=contact(X,Y(k));if(q)box(q.o,X+s*(q.w-.067),.352,Y(k),.104,.087,4.91,s>0?ice:0xffdc6b,7)
         }
       }
    }
 }
 function accent(){
    lightway();
    for(let b of parts){
       if(b.dead||b.z<1680||b.z>=coast)continue;
       const x=b.x,z=b.z;
       if(b.type==='crane'){
           for(let s of [-1,1])box(b,x+s*.744,14.72,z+3.13,.126,.131,19.3,s>0?sun:white,7);
           post(b,x,15.91,z-5.14,.272,.337,0xff4538,7)
       }
       if(b.type==='hut'){
         box(b,x,3.071,z+2.201,4.18,.093,.063,0xffc95e,7);
         box(b,x,2.671,z+2.24,.276,.38,.122,0xffe6ac,7)
       }
       if(b.type==='platform'&&abs(z-1865)<.06)for(let s of [-1,1])for(let t of [-1,1])box(b,x+s*4.59,.31,z+t*4.053,.294,.087,.294,t>0?sun:ice,7);
    }
    for(let [x,z] of [[-369,1899],[-1415,1899],[254,1899],[736,1899]]){
       const o=contact(x,z)?.o;if(!o)continue;
       box(o,x,.307,z,3.64,.078,.118,0xffdb91,7)
    }
    for(let i=0;i<49;i++){
       let x=-2063+i*18.17,z=1687+rng(i,26)*66.41;if(abs(x+1841)<61||ranStep(x,z)||isRiver(x,z))continue;
       if(obAt(x,.09,z,4.12,1.72))continue;
       if(i%3===1)palm(x,z,6.33+rng(i,5)*1.78);
       const p=obj('dune',x,.198,z,5.43,.38,4.41,0xbdb852,false);
       for(let j=0;j<5;j++){
          const a=x+6.6*rng(i,j+2)-3.3,b=z+rng(j+67,i)*5-2.5;
          box(p,a,.205,b,3.72,1.071,2.76,j%2?0x95b73d:0x5f8f41,52,.47*i,.1,.13,greens);
          for(let s of [-1,1])flat(p,a+s*.561,.586,b+.213*s,.582,.363,.579,j%2?0xe4cb54:0xe89053,52,s*.761)
       }
    }
    for(let x of [-1280,-1262,-1584,-1571,-1557,-1622,-1750,-1765,-1934,-1998,-1894,-1374,-1334,-1319,-1327,-1220,412,428,454,987,978,622,676,745,752,938,903]){
       let z=1853+sin(x)*18;
       if(ranStep(x,z)||obAt(x,.12,z,3.81,2.471)||isRiver(x,z))continue;
       palm(x,z,5.5+2.18*rng(x))
    }
 }
 function cliffMoss(){
    for(let s of [-1,1]){
       const x=87-26*s,z=Y(455)+46*s,q=contact(x,z);if(!q)continue;
       const p=q.o.footRails?.[0];if(!p)continue;
       for(let i=0;i<16;i++){
          const a=i*TAU/16,X=x+sin(a)*11.62,Z=z+cos(a)*11.32;
          const h=1.5+4.21*rng(i,s);
          box(p,X,h*.38,Z,6.39,h,5.172,rng(i,98)>.54?0x947b5c:0x817250,52,a,.113,.15);
          if(i%2===0)box(p,X,h*.84,Z,4.073,.66,4.137,0x779344,52,a+.19)
       }
       for(let n=0;n<9;n++){
          const X=x+sin(n*TAU/9)*6.72,Z=z+cos(n*TAU/9)*5.87,h=p.h+1.91,H=2.187+rng(n+7,s)*4.01;
          post(p,X,h+H*.47,Z,.21,H,wood);
          for(let j=0;j<3;j++)box(p,X,h+H*(.52+.26*j),Z,H*(.77-j*.197),1.337,H*(.74-j*.19),[0x265f4c,0x437d50,0x71a148][j],52,H*.2)
       }
    }
    let count=0;
    for(let q of track)if(q.type==='reef'&&abs(q.z-Y(455))<40){
       let X=q.x,Y0=q.y,Z=q.z;
       for(let s of [-1,1]){
          let x=X+s*q.w*.417;
          for(let n=0;n<3;n++){
             const h=1+rng(n+12,Z)*3.51;
             box(q,x+s*.94,Y0+q.h*.457-h*.324,Z+n-1,1.27,h,1.78,n?0x5f944d:0x7faa45,52,.4*s,.085*s,.061*n)
          }
          if(count%2===0)box(q,x,Y0-q.h*.507,Z,2.35,1.3+3*rng(X,Z),2.544,0x82644c,52,.102*count,.14*s,.13)
       }
       count++
    }
 }

 function pulse(x,y,z,w,h,d,c,t=7,a=0,p=0,r=0){dyn.add(trs(m1,x,y,z,w,h,d,a,p,r),c,t)}
 function drawBay(){
   const cam=camera.position;
   if(!seaCache){
      // Keep the existing 196×104 vertices. Concentrate rows near the shore and stretch
      // only the off-map margins beyond the far plane so high cameras never see a cut.
      const W=bay.w,D=bay.h,sw=9,sh=10;
      const X=new Float32Array(W),Z=new Float32Array(D),cx=new Float32Array(W),wx=new Float32Array(W);
      for(let i=0;i<W;i++){
         let u=(i-sw)/(W-1-2*sw),x=worldLeft+(east-worldLeft)*clamp(u),s=u<0?-1:u>1?1:0;
         if(s)x+=s*4112*((s<0?sw-i:i+1+sw-W)/sw)**2;
         X[i]=x;cx[i]=cos(x*.42)
      }
      for(let j=0;j<D;j++){
         const u=j/(D-1-sh);
         Z[j]=coast-.414+(south-coast+.414)*(u<=1?(.33*u+.67*u**1.49):1)+(u>1?4180*((j+1+sh-D)/sh)**2:0);
         for(let i=0;i<W;i++){
            const k=i+j*W,dx=max(0,worldLeft-X[i],X[i]-east);
            bay.pos.setXYZ(k,X[i],.016,Z[j]-max(0,1-u)*min(2610,dx*1.61));
            bay.aux.setXYZ(k,3,[.64,.295,.087,.026][j]||.018,j<3?.54:.394)
         }
      }
      bay.aux.needsUpdate=true;seaCache={W,D,X,Z,cx,wx}
   }
   const {W,D,X,Z,cx,wx}=seaCache;
   if(cam.z>coast-780||lastSea===-111||abs(sim-lastSea)>.56){
      lastSea=sim;
      let p=bay.pos.array;
      for(let i=0;i<W;i++)wx[i]=sin(X[i]*.32+sim*1.89);
      for(let j=0;j<D;j++){
         let a=.092*cos(Z[j]*.42+sim*1.04),b=.041*sin(Z[j]*.29+sim*1.6);
         for(let i=0,k=(j*W)*3+1;i<W;i++,k+=3)p[k]=.027+a*wx[i]+b*cx[i];
      }
      bay.pos.needsUpdate=true
   }
   if(cam.z<coast-1830)return;
   for(let b of beacons){
      if(b.o.dead||abs(cam.x-b.x)>1130||abs(cam.z-b.z)>1120)continue;
      let a=sim*1.87+b.x*.11,v=sin(a),w=cos(a),r=b.w*.292;
      pulse(b.x+r*v,b.y,b.z+r*w,.91,.95,.39,0xfffcdf,7,a);
      if((cam.x-b.x)*v+(cam.z-b.z)*w>.972*hypot(cam.x-b.x,cam.z-b.z)){
         pulse(b.x+r*v,b.y,b.z+r*w,3.8,.158,.3,b.c,7,a);
         pulse(b.x+r*v,b.y,b.z+r*w,.17,3.17,.31,b.c,7,a)
      }
   }
   climbSky(cam)
 }

 function park(){
   // The original avenue furniture is created after this crossing. Retire just
   // its two intruding approach fixtures before the first traffic update.
   for(const [x,z,type] of [[-1858,1774,'pole'],[-497,1760,'tree']]){
      region(x,z,1.28,o=>{if(!o.dead&&!o.b&&o.type===type&&abs(o.x-x)<1&&abs(o.z-z)<1)setHidden(o)})
   }
   const spots=[[4,-385,1844,HPI],[6,-100,1824,-HPI],[5,264,1814,HPI],[7,-1396,1847,PI],[8,151,1806,HPI],[16,32,1865,-HPI],[16,-125,1865,PI],[17,99,1708,-HPI],[15,-20,Y(16),PI],[15,20,Y(16),PI],[15,-364,Y(14),PI],[15,249,Y(14),PI],[15,-1410,Y(14),PI],[15,731,Y(14),PI],
     [16,-158,Y(283),PI],[17,-1771,Y(1067),-HPI]];
   for(const [id,x,z,theta] of spots){
      let y=id===15?.08:surface(x,z)??(z<coast&&abs(z-1865)<1?.252:0);
      if(id===15&&!overWater(x,z))continue;
      if((id>=15?parkedRigs:cars).some(o=>o.invOrigin==='bay'&&abs(o.x-x)<1&&abs(o.z-z)<1))continue;
      parkAt({id,x,y,z,theta},'bay')
   }
 }
 function build(){
    const list=[stat,street,greens,pillars],start=list.map(b=>b.size),n=parts.length;
    tiles.clear();for(let a of [banks,beacons,wheels,rotors,seats])a.length=0;
    isles.forEach(island);cliffs();
    if(typeof Horizon!=='undefined')Horizon.reefs?.(isles,shoreDistance);
    const stages=[list.map((b,i)=>b.size-start[i])];
    for(let s of [-1,1]){lighthouse(s*104,Y(16),21,.04,s<0?1:0);lighthouse(s*178,Y(206),25,.04,s>0?1:0)}
    scenicRoad();stages.push(list.map((b,i)=>b.size-start[i]));
    port();
    skyline();
    stages.push(list.map((b,i)=>b.size-start[i]));
    beach();accent();cliffMoss();
    counts={stages,forms:list.map((b,i)=>b.size-start[i]),anchors:parts.length-n,bins:tiles.size,beacons:beacons.length};
 }
 return {coastRd,shelf,mask,paint,skin,radar,build,park,land,surface,name,drawBay,report:()=>counts}
})();

