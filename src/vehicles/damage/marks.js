 function marks(c){
    if(!close||dyn.mesh.count>dyn.cap-72)return;
    const k=stage,id2=id>=15;
    if(id2){
       if(k<1)return;
       const electric=id===16;
       part(root,electric?.252:.082,electric?.492:.672,electric?.424:.561,.031,.045,.294,ink,4,0,-.511);
       if(k>=2){
          part(root,electric?.261:.089,electric?.537:.718,electric?.354:.493,.035,.024,.159,edge,4,0,.166);
          if(electric)part(root,.244,.648,.928,.146,.044,.017,ash,4,0,.251,.311)
       }
       return
    }
    // Surface chips include a pale edge and exposed substrate. Readable from chase view.
    const px=sideMark[id],py=sideY[id],pz=id===9?.82:id===8?1.972:id>=13?.917:.324;
    const z0=rearMark[id],y0=rearY[id],h=def.h;
    const sz=clamp(.632+wear*.721,.642,1.18);
    const xoff=def.w*.289;
    const stain=darken(vehicleColor,.317);
    for(let s of points){
       if(s<0&&k===0)continue;
       const bodyX=s*(px+.018-(s>0&&k&&id>=4?.026*wear:0));
       for(let j=0;j<(k>=2?3:2);j++){
          const W=(.432-j*.091)*sz,ri=.147*s+.079*j;
          part(root,bodyX,py+.058*j,pz-.099*j,.052,.045,W,stain,4,0,ri);
          part(root,bodyX+s*.022,py+.021+.058*j,pz-.081*j,.031,.017,W*.828,steel,5,0,ri)
       }
    }
    const rearZ=z0+.029-wear*.044;
    for(let j=0;j<(k?3:2);j++){
       const x=-xoff*(.663+.099*j),y=y0-.121+j*.052-wear*.039;
       const slope=-.123-j*.043;
       part(root,x,y,rearZ,.38*sz-.048*j,.044,.061,ink,4,0,0,slope);
       if(j<2)part(root,x-.023,y+.019,rearZ+.026,.283*sz,.018,.017,steel,4,0,0,slope)
    }
    if(k>=1){
       const Y=rimY[id],Z=rimZ[id];
       if(id!==9&&id!==11){
          const length=min(1.278,def.w*.496),left=-length*.29;
          const tilt=k<2?-.067:-.109-.171*wear+.041*wobble;
          const fixed=Y-.023;
          const X=left+cos(tilt)*length*.5,V=fixed+sin(tilt)*length*.5;
          const shade=id===4||id===5||id===10?ink:ash;
          part(root,left,fixed,Z+.043,.221,.135,.274,shade,4);
          part(root,left,fixed,Z+.175,.073,.072,.044,steel);
          part(root,X,V,Z+.103,length,.129,.141,shade,4,-.041,-.057,tilt);
          part(root,X,V+.023,Z+.183,length*.936,.033,.031,steel,5,-.041,-.057,tilt);
          if(k>=2){
             const end=left+cos(tilt)*length;
             const tip=fixed+sin(tilt)*length;
             part(root,end,tip,Z+.133,.204,.073,.128,rust,4,.082,.13,tilt+.372);
             if(veryClose)part(root,end-.053,tip+.044,Z+.182,.081,.067,.047,steel,4,0,0,tilt)
          }
       }
       if(id===4&&k>=3){
          part(root,0,1.147,2.155,.435,.366,.166,ink);
          part(root,0,1.116,2.257,.159,.177,.155,steel,4,.053,.214,.244)
       }
       if(id===5&&k===3||id===2&&k===3){
          for(let s of points)part(root,s*.54,1.012,1.934,.108,.188,.164,ash,4,.106*s,.211,.363*s)
       }
    }
    if(k>=2&&hoods[id]){
       const q=hoods[id],y=q[1]-.007;
       part(root,0,y,q[0],1.48,.093,q[2]*.912,ink,4,0,-.033);
       if(veryClose)for(let j=-2;j<=2;j++){
          part(root,j*.199,y+.039,q[0],.126,.09,q[2]*.731,ash2,4,0,-.074)
       }
    }
    if(hp<.33){
       const rx=id===9?.935:id===11?1.023:id===4?.778:id===8?1.033:min(1.021,def.w*.313);
       const ry=id===4?1.044:id===5?.728:id===7?.979:id===8?1.115:id===9?1.37:id===13?1.118:id===14?1.02:y0;
       part(root,rx,ry,rearZ-.038,.293,.172,.079,dark,4,.079,0,-.109);
       if(veryClose){
          part(root,rx+.019,ry,rearZ+.006,.109,.051,.054,0x633731,4,.117,.162,.39);
          part(root,rx+.122,ry-.042,rearZ+.009,.039,.139,.048,steel,4,.157,.19,.29)
       }
    }
    if(k>=2&&id<=3){
       for(let s of points){
          const x=.451*s;
          part(root,x,1.083,.244,.519,.346,.189,ink,4,0,.181);
          part(root,x,1.326,.284,.353,.218,.131,ash,4,0,.097);
          part(root,x,1.358,.357,.296,.021,.031,steel)
       }
    }
    if(k>=2&&(id===5||id===6||id===7||id===12||id===13||id===14)){
       const large=id>=13;
       const Y=id===7?1.273:large?id===13?1.544:1.797:id===12?1.073:.984;
       const Z=id===7?.589:large?id===13?-1.202:-1.826:.403;
       for(let s of points){
          const x=s*(large?.588:.433);
          part(root,x,Y,Z,.511,.397,.193,ink,4,0,.093);
          part(root,x,Y+.168,Z+.059,.346,.212,.161,id===5?rust:ash,4,0,.13);
          part(root,x,Y+.199,Z+.142,.231,.027,.028,steel)
       }
    }
    if(k===3&&speed>.096&&veryClose){
       for(let j=0;j<3;j++){
          const t=(sim*4.71+tag*.113+j*.34)%1;
          part(root,px*.812+.079*j,.124+.107*sin(t*PI),def.axle*.5+.411+t*1.279,.025,.031,.181,j===0?gold:hot,7,.074*j,-.187+.36*t,0,drops)
       }
    }
    if(force>.06&&veryClose){
       for(let j=0;j<5;j++){
          const t=1-force;
          part(root,.893+sin(j*2)*t*.53,y0+cos(j*2)*t*.72,z0+.144+t*(.414+.141*j),.027,.036,.211*force,j%2?hot:warm,7,j*.819,-.433,0,drops)
       }
    }
 }
