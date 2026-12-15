// PARK DETAILS START
// Original street-life props. No data or identities from any real office are represented.
const parkStops=[];
function parkSkin(id,g){
 const white='#fff9dd',mint='#63f0cf',yellow='#ffca56',dk='#143041',ink='#112231',teal='#10685e';
 const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const text=(s,x,y,w,h,c)=>{
    g.save();g.fillStyle=c;g.font='900 96px "Microsoft YaHei UI","Microsoft YaHei",Arial,sans-serif';
    g.textAlign='center';g.textBaseline='middle';g.translate(x,y);g.scale(w/Math.max(1,g.measureText(s).width),h/96);g.fillText(s,0,0);g.restore()
 };
 const stamp=(x,y,w,h,pattern,c)=>{
    pattern.forEach((line,j)=>{for(let i=0;i<line.length;i++)if(line[i]!==' ')box(x+i*w,y+j*h,w+.12,h+.12,c)})
 };
 const sky=(t,b,y=0,h=512)=>{
    const q=g.createLinearGradient(0,y,0,y+h);q.addColorStop(0,t);q.addColorStop(1,b);return q
 };
 // Four tiers of pixel cans and glass bottles. The loading flap and payment column are 3D.
 if(id===188){
    box(0,0,512,512,ink);box(7,7,498,498,'#ebfbfc');
    const drinks=['#de3246','#168571','#f2b531','#2a85c5','#f37834','#80489a','#aad441'];
    for(let j=0;j<4;j++){
       const top=13+j*122;box(15,top,482,115,sky('#709093','#dcffed',top,109));box(15,top,482,5,'#466176');
       for(let k=0;k<6;k++){
          const x=33+78*k,y=top+96,c=drinks[(k+2*j+(j===2?2:0))%7],can=(j+k)%4<2;
          box(x-4,y-7,55,9,'#263945');box(x+7,y-(can?68:88),34,7,can?white:'#277881');
          if(!can)box(x+11,y-81,26,17,'#c4f0e7');
          box(x+4,y-(can?69:73),40,16,c);box(x,y-63,48,62,c);
          box(x,y-51,48,4,'#ffffff97');box(x+6,y-60,4,51,'#ffffff72');
          if(k%2===0){box(x+17,y-43,18,23,white);box(x+13,y-39,26,15,white);box(x+20,y-35,12,6,c)}
          else for(let k=0;k<5;k++)box(x+7*k+5,y-25-5*k,9,8,white);
          box(x+39,y-58,6,54,'#1516204c');box(x+4,y-6,40,5,can?'#ccd7cb':'#112e3666');
          box(x+6,top+103,36,9,(j+k)%5===1?yellow:mint)
       }
       box(15,top+96,482,4,'#f9ffff');box(15,top+115,482,5,dk);
    }
    for(let x of [25,298]){g.save();g.translate(x,-64);g.rotate(.23);box(0,0,44,648,'#ffffff22');box(53,0,7,648,'#ffffff3d');g.restore()}
    return
 }
 if(id===189){
    box(0,0,512,512,'#164736');box(6,13,500,486,yellow);box(10,24,492,463,'#155446');
    stamp(26,84,9,22,['  X  X   X   ','   X  X   X  ','  X  X   X   ','             ','XXXXXXXXXX   ','XXXXXXXXXXXXX','XXXXXXXXXX  X','XXXXXXXXXXXXX',' XXXXXXXX    ','  XXXXXX     ','             ','XXXXXXXXXXXX '],white);
    box(23,368,111,12,yellow);
    text('锦江咖啡',316,163,305,164,white);
    text('R I V E R   •   B R E W',316,296,291,55,yellow);
    box(151,343,329,5,'#75a579');
    text('冷萃    拿铁    橘子美式',315,408,312,78,'#f9e7bb');
    return
 }
 if(id===190){
    box(0,0,512,512,dk);box(0,0,512,46,ink);box(0,480,512,32,'#158a91');
    for(let i=0;i<3;i++)box(16+i*21,15,14,16,['#f07562',yellow,mint][i]);
    text('CITY    /    PREVIEW',222,25,200,24,'#c2e1e7');
    box(13,59,351,275,sky('#55b6f1','#ffe9b2',59,275));
    box(43,93,48,52,yellow);box(35,99,64,40,yellow);
    for(let k=0;k<3;k++){box(121+69*k,103+(k%2)*28,36,10,white);box(129+69*k,94+(k%2)*28,16,9,white)}
    for(let j=0;j<12;j++){
       const x=14+j*29,y=161+(j*37)%61;box(x,y,27,278-y,j%3?'#5482a2':'#776fa3');
       box(x+2,y,4,277-y,'#98d6d6');
       for(let k=0;k<4;k++)if(y+k*18<254)box(x+10,y+11+k*18,10,6,(k+j)%3?'#c4ecfa':yellow);
    }
    box(13,256,351,78,'#13827c');box(13,259,351,5,'#9ed94d');
    for(let j=0;j<7;j++)box(30+41*j,270+j%3*16,17+j*3,5,mint);
    box(44,284,72,7,'#f2fdff');box(50,291,55,7,white);box(69,270,18,15,'#ff7a4b');
    box(88,254,4,31,white);box(92,254,14,12,yellow);
    box(374,59,129,403,ink);
    for(let j=0;j<3;j++){
       box(383,69+59*j,29,46,[mint,'#fa9c63','#90a4ff'][j]);box(418,75+59*j,74,10,'#c3ddeb');box(418,96+59*j,52,9,'#4499b1');
    }
    box(383,258,111,14,'#a9fbe0');box(383,297,86,9,'#bba1f7');box(383,326,105,9,'#f69765');
    stamp(415,361,10,12,['X    ','XXX  ','XXXXX','XXX  ','X    '],mint);
    for(let j=0;j<5;j++){
      box(21+j%2*24,352+23*j,93,11,j%2?mint:'#ef9571');box(124+j%2*24,352+23*j,191-j*16,11,j%3?white:'#99e1f5')
    }
    return
 }
 if(id===191){
    box(0,0,512,512,ink);box(9,9,494,494,mint);box(16,16,480,480,sky('#1a4a61','#0a303e'));
    for(let i of [0,1]){
       const x=i?425:45;box(x,57,42,9,mint);box(x+(i?33:0),57,9,41,mint);
       box(x,415,42,9,mint);box(x+(i?33:0),382,9,41,mint)
    }
    box(126,88,260,133,'#58cfcb');box(126,98,260,109,white);box(126,122,260,20,dk);
    box(141,154,48,40,yellow);box(267,160,99,10,teal);box(310,180,56,8,teal);
    box(222,53,67,49,'#f2ad42');box(210,97,91,17,yellow);box(230,55,51,24,dk);
    text('打 卡',256,307,281,119,white);text('CHECK   IN',256,406,246,42,mint);
    box(223,453,66,7,yellow)
 }
}

