   const station=batch(),{box:B,bar:O,lit:L,placard:P,pane:G}=station;
   const gateSides=[];
   B(0,-.456,0,10,.91,66,0xbdc8cf);
   // A real stair well, open through the back wall and ceiling. The
   // original train, platform and last pair of doors stay in place.
   B(0,5.6,4.5,19,.2,59,0x223442);
   B(0,5.23,4,1.49,.13,58,0xaabcc8);
   for(const d of sides)B(d*5.75,5.6,-29.5,7.5,.2,9,0x223442);
   for(let z=-32;z<=32;z+=.55){
     if(z< -25)for(const d of sides)B(d*3.67,5.25,z,3.41,.31,.148,0xc6d4da);
     else{
       B(0,5.29,z,10.72,.31,.148,0xc6d4da);
       B(0,5.12,z,10.72,.057,.151,0xe3e8e4)
     }
   }
   for(let z=-31;z<=31;z+=4){
     if(z< -25)continue;
     B(0,5.06,z,1.33,.18,.07,0x253746);
     for(let x of [-.39,-.26,-.13,0,.13,.26,.39])B(x,5.05,z+1.76,.057,.078,2.41,0x1b3547)
   }
   for(let d of sides){
     for(let x of [1.36,3.65]){
       B(d*x,5.09,x<2?4:0,.54,.29,x<2?58:66,0x365468);
       B(d*x,4.926,x<2?4:0,.48,.067,x<2?58:66,silver);
       for(let z=-30;z<=30;z+=4){
         if(x<2&&z< -23)continue;
         L(d*x,4.876,z,.364,.047,3.86,0xe7fbff);
         L(d*x,4.862,z,.241,.071,3.78,0xffffff)
       }
     }
     B(d*4.66,4.74,0,.69,.47,66,white);B(d*4.36,4.48,0,.048,.1,66,blue);
     L(d*4.43,4.414,0,.15,.052,66,0x91edff);
     B(d*4.81,3.83,0,.4,1.19,66,0xb6c4c9);
     B(d*4.6,3.81,0,.04,.571,66,0xe8f2f1);
     B(d*4.6,4.2,0,.052,.146,66,blue);
     B(d*4.6,3.36,0,.052,.115,66,navy);
     B(d*4.81,3.09,0,.304,.35,66,0x132634);
     L(d*4.581,3.24,0,.047,.042,66,0x81dfff);
     B(d*9.15,2.03,0,.25,6.94,67,0x536975);
     B(d*9,1.52,0,.092,2.67,65,0xd4e6e9);
     B(d*8.919,2.74,0,.054,.18,65,blue);
     B(d*8.917,.29,0,.054,.12,65,navy);
     B(d*6.79,-1.38,0,3.7,.36,69,0x293b47);
     for(let side of sides){
       B(d*6.6+side*.752,-.881,0,.122,.21,480,0x52626d);
       B(d*6.6+side*.752,-.765,0,.138,.044,480,steel);
       for(let j of [0,1,2])B(d*8.84,-.71+j*.122,0,.085,.062,478,j===1?0x9b622e:0x29394a)
     }
     for(let z=-80;z<=80;z+=.9)B(d*6.6,-1.104,z,2.52,.198,.224,0x404856);
     for(let end of sides){
       const z=end*136;
       B(d*8.77,1.3,z,.27,5.85,206,0x1d3341);
       B(d*4.49,1.22,z,.46,6.44,206,0x162837);
       B(d*6.64,3.96,z,4.63,.27,206,0x1c2d39);
       B(d*6.64,-1.31,z,4.63,.27,206,0x17252d);
       for(let j=33;j<236;j+=4){
         B(d*8.57,1.22,end*j,.164,5.45,.242,0x31444e);
         B(d*4.77,1.22,end*j,.11,5.45,.242,0x2c424d);
         B(d*6.64,3.71,end*j,4.22,.19,.242,0x364751);
         L(d*8.46,1.47,end*j+1,.064,.127,.77,j%12===1?0x59aefa:0xeaffff);
         if(j%12===1)L(d*4.843,1.8,end*j,.082,.121,.54,0x76daff)
       }
     }
     // Tactile tiles, safety strips and queue arrows.
     B(d*4.98,-.057,0,.106,.128,66,0x434d51);
     B(d*4.74,.008,0,.126,.015,66,0xffbc35);
     B(d*4.233,.008,0,.342,.021,65.1,0xeeb544);
     for(let s of [-1,0,1])B(d*4.233+s*.091,.021,0,.038,.012,65.1,0xffd164);
     for(let z=-32;z<=32;z+=.635)B(d*4.233,.024,z,.34,.008,.016,0x997829);
     for(let z of columns){
       const x=d*2.36;
       B(x,2.524,z,.61,5.048,.61,white);
       B(x,.144,z,.66,.287,.66,0x344c60);B(x,.302,z,.659,.046,.659,steel);
       B(x,4.63,z,.758,.65,.758,navy);
       B(x,4.301,z,.75,.056,.75,ice);B(x,4.175,z,.64,.167,.64,blue);
       for(let y of [.9,3.56,3.97])B(x,y,z,.627,.026,.625,steel);
       for(let turn of [0,HPI,PI,-HPI])P('name',x+.313*sin(turn),2.31,z+.313*cos(turn),.528,1.883,turn);
       for(let side of sides)B(x+side*.289,2.24,z,.039,3.815,.621,0x8ca4b2);
       P('station',d*4.567,3.816,z,3.29,.616,-d*HPI);
       P('city',d*8.895,1.523,z,3.08,2.05,-d*HPI);
       B(d*4.849,1.453,z,.104,2.9,.231,0x293f4c);
       B(d*4.849,.363,z,.098,.656,5.467,0x6d8490);
       G(d*4.84,1.76,z,5.46,2.35,HPI,0x85bdd3,mist);
       B(d*4.847,2.82,z,.116,.181,5.42,steel);
       B(d*4.835,.693,z,.098,.132,5.52,blue);
       B(d*4.835,.773,z,.108,.044,5.52,ice);
       B(d*4.835,1.299,z,.075,.042,5.52,0xbddbe6)
     }
     for(let z of [-10.25,10.25]){
        const x=d*3.51;
        B(x,3.38,z,1.62,.849,.144,0x071826);
        B(x,3.809,z,1.61,.093,.162,0x243c4b);
        for(let u of sides){
          B(x+u*.462,4.283,z,.049,.935,.056,0x3b5566);
          P('monitor'+d,x,3.378,z+.077*u,1.547,.774,u<0?PI:0)
        }
     }
     for(let z of doors){
       const x=d*4.843,a=-d*HPI;
       P('go'+d,d*4.544,3.79,z,3.46,.648,a);
       P('station',d*8.882,1.61,z,3.72,.698,a);
       B(x,2.744,z,.147,.446,2.77,0x172938);
       B(x,2.455,z,.147,.137,2.78,steel);P('note',x-.091*d,2.74,z,1.69,.258,a);
       for(let e of sides){
         B(x,1.299,z+e*1.274,.144,2.57,.122,0x415867);
         B(x,1.299,z+e*1.343,.115,2.57,.077,0xa6bbc1);
         B(x,1.443,z+e*1.265,.154,.137,.115,yellow);
         const zz=z+e*1.28;
         B(d*3.62,.017,zz,.765,.014,.083,blue);
         for(let j of sides)B(d*3.855,.017,zz+j*.103,.309,.016,.081,blue,j*d*.71)
       }
       B(d*3.59,.017,z,.796,.018,.107,0x198575);
       for(let j of sides)B(d*3.27,.017,z+j*.111,.321,.016,.084,0x198575,-j*d*.73)
     }
     for(let end of sides){
       B(d*4.85,1.516,end*29.252,.092,2.876,7.5,0x607685);
       P('city',d*4.794,1.696,end*29.252,2.98,1.99,-d*HPI);
       B(d*4.782,3.022,end*29.25,.183,.093,7.5,steel)
     }
     const slide=[];
     for(let e of sides){
       const a=batch();
       for(let z of doors){
         const x=d*4.768,zz=z+e*.604;
         a.pane(x,1.334,zz,1.169,2.15,HPI,0x9ecadb,mist);
         a.box(x,.174,zz,.072,.349,1.205,0x607a89);
         a.box(x,.335,zz,.082,.084,1.205,blue);
         a.box(x,2.346,zz,.075,.085,1.205,0x304c5f);
         a.box(x,1.19,z+e*.025,.081,2.422,.042,0x2e424f);
         a.box(x,1.218,z+e*1.17,.08,2.411,.068,steel);
         a.box(x,1.154,zz,.052,.044,1.205,0xeeb134)
       }
       slide.push({root:a.finish(),e})
     }
     gateSides.push({dir:d,slide})
   }
   // The second descent spans 4.95 m. A one-metre landing between the
   // flights joins 33 treads, with parallel handrails on both sides.
   B(0,1.2,-26.83333,3.67,2.4,1.006,0x98aab3);
   for(const [start,base,n] of [[21,0,16],[27+1/3,2.4,17]]){
     const width=n/3,mid=-start-width*.5,high=base+n*.075,len=hypot(width,n*.15);
     for(let j=0;j<n;j++){
       const H=base+(j+1)*.15,z=-start-(j+.5)/3;
       B(0,H*.5,z,3.65,H,1/3+.003,0x98aab3);
       B(0,H+.007,z+.123,3.65,.016,.057,0xe9e6cb)
     }
     for(const d of sides){
       B(d*1.848,high+.397,mid,.119,.847,len+.036,silver,0,.423);
       B(d*1.848,high+.998,mid,.102,.102,len+.042,steel,0,.423);
       B(d*1.848,high+.918,mid,.119,.044,len+.049,0x71ddff,0,.423,0,light);
       for(let j=0;j<7;j++)O(d*1.848,base+.5+width*j*.075,-start-width*j/6,.07,1.106,steel)
     }
   }
   for(const d of sides){
     B(d*1.848,2.81,-26.83333,.119,.847,1.016,silver);
     B(d*1.848,3.398,-26.83333,.102,.102,1.048,steel);
     B(d*1.848,3.318,-26.83333,.119,.044,1.06,0x71ddff,0,0,0,light)
   }
   B(0,2.59,33,9.95,5.27,.121,0x7e99a8);
   P('city',0,2.15,32.916,5.14,3.43,PI);
   for(const d of sides){
     B(d*3.45,2.59,-33,3.08,5.27,.121,0x7e99a8);
     B(d*1.939,6.818,-29.35,.125,4.992,8.83,white);
     B(d*1.77,6.645,-29.21,.126,.096,9.597,ice,0,.388,0,light)
   }
   B(0,7.191,-29.21,3.9,.194,9.61,0x708798,0,.388);
   for(let z=-32.8;z< -24.83;z+=.46)B(0,7.051-(z+29.21)*.409,z,3.74,.146,.12,white);
   for(let z of [-15,0,15]){
      for(let x of [-1.36,1.36])B(x,4.585,z,.053,1.05,.058,0x334a59);
      B(0,3.788,z,3.79,.83,.154,ink);
      P('welcome',0,3.786,z-.081,3.713,.717,PI);P('exit',0,3.786,z+.081,3.713,.717,0)
   }
   station.finish();
