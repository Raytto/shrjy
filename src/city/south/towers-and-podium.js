 // A continuous promenade passes through the ground-floor bays of both tall landmarks.
 function highRise(hotel){
   const n=hotel?13:15,w=hotel?9.941:9.453,d=hotel?10.038:7.457,H=hotel?52.81:55.93;
   const b=hotel?plot('成都海湾大酒店',1025.1,690.21,w,d,H,n):plot('蓝润置地广场 · T1',861,1127,w,d,H,n);
   const tile=hotel?64:145,belt=hotel?6:0;
   b.tex=tile;b.frame=ash;
   for(let l=0;l<n;l++){
      const bottom=b.step*l,dy=b.step,mid=bottom+dy*.5,y=bottom+dy,last=l===n-1;
      const terrace=hotel&&l===belt,shadow=hotel?l===belt-1:l===5||l===10;
      // A four-column core works even when a single corner of the curtain wall is gone.
      horizontalSlab(b,last?n:l+1,y-.084,w+.052,d+.048,last?0xb5c2c4:0x728596,49,10.671,.186);
      for(let s of [-1,1])for(let t of [-1,1]){
         let o=blockAt(b,l,'core',s*w*.266,mid,t*d*.284,.432,dy,.433,0xb4b9b7,48);
         if(l===0){
           band(b,o,s*w*.266,.328,t*d*.284,.541,.639,.543,0x525157,4);
           band(b,o,s*w*.266,dy-.421,t*d*.284,.633,.832,.626,pearl,5)
         }
      }
      for(let j=0;j<4;j++){
         const span=j%2?d:w,N=3,len=span/N;
         const f=face(b,j),post=hotel?0xc7ced1:0xbac5cd;
         for(let k=-1;k<=1;k++){
            const u=k*len;
            if(l===0&&!k){
              let roof=hotel&&j===0?.289:(hotel?1.38:1.02);
              let p=f.put(0,'lintel',0,dy-.774,roof*.536,len+.312,.178,roof+.355,0xa6c9d3,6);
              f.add(p,0,dy-.797,roof+.117,len+.462,.197,.204,ink,4);
              for(let h of [-1,0,1])f.add(p,h*len*.449,dy-.714,roof*.497,.085,.16,roof+.293,slate,4);
              f.add(p,0,dy-.887,roof*.68,len-.27,.044,.11,0xffdf97,7);
              if((hotel&&j===2)||j===1)f.sign(1,0,dy+.128,.203,span*.72,1.173,hotel?130:132);
              continue
            }
            if(l===0){
              const p=f.put(0,'wall',u,mid,-.468,len+.008,dy-.061,.181,0xc3d4cf,6);
              for(let h of [-1,0,1])f.add(p,u+h*(len*.5-.051),mid,-.337,.104,dy,.128,ink,4);
              f.add(p,u,dy*.699,-.313,len,.108,.173,pearl,5);
              f.add(p,u,.221,-.364,len,.417,.22,0x374047,4);
              continue
            }
            const sideNotch=hotel&&l>belt&&k===-1&&(j===0||j===2);
            let tone=hotel?(l<belt?0xc0cddd:0xe5f1ff):0xe1ebff;
            const recess=terrace?1.08:sideNotch?-.369:0;
            const o=f.put(l,'wall',u,mid,recess-.132,len+.017,dy-.043,.251,terrace?0x99a8b0:tone,terrace?74:tile);
            if(terrace){
              f.add(o,u,y-.117,1.036,len+.017,.292,.287,ash,4);
              f.add(o,u,bottom+.156,1.068,len+.016,.332,.287,0x7f929e,4);
              f.add(o,u,mid,1.132,.117,dy,.122,slate,4);
              continue
            }
            if(hotel&&l>belt&&k>=0&&j%2===1){
               // Broad silver spandrels above the hotel sky lobby.
               for(let p of [-1,0,1])f.add(o,u,mid+p*dy/3,.028,len+.036,.156,.164,0xcfd9e0,4)
            }
            if(hotel&&j%2===1&&k===-1){
               f.add(o,u+len*.5-.155,mid,.056,.247,dy+.038,.212,slate,4);
               f.add(o,u+len*.5+.094,mid,.093,.172,dy+.05,.211,0xced8dd,4);
               if(l>belt)f.add(o,u-len*.5+.356,mid,.134,.417,dy,.311,0x3a4f63,5)
            }
            if(shadow)f.add(o,u,y-.474,.071,len+.018,.925,.219,0x203146,58,0,0,1.75,1);
            if(!hotel&&k===0)f.add(o,u-.442,mid,.039,.079,dy,.154,0x9eaeb7,4);
            if(k!==0){
               let offset=k*(len*.5-.091),blade=hotel?(sideNotch?.922:.188):j%2?.146:.537;
               f.add(o,u+offset,mid,recess+.089,blade,dy+.039,hotel?.281:.393,post,4);
               if(hotel&&sideNotch)f.add(o,u+len*.5-.095,mid,-.103,.188,dy+.033,.521,slate,4);
               if(!hotel&&j%2===0)f.add(o,u+offset-k*.334,mid,.096,.114,dy+.039,.46,0x526271,4)
            }
            if(last)f.add(o,u,H+.189,.032,len+.013,.397,.173,post,4)
         }
         if(terrace){
            const corn=f.put(l,'trim',0,y-.17,.483,span+2.283,.324,1.35,0x7b8790,49);
            f.add(corn,0,bottom+.121,.467,span+2.275,.226,1.29,slate,49);
            f.add(corn,0,bottom+.064,1.12,span+2.282,.043,.067,0xffdda6,7);
            for(let s of [-1,1]){
               const side=f.put(l,'wall',s*(span+.968)*.5,mid,.907,1.01,dy-.069,.262,0x96aabc,74);
               f.add(side,s*(span*.5+1.043),mid,1.044,.184,dy,.169,0xa4aeb5,4)
            }
         }
      }
   }
   if(hotel){
      for(let j of [0,2]){
        const f=face(b,j);
        f.sign(11,-.636,H-2.33,.23,w*.643,1.453,130,0x263b4a)
      }
      const left=face(b,3);left.sign(5,.097,b.step*5.63,.247,d*.672,1.479,130);
      for(let s of [-1,1]){
         let q=blockAt(b,n-1,'trim',s*(w*.5-.411),H+.829,0,.346,1.689,d-.308,0xc8cfd6,49);
         band(b,q,s*(w*.5-.44),H+1.724,0,.49,.083,d-.252,0xf9f7e1,7)
      }
      airRoom(b,n-1,0,0,H+.01,w*.586,d*.66);
      for(let j of [0,2]){
        const f=face(b,j),blade=f.put(n-1,'trim',w*.156,H+.694,-.211,3.58,1.422,.43,0x678197,64);
        f.add(blade,w*.156,H+1.438,-.221,3.667,.145,.471,ash,4)
      }
   }else{
      // Open crown and blade-like facade frame of the 205 m tower.
      for(let s of [-1,1])for(let t of [-1,1]){
        const a=s*4.457,z=t*3.578;
        let joint=blockAt(b,n-1,'trim',a,H+1.465+.207*s,z,.433,3.109+.414*s,.424,0xa8b5bd,4);
        band(b,joint,a,H+2.828+.414*s,z*.347,.476,.235,d*.646,0x8496a2,4);
        longBeam(b,joint,a,H+.24,z*.18,a,H+2.62+.414*s,z,.105,0x7c8a95)
      }
      for(let j of [0,2]){
        const f=face(b,j);
        const rise=(j===0?1:-1)*.092;
        const c=f.put(n-1,'trim',0,H+2.467,-.411,w,.128,.168,slate,4);
        f.add(c,0,H+2.471,-.011,w+.098,1.129,.367,0xa8bac6,49,0,rise);
        f.add(c,0,H+3.074,-.012,w+.14,.137,.388,pearl,4,0,rise);
        f.add(c,0,H+2.479,.209,w*.887,1.001,.094,0xffffff,132,0,rise)
      }
      airRoom(b,n-1,0,-.228,H+.073,4.869,2.686)
   }
   return b
 }
 function skylight(b,x,z,r,len){
   const h=b.H+.163;
   const frame=blockAt(b,b.levels-1,'trim',x,h,z,2*r,.327,len,0x445363,49);
   const bat=7;
   for(let a=0;a<bat;a++){
     let t=(a-bat*.5)*1.92/bat,s=(a+1-bat*.5)*1.92/bat;
     let X=x+r*.5*(sin(t)+sin(s))/.819,Y=h+.131+r*.64*(.5*(cos(t)+cos(s))-.573);
     const dx=r*(sin(s)-sin(t))/.819,dy=r*.64*(cos(s)-cos(t)),theta=atan2(dy,dx);
     band(b,frame,X,Y,z,hypot(dx,dy)+.031,.111,len-.124,0xbcd6db,65,0,0,theta,1,2);
     band(b,frame,X-dx*.5,Y-dy*.5+.07,z,.084,.119,len-.129,pearl,4);
     for(let e of [-1,0,1])band(b,frame,X,Y+.079,z+e*len*.468,hypot(dx,dy)+.054,.103,.124,pearl,4,0,0,theta)
   }
 }
 function podium(A){
   const w=A?11.707:12.34,d=A?12.7:35.56,n=A?4:3,H=A?12.98:8.994;
   const b=plot(A?'远大购物中心 A 馆':'远大购物中心 B 馆',A?1020:1036,A?749.2:996,w,d,H,n);
   b.tex=144;b.frame=stone;
   for(let l=0;l<n;l++){
     const y=l*b.step,t=y+b.step,mid=.5*(t+y),last=l===n-1;
     // Ring slabs leave a tall illuminated indoor court in each hall.
     for(let s of [-1,1])horizontalSlab(b,last?n:l+1,t-.116,w*.285,d,0x9a9591,48,6.3,.209,s*w*.355,0);
     for(let s of [-1,1])horizontalSlab(b,last?n:l+1,t-.114,w*.438,2.178,0xc7c4bc,48,6.31,.204,0,s*(d*.5-1.086));
     const rows=A?3:6;
     for(let i=0;i<rows;i++)for(let s of [-1,1]){
       let z=(i+.5-rows/2)*d/rows,u=s*3.081;
       let q=blockAt(b,l,'core',u,mid,z,.484,b.step,.494,0xeee7df,48);
       band(b,q,u,t-.436,z,.724,.622,.722,pearl,48);
       band(b,q,u-s*.254,t-.305,z,.133,.064,d/rows+.04,0xffdb9d,7);
       if(l>0){
         band(b,q,u-s*.281,y+.61,z,.084,.784,d/rows+.01,0x7392a4,6);
         band(b,q,u-s*.281,y+1.014,z,.128,.083,d/rows+.019,0x67554d,4)
       }
     }
     for(let j=0;j<4;j++){
       const span=j%2?d:w,N=round(span/4.16),f=face(b,j),len=span/N;
       for(let i=0;i<N;i++){
         const u=(i+.5-N*.5)*len;
         const entrance=l===0&&(i===floor(N/2)||!A&&j%2===1&&(i===1||i===N-2));
         if(entrance){
            const a=f.put(0,'lintel',u,t-.257,.309,len+.321,.372,1.837,slate,4);
            f.add(a,u,t-.443,.859,len+.447,.045,.122,top,7);
            if(j===3||j===0)f.sign(1,u,t+.352,.282,len+.264,.953,A?128:129);
            for(let s of [-1,1])f.put(0,'core',u+s*(len*.5-.238),mid,-.625,.323,b.step,.351,0x3b444d,4);
            continue
         }
         const display=A&&(j===3&&i===2||j===0&&i===1)&&l>0&&l<n-1;
         const glass=(i===0||i===N-1)&&j%2===0||!A&&j===3&&i===N-3;
         const inset=l===0?-.546:0;
         const o=f.put(l,'wall',u,mid,inset-.161,len+.024,b.step-.018,.328,l===0?0xc8d3d1:display?0x637c89:0xffffff,l===0?6:glass?65:display?64:144);
         if(l===0){
            f.add(o,u,.246,-.449,len,.492,.227,0x25292d,49);
            f.add(o,u,t-.425,-.289,len,.659,.432,0x32343d,4);
            f.add(o,u,t-.862,-.29,len-.033,.083,.33,top,7);
            f.add(o,u-len*.5+.079,mid,-.41,.174,b.step,.295,ink,4);
            if(i%2)f.add(o,u,mid+.59,-.29,len*.744,.686,.121,0xffffff,i===1?126:127);
         }else{
            if(l===1)f.add(o,u,y+.095,.034,len+.108,.186,.224,0xece1d1,4);
            if(last){
               f.add(o,u,t-.063,-.005,len+.039,.222,.278,0xd9d4c8,5);
               f.add(o,u,t+.524,-.412,len+.054,1.014,.607,0x2a333b,58);
               f.add(o,u,t+1.066,-.396,len+.072,.113,.632,0x39434b,4)
            }
            if((i===0&&j%2===0)||(j%2===1&&i===N-1))f.add(o,u+len*.5-.178,mid,.106,.341,b.step+.019,.265,ink,4);
            if(display||glass){
               f.add(o,u,mid,.116,len,.069,.256,0xa6b4ba,4);
               f.add(o,u,mid-.912,.126,len,.066,.256,0x8f9ea1,4)
            }
         }
       }
     }
   }
   // Keep the centre line of the ground floor clear for a route through the shopping halls.
   for(let i=0;i<(A?2:5);i++){
      let x=i%2?1.802:-1.802,z=(i-(A?.5:2))*(A?5.303:5.14)+(i===2?1.974:0);
      const counter=blockAt(b,0,'wallInner',x,.504,z,.898,1.008,2.365,0x6f5542,51);
      band(b,counter,x,1.07,z,1.03,.151,2.479,0xe5d9bf,48);
      band(b,counter,x,1.349,z-.683,.343,.527,.589,0x516b7b,6);
      band(b,counter,x,1.211,z+.551,.624,.189,.721,i%2?0xd9935b:0xd3bd69,5)
   }
   const west=face(b,3),south=face(b,0);
   if(A){
     // One large street-facing LED canvas. Its dark surround and dotted panorama share a breakable panel.
     const o=west.put(2,'wall',2.109,7.429,.232,6.698,5.706,.255,0x222e3a,4);
     west.add(o,2.109,7.427,.397,6.519,5.545,.131,0xffffff,147);
     west.add(o,2.109,4.547,.297,6.821,.133,.289,0x374350,4);
     const p=south.put(2,'wall',-.045,7.18,.231,3.738,5.981,.31,0x242937,4);
     south.add(p,-.045,7.175,.446,3.568,5.719,.122,0xffffff,147);
     west.sign(n-1,-3.571,H-.884,.309,5.193,1.145,128,0x7b3841);
     south.sign(n-1,0,H-.741,.318,5.649,1.126,128);
     skylight(b,0,.571,2.832,10.55);
     airRoom(b,n-1,-4.506,-4.875,H+.129,1.641,2.739);
     airRoom(b,n-1,4.531,-4.875,H+.129,1.618,2.706)
   }else{
     for(let k of [-1,0,1]){
       skylight(b,0,k*10.314,2.78,9.747);
       airRoom(b,n-1,4.371,k*10.234,H+.173,1.846,3.327)
     }
     west.sign(n-1,-11.863,H-.76,.284,7.022,1.397,129,0x782f36);
     west.sign(n-1,10.737,H-.859,.27,6.731,1.352,129,0x782f36);
     for(let j of [0,2])face(b,j).sign(n-1,0,H-.718,.251,6.224,1.168,129);
     const pavilion=plot('远大 B 馆 · 北庭',1039,901,7.5,4.342,3.896,1);
     const roof=horizontalSlab(pavilion,1,3.765,7.694,4.522,0x45515c,49,8,.266);
     band(pavilion,roof,0,3.872,.161,6.464,.121,3.499,0x9fc4d5,6);
     for(let s of [-1,1])for(let t of [-1,1])blockAt(pavilion,0,'core',s*3.357,1.832,t*1.761,.354,3.671,.334,slate,4);
     sideBoard(pavilion,2,3.151,5.426,.938,143,.137)
   }
   return b
 }