function parkDetails(){
 parkStops.length=0;
 const iron=0x293b46,coal=0x192939,ice=0xb9cdd1,cream=0xffefcd,oak=0xc08757,teal=0x137e71,mint=0x49efcf,amber=0xffb634;
 // Object-local front is +Z. Artwork, interaction face and standing points share a frame.
 function frame(b,x,z,a=0,absolute=false){
   if(!absolute&&b){[x,z]=worldPair(b,x,z);a+=b.rot}
   const s=sin(a),c=cos(a),S=abs(s),C=abs(c);
   const pos=(u,v)=>[x+c*u+s*v,z+c*v-s*u];
   const part=(type,y,w,h,d,color,u=0,v=0)=>{
     const [X,Z]=pos(u,v);
     return anchor(b,type,X,y,Z,C*w+S*d,h,S*w+C*d,color,0)
   };
   const box=(o,u,y,v,w,h,d,color,t=0,roll=0,pitch=0,turn=0,B=stat)=>{
     const [X,Z]=pos(u,v);form(o,X,y,Z,w,h,d,color,t,a+turn,pitch,roll,1,1,1,B)
   };
   const col=(o,u,y,v,d,h,color,t=0)=>box(o,u,y,v,d,h,d,color,t,0,0,0,pillars);
   const stop=(o,kind,title,y,v,reach=1.96,stand=1.09,u=0)=>{
     const [x,z]=pos(u,v),[px,pz]=pos(u,v+stand);
     parkStops.push({title,kind,x,y,z,a,px,pz,reach,o,b})
   };
   return {part,box,col,stop,pos}
 }
 function cup(f,o,x,y,z,c=teal){
   f.col(o,x,y+.083,z,.122,.166,cream);
   f.col(o,x,y+.081,z,.125,.078,c);
   f.col(o,x,y+.17,z,.144,.027,coal)
 }
 function succulent(f,o,x,y,z){
   f.box(o,x,y+.085,z,.204,.167,.195,0xf0d2b5);
   f.box(o,x,y+.229,z,.244,.152,.184,0x3a9164,52,.28);
   f.box(o,x-.043,y+.312,z,.116,.15,.182,0x91c157,52,-.31)
 }
 function badge(b,no){
   const f=frame(b,-1.836,-.935,-.575),{part,box,stop}=f;
   const o=part('wallInner',.857,.435,1.714,.327,iron);
   box(o,0,.064,0,.44,.13,.345,0x33414c,5);
   box(o,0,.643,0,.211,1.046,.189,0x344456,4);
   box(o,0,.69,.102,.072,.89,.026,mint,7);
   box(o,0,1.396,0,.443,.634,.263,0xe8d9bd,4);
   box(o,0,1.431,.138,.406,.512,.047,coal);
   box(o,0,1.439,.166,.389,.454,.026,0xffffff,191);
   box(o,0,1.113,.045,.418,.116,.349,coal);
   box(o,0,1.177,.136,.298,.03,.171,mint,7);
   box(o,0,1.704,0,.37,.043,.164,amber,7);
   stop(o,'checkin','D'+no+' · 打卡机',1.434,.152,1.75,.957);
   // Light strip and fictional visitor folders belong to reception.
   const d=b.all.find(q=>q.type==='wallInner'&&q.y<.51&&q.l===0);
   if(!d)return;
   const p=frame(b,0,0).box;
   p(d,1.045,.887,-.366,1.388,.049,.037,0xffd594,7);
   p(d,1.491,1.227,-.576,.38,.28,.034,0xffffff,190);
   if(no!==6){
     p(d,.668,1.103,-.62,.442,.049,.347,0xc35239);
     p(d,.661,1.141,-.622,.42,.037,.323,cream);
     p(d,.674,1.178,-.628,.443,.032,.331,no===5?teal:amber,0,0,0,-.161);
   }
   if(no===6){
     // A small pixel panda greets visitors, facing the west entrance.
     const t=frame(b,.61,-.604,-HPI).box;
     t(d,0,1.223,0,.254,.269,.202,0xf4f0dc);
     t(d,0,1.411,.018,.324,.253,.239,0xfaf9e9);
     t(d,0,1.357,.146,.073,.051,.036,coal);
     for(let s of [-1,1]){
       t(d,.127*s,1.526,.021,.095,.112,.104,coal);
       t(d,.079*s,1.431,.142,.078,.094,.029,coal,0,.362*s);
       t(d,.072*s,1.446,.158,.023,.028,.018,cream,7);
       t(d,.146*s,1.245+s*.049,.02,.101,.162,.11,coal,0,s<0?.374:-.853);
       t(d,.073*s,1.121,.072,.122,.087,.152,coal)
     }
   }
   const f2=frame(b,1.914,.883),vase=f2.part('wallInner',.553,.299,1.105,.301,0xc8bdb2);
   f2.box(vase,0,.324,0,.296,.633,.297,0xe4ded1,48);
   f2.box(vase,0,.601,0,.337,.073,.342,0xbc8a54);
   for(let j=0;j<5;j++){
     const a=j*TAU/5;
     f2.box(vase,.105*sin(a),.756+j*.045,.105*cos(a),.172,.613,.181,j%2?0x73a751:0x2e815a,52,0,.49,a)
   }
   const gate=frame(b,-3.442,.005,-HPI),plate=gate.part('trim',2.223,1.183,.327,.112,iron);
   gate.box(plate,0,2.223,0,1.182,.326,.109,0x2c4b5a,4);
   gate.box(plate,0,2.223,.06,1.118,.289,.021,0xffffff,115+no);
   for(let s of [-1,1])gate.box(plate,s*.429,2.47,0,.034,.208,.041,iron)
 }
 function workstation(b,no){
   const f=frame(b,-2.632,2.944,PI),{part,box,col,stop}=f;
   const o=part('wallInner',.742,1.842,1.483,.715,oak),accent=no===3?0xf29648:no===2?0x439ebc:0x63bc9b;
   // Worksurface, acoustic felt, twin screens, desk mat, keyboard, mug and desk lamp.
   box(o,0,.753,0,1.842,.09,.705,oak,51);
   for(let i of [-1,1])box(o,i*.792,.371,-.018,.085,.735,.563,iron,4);
   box(o,0,.473,-.238,1.558,.304,.091,0x34545e,4);
   box(o,0,1.012,-.314,1.816,.48,.076,0x36887f);
   box(o,0,1.244,-.317,1.828,.049,.086,ice);
   box(o,-.234,.825,-.126,.29,.056,.166,iron);
   box(o,-.234,1,-.146,.076,.301,.109,coal);
   box(o,-.234,1.217,-.14,.892,.518,.069,coal);
   box(o,-.234,1.226,-.094,.841,.449,.029,0xffffff,190);
   box(o,.178,.982,-.094,.035,.022,.042,mint,7);
   box(o,.424,1.133,-.105,.383,.636,.063,coal,0,0,0,-.224);
   box(o,.414,1.137,-.064,.34,.578,.026,0xffffff,190,0,0,-.224);
   box(o,-.125,.809,.145,1.035,.02,.367,iron);
   box(o,-.241,.848,.139,.51,.059,.19,0xa8b8b6);
   for(let i=0;i<3;i++)box(o,-.27,.881,.077+.061*i,.393,.015,.029,cream);
   box(o,-.035,.892,.102,.063,.025,.103,accent);
   box(o,.192,.852,.177,.098,.064,.14,cream);
   cup(f,o,.653,.8,.149,accent);
   col(o,-.795,.823,-.146,.165,.049,iron);
   col(o,-.795,1.244,-.146,.039,.836,iron);
   box(o,-.687,1.66,-.136,.278,.045,.067,iron);
   box(o,-.527,1.607,-.127,.195,.128,.179,accent,0,-.183);
   box(o,-.521,1.536,-.127,.172,.025,.148,0xffdb8b,7);
   stop(o,'desk','D'+no+' · 双屏工位',1.22,.247,1.87,1.056,-.249);
   const x=.536,v=.736,p=part('bench',.586,.548,1.153,.524,iron,x,v);
   col(p,x,.292,v,.094,.523,0x828f91,5);
   for(let i of [0,HPI])box(p,x,.104,v,.582,.065,.08,iron,0,0,0,i);
   box(p,x,.527,v,.542,.156,.448,coal,4);
   box(p,x,.883,v+.239,.535,.569,.115,0x37495c,4,0,.087);
   box(p,x,.953,v+.301,.409,.086,.049,accent,0,0,.086);
   box(p,x,1.218,v+.274,.373,.155,.153,iron);
   // Existing lobby desk on the opposite side of the walk-through.
   const q=b.all.find(q=>q.type==='wallInner'&&q.y===.52&&q.l===0);
   if(q){
      const g=frame(b,-2.61,-2.77);
      g.box(q,-.57,1.353,.065,.542,.343,.024,0xffffff,190);
      g.box(q,0,.91,.332,1.94,.047,.04,0xffd694,7);
      g.box(q,.034,1.172,-.029,.363,.07,.395,accent);
      g.box(q,.024,1.213,-.026,.314,.02,.324,cream)
   }
 }

 function vending(b,x,z,a,title,hue,abs=false){
   const f=frame(b,x,z,a,abs),{part,box,stop}=f;
   const o=part('wallInner',1.021,1.162,2.04,.759,hue);
   box(o,0,1.042,0,1.13,1.958,.704,hue);
   box(o,0,.079,0,1.087,.143,.686,iron);
   box(o,0,1.998,0,1.149,.064,.729,0xf3eadd);
   box(o,0,1.931,.359,1.044,.045,.039,0xffdd8f,7);
   box(o,-.106,1.272,.36,.854,1.215,.045,ice);
   box(o,-.106,1.269,.388,.806,1.16,.025,0xffffff,188);
   box(o,.427,1.1,.375,.207,1.02,.071,iron);
   box(o,.427,1.421,.412,.169,.218,.036,0x7cb9cc,7);
   box(o,.427,1.235,.412,.124,.047,.045,coal);
   for(let i=0;i<3;i++)box(o,.427,1.113-i*.09,.421,.114,.045,.036,i===2?mint:ice,i===2?7:0);
   box(o,.427,.749,.418,.136,.157,.039,coal);
   box(o,-.085,.399,.368,.741,.291,.058,coal);
   box(o,-.085,.442,.398,.672,.168,.026,0x466079,4);
   box(o,-.085,.511,.413,.678,.022,.023,amber,7);
   for(let s of [-1,1]){
      box(o,.563*s,1.43,0,.037,1.003,.417,0xf5ebd7);
      box(o,.584*s,1.454,0,.022,.53,.272,hue);
      box(o,.585*s,1.134,0,.026,.078,.271,hue);
      for(let j=0;j<3;j++)box(o,.567*s,.316+.069*j,0,.039,.031,.486,iron)
   }
   stop(o,'vending',title,1.345,.368,1.87,1.124)
 }
 function coffee(b){
   const f=frame(b,2.704,3.381,PI),{part,box,col,stop}=f;
   const o=part('wallInner',.791,1.947,1.581,.637,oak);
   box(o,0,.562,-.02,1.863,1.024,.535,0x197064);
   box(o,0,.13,-.013,1.884,.171,.552,iron);
   box(o,0,1.067,0,1.948,.108,.639,0xe4a56a,51);
   box(o,0,.991,.26,1.876,.045,.028,0xffdb86,7);
   for(let j=-1;j<2;j++){
      let x=j*.476;
      box(o,x,.516,.277,.286,.181,.048,cream);
      box(o,x,.623,.281,.299,.045,.041,amber);
      box(o,x+.163,.527,.279,.068,.12,.046,cream);
      box(o,x,.367,.281,.348,.043,.042,cream);
      for(let s of [-1,1])box(o,x+s*.058,.739,.273,.028,.099,.037,0xffd98e,7,-.183)
   }
   for(let s of [-1,1])box(o,s*.829,.578,.255,.059,.668,.047,amber);
   // Espresso machine, twin brass outlets, glass bean hopper, serving cups, napkins and menu.
   box(o,-.46,1.162,-.047,.747,.081,.469,iron,4);
   box(o,-.46,1.328,-.186,.728,.335,.165,coal);
   box(o,-.46,1.519,-.032,.78,.198,.471,0xe0d9c5,5);
   box(o,-.46,1.536,.206,.66,.067,.034,coal);
   for(let k of [-1,1]){
      const x=-.46+k*.171;
      box(o,x,1.538,.227,.083,.029,.017,k>0?mint:amber,7);
      col(o,x,1.393,.052,.093,.089,0xc49a5a,5);
      col(o,x,1.272,.063,.148,.133,cream);
      col(o,x,1.34,.063,.119,.013,0x6c351d)
   }
   col(o,-.669,1.718,-.099,.27,.219,0x744e36);
   col(o,-.669,1.838,-.099,.293,.041,iron);
   box(o,.17,1.151,-.006,.216,.065,.179,coal);
   box(o,.17,1.301,-.046,.075,.299,.072,iron);
   box(o,.17,1.397,-.017,.336,.263,.068,coal,0,0,-.168);
   box(o,.17,1.397,.026,.294,.228,.024,0xffffff,189,0,-.168);
   cup(f,o,.511,1.12,.137,teal);cup(f,o,.692,1.12,.087,0xd6733c);
   succulent(f,o,.773,1.12,-.146);
   stop(o,'coffee','D3 · 锦江咖啡',1.332,.267,2.03,1.206,.117);
   // A counter-high display shelf along the back. Keep both side doorways clear.
   const shelf=part('wallInner',.756,1.551,1.508,.355,teal,0,-1.06);
   box(shelf,0,.531,-1.06,1.547,.955,.348,0x18473f);
   box(shelf,0,1.033,-1.06,1.608,.101,.433,oak,51);
   for(let j=0;j<5;j++){
      const x=(j-2)*.313;
      box(shelf,x,1.27,-1.064,.22,.36-(j%2)*.044,.196,[amber,cream,teal,0xc75b36,0x9fb977][j]);
      box(shelf,x,1.267,-.963,.141,.119,.014,cream)
   }
   const sign=part('trim',2.486,2.19,.83,.192,teal,0,-.078);
   box(sign,0,2.484,-.078,2.177,.825,.181,0x293a32,4);
   box(sign,0,2.492,.024,2.101,.763,.039,0xffffff,189);
   for(let s of [-1,1]){
      box(sign,.799*s,3.052,-.078,.045,.319,.061,iron);
      box(sign,1.149*s,2.843,-.527,.036,.741,.036,coal);
      col(sign,1.149*s,2.462,-.527,.255,.148,0xe29a42);
      col(sign,1.149*s,2.379,-.527,.211,.046,0xffd683,7)
   }
   const blade=frame(b,4.113,3.581,HPI),flag=blade.part('trim',2.422,1.489,.669,.111,teal);
   blade.box(flag,0,2.43,0,1.478,.64,.095,teal);
   blade.box(flag,0,2.434,.059,1.433,.581,.04,0xffffff,189);
   blade.box(flag,0,2.988,0,.067,.469,.057,coal);
   for(let s of [-1,1])blade.box(flag,.464*s,2.457,-.055,.267,.024,.021,amber,7);
   blade.box(flag,0,2.42,-.052,.331,.172,.029,cream);
   blade.box(flag,-.18,2.427,-.052,.071,.123,.029,cream);
   blade.box(flag,0,2.26,-.052,.379,.041,.029,cream);
   for(let s of [-1,1])blade.box(flag,.072*s,2.605,-.052,.036,.127,.029,cream,7,.137)
 }
 
 function shelf(b){
   const f=frame(b,-59.73,21.473,-HPI+.031,true),{part,box}=f;
   const o=part('wallInner',.901,1.298,1.798,.406,oak);
   box(o,0,.873,-.147,1.294,1.717,.073,0x58433d);
   for(let s of [-1,1])box(o,.604*s,.874,.005,.086,1.688,.394,oak,51);
   for(let j=0;j<4;j++)box(o,0,.132+j*.494,0,1.274,.064,.397,oak,51);
   box(o,0,1.714,0,1.359,.137,.449,0x326659);
   box(o,0,1.634,.183,1.156,.024,.069,0xffdf94,7);
   const colors=[0xfdba57,0xe77756,0x6ac0b4,cream,0x689baa,0xba9561];
   for(let j=0;j<3;j++)for(let k=0;k<7;k++){
      const xs=(k-3)*.148,h=.241+((j*5+k*13)%9)*.017;
      if(j===2&&k>4||j===0&&k===0)continue;
      box(o,xs,.164+j*.494+h/2,.044,.131,h,.238,colors[(j*3+k)%6]);
      if(k%2===1)box(o,xs,.242+j*.494,.168,.105,.023,.017,cream)
   }
   succulent(f,o,.369,1.153,.027);
   // Open-book pictogram.
   for(let s of [-1,1])box(o,s*.069,1.72,.229,.124,.079,.022,cream,7,s*.178)
 }

 function locker(b){
   const f=frame(b,2.746,-3.705,0),{part,box}=f;
   const o=part('wallInner',.859,1.508,1.718,.539,0x19747b);
   box(o,0,.868,0,1.507,1.674,.532,iron);
   for(let j=0;j<3;j++)for(let i=0;i<3;i++){
      const x=(i-1)*.476,y=.397+j*.511;
      box(o,x,y,.274,.445,.478,.059,[0xe29338,0xedb241,0x389e94,0x177282][(i+2*j)%4]);
      box(o,x+.121,y+.095,.308,.098,.043,.029,cream)
   }
   box(o,0,1.421,.323,.338,.327,.052,coal);
   box(o,0,1.506,.363,.27,.062,.034,mint,7);
   for(let j of [-1,0,1])for(let k of [-1,0,1])box(o,k*.076,1.366+j*.057,.358,.055,.035,.042,k===1&&j===-1?amber:ice);
   box(o,0,1.733,0,1.562,.116,.582,cream);
   const parcel=part('bench',.219,.401,.421,.419,oak,.427,.634);
   box(parcel,.427,.217,.634,.398,.418,.417,oak,48);
   box(parcel,.427,.222,.634,.087,.425,.424,0xeabc73)
 }

 function bike(x,z,a,paint,title,rear=false){
   const f=frame(null,x,z,a),{part,box,stop}=f,o=part('bench',.556,1.682,1.112,.531,paint);
   const line=(x0,y0,x1,y1,h,d,c,v=0,t=0)=>box(o,(x0+x1)/2,(y0+y1)/2,v,hypot(x1-x0,y1-y0)+.012,h,d,c,t,atan2(y1-y0,x1-x0));
   // Wheel rims and spokes are small flat bars instead of a solid disc.
   for(let i of [-1,1]){
      const u=i*.526;
      for(let j=0;j<10;j++){
         const q=(j+.5)*TAU/10;
         box(o,u+.296*sin(q),.32+.296*cos(q),0,.195,.045,.058,0x273139,0,-q)
      }
      for(let q of [0,PI/3,PI*2/3])box(o,u,.32,0,.563,.014,.022,ice,0,q);
      box(o,u,.32,0,.126,.117,.083,paint);
   }
   line(-.526,.317,-.018,.31,.069,.099,paint);
   line(-.526,.317,-.198,.716,.052,.079,paint);
   line(-.021,.299,-.252,.858,.072,.072,paint);
   line(-.055,.359,.383,.713,.101,.085,paint);
   line(.525,.316,.352,.84,.055,.091,paint);
   line(.352,.84,.339,1.032,.043,.067,iron);
   line(-.204,.739,.363,.738,.036,.059,paint);
   box(o,-.253,.887,0,.249,.089,.184,coal);
   box(o,.329,1.036,0,.054,.056,.522,iron);
   for(let s of [-1,1])box(o,.327,1.038,.192*s,.063,.062,.142,coal);
   box(o,.582,.806,0,.321,.234,.322,0x344652);
   box(o,.582,.922,0,.348,.052,.338,paint);
   box(o,.582,.954,0,.292,.025,.274,coal);
   box(o,.585,.809,.163,.201,.068,.024,cream);
   box(o,-.521,.633,0,.424,.065,.15,paint);
   box(o,-.739,.608,0,.044,.084,.089,0xe55339,7);
   box(o,-.018,.313,0,.154,.171,.149,iron);
   line(-.021,.301,-.136,.151,.043,.04,ice,.087);
   box(o,-.139,.147,.119,.134,.046,.117,iron);
   line(-.198,.315,-.339,.018,.04,.079,coal,-.087);
   (rear?frame(null,x,z,a+PI).stop:stop)(o,'bike',title,.749,.202,1.69,.982)
 }
 function rack(x,z,a,name,two=true){
   const f=frame(null,x,z,a),[k,h]=f.pos(.148,-.772);
   bike(x,z,a,0x1aced3,name+' · 青柠单车');
   if(two)bike(k,h,a+.073,amber,name+' · 蜂蜜单车',true);
   const t=f.part('pole',.768,.163,1.536,.182,teal,1.162,-.336);
   f.box(t,1.162,.661,-.336,.092,1.322,.082,iron);
   f.box(t,1.162,1.371,-.336,.393,.407,.074,teal);
   // Parking P in small raised white pixels, readable from either side.
   for(let [u,y,w,d] of [[-.078,0,.056,.278],[.015,.11,.16,.052],[.015,-.012,.16,.049],[.089,.047,.059,.142]]){
     f.box(t,1.162+u,1.371+y,-.294,w,d,.027,cream,7)
   }
   f.box(t,1.162,.921,-.336,.105,.126,.096,amber);
   const v=two?-.367:0,d=two?1.516:.91;
   const plinth=f.part('floor',.016,2.119,.032,d,0xa5a29b,0,v);
   f.box(plinth,0,.016,v,2.118,.032,d,0x9f9e97,48);
   for(let s of [-1,1])f.box(plinth,.014,.039,v+s*(d/2-.042),2.047,.019,.071,0xffdf7d);
   for(let s of [-1,1])f.box(plinth,s*1.019,.039,v,.069,.019,d-.122,0xffdf7d)
 }
 function existingBench(x,z,a,title,style){
   const o=parts.find(p=>!p.b&&p.type==='bench'&&abs(p.x-x)<.026&&abs(p.z-z)<.026&&p.h<.22);
   if(!o)return;
   const f=frame(null,o.x,o.z,a),y=o.y+o.h/2;
   if(style){
     f.box(o,.512,y+.036,.024,.334,.07,.262,0xc26241,0,0,0,.253);
     f.box(o,.511,y+.088,.023,.32,.045,.239,0xffe2b1,0,0,0,.253);
     f.box(o,.512,y+.12,.024,.331,.021,.253,teal,0,0,0,.253)
   }else cup(f,o,.576,y,.021,teal);
   f.stop(o,'bench',title,y-.021,.06,1.76,1.046,-.123)
 }
 function gardenSeat(b,x,z,a,title){
   const f=frame(b,x,z,a),{part,box,stop}=f;
   const o=part('bench',.452,1.651,.903,.623,oak);
   for(let i of [-1,1])box(o,.654*i,.226,0,.117,.449,.548,iron);
   for(let i of [-1,0,1])box(o,0,.49,.197*i,1.653,.103,.177,oak,51);
   for(let y of [.696,.871])box(o,0,y,-.254,1.653,.149,.081,oak,51,0,-.07);
   cup(f,o,.598,.545,.069,0xf6b133);
   stop(o,'bench',title,.66,.145,1.74,.866,.119)
 }

 // Collidable entrance floors are 28 mm deep and split into separate destructible modules.
 // The mat is attached to the entrance panel. No visual grass or puddles inside the lobby.
 function entryFloors(b,east){
   const f=frame(b,0,0),{part,box}=f;
   const slab=(x,z,w,d,tone=0xc6bdaf)=>{
     const o=part('floor',.013,w,.028,d,tone,x,z);
     box(o,x,.013,z,w,.028,d,tone,48);
     const blocks=ceil(w/1.06),rows=ceil(d/1.07);
     for(let k=1;k<blocks;k++)box(o,x+w*(k/blocks-.5),.027,z,.011,.007,d,0x8d8b86);
     for(let j=1;j<rows;j++)box(o,x,.027,z+d*(j/rows-.5),w,.007,.011,0x8d8b86);
     return o
   };
   if(east){
      for(let i=-1;i<=1;i++){
         const x=i*2.51,o=slab(x,0,2.515,3.471,i===0?0xc4c0b6:0xb7b9b4);
         if(i===-1){
           box(o,x,.039,.049,2.371,.018,1.411,0x31444e);
           for(let s of [-1,1])box(o,x,.051,.049+s*.634,2.37,.012,.047,0xf1bb66)
         }
         for(let s of [-1,1])box(o,x,.04,s*1.621,2.512,.017,.121,0x62717a);
      }
   }else{
      for(let i=-1;i<=1;i++){
        const o=slab(-2.65,i*3.654,3.14,3.658,0xbbb8a8);
        if(i===1){
          box(o,-2.643,.04,2.713,2.017,.019,1.928,0x35535e,4);
          for(let s of [-1,1])box(o,-2.643+s*.949,.053,2.713,.039,.01,1.902,0x7ca9a4)
        }
      }
      for(let s of [-1,1]){
        const o=slab(.259,s*4.097,2.681,3.092),q=slab(2.906,s*4.097,2.607,3.092);
        box(o,-.015,.041,s*4.827,1.97,.023,1.444,0x304650);
        box(o,-.015,.055,s*4.248,1.956,.013,.058,0xe8b36b);
        box(q,2.906,.041,s*2.661,2.605,.02,.154,0x79766a)
      }
      const o=slab(.16,0,2.478,2.758,0xc2b6a5);
      for(let s of [-1,1])box(o,.116,.036,1.283*s,2.391,.019,.097,0xb48a5b)
   }
 }
 // The open pilotis in C use the same original footprint as the first floor.
 function ribbonFloors(){
   for(const b of houses){
     if(b.kind!=='campusRibbon'&&!(b.kind==='campusTower'&&/^软件园 (?:C1[012]$|[DC]1 · )/.test(b.name)))continue;
     const n=ceil(b.w/3.65),w=b.w/n,depth=b.d-.197,{part,box}=frame(b,0,0);
     for(let j=0;j<n;j++){
       const x=(j+.5-n*.5)*w,o=part('floor',.014,w,.032,depth,0xada59e,x,0);
       box(o,x,.014,0,w,.032,depth,0xada59e,48);
       box(o,x,.034,0,.015,.011,depth,0x807a77)
     }
   }
 }
 // Narrow wayfinding signs hang under the entrance canopy, above the walking clearance.
 function directions(b,u,v,a,id,where){
   const {part,box}=frame(b,u,v,a),o=part('trim',2.347,1.598,.434,.102,iron);
   box(o,0,2.339,0,1.59,.417,.097,0x153547);
   for(let s of [-1,1]){
      box(o,0,2.339,s*.056,1.044,.364,.027,0xffffff,id,0,0,s===1?0:PI);
      const p=.634*where;
      box(o,p,2.33,.061*s,.188,.045,.029,0xffde93,7);
      for(let d of [-1,1])box(o,p+.031*where,2.33+.043*d,.061*s,.136,.042,.029,0xffde93,7,-where*d*.829)
   }
   for(let w of [-.5,.5])box(o,w,2.583,0,.036,.114,.051,coal)
 }
 const d=k=>houses.find(b=>b.name==='软件园 D'+k);
 const c7=houses.find(b=>b.name==='软件园 C7'&&abs(b.rot+1.54)<.04);
 ribbonFloors();
 for(let no of [6,5,7]){const b=d(no);if(b){entryFloors(b,true);badge(b,no)}}
 for(let no of [3,2,4]){
    const b=d(no);if(!b)continue;
    entryFloors(b,false);workstation(b,no);
    directions(b,0,5.53,0,98,-1);
    directions(b,0,-5.53,0,115,1);
    if(no===3){
       coffee(b);vending(b,2.682,-3.411,.121,'D3 · 冰饮机',0xe94d38)
    }else if(no===2){
       gardenSeat(b,2.643,3.424,PI,'D2 · 廊下长椅');
       vending(b,2.753,-3.466,.114,'D2 · 冰饮机',0x187b8d)
    }else{
       locker(b);gardenSeat(b,2.671,3.464,PI,'D4 · 取件长椅')
    }
 }
 const c6=houses.find(b=>b.name==='软件园 C6'&&abs(b.rot+1.54)<.04);
 if(c6)shelf(c6);
 if(c7)vending(c7,-56.358,.361,HPI+.031,'C7 · 运动补给',0x14958b,true);
 rack(-6.356,9.846,-HPI+.036,'D6');
 rack(-19.899,-29.539,PI+.031,'D1',false);
 rack(-45.596,21.202,.031,'C11');
 existingBench(-16.58,9.43,HPI,'D3 · 街角长椅',false);
 existingBench(-8.44,29.34,-HPI,'D7 · 午休长椅',true);
 existingBench(-70.921,-4.878,HPI,'C2 · 林下长椅',true);
 existingBench(-61.531,22.05,PI,'C6 · 读书长椅',true);
 existingBench(-53.663,3.88,HPI,'C7 · 银杏长椅',false)
}
// PARK DETAILS END
