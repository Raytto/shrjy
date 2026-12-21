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
