// A private in-world channel. One live canvas is shared across apartments,
// updated at 12 fps only when somebody in the flat is watching.
const playingTV=new Set();
const stories=[
 ['软件园观察','开会时间同比下降 80%','为庆祝这一成绩，周末召开两天总结会。'],
 ['锦江快讯','钓友在锦江钓出一张麻将桌','另外三位钓友闻讯已经自带板凳赶到。'],
 ['交通现场','天府大道今日全线畅通','截至发稿，司机仍在停车场寻找出口。'],
 ['科技前沿','AI 已修复自己的全部 Bug','项目组刚将本条新闻登记为新 Bug。'],
 ['蓉城楼市','顶楼阳台获评最佳观景位','本次调查由隔壁楼尚未交付的业主完成。']
];
const reports=[
 ['Tech Park','Meeting hours down 80%','A two-day summit will celebrate the time saved.'],
 ['Jinjiang','Angler lands a mahjong table','Three players have arrived with their own stools.'],
 ['Traffic','Tianfu Avenue is clear','All drivers are still looking for the car park exit.'],
 ['Tech','AI fixes every last bug','The team has logged this report as a new bug.'],
 ['Homes','Best view goes to top balcony','The jury surveyed it from the unfinished tower next door.']
];
let onAir=null;
function broadcast(canvas,elapsed){
 const g=canvas.getContext('2d'),idx=Math.floor(elapsed/8)%stories.length,t=elapsed%8;
 const en=window.parkLanguage.en;
 const [tag,title,caption]=(en?reports:stories)[idx];
 function rect(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h)}
 function circle(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,twice);g.fill()}
 function text(line,x,y,w,size,c='#fff',align='left'){
   g.font='bold '+size+'px "Microsoft YaHei UI","Microsoft YaHei",sans-serif';
   g.textAlign=align;g.fillStyle=c;g.fillText(line,x,y,w)
 }
 const sky=g.createLinearGradient(0,0,0,253);
 sky.addColorStop(0,idx%2?'#24446e':'#126992');sky.addColorStop(1,idx%2?'#f7ae94':'#f1d39d');
 rect(0,0,768,432,sky);
 circle(554+8*t,83+t*2,39,'#fff0b5');
 for(let i=-1;i<17;i++){
   const x=48*i-3*t,h=58+104*abs(sin(i*2.38+idx));
   rect(x,244-h,42,h,'#37536b');rect(x+33,244-h,9,h,'#274260');
   for(let k=0;k<h-15;k+=13)rect(x+3,249-h+k,26,5,k%3?'#7598ac':'#fae6b5')
 }
 if(idx===1){
   rect(0,226,768,73,'#288294');
   for(let i=0;i<35;i++)rect((i*117+t*21)%765,233+(i*37)%64,16+i%13,3,'#7fced2');
   g.save();g.translate(528+sin(t*2)*11,256-39*min(t,3.7));g.rotate(.13*cos(t*2));
   rect(-77,8,13,37,'#90401f');rect(58,8,13,37,'#90401f');
   rect(-90,-7,180,21,'#c98244');rect(-84,-13,168,8,'#47a272');
   for(let j=0;j<8;j++)rect(-58+15*j,-24,12,15,'#f9ebbd');
   g.restore()
 }else if(idx===2){
   rect(0,231,768,76,'#454f65');
   for(let i=0;i<20;i++)rect(i*43,269,21,3,'#c0c7cd');
   for(let i=0;i<3;i++){
     const x=(t*145+360*i)%1050-102;
     rect(x,240,86,29,i===1?'#ed7243':'#f6c446');rect(x+19,225,47,18,'#f6c446');
     rect(x+24,229,36,10,'#4b6882');circle(x+17,269,9,'#18202f');circle(x+69,269,9,'#18202f')
   }
 }else{
   rect(416,82,272,160,'#163349');rect(432,99,237,124,'#076887');
   const tag=idx===3?'AI':idx===4?'46F':'−80%';
   text(tag,548,185+5*sin(t*3),206,70,'#d2fff4','center');
   rect(427,236,254,5,'#73e0c3');rect(427,236,254*t/8,5,'#f7c94d')
 }
 // Studio presenter with animated eyes, lip sync and a shuffling script.
 const y=126+sin(t*3)*2;
 rect(114,y+73,172,126,'#193045');rect(176,y+71,49,93,'#f9ecda');
 rect(193,y+75,15,75,'#be3042');rect(151,y-17,100,99,'#edb182');
 rect(144,y-32,113,32,'#292536');rect(147,y-12,18,48,'#292536');
 rect(241,y-16,15,34,'#292536');
 for(const a of [176,220])rect(a,y+17,12,t%3<.18?2:9,'#263342');
 rect(189,y+52,28,4+9*abs(sin(15*t)),'#813e2c');
 rect(131,234+sin(t*3)*4,152,50,'#e5e5d9');rect(0,278,768,42,'#163349');
 rect(22,18,171,46,'#a42b3b');text(en?'City Late':'蓉城晚点',38,51,138,29);
 rect(199,18,144,46,'#193047');text(en?'Satire':'虚构新闻',213,51,115,24);
 text('07',702,51,45,28);
 rect(0,288,768,66,'#f6f1e5');rect(0,288,182,66,'#bf3144');
 text(tag,19,332,144,31);text(title,201,333,546,34,'#132e4b');
 rect(0,354,768,78,'#0d2239');text(t<2.15?(en?'Over to our reporter.':'接下来请看本台记者发回的报道。'):caption,384,402,724,29,'#fff6dc','center');
 rect(0,427,768*t/8,5,'#84ebd2')
}
function tvSet(){
 if(!onAir){
   const canvas=document.createElement('canvas');canvas.width=768;canvas.height=432;
   const map=new T.CanvasTexture(canvas);map.generateMipmaps=false;map.minFilter=T.LinearFilter;
   const mesh=new T.Mesh(new T.PlaneGeometry(2.754,1.55),new T.MeshBasicMaterial({map,toneMapped:false}));
   mesh.name='蓉城晚点 · 虚构新闻';scene.add(mesh);onAir={canvas,map,mesh,frame:-1,time:0}
 }
 return onAir
}
function playFrame(q,seconds){
 q.mesh.visible=true;
 const frame=Math.floor(seconds*12);
 if(frame===q.frame)return;
 q.frame=frame;broadcast(q.canvas,seconds);q.map.needsUpdate=true
}
function tick(dt){
 visitStep(dt);
 if(onAir)onAir.mesh.visible=false;
 if(!player||!playingTV.size)return;
 const h=config.find(o=>playingTV.has(o.id)&&abs(o.x-player.x)<25&&abs(o.z-player.z)<25&&abs(o.y-player.y)<6&&!down(o));
 if(!h)return;
 const q=tvSet();
 if(q.home!==h){
   q.home=h;q.frame=-1;
   const v=theatre(h),pt=position(h,...v.screen,h.y+1.683);
   q.mesh.position.set(pt.x,pt.y,pt.z);q.mesh.rotation.y=v.angle;
   q.mesh.scale.setScalar(v.width/2.754)
 }
 q.time+=dt;playFrame(q,q.time)
}
// Keep the same single screen across both property types. Neighbours use
// the same channel clock, even if one arrives midway through a segment.
function showFlat(screen,seconds){
 const q=tvSet();
 if(q.home!==screen.id){
   q.home=screen.id;q.frame=-1;
   q.mesh.position.set(screen.x,screen.y,screen.z);q.mesh.rotation.y=screen.face;
   q.mesh.scale.setScalar(screen.width/2.754)
 }
 playFrame(q,seconds)
}
function watch(q){
 const h=get(q.p.home);
 if(!h||down(h))return false;
 // Ease over the occupied sofa, then leave room to look around using
 // the normal mouse / stick axes. Standing restores the player's view.
 const t=min(1,q.age/1.23),s=t*t*(3-2*t);
 const v=theatre(h),{ux,uz,seat}=v;
 const along=-.69+.89*(1-s),side=-(h.id==='xiangnian'?.46:1.427)*(1-s);
 const eye=position(h,seat[0]+ux*along-uz*side,seat[1]+uz*along+ux*side,h.y+1.42+.467*(1-s));
 const look=position(h,...v.screen,h.y+1.667);
 const a=ang(q.yaw,player.a)+Math.atan2(look.x-eye.x,eye.z-look.z);
 const pitch=max(-1.21,min(1.21,player.p+.044+Math.atan2(look.y-eye.y,hypot(look.x-eye.x,look.z-eye.z))));
 camera.position.set(eye.x,eye.y,eye.z);
 camera.lookAt(eye.x+sin(a)*cos(pitch),eye.y+sin(pitch),eye.z-cos(a)*cos(pitch));
 camera.fov=(64-27*s)*max(1,min(1.88,.945*H/W));
 camera.updateProjectionMatrix();camera.updateMatrixWorld();viewChanged=false;
 return true
}
