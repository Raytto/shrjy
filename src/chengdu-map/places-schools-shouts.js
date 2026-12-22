// One event per game day from 11:30 inclusive until 14:00. Online.hour
// already follows the room, including when the clock wraps at midnight.
// Absolute phase and indexed paths let a late joiner see the same torn pages.
// No idle actor simulation, packet stream or extra atlas while the hall is far.
const schoolChoir=(()=>{
 const wings=[],branches=[],chants=['高考加油','金榜题名'];
 // Reference seconds in a six-minute day. A new toss every half game hour
 // leaves the last few minutes to see what landed on the trees and beds.
 const open=11.5,close=14,span=(close-open)*15,interval=7.5;
 let event;
 const mix=i=>{const n=Math.sin(i*13.216)*28292.733;return n-Math.floor(n)};
 const clip=v=>min(1,max(0,v));
 function wing(w){
   const [u,v]=w.pos(0,0);
   const vertical=abs(sin(w.a))>.5;
   w.hall={u,v,du:vertical?w.f:w.w/2,dv:vertical?w.w/2:w.f,top:.14+w.levels*w.rise};
   wings.push(w);
   for(const s of chants)if(!signs.includes(s))signs.push(s)
 }
 function start(site){
   M=new T.Matrix4();rot=new T.Euler(0,0,0,'YXZ');stretch=new T.Vector3();
   const students=[],pieces=[],flags=[],batches=[];
   function seat(w,u,v,y){
     const [U,V]=w.pos(u,v),a=site.angle+w.a;
     const x=site.x+U*site.c-V*site.t,z=site.z+V*site.c+U*site.t;
     return {w,u:U,v:V,x,y,z,a,c:cos(a),s:sin(a)}
   }
   for(const w of wings){
     const {stair,f,w:width,bays,bayPost,levels,rise}=w;
     for(let k=1;k<levels;k++){
       const y=.14+k*rise;
       for(let i=0;i<width-3;i++){
         const u=i-width/2+1.68;
         if(stair&&u>5.38&&u<8.69||bayPost.some(p=>abs(p-u)<.594))continue;
         const corner=min(...bays.map(b=>abs(b-u)));
         if(corner>1.89&&corner<3.14)continue;
         const q=seat(w,u,f+(corner<=1.89?1.21:-.365),y),n=students.length+1;
         q.seed=n;q.level=k;q.scale=.925+.114*mix(n);q.lag=.548*mix(19*n);
         students.push(q);
         for(let wave=0;wave<4;wave++)for(const side of [-1,1]){
           const j=n*43+wave*7+side,spread=(mix(j)-.5)*11.7,reach=5.232+mix(j+111)*9.07;
           const c=cos(w.a),s=sin(w.a);
           let U=q.u+spread*c-reach*s,V=q.v+spread*s+reach*c,tip;
           if(j%5===0){
             let best=49;
             for(const t of branches){
               const d=(t.u-U)**2+(t.v-V)**2;
               if(d<best&&t.y<q.y+.82){tip=t;best=d}
             }
             if(tip){U=tip.u;V=tip.v}
           }
           const bed=(X,Z,W,D)=>abs(U-X)<W&&abs(V-Z)<D;
           const raised=bed(-17.4,-1.82,7.82,3.365)||bed(11.82,-1.71,5.78,3.38)||
             bed(-13,-10.26,8.15,2.265)||bed(10.23,10.46,6.405,2.185);
           const dx=U-q.u,dz=V-q.v;
           pieces.push({q,wave,side,j,tip,x:dx*c+dz*s,z:dz*c-dx*s,
             y:(raised?.414:.087)+mix(j*8)*.04,flight:3.16+q.y*.167+mix(12*j)*.54})
         }
       }
       if(k===2||k===4)flags.push({...seat(w,0,f-.19,y),kind:(k===2)^+(w.a===0)})
     }
   }
   // A few tiny shared templates. Only the instance matrices change.
   const old=model,buf=target,white=0xf4f8f5,blue=0x2056ab,navy=0x213973,skin=0xf8c79b;
   function batch(name,count,draw){
     target=arrays();draw();
     const tmp=attach(target,name),m=new T.InstancedMesh(tmp.geometry,material,count);
     scene.remove(tmp);m.name=tmp.name;m.count=0;m.frustumCulled=false;
     scene.add(m);batches.push(m);return m
   }
   model={x:0,z:0,c:1,t:0};
   try{
     const heads=[0,1].map(b=>batch('石室 · 吼楼',students.length,()=>{
       for(const i of [-1,1]){
         box(i*.102,.009,.157,.191,.026,.883,navy);
         box(i*.102,.046,.178,.281,0,.091,white);
         box(i*.18,.009,.014,.098,.162,.84,white)
       }
       box(0,0,.41,.246,.798,1.333,white);
       box(0,0,.416,.252,.804,.926,blue);
       box(0,0,.417,.258,1.162,1.287,blue);
       box(0,.002,.065,.257,.914,1.322,white);
       box(0,0,.218,.19,1.31,1.428,skin);
       box(0,.04,.304,.269,1.39,1.724,skin);
       box(0,0,.343,.318,1.628,1.77,0x282833);
       box(0,-.082,.338,.155,1.435,1.71,0x292931);
       if(b)box(0,-.185,.131,.155,1.249,1.624,0x393037);
       for(const i of [-1,1])box(.069*i,.178,.036,.024,1.538,1.582,0x2e2836);
       box(0,.18,.074,.016,1.445,1.493,0x914635)
     }));
     const arm=batch('石室 · 挥臂',students.length*2,()=>{
       box(0,0,.145,.157,-.09,.354,blue);
       box(0,0,.123,.139,.346,.859,white);
       box(0,0,.131,.148,.729,.827,blue);
       box(0,0,.121,.128,.838,1.078,skin)
     });
     const page=batch('石室 · 书页',pieces.length,()=>{
       for(const i of [-1,1]){
         const a=.127*i;
         quad([0,0,-.141],[0,0,.141],[a,.023,.141],[a,.023,-.141],0xfffbe8,light)
       }
       for(const h of [-.068,-.03,.008,.046])
         quad([.013,.004,h],[.013,.004,h+.011],[.119,.024,h+.011],[.119,.024,h],0x949a9c)
     });
     const banners=chants.map(s=>batch('石室 · '+s,flags.length,()=>{
       box(0,0,6.42,.044,-.197,.828,0xc62822);
       sign(s,0,.336,.034,4.05,.833,0xffe2a4)
     }));
     return {heads,arm,page,banners,students,flags,pieces,batches,last:-1,calls:[]}
   }finally{model=old;target=buf}
 }
 let rot,M,stretch;
 function put(m,p,x,y,z,pitch=0,yaw=0,roll=0,w=1,h=w){
   M.makeRotationFromEuler(rot.set(pitch,yaw-p.a,roll,'YXZ'));
   M.scale(stretch.set(w,h,w));
   M.setPosition(p.x+p.c*x-p.s*z,p.y+y,p.z+p.s*x+p.c*z);
   m.setMatrixAt(m.count++,M)
 }
 function frame(e,t){
   for(const m of e.batches)m.count=0;
   for(const q of e.students){
     const i=q.seed,d=t-1.43-q.lag;
     const wave=q.wave=max(0,min(3,Math.floor((d+1.421)/interval)));
     const f=d-interval*wave,bob=sin(13*t+2*i)*.019;
     const tear=clip((f+.79)*3.92),throwing=clip((f+.476)*3.14),cheer=clip((f-.116)*2.72);
     const k=q.scale+bob;
     q.crown=1.77*k;
     put(e.heads[i%2],q,0,0,0,0,.083*sin(5*t+i),0,k);
     q.dx=.095+.254*tear+.025*cheer;
     q.dy=.067+throwing*.473+.212*cheer*(sin(8.632*t+2*i)-1);
     q.dz=.492-.312*throwing+.078*cheer;
     for(const side of [-1,1]){
       const dx=(q.dx-.232)*side,dy=q.dy+.043*side*cheer,dz=q.dz;
       put(e.arm,q,.232*side*k,1.235*k,0,atan2(dz,dy),0,atan2(-dx,hypot(dy,dz)),k,k*hypot(dx,dy,dz))
     }
   }
   for(const {q,side,wave,j,tip,x,y,z,flight} of e.pieces){
     const d=t-1.43-q.lag-wave*interval;
     if(d<0){
       if(wave===q.wave)
         put(e.page,q,q.dx*side*q.scale,(1.237+q.dy)*q.scale,q.dz*q.scale+.067,.72,.061*side,side*.08,.826);
       continue
     }
     const k=min(1,d/flight),v=1-(1-k)*(1-k),w=sin(PI*k),drift=w*sin(j+7*d);
     const Y=tip?tip.y+.009:y;
     const h=1.777*q.scale+(Y-q.y-1.777*q.scale)*k**1.61+2.34*w+.218*drift;
     put(e.page,q,.349*side*(1-v)+x*v+.563*drift,h,.24+(z-.24)*v+w*.474*cos(j+4.9*d),
       w*1.635*cos(7.7*d+j),j+v*7.03,.823*drift,clip((span-t)*.76)*(1+.25*w+.288*abs(sin(j))))
   }
   for(const p of e.flags)put(e.banners[p.kind],p,0,0,.317);
   for(const m of e.batches){
     m.visible=m.count>0;m.instanceMatrix.needsUpdate=true
   }
 }
 // Four sustained vowels in the rhythm of “高考加油”, with voices slightly
 // apart in pitch and onset, the louder final cheer and a brief paper rip.
 function quiet(e){
   if(e.bus){e.bus.disconnect();e.bus=null}
 }
 const phrase=2.5,spacing=.483;
 function chant(e,t,volume){
   if(!volume||!e.arm.count||typeof ac==='undefined'||!ac||!master||
      !soundOn||typeof playSoundNow!=='function'||!playSoundNow())return quiet(e);
   const group=Math.floor(t/phrase),syl=Math.floor((t-group*phrase)/spacing);
   const beat=group*4+syl;
   if(beat===e.last||syl>3)return;
   e.last=beat;
   const i=syl;
   const [f,g,a,b,u,v]=[[238,249,831,446,1444,935],[211,159,872,511,1479,913],
     [239,266,336,874,2411,1423],[188,302,469,369,1732,732]][i];
   const length=i===3?.603:.398;
   if(!e.bus){e.bus=ac.createGain();e.bus.connect(master)}
   // Keep the paper rip on the same private bus. A listener crossing the
   // doorway must not hear any tail from a previously scheduled source.
   if(i===2&&group%3===0&&group<12&&noiseBuffer){
     const s=ac.createBufferSource(),g=ac.createGain(),f=ac.createBiquadFilter(),at=ac.currentTime;
     s.buffer=noiseBuffer;f.type='bandpass';f.frequency.setValueAtTime(6700,at);
     f.frequency.exponentialRampToValueAtTime(1644,at+.221);
     g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(.197*volume,at+.017);
     g.gain.exponentialRampToValueAtTime(.0001,at+.221);
     s.connect(f);f.connect(g);g.connect(e.bus);s.start(at);s.stop(at+.25)
   }
   for(let n=0;n<6;n++){
     const o=ac.createOscillator(),amp=ac.createGain(),start=ac.currentTime+.016*n;
     const r=.781+n*.079+.018*cos(beat*11+n);
     o.type='sawtooth';o.frequency.setValueAtTime(f*r,start);
     o.frequency.exponentialRampToValueAtTime(g*r,start+length*.861);
     for(const [x,y] of [[a,b],[u,v],[2740,2581]]){
       const form=ac.createBiquadFilter();
       form.type='bandpass';form.Q.value=6.9;
       form.frequency.setValueAtTime(x*r,start);
       form.frequency.linearRampToValueAtTime(y*r,start+length*.851);
       o.connect(form);form.connect(amp)
     }
     amp.gain.setValueAtTime(.0001,start);
     amp.gain.linearRampToValueAtTime(.158*volume,start+.055);
     amp.gain.setValueAtTime(.136*volume,start+length*.711);
     amp.gain.exponentialRampToValueAtTime(.0001,start+length);
     amp.connect(e.bus);o.start(start);o.stop(start+length+.011)
   }
 }
 // The classroom wings rotate with the whole campus. The track, front
 // gate and nearby streets are deliberately outside this listening area.
 function inside(site,x,z,y){
   const dx=x-site.x,dz=z-site.z,u=dx*site.c+dz*site.t,v=dz*site.c-dx*site.t;
   if(y<-.25||y>=18.39)return false;
   if(u>=-30.15&&u<=21.86&&v>=-15.97&&v<=15.14)return true;
   if(abs(u-24.61)<=3.165&&abs(v-7.51)<=15.905&&y<11.4)return true;
   return wings.some(({hall:h,owner})=>!owner.parcel.down&&y<h.top&&abs(u-h.u)<=h.du&&abs(v-h.v)<=h.dv)
 }
 function caption(e,site,t,visible){
   // A single silent, non-interactive balloon above the quad. Hide behind
   // the camera or when returning inside, even with the clock frozen.
   if(!visible||typeof projected!=='function'||mutedUI||gate||viewer||director||hudPause){
     if(e.label)e.label.hidden=true;
     return
   }
   // The roof line is ideal at the gate. From the track or the foot of the
   // building the fourth-floor students can be visible below that line.
   const point=h=>projected(site.x-3*site.c,h,site.z-3*site.t);
   let anchor=point(21.3);
   if(!anchor.in||anchor.y<57)anchor=point(12.7);
   if(!anchor.in||anchor.y<57||anchor.x<72||anchor.x>W-72){
     if(e.label)e.label.hidden=true;
     return
   }
   if(!e.label){
     const box=e.label=document.createElement('div'),tip=document.createElement('i');
     box.id='schoolChant';box.setAttribute('translate','no');
     box.style.cssText='position:absolute;left:0;top:0;padding:7px 14px;white-space:nowrap;border-radius:15px;background:#fff5da;color:#5f2419;font-size:clamp(12px,1.15vw,16px);font-weight:850;box-shadow:0 2px 9px #15192655;pointer-events:none';
     tip.style.cssText='position:absolute;bottom:-5px;left:46%;width:11px;height:11px;transform:rotate(45deg);background:#fff5da';
     e.words=document.createElement('span');box.append(e.words,tip);
     $('hud').append(box)
   }
   const i=Math.floor(t/phrase)%2;
   const text=window.parkLanguage.en?(i?'Ace the exam!':'You can do it!'):chants[i]+'！';
   if(e.words.textContent!==text)e.words.textContent=text;
   e.label.hidden=false;
   const pos='translate('+Math.round(anchor.x)+'px,'+Math.round(anchor.y-6)+'px) translate(-50%,-100%)';
   if(pos!==e.pos)e.label.style.transform=e.pos=pos
 }
 // Individual voices are tied to the four syllables of the room clock.
 // They have their own small pool so street dialogue cannot steal the turn.
 const cries=[['啊——','Aah!'],['噢！','Oh!'],['呜——','Wooo!'],['呜呼！','Woohoo!'],['哇哦！','Wow!'],['啊哈！','Aha!']];
 function voices(e,t){
   for(const c of e.calls)if(c)c.active=false;
   if(typeof camera!=='undefined'&&typeof projected==='function'&&typeof scanRay==='function'&&
       e.arm.count&&!mutedUI&&!gate&&!viewer&&!director&&!hudPause&&!document.hidden&&!window.parkViewport?.blocked){
     const small=H<490||W<820,limit=small?2:3,space=small?43:55,height=small?37:49;
     const eye=camera.position,group=Math.floor(t/phrase);
     const last=group*4+min(3,Math.floor((t-group*phrase)/spacing)),taken=[];
     for(const id of ['schoolChant','streetVoice','marketVoice','speech','streetAction','onToasts','heroTray','armory','belt']){
       const node=$(id);
       if(!node||node.hidden||id==='onToasts'&&!node.childElementCount)continue;
       const r=node.getBoundingClientRect();
       if(r.width&&r.height)taken.push(r)
     }
     // Avoid probing the whole school every frame while looking at a
     // blank wall. A turn, movement, resize or new beat retries immediately.
     const view=e.view??={eye:new T.Vector3(),rotation:new T.Quaternion(),generation:0};
     const slice=Math.floor(t*6);
     if(view.slice!==slice||view.width!==W||view.height!==H||view.eye.distanceToSquared(eye)>.0225||
        abs(view.rotation.dot(camera.quaternion))<.9997){
       view.eye.copy(eye);view.rotation.copy(camera.quaternion);
       view.slice=slice;view.width=W;view.height=H;view.generation++
     }
     function point(q){
       const p=projected(q.x,q.y+q.crown,q.z);
       if(!p.in||p.y<height+47||p.y>H-(small?72:104)||p.x<space+8||p.x>W-space-8)return;
       if(p.x<space+105&&p.y<(small?117:93)||p.y>H*.63&&(p.x<space+154||p.x>W-space-145))return;
       if(small&&(p.x<space+153||p.x>W-space-174)&&p.y>H*.31)return;
       if(abs(p.x-W/2)<space&&p.y>H*.5-10&&p.y-height<H*.5+10)return;
       for(const r of taken)if(p.x+space>r.left&&p.x-space<r.right&&p.y>r.top&&p.y-height<r.bottom)return;
       return p
     }
     function visible(q){
       const d=V(q.x-eye.x,q.y+q.crown*.9-eye.y,q.z-eye.z),len=d.length();
       return len>1&&len<98&&scanRay(eye,d.normalize(),len,false,true).d>=len-.065
     }
     // Keep a speaker until the camera actually loses sight of the head.
     // Alternate levels, then allow a closer classmate on a narrow view.
     for(let beat=max(0,last-limit+1);beat<=last;beat++){
       const syllable=beat%4,age=t-Math.floor(beat/4)*phrase-syllable*spacing;
       const life=syllable===3?1.18:1.06;
       if(age<0||age>=life)continue;
       const slot=beat%3,c=e.calls[slot]??={};
       if(c.beat===beat&&!c.q&&c.tried===view.generation)continue;
       let p,q=c.beat===beat&&c.q;
       if(!q||!(p=point(q))||!visible(q)){
         c.beat=beat;c.q=null;c.tried=view.generation;
         const n=e.students.length,level=1+(beat*3)%4;
         let rays=0;
         for(let pass=0;pass<2&&!c.q;pass++)for(let i=0;i<n;i++){
           q=e.students[(beat*89+i*113)%n];
           if(pass?q.level===level:q.level!==level)continue;
           if(!(p=point(q)))continue;
           if(visible(q)){c.q=q;break}
           if(++rays>=(pass?12:6))break
         }
         if(!c.q)continue;
       }
       taken.push({left:p.x-space,right:p.x+space,top:p.y-height,bottom:p.y+7});
       if(!c.node){
         const box=c.node=document.createElement('div');
         box.className='streetCheer schoolCall';box.setAttribute('translate','no');
         box.style.cssText='position:absolute;top:0;left:0;transform-origin:50% 100%;padding:.29em .64em;white-space:nowrap;font-size:clamp(13px,min(1.32vw,2.65vh),19px);line-height:1.25;color:#193d69;pointer-events:none';
         $('hud').append(box)
       }
       const box=c.node,i=syllable===3?3:(beat+Math.floor(beat/4))%3+(beat%7===5?3:0);
       const text=cries[i][window.parkLanguage.en?1:0];
       if(box.textContent!==text)box.textContent=text;
       if(box.dataset.student!==String(q.seed)){
         box.dataset.student=q.seed;box.dataset.level=q.level
       }
       box.style.setProperty('--paper',syllable===3?'#ffdc79':'#fff9e7');
       const k=.84+.16*clip(age*7.5)+.068*sin(PI*clip(age*4.5));
       box.style.transform='translate('+Math.round(p.x)+'px,'+Math.round(p.y-9)+'px) translate(-50%,-100%) scale('+k.toFixed(2)+')';
       box.style.opacity=String(clip((life-age)*5));
       c.active=true;box.hidden=false
     }
   }
   for(const c of e.calls)if(c?.node&&!c.active)c.node.hidden=true
 }
 function clear(){
   if(!event)return;
   for(const m of event.batches){m.count=0;m.visible=false;scene.remove(m);m.geometry.dispose();m.dispose?.()}
   for(const c of event.calls)c?.node?.remove();
   quiet(event);event.label?.remove();event=null;
 }
 function show(site,x,z,y){
   const d2=(site.x-x)**2+(site.z-z)**2+y*y;
   // Observe the opening even if no local camera can see the school.
   if(typeof SchoolSafety==='undefined'||!SchoolSafety.active()||d2>128*128)return clear();
   const t=(inGameTime()-open)*15;
   if(!event){event=start(site);SchoolSafety.onClose(clear)}
   if(event.t!==t){event.t=t;frame(event,t)}
   // A third-person camera can cross the wall before its player does.
   const who=typeof player!=='undefined'&&player||{x,z,y};
   const local=inside(site,who.x,who.z,who.y);
   chant(event,t,local?clip(1-Math.hypot(who.x-site.x,who.z-site.z)/99):0);
   caption(event,site,t,!local&&event.arm.count);
   voices(event,t)
 }
 return {wing,branches,show}
})();
