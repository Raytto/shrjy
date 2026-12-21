 function skins(){
   const tex=uniforms.imageMap.value;
   if(!tex?.image||painted===tex)return;
   const source=tex.image,n=source.width/8,g=source.getContext('2d');
   if(!g)return;
   const fill=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
   for(let i=62;i<=63;i++){
     const X=(i%8)*n,Y=floor(i/8)*n,row=i===62;
     g.save();g.translate(X,Y);g.scale(n/512,n/512);
     g.beginPath();g.rect(0,0,512,512);g.clip();
     const tone=row?['#ad9f98','#b3a7a1','#b2a6a1','#b8aba6']:['#afb9bd','#b4bfc4','#bbc3c7','#b1bcc1'];
     fill(0,0,512,512,row?'#726960':'#848f95');
     for(let j=0;j<11;j++)for(let a=0;a<9;a++){
       let u=a*512/9,y=j*512/11;
       fill(u+1,y+1,55.75,45.44,tone[(a*3+j*5+(a*j%3))%4]);
       fill(u+1,y+1,55,.93,'#ffffff2a')
     }
     const panes=[];
     const tiers=row?1:2,across=row?3:4;
     for(let j=0;j<tiers;j++)for(let k=0;k<across;k++){
       const cx=(k+.5)*512/across,w=row?73:86,x=cx-w*.5,y=j*512/tiers+(row?37:25),h=row?427:181;
       fill(x-6,y-6,w+12,h+14,'#383b3f');
       fill(x-6,y+h+1,w+12,9,'#dedbd0');
       let sky=g.createLinearGradient(x,y,x+8,y+h);
       sky.addColorStop(0,row?'#a7c6d5':'#8eafc3');sky.addColorStop(.38,'#5c7995');
       sky.addColorStop(.41,'#374e65');sky.addColorStop(1,'#223951');
       fill(x,y,w,h,sky);panes.push([x,y,w,h]);
       const layers=row?6:3;
       for(let a=0;a<layers;a++){
         const t=y+a*h/layers;
         if((a+2*k+j)%5===4)fill(x,t,w,h/layers,'#f6cc843b');
         if((k*2+a+j)%3===0)fill(x+1,t+3,w-2,h/layers*.44,'#cadfe235');
         fill(x,t,w,row?4:5,'#18293b');fill(x,t+4,w,1.7,'#b9cbd6');
         if((a+2*k)%4===0)fill(x+6,t+14,w-14,2.3,'#ffe4ae93')
       }
       if(!row){fill(x+w*.35,y,4.2,h,'#293b49');fill(x+w*.35,y,1.15,h,'#c9d7de')}
       if(row&&k!==1){
         const s=y+(k===0?1:4)*h/6;
         fill(x,s,w,66,'#132531');fill(x+1,s,w-2,54,k===2?'#8aa7b7':'#97b1c3');
         fill(x+1,s+51,w-2,3,'#d8e1e2');fill(x+11,s+26,5,22,'#b6ccdb')
       }
       if(!row){fill(x-6,y+h+16,w+12,7,'#798991');fill(x-6,y+h+22,w+12,1.93,'#e6e1d8')}
     }
     g.restore();
     const buf=g.getImageData(X,Y,n,n);
     for(let [x,y,w,h] of panes){
       const x0=ceil((x+1)*n/512),x1=floor((x+w-1)*n/512),z0=ceil(y*n/512),z1=floor((y+h)*n/512);
       for(let z=z0;z<z1;z++)for(let k=x0;k<x1;k++)buf.data[(z*n+k)*4+3]=160
     }
     g.putImageData(buf,X,Y)
   }
   tex.needsUpdate=true;painted=tex
 }
 // A facade reference frame. Face 0 points south, 1 east, 2 north, 3 west.
 function face(b,j,r,sx=0,sz=0){
   let a=j*HPI,nx=round(sin(a)),nz=round(cos(a));
   return {
    panel(l,k,u,y,v,w,h,d,c,t=0,U=1,V=1){
      const o=blockAt(b,l,k,sx+u*nz+nx*(r+v),y,sz-u*nx+nz*(r+v),w,h,d,c,t,a,U,V);
      if(t===62||t===63)o.color=t===62?0xa0968f:0x7e94a7;
      return o
    },
    style(o,u,y,v,w,h,d,c,t=0,p=0,g=0,U=1,V=1){
      band(b,o,sx+u*nz+nx*(r+v),y,sz-u*nx+nz*(r+v),w,h,d,c,t,a,p,g,U,V)
    },
    sign(l,u,y,v,w,h,id,c){
      return boardAt(b,l,sx+u*nz+nx*(r+v),y,sz-u*nx+nz*(r+v),w,h,id,a,c)
    }
   }
 }
 // White extruded building letters, including the small raised D court number.
 function letters(f,o,u,y,v,s,k,no){
   const glyph={
    C:['0111','1000','1000','1000','1000','1000','0111'],
    D:['1110','1001','1001','1001','1001','1001','1110'],
    0:['111','101','101','101','111'],1:['010','110','010','010','111'],
    2:['111','001','111','100','111'],3:['111','001','111','001','111'],
    4:['101','101','111','001','001'],5:['111','100','111','001','111'],
    6:['111','100','111','101','111'],7:['111','001','010','010','010'],
    8:['111','101','111','101','111'],9:['111','101','111','001','111']
   };
   const str=k+no;
   let px=u-(str.length-1)*s*1.91-s*1.79;
   for(let c of str){
     const rows=glyph[c],step=c===k?s:s*.92;
     for(let j=0;j<rows.length;j++){
       for(let a=0;a<rows[j].length;a++){
         if(rows[j][a]==='0')continue;
         let e=a+1;while(rows[j][e]==='1')e++;
         f.style(o,px+(a+e-1)*step*.5,y+(rows.length-1-j)*step,v,step*(e-a)+.004,step+.006,.091,0xf6f6ea,7);
         a=e-1
       }
     }
     px+=step*(rows[0].length+1)
   }
 }
 function vents(b,l,x,z,w,d,h){
    const o=blockAt(b,l,'trim',x,h+.259,z,w,.531,d,0xc1c4c4,49);
    band(b,o,x,h+.546,z,w+.04,.052,d+.04,slate,58);
    band(b,o,x,h+.592,z,min(.67,w*.7),.058,min(.67,d*.7),0x293743,58,0,0,0,1,1,pillars)
 }
 function lobby(b,x,z,k){
    const q=blockAt(b,0,'wallInner',x,.52,z,1.98,1.025,.613,0x875439,51);
    band(b,q,x,1.074,z,2.09,.13,.69,0xb4a893,48);
    band(b,q,x-.57,1.33,z-.02,.62,.397,.106,0x102632);
    band(b,q,x-.57,1.353,z+.043,.564,.35,.029,0x63b0ca,7);
    band(b,q,x+.67,1.291,z,.319,.36,.359,0xbbc2c6,48);
    band(b,q,x+.688,1.621,z,.494,.383,.445,0x71a14f,52);
    const a=blockAt(b,0,'wallInner',x,.53,z-1.021,.559,.78,.553,0x244055,4);
    band(b,a,x,.941,z-1.226,.55,.569,.122,0x25333b);
    if(k>0)band(b,a,x,.95,z-1.304,.42,.321,.052,0xffcd68)
 }
 function awning(f,l,x,y,w,id=-1,depth=.86,clr=blue){
    const a=f.panel(l,'lintel',x,y,depth*.5,w,.19,depth+.25,clr,4);
    f.style(a,x,y-.09,depth*.74,w-.16,.049,.12,0xffde92,7);
    if(id>0)f.sign(l,x,y+.36,depth+.125,w-.12,.61,id,clr);
    return a
 }
