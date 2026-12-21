// Glass street canopy, intermediate landing, ticket hall, inspection point,
// and the opening over the existing north stair. Positive z leads inward.
const ticketHall=(()=>{
 const hall=batch(),{box:b,lit:l,pane:g,placard:p,bar:o}=hall;
 const deck=2.85,streetY=6.75,dark=0x203242,edge=0x758c98,oak=0xbb8856;
 const cream=0xf1e8d8,frost=0xdaf6fb,night=0x0c1d2a,green=0x45f3aa;
 function sign(id,cn,en,accent=sky,arrow='↓'){
   label(id,1024,192);
   const a=board(id,dk);
   a.rect(0,0,1024,9,accent);a.rect(174,34,2,126,'#446078');
   a.text(arrow,89,102,123,accent,143);
   a.text(cn,222,76,76,wh,765,'left');
   a.text(en,225,147,34,'#a8d6e7',762,'left')
 }
 sign('check','安全检查','Security Check',sky,'↑');
 sign('tickets','自助售票','Tickets',sky,'票');
 sign('service','服务中心','Customer Service',yl,'i');
 sign('fare','进站验票','Tap In',sky,'↑');
 sign('island','站台 · 1 号线','Platform   /   Line 1',sky,'↘');
 sign('wayOut','出站验票','Tap Out',yl,'↑');
 sign('street','出站上楼','To Street Level',yl,'↗');
 function overhead(z,h,w,front,back){
   const y=deck+h;
   b(0,y,z,w+.13,w*.188+.106,.16,dark);
   p(front,0,y,z-.086,w,w*.188,PI);p(back,0,y,z+.086,w,w*.188,0);
   for(const d of sides)b(d*w*.365,(y+7.22)/2,z,.045,max(.04,7.22-y),.052,dark)
 }
 // Screen: the positions relate to the green touch target on the fascia.
 label('payment',512,368);
 const ui=board('payment','#d8e9ec');
 ui.rect(0,0,512,58,bl);ui.text('成都地铁   ·   自助购票',252,29,30);
 for(let j=0;j<4;j++){
   const t=['#2680c7','#e98b32','#34a77c','#955d9a'][j];
   ui.rect(31+j*76,87,10,194,t);ui.rect(31+j*76,83+j*52,279-j*76,10,t);
   for(let k=0;k<5;k++)ui.dot(36+j*76,88+47*k,7,t)
 }
 ui.rect(350,88,139,94,'#0070b5');ui.rect(350,200,139,94,'#198766');
 ui.text('单程票',420,135,34);ui.text('查询',420,247,34);
 ui.rect(0,315,512,53,dk);ui.text('选择目的地     /     DESTINATION',256,343,21);
 // Street-level landing, under the blue canopy. Leave the front open:
 // the real street is drawn through it when the player turns around.
 b(0,streetY-.14,-67.887,5.32,.28,1.774,0xa1b0b4);
 b(0,streetY+.012,-67.35,4.93,.026,.39,yellow);
 for(let x=-2.3;x<2.39;x+=.16)b(x,streetY+.036,-67.36,.07,.018,.27,0xf7d46a);
 for(const d of sides){
   b(2.62*d,6.37,-61.78,.24,7.0,10.48,0xd4dfdf);
   b(2.48*d,7.987,-65.4,.062,.218,3.38,blue);
   b(2.48*d,7.099,-62.6,.062,.218,2.38,blue);
   b(2.48*d,5.889,-59.02,.062,.218,4.83,blue);
   b(2.48*d,4.73,-57.05,.062,.18,.96,blue);
   for(let z=-66.54;z< -56.54;z+=1.19)b(d*2.489,6.3,z,.034,6.9,.025,0x92a5ad);
   p('line1',d*2.437,6.59,-61.95,3.35,.625,-d*HPI);
   p('city',d*2.426,5.17,-58.18,2.52,1.68,-d*HPI)
 }
 b(0,10.02,-64.82,5.31,.23,7.43,dark);
 b(0,9.01,-58.887,5.37,.23,5.13,edge);
 b(0,9.41,-61.4,5.41,1.31,.107,steel);
 for(let z=-68.32;z<=-56.78;z+=.55)b(0,z< -61.36?9.85:8.837,z,5.39,.131,.205,silver);
 for(const d of sides){
   l(d*1.483,9.7,-64.84,.22,.071,7.12,0xdfffff);
   l(d*1.482,8.72,-58.98,.22,.072,4.77,0xdfffff)
 }
 const header=batch(hall.root);
 header.box(0,9.379,-68.04,4.37,1.016,.14,dark);
 header.placard('exit',0,9.354,-67.962,4.18,.785,0);
 header.placard('welcome',0,9.354,-68.12,4.18,.785,PI);
 header.finish();
 b(0,4.665,-61.8,5.12,.27,1.31,0xb3c5cd);
 for(const [z0,y0] of [[-67,streetY],[-61.15,4.8]]){
   for(let k=0;k<13;k++){
     const y=y0-(k+1)*.15,z=z0+(k+.5)*.35;
     b(0,y-.094,z,5.15,.188,.354,0x9fb1ba);
     b(0,y+.008,z+.134,5.15,.018,.063,cream)
   }
   for(const d of sides){
     const x=2.284*d;
     b(x,y0-.043,z0+2.275,.096,.096,5.017,dark,0,.405);
     b(x,y0-.147,z0+2.275,.062,.046,5.017,0x61d9f4,0,.405,0,light);
     b(d*2.395,y0-.591,z0+2.275,.083,.689,5.027,steel,0,.405);
     for(let j=0;j<5;j++)o(x,y0+.41-.45*j,z0+.075+j*1.05,.051,1.061,edge)
   }
 }
 for(const d of sides)b(2.284*d,5.731,-61.8,.096,.096,1.356,dark);
 // Polished B1 hall, with an open well at either end and a slatted ceiling.
 b(0,deck-.18,-44.8,14.59,.36,23.628,0xbfcdd3);
 b(0,7.471,-44.84,14.66,.24,23.85,dark);
 for(const d of sides){
   const x=7.17*d;
   b(x,5.053,-44.8,.27,4.51,23.78,0xc9d5d8);
   b(x*.984,3.055,-44.8,.135,.41,23.79,0x576b7b);
   b(x*.984,5.965,-44.8,.135,.194,23.79,blue);
   b(x*.98,6.91,-44.8,.14,.717,23.79,0x496474);
   for(let j=0;j<19;j++)b(d*7.024,4.606,-56.49+j*1.29,.043,2.792,.021,0x90a2ab);
   b(d*4.843,5.11,-56.546,4.598,4.57,.127,white);
   b(d*4.536,5.087,-33.059,5.32,4.55,.13,0xc2d3da);
   b(d*4.492,3.11,-33.15,5.215,.47,.051,edge);
   p('city',d*4.518,4.975,-33.139,3.67,2.446,PI);
   p('line1',d*4.855,4.94,-56.461,3.831,.72,0);
   for(let h=0;h<2;h++){
     const X=d*(h?5.53:1.51);
     b(X,7.158,-44.86,.36,.26,23.34,night);
     for(let k=0;k<6;k++)l(X,7.043,-54.58+3.899*k,.259,.1,3.78,0xf9ffff)
   }
   // Warm timber ribs flank the ticketing hall. Wayfinding uses the same
   // blue and amber bands as the lower island and the street entrance.
   for(let u=0;u<9;u++)b(d*(2.48+u*.253),7.151,-44.78,.096,.29,23.38,u%3?oak:0xcc9864);
   for(const z of [-45.9,-34.81]){
     const X=d*4.87;
     b(X,5.11,z,.556,4.49,.56,white);b(X,3.08,z,.601,.49,.601,edge);
     for(const y of [3.346,5.9,6.918])b(X,y,z,.591,.128,.59,blue);
     for(const yaw of [0,PI,HPI,-HPI])p('name',X+.286*sin(yaw),4.64,z+.286*cos(yaw),.475,1.545,yaw)
   }
   for(const z of [-55.1,-46.36,-34.7])p('station',d*7.006,5.531,z,2.75,.517,-d*HPI);
   // Tactile runs leave the wide central gate clear and meet the stair.
   b(d*1.058,deck+.016,-44.83,.303,.022,22.95,0xe3ae41);
   for(let u=-1;u<=1;u++)b(d*1.058+u*.079,deck+.031,-44.83,.037,.014,22.96,yellow);
   for(let z=-56.2;z< -33.44;z+=.8)b(d*1.058,deck+.039,z,.308,.012,.016,0xba8227)
 }
 b(0,8.24,-56.51,5.23,1.89,.15,white);
 b(0,7.088,-33.125,3.81,.637,.164,silver);
 for(let z=-56.2;z< -33.21;z+=.63)b(0,7.27,z,14.19,.17,.17,white);
 for(const z of [-55.68,-33.65])b(0,deck+.029,z,3.14,.028,.363,yellow);
 overhead(-54.68,3.06,4.34,'check','street');
 overhead(-45.467,3.015,4.06,'fare','exit');
 overhead(-40.471,3.059,4.05,'island','wayOut');
 overhead(-34.571,3.05,3.516,'island','exit');
 // Inspection arches and belts. Position the rollers and scan window at
 // real hand height and leave the walking channel independent of the props.
 for(const d of sides){
   for(const x of [1.766,3.763,5.335]){
     b(d*x,4.051,-52.4,.213,2.402,.617,edge);
     b(d*x,4.061,-52.721,.144,2.233,.025,dark);
     for(let j=0;j<11;j++)l(d*x,3.187+j*.173,-52.744,.046,.11,.021,j<9?green:0xffbb40)
   }
   b(4.56*d,5.272,-52.4,1.782,.272,.64,white);
   b(6.206*d,3.454,-52.397,1.58,1.182,.161,silver);
   g(6.206*d,4.71,-52.38,1.58,1.56,0);
   b(d*2.772,3.218,-52.4,1.43,.706,2.777,0x52697a);
   b(d*2.772,3.569,-52.4,1.291,.168,3.231,dark);
   for(let j=-8;j<=8;j++)b(d*2.772,3.687,-52.4+j*.181,1.189,.05,.105,steel);
   for(const u of sides)b(d*2.772+u*.623,3.732,-52.4,.078,.175,3.235,white);
   b(d*2.772,4.189,-52.33,1.38,1.144,1.13,0xd8e3df);
   b(d*2.772,4.741,-52.33,1.393,.229,1.196,blue);
   for(const end of sides){
     b(d*2.772,4.141,-52.33+end*.576,1.065,.884,.072,night);
     for(let i=-4;i<=4;i++)b(d*2.772+i*.115,4.216,-52.33+end*.622,.097,.714,.027,0x283344)
   }
   l(d*2.42,4.959,-52.639,.16,.209,.16,0x38d99c);
   b(d*2.967,3.221,-53.811,.607,.481,.088,edge);
   b(d*2.79,3.865,-53.621,.585,.345,.441,d>0?0x36556a:0xb77a3f);
   b(d*2.79,4.086,-53.63,.179,.073,.085,night);
   // Self-service ticket machines either side of the passage.
   for(let j=-1;j<=1;j++){
     const z=-48.78+j*.981;
     b(d*6.552,3.893,z,1.19,2.092,.944,steel);
     b(d*6.542,5.022,z,1.21,.211,.961,blue);
     b(d*5.963,3.003,z,.18,.289,.9,dark);
     b(d*5.932,4.33,z,.093,.781,.906,dark);
     p('payment',d*5.876,4.329,z,.756,.539,-d*HPI);
     b(d*5.872,3.909,z,.21,.075,.902,0x364b5c);
     b(d*5.839,3.946,z+.218,.147,.09,.234,0x354957);
     l(d*5.802,4.003,z+.218,.072,.025,.169,green);
     b(d*5.941,3.525,z,.112,.157,.424,night);
     b(d*5.911,3.423,z,.175,.042,.515,white);
     b(d*5.921,3.742,z-.122,.091,.043,.326,night)
   }
   b(d*6.486,5.441,-48.782,1.292,.555,3.064,dark);
   p('tickets',d*5.831,5.431,-48.782,2.86,.496,-d*HPI)
 }
 b(0,5.272,-52.4,3.66,.272,.64,white);
 b(0,5.299,-52.733,3.47,.159,.047,dark);
 for(const d of sides)l(.955*d,5.306,-52.763,1.389,.064,.023,green);
 // A glazed customer-service window and a bank of waiting seats.
 b(-5.887,3.383,-37.379,2.193,1.09,3.289,blue);
 b(-5.88,3.941,-37.379,2.358,.126,3.413,silver);
 b(-5.823,5.58,-37.379,2.362,.626,3.428,dark);
 p('service',-4.63,5.58,-37.379,3.114,.552,HPI);
 g(-4.86,4.689,-37.379,3.292,1.309,HPI);
 for(const end of sides){
   b(-4.86,4.693,-37.379+end*1.625,.106,1.375,.116,steel);
   g(-5.881,4.689,-37.379+end*1.625,2.04,1.31,0)
 }
 b(-5.27,4.285,-36.987,.168,.454,.743,night);
 for(let i=-2;i<=2;i++){
   const z=-37.34+i*.577;
   b(6.483,3.285,z,.601,.132,.552,steel);b(6.785,3.483,z,.097,.486,.552,steel,0,0,-.19);
   b(6.464,3.071,z,.121,.482,.125,edge)
 }
 const paper=batch(hall.root);
 paper.box(0,0,0,.154,.009,.094,0xffefd5);
 paper.box(0,.005,.029,.144,.002,.012,0x1167b8);
 paper.box(-.032,.005,-.013,.047,.002,.033,0x132a41);
 paper.finish();paper.root.visible=false;
 const wings=[];
 for(const d of sides){
   for(const x of [1.865,3.318,4.775]){
     const X=d*x;
     b(X,3.347,-42.8,.342,.991,1.853,steel);
     b(X,3.022,-42.8,.365,.341,1.859,edge);
     b(X,3.825,-42.8,.358,.187,1.921,dark);
     for(const e of sides){
       const z=-42.8+e*.86;
       b(X,3.959,z,.358,.168,.265,edge,0,-e*.251);
       l(X,3.956,z+e*.153,.202,.083,.034,green);
       b(X,3.442,z+e*.085,.247,.244,.043,night);
       for(const w of sides)b(X+w*.036,3.462,z+e*.12,.117,.035,.018,green,0,0,w*-.673,light);
       b(X,3.951,z-e*.249,.211,.047,.242,0x102a40);
       l(X,3.978,z-e*.249,.133,.019,.153,0x36b4d3)
     }
   }
   b(d*6.006,3.139,-42.8,2.147,.579,.123,steel);
   g(d*6.006,3.923,-42.8,2.142,1.31,0,0x6bbcca);
   b(d*6.006,4.51,-42.8,2.147,.091,.143,dark)
 }
 for(const [lane,x,w] of [[0,-4.05,.59],[1,-2.58,.565],[2,0,1.706],[3,2.58,.565],[4,4.05,.59]]){
   for(const d of sides){
     const part=batch(hall.root),width=w-.029;
     part.box(d*width*.5,3.53,0,width,.63,.048,0x4aa0bc);
     part.box(d*width*.5,3.831,0,width,.061,.062,0xcaebf0);
     part.box(d*width*.5,3.52,0,width,.066,.06,0xf9c057);
     const root=part.finish();root.position.set(x-d*w,0,-42.8);
     wings.push({lane,root})
   }
 }
 // Keep the hall slab above the existing tunnel roof (4.44 m).
 hall.finish();hall.root.position.y=2.10;
 function sync(s){
   header.root.visible=true;
   const dt=s.ticket?s.elapsed-s.ticket.at:99;
   paper.root.visible=dt<1.12&&!s.checked;
   if(paper.root.visible){
     const {x,z}=s.ticket,feed=clamp(dt/.28),lift=clamp((dt-.77)/.35);
     paper.root.position.set(x*(5.99-.193*feed-.592*lift),3.526+.148*lift,z);
     paper.root.rotation.z=x*(.085-.47*lift);paper.root.scale.setScalar(1-lift)
   }
   hall.root.visible=s.z<30.5&&(!s.ride||s.z> -43);
   if(!hall.root.visible)return;
   for(const {root,lane} of wings)root.scale.x=max(.009,1-(s.gates?.[lane]||0))
 }
 return {sync}
})();
