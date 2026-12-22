// ─── surface.js ───
const tileSize=lightScene?128:isTouch?256:512;
// Reserve the same two random samples for each pixel as the original
// renderer. Draw the expensive grain later in tile-sized idle slots, so
// the login form can be used while these 60 material swatches are painted.
const cityGrain=[];
function reserveSamples(count){
 let mul=1664525,add=1013904223;
 for(;count;count>>>=1){
   if(count&1)seed=(Math.imul(seed,mul)+add)>>>0;
   add=Math.imul(add,mul+1);mul=Math.imul(mul,mul)
 }
}
function* grainSteps(){
 const saved=seed;
 let done=0;
 for(const paint of cityGrain){
   paint();done++;
   if(done%4===0||done===cityGrain.length)StreetStart.checkpoint(0,done+' / '+cityGrain.length);
   yield
 }
 cityGrain.length=0;seed=saved
}
function paintCity(){
 const C=document.createElement('canvas'),n=tileSize;C.width=C.height=n*8;
 const c=C.getContext('2d',{willReadFrequently:true});
 const rc=(x,y,w,h,a)=>{c.fillStyle=a;c.fillRect(x,y,w,h)};
 const stroke=(x,y,w,h,a,b)=>{c.strokeStyle=a;c.lineWidth=b;c.strokeRect(x,y,w,h)};
 const grad=(x,y,w,h,a,b)=>{const g=c.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g};
 function begin(i,bg){
   c.save();c.translate(i%8*n,floor(i/8)*n);c.scale(n/512,n/512);c.beginPath();c.rect(0,0,512,512);c.clip();
   rc(0,0,512,512,bg);
 }
 function finish(i,grain=0,mask=0){
   c.restore();if(!grain&&!mask)return;
   // Keep the same random sequence for construction and gameplay.
   const first=seed,samples=isTouch?256:512;reserveSamples(samples*samples*2);
   cityGrain.push(()=>{
     let cursor=first;
     let x=i%8*n,y=floor(i/8)*n;let raw=c.getImageData(x,y,n,n),d=raw.data;
     for(let k=0;k<d.length;k+=4){
       if(mask&&d[k+2]>d[k]+15&&d[k+2]>72)d[k+3]=150;
       // Use the same 32-bit sequence locally. Avoid global RNG writes
       // and retain the clamped-array rounding of the original colours.
       const a=(Math.imul(cursor,1664525)+1013904223)>>>0;
       cursor=(Math.imul(a,1664525)+1013904223)>>>0;
       const q=((a+cursor)/4294967296-1)*grain;d[k]+=q;d[k+1]+=q;d[k+2]+=q;
     }
     c.putImageData(raw,x,y);
   });
 }
 const text=(s,x,y,size,color,font='Impact, Arial Black, sans-serif',wid=448,bold=false)=>{
 c.font=(bold?'bold ':'')+size+'px '+font;c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y,wid)};
 function brick(kind){
 const rows=kind===1?6:22,h=512/rows,b=kind===1?256:86;
 for(let j=0;j<rows;j++)for(let k=-1;k<ceil(512/b);k++){
  let x=k*b+j%2*b*.5,y=j*h;
  rc(x+.8,y+.8,b-1.8,h-1.6,'rgba(35,18,2,'+rr(.015,.16)+')');
  rc(x+.8,y+.9,b-2,2,'#FFFFFF25');rc(x,y+h-2,b,2,'#331a0f49');
 }
 }
 begin(0,'white');finish(0);
 begin(1,'#696875');
 for(let i=0;i<330;i++){
 let u=rnd()*512,v=rnd()*512,r=rr(3,68);let g=c.createRadialGradient(u,v,0,u,v,r);
 g.addColorStop(0,pick(['#e8e3cd16','#2a323723','#41352c18','#cdd1e214']));g.addColorStop(1,'#67666c00');rc(u-r,v-r,r*2,r*2,g)
 }
 for(let j=0;j<8;j++){
   let x=rnd()*512,y=rnd()*512;
   c.strokeStyle='#24272b88';c.lineWidth=rr(.4,1.7);c.beginPath();c.moveTo(x,y);
   for(let i=0;i<10;i++){x+=rr(-12,12);y+=rr(-4,13);c.lineTo(x,y)}
   c.stroke();
 }
 finish(1,57);
 begin(2,'#dbd9d1');
 for(let x=0;x<512;x+=128)for(let y=0;y<512;y+=128){rc(x,y,128,128,'#797874');rc(x+2,y+2,125,125,pick(['#c3c2bd','#dad9d2','#cecdc5','#cbc9c6']));stroke(x+4,y+4,121,121,'#fff4',2)}
 finish(2,33);
 begin(3,'#f6f4ea');brick(1);finish(3,19);
 for(let i=4;i<8;i++){begin(i,'#ffffff');if(i===4){rc(0,0,512,512,grad(0,0,0,512,'#fff','#c2bfd3'))}finish(i,i===4?7:0)}
 function panel(i){
 const brickwall=[10,11,18,19].includes(i),office=[12,13,14,15].includes(i),shop=i>=20,wide=office||shop;
 const blue=[14,15,22,23].includes(i),lit=i%2===1;
 const light=office?'#ede8dc':brickwall?'#e2cead':shop?'#3a4e55':'#ead8b6';
 const dark=office?'#777875':brickwall?'#954e41':shop?'#1e2b33':'#9e8668';
 begin(i,brickwall?'#b86551':light);
 if(brickwall)brick(0);else if(!wide)brick(1);
 if(office){
  rc(0,0,512,512,blue?'#324751':'#d9d8d1');rc(0,420,512,92,grad(0,420,0,92,light,'#aea99e'));stroke(4,427,504,80,'#8c8a82',3);
  for(let k=0;k<5;k++)rc(k*128+1,426,2,86,'#7a787155');
 }
 if(shop)rc(0,0,512,512,blue?'#523433':'#1e4a49');
 const x=wide?9:brickwall?80:55,y=wide?14:41,w=512-2*x,h=shop?458:office?382:365;
 rc(x-13,y-9,w+26,h+32,'#15141e69');rc(x-7,y-7,w+14,h+14,'#282a30');
 const sc=wide?3:2,wx=w/sc;
 const colors=blue?['#85b9cd','#21364d']:shop?['#1b2935','#38505f']:['#586984','#243346'];
 rc(x,y,w,h,grad(x,y,40,h,colors[0],colors[1]));
 for(let k=0;k<sc;k++){
   let l=x+k*wx;
   rc(l,y,wx,h,'rgba(22,33,51,'+rr(.02,.35)+')');
   if(lit&&!shop&&k%2===0){
    if(i===9||i===19||i===13)rc(l+7,y+8,wx-14,h-14,grad(l,y,0,h,'#ffca79','#9c6450'));
    else for(let t=5;t<h*.64;t+=10){rc(l+4,y+t,wx-8,8,'#d2d4cd46');rc(l+4,y+t,wx-8,1,'#ddd7cf55')}
   }
   if(!wide&&(!lit||k===1)){
    for(let j=0;j<3;j++){rc(l+6+j*10,y+10,6,h-19,'#f8dfcf27');rc(l+wx-12-j*11,y+10,6,h-20,'#ecf2ee2a')}
   }
   if(shop){
    const xx=l+wx/2;
    rc(xx-2,42,4,66,'#020912');rc(xx-19,102,38,8,'#e9b052');rc(xx-15,110,30,12,'#ffe4a2');
    for(let j=0;j<6;j++){let q=rr(27,102);rc(l+6+j*(wx-14)/6,333-q,19,q,pick(['#967856','#996250','#30495d','#cfc1a5']))}
    rc(l+3,334,wx-6,12,'#181f25');rc(l+3,348,wx-6,112,'#2c3337');stroke(l+14,362,wx-28,75,'#a08056',4)
   }
   rc(l,y,wx,26,grad(l,y,0,26,'#070e1bcc','#070d1e00'));rc(l,y,13,h,'#161b24');rc(l+11,y,3,h,'#aaa08a');
   rc(l+13,y,10,h,'#11152066');rc(l+17,y+28,4,h*.72,'#fbffff33');
 }
 if(!office){rc(x,y+h*.29,w,13,'#101b27');rc(x,y+h*.29,w,3,'#928671')}
 stroke(x,y,w,h,'#191e26',12);stroke(x+6,y+6,w-12,h-12,'#958a76',2);
 if(!wide){
  rc(x-22,y+h+10,w+44,27,'#291d1c61');rc(x-25,y+h+6,w+50,17,light);
  rc(x-23,y-17,w+46,14,light);rc(x-23,y-4,w+46,5,dark);
  if(!brickwall){
   rc(0,451,512,43,'#54605b');rc(0,493,512,19,'#a38b6e');
   for(let k=12;k<512;k+=42)rc(k,456,12,29,'#bea988');stroke(x-13,y-9,w+26,h+18,'#584738',5);
  }
 }
 if(!shop)rc(0,0,512,43,grad(0,0,0,43,'#30271f80','#30271f00'));
 finish(i,10,1);
 }
 for(let i=8;i<24;i++)panel(i);
 const labels=[
 ['MARINA','GRAND   •   HOTEL','#123e45','#f4d28b'],['天府大道','TIANFU AVENUE','#164e4c','#fff4bc'],
 ['ARCADE','OPEN   LATE','#bd4937','#fff8db'],['C O F F E E','PIER    ROASTERS','#23554a','#fbe3bb'],
 ['PIER  06','CARGO   TERMINAL','#172e3a','#fffbe8'],['07','BREAKWATER','#e6aa26','#182a31'],
 ['天府大道','TIANFU AVE.   ↑','#166459','#f7f4e6'],['TAXI','','#ffc337','#172226'],
 ['VISTA','P A L A C E','#1f4561','#efe9cf'],['DOCKS','WAREHOUSE  9','#b34e37','#f8db9b'],
 ['FERRY','B A Y   L I N E','#2b4356','#fdf2d3'],['NORTH','T O W E R','#e8e5d3','#233644'],
 ['ALTO','S A L O N','#662b39','#fdb590'],['MOTORS','A U T O  C L U B','#254659','#f5d58c'],
 ['软件园 D 区','→','#1e2a32','#fff'],['04','INTAKE  /  A','#1e424f','#ecebda'],
 ['天府一街','TIANFU 1ST ST','#163f43','#ffeda7'],['OPEN','24 HRS','#1e282d','#ff875a'],
 ['METRO','M','#1b4062','#fff'],['FUEL','E A S T   B A Y','#be4a35','#ffe191']
 ];
 labels.forEach(([a,b,bg,fg],j)=>{
   begin(j+24,bg);stroke(14,23,484,466,fg,6);stroke(23,36,466,440,fg,2);
   text(a,256,b?207:272,b?235:344,fg,'Impact,Arial,sans-serif',423,true);
   if(b)text(b,256,384,66,fg,'Arial,sans-serif',407,true);finish(j+24,6);
 });
 begin(44,'#ba3127');stroke(15,8,482,496,'#f9b369',9);
 c.save();c.translate(256,0);c.scale(3.56,1);'HOTEL'.split('').forEach((v,j)=>text(v,0,62+j*99,97,'#fff5d8','Arial,sans-serif',110,true));c.restore();
 finish(44,6);
 begin(45,'#ffbf2a');for(let k=-3;k<6;k++){c.save();c.translate(k*180,0);c.transform(1,0,-.46,1,0,0);rc(0,0,85,512,'#273238');c.restore()}finish(45,24);
 begin(46,'#f1e3cc');for(let j=0;j<9;j++)rc(j*64,0,31,512,'#c84133');finish(46,10);
 begin(47,'#ffda48');for(let j=0;j<16;j++)for(let i=0;i<2;i++)if((i+j)%2)rc(j*32,i*256,32,256,'#1d262b');finish(47);
 begin(48,'#d7d3ca');for(let j=0;j<95;j++){let a=rnd()*512;rc(a,rnd()*450,rr(1,6),rr(15,280),'#685c4e19')}
 stroke(3,3,506,506,'#504d4744',7);for(let x of [36,476])for(let y of [36,476]){rc(x-6,y-6,14,14,'#444545a8');rc(x-5,y-6,11,4,'#ffffffa1')}
 finish(48,42);
 begin(49,'#e4e1d7');for(let i=0;i<21;i++)rc(24*i,0,16,512,grad(24*i,0,16,0,'#535750','#bbc2c6'));finish(49,22);
 begin(50,'#cc7961');brick(0);finish(50,26);
 begin(51,'#d8bf82');for(let i=0;i<8;i++){rc(0,i*64,512,4,'#714831');for(let k=0;k<9;k++)rc(rnd()*500,i*64+rr(6,62),rnd()*310,rr(1,4),'#614f3026')}finish(51,25);
 begin(52,'#e1ddd3');for(let i=0;i<820;i++){rc(rr(0,512),rr(0,512),rr(1,8),rr(1,7),'#312b2522')}finish(52,65);
 begin(53,'#ddd7c7');rc(0,0,512,230,'#92b14e');for(let k=0;k<10;k++){rc(k*52,204,52,rnd()*97,'#92b14e')}finish(53,48);
 for(let i=54;i<=57;i++){
   const a=pick(['#a8a3a0','#8e9b9a','#a4948a','#8a928d']);begin(i,a);
   for(let j=0;j<15;j++)for(let k=0;k<9;k++){
     let x=k*57,y=j*34;rc(x+6,y+4,44,26,pick(['#414d5f','#616d78','#374353','#798790','#b3a58c']));rc(x+7,y+4,44,4,'#0004');rc(x+8,y+29,45,2,'#fff8');
   }finish(i,11)
 }
 begin(58,'#30343b');for(let i=0;i<18;i++)rc(i*30,0,4,512,'#0d141c');finish(58);
 begin(59,'#263845');rc(20,20,472,472,'#1c4655');stroke(26,26,460,460,'#e6ae4d',12);text('07',256,253,366,'#ffe6b4');finish(59);
 const tex=new T.CanvasTexture(C);tex.colorSpace=T.NoColorSpace;tex.anisotropy=min(renderer.capabilities.getMaxAnisotropy(),8);
 uniforms.imageMap.value=tex;
}
paintCity();

