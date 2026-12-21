 // Basis for a pane in vehicle space, independent of how its box was tilted.
 // A card and a full-width window box therefore use the same fracture pattern.
 function face(e,u,v,n,a,b,d,sign){
   const f=basis.elements;
   let U=1/a,V=e[v+1]<0?-1/b:1/b,N=sign/d;
   for(let j=0;j<3;j++){
      f[j]=e[u+j]*U;f[j+4]=e[v+j]*V;f[j+8]=e[n+j]*N;
      f[j+12]=e[12+j]+.5*e[n+j]*sign
   }
   if(f[0]*(f[5]*f[10]-f[6]*f[9])+f[1]*(f[6]*f[8]-f[4]*f[10])+f[2]*(f[4]*f[9]-f[5]*f[8])<0){
      f[0]*=-1;f[1]*=-1;f[2]*=-1
   }
   panel.multiplyMatrices(root,basis)
 }
 function cracks(w,h,x,y,f){
    const R=min(w*.53,h)*f;
    if(R<.07)return;
    const rays=veryClose&&stage<3?6:4;
    for(let j=0;j<rays;j++){
       const a=j*TAU/rays+.216+tag*.089;
       const reach=(j%2===0?.52:.321)*R;
       const dx=x+cos(a)*reach*.427,dy=y+sin(a)*reach*.427;
       const u=clamp(dx+cos(a+.332)*reach*.627,-w*.475,w*.475);
       const v=clamp(dy+sin(a+.332)*reach*.627,-h*.47,h*.47);
       bar(panel,x,y,dx,dy,.015,.018,.016,j%3?ice:glass);
       bar(panel,dx,dy,u,v,.014,.012,.012,j%2?glass:ice);
       if(j%2&&rays>4)bar(panel,dx,dy,dx+cos(a-.78)*reach*.22,dy+sin(a-.78)*reach*.22,.014,.009,.011,ice)
    }
    part(panel,x,y,.014,R*.132,R*.098,.021,ice,5,0,0,.58);
    part(panel,x,y,.027,R*.069,R*.052,.01,dark,4,0,0,.58)
 }
 function pane(w,h,open,side=false,grain=0){
    if(!open){
       if(glassBudget>0&&close){glassBudget--;cracks(w,h,(grain?.23:-.22)*min(w,h*1.68),.056*h,stage>=2?.763:.624)}
       return
    }
    const g=side?.79:stage===3?.62:.37;
    const center=side?-.06:stage===3?.016:-.178;
    const left=(center-.5*g)*w,right=(center+.5*g)*w;
    const L=w*.5+left,R=w*.5-right;
    const offset=side?-.034:-.017;
    if(L>.037)part(panel,-w*.5+L*.5,0,offset,L,h,.047,night,6);
    if(R>.037)part(panel,w*.5-R*.5,0,offset,R,h,.047,night,6);
    const span=right-left,s=stage===3?.053:.084;
    for(let k of points)part(panel,(left+right)*.5,k*(.5-s*.5)*h,offset,span+.009,h*s,.047,k>0?glass:night,6);
    if(!close)return;
    const teeth=side?4:6;
    for(let j=0;j<teeth;j++){
       const k=j%2?1:-1,len=h*(.152+.045*((j*7+grain+tag)%4));
       const step=span/(teeth-1),X=left+j*step;
       const p=clamp(X,left+step*.31,right-step*.31);
       const y=k*(h*.462-.44*len);
       part(panel,p,y,.002,step*.698,len,.032,j%3?0x254459:glass,6,0,0,k*(j%3-.73)*.43);
       if(!side&&j<5)part(panel,p+.018,y-k*len*.47,.012,step*.627,.022,.015,glass,5,0,0,k*.34)
    }
    if(side||!glassBudget)return;
    if(R>.23&&stage===2){
       glassBudget--;
       const u=right+R*.27;
       for(let j=-1;j<2;j++)bar(panel,right+.016,.042,u+(j+1)*R*.101,j*.303*h,.021,.012,.011,ice)
    }
 }
 function glassPart(B,i,e,x,y,z){
    if(!stage||level>1)return true;
    const w=localAt(l,e,0),h=localAt(l,e,1),d=localAt(l,e,2);
    if(w<.03||h<.03||d<.028)return true;
    if(w<.191&&h>.37&&d>.35&&abs(x)>.38){
       const lost=stage>=2&&x>0||stage===3;
       if(lost||close&&stage>1&&glassBudget){
          face(e,8,4,0,d,h,w,x<0?-1:1);
          pane(d,h,lost,true,1)
       }
       return !lost
    }
    if(w<.49)return true;
    // Large cabin blocks get real openings in their sides and a dark low sill.
    if(min(h,d)>.29){
       if(stage<2||id===11)return true;
       if(id===10){tint(B,i,.63);return true}
       if(d>.4)for(let k of points){
          face(e,8,4,0,d,h,w,k);
          const bus=id===8;
          if(k>0||stage===3){
             if(bus){
                const L=d/5;
                for(let j=0;j<5;j++){
                   placeSection(j,L,h,k)
                }
             }else pane(d,h,true,true,1)
          }else part(panel,0,0,-.033,d,h,.071,night,6)
       }
       if(id===8||id===9){
          face(e,0,4,8,w,h,d,1);
          pane(w,h,true,false,1)
       }
       // Keep the wall behind occupied seats and a padded back on broad bodies.
       part(root,x,y-.414*h,z,w*.976,h*.186,d*.971,dark,4);
       if(id===8&&close)for(let j=0;j<4;j++)for(let k of points){
          part(root,k*.727,1.681,-1.336+j*1.367,.571,.739,.16,0x26555c,5,0,.114);
          part(root,k*.727,2.093,-1.285+j*1.367,.481,.117,.175,edge,4)
       }
       return false
    }
    if(d<.215&&h>.322){
       const sign=z<0?-1:1;
       face(e,0,4,8,w,h,d,sign);
       const lost=stage>=2&&(z<0||stage===3||id===13&&x>.1);
       pane(w,h,lost,false,z>0?1:0);return !lost
    }
    if(h<.182&&d>.34&&abs(e[9]/d)>.18){
       face(e,0,8,4,w,d,h,1);
       const lost=stage>=2&&(z<0||stage===3);
       pane(w,d,lost,false,z>0?1:0);return !lost
    }
    return true
 }
