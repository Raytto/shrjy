   function auditorium(){
     // Stage and three broad risers. Each row has its own floor and seats.
     // The centre aisle is aligned with the opening in the rear glass.
     const x=10.456,z=18.035,q=at(x,z);
     mat(x,22.972,13.843,5.532,0x7f7e7c,48);
     const wall=q.block(0,1.967,0,14.014,3.797,.22,0xbaa381,582);
     q.f(wall,0,1.942,.192,8.391,3.171,.17,0x272323);
     q.f(wall,0,1.94,.303,8.145,2.976,.082,0x121416);
     q.f(wall,0,.451,.355,7.58,.088,.227,0x242324);
     for(let s of [-1,1]){
       q.f(wall,4.468*s,2.488,.176,.334,.909,.329,coal);
       q.f(wall,6.698*s,1.948,.114,.051,3.643,.094,warm,7);
       q.f(wall,5.492*s,3.408,.282,1.644,.055,.552,0xb78346,51)
     }
     const stage=q.block(0,.201,1.186,13.986,.294,2.141,coal,4,'step');
     q.f(stage,0,.348,1.187,13.998,.055,2.158,maple,51,0,0,0,5,1);
     q.f(stage,0,.276,2.262,13.938,.034,.027,brass,5);
     q.round(stage,0,.128,2.433,3.543,.155,.742,maple,51);
     const lectern=q.block(-5.159,.941,1.609,.773,1.175,.581,0x403537,51);
     q.f(lectern,-5.161,1.553,1.617,.889,.096,.687,coal,4,0,-.143);
     q.f(lectern,-5.159,1.209,1.92,.472,.242,.036,0xffffff,577);
     q.f(lectern,-5.265,1.715,1.751,.026,.382,.031,coal,5,0,.366);
     q.f(lectern,-5.263,1.902,1.812,.073,.078,.153,coal,4,0,.356);
     const board=at(15.918,19.035,-.128),e=board.block(0,1.754,0,1.842,1.168,.104,coal);
     board.f(e,0,1.754,.061,1.751,1.068,.036,0xe8ede1);
     for(let s of [-1,1]){
       board.f(e,s*.673,.779,0,.053,.82,.055,coal);
       board.f(e,s*.674,.403,0,.113,.107,.593,coal)
     }
     for(let k=0;k<3;k++){
       const Z=21.813+1.307*k,h=.167*k+.119,row=at(x,Z);
       const step=row.block(0,h*.5+Y,0,13.639,h,1.304,0x53535a,48,'step');
       row.f(step,0,h+Y+.014,0,13.645,.03,1.308,0x686973,48);
       row.f(step,0,h+Y+.035,-.609,1.792,.018,.077,amber,7);
       for(let s of [-1,1])for(let i=0;i<6;i++){
         const X=x+s*(1.332+i*.872),y=h+.062,q=at(X,Z,PI),o=q.host(0,y+.54,0,.689,1.086,.594,coal,'bench');
         q.f(o,0,y+.47,.027,.645,.138,.548,0x272d36);
         q.f(o,0,y+.791,-.214,.647,.614,.154,0x29313c,4,0,-.105);
         q.f(o,0,y+.229,0,.422,.421,.323,0x343b46);
         q.f(o,0,y+.046,0,.597,.081,.504,0x222831,5);
         q.f(o,0,y+.921,-.305,.399,.048,.024,steel);
         if(!i){
           const [px,pz]=q.uv(.789*s,-.032);
           q.stop(o,'bench','D4 · 报告厅第'+(k+1)+'排',y+.798,-.002,1.378,.91,0,{seatY:y+.071,px,pz,py:y})
         }
       }
     }
     const threshold=q.block(0,.151,7.39,1.885,.212,.66,0x525157,48,'step');
     q.f(threshold,0,.268,7.671,1.785,.019,.064,amber,7);
     for(let s of [-1,1]){
       pane(x+s*7.024,21.974,HPI,7.745);
       pane(x+s*4.101,25.894,0,5.818);
       strip(x+s*5.721,22.335,5.989,ivory,HPI)
     }
     const lid=tile(1,x,22.04);
     if(lid){
       for(let j=-3;j<=3;j++)q.f(lid,j*1.621,3.683,4.035,.111,.226,7.604,coal);
       for(let k=0;k<4;k++)q.f(lid,0,3.538,1.022+k*1.961,13.983,.144,.155,coal);
       for(let k=-2;k<=2;k++){
         q.round(lid,k*2.265,3.275,1.775,.265,.38,.265,coal,5,0,.762);
         q.round(lid,k*2.265,3.132,1.648,.214,.043,.214,warm,7,0,.762)
       }
     }
     sign(x,25.892,0,577,2.294,.792,2.966)
   }
