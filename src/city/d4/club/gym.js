   function gym(){
     const lime=0xc0ea63,blue=0x4683aa;
     // The north wing belongs to the office. Enter from either internal
     // corridor, never by opening a hole in the street or courtyard facade.
     const doorZ=-23.389,left=-13.784,clear=3.06;
     const glassRun=(a,b)=>pane(left,(a+b)*.5,HPI,b-a);
     glassRun(-33.5935,doorZ-clear*.5);
     glassRun(doorZ+clear*.5,-18.1125);
     const door=sign(left,doorZ,-HPI,563,2.93,.738,2.94);
     for(let k of [-1,1]){
       hall.f(door,left,1.349,doorZ+k*1.541,.144,2.607,.093,coal,5);
       hall.f(door,left-.08,1.196,doorZ+k*1.541,.029,.576,.094,lime,7)
     }
     // A double-faced blade and matching lime inlay lead from the arcade.
     sign(-15.551,-4.745,0,563,2.442,.594,2.881);
     for(const z of [-5.91,-12.31,-18.642,-22.18]){
       const o=tile(0,-15.887,z);
       if(o)for(const s of [-1,1])hall.f(o,-15.887+s*.146,.086,z,.353,.01,.077,lime,4,-s*.542)
     }
     mat(-14.064,doorZ,.173,2.964,lime,4,.086);
     pane(-3.768,-29.214,HPI,8.768);
     pane(-3.768,-20.026,HPI,3.812);
     sign(-3.77,-23.389,HPI,563,2.656,.868);
     const q=at(-8.812,-33.482);
     const wall=q.block(0,1.842,0,9.887,3.569,.223,0x26343f);
     q.f(wall,0,2.15,.128,5.318,2.157,.061,0xffffff,581);
     for(let s of [-1,1])for(let j=0;j<3;j++)q.f(wall,(3.572+j*.406)*s,2.065,.123,.131,2.68,.046,lime,4,0,0,-.274);
     mat(-8.766,-25.979,9.858,15.372,0x47525a,48);
     for(let s of [-1,1]){
       strip(-8.751+s*2.859,-26.19,13.379,0xdcf6ff,HPI);
       hall.f(wall,-8.746+s*4.641,.074,-25.965,.06,.011,15.172,lime)
     }
     for(let z of [-31.429,-24.64,-20.39])strip(-8.708,z,6.453,ivory);
     for(let i=0;i<5;i++){
       const d=at(-12.341+i*1.798,-30.911),o=d.host(0,.783,0,1.017,1.456,2.291,coal);
       d.f(o,0,.213,0,.982,.264,2.238,coal);
       d.f(o,0,.361,0,.807,.054,2.214,0x384149);
       d.f(o,0,.411,-.939,.97,.158,.374,steel,5);
       for(let k=0;k<6;k++)d.f(o,0,.392,.131+k*.151,.62,.008,.019,0x828c91);
       for(let s of [-1,1]){
         d.f(o,.464*s,.349,.144,.089,.181,1.944,steel,5);
         d.f(o,.447*s,.864,-.713,.079,1.201,.102,steel,5,0,-.176);
         d.f(o,.441*s,1.281,-.457,.082,.079,.677,coal);
         d.f(o,.444*s,1.287,-.19,.094,.089,.123,lime)
       }
       d.f(o,0,1.491,-.819,.934,.478,.161,coal,4,0,-.241);
       d.f(o,0,1.512,-.728,.582,.286,.041,0x0f3147,4,0,-.241);
       for(let j=-1;j<=1;j++)d.f(o,j*.174,1.518,-.7,.129,.037,.017,j?lime:0x51eaff,7,0,-.241);
       d.stop(o,'tread','D4 · 跑步机',.71,.78,1.82,1.02,0,{py:Y,deck:.392})
     }
     // Flywheels, saddle stems, handlebars and cranks.
     for(let i=0;i<3;i++){
       const d=at(-11.921+i*1.589,-26.827),o=d.host(0,.728,0,.817,1.296,1.53,coal);
       for(let s of [-1,1])d.f(o,0,.138,s*.616,.873,.107,.153,coal);
       d.f(o,0,.181,0,.15,.141,1.36,steel,5);
       d.round(o,0,.528,-.371,.689,.143,.687,coal,5,0,0,HPI);
       d.round(o,0,.528,-.371,.491,.154,.492,i===1?blue:lime,4,0,0,HPI);
       d.f(o,0,.711,-.563,.102,1.19,.12,steel,5,0,.281);
       d.f(o,0,.773,.236,.091,.895,.09,steel,5,0,.271);
       d.f(o,0,.618,-.064,.133,.138,1.047,coal,4,0,.502);
       d.f(o,0,1.17,.362,.314,.088,.39,coal);
       d.f(o,0,1.33,-.417,.667,.085,.105,coal);
       for(let s of [-1,1]){
         d.f(o,s*.291,1.338,-.344,.073,.07,.319,coal);
         d.f(o,s*.163,.506+s*.125,.116,.247,.051,.088,coal)
       }
       d.stop(o,'spin','D4 · 动感单车',.96,.37,1.78,1.01,0,{py:Y})
     }
     // Free-weight stand. The three colour bands indicate the rows.
     const rack=at(-4.922,-27.334,-HPI),o=rack.host(0,.726,0,3.559,1.338,.761,steel);
     for(let s of [-1,1])rack.f(o,s*1.665,.718,0,.088,1.342,.662,coal,5);
     for(let k=0;k<3;k++){
       const y=.314+k*.403;
       rack.f(o,0,y,0,3.417,.066,.67,steel,5);
       for(let j=-2;j<=2;j++){
         const x=j*.625,c=[blue,lime,0xcc6246][k];
         rack.round(o,x,y+.153,.103,.071,.471,.071,steel,5,0,0,HPI);
         for(let s of [-1,1])rack.round(o,x+s*.189,y+.153,.103,.247,.106,.247,c,4,0,0,HPI)
       }
     }
     for(let j=-1;j<=1;j++)rack.stop(o,'curl','D4 · 哑铃',.93,.39,1.79,1.05,j*1.12,{py:Y});
     for(let i=0;i<3;i++){
       const x=-11.991+i*1.842,q=at(x,-20.968);
       mat(x,-20.968,1.08,2.98,[0x638cb1,0x498978,0x775a91][i],4,.079);
       const t=q.host(0,.333,-1.184,.583,.581,.582,lime,'trim');
       const [X,Z]=q.uv(0,-1.184);
       form(t,X,.407,Z,.718,.708,.713,[lime,0x8e63a7,blue][i],4,0,0,0,1,1,1,greens);
       const floor=tile(0,x,-20.968);
       if(floor)q.stop(floor,'yoga','D4 · 瑜伽垫',.14,0,1.95,1.26,0,{py:Y,deck:.086})
     }
     seat(b,0,-5.518,-18.79,PI,'D4 · 健身休息凳',false,0x344853);
     boxGarden(-12.144,-18.569,2.563);
     plant(b,0,-4.481,-21.226,.063,1.419)
   }
