   function train(dir){
      const set=batch(),{box:B,bar:O,lit:L,placard:P,pane:G}=set,mid=dir*6.6;
      const near=mid-dir*1.467,far=mid+dir*1.467;
      B(mid,-.202,0,2.995,.404,55.73,0x7b9099);
      B(mid,-.44,0,2.733,.174,55.71,0x304659);
      B(mid,.006,0,2.821,.014,55.74,0x7d99ac);
      for(let j of [-1,1])B(mid+j*.834,.015,0,.037,.008,55.66,0xacbdc3);
      B(mid,2.774,0,2.98,.358,55.72,white);
      B(mid,2.975,0,2.6,.096,55.42,0x718ea0);
      for(let j of [-1,1]){
         const x=mid+j*.818;
         B(x,2.529,0,.48,.132,55.5,0xaec6d0);
         for(let z of doors){
           L(x,2.446,z,.389,.045,7.8,0xf8fdff);
           B(x-j*.38,2.569,z,.157,.091,7.76,0x506d84);
           B(x-j*.38,2.511,z,.055,.034,7.76,0xb1bec2)
         }
         B(mid+j*1.314,2.52,0,.348,.203,55.48,0xbfd3da);
         B(mid+j*1.345,2.398,0,.302,.049,55.29,0x0069bf)
      }
      for(let z of [-24,-15,-8,0,8,15,24]){
        B(mid,3.059,z,1.68,.195,4.08,0x566472);
        for(let j=0;j<6;j++)B(mid,3.165,z-1.32+j*.49,1.37,.054,.121,0x354a59)
      }
      for(let z of [-25,-21,-11,-5,5,11,21,25]){
        B(mid,-.653,z,2.45,.397,1.13,0x283b49);
        for(let j of sides)O(mid+j*.745,-.513,z,.497,.285,0x1b2c36,0,HPI)
      }
      function windowBay(x,z,w,side){
        B(x,.454,z,.112,.898,w,white);
        B(x,2.335,z,.112,.588,w,white);
        B(x+side*.063,.634,z,.027,.328,w,blue);
        B(x+side*.064,.829,z,.027,.049,w,ice);
        B(x+side*.063,.431,z,.027,.046,w,navy);
        B(x+side*.056,2.53,z,.043,.098,w,blue);
        for(let y of [.932,2.051]){
          B(x,y,z,.121,.146,w,0x13293e);
          B(x-side*.068,y,z,.035,.118,w,steel)
        }
        for(let e of sides){
          B(x,1.489,z+e*(w/2-.089),.122,1.106,.18,0x11293c);
          B(x-side*.064,1.489,z+e*(w/2-.09),.024,1.115,.157,0xc2d4d7)
        }
        G(x,1.493,z,w-.304,1.016,HPI,0x448fb0,glass);
      }
      function pier(x,z,w,side){
        B(x,1.326,z,.116,2.628,w,white);
        B(x+side*.063,.634,z,.027,.328,w,blue);
        B(x+side*.064,.829,z,.027,.049,w,ice);
        B(x+side*.063,.431,z,.027,.046,w,navy);
        B(x+side*.056,2.53,z,.043,.098,w,blue)
      }
      for(let e of sides){
         const x=mid+e*1.467;
         for(let z of doors){
            for(let j of sides){
              windowBay(x,z+2.388*j,2.69,e);
              pier(x,z+3.863*j,.276,e);
              pier(x,z+.966*j,.158,e)
            }
            if(e===dir){
               pier(x,z,1.779,e);
               P('city',x-e*.064,1.512,z,1.31,.878,-e*HPI);
               B(x-e*.076,2.082,z,.051,.054,1.411,blue)
            }else{
               B(x,2.425,z,.121,.39,1.779,white);
               B(x,.031,z,.14,.057,1.807,0x535f6a);
               B(x+e*.066,2.466,z,.043,.134,1.791,blue);
               B(x+e*.089,2.308,z,.017,.144,1.53,navy);
               P('tag',x+e*.085,.635,z+1.842,.677,.298,e*HPI);
               P('line'+dir,x-e*.096,2.32,z,1.92,.307,-e*HPI)
            }
         }
         for(let z of [-12,12]){
            B(x+e*.063,1.32,z,.079,2.561,.235,0x263844);
            for(let j of sides)B(x+e*.099,1.32,z+.074*j,.044,2.58,.029,0x6e878e);
            B(x-e*.111,1.31,z,.215,2.607,.291,0x627f8d);
            B(x-e*.227,1.31,z,.041,2.551,.17,0xaac3cb)
         }
      }
      for(let z of [-12,12]){
         B(mid,.023,z,2.627,.026,.255,0x445b6c);
         B(mid,2.424,z,2.67,.239,.263,0x45657b);
         L(mid,2.295,z,1.54,.035,.076,0x9adaff)
      }
      // Moulded longitudinal seats, luggage brackets and hanging hand straps.
      for(let z of doors){
         for(let side of sides){
           const zz=z+side*2.39;
           B(far-dir*.279,.245,zz,.399,.32,2.543,0x879ba8);
           B(far-dir*.351,.395,zz,.571,.133,2.623,0x445d70);
           B(far-dir*.112,.784,zz,.169,.622,2.61,0xe1ecec);
           for(let k=-2;k<=2;k++){
             const seat=zz+k*.511,c=k===side*2&&(z===0||z===16||z===-16)?0xe6aa41:k%2===0?0x2c99ca:0x258bc1;
             B(far-dir*.356,.489,seat,.581,.119,.498,c);
             B(far-dir*.186,.747,seat,.103,.53,.498,c,0,0,-dir*.125);
             B(far-dir*.638,.462,seat,.037,.065,.481,0x74bfdd)
           }
           for(let end of sides){
             O(far-dir*.637,1.247,zz+end*1.333,.043,2.394,0xc0cccf);
             O(far-dir*.357,.739,zz+end*1.333,.046,.578,steel,0,HPI)
           }
           B(near+dir*.119,.524,zz,.11,.894,2.635,0xe3ebe9);
           B(near+dir*.183,.94,zz,.044,.059,2.627,0x54aad0);
           O(near+dir*.228,1.238,z+1.126*side,.051,2.368,steel)
         }
         B(mid,2.575,z,.536,.065,5.96,0x879fac);
         for(let j=-3;j<=3;j++)B(mid,2.539,z+j*.691,.471,.025,.049,0x415d6b);
         O(mid+dir*.584,2.145,z,.052,7.985,0xdcbf52,HPI);
         O(mid-dir*.806,2.149,z,.048,7.985,0xd0dfe1,HPI);
         for(let j of [-3,-2,-1.08,1.08,2,3]){
           const xx=mid+dir*.584,zz=z+j;
           B(xx,2.036,zz,.034,.202,.059,0x1b5e99);
           O(xx,1.91,zz-.056,.029,.157,0x0184cc,.72);
           O(xx,1.91,zz+.056,.029,.157,0x0184cc,-.72);
           O(xx,1.858,zz,.028,.198,0x0184cc,HPI);
           if(abs(j)===2)O(xx,2.351,zz,.044,.42,steel)
         }
         P('line'+dir,far-dir*.082,2.228,z,2.091,.311,-dir*HPI)
      }
      for(let e of sides){
         const z=e*27.84;
         B(mid,1.297,z,2.895,2.655,.166,white);
         B(mid,1.726,z+e*.112,2.654,1.482,.085,0x112d42);
         B(mid,1.638,z+e*.168,2.397,.971,.044,0x153e5b);
         B(mid,1.638,z+e*.193,.068,.987,.026,0x082638);
         B(mid,.596,z+e*.129,2.785,.736,.152,blue);
         B(mid,.047,z+e*.097,2.712,.342,.142,0x243849);
         B(mid,-.275,z+e*.188,.747,.245,.295,0x172637);
         B(mid,.728,z+e*.212,1.263,.072,.064,ice);
         P('front'+dir,mid,2.287,z+e*.174,1.628,.276,e===1?0:PI);
         P('station',mid,1.526,z-e*.102,1.76,.335,e===1?PI:0);
         for(let j of sides){
           B(mid+j*1.12,.63,z+e*.199,.441,.311,.063,0x142b40);
           L(mid+j*1.12,.678,z+e*.241,.332,.112,.057,e===dir?0xf7ffff:0xff3b42);
           L(mid+j*1.11,.547,z+e*.241,.264,.048,.057,e===dir?0x92eeff:0xd32836)
         }
      }
      const move=[];
      for(let e of sides){
         const a=batch(set.root);
         for(let z of doors){
           const x=near-dir*.087,zz=z+e*.445;
           a.box(x,.426,zz,.063,.866,.886,0xd9e8ea);
           a.box(x,2.064,zz,.063,.346,.886,0xd9e8ea);
           a.box(x-dir*.034,.636,zz,.017,.334,.886,blue);
           a.box(x-dir*.037,.83,zz,.019,.042,.886,ice);
           a.box(x,.071,zz,.079,.132,.885,0x778f99);
           a.box(x,1.107,z+e*.025,.077,2.214,.044,0x192b37);
           a.box(x+dir*.044,1.147,z+e*.046,.01,2.023,.042,yellow);
           for(let j of sides)a.box(x,1.375,zz+j*.397,.072,1.053,.101,0x526674);
           a.box(x,.878,zz,.071,.091,.812,0x273e4b);
           a.box(x,1.856,zz,.071,.086,.805,0x273e4b);
           a.pane(x,1.38,zz,.738,.98,HPI,0x3c92b7,glass);
           a.box(x,1.099,zz,.082,.028,.719,0xfcb343)
         }
         move.push({root:a.finish(),e})
      }
      const lamps=[];
      for(let state of [0,1]){
         const a=batch(set.root);
         for(let z of doors)a.lit(near-dir*.109,2.312,z,.047,.081,.65,state?0x29eb9c:0xffad4a);
         lamps.push(a.finish())
      }
      units.push({root:set.finish(),dir,move,lamps})
   }
