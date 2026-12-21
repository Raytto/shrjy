// West of the clock tower: paired office fronts on Jitai, narrower
// residential wings inside the site and the public double arch opposite.
const RoyalEnsemble=(()=>{
 const bronze=0x715844,pale=0xe8d4b3,sand=0xc9b192,slate=0x38424c,gold=0xffd697;
 function offices(x,z,w,d,H,letter,side,floors){
   const b=pavilionAt(42,x,z,w,d,H,'环球时代中心 '+letter+' 座',{
     floors,skin:669,glass:0xcad1ce,frame:sand,dark:slate,cap:pale,side,dense:1,pitch:2.69,chunk:4,
     sign:344,ratio:.871,rot:.011,roof:false
   });
   const n=b.levels,last=n-1;
   for(let k=0;k<4;k++)for(let l=0;l<n;l++){
      const top=l===last,r=top?.871:1,f=streetSide(b,k,w*r,d*r),L=f.len;
      const y=b.step*l,h=b.step,Y=y+h*.5,edge=l===last-1;
      for(let s of [-1,1]){
         const u=s*(L/2-1.29),v=s*(L*.182);
         const pier=f.put(l,'wall',v,Y,.385,1.963,h,1.261,sand,48);
         f.trim(pier,v+s*1.674,Y,.184,1.584,h,.583,0x534b43,5);
         f.trim(pier,v-.765*s,Y,1.044,.288,h,.226,pale);
         f.trim(pier,v+s*2.394,Y,.368,.545,h,.941,pale,48);
         const corner=f.put(l,'wall',u,Y,.243,top?2.71:3.132,h,1.041,top?0x8ba2b2:sand,top?6:48);
         f.trim(corner,u-1.249*s,Y,.772,.487,h,.318,top?slate:bronze);
         f.trim(corner,u+1.067*s,Y,.79,.486,h,.433,pale,48);
         if(edge||l===0){
            const e=s*(L*.315);
            f.trim(corner,e,y+h-.224,.594,L*.379,.97,1.41,sand,48);
            f.trim(corner,e,y+h+.289,.862,L*.388,.204,1.39,bronze);
            f.light(corner,e,y+h-.741,1.14,L*.369,.088,.124,pale,gold)
         }
         for(const a of [.073,.292,.378]){
            const q=f.put(l,'trim',L*a*s,Y,.34,a===.073?.948:.744,h,.986,pale,48);
            if(!top&&a===.073)f.trim(q,L*a*s,Y,.876,.159,h,.085,bronze)
         }
         if(edge||!l){
            f.trim(pier,v,y+h-.873,1.08,2.328,1.467,.516,pale,48);
            f.trim(pier,v,y+h-.592,1.406,1.557,.872,.239,sand,48);
            f.trim(pier,v,y+h-.211,1.373,2.754,.285,.672,bronze,5)
         }
         if(!l&&k===side){
            f.trim(pier,v,3.943,.704,1.128,6.87,.521,bronze);
            f.trim(pier,v,3.953,.954,.951,6.24,.135,0xb79876,48);
            f.light(pier,v-s*.394,4.073,1.034,.062,5.817,.067,gold,0xffae67)
         }
      }
      // Projecting narrow spandrels frame the windows without covering
      // the bronze chevrons. The first module has a tall retail lobby.
      const count=round((l+1)*floors/n)-round(l*floors/n);
      for(let i=1;i<=count;i++){
         const Y0=y+h*i/count;
         if(l===0&&Y0<=6)continue;
         const bar=f.put(l,'trim',0,Y0-.178,.027,L,.387,.499,sand,48);
         f.trim(bar,0,Y0-.42,.024,L-.066,.126,.386,0x554836,5)
      }
      if(edge||top){
         // Staggered central and side lintels leave a gap for the fins.
         const h1=top?H+1.92:y+h-2.13;
         const o=f.put(l,'wall',0,h1,.11,L*.45,1.74,1.535,bronze,5);
         f.trim(o,0,h1,.89,L*.464,1.12,.372,pale,48);
         f.trim(o,0,h1+.786,.77,L*.47,.163,1.112,slate);
         if(top){
            f.put(l,'wall',0,H+.67,-.22,L,1.37,.641,0x554738,5);
            for(let i=-5;i<=5;i++){
               const D=abs(i)<3?4.41:3.31;
               f.trim(o,i*L*.092,H+D*.5,.284,.411,D,.536,sand,48);
               f.trim(o,i*L*.092,H+D*.5+.19,.54,.171,D+.053,.231,bronze)
            }
         }
      }
   }
   const cabin=blockAt(b,last,'core',0,H+1.54,0,w*.56,3.08,d*.532,0x8e8c87,49);
   band(b,cabin,0,H+3.12,0,w*.57,.282,d*.548,sand,48);
   roofKit(b,H+.03,1)
 }
 function apartments(u,v,w,d,H,side,title,roof){
   const b=pavilionAt(42,u,v,w,d,H,title,{floors:23,skin:669,glass:0xcbceca,frame:sand,dark:slate,cap:pale,side,
     chunk:5,pitch:2.441,retail:1,rot:.011,roof});
   for(let k=0;k<4;k++){
      const f=streetSide(b,k),L=f.len;
      for(let l=0;l<b.levels;l++){
         const h=b.step,Y=h*(l+.5);
         for(let s of [-1,1]){
            const x=s*(k%2?L*.235:L*.34),w=k%2?L*.331:L*.164;
            const p=f.put(l,'wall',x,Y,.324,w,h,.975,k%2?sand:0x68584b,48);
            f.trim(p,x+s*(w*.5-.12),Y,.83,.379,h,.57,pale,48);
            if(k%2){
               for(let i=-2;i<=2;i++)f.trim(p,x,Y+h*i/5,.812,w,.185,.161,bronze)
            }else{
               const count=round((l+1)*b.storeys/b.levels)-round(l*b.storeys/b.levels);
               const [X,Z]=f.pt(x,.821);
               band(b,p,X,Y,Z,w*.571,h,.254,0xc6d3d3,669,f.a,0,0,.25,count/3);
               for(let t of [-1,1])f.trim(p,x+t*w*.416,Y,1.02,.318,h,.657,pale,48)
            }
         }
         const sill=l?Y-h*.5:5.316,cornice=Y+h*.5;
         if(!k||k===2){
            for(let s of [-1,1]){
               const u=L*.143*s;
               const column=f.put(l,'wall',u,(sill+cornice)*.5,.473,1.469,cornice-sill,1.267,sand,48);
               f.trim(column,u,(sill+cornice)*.5,1.144,.717,cornice-sill,.247,pale,48);
               f.trim(column,u,cornice-.347,.864,1.727,.538,1.497,bronze,5)
            }
         }
         if(!l||l===b.levels-2){
            const c=f.put(l,'trim',0,cornice-.312,.456,L+.614,.746,1.19,sand,48);
            f.trim(c,0,cornice-.086,.859,L+.748,.234,1.061,pale,48)
         }
         if(l===b.levels-1){
            const c=f.put(l,'wall',0,H+1.07,-.48,L,2.17,.69,slate);
            f.trim(c,0,H+2.44,0,L*.79,.594,1.05,pale,48);
            for(let i of [-1,1])f.trim(c,i*L*.368,H+1.84,.257,.828,4.41,1.01,sand,48)
         }
      }
   }
 }
 // Faceted stainless steel above dry jets. Segment bounds are deliberately
 // local to each joint, leaving both the arch and the route below it open.
 function arches(){
   const x=-1043,z=-1599;
   const b=site('环球时代中心 · 镜拱水庭',x,z,12,26,12.61,1,0,'monument');
   for(const [u,v,a,r,h] of [[-2.84,-2,.113,7.42,9.13],[.59,1.54,-.227,8.56,11.31],[2.78,6.71,.142,4.59,5.63]]){
      const p=t=>[u+r*cos(t)*sin(a),h*sin(t),v+r*cos(t)*cos(a)];
      for(let i=0;i<20;i++){
         const A=p(i*PI/20),B=p((i+1)*PI/20),d=.193+.491*abs(cos(i*PI/20));
         const o=anchor(b,'trim',x+(A[0]+B[0])/2,(A[1]+B[1])/2,z+(A[2]+B[2])/2,d,abs(A[1]-B[1])+.09,d,0xe5e9e6);
         longBeam(b,o,...A,...B,d,i%4===2?0x758794:i%2?0xbac4cb:0xe6f0f0)
      }
   }
   for(const i of [-1,1]){
      const o=blockAt(b,0,'floor',i*1.04,.025,0,1.03,.05,11.81,0x626b73,5);
      band(b,o,i*1.04,.055,0,.741,.047,11.6,0x7ca0ae,6);
      waterSteps.push({o,a:i*HPI,w:11.3,jet:11})
   }
 }
 function build(){
   offices(558,717,33.2,40.6,81.4,'B',1,18);
   offices(558,817,35.3,34.7,85.42,'C',3,19);
   apartments(606,702,27.8,30.7,84.24,2,'皇庭国际 · 北翼公寓',true);
   apartments(600,816,25.8,33.6,78.62,0,'环球时代中心 D 座',false);
   arches()
 }
 return {build}
})();

