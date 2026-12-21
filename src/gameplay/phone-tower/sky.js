// Heights are milestones in this pocket game, not a scale model of Earth.
const skyStops=[
 [0,'街角','City','#45a3d5','#8bd7ea','#ffe0aa'],
 [8,'高空','Updraft','#3587dc','#77c7f1','#ffe9b9'],
 [17,'云海','Cloud sea','#4054b2','#ce94c1','#ffe5b3'],
 [29,'星空','Orbit','#10184c','#394597','#d78eaf'],
 [44,'行星','Planets','#0c123c','#302269','#8064b9']
];
function skyZone(n){
 let i=0;while(i<skyStops.length-1&&n>=skyStops[i+1][0])i++;return i
}
function skyScenery(c){
 const TAU=Math.PI*2;
 const unit=i=>{const v=Math.sin(i*13.777+38.217)*43267.974;return v-Math.floor(v)};
 const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
 const tint=(a,b,t)=>{
   const channel=i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t);
   return 'rgb('+channel(1)+','+channel(3)+','+channel(5)+')'
 };
 const dot=(x,y,r,f)=>{c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()};
 function cloud(x,y,size,far=false){
   c.save();c.translate(x,y);c.scale(size,size);
   c.fillStyle=far?'#fff5e2':'#fff9ef';
   c.beginPath();c.moveTo(-1,0);
   c.bezierCurveTo(-.97,-.21,-.83,-.31,-.58,-.28);
   c.bezierCurveTo(-.52,-.55,-.21,-.64,-.06,-.55);
   c.bezierCurveTo(.25,-.85,.61,-.58,.61,-.29);
   c.bezierCurveTo(.84,-.32,.97,-.2,1,0);
   c.quadraticCurveTo(.45,.08,-1,0);c.fill();
   c.fillStyle='#7c95de33';c.beginPath();c.moveTo(-.72,.02);
   c.quadraticCurveTo(.23,-.16,.83,0);c.lineTo(-.72,.02);c.fill();
   c.restore()
 }
 function city(w,h,level,t){
   const shift=smooth(level/11),horizon=h*(.663+.55*shift);
   c.save();c.translate(0,horizon);
   for(let k=0;k<2;k++){
     c.fillStyle=k?'#80b6c8':'#b1ced4';c.beginPath();c.moveTo(0,h);
     for(let i=0;i<=24;i++)c.lineTo(i*w/24,-w*(.28+.079*Math.sin(i*.53)+unit(i+31*k)*.129-k*.098));
     c.lineTo(w,h);c.fill()
   }
   for(let k=0;k<2;k++){
     const span=k?.137*w:.076*w;
     for(let j=-1;j<Math.ceil(w/span)+1;j++){
       const id=j+20*k,x=span*(j-.33*k),bw=span*.94;
       const y=-w*(.06+unit(id)*.24-.028*k)+shift*w*.16*k;
       c.fillStyle=k?['#608baa','#5088a4','#76a3b5'][Math.floor(unit(63+id)*3)]:'#81b2c7';
       c.fillRect(x,y,bw,w);
       c.fillStyle='#36587d55';c.fillRect(x+bw*.72,y,bw*.28,w);
       c.fillStyle='#e7f9f248';c.fillRect(x,y,bw*.8,1.4);
       if(unit(id+72)>.55)c.fillRect(x+.4*bw,y-.026*w,bw*.28,.026*w);
       if(k){
         for(let a=0;a<3;a++)for(let b=0;b<7;b++){
           c.fillStyle=unit(id*2+a+7*b)>.8?'#ffe4a48f':'#a0d8dc6e';
           c.fillRect(x+bw*(.08+.22*a),y+w*(.018+.036*b),bw*.125,w*.017)
         }
       }
     }
   }
   const x=w*.792,top=-w*.344;
   c.fillStyle='#35608c';c.fillRect(x-1,top-w*.125,2,w*.41);
   for(const side of [-1,1]){
      c.beginPath();c.moveTo(x,top);c.lineTo(x+w*.027*side,top+w*.298);c.lineTo(x,0);c.fill()
   }
   dot(x,top,w*.035,'#35608c');dot(x-w*.006,top-w*.009,w*.022,'#75aac4');
   c.fillStyle='#f3c47d';c.fillRect(x-w*.039,top-1,w*.078,2);
   c.fillStyle='#315777';c.fillRect(0,-w*.019,w,h);
   c.fillStyle='#264866';c.fillRect(0,w*.097,w,h);
   c.fillStyle='#70adbd';c.fillRect(0,w*.125,w,h);
   const train=(t*.053%1.4-.38)*w;
   c.fillStyle='#fce9b9';c.fillRect(train,-.067*w,.34*w,.048*w);
   c.fillStyle='#377daf';c.fillRect(train+.02*w,-.058*w,.31*w,.019*w);
   for(let j=0;j<5;j++)c.fillRect(train+w*(.012+.07*j),-.027*w,w*.047,w*.006);
   for(let j=0;j<10;j++)dot(w*(.02+.113*j),w*.058,w*(.055+unit(77+j)*.051),j%3?'#29646e':'#378079');
   c.restore()
 }
 function balloon(x,y,r){
    c.save();c.translate(x,y);c.scale(r,r);
    c.fillStyle='#f06c48';c.beginPath();c.moveTo(-.23,.89);
    c.bezierCurveTo(-.91,.04,-1.36,-1.12,0,-1.24);
    c.bezierCurveTo(1.36,-1.12,.91,.04,.23,.89);c.fill();
    c.fillStyle='#ffdc80';c.beginPath();c.moveTo(-.12,.89);
    c.bezierCurveTo(-.42,-.04,-.58,-1.19,0,-1.24);
    c.bezierCurveTo(.58,-1.19,.42,-.04,.12,.89);c.fill();
    c.fillStyle='#83514c';c.fillRect(-.2,1.07,.4,.32);
    c.strokeStyle='#775660';c.lineWidth=.062;
    for(const s of [-1,1]){
      c.beginPath();c.moveTo(.21*s,.81);c.lineTo(.16*s,1.15);c.stroke()
    }
    c.restore()
 }
 function planet(x,y,r,k,t){
   c.save();c.translate(x,y);c.rotate(-.37);
   const shades=[['#ffdf8d','#ed766b','#602477'],['#9dffcc','#39bac8','#3a379b'],['#dfc0ff','#945acb','#471869']][k%3];
   const ring=(a,b)=>{
     c.beginPath();c.ellipse(0,0,r*1.62,r*.38,0,a,b);
     c.lineWidth=r*.118;c.strokeStyle='#ffe7a4cf';c.stroke();
     c.beginPath();c.ellipse(0,0,r*1.79,r*.443,0,a,b);
     c.lineWidth=r*.024;c.strokeStyle='#fff7cbc7';c.stroke()
   };
   ring(Math.PI,TAU);
   const grad=c.createRadialGradient(-r*.43,-r*.48,r*.09,0,0,r*1.03);
   grad.addColorStop(0,shades[0]);grad.addColorStop(.59,shades[1]);grad.addColorStop(1,shades[2]);
   dot(0,0,r,grad);c.save();c.clip();
   for(let j=0;j<6;j++){
      c.strokeStyle=j%2?'#fff2ba45':'#903a7152';c.lineWidth=r*(j===1?.13:.049);
      c.beginPath();c.moveTo(-r,r*(j*.317-.94));
      c.quadraticCurveTo(0,r*(j*.317-.62),r,r*(j*.317-.94));c.stroke()
   }
   c.restore();ring(0,Math.PI);dot(r*(1.47+.13*Math.sin(t*.42)),-r*.81,r*.104,'#ffd69b');
   c.restore()
 }
 return function drawSky(w,h,alt,t){
   const k=skyZone(alt),a=skyStops[k],b=skyStops[Math.min(k+1,skyStops.length-1)];
   const blend=smooth((alt-a[0])/Math.max(1,b[0]-a[0]));
   const grad=c.createLinearGradient(0,0,0,h);
   grad.addColorStop(0,tint(a[3],b[3],blend));grad.addColorStop(.54,tint(a[4],b[4],blend));grad.addColorStop(1,tint(a[5],b[5],blend));
   c.fillStyle=grad;c.fillRect(0,0,w,h);
   const night=smooth((alt-14)/15),r=Math.min(w,h*.75);
   if(night<1){
     c.save();c.globalAlpha=1-night;
     const sx=w*.83,sy=h*(.32+Math.min(alt,19)*.021),sun=r*.091;
     const halo=c.createRadialGradient(sx,sy,sun*.6,sx,sy,sun*2.9);
     halo.addColorStop(0,'#fffaccad');halo.addColorStop(1,'#fffacc00');
     dot(sx,sy,sun*2.9,halo);dot(sx,sy,sun,'#fff9d6');c.restore()
   }
   if(night>0){
     c.save();
     for(let i=0;i<68;i++){
       c.globalAlpha=night*(.58+.35*Math.sin(t*1.42+i*.88));
       const px=w*unit(i+1),py=h*((unit(i*3+511)+alt*.006)%1);
       dot(px,py,i%7?Math.max(.52,r*.0021):1.28,'#fff5ca');
       if(i%13===0){c.fillRect(px-.44,py-3,.88,6);c.fillRect(px-3,py-.44,6,.88)}
     }
     c.globalAlpha=night;
     const horizon=h*(.869+.05*Math.sin(alt*.06));
     c.beginPath();c.arc(w*.32,horizon+w*1.93,w*1.93,0,TAU);
     c.strokeStyle='#70ddffbd';c.lineWidth=r*.039;c.stroke();
     c.fillStyle='#216cb2';c.fill();c.lineWidth=r*.012;c.strokeStyle='#d0ffff';c.stroke();
     dot(w*.32,horizon+w*1.98,w*1.93,'#243e8c');c.restore()
   }
   if(alt<13)city(w,h,alt,t);
   if(alt<34){
     c.save();const opacity=1-smooth((alt-23)/11);
     for(let i=0;i<9;i++){
        const x=((unit(i+94)*1.7+t*(.005+.0012*(i%3)))%1.68-.34)*w;
        const y=((unit(i+83)*1.35+.019*alt)%1.25-.07)*h;
        c.globalAlpha=opacity*(.33+.35*unit(i+99));
        cloud(x,y,r*(.083+.104*unit(51+i)),i%3===0)
     }
     if(alt>.3&&alt<20){
       c.globalAlpha=smooth(alt/3)*(1-smooth((alt-15)/5));
       balloon(w*(.14+.046*Math.sin(t*.33)),h*(.16+alt*.04)+3*Math.sin(t*.57),r*.059)
     }
     if(alt>6){
       c.globalAlpha=opacity*.91;
       for(let i=-1;i<7;i++)cloud(w*((i+.36*Math.sin(t*.14))*.214),h*(.97+.027*Math.sin(i+t*.32)),r*(.24+.09*unit(i+47)))
     }
     c.restore()
   }
   if(alt>29){
     c.save();c.globalAlpha=smooth((alt-29)/9);
     const x=w*(.08+((t*.021)%1.37)),y=h*(.25+.12*Math.cos(t*.135));
     c.translate(x,y);c.rotate(-.28);
     c.fillStyle='#dfefff';c.fillRect(-.048*r,-.004*r,.096*r,.008*r);
     c.fillStyle='#7bb4ff';for(const a of [-1,1])c.fillRect(a*.05*r-.022*r,-.016*r,.044*r,.032*r);
     c.fillStyle='#ffcb67';c.fillRect(-.016*r,-.019*r,.032*r,.038*r);c.restore()
   }
   if(alt>37){
     const n=Math.floor((alt-37)/28),p=(alt-37)%28;
     c.save();c.globalAlpha=smooth(p/7)*smooth((28-p)/4);
     planet(w*(n%2?.18:.82),h*(.251+p*.011),r*.136,n,t);c.restore()
   }
 }
}
