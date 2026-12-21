   function pantry(l,s){
     const y=base(l),q=local(b,-31.634,s*21.864,HPI),{f,p,round}=q;
     const dark=0x333a3d,open=0x202427,wall=p(l,'wallInner',0,y+1.858,0,7.684,3.704,.505,dark);
     const baseCab=p(l,'wallInner',0,y+.492,.509,7.637,.963,.562,open);
     f(baseCab,0,y+.981,.491,7.733,.088,.715,0xbfb9ac);
     for(let i=-4;i<=4;i++){
       f(baseCab,i*.843,y+.524,.794,.818,.858,.047,dark);
       f(baseCab,i*.843,y+.817,.838,.374,.03,.054,iron)
     }
     const u=.289*s;
     f(wall,u,y+1.785,.283,3.869,1.531,.045,0xffffff,588);
     for(const k of [-1,1]){
       f(wall,u+1.98*k,y+1.837,.517,.105,1.679,.551,dark);
       f(wall,u+1.158*k,y+3.165,.479,2.3,1.115,.417,dark)
     }
     for(let j=0;j<3;j++){
       const h=y+1.532+j*.51;
       f(wall,u,h,.501,3.884,.043,.491,open);
       f(wall,u,h-.033,.702,3.838,.023,.047,white,7)
     }
     f(wall,u,y+2.981,.691,2.313,.277,.071,open);
     f(wall,u,y+2.981,.736,2.228,.215,.037,white,7);
     // Microwave stack at the far end, stainless dispenser by the entrance.
     const ovens=-2.75*s;
     f(wall,ovens,y+1.84,.509,1.914,2.116,.487,open);
     for(let j=0;j<3;j++){
       const h=y+1.278+j*.526;
       f(wall,ovens,h,.739,1.454,.451,.259,pearl,5);
       f(wall,ovens-.128,h,.883,1.103,.348,.036,0x222733);
       f(wall,ovens-.13,h+.043,.908,.945,.038,.019,0x46474b);
       f(wall,ovens+.563,h+.092,.891,.183,.099,.049,iron);
       f(wall,ovens+.563,h+.092,.92,.128,.02,.017,jade,7);
       round(wall,ovens+.563,h-.051,.911,.106,.066,.106,steel,5,0,HPI)
     }
     const v=2.938*s;
     f(wall,v,y+1.342,.505,1.036,2.61,.516,open);
     f(baseCab,v,y+.891,.85,.622,1.746,.393,steel,5);
     f(baseCab,v,y+1.231,1.054,.511,.519,.033,iron);
     f(baseCab,v,y+1.324,1.092,.059,.272,.091,steel,5);
     for(const k of [-1,1])round(baseCab,v+k*.098,y+1.582,1.057,.078,.049,.078,k===1?jade:0xf87942,7,0,HPI);
     // A free-standing island leaves two parallel routes to the workroom.
     const island=local(b,-27.806,s*21.809,HPI);
     const counter=island.p(l,'wallInner',0,y+.538,0,3.27,1.016,1.126,dark);
     island.f(counter,0,y+1.092,0,3.402,.103,1.226,0xd9d2bf,48);
     island.f(counter,-.813,y+1.149,.116,.896,.032,.494,steel,5);
     island.f(counter,-.813,y+1.164,.116,.852,.03,.446,open);
     island.round(counter,-.813,y+1.336,-.216,.046,.393,.046,steel,5);
     island.f(counter,-.813,y+1.536,-.061,.046,.046,.356,steel,5);
     island.round(counter,-.813,y+1.471,.103,.046,.169,.046,steel,5);
     for(let k of [-1,1]){
       const stool=island.p(l,'bench',.837*k,y+.706,1.144,.473,.092,.456,oak,51);
       island.round(stool,.837*k,y+.389,1.144,.081,.639,.081,iron,5);
       island.round(stool,.837*k,y+.071,1.144,.349,.076,.349,iron,5);
       island.f(stool,.837*k,y+.928,1.359,.442,.376,.061,oak,51)
     }
     for(let k=0;k<5;k++){
       const u=.526+k*.177,v=.119*sin(k*2.2);
       island.round(counter,u,y+1.242,v,.135,.198,.135,k%2?pearl:oak);
       island.round(counter,u,y+1.343,v,.124,.013,.124,k%2?blue:iron)
     }
     const wallArt=local(b,-27.845,16.282*s,s>0?0:PI);
     const panel=wallArt.p(l,'wallInner',0,y+1.934,0,5.284,3.801,.124,0xffffff,556);
     wallArt.f(panel,0,y+2.232,.121,3.898,1.818,.095,iron);
     wallArt.f(panel,0,y+2.232,.183,3.829,1.745,.049,0xffffff,587);
     const garden=local(b,-27.845,25.837*s,s>0?PI:0);
     const planter=garden.p(l,'wallInner',0,y+1.917,0,5.536,3.806,.232,open);
     garden.f(planter,0,y+2.131,.162,5.413,2.919,.093,0xffffff,586);
     garden.f(planter,0,y+.641,.274,5.437,.125,.439,iron);
     const leaves=detail(planter,garden,y,16);
     for(let i=0;i<56;i++){
       const t=i*2.417,u=i%8*.674-2.353+.105*sin(t),h=1.074+floor(i/8)*.369+.126*cos(t);
       leaves(u,h,.254,.217,.528,.163,i%3?0x5d913f:0x82a744,4,0,.284,sin(t),true)
     }
     for(let k=-2;k<=2;k++){
       garden.f(planter,k*1.073,y+3.614,.389,.966,.06,.116,white,7);
       garden.f(planter,k*1.073,y+.341,.24,.963,.547,.295,pearl)
     }
     lamp(l,-27.824,s*21.833,4.165,HPI);
     lamp(l,-30.215,s*21.833,4.165,HPI)
   }
   function runway(l,s){
     const y=base(l),d=local(b,-13.848,s*21.812);
     for(let j=0;j<8;j++){
       const x=1.927+j*3.864,o=tile(l,x-13.848,s*21.812);
       if(!o)continue;
       for(let k of [-1,1]){
         d.f(o,x,y+.029,k*.456,3.864,.011,.025,pearl);
         d.f(o,x+k*.779,y+.032,0,.594,.011,.051,0xffbc42)
       }
       if(j%2===0)for(let k=-1;k<=1;k++)d.f(o,x,y+.033,k*.181,.582,.013,.062,pearl)
     }
   }
