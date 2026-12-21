// Door, approach and the physical workshop share the service coordinates
// supplied by the room. World placement is fixed even across driver changes.
const WorkshopFront=(()=>{
 const states=new Map(),grid=new Map(),slots=new Map(),frame=M(),boardMatrix=M();
 const room=s=>s?.front;
 const bay=s=>room(s)||s;
 const approach=s=>s?.front?{x:s.front.x0,y:0,z:s.front.z0,a:s.a}:s;
 const kind=s=>s?.kind==='shop'||s?.kind==='wash';
 const key=(x,z)=>floor(x/48)*2048+floor(z/48);
 const near=(s,p,r)=>abs(p.x-s.x)<r&&abs(p.z-s.z)<r;
 const local=(w,p)=>({x:(p.x-w.f.x)*w.co+(p.z-w.f.z)*w.si,
    z:(p.z-w.f.z)*w.co-(p.x-w.f.x)*w.si});
 let active=null,prior=null,dwell=0,used=false;
 // Fixed shop exteriors use the same position in solo play and Online.
 // Registration follows the legacy map and the hospital wards. A garage
 // from an older room still uses its complete original barrier set.
 const shells=new Map();
 function syncShells(){
   for(const [id,q] of shells){
     const w=states.get(id),f=w?.f;
     const active=!!f&&abs(q.f.x-f.x)<.001&&abs(q.f.z-f.z)<.001&&abs(q.f.a-f.a)<.0001&&abs(q.f.depth-f.depth)<.001;
     q.show(active);
     if(active){
       w.shell=q.b;
       w.panels=w.panels.filter(o=>!o.cladding)
     }
   }
 }
 function* build(){
   shells.clear();
   const book=soloMotorMenu();
   for(let id=0;id<book.stops.length;id++){
     const [type,name,x,z,a,ref,bay]=book.stops[id];
     if(type!=='shop'&&type!=='wash')continue;
     const f=book.front({id,kind:type,name,x,z,a,ref,bay}),d=f.depth;
     const b=site(name,f.x,f.z,8.54,d+.28,4.67,1,-f.a,'workshop');
     b.shopBay=id;
     const slate=0x405466,accent=type==='wash'?0x49ccdf:0xffa735;
     blockAt(b,0,'wall',0,2.225,-d*.5,8.48,4.45,.25,slate,5);
     blockAt(b,0,'floor',0,4.56,0,8.54,.22,d+.28,0x263544,5);
     for(const sign of [-1,1]){
       const u=sign*4.164;
       const o=blockAt(b,0,'wall',u,2.225,0,d+.25,4.45,.222,slate,5,HPI);
       // The stripe is attached to the same local wall cells.
       band(b,o,u+sign*.17,1.17,0,d+.126,.342,.03,accent,5,HPI)
     }
     shells.set(id,{b,f,show:serviceShell(b)});
     if(!(shells.size%8))yield
   }
   syncShells()
 }
 function scan(x,z,r,box){
   for(const w of states.values()){
     if(!near(w.f,{x,z},r+10))continue;
     for(const b of w.panels)box(b,b.x,b.y,b.z,b.w,b.h,b.d);
     const o=w.shutter;
     if(w.open<.997)box(o,o.x,o.y,o.z,o.w,o.h,o.d)
   }
 }
 function barrier(w,x,y,z,width,h,d,type='wall'){
   const X=w.f.x+x*w.co-z*w.si,Z=w.f.z+x*w.si+z*w.co;
   return {solid:true,worldShop:true,landmark:true,type,x:X,y,z:Z,oc:w.co,os:-w.si,ow:width,od:d,
    w:abs(width*w.co)+abs(d*w.si),d:abs(width*w.si)+abs(d*w.co),h}
 }
 function configure(sites){
   states.clear();grid.clear();active=prior=null;used=false;dwell=0;
   for(const s of sites){
     if(!kind(s)||!s.front)continue;
     const f=s.front,depth=f.depth,r=depth*.5,w={s,f,co:cos(f.a),si:sin(f.a),r,open:0,
       drive:false,hold:0,panels:[]};
     for(const side of [-1,1]){
       w.panels.push(barrier(w,4.164*side,2.225,0,.222,4.45,depth+.25));
       w.panels.push(barrier(w,3.717*side,2.225,r,1.115,4.45,.25))
     }
     w.panels.push(barrier(w,0,2.225,-r,8.48,4.45,.25));
     w.panels.push(barrier(w,0,4.189,r,6.44,.614,.31));
     w.panels.push(barrier(w,0,4.56,0,8.54,.22,depth+.28));
     for(const i of [0,2,4,6])w.panels[i].cladding=true;
     w.shutter=barrier(w,0,1.95,r,6.34,3.9,.116,'metal');
     states.set(s.id,w);
     for(let i=floor((f.x-23)/48);i<=floor((f.x+23)/48);i++)for(let j=floor((f.z-23)/48);j<=floor((f.z+23)/48);j++){
       const k=i*2048+j;
       if(!grid.has(k))grid.set(k,[]);
       grid.get(k).push(w)
     }
   }
   syncShells()
 }
 function hit(x,y,z,r,h,step){
   if(!grid.size||y+step>4.68||y+h<0)return null;
   const entries=grid.get(key(x,z));
   if(!entries)return null;
   for(const w of entries){
     const dx=x-w.f.x,dz=z-w.f.z;
     if(abs(dx)>8+r||abs(dz)>8+r)continue;
     const touch=o=>{
       if(y+step>=o.y+o.h*.5||y+h-.04<=o.y-o.h*.5)return false;
       const X=x-o.x,Z=z-o.z;
       const u=max(0,abs(X*w.co+Z*w.si)-o.ow*.5),v=max(0,abs(Z*w.co-X*w.si)-o.od*.5);
       return u*u+v*v<r*r
     };
     for(const b of w.panels)if(touch(b))return b;
     if(w.open<.997&&touch(w.shutter))return w.shutter
   }
   return null
 }
 // Street props, bicycle racks and parking may use surrounding kerbs but
 // should never be generated inside a door or across the turning path.
 function reserve(x,z,r=0){
   const set=grid.get(key(x,z));if(!set)return false;
   for(const w of set){
     const q=local(w,{x,z});
     if(abs(q.x)<4.42+r&&q.z> -w.r-.22-r&&q.z<w.r+4.8+r)return true
   }
   return false
 }
 function inside(s,c){
   const w=states.get(s?.id);
   if(!w||!c||abs(c.y)>.65)return false;
   const p=local(w,c);
   return abs(p.x)<2.29&&p.z<w.r-1.97&&p.z> -w.r+1.06
 }
 function sees(w,c){
   if(!c||c.dead||abs(c.y)>1.6||!near(w.f,c,36))return false;
   const p=local(w,c);
   return abs(p.x)<7.44&&p.z>=-w.r-.75&&p.z<w.r+9.45+clamp(abs(c.sp||0)*.56,0,16)
 }
 function step(dt,focus,car){
   active=null;
   for(const w of states.values()){
     if(!near(w.f,focus,85)&&!w.open)continue;
     let eye=sees(w,focus);
     if(!eye)for(const c of cars)if(sees(w,c)){eye=true;break}
     if(eye)w.hold=1.88;else w.hold=max(0,w.hold-dt);
     const old=w.open;
     // Failsafe over the threshold. Loading an occupied interior cannot
     // lower a door through a parked car or the player.
     w.open=clamp(old+(w.hold?2.24:-1.07)*dt);
     if(eye&&car&&inside(w.s,car))w.open=1;
     if(w.open!==old){
       const lo=w.open*3.9;w.shutter.y=(3.9+lo)*.5;w.shutter.h=3.9-lo
     }
     if(car&&near(w.f,car,17)&&inside(w.s,car))active=w.s
   }
   if(!active||prior!==car){
     prior=car;dwell=0;used=false;
     if(!active)return
   }
   if(car&&abs(car.sp)<=1.65)dwell+=dt;else dwell=0
 }
 function arrived(c,locked=false){
   if(!active||prior!==c||used)return null;
   if(locked){used=true;return null}
   if(dwell<.27)return null;
   used=true;return active
 }
 function suppress(){used=true}
 function sign(w){
   const en=!!window.parkLanguage.en,wash=w.s.kind==='wash';
   const label=w.s.name+' · '+(en?wash?'CAR WASH':'TUNING':wash?'洗车站':'改装店');
   let slot=slots.get(w.s.id);
   if(!slot){
     const canvas=document.createElement('canvas');
     canvas.width=768;canvas.height=96;
     const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.NoColorSpace;
     const mat=new T.MeshBasicMaterial({map:tex,toneMapped:false});
     const panel=new Batch(new T.PlaneGeometry(1,1),2,true,false,false,mat);
     slot={canvas,tex,panel};slots.set(w.s.id,slot)
   }
   if(slot.text!==label){
      const g=slot.canvas.getContext('2d');
      g.fillStyle='#101f2a';g.fillRect(0,0,768,96);
      g.fillStyle=wash?'#73daeb':'#ffb34e';g.fillRect(11,13,10,70);
      g.font='900 55px "Microsoft YaHei",sans-serif';g.textAlign='left';g.textBaseline='middle';
      g.fillStyle='#f7fbff';g.fillText(label,46,51,521);
      g.font='900 29px Arial';g.fillStyle=wash?'#73daeb':'#ffb34e';
      g.fillText(wash?'WASH':'TUNE',609,38,135);
      g.fillStyle='#a6c0c6';g.font='bold 17px Arial';g.fillText('BAY   '+String(w.s.id+1).padStart(2,'0'),610,65,135);
      slot.tex.needsUpdate=true;slot.text=label
   }
   const p=w.r+.362;
   slot.panel.add(trs(boardMatrix,w.f.x-w.si*p,4.476,w.f.z+w.co*p,7.03,.875,1,-w.f.a),0xffffff,0)
 }
 function draw(s,p){
   const w=states.get(s.id);if(!w)return false;
   const {f,r,open}=w,d=f.depth,wash=s.kind==='wash',accent=wash?0x49ccdf:0xffa735;
   const edge=0x25394b,slate=0x405466,white=0xe0e6e1,nearby=near(f,p,51);
   trs(frame,f.x,0,f.z,1,1,1,-f.a);
   const b=(x,y,z,W,H,D,k,id=5,a=0,p=0,r=0)=>model(frame,x,y,z,W,H,D,k,id,a,p,r);
   // Independent three-sided shop with a clear entrance, a folded metal
   // shutter and a lit marked centre. The collision boxes use this frame.
   b(0,.017,0,8.52,.056,d+.28,0x3a4958);
   if(!w.shell){
     b(0,2.225,-r,8.48,4.45,.25,slate);
     b(0,4.56,0,8.56,.22,d+.28,0x263544)
   }
   b(0,4.278,r,8.6,.86,.43,edge);
   b(0,4.462,r+.19,8.85,1.09,.31,edge);
   b(0,4.999,r+.22,8.93,.082,.38,accent,7);
   b(0,3.907,r+.235,8.89,.063,.35,accent,7);
   b(0,3.842,r+.11,6.34,.052,.09,open>.81?0x7bf0ac:0xff9b4c,7);
   sign(w);
   for(const side of [-1,1]){
     const x=side*4.164;
     if(!w.shell){
       b(x,2.225,0,.222,4.45,d+.25,slate);
       b(x+side*.12,1.17,0,.03,.342,d+.126,accent)
     }
     b(side*3.717,2.225,r,1.115,4.45,.25,edge);
     b(side*3.192,1.967,r+.147,.128,3.92,.15,0x91a0a8);
     b(side*3.696,2.553,r+.183,.45,1.888,.201,slate);
     b(side*3.696,2.553,r+.294,.163,1.672,.028,white,7);
     b(side*3.66,.486,r+.17,.26,.952,.235,accent);
     for(let i=0;i<2;i++)b(side*3.66,.264+i*.394,r+.17,.271,.145,.25,edge);
     b(side*1.528,.059,0,.074,.018,d-.41,accent,7);
     b(side*1.528,.032,r+.879,.074,.023,1.91,accent,7)
   }
   const shutterHeight=3.858*(1-open);
   if(shutterHeight>.009){
     b(0,3.858-shutterHeight*.5,r,6.31,shutterHeight,.115,0x8d9ba5);
     if(nearby)for(let t=.08;t<shutterHeight;t+=.223)b(0,3.858-t,r+.063,6.29,.039,.015,0x5a6c79);
     b(0,3.85-shutterHeight,r+.022,6.295,.111,.151,edge);
     b(0,3.89-shutterHeight,r+.105,6.235,.059,.043,accent,7)
   }
   if(!nearby)return true;
   for(let row=0;row<3;row++)for(const side of [-1,1]){
     const z=r+1.82-row*1.34;
     b(side*.29,z>r?.052:.078,z,.76,.025,.14,0xf8df99,7,-side*.609)
   }
   if(open<.018&&!inside(s,p))return true;
   const z=-r+.174;
   b(0,1.009,z,7.97,1.916,.105,edge);
   b(0,1.856,z+.069,7.91,.143,.086,accent,7);
   b(0,2.929,z+.14,4.2,1.06,.17,edge);
   for(const k of [-1,0,1])b(k*.639,2.924,z+.244,.286,.738,.076,accent,7,0,0,-.437);
   for(let i=0;i<4;i++){
     const t=-r+.85+i*(d-1.7)/3;
     b(0,4.365,t,8.11,.14,.188,slate);
     for(const side of [-1,1])b(side*1.718,4.261,t,2.411,.085,.193,0xd8ffff,7)
   }
   for(const side of [-1,1]){
     const x=side*3.858;
     b(x,.967,0,.328,1.893,d-.33,edge);
     b(x-side*.179,1.856,0,.061,.145,d-.41,accent,7);
     b(side*1.196,.063,0,.588,.034,d*.693,0x596675);
     b(side*1.163,.079,-d*.31,.764,.052,.204,white,7);
     if(wash){
       b(side*2.989,1.774,-.046,.316,3.493,.67,0x426a81);
       for(let i=0;i<14;i++){
          const t=.394+i*.19;
          b(side*2.727,t,0,.689,.177,.835,i%2?0x40bbc9:0x1c799f,5,(i+.18*sim)*.269)
       }
       b(side*2.977,3.563,-.046,.505,.09,.86,accent,7)
     }else{
       b(side*3.262,.548,z+.979,.871,1.084,1.682,0x9d392e);
       b(side*3.262,1.128,z+.979,1.015,.149,1.789,white);
       for(let i=0;i<4;i++)b(side*2.807,.27+i*.209,z+.979,.063,.047,1.171,0xc8deed);
       b(side*3.395,1.719,.426,.328,3.391,.552,accent);
       b(side*3.39,2.451,.742,.207,1.264,.095,edge);
       b(side*3.39,2.681,.804,.122,.657,.047,white,7);
       b(side*3.262,.22,r-1.41,.83,.387,1.148,slate)
     }
   }
   return true
 }
 return {configure,step,bay,approach,inside,hit,reserve,draw,arrived,suppress,build,scan,
   opening:s=>states.get(s?.id)?.open??0}
})();
