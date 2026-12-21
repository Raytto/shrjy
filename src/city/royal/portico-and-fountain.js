// Main entrance: a deep stone reveal with a bronze storefront behind it.
// Two side doorways and a broad accessible central lane lead to the double-height hall.
function clockPortico(b,f,p){
 const half=1.5*p,tan=0xdecbae,frame=0x4c4141,slate=0x252c30,cream=0xf7e2bb;
 for(const s of [-1,1]){
   for(let l=0;l<2;l++){
     // Square limestone plinth, broad chamfered inner return and
     // horizontal joints. The bronze doors keep their old clear widths.
     const X=s*(half+1.233),y=(l+.5)*b.step,t=(l+1)*b.step;
     const panel=f.put(l,'core',X,y,.245,4.42,b.step+.014,2.061,tan,48);
     f.trim(panel,X,y,1.284,4.085,4.159,.396,tan,48);
     f.trim(panel,X-s*2.164,y,.641,.342,4.16,1.817,0xd6c3aa,48);
     for(let k=0;k<4;k++){
        f.trim(panel,X+k*.961*s-1.48*s,y,1.496,.031,4.145,.028,0xab9575);
        f.trim(panel,X,t-.073-k*1.052,1.443,4.39,.057,.273,0x816749);
        if(!l)f.trim(panel,X,t-.008-k*1.052,1.412,4.54,.101,.428,0xcbb698,48)
     }
     if(l){
        f.trim(panel,X,t-.73,1.561,2.301,1.55,.422,0x9e8267,48);
        f.trim(panel,X,t-.59,1.809,2.19,1.355,.29,0xc7aa89,48);
        f.trim(panel,X,t-.512,2.039,1.878,1.133,.252,tan,48);
        f.trim(panel,X,t-.097,.69,4.823,.25,2.291,cream,48)
     }
     if(!l){
        f.trim(panel,X,.264,1.133,4.814,.536,1.329,0xb69a73,48);
        const side=X;
        f.trim(panel,side,2.239,1.713,.656,1.041,.342,frame);
        f.light(panel,side,2.226,1.904,.476,.91,.136,cream,0xffbd6a);
        f.trim(panel,side,2.813,1.849,.871,.121,.698,frame);
        f.trim(panel,side,1.714,1.849,.804,.103,.623,frame);
        for(let r of [-1,1])f.trim(panel,side+r*.107,2.224,1.984,.049,.932,.068,0x72532f)
     }
   }
   const end=f.put(0,'wall',s*7.29,1.61,-.281,1.246,3.28,.401,slate,5);
   f.trim(end,s*7.29,1.53,-.041,.968,2.92,.137,0x6b8087,6);
   f.trim(end,s*7.29,.287,.081,1.27,.571,.229,frame);
   f.trim(end,s*7.29,3.56,.172,1.341,1.039,.951,frame);
   for(let j=0;j<2;j++){
      const x=s*(2.283+j*3.216);
      const o=f.put(0,'wall',x,1.692,-.34,j?2.436:1.197,3.31,.332,0x574b3e,5);
      f.trim(o,x,1.76,-.165,j?2.199:.947,2.977,.143,0x6b8087,6);
      f.trim(o,x,.334,-.09,j?2.208:1.061,.316,.171,0x403c36);
      for(let r of [-1,1]){
         f.trim(o,x+r*(j?1.09:.484),1.736,-.065,.117,3.122,.224,frame);
         f.trim(o,x+r*(j?.963:.331),1.328,.101,.052,.757,.081,0xcdab74,5)
      }
      f.trim(o,x,1.424,-.073,j?2.116:.952,.089,.195,0xd7c8a7);
      if(j===0)f.light(o,x,3.211,-.023,1.038,.063,.135,0xd1ba94,0xffbb54)
   }
 }
 const h=f.put(0,'lintel',0,3.527,.066,15.916,.777,1.129,frame,4);
 for(let j=0;j<7;j++){
   f.trim(h,(j-3)*1.897,3.511,.642,1.79,.493,.071,0x3c3734);
   f.light(h,(j-3)*1.897,3.114,.337,.232,.05,.218,cream,0xffcb85);
   for(let s of [-1,1])f.trim(h,(j-3)*1.897+.093*s,3.514,.753,.029,.417,.055,0xc8a572,4,0,0,s*.586)
 }
 const top=f.put(1,'lintel',0,4.521,.31,15.854,1.301,1.716,tan,48);
 f.trim(top,0,3.906,.232,16.112,.144,2.031,0x917a5d,48);
 f.trim(top,0,4.012,.418,16.192,.11,1.951,cream,48);
 f.trim(top,0,4.561,1.187,7.371,1.086,.081,0xffffff,341);
 f.light(top,0,3.814,1.069,12.876,.039,.106,0xfff2cb,0xffbd64);
 for(let s of [-1,1]){
    const w=7.84,x=s*3.92;
    const o=f.put(1,'wall',x,6.613,-.253,w,2.957,.287,0x658da2,6);
    f.trim(o,0,6.628,-.227,.731,3.316,.847,tan,48);
    f.trim(o,x,8.015,-.011,w+.057,.438,1.438,tan,48);
    for(let i=0;i<5;i++)f.trim(o,x+(i-2)*1.313,6.593,-.055,.046,2.83,.068,0xabc0bf);
    for(let i=0;i<19;i++)f.trim(o,x+(i-9)*.412,8.029,.744,.132,.496,.257,0xb79e7b,4)
 }
 const crest=f.put(1,'trim',0,5.853,.341,.721,1.3,.24,tan,48);
 f.trim(crest,0,5.873,.476,.492,1.007,.074,0xbba482,4);
 for(let i=-2;i<=2;i++)f.trim(crest,i*.076,5.766,.543,.043,.86-abs(i)*.153,.085,0x715638)
}
// Bronze waterfall and two stair-flights to the forecourt. Every tier is on its own collision slab.
function clockFountain(b){
 const f=streetSide(b,1,b.w*1.044,b.d*1.044),stone=0xb5926f,honey=0xd3b684,pale=0xffebbe;
 const t=f.put(0,'step',0,.062,1.289,13.931,.124,2.587,0xa6a49e,48);
 f.trim(t,0,.141,2.481,13.956,.048,.231,0x56575a);
 for(let side of [-1,1]){
   const tree=f.put(0,'bench',side*5.357,.566,.822,.839,.907,1.028,0x4c4942,48);
   f.trim(tree,side*5.357,.973,.813,.934,.069,1.14,stone);
   f.trim(tree,side*5.357,1.258,.817,.184,.886,.19,0x644a37);
   for(let i=0;i<5;i++)f.trim(tree,side*5.357+.138*cos(i*2.25),1.47+.209*i,.897+.12*sin(i*2.25),1.225-.167*i,.35,.934-.089*i,i%2?0x244c31:0x395834,52);
   const island=f.put(0,'bench',side*5.717,.37,6.702,1.693,.743,3.056,0xb69a75,48);
   f.trim(island,side*5.717,.736,6.702,1.81,.188,3.232,0xd5ba96,48);
   for(let i=0;i<11;i++){
     const x=side*5.717+.53*cos(2.4*i),z=6.702+1.139*sin(i*2.4);
     f.trim(island,x,.961,z,.586,.392+.17*cos(1.4*i),.614,i%3?0x577344:0x365133,52);
     f.trim(island,x-.037,1.17+.074*cos(1.4*i),z+.072,.21,.208,.268,i%2?0xd5474c:0xc54852,52)
   }
   const a=f.put(0,'bench',side*5.671,.704,8.36,1.246,1.431,1.127,stone,48);
   f.trim(a,side*5.671,1.411,8.36,1.456,.193,1.317,honey,48);
   f.trim(a,side*5.671,1.737,8.36,.61,.697,.658,0x453730);
   f.light(a,side*5.671,1.874,8.36,.526,.716,.542,pale,0xffb349);
   f.trim(a,side*5.671,2.23,8.36,.775,.11,.78,0x544032);
   for(let s of [-1,1])for(let v of [-1,1])f.trim(a,side*5.671+s*.263,1.865,8.36+v*.27,.054,.668,.06,0x46352b)
   for(let i=0;i<4;i++){
      const q=f.put(0,'step',side*7.911,.13+.066*i,8.89-i*.508,2.287,.26+.132*i,.521,0xcbb497,48);
      f.trim(q,side*7.911,.215+.132*i,9.135-i*.508,2.26,.046,.083,0x846548,4)
   }
   for(let i=0;i<3;i++)f.put(0,'step',side*7.911,.2835-.0735*i,6.862-i*.536,2.287,.567-.147*i,.546,0xb39576,48)
 }
 for(let i=0;i<4;i++){
    const W=10.243-i*.748,D=3.971-i*.937,q=8.676-i*.365,Y=.284+i*.278;
    const a=f.put(0,'bench',0,Y-.143,q,W,.287,D,i===3?0xb67b49:stone,48);
    f.trim(a,0,Y-.016,q,W+.08,.08,D+.064,honey,48);
    f.trim(a,0,Y+.037,q,W-.041,.073,D-.044,i===3?0xe19c4e:0xbe9160,48.375);
    const d=q+D*.5,tint=i===3?0xddab69:0xd9be91;
    f.trim(a,0,Y-.066,d+.046,W-.266,.254,.075,tint,48.375);
    const n=10-i;
    for(let j=0;j<n;j++){
       const x=(W-.59)*((j+.5)/n-.5);
       f.trim(a,x,Y-.188,d+.107,.154,.084,.122,0x725944,4);
       f.light(a,x,Y-.181,d+.171,.091,.041,.039,0xffe6bb,0xffc462)
    }
    waterSteps.push({o:a,a:HPI+b.rot,w:W-.584,jet:i===3?0:10-i,bronze:true,dist:D*.5})
 }
}
