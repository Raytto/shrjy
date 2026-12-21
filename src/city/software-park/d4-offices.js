 // Office fit-out. Structural parts and interaction faces always exist.
 // Only nearby seat backs, keyboards, cups and desktop details are submitted per frame.
 let smallOffice=null;
 function workIsland(b,l,x,z,a=0,title='',hue=0x598b8d){
   const d=local(b,x,z,a),{p,f}=d,py=l?l*b.step:.038;
   const [X,Z]=d.uv();
   const split=abs(sin(2*d.A))>.237,owners=[];
   const width=split?1.941:5.823;
   for(let k of split?[-1,0,1]:[0]){
      const x0=k*width,[px,pz]=d.uv(x0);
      const piece=anchor(b,'wallInner',px,py+.627,pz,abs(cos(d.A))*width+abs(sin(d.A))*1.481,
          1.254,abs(cos(d.A))*1.481+abs(sin(d.A))*width,wood,l);
      owners.push(Scenery.furniture(piece,'wood'));
      const d4=b.name==='软件园 D4';
      f(piece,x0,py+.732,0,width+.004,.082,1.493,d4?0xf0d9bd:l%3?0xd7c5aa:0xe2dfd2,51);
      f(piece,x0,py+(d4?.905:1.031),0,width,d4?.281:.509,.088,hue);
      if(split)f(piece,x0+k*.565,py+.366,0,.462,.714,1.276,k?0x9cabb0:0x596979,5);
      else{
         for(let k of [-1,1]){
           f(piece,2.592*k,py+.366,0,.529,.714,1.276,d4?0xb98258:0x9cabb0,d4?51:5);
    if(d4)for(let s of [-1,1])f(piece,2.592*k,py+.362,s*.643,.489,.608,.026,0xffffff,589,s<0?PI:0);
         }
         f(piece,0,py+.464,0,4.821,.323,.19,0x536370)
      }
   }
   const o=owners[split?1:0];
   extras.push({o,owners:split?owners:null,x:X,z:Z,y:py,a:d.A,hue,key:extras.length,service:!!title});
   if(title){
      f(o,0,py+1.11,.359,.072,.681,.088,matte);
      f(o,-.167,py+1.249,.292,.86,.476,.077,dark);
      f(o,-.167,py+1.249,.356,.795,.426,.051,0xffffff,190);
      f(o,.494,py+1.227,.317,.422,.613,.089,matte,4,-.213);
      f(o,.489,py+1.227,.373,.393,.571,.032,0xffffff,190,-.213);
      f(o,-.159,py+.817,.618,.51,.093,.166,0x607483);
      f(o,0,py+.74,.756,1.769,.056,.036,0x71fbe5,7);
      f(o,.687,py+1.517,.432,.059,.033,.059,amber,7);
      d.stop(o,'desk',title,py+1.257,.716,2.047,split?1.543:1.157,-.155,{level:l+1,py})
   }
   return o
 }
 // Check the exact surveyed bank before requesting a fare. Most of the
 // chairs are lazy. Materialize only the one actually assigned by the room.
 function officeRoster(layout){
   if(!layout||houses[2]?.active<3)return null;
   const rows=layout.map(([x,z,a],n)=>{
     const d=extras[266+n];
     return d&&d.o.b===houses[2]&&abs(d.x-x)<.005&&abs(d.z-z)<.005&&abs(d.y-8.25)<.005&&
       abs(d.a-a*HPI)<.001?d:null
   });
   const valid=o=>o&&!o.dead&&!o.falling&&!o.b?.fall;
   function ready(d,i){
     return d&&valid(d.owners?d.owners[i>>1]:d.o)&&(!d.chairs?.[i]||valid(d.chairs[i]))
   }
   const blocked=[];
   rows.forEach((d,n)=>{for(let i=0;i<6;i++)if(!ready(d,i))blocked.push(n*6+i)});
   if(blocked.length===rows.length*6)return null;
   return {blocked,take(id){
     const d=rows[floor(id/6)],i=id%6;
     if(!ready(d,i))return null;
     return officeChair(d,(i>>1)-1,i%2?1:-1).seat
   }}
 }
 function officeChair(d,i,s){
   const x=i*1.875,seed=(d.key*11+(i+1)*3+(s>0?0:4))%16;
   const z=s*(1.14+seed*.013),yaw=.081*(seed%5-2);
   const d4=d.o.b?.name==='软件园 D4',c=d4?0x2c3036:seed%4===3?dark:seed%4===2?0x404d58:0x455361;
   const seat=Scenery.chair(d,i,s,x,z,yaw,seed,c,metal,matte);
   return {seat,x,z,yaw,seed,d4,c}
 }
 function detailOffices(view){
   if(!extras.length)return;
   if(!smallOffice)smallOffice=new Batch(cube,6144,true,false,false);
   for(let d of extras){
     if(view.y<d.y-.93||view.y>d.y+4.882)continue;
     const dx=d.x-view.x,dz=d.z-view.z,dist=dx*dx+dz*dz;
     if(dist>1385)continue;
     const co=cos(d.a),si=sin(d.a);
     function f(u,y,v,w,h,t,c,tex=4,ang=0,rx=0){
        form(null,d.x+u*co+v*si,d.y+y,d.z+v*co-u*si,w,h,t,c,tex,d.a+ang,rx,0,1,1,1,smallOffice)
     }
     for(let i=-1;i<=1;i++)for(let s of [-1,1]){
       const {seat,x,z,yaw,seed,d4,c}=officeChair(d,i,s);
       const alive=Scenery.drawChair(seat,smallOffice,dist),owner=d.owners?d.owners[i+1]:d.o;
       if(owner.dead||owner.falling||i===0&&d.service&&s===1)continue;
       f(x,1.199,s*.237,.757,.458,.079,d4&&seed%4?0xc1c5c7:dark);
       f(x,1.205,s*.291,.707,.392,.041,0xffffff,seed===7?202:d4&&seed%3?555:190,s<0?PI:0);
       if(dist>597)continue;
       f(x,.924,s*.211,.067,.293,.064,matte);
       f(x,.811,s*.526,.536,.063,.194,seed%2?0x737d81:0xb7c3c0);
       if(dist>223)continue;
       f(x-.056,.789,s*.53,1.016,.023,.355,dark);
       f(x+.393*s,.825,s*.531,.096,.067,.154,ivory);
       if(alive)f(x,.985,z+.316*s,.419,.067,.031,d.hue,4,yaw);
       if(d4&&dist<138){
         // Seats get padded arms at conversational distance. Staggered
         // accessories break the long banks into distinct work spaces.
         if(alive)for(let k of [-1,1]){
           f(x+k*.302,.602,z,.052,.264,.076,c,4,yaw);
           f(x+k*.307,.724,z,.071,.05,.343,matte,4,yaw)
         }
         if(seed%4===2){
           f(x+.562,1.087,s*.31,.369,.551,.071,matte,4,-s*.194);
           f(x+.555,1.091,s*.359,.323,.489,.018,0xffffff,190,(s<0?PI:0)-s*.194)
         }
         if(alive&&seed%5===1){
           f(x-.059,.955,z+s*.293,.459,.492,.089,seed%3?0xb3c6c4:0xcb8a65,4,yaw,s*.097);
           f(x-.062,1.169,z+s*.229,.486,.099,.221,seed%3?0xb3c6c4:0xcb8a65,4,yaw)
         }
       }
       if(seed%4===0){
         f(x-.671,.857,s*.304,.351,.174,.388,0xac6749);
         f(x-.671,1.044,s*.305,.415,.257,.369,0x4a9764,52,.346);
         f(x-.607,1.212,s*.324,.222,.229,.194,0x8bba59,52,-.387)
       }else if(seed%4===1){
         for(let j=0;j<3;j++)f(x+.667,.801+j*.056,s*.337,.349,.054,.429,j===0?d.hue:j===1?amber:ivory,4,j*.082)
       }else{
         f(x-.599,.864,s*.412,.161,.176,.147,seed%3?ivory:gold);
         f(x-.599,.933,s*.412,.177,.051,.167,seed%3?d.hue:matte);
         f(x-.599,.953,s*.412,.11,.023,.098,0x644337)
       }
     }
   }
 }
 function meeting(b,l,x,z,hue,alt=false){
    const Y=l*b.step,H=b.step-.27,d=local(b,x,z),{p,f}=d;
    const wall=p(l,'wallInner',0,Y+H*.5,5.086,13.89,H,.184,0x556777,48);
    for(let i=-5;i<=5;i++)f(wall,i*.892,Y+H*.5,4.941,.812,H-.066,.141,i%2?0x987354:0x976747,51);
    f(wall,0,Y+1.972,4.764,4.098,2.414,.18,matte);
    f(wall,0,Y+1.992,4.642,3.994,2.282,.091,0xffffff,alt?203:202,PI);
    f(wall,0,Y+.682,4.736,4.627,.128,.464,0xcfcfc9);
    f(wall,0,Y+3.351,4.812,5.033,.087,.276,lit,7);
    function partition(q,w){
       const h=H-.29;
       const o=q.clear(l,'wallInner',0,Y+h*.5,0,w,h,.078);
       for(let i of [-1,0,1])q.f(o,w*i*.499,Y+h*.5,0,.078,h,.093,matte);
       q.f(o,0,Y+.103,0,w+.017,.206,.106,0x344550,4);
       q.f(o,0,Y+h+.098,0,w+.05,.298,.132,metal,4);
       q.f(o,0,Y+1.344,0,w+.015,.149,.074,0xb7cacb);
       q.f(o,0,Y+1.466,0,w+.016,.046,.089,hue)
    }
    for(let s of [-1,1]){
       partition(local(b,x+6.892*s,z,HPI),10.173);
       partition(local(b,x+4.021*s,z-5.034),5.762)
    }
    const gate=p(l,'trim',0,Y+(H+2.662)*.5,-5.027,2.41,H-2.665,.14,hue);
    f(gate,0,Y+2.682,-5.064,2.393,.062,.154,lit,7);
    f(gate,0,Y+3.097,-5.118,1.74,.682,.092,dark);
    f(gate,0,Y+3.097,-5.193,1.605,.601,.073,0xffffff,202,PI);
    const table=p(l,'wallInner',0,Y+.688,.057,6.832,.146,2.246,0xcca27c,51);
    f(table,0,Y+.777,.053,5.844,.033,.331,matte);
    for(let s of [-1,1]){
       f(table,s*2.413,Y+.367,.029,.393,.709,1.726,matte);
       for(let k=-2;k<=2;k++){
          const x=k*1.363;
          const chair=p(l,'bench',x,Y+.462,.031+s*1.758,.735,.146,.662,k%2?hue:0x455361);
          f(chair,x,Y+.24,.033+s*1.762,.161,.476,.162,metal,5);
          f(chair,x,Y+.079,.033+s*1.763,.666,.074,.523,matte,5);
          f(chair,x,Y+.893,.033+s*2.023,.719,.812,.142,k%2?hue:matte,4,0,.093*s);
          if(k%2===0){
            f(table,x,Y+.791,s*.749,.535,.039,.325,0xa2afb6,5);
            f(table,x,Y+.957,s*.574,.534,.344,.036,dark,4,0,-s*.216);
            f(table,x,Y+.966,s*.599,.446,.286,.038,0xffffff,190,s<0?PI:0,-.216)
          }else f(table,x,Y+.862,s*.694,.175,.202,.153,ivory)
       }
    }
    f(table,0,Y+3.32,.054,6.321,.148,.521,matte);
    f(table,0,Y+3.251,.054,6.212,.082,.479,lit,7);
    for(let k of [-1,1])f(table,k*2.532,Y+(H+3.331)*.5,.057,.039,H-3.284,.042,matte);
    return wall
 }

 function teaWall(b,l,x,z,a,hue){
   const Y=l*b.step,d=local(b,x,z,a),{p,f}=d;
   const o=p(l,'wallInner',0,Y+1.481,-.473,5.576,2.973,.161,0xe0cbb0,48);
   const counter=p(l,'wallInner',0,Y+.493,-.038,5.571,.972,.795,hue);
   f(counter,0,Y+1.007,0,5.731,.113,.939,0xe7e4db,48);
   f(counter,0,Y+.876,.369,5.418,.047,.052,0xd8e8de);
   for(let i=-3;i<=3;i++){
      const u=i*.782;
      f(o,u,Y+2.422,-.17,.758,.817,.419,i%2?0xb6885c:0xb9946e,51);
      f(o,u,Y+2.102,.061,.259,.037,.081,metal,5);
      f(counter,u,Y+.483,.357,.738,.677,.087,i%2?hue:0x31645e)
   }
   f(o,0,Y+1.99,-.082,5.434,.061,.145,0xffe6b1,7);
   f(counter,.628,Y+1.084,0,1.181,.048,.58,0x8597a1,5);
   f(counter,.628,Y+1.115,0,1.016,.04,.482,0x516c7a);
   f(counter,.632,Y+1.315,-.269,.087,.507,.086,alum,5);
   f(counter,.632,Y+1.547,-.095,.087,.074,.414,alum,5);
   f(counter,-1.822,Y+1.305,-.134,.75,.476,.411,dark);
   f(counter,-1.822,Y+1.593,-.059,.79,.182,.596,matte);
   f(counter,-1.822,Y+1.578,.256,.539,.071,.036,ice,7);
   f(counter,-1.822,Y+1.212,.129,.196,.264,.202,ivory);
   for(let j=0;j<3;j++){
      let u=1.96+.25*j;
      f(counter,u,Y+1.178,.125,.177,.244,.171,(j===1?hue:lit));
      f(counter,u,Y+1.328,.125,.189,.085,.18,0x9b603f)
   }
   for(let k of [0,1]){
      f(o,-.59,Y+1.252+k*.215,-.228,.694,.061,.372,wood,51);
      for(let j=0;j<3;j++)f(o,-.84+j*.248,Y+1.357+k*.215,-.214,.176,.154,.154,j?amber:ivory)
   }
   return o
 }
 function printer(b,l,x,z,a,hue){
   const d=local(b,x,z,a),{p,f}=d,Y=l*b.step;
   const o=p(l,'wallInner',0,Y+.554,0,.972,1.101,.787,0xc9d2cd,5);
   for(let i=0;i<3;i++){
      f(o,0,Y+.192+i*.211,.395,.917,.183,.047,0xa6b5b8);
      f(o,0,Y+.243+i*.211,.423,.288,.047,.019,matte)
   }
   f(o,0,Y+.864,.348,.869,.212,.147,matte);
   f(o,-.066,Y+.84,.412,.646,.096,.453,ivory);
   f(o,-.021,Y+1.138,.025,1.092,.077,.889,matte,5);
   f(o,-.017,Y+1.236,-.019,.956,.13,.762,ivory);
   f(o,-.031,Y+1.329,-.011,.646,.058,.503,metal,5);
   f(o,.277,Y+1.196,.481,.32,.166,.093,dark,4,0,-.627);
   f(o,.277,Y+1.225,.538,.243,.099,.044,ice,7,0,-.627);
   const cupboard=p(l,'wallInner',-1.617,Y+.504,-.062,1.738,.984,.651,hue,51);
   f(cupboard,-1.617,Y+1.028,-.062,1.791,.111,.697,cream);
   for(let j=0;j<5;j++){
     const u=-1.229-j*.163;
     f(cupboard,u,Y+1.361,-.128,.136,.556,.453,j%2?0x6587a8:0x3c576b);
     f(cupboard,u,Y+1.414,.114,.091,.272,.025,ivory)
   }
   return o
 }
 function cafeTables(b){
   const d=local(b,22.619,22.844,PI),{p,f}=d;
   const s=p(0,'wallInner',0,1.767,0,5.038,3.516,.285,0x2d4944);
   f(s,0,2.56,.171,4.741,1.249,.127,0xffffff,234);
   for(let k=0;k<2;k++){
     f(s,0,1.016+k*.411,.341,4.799,.088,.414,wood,51);
     for(let i=-7;i<=7;i++)if(abs(i)>2)f(s,i*.299,1.225+k*.426,.359,.186,i%3?.319:.227,.222,[0xb87839,amber,ivory,0xa0b6b6][(i+7+2*k)%4])
   }
   for(let i=0;i<7;i++){
      const x=(i%3)*5.128+8.013,z=26.05+floor(i/3)*4.068;
      const q=local(b,x,z),table=q.p(0,'wallInner',0,.775,0,1.361,.094,1.355,0xd2ae7f,51);
      q.round(table,0,.416,0,.229,.742,.231,matte,5);
      q.round(table,0,.887,0,.273,.163,.27,ivory);
      q.f(table,0,1.049,0,.347,.25,.371,0x4a8250,52,.272);
      for(let s of [-1,1]){
        const c=q.p(0,'bench',s*1.122,.478,0,.667,.104,.684,mint);
        q.f(c,s*1.122,.272,0,.181,.471,.177,matte);
        q.f(c,s*1.372,.804,0,.136,.631,.678,mint)
      }
   }
 }
 function fitout(){
   cafeTables(low[1]);
   for(let i=0;i<low.length;i++){
     const b=low[i],no=i+2;
     if(no===4)D4Office.install(b,local,workIsland,seat,plant,printer,teaWall);
     else{
     for(let k=0;k<4;k++){
       const x=-25.817+7.37*k;
       workIsland(b,0,x,-29.867,0,'',Dcol[i]);
       workIsland(b,0,x,29.346,0,'',Dcol[i])
     }
     if(no!==4)for(let z of [-16.275,-7.918,4.876,13.914])workIsland(b,0,-25.631,z,HPI,'',Dcol[i]);
     for(let x of [8.03,16.31,24.618])if(i!==1&&no!==4)workIsland(b,0,x,30.882,0,'',Dcol[i]);
     for(let s of [-1,1]){
       seat(b,0,no===4&&s>0?-15.601:-18.612,s*4.336,HPI);
       plant(b,0,no===4?-15.517:-18.572,s*6.103,.043,1.57);
       plant(b,0,18.541,s*16.778,.043,1.591)
     }
     for(let l=1;l<=4;l++){
       const Y=l*b.step,accent=[0x468d89,0x547993,0x6b9668,0xb98454][(l+i)%4];
       const title='D'+no+' · '+(l+1)+'F ';
       workIsland(b,l,8.277,-22.682,0,title+'协作工位',accent);
       for(let k=0;k<5;k++){
          const x=-25.566+k*8.116;
          workIsland(b,l,x,-31.671,0,'',accent);
          const byLift=no===4&&k===1;
          if(k<4)workIsland(b,l,x,byLift?-27.886:-22.682,0,'',accent);
          workIsland(b,l,x,byLift?27.782:23.19,0,'',accent);
          workIsland(b,l,x,31.275,0,'',accent)
       }
       for(let s of [-1,1]){
         workIsland(b,l,-25.768,s*12.119,HPI,'',accent);
         workIsland(b,l,no===4?-14.52:-15.481,s*13.462,HPI,'',accent);
         plant(b,l,-23.017,s*6.636,Y,1.492)
       }
       meeting(b,l,20.155,26.856,accent,(l+i)%2===1);
       teaWall(b,l,-12.623,-4.622,-HPI,accent);
       printer(b,l,-12.916,5.883,-HPI,accent);
       seat(b,l,-28.926,l%2?-3.627:3.627,-HPI,title+'西窗长椅',false,wood);
       seat(b,l,-27.042,l%2?3.664:-3.664,HPI,null,false,accent);
       for(let k of [-1,1]){
          plant(b,l,20.263+k*7.751,21.844,Y,1.668);
          plant(b,l,14.123+k*3.932,-30.981,Y,1.463)
       }
       if(l===4){
          const reading=local(b,25.249,-31.985),p=reading.p(l,'wallInner',0,Y+1.097,0,6.431,2.168,.519,0x6e493a,51);
          for(let j=0;j<4;j++){
             reading.f(p,0,Y+.122+j*.51,.184,6.476,.081,.412,0xd6b480);
             for(let k=0;k<18;k++){
                let u=-2.901+k*.339,h=.294+.031*((3*k+2*j)%5);
                reading.f(p,u,Y+.17+j*.51+h*.5,.281,.276,h,.286,[0xb47a49,0x629788,cream,0x547897,metal][(j+3*k)%5])
             }
          }
          for(let s of [-1,1])seat(b,l,25.236+s*1.497,-29.609,PI)
       }else workIsland(b,l,25.346,-30.827,0,'',accent);
     }
     }
     for(let l=0;l<=4;l++){
       const Y=l*b.step;
       // Direction band and a small wayfinding map by the lift, attached to its shaft.
       const way=local(b,15.622,-26.743),owner=b.all.find(o=>o.l===l&&o.type==='core'&&abs(o.z-(b.z-29.603))<.03);
       if(owner){
          way.f(owner,-1.683,Y+1.678,.179,.802,1.286,.092,0xffffff,237);
          mapHere(way,owner,-1.683,Y+1.678,.225,.802,1.286,1,150,157+i*121);
          way.f(owner,1.637,Y+1.508,.194,.872,.39,.129,dark);
          flatNumber(way,owner,(l+1)+'F',1.637,Y+1.515,.281,.277)
       }
     }
   }
   for(let i=0;i<high.length;i++){
      const b=high[i],no=5+i;
      for(let l=0;l<=16;l++){
         const Y=l?l*b.step:.039,accent=[0x71958c,0x547a98,0x977a54][(i+l)%3];
         for(let s of [-1,1]){
            for(let j=0;j<3;j++){
               const service=s<0&&j===0&&(l===1||l===3||l===5);
               if(l===0&&j<2)continue;
               workIsland(b,l,-.748+j*8.155,s*6.462,s>0?PI:0,service?'D'+no+' · '+(l+1)+'F 双屏工位':'',accent)
            }
         }
         if(l===0)continue;
         if(l%4===1)printer(b,l,22.859,1.903,-HPI,accent);
         if(l%4===2)teaWall(b,l,22.721,1.671,-HPI,accent);
         if(l===16){
           seat(b,l,-14.857,-8.335,PI+.73,'D'+no+' · 17F 落日长椅',true,0xa26a45);
           for(let k=0;k<2;k++)plant(b,l,-21.841+k*2.219,-9.031,Y,1.583)
         }else if(l%2===0)seat(b,l,-17.538,7.277,PI);
      }
   }
 }