// Shudu Plaza keeps the open north-south walk between the sculpture
// garden and Jirui 4th Road. The lower half fans out into a stone apron.
plantYard(42,538,861,756,1037,({g,radar,circle,path,box,pavers})=>{
 const [x,z]=gp(42,669,954);
 g.save();g.translate(x,z);g.beginPath();g.arc(0,-7.4,57,.355,PI-.35);
 g.lineTo(-47,-6.61);g.lineTo(46.5,-6.61);g.closePath();g.fillStyle=radar?'#92826c':'#caba9f';g.fill();
 for(let i=0;i<9;i++){
    g.beginPath();g.arc(0,-7.4,16+i*4.94,.34,PI-.34);g.lineWidth=i%3?.43:1.49;
    g.strokeStyle=i%3?'#968c7e':'#896f56';g.stroke()
 }
 for(let i=-10;i<=10;i++){
    const a=i*.119;
    g.beginPath();g.moveTo(16*sin(a),-7.4+16*cos(a));g.lineTo(57*sin(a),-7.4+57*cos(a));
    g.lineWidth=.27;g.strokeStyle='#7b7064';g.stroke()
 }
 g.restore();
 circle(669,954,15.12,15.12,'#c6b39c');
 circle(669,954,14.43,14.43,'#9d775b',0,1.2);
 path('#c0ad99',9,[668,953],[666,865]);
 path('#936943',1.04,[674,935],[672,865]);
 path('#936943',1.04,[662,935],[660,865]);
 for(const s of [-1,1]){
    box(669+30*s,892,41,11,radar?'#376a52':'#527444');
    if(!radar)for(let i=0;i<6;i++)box(669+(13+i*7)*s,899,2.6,4.6,'#998b77')
 }
},1);
function shuduTerrace(){
 const [x,z]=gp(42,669,954);
 for(let i=-10;i<=10;i++){
    const a=i*.118;
    if(abs(i)<2||abs(i)===7)continue;
    const r=abs(i)<7?48.69:44.12;
    const u=x+r*sin(a),v=z-7.4+r*cos(a),w=r*.114;
    const h=.481+.045*(abs(i)%2);
    const p=piece(null,'bench',u,h/2,v,w,h,1.722,0x947e64,48,0,a);
    p.oriented=true;p.ow=w;p.od=1.722;p.oc=cos(a);p.os=sin(a);
    form(p,u,h+.078,v,w+.035,.166,1.758,0xdbc299,48,a);
    form(p,u+.49*sin(a),h+.35,v+.49*cos(a),w-.121,.61,.649,i%3?0x548047:0x8d9f58,52,a);
    form(p,u-.86*sin(a),.315,v-.86*cos(a),w*.923,.085,.086,0xffdda3,7,a);
    if(i%2===0)compactTree(x+(r+2.86)*sin(a),z-7.4+(r+2.86)*cos(a),1.15,i+30)
 }
 for(let k of [-1,1]){
    const v=z-48;
    const e=piece(null,'trim',x+24*k,3.54,v,28.41,.423,6.67,0x514333,5);
    for(let i=-7;i<=7;i++)form(e,x+24*k+i*1.881,3.794,v,.84,.28,7.133,0xb98658,51,.016);
    for(let i of [-1,1]){
       form(e,x+24*k,3.441,v+i*3.329,28.61,.28,.126,0xfad398,7);
       for(let j=-1;j<=1;j++){
          const u=x+24*k+j*12;
          const p=piece(null,'core',u,1.79,v+i*2.91,.449,3.58,.448,0x60584a,5);
          form(p,u,.415,p.z,.777,.83,.81,0xbaab89,48)
       }
    }
    for(let i=-2;i<=2;i++)parkBench(x+24*k+i*5.29,v,0,'蜀都赢品广场 · 花廊')
 }
 kioskSign(42,683,881,8.4,PI,160)
}
