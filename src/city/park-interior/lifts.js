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
function parkLiftMenu(p,service=null){
 if(!p||p.o.dead||p.o.falling||!guard||vehicle||player.fly||player.swim)return;
 const list=service?service.stops:p.generated?Interior.stops(p):parkLifts.filter(q=>q.b===p.b&&q.shaft===p.shaft).sort((a,b)=>a.level-b.level);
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
 const grid=$('sheet').querySelector('.liftBox .grid');
 if(service&&list.length===2)grid.style.gridTemplateColumns='repeat(2,minmax(0,1fr))';
 grid.addEventListener('click',e=>{
   const row=e.target.closest('[data-elev]');if(!row||row.disabled||gate!=='parkLift')return;
   const stop=list[Number(row.dataset.elev)];
   const q=service?stop:Interior.resolveStop(stop),warning=p.o.dead||p.o.falling||p.b.fall||p.deck&&(p.deck.dead||p.deck.falling)?'出发层已受损':parkLiftFault(q);
   if(warning){$('sheet').querySelector('.notice').textContent=warning+'，请换一层。';return}
   if(service)return service.choose(q);
   if(Online.active)return TransitNet.lift(p,q,q.title+'　'+name(q)+(q.label?' · '+q.label:''));
   let y=floorAt(q.px,q.py,q.pz,.29);
   Object.assign(player,{x:q.px,y:y+.008,z:q.pz,a:q.a,p:-.087,vy:0,vx:0,vz:0,speed:0,ground:true,swim:false,depth:null});
   closeSheet();viewCamera(.08);closestActors();syncUI();sfx('click');
   toast(q.title+'　'+name(q)+(q.label?' · '+q.label:''),2.1)
 })
}
