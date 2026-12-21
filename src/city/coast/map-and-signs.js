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
   const x=p.x,z=p.z;
   if(abs(z-1819)<14&&x> -1150&&x< -625&&p.y>1)return '锦江 · 白帆大桥';
   if(z<seaStart-200){
      if(z>=1680&&x> -394&&x<186&&z<1751)return '南湾飞行俱乐部';
      return
   }
   if(z>=seaStart){
      for(let [a,b,w,d,s,label] of isles)if(abs(x-a)<w+21&&abs(z-Y(b))<d+21)return label;
      if(abs(x)<138&&z<Y(79))return '南湾 · 灯塔港';
      if(abs(x)<375&&z<Y(531))return '南湾 · 环湾航线';
      if(abs(x+483)<69&&z<Y(144))return '南湾 · 飞跃入海';
      return '南湾外海'
   }


   if(z<seaStart-120||x<west||x>east)return;
   if(x< -1150)return x< -1730?'西岸 · 风车海滩':'西岸 · 落日沙滩';
   if(x< -755)return '落日海滨';
   if(x< -390)return '南湾 · 海风之门';
   if(x< -140)return '南湾 · 潮汐之眼';
   if(x<207)return '南湾 · 灯塔港';
   return x<665?'东岸 · 金沙滩':'东岸 · 彩帆湾'
 }

 function mask(g){
   g.save();g.lineCap='round';g.lineJoin='round';
   for(let j=0;j<1;j++)cityStroke(g,paths[j],'#fff',pathW[j]);
   g.fillStyle='#fff';g.fillRect(-387,1682,563,63);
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
   // Keep only the airstrip and the old bridge approach on the legacy
   // texture. The new waterfront has its own ground and atlas pass.
   const marina=z0>=seaStart-320;
   if(marina){
      g.translate(0,shoreShift);z0-=shoreShift;z1-=shoreShift
   }
   if(marina)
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
      if(!marina){
      fill(-388,1680,566,68,mini?'#626d7a':'#858a87');
      fill(-377,1694,540,28,mini?'#434f5b':'#505560');
      fill(-378,1727,456,3,'#6c7477');
      }
      if(marina){
      fill(-238,1815,471,65,mini?'#62757d':'#adaca1');
      fill(-88,1769,176,111,mini?'#718591':'#c5c0ad');
      fill(-68,1842,136,36,mini?'#89969c':'#697980');
      }
      if(!mini&&!marina){
         for(let n of [1695,1720])fill(-377,n,540,.21,'#fffcde');
         line([[-329,1708],[115,1708]],'#fffdec',.439,[9.6,7.8]);
         for(let m of [-1,1])for(let j=0;j<6;j++){
            fill((m>0?134:-367)+j*4.4,1697,2.1,8,'#fffcdf');
            fill((m>0?134:-367)+j*4.4,1710,2.1,8,'#fffcdf')
         }
         print('09',-334,1708,6,'#fcfcdf',HPI);print('27',122,1708,6,'#fcfcdf',-HPI);
         for(let u of [-295,-233,-170,-107,-44,19,82])for(let m of [-1,1])fill(u,1707+m*7,3.5,1.66,'#efeddc');
         for(let x of [-327,121])line([[x,1708],[x,1720],[x+(x>0?-15:15),1737],[10,1737]],'#f7c547',.27);
      }
      if(!mini&&marina){
         for(let x=-225;x<230;x+=38)if(abs(x)>82)for(let z of [1829,1848,1866])fill(x,z,33,.17,'#ebe2ce');
         for(let x=-222;x<230;x+=19)if(abs(x)>96)for(let z of [1827,1846,1864])fill(x,z,.2,12,'#dfddcc');
         for(let x of [-53,-13,12,52])for(let j=0;j<8;j++)fill(x-6+j*1.5,1876,1,.41,'#ffcd5d');
         print('南 湾 港',0,1851,4,'#fff4bc');print('N A N W A N    •    0 1',0,1857,2.01,'#fff2be')
      }
   }
   if(marina&&x0< -212&&x1> -406){
     g.beginPath();g.arc(-311,1842,43,0,TAU);g.fillStyle=mini?'#ad8b71':'#ecc583';g.fill();
     if(!mini)for(let n=39;n>1;n-=5){g.beginPath();g.arc(-311,1842,n,0,TAU);g.strokeStyle=n%2?'#d5a269':'#efdaaa';g.lineWidth=1.23;g.stroke()}
   }
   for(let k=0;k<(marina?paths.length:1);k++){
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
   if(!mini&&marina){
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
   if(z<seaStart-320/scale)return;
   g.save();
   paint(g,west,seaStart-230,east,seaStart,true);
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

   for(let b of beacons)if(!b.o.dead){
      let r=max(3.2,2/scale);g.beginPath();g.arc(b.x,b.z,r,0,TAU);g.fillStyle='#f86735';g.fill();g.lineWidth=r*.27;g.strokeStyle='#fff6c7';g.stroke()
   }
   g.restore()
 }
