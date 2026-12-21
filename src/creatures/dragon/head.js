 // For a long snout the generic upright boss ellipsoid misses the entire head.
 // Reuse the live neck, brow and jaw transforms instead of a huge invisible box.
 function features(n){
    const start=colCount,q=shape(n);
    const a=world(n,q,skull(q,0,.006,.047)),b=world(n,q,jaw(q,0,-.005,.266,.4)),
       c=world(n,q,throat(q,.48)),heart=world(n,q,core(q));
    const shoulder=world(n,q,throat(q,.06)),chest=world(n,q,P(0,q.mid,.008)),
       hip=world(n,q,P(0,q.mid-.305*q.slope-.032,-.31));
    colCount=start;return {a,b,c,heart,shoulder,chest,hip}
 }
 const basalt=0x161925,slate=0x303947,blueIron=0x465160,soot=0x19131c,jet=0x0b0910;
 const hornRoot=0x33272a,chert=0x8d6b52,tip=0xdbc19b,scaleEdge=0x5c6371;
 const pelt=k=>phase?rgb(k,0x67242a,.19):k;
 // Continuous rings instead of overlapping cylinders. The local section
 // follows the tangent at each joint so the underside never opens mid-stroke.
 function section(path,i,ref){
    const a=path[max(0,i-1)],b=path[min(path.length-1,i+1)];
    const t=unit(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
    const n=crossN(t,ref),u=crossN(n,t);return [u,n,t]
 }
 function ridge(path,radii,k,j,l,flat=1,ref=uX,n=7,f=0){
    let old,C=k;
    for(let i=0;i<path.length;i++){
       const r=radii[i],u=i/(path.length-1),p=path[i],N=u<=.5?rgb(k,j,2*u):rgb(j,l,2*u-1);
       if(!r&&i){
          for(let a=0;a<n;a++)tri(old[a],old[(a+1)%n],p,C,f,C,N,f,f);
          return
       }
       const [X,Y]=section(path,i,ref),next=[];
       for(let a=0;a<n;a++){
          const [x,y]=circle[n][a];next.push(xyz(p,x*r,X,y*r*flat,Y))
       }
       for(let a=0;a<n;a++){
          const b=(a+1)%n;
          if(old)quad(old[a],old[b],next[b],next[a],C,f,N,f);
          else tri(next[b],next[a],p,k,f);
          if(i===path.length-1)tri(next[a],next[b],p,N,f)
       }
       C=N;old=next
    }
 }
 function ell(p,x,y,z,k,l=k,r=0,n=8,f=0){
    const X=P(cos(r),sin(r),0),Y=P(-sin(r),cos(r),0),up=xyz(p,y,Y,0,X),dn=xyz(p,-y,Y,0,X);
    let top,low;
    for(let i=0;i<=n;i++){
       const [a,b]=circle[n][i%n],A=xyz(p,a*x*.87,X,.454*y,Y,b*z*.87,uZ),B=xyz(p,a*x*.93,X,-.395*y,Y,b*z*.93,uZ);
       if(i){tri(top,A,up,k,f);quad(top,A,B,low,k,f,l,f);tri(B,low,dn,l,f)}
       top=A;low=B
    }
 }
 // Moulded facets with a coloured bevel, used for the orbital rims, jaws and scales.
 function blade(a,b,c,d,m,k,l,shine=0){
    tri(a,b,m,k,shine,k,l,shine,shine);
    tri(b,c,m,k,shine,k,l,shine,shine);
    tri(c,d,m,k,shine,k,l,shine,shine);
    tri(d,a,m,k,shine,k,l,shine,shine)
 }
 function spike(a,b,r,bow,k=basalt,l=chert,m=tip,flat=.76){
    const mid=lerp(a,b,.526);
    ridge([a,add(mid,...bow),b],[r,r*.586,0],k,l,m,flat,uX,6)
 }
 function head(){
    const q=pose,F=(x,y,z)=>skull(q,x,y,z),J=(x,y,z)=>jaw(q,x,y,z);
    const heat=max(burst,charge,molt),col=pelt(slate),edge=pelt(blueIron);
    // [distance, half width, crown height, gum line]. The upper lip steps
    // around the fangs, while the mandible rotates around the cheek joint.
    function shell(B,rows,upper){
       let prev;
       for(let i=0;i<rows.length;i++){
          const [z,w,top,bot]=rows[i],h=top-bot;
          const pts=[B(0,top,z),B(w*.67,top-h*.13,z),B(w,bot+h*.44,z),B(.94*w,bot,z),
             B(.58*w,bot-h*.031,z),B(0,bot-h*.046,z),B(-.58*w,bot-h*.031,z),
             B(-.94*w,bot,z),B(-w,bot+h*.44,z),B(-w*.67,top-h*.13,z)];
          const k=upper?[edge,col,basalt,0x27131d,0x45191b]:[0x481923,0x391923,basalt,col,0x544149];
          for(let a=0;a<10;a++){
             const b=(a+1)%10,s=min(a,9-a);
             const c=k[s];
             if(i)quad(prev[a],prev[b],pts[b],pts[a],c,.022,c,.019);
             if(i===0||i===rows.length-1)tri(pts[a],pts[b],B(0,bot+.481*h,z),col,.024)
          }
          prev=pts
       }
    }
    shell(F,[[-.131,.094,.094,-.081],[-.052,.156,.135,-.053],[.055,.159,.117,-.038],
       [.139,.127,.091,-.044],[.197,.097,.069,-.047],[.276,.085,.052,-.033],
       [.341,.097,.066,-.041],[.381,.081,.051,-.05],[.403,.045,.029,-.051]],true);
    shell(J,[[-.086,.108,-.022,-.122],[.037,.141,-.041,-.133],[.151,.11,-.056,-.116],
       [.236,.084,-.056,-.102],[.331,.082,-.061,-.095],[.385,.045,-.063,-.086]],false);
    const mouth=rgb(0x731020,0xff6028,heat),pulp=rgb(0xa72428,0xffc662,heat);
    for(let s of [-1,1]){
       const A=(x,y,z)=>F(s*x,y,z),L=(x,y,z)=>J(s*x,y,z);
       // Stretch the corners of the mouth. Keep the dark cavity behind the teeth.
       quad(A(.128,-.032,.051),A(.114,-.036,.161),L(.097,-.063,.159),L(.129,-.056,.037),0x310f18,.085,mouth,.22+.57*heat);
       quad(A(0,-.036,.115),A(.108,-.036,.139),L(.092,-.057,.141),L(0,-.053,.123),pulp,.49+heat,mouth,.42+heat);
       quad(L(0,-.041,.085),L(.094,-.043,.116),L(.042,-.058,.337),L(0,-.051,.364),mouth,.4+.48*heat,0xb62830,.36);
       // Long canine pairs, smaller teeth continue around the tip of the snout.
       for(let i=0;i<11;i++){
          const z=.139+i*.0265,w=i<2?.115-.01*i:i<9?.084-.003*sin(i):i===9?.056:.023;
          const h=(i===1?.066:i===7?.067:i===8?.047:.022+.01*(i%3)),g=-.033+.011*sin(i*.38);
          const r=i===1||i===7?.0135:.0086;
          ridge([A(w,g,z),A(w-.002,g-h*.66,z-.003),A(w-.005,g-h-.012,z-.014)],[r,r*.59,0],chert,tip,ivory,1,uX,5,.15);
          if(i<10){
             const x=i<2?.102-.007*i:i<8?.075:.067-.025*(i-8),d=z+.013;
             tube(L(x,-.066,d),L(x+.004,i===6?-.008:-.032-.005*(i%2),d-.008),i===6?.012:.008,0,chert,ivory,.08,.19,5)
          }
       }
       // Zygomatic arch, swept cheek spurs and underside of the jaw.
       blade(A(.15,.038,.103),A(.129,.068,-.077),A(.203,-.032,-.178),A(.162,-.059,.022),A(.196,.004,-.033),basalt,edge);
       blade(A(.123,-.006,.173),A(.17,.026,.071),A(.207,-.063,-.091),A(.148,-.059,.047),A(.181,-.016,.049),ink,col);
       blade(L(.1,-.061,.174),L(.147,-.044,.04),L(.148,-.105,-.036),L(.091,-.115,.112),L(.147,-.102,.062),soot,pelt(slate));
       for(let i=0;i<3;i++){
          const x=.109+.02*i,y=.064-i*.058,z=-.054+.022*i;
          spike(A(x,y,z),A(.257-.022*i,y+.021-i*.052,z-.271+i*.028),.045-.005*i,[.012*s,-.017,-.012],soot,slate,0xb29676)
       }
       spike(L(.073,-.106,.054),L(.083,-.21,-.121),.028,[.011*s,-.018,.021],ink,slate,chert);
       // Recessed eye under an overhanging bone ridge. Small dark vertical pupil.
       const B=(x,y,z)=>A(.137+.74*x-.643*z,.034+y+.21*x,.133+.643*x+.74*z);
       const blink=pow(clamp((cos(1.303*q.t+2.9)-.994)/.006),2)*(1-heat),eyeH=1-.91*blink;
       const pupil=B(.003,-.003,.024);
       blade(B(-.069,.014,0),B(.001,.037,.007),B(.065,.014,-.003),B(.021,-.035,0),B(.01,0,.017),jet,jet);
       const iris=(x,y,z)=>B(x,y*eyeH,z);
       blade(iris(-.041,-.001,.017),iris(-.002,.012,.022),iris(.042,.01,.015),iris(.012,-.016,.021),iris(0,-.004,.026),0xff5509,0xffed70,1.27);
       tri(iris(-.031,-.002,.021),iris(.032,.006,.021),iris(.004,-.014,.025),0xffeb7c,1.19);
       quad(iris(.001,-.014,.029),iris(.006,-.004,.029),iris(.002,.009,.029),iris(-.004,-.003,.029),jet);
       disc(pupil,.084,.071,0xff6316,(.52+.23*heat)*eyeH,.008);
       blade(B(-.063,.048,-.018),B(.009,.075,.007),B(.115,.092,-.123),B(.044,.009,-.002),B(.018,.026,.037),basalt,edge);
       blade(B(-.07,.001,.006),B(-.04,.044,.009),B(.035,.051,.019),B(.057,.011,.016),B(-.008,.014,.038),soot,pelt(scaleEdge));
       spike(A(.125,.081,.047),A(.232,.162,-.189),.037,[s*.019,-.014,0],basalt,slate,chert);
       // Bridge, raised nostrils and the hook at each end of the jaw.
       blade(A(.014,.089,.161),A(.077,.076,.163),A(.092,.012,.295),A(.023,.054,.278),A(.072,.066,.214),basalt,edge);
       blade(A(.033,.069,.317),A(.087,.053,.323),A(.077,.023,.382),A(.034,.052,.391),A(.065,.074,.357),ink,edge);
       const N=A(.067,.055,.371);
       quad(A(.042,.067,.379),A(.072,.067,.362),A(.084,.048,.372),A(.056,.044,.386),black);
       tri(A(.052,.062,.382),A(.08,.052,.371),A(.058,.048,.387),0xbb3418,.49+.64*heat);
       if(heat>.018)disc(N,.055,.053,0xff4f0a,.54*heat,.018);
       // Ankle-thick paired horns grow out of the brows and rake backwards.
       const horn=[A(.076,.079,.032),A(.124,.128,-.053),A(.176,.189,-.163),
          A(.196,.207,-.279),A(.197,.245,-.399),A(.211,.293,-.477)];
       ridge(horn,[.068,.063,.046,.029,.014,0],hornRoot,0x725644,tip,.88,uX,9);
       for(let i=0;i<3;i++){
          const a=horn[i],b=horn[i+1],r=[.069,.061,.044][i];
          tube(lerp(a,b,.21),lerp(a,b,.44),r,r*1.017,i?hornRoot:basalt,i?chert:slate,.018,.044,8,.906,uX)
       }
       blade(A(.006,.12,-.098),A(.031,.114,.131),A(.106,.066,.092),A(.116,.118,-.067),A(.061,.151,-.028),basalt,edge);
       blade(A(.021,.09,.029),A(.152,.11,.001),A(.153,.118,-.125),A(.106,.143,-.175),A(.133,.152,-.076),soot,col)
    }
    for(let i=0;i<5;i++){
       const z=.259-i*.089,h=[.052,.082,.104,.122,.111][i],r=.017+.006*i;
       blade(F(0,h-.005,z+.051),F(r*1.38,h-.019,z),F(0,h+.049,z-.092),F(-r*1.38,h-.019,z),F(0,h+.024,z),ink,edge)
    }
    spike(F(0,.051,.332),F(0,.126,.304),.026,[0,.005,.009],basalt,chert,tip,.84);
    spike(J(0,-.09,.244),J(0,-.135,.145),.024,[0,-.008,.01],soot,slate,chert);
    if(heat>.015){
       const glow=jaw(q,0,-.045,.26,.5);
       disc(glow,.217,.17,0xff4514,heat*.72,.074);
       disc(jaw(q,0,-.038,.369,.48),.108,.081,0xff9d2a,heat*.86,.025)
    }
 }
