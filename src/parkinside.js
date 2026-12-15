// PARK INSIDE START
// The caller clears parkLifts once, before scene construction. Runtime buildings can be registered later.
const parkLifts=[],parkLiftCells=new Map();
let parkLiftRadius=2;
function parkLiftPoint(b,o,q){
 if(!b||!o||!q||![q.x,q.y,q.z,q.px,q.py,q.pz,q.level].every(Number.isFinite))return null;
 if(!parkLifts.length){parkLiftCells.clear();parkLiftRadius=2}
 const p={...q,b,o,kind:'lift',level:q.level,shaft:q.shaft??0,reach:q.reach??1.96,title:q.title||b.name,
   a:Number.isFinite(q.a)?q.a:atan2(q.px-q.x,q.z-q.pz)};
 const key=floor(p.x/8)+floor(p.z/8)*8192;
 let a=parkLiftCells.get(key);if(!a)parkLiftCells.set(key,a=[]);
 a.push(p);parkLifts.push(p);parkLiftRadius=max(parkLiftRadius,p.reach);
 return p
}
function parkLiftFault(p){
 if(!p||!p.o||p.o.dead||p.o.falling)return '面板受损';
 const b=p.b;
 if(b.fall||b.active<b.levels&&(p.generated?p.o.interior.a.l>=b.active:p.level>b.active))return '楼层受损';
 if(p.deck&&(p.deck.dead||p.deck.falling))return '楼板缺失';
 let y=floorAt(p.px,p.py,p.pz,.29);
 if(!Number.isFinite(y)||abs(y-p.py)>.16)return '楼板缺失';
 if(obAt(p.px,y+.017,p.pz,.321,1.72,.382))return '出口受阻';
 for(const car of cars){
   if(car.dead||abs(car.y-y)>1.32)continue;
   const u=p.px-car.x,v=p.pz-car.z,s=sin(car.a),c=cos(car.a);
   if(abs(u*c+v*s)<car.def.w*.5+.319&&abs(v*c-u*s)<car.def.d*.5+.319)return '出口被占用'
 }
 return ''
}
function parkLiftNear(extend=0){
 if(!parkLifts.length||!guard||vehicle||player.swim||player.fly||player.stool)return null;
 const r=parkLiftRadius+extend,x=player.x,z=player.z,dx=sin(player.a),dz=-cos(player.a);
 let best=null,high=-99;
 const candidates=cell=>{
  for(const p of cell){
   if(p.o.dead||p.o.falling||p.b.fall||p.deck&&(p.deck.dead||p.deck.falling)||abs(p.py-player.y)>.76)continue;
   const X=p.x-x,Z=p.z-z,d=hypot(X,Z);if(d>p.reach+extend)continue;
   const dot=(dx*X+dz*Z)/max(.16,d),score=dot*2.41-d;
   if(dot<(d<.783?-.14:.308)||score<high||!stationClear(p))continue;
   best=p;high=score
  }
 };
 candidates(Interior.cabs);
 for(let i=floor((x-r)/8);i<=floor((x+r)/8);i++)for(let j=floor((z-r)/8);j<=floor((z+r)/8);j++){
   const cell=parkLiftCells.get(i+8192*j);if(!cell)continue;
  candidates(cell)
 }
 return best
}
function parkLiftMenu(p){
 if(!p||p.o.dead||p.o.falling||!guard||vehicle||player.fly||player.swim)return;
 const list=p.generated?Interior.stops(p):parkLifts.filter(q=>q.b===p.b&&q.shaft===p.shaft).sort((a,b)=>a.level-b.level);
 const name=q=>q.level<0?'B'+(-q.level):!q.generated&&q.level>q.b.levels?'RF':q.level+'F';
 const esc=v=>String(v??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
 let buttons=list.map((q,i)=>{
  let why=q.deferred?(q.locked?'楼层受损':''):parkLiftFault(q),here=q===p,label=here?'当前楼层':why||q.label||'前往';
  let state=here?' now':why?' shut':'';
  return '<button data-elev="'+i+'" class="cab'+state+'" '+(here||why?'disabled':'')+'><b>'+name(q)+'</b><span>'+esc(label)+'</span></button>'
 }).join('');
 openSheet('parkLift','<style>#sheet.parkLift .liftBox{width:min(438px,94vw);padding:clamp(14px,3.1vw,26px);color:#eaf7ff;background:linear-gradient(149deg,#193448f7,#071827fa 64%);border:1px solid #66899a88;border-radius:17px;box-shadow:0 20px 80px #020c19aa;max-height:89svh;overflow:auto;text-align:left}'+
 '.liftBox .cap{display:flex;align-items:center;justify-content:space-between;gap:10px}.liftBox .hint{letter-spacing:.16em;color:#69e0c4;font-weight:800;font-size:11px}.liftBox h2{margin:.2em 0 .48em;font-size:clamp(20px,3.4vw,27px);overflow-wrap:anywhere}'+
 '.liftBox .grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}.liftBox .cab{display:flex;min-height:60px;align-items:flex-start;flex-direction:column;justify-content:center;gap:3px;padding:7px 11px;border-radius:8px;background:#1d3d56;color:#f3faff;border:1px solid #56809a88;line-height:1.15}.liftBox .cab b{font:bold 20px Consolas,monospace}.liftBox .cab span{font-size:12px;font-weight:600;color:#abd0df;white-space:normal}.liftBox .cab:not(:disabled):hover,.liftBox .cab:not(:disabled):focus-visible{outline:2px solid #f2c55a;color:#ffe09a;background:#34516a}'+
 '.liftBox .cab.now{background:#ffcd68;color:#122836;border-color:#ffcd68;opacity:1}.liftBox .cab.now span{color:#47412f}.liftBox .shut{opacity:.53}.liftBox .exit{width:100%;font-size:14px;background:#122f43;border-radius:7px;padding:10px;margin-top:12px;border:1px solid #82abc652;color:#b8d6e9}.liftBox .x{width:34px;height:34px;background:#294c64;color:white;border-radius:50%;border:1px solid #8fabbd52;font-size:22px}.liftBox .notice{font-size:13px;color:#ffe2a6;margin:7px 0 0}.liftBox .notice:empty{display:none}@media(max-height:480px){.liftBox .grid{grid-template-columns:repeat(4,minmax(0,1fr))}.liftBox .cab{min-height:48px;padding:4px 7px}}</style>'+
 '<div class="window liftBox" role="dialog" aria-label="电梯选层"><div class="cap"><div class="hint">电梯选层　 /　'+name(p)+'</div><button class="x" aria-label="关闭" data-go="resume">×</button></div><h2>'+esc(p.title)+'</h2><div class="grid">'+buttons+'</div><div class="notice" role="status"></div><button class="exit" data-go="resume">退出电梯　Esc</button></div>');
 $('sheet').querySelector('.liftBox .grid').addEventListener('click',e=>{
   const row=e.target.closest('[data-elev]');if(!row||row.disabled||gate!=='parkLift')return;
   const q=Interior.resolveStop(list[Number(row.dataset.elev)]),warning=p.o.dead||p.o.falling||p.b.fall||p.deck&&(p.deck.dead||p.deck.falling)?'出发层已受损':parkLiftFault(q);
   if(warning){$('sheet').querySelector('.notice').textContent=warning+'，请换一层。';return}
   let y=floorAt(q.px,q.py,q.pz,.29);
   Object.assign(player,{x:q.px,y:y+.008,z:q.pz,a:q.a,p:-.087,vy:0,vx:0,vz:0,speed:0,ground:true,swim:false,depth:null});
   closeSheet();viewCamera(.08);closestActors();syncUI();sfx('click');
   toast(q.title+'　'+name(q)+(q.label?' · '+q.label:''),2.1)
 })
}
function parkInsideSkin(id,g){
 const aspect=id===200?3.35:id===201?2.92:1.74;
 const W=100*aspect;
 g.save();g.scale(512/W,5.12);
 const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const text=(s,x,y,w,n,c='#fff',i=800)=>{g.textBaseline='middle';g.textAlign='center';g.fillStyle=c;g.font=i+' '+n+'px "Microsoft YaHei UI","PingFang SC",sans-serif';g.fillText(s,x,y,w)};
 const line=(a,c,w=1,p=false)=>{g.beginPath();for(let j=0;j<a.length;j+=2)g.lineTo(a[j],a[j+1]);if(p){g.closePath();g.fillStyle=c;g.fill()}else{g.strokeStyle=c;g.lineWidth=w;g.stroke()}};
 const ink='#173443',jade='#55f3bb',gold='#ffcf62',paper='#fffae8';
 if(id===200||id===201){
  const stair=id===200,c=stair?jade:gold;
  box(-1,-1,W+2,102,ink);box(0,91,W,11,c);box(0,0,89,93,c);
  if(stair){
   line([14,75,32,75,32,59,50,59,50,43,68,43,68,28,80,28],ink,6);
   line([15,49,47,17,26,17,47,17,47,38],ink,6)
  }else{
   for(let s of [-1,1]){
    let x=44+s*17;
    line([x,45-s*26,x,45+s*26,x-12,45+s*14,x,45+s*26,x+12,45+s*14],ink,6)
   }
  }
  const x=(89+W)/2;
  text(stair?'楼梯':'电梯',x,33,W-107,46,paper);text(stair?'S T A I R S':'E L E V A T O R',x,71,W-108,22,c)
 }else if(id===202){
  box(0,0,W,100,'#e9ede8');box(0,0,W,6,'#43bb9a');
  text('创意工作室',48,20,83,14,ink);text('D / LAB',141,19,50,12,'#007c70');
  for(let k=0;k<4;k++){
   box(9+40*k,34,34,6,'#acbbb7');
   for(let j=0;j<3;j++){
     if(k===3&&j===2)continue;
     const x=9+k*40,y=43+j*15;
     box(x,y,34,12,['#ffd865','#ffa18e','#8ce6d5','#89c4ee'][(j+k)%4]);
     box(x+3,y+3,12+6*((j+k)%3),2,'#515d69');box(x+3,y+7,9,1,'#686b6d')
   }
  }
 }else if(id===203){
  const g1=g.createLinearGradient(0,0,0,100);g1.addColorStop(0,'#2c568d');g1.addColorStop(.64,'#f5a58c');g1.addColorStop(1,'#39254b');
  box(0,0,W,100,g1);g.beginPath();g.arc(130,40,22,0,TAU);g.fillStyle='#ffde86';g.fill();
  for(let k=0;k<4;k++)line([k*52-31,73,k*52+6,34+k*4,k*52+57,72],'#836179',1,true);
  for(let i=0;i<19;i++){
   let h=8+((i*19)%29),x=i*9.7;
   box(x,81-h,10,h+19,'#153049');
   for(let y=85-h;y<=88;y+=6)box(x+2,y,3,2,i%2?jade:gold)
  }
  text('成都',31,21,50,21,paper);text('CHENGDU',32,39,44,7.5,paper);
  line([-1,96,56,82,134,91,180,73],'#ffc57c',2.75)
 }
 g.restore()
}

// One existing structural bay is represented by a sill and a separately breakable header.
// The gap between the two is open to the exterior, including ray, sun and eye level.
function parkAperture(f,l,u,w,y,H,high,letter=0){
 const foot=high?.846:.937,soffit=high?H-.427:H-.733,clr=high?0x9ca9b2:0xb7aba1;
 const down=f.panel(l,'wall',u,y+foot*.5,0,(high?w*.5:w)+.023,foot,high?.173:.303,clr,48);
 if(high)for(let i of [-1,1])f.panel(l,'trim',u+i*w*.375,y+foot*.5,0,w*.25+.014,foot,.172,clr,48);
 const lint=f.panel(l,'lintel',u,y+(soffit+H)*.5,0,w+.015,H-soffit,high?.179:.304,clr,48);
 f.style(down,u,y+foot-.056,0,w+.07,.111,high?.312:.453,0x344959,5);
 f.style(down,u,y+foot+.009,-.113,w+.04,.047,.283,high?0x8ba9ae:0xbd946a,4);
 f.style(lint,u,y+soffit+.029,.024,w+.074,.102,.362,0x38505c,4);
 for(let s of [-1,1]){
  const j=u+(w*.5-.078)*s;
  f.style(lint,j,y+(foot+soffit)*.5,.017,.154,soffit-foot+.023,high?.181:.294,clr,48);
  f.style(lint,j-s*.092,y+(foot+soffit)*.5,.013,.049,soffit-foot+.024,.284,0x263945,4);
  f.style(lint,u+s*w*.175,y+(foot+soffit)*.5,.087,.052,soffit-foot+.013,.121,0x314457,4)
 }
 f.style(lint,u,y+soffit-.186,.064,w-.322,.051,.186,0x405364,4);
 if(!high){
   f.style(lint,u,y+soffit-.088,.098,w-.34,.151,.039,0x7195ad,6);
   f.style(lint,u,y+soffit-.051,-.134,w-.36,.057,.099,0xd2b796,5);
   if(l===2)f.style(lint,u,y+H+.045,.091,w+.045,.259,.275,0x928d87,4)
 }else{
   f.style(lint,u,y+H-.058,.079,w+.027,.123,.128,0x8e9aa1,4);
   if(l===8)f.style(lint,u,y+H+.15,.028,w+.028,.32,.19,0xe6e9e3,4)
 }
 if(letter)f.style(down,u,y+.467,.176,1.707,.599,.072,0xffffff,letter);
}
function parkCourtPanel(b,no,f,j,r,l,k,u,w,y,H){
 // Connection between the north wing and the enclosed dog-leg stair.
 if(j===0&&r<0&&k===1){
   const t=f.panel(l,'wall',u,y+H-.533,0,w+.027,1.066,.318,0xaba29a,48);
   for(let s of [-1,1]){
    const x=u+s*(w*.5-.166);
    const p=f.panel(l,'trim',x,y+1.174,0,.334,2.348,.311,0xb4a694,48);
    f.style(p,x-.145*s,y+1.174,0,.069,2.35,.388,0x164951,4)
   }
   f.style(t,u,y+2.394,0,w-.46,.101,.46,0x1c5f62,4);
   f.style(t,u,y+2.336,0,w-.578,.036,.372,0xffe6a1,7);
   f.style(t,u,y+2.819,-.213,1.821,.556,.074,0xffffff,200);
   f.style(t,u,y+2.821,.221,1.921,.53,.074,0xffffff,115+no);
   return true
 }
 if(r>0&&(j===1||j===3&&(k===1||k===2)||(j===0||j===2)&&k>0)){
   parkAperture(f,l,u,w,y,H,false,j===1&&l===1?115+no:0);
   return true
 }
 return false
}
function parkTowerPanel(b,no,f,j,l,k,u,w,y,H,spine,dark){
 if(j===2&&k===0||j===0&&k===2){
   const p=f.panel(l,'wall',u,y+H*.5,0,w*.502,H-.012,.186,0xb2c3ca,63);
   for(let s of [-1,1]){
    const q=f.panel(l,'trim',u+s*w*.375,y+H*.5,0,w*.256+.012,H-.012,.189,0x93a7b2,6);
    f.style(q,u+s*w*.261,y+H*.5,.098,.051,H,.132,0x3c5568,4)
   }
   f.style(p,u,y+H-.045,.119,w+.026,.116,.104,0xadbbbd,5);
   if(l===8)f.style(p,u,y+H+.155,.026,w+.031,.307,.168,0xe6e9e3,4);
   if(j===2)p.parkCall=true;return true
 }
 if((j===0||j===2)&&k===1){
   parkAperture(f,l,u,w,y,H,true);
   return true
 }
 return false
}
function parkInside(){
 const dusk=0x1b3c4f,steel=0x415369,glass=0x6d9bb1,cream=0xe4ded0,teal=0x237472,oak=0xae7952;
 const warm=0xffdfa0,day=0xf6f3eb,light=0xb8fcff,brass=0xb28645,leaf=0x4e9052;
 const glyphs=['1111110','0110000','1101101','1111001','0110011','1011011','1011111','1110000','1111111','1111011'];
 function number(b,o,x,y,z,a,n,s=.051){
   const ink=n==='R'?warm:light;
   function line(u,v,w,h,c=ink,d=.036,t=7){
     band(b,o,x+u*s*cos(a)+d*sin(a),y+v*s,z-u*s*sin(a)+d*cos(a),w*s,h*s,.041,c,t,a)
   }
   line(0,0,13,10.1,dusk,-.003,4);
   const parts=[[-2.78,3.22,4.9,.79],[-.733,1.703,.851,3.323],[-.733,-1.712,.851,3.323],[-2.78,-3.22,4.9,.79],[-4.82,-1.71,.851,3.323],[-4.82,1.703,.851,3.32],[-2.78,0,4.94,.819]];
   const g=n==='R'?'1100111':glyphs[n];
   for(let i=0;i<7;i++)if(g[i]==='1')line(...parts[i]);
   if(n==='R'){line(-2.61,-1.23,1.69,1.27);line(-1.494,-2.585,1.11,1.77)}
   line(1.652,0,.828,7.33);line(3.42,3.255,4.26,.818);line(3.078,.286,3.52,.817)
 }
 function stair(b,no){
   const step=b.step,turn=2.014,north=-2.18,south=-1.133,lo=.173,hi=2.147,accent=[0x2494af,0xd57339,0x319269][no-2];
   function run(l,y,z,n,west){
    const d=(hi-lo)/n,r=(west?turn:step-turn)/n,k=west?-1:1,base=west?hi:lo;
    for(let i=0;i<n;i++){
     const x=base+k*d*(i+.5),top=y+(i+1)*r;
     let o=blockAt(b,l,'step',x,top-.079,z,d+.011,.158,.982,0xd2c8b6,48);
     band(b,o,x-k*(d*.5-.029),top+.007,z,.058,.019,.957,i===n-1?warm:accent,i===n-1?7:4);
     band(b,o,x-k*(d*.5-.024),top-.139,z,.042,.215,.974,0x9d8973,4);
     if(west){
       const edge=z+.512;
       longBeam(b,o,x-k*d*.51,top+.731,edge,x+k*d*.51,top+.731+r,edge,.061,brass);
       if(i%2===0||i===n-1)band(b,o,x,top+.409,edge,.039,.878,.049,steel,4)
     }
    }
   }
   for(let l=0;l<2;l++){
    const y=l*step;
    run(l,y,south,8,true);
    run(l,y+turn,north,6,false);
    const half=blockAt(b,l,'floor',-.331,y+turn-.091,-1.647,1.029,.182,2.111,0xbfaf9b,48);
    band(b,half,-.331,y+turn-.176,-1.633,.657,.043,.156,warm,7);
    const back=blockAt(b,l,'trim',-.803,y+turn+.451,-1.645,.083,.913,2.083,glass,6);
    band(b,back,-.806,y+turn+.944,-1.645,.116,.066,2.099,brass,4);
    const side=blockAt(b,l,'trim',-.315,y+turn+.456,-.625,.998,.913,.082,glass,6);
    band(b,side,-.309,y+turn+.944,-.626,1.081,.064,.136,brass,4);
    const full=blockAt(b,l+1,'floor',3.062,y+step-.095,-1.692,1.841,.19,2.271,0xc9c3b6,48);
    band(b,full,3.062,y+step+.012,-1.841,1.568,.023,.92,dusk,5);
    band(b,full,3.062,y+step+.026,-1.461,1.556,.019,.082,accent,7);
    band(b,full,3.112,y+step-.124,-1.648,1.055,.071,.212,0xfff1c5,7);
    for(let side of [-1,1]){
     const s=side<0?-.741:3.916;
     let r=blockAt(b,l,'trim',s,y+step*.5,-.648,.105,step,.119,steel,4);
     band(b,r,s+.018,y+step*.5,-.572,.043,step-.308,.044,light,7)
    }
   }
   // Balustrade faces the open court. Leave a straight, full-height crossing at ground level.
   for(let l=0;l<3;l++){
    let y=step*l;
    const p=blockAt(b,l,'trim',1.594,y+step-.218,-.597,4.857,.359,.182,0x667b82,4);
    band(b,p,1.594,y+step-.132,-.476,4.91,.093,.099,accent,4);
    band(b,p,1.594,y+step-.396,-.598,4.796,.049,.161,warm,7);
    band(b,p,1.461,y+step-.248,-1.649,1.993,.071,.133,0xfff3d7,7);
    if(l){
     const face=blockAt(b,l,'trim',3.036,y+.494,-.586,1.838,.973,.125,glass,6);
     band(b,face,3.036,y+1.026,-.59,1.906,.078,.16,brass,4);
     const curb=blockAt(b,l,'trim',3.986,y+.407,-1.647,.152,.787,2.106,glass,6);
     band(b,curb,3.991,y+.992,-1.646,.094,.109,2.138,brass,4);
     band(b,curb,3.995,y+1.011,-1.645,.157,.048,2.128,warm,7);
     band(b,curb,3.971,y+1.656,-1.707,.111,1.811,.127,steel,4);
     number(b,curb,3.891,y+1.711,-1.69,-HPI,l+1,.071);
     if(l===2){
      let rail=blockAt(b,l,'trim',2.149,y+.43,south,.159,.852,.996,glass,6);
      band(b,rail,2.144,y+.908,south,.158,.079,1.027,brass,4)
     }
    }
   }
   const cap=blockAt(b,3,'floor',1.596,b.H-.096,-1.634,4.92,.194,2.236,glass,6);
   for(let i=-2;i<=2;i++)band(b,cap,1.592+1.029*i,b.H+.059,-1.635,.092,.124,2.263,alumTone,5);
   const banner=blockAt(b,0,'trim',3.861,2.731,-1.614,.146,.63,2.048,dusk,4);
   band(b,banner,3.944,2.741,-1.614,1.984,.591,.061,0xffffff,200,HPI);
   band(b,banner,3.04,2.73,-.461,1.588,.492,.111,0xffffff,200);
   const floor1=blockAt(b,0,'floor',2.955,.041,south,1.46,.076,.94,dusk,4);
   for(let i=0;i<2;i++)for(let s of [-1,1])band(b,floor1,2.654+i*.479,.083,south+s*.117,.362,.017,.083,warm,7,-s*.731);
   number(b,banner,3.848,2.546,-.263,0,1,.042);
 }
 const alumTone=0xb8c0c1;

 // All coordinates below are relative to their own floor. The furniture is fictional:
 // a warm coworking studio, a quiet window seat, and a small review room.
 function fit(b,l,x,z,a=0){
   const y=l*b.step,c=cos(a),s=sin(a);
   const part=(t,u,v,k,w,h,d,color,tex=4)=>blockAt(b,l,t,x+u*c+k*s,y+v,z+k*c-u*s,w,h,d,color,tex,a);
   const box=(o,u,v,k,w,h,d,color,tex=4,r=0)=>band(b,o,x+u*c+k*s,y+v,z+k*c-u*s,w,h,d,color,tex,a+r);
   return {part,box}
 }
 function officeStop(b,l,o,a,kind,title,dist,sunset=false){
   const A=b.rot+a,py=b.step*l+(b.levels===3?-.0005:.0045);
   const nx=sin(A),nz=cos(A),arm=kind==='desk'?.158:.153;
   const p={title:b.name.slice(-2)+' · '+(l+1)+'F '+title,kind,b,o,a:A,level:l+1,py,
      x:o.x+nx*arm,z:o.z+nz*arm,y:py+(kind==='desk'?.716:.471),px:o.x+dist*nx,pz:o.z+dist*nz,
      reach:kind==='desk'?1.634:1.471};
   if(kind==='bench'){p.seatY=py+.075;p.sunset=sunset}
   parkStops.push(p)
 }
 function computer(b,l,x,z,a,hue,style,compact=false){
   const {part,box}=fit(b,l,x,z,a),w=compact?1.171:1.369;
   const desk=part('wallInner',0,.668,0,w,.116,.599,oak,51);
   if(compact){desk.w=.876;desk.d=.866}
   if(!compact&&x===-.731||compact&&(l===1||l===3||l===5))officeStop(b,l,desk,a,'desk',l===3?'协作工位':'临窗工位',compact?1.289:1.425);
   box(desk,0,.742,0,w+.014,.067,.61,0xd4b08a,51);
   box(desk,0,.547,-.149,w-.266,.206,.086,steel);
   for(let s of [-1,1]){
     box(desk,s*(w*.5-.108),.335,0,.072,.62,.493,steel);
     box(desk,s*(w*.5-.108),.063,.018,.112,.093,.531,dusk)
   }
   box(desk,-.051,.94,-.135,.118,.335,.095,steel);
   box(desk,-.051,.813,-.111,.348,.071,.204,steel);
   box(desk,-.051,1.186,-.122,.803,.479,.096,0x182b36);
   box(desk,-.051,1.188,-.066,.748,.421,.023,0xffffff,style===2?203:190);
   box(desk,-.083,.795,.153,.456,.036,.173,0x2e3e47);
   box(desk,-.092,.817,.174,.39,.017,.073,0x637e88);
   box(desk,.269,.812,.131,.087,.069,.146,cream);
   if(style%3===1){
     box(desk,-.493,.826,.13,.249,.084,.212,hue,4,-.115);
     box(desk,-.505,.878,.15,.24,.028,.184,cream,4,-.149)
   }else{
     box(desk,.473,.878,.028,.148,.234,.146,hue);
     box(desk,.473,1.001,.028,.154,.037,.153,cream);
     box(desk,.473,1.022,.028,.122,.021,.122,0x633d2d)
   }
   // A low chair base is kept out of the corridor in the narrow towers.
   if(compact&&style%2)return;
   const seat=part('bench',.057,.458,.614,.479,.137,.397,steel);
   if(compact){seat.d=.216;seat.w=.206}
   box(seat,.057,.254,.61,.097,.461,.103,dusk);
   box(seat,.057,.083,.611,.543,.078,.097,dusk);
   box(seat,.054,.081,.615,.097,.077,.49,dusk);
   box(seat,.057,.748,.812,.482,.584,.082,hue);
   box(seat,.057,.941,.859,.393,.093,.029,cream)
 }
 function sofa(b,l,x,z,a,hue,w=1.78,small=false){
   const {part,box}=fit(b,l,x,z,a);
   const chair=part('bench',0,.327,0,w,.326,.588,0x324653);
   if(small){chair.w=.728;chair.d=.733}
   if(small&&l===8){
     officeStop(b,l,chair,a,'bench','落日座',1.277,true);
     box(chair,0,.381,.314,w-.203,.038,.054,warm,7);
     box(chair,0,.809,-.114,.416,.309,.131,0xffc164,4)
   }else if(!small&&a===-HPI)officeStop(b,l,chair,a,'bench','窗景沙发',.764);
   box(chair,0,.729,-.23,w-.029,.529,.176,hue);
   for(let i of [-1,1]){
     box(chair,i*w*.241,.517,.057,w*.439,.162,.538,hue);
     box(chair,i*(w*.5-.071),.492,.058,.136,.495,.589,hue);
     box(chair,i*w*.377,.122,.002,.138,.243,.483,steel)
   }
   if(!small){
    box(chair,w*.267,.75,-.007,.348,.324,.179,0xffbc64,4,.129);
    box(chair,-w*.25,.793,-.074,.388,.389,.168,cream,4,-.198)
   }
 }
 function archive(b,l,x,z,a,no,short=false){
   const {part,box}=fit(b,l,x,z,a),w=short?1.173:1.702;
   const shelf=part('wallInner',0,.541,-.117,w,1.061,.17,0x896349,51);
   for(let s of [-1,1])box(shelf,s*(w*.5-.046),.562,.003,.08,1.119,.339,oak,51);
   for(let i=0;i<=2;i++)box(shelf,0,.093+.508*i,.029,w,.078,.376,0xbb9267,51);
   for(let i=0;i<2;i++){
    let books=short?5:8;
    for(let j=0;j<books;j++){
     const h=.208+((i*3+j*5+l+no)%8)*.023;
     const c=[0x375f71,0x7c9b8e,0xd5aa54,0xac5842,0xe6d7b7][(l+i+no+j*3)%5];
     box(shelf,(-books*.5+.5+j)*(w-.243)/books,.133+i*.508+h*.5,.038,(w-.273)/books,h,.254,c)
    }
   }
   box(shelf,.321,1.247,.016,.214,.234,.214,cream);
   box(shelf,.297,1.462,.017,.318,.28,.277,leaf,52);
   box(shelf,.411,1.586,.021,.182,.237,.156,0x69ab65,52)
 }
 function board(b,l,x,z,a,j){
   const {part,box}=fit(b,l,x,z,a);
   const o=part('wallInner',0,1.716,0,1.696,.999,.082,dusk);
   box(o,0,1.716,.056,1.611,.92,.043,0xffffff,j);
   box(o,0,2.264,.072,1.277,.039,.146,warm,7)
 }
 function table(b,l,x,z,a,c,short=false){
   const {part,box}=fit(b,l,x,z,a),w=short?1.16:2.272;
   const top=part('wallInner',0,.766,0,w,.146,.637,0xdab389,51);
   if(short){top.w=.808;top.d=.821}
   for(let i of [-1,1]){
    box(top,w*.289*i,.375,-.036,.101,.68,.521,steel);
    box(top,w*.242*i,.853,-.059,.338,.046,.276,cream,4,i*.185);
    box(top,w*.274*i,.883,-.062,.213,.024,.116,c,4,i*.185)
   }
   box(top,.035,.976,.159,.156,.28,.15,glass,6);
   box(top,.035,1.134,.159,.104,.064,.089,cream);
   if(!short)for(let s of [-1,1]){
     const seat=part('bench',s*.53,.453,.599,.472,.111,.447,c);
     box(seat,s*.53,.289,.574,.112,.445,.103,dusk);
     box(seat,s*.53,.083,.575,.414,.077,.391,steel);
     box(seat,s*.53,.722,.778,.484,.463,.073,c)
   }
 }
 function lightbar(b,l,x,z,a,n,w,color){
   const {part,box}=fit(b,l,x,z,a);
   let t=b.step-n;
   const strip=part('trim',0,t,0,w,.074,.217,steel);
   box(strip,0,t-.048,0,w-.084,.047,.167,color,7);
   for(let s of [-1,1])box(strip,w*.363*s,b.step-(n+.158)*.5,0,.023,n-.15,.029,dusk)
 }
 function office(b,no){
   for(let l=1;l<3;l++){
     const y=l*b.step,hue=[0x3e8895,0xa95f42,0x44795f][(no+l)%3];
     const amber=l===1?0xffdf9e:0xb9ebec;
     const q=b.all.filter(o=>o.l===l&&o.type==='floor'&&o.y<y&&o.y>y-.14&&o.w>2.3);
     for(const o of q){
        const x=(o.x-b.x)*b.co-(o.z-b.z)*b.si,z=(o.x-b.x)*b.si+(o.z-b.z)*b.co;
        const side=x< -1;
        if(side){
          band(b,o,-2.498,y+.009,z,.947,.017,3.839,hue,4);
          band(b,o,-2.072,y+.021,z,.044,.012,3.806,amber,4)
        }else{
          band(b,o,x,y+.009,Math.sign(z)*3.559,2.638,.016,.836,hue,4);
          band(b,o,x,y+.021,Math.sign(z)*3.196,2.61,.013,.046,amber,4)
        }
     }
     for(let s of [-1,1]){
       const a=s<0?0:PI,z=s*4.984;
       if((l+no+(s===1?1:0))%2){
         computer(b,l,-.731,z,a,hue,(l+no)%4);
         computer(b,l,.727,z,a,0x405e6b,no%3);
         sofa(b,l,2.631,z,a,hue,1.546)
       }else{
         table(b,l,0,z+.028*s,a,hue);
         computer(b,l,2.638,z,a,hue,1)
       }
       if((l+no+s)%3===0)archive(b,l,-2.497,s*5.173,a,no,true);
       else computer(b,l,-2.468,z,a,0x38606f,2);
       board(b,l,2.713,s*5.418,a,s<0?202:203);
       lightbar(b,l,-1.937,s*3.688,0,.577,2.056,amber);
       lightbar(b,l,1.437,s*3.769,0,.562,2.314,0xeefbff);
       board(b,l,-1.416,s*1.369,-HPI,s<0?203:202)
     }
     archive(b,l,-3.593,l===1?-1.702:1.702,HPI,no);
     sofa(b,l,-1.748,l===1?1.436:-1.436,-HPI,hue,2.069);
     lightbar(b,l,-2.463,0,HPI,.433,2.622,amber);
     const plate=blockAt(b,l,'trim',2.746,y+2.28,-3.288,1.03,.354,.08,dusk,4,-HPI);
     band(b,plate,2.684,y+2.28,-3.288,1.017,.313,.052,0xffffff,200,-HPI);
     band(b,plate,2.746,y+2.767,-3.721,.042,.692,.04,steel,4);
     band(b,plate,2.746,y+2.767,-2.932,.042,.692,.04,steel,4)
   }
 }
 function roomFit(b,l,no){
   const y=l*b.step,hue=[0xb4783d,0x43737a,0x527e58,0xb35844][(l+no)%4];
   const inset=l>=2&&l<=4,x=inset?.575:0;
   const deck=b.all.find(q=>q.l===l&&q.type==='floor'&&q.y>=y-.122&&q.y<=y-.016&&(q.x-b.x)*b.co-(q.z-b.z)*b.si>0);
   if(deck){
     band(b,deck,1.604,y+.019,0,3.307,.023,.684,hue,4);
     band(b,deck,1.601,y+.031,.271,3.241,.016,.032,warm,4)
   }
   const work=[1,2,3,4,5,6].includes(l);
   if(work)computer(b,l,x,-1.289,0,hue,(l+no)%4,true);
   else table(b,l,x,-1.278,0,hue,true);
   if(l===4||l===3)archive(b,l,x,1.492,PI,no,true);
   else sofa(b,l,x,1.277,PI,hue,1.119,true);
   const xx=inset?-1.3:-1.719;
   board(b,l,xx,1.552,PI,l%2===1?202:203);
   lightbar(b,l,1.409,.239,0,.321,2.369,l%2?0xffe5b6:0xd5f1ff);
   lightbar(b,l,-.847,-.546,0,.333,1.41,0xf6f5e9)
 }

 function towerRooms(b,no){
   const names=['接待大厅','创意工作室','设计组','协作室','产品组','开发组','音效组','会议室','空中书吧','屋顶露台'];
   const local=o=>[(o.x-b.x)*b.co-(o.z-b.z)*b.si,(o.z-b.z)*b.co+(o.x-b.x)*b.si];
   // At 42 degrees a long facade sign's axis-aligned hit box can swallow the entire interior.
   // Keep its centre as a destructible mounting; the outer edges sit over the original wall.
   for(const o of b.all)if(o.type==='trim'&&o.w>2.3&&o.draw.some(d=>d.t>=80)&&abs(local(o)[1])>1.89){
     o.w=.917;o.d=.849
   }
   for(const o of b.all)if(o.type==='wallInner'&&o.l===0&&abs(local(o)[0]-1.04)<.01&&o.h>.89){
     o.w=.91;o.d=.858
   }
   function cabin(l,o,x,y,z,deck){
     const roof=l===9,w=roof?1.41:1.124,front=z+.149;
     const panel=(a,v,k,h,d,c,t=4,ext=0)=>band(b,o,x+a,y+v,front+ext,k,h,d,c,t);
     panel(0,1.118,w+.184,2.238,.197,dusk);
     for(let s of [-1,1]){
      panel(s*w*.251,1.048,w*.479,2.073,.048,s>0?0x8ca5ac:0x9fb9bf,5,.113);
      panel(s*(w*.5+.057),1.024,.037,2.078,.038,s>0?warm:light,7,.127);
      panel(s*w*.241,1.837,w*.418,.037,.021,0xbfd4da,4,.146)
     }
     panel(0,2.185,.996,.33,.046,0xffffff,201,.148);
     panel(0,.041,w+.171,.063,.433,0x6c767d,5,.212);
     panel(.37,1.14,.185,.369,.066,dusk,4,.178);
     panel(.37,1.186,.108,.053,.033,warm,7,.219);
     panel(.37,1.075,.108,.053,.033,light,7,.219);
     number(b,o,x-.246,y+1.558,front+.161,0,roof?'R':l+1,.033);
     const [X,Z]=worldPair(b,x,front+.181),[px,pz]=worldPair(b,2.539,l===0?.116:roof?.384:-.027);
     const a=roof?-b.rot+2.113:atan2(X-px,pz-Z)-1.133;
     parkLiftPoint(b,o,{x:X,z:Z,y:y+1.341,px,pz,py:y,a,level:l+1,label:names[l],deck})
   }
   for(let l=0;l<9;l++){
     const y=l?l*b.step+.0045:.027;
     const o=b.all.find(o=>o.l===l&&(l?o.parkCall:o.type==='wall'&&abs(local(o)[0]-2.513)<.11&&local(o)[1]<-1.44));
     if(!o)continue;
     const [x,z]=local(o);
     const deck=l?b.all.find(q=>q.l===l&&q.type==='floor'&&local(q)[0]>0):null;
     cabin(l,o,x,y,z,deck);
     if(!l){
       for(let s of [-1,1]){
         const a=s*HPI;
         const h=blockAt(b,0,'trim',s*3.439,2.146,0,1.351,.448,.118,dusk,4,a);
         band(b,h,s*3.506,2.146,0,1.256,.409,.042,0xffffff,201,a);
         band(b,h,s*3.439,1.916,0,1.253,.027,.14,warm,7,a)
       }
     }else if(typeof roomFit==='function')roomFit(b,l,no)
   }
   const h=b.H+1.086;
   const deck=blockAt(b,9,'floor',2.124,h-.094,0,2.82,.188,3.274,0x885f4c,51);
   for(let i=0;i<9;i++)band(b,deck,1.008+i*.288,h+.006,0,.015,.018,3.235,0x835a42,4);
   for(let i of [-1,1])for(let j=0;j<4;j++){
     const x=2.133+.697*(j-1.5),z=1.612*i;
     if(i<0&&j>0)continue;
     const post=blockAt(b,9,'trim',x,h+.538,z,.054,1.076,.068,steel,4);
     band(b,post,x,h+1.061,z,.734,.073,.075,brass,4);
     band(b,post,x,h+.993,z,.727,.043,.044,warm,7);
     band(b,post,x,h+.352,z,.726,.041,.043,steel,4)
   }
   for(let j=0;j<4;j++){
     const z=.804*(j-1.5),x=3.465;
     const post=blockAt(b,9,'trim',x,h+.55,z,.069,1.082,.051,steel,4);
     band(b,post,x,h+1.061,z,.075,.081,.835,brass,4);
     band(b,post,x,h+.992,z,.044,.043,.834,warm,7);
     band(b,post,x,h+.353,z,.043,.041,.831,steel,4)
   }
   const up=blockAt(b,9,'trim',2.497,h+1.228,-1.465,1.668,2.439,.474,0x496473,49);
   band(b,up,2.5,h+2.482,-1.246,1.903,.171,.961,0x81909b,4);
   band(b,up,2.5,h+2.386,-.851,1.786,.039,.095,warm,7);
   cabin(9,up,2.497,h,-1.375,deck)
 }

 for(let no of [2,3,4]){
    const b=houses.find(o=>o.name==='软件园 D'+no);if(!b)continue;
    stair(b,no);if(typeof office==='function')office(b,no)
 }
 if(typeof towerRooms==='function')for(let no of [5,6,7]){
    const b=houses.find(o=>o.name==='软件园 D'+no);if(b)towerRooms(b,no)
 }
}
// PARK INSIDE END
