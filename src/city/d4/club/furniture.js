   function chair(x,z,a,y=Y,title='',color=walnut,side=1){
     const q=at(x,z,a),o=q.host(0,y+.438,0,.525,.871,.548,color,'bench');
     q.round(o,0,y+.426,0,.537,.117,.529,color,51);
     for(let s of [-1,1]){
       q.f(o,s*.19,y+.216,.162,.059,.434,.059,cocoa,51,0,.061);
       q.f(o,s*.184,y+.393,-.184,.063,.779,.062,cocoa,51,0,-.064);
       q.f(o,s*.141,y+.832,-.21,.066,.217,.061,color,51,0,0,s*.609)
     }
     q.f(o,0,y+.903,-.214,.198,.069,.068,color,51);
     q.f(o,0,y+.643,-.198,.353,.044,.041,color,51);
     if(title){
       const [px,pz]=q.uv(side*.821,.04);
       q.stop(o,'bench',title,y+.745,.026,1.64,.89,0,{px,pz,py:y,seatY:y+.054})
     }
     return o
   }
   function tissues(q,o,u,y,v){
     q.f(o,u,y+.065,v,.252,.124,.173,0xe8823f);
     q.f(o,u,y+.144,v,.141,.082,.071,ivory,4,0,0,.179)
   }
   function table(x,z,k,outside=false){
     const q=at(x,z),o=q.host(0,.434,0,1.274,.787,1.274,oak);
     q.round(o,0,.765,0,1.352,.126,1.352,k%2?walnut:oak,51);
     q.round(o,0,.392,0,.158,.709,.158,coal,5);
     q.round(o,0,.093,0,.669,.094,.668,coal,5);
     tissues(q,o,-.08,.834,-.116);
     if(k%3===1)cup(frame(b,x,z),o,.214,.832,.198,mint);
     if(k%3===2)succulent(frame(b,x,z),o,.204,.832,-.16);
     // On the terrace sit at the paired chairs nearest the centre plant.
     // Approach from the pavement, clear of the canopy's outer column.
     const activeSide=outside&&k===1?1:-1;
     for(let s of [-1,1]){
       chair(x+s*.989,z,-s*HPI,Y,s===activeSide?(outside?'D4 · 露台餐椅':'D4 · 餐厅木椅'):'',walnut,outside?s:1);
       if(!outside)chair(x,z+s*.986,s<0?0:PI)
     }
     if(!outside)pendant(x,z,.647+(k%2)*.155,2.691+.196*(k%3))
   }
