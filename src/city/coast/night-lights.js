 function lightway(){
    // Give both southbound launches a readable direction. Their approaches are
    // kept entirely open for the seaStart race, and signs go dark with their posts.
    for(let x of [-542.71,-522.83]){
       const z=Y(-3.38),o=solid('pole',x,3.81,z,.271,7.63,.297,navy,4);
       box(o,x,4.521,z,.347,4.92,.319,jade,4);
       box(o,x,5.51,z-.19,.178,3.874,.074,ice,7);
       box(o,x,7.94,z,.511,.781,.511,sun,7);
       for(let d of [-1,1])box(o,x+d*.54,6.936,z,1.374,.245,.341,ice,7,0,0,d*.51);
    }
    const p=obj('launch',-532.7,6.34,Y(-3.37),19.91,.294,.56,white);
    box(p,-532.7,6.34,Y(-3.37),19.91,.294,.56,white,4);
    plaque(p,-532.7,7.17,Y(-3.92),7.741,2.19,484,PI,true);
    for(let s of [-1,1]){
       const x=-532.7+s*6.475;
       box(p,x,6.71,Y(-3.82),1.67,1.81,.115,navy,4);
       for(let t of [-1,1])box(p,x+t*.342,6.57,Y(-3.971),.933,.155,.098,0x65ffff,7,0,0,t*.736)
    }
    for(let i=0;i<4;i++){
       const z=Y(-23.49)+i*6.16,x=-532.7;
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
       if(b.dead||b.z<Y(-200)||b.z>=seaStart)continue;
       const x=b.x,z=b.z;
       if(b.type==='crane'){
           for(let s of [-1,1])box(b,x+s*.744,14.72,z+3.13,.126,.131,19.3,s>0?sun:white,7);
           post(b,x,15.91,z-5.14,.272,.337,0xff4538,7)
       }
       if(b.type==='hut'){
         box(b,x,3.071,z+2.201,4.18,.093,.063,0xffc95e,7);
         box(b,x,2.671,z+2.24,.276,.38,.122,0xffe6ac,7)
       }
       if(b.type==='platform'&&abs(z-Y(-15))<.06)for(let s of [-1,1])for(let t of [-1,1])box(b,x+s*4.59,.31,z+t*4.053,.294,.087,.294,t>0?sun:ice,7);
    }
    for(let [x,z] of [[-369,Y(19)],[-1415,Y(19)],[254,Y(19)],[736,Y(19)]]){
       const o=contact(x,z)?.o;if(!o)continue;
       box(o,x,.307,z,3.64,.078,.118,0xffdb91,7)
    }
    for(let i=0;i<49;i++){
       let x=-2063+i*18.17,z=Y(-193)+rng(i,26)*66.41;if(abs(x+1841)<61||ranStep(x,z)||isRiver(x,z))continue;
       if(obAt(x,.09,z,4.12,1.72))continue;
       if(i%3===1)palm(x,z,6.33+rng(i,5)*1.78);
       for(let j=0;j<5;j++){
          const a=x+6.6*rng(i,j+2)-3.3,b=z+rng(j+67,i)*5-2.5;
          const p=obj('shrub',a,.344,b,2.33,.687,2.09,j%2?0x95b73d:0x5f8f41,false);
          box(p,a,.205,b,3.72,1.071,2.76,j%2?0x95b73d:0x5f8f41,52,.47*i,.1,.13,greens);
          for(let s of [-1,1])flat(p,a+s*.561,.586,b+.213*s,.582,.363,.579,j%2?0xe4cb54:0xe89053,52,s*.761)
       }
    }
    for(let x of [-1280,-1262,-1584,-1571,-1557,-1622,-1750,-1765,-1934,-1998,-1894,-1374,-1334,-1319,-1327,-1220,412,428,454,987,978,622,676,745,752,938,903]){
       let z=Y(-27)+sin(x)*18;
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
