// Small, bounded reactions to objects on the ground. Only the receiving
// NPC's in-place kick is animated here. Ball and can motion stay with their game.
const StreetResponse=(()=>{
 const labels=[],aside=[],torso=M(),limb=M(),pivot=M(),nod=M();
 const cap=[
   ['还能这样？','How is that even possible?'],['天啊，太牛逼了！','Wow, that was incredible!'],
   ['倒起都站得稳！','Even upside down!'],['你再来一盘嘛！','Do it again!']
 ];
 const kicked={
   ball:[['接到哈！','Catch it!'],['好球！还你！','Nice pass! Back to you!'],['传一脚，来！','Here you go!']],
   can:[['莫踢到人哦！','Watch those feet!'],['嘿，给你踢回去！','Here, right back at you!'],['空罐罐也能耍嗦？','A tin-can match, huh?']]
 };
 const clock=()=>typeof performance!=='undefined'?performance.now()*.001:sim;
 const awake=n=>!!n&&!n.seated&&!n.captured&&!n.dead&&!n.pooled&&!n.onTrike&&!n.streetDown&&!n.down&&
   !n.guest&&!n.streetTask&&!n.rescuedDown&&!n.swim&&!n.streetPeer&&!n.lie&&!n.gathering?.gone&&!n.gathering?.entry;
 const canKick=n=>awake(n)&&!n.angry&&!n.panic&&!n.strike&&!n.courtSit&&!n.racket&&!n.vendor&&!n.gathering?.vendor&&
   !n.gathering?.entry&&!n.gathering?.pack&&!n.bringStool&&!(n.overtime>sim)&&!(n.streetKickUntil>sim-.37);
 function react(n,k,p){
   if(!p||!awake(n))return false;
   if(k==='cap'){
     const t=clock();
     if(labels.some(q=>q.n===n&&t<q.until))return false;
     let i=labels.findIndex(q=>t>=q.until);
     if(i===-1){
       if(labels.length>=3)return false;
       i=labels.push(label('cheer'))-1
     }
     const q=labels[i];q.span.textContent=cap[i][english()?1:0];
     Object.assign(q,{n,until:t+(2.78+i*.11)*1.5,at:t,state:{vw:0,vh:0,edge:'',x:null,y:null}});
     reaction(n,p,true);return true
   }
   if(!kicked[k]||!canKick(n))return false;
   const dx=p.x-n.x,dz=p.z-n.z;
   n.streetKickSide=dx*cos(n.a)-dz*sin(n.a)<0?-1:1;
   n.streetKickUntil=sim+.31;
   if(n.courier&&(n.wait>0||n.rn?.act==='route'))return true;
   if(!gate&&!StreetTalk.primary()&&!(voice&&sim<voice.end)){
     const lines=kicked[k];
     speak(n,lines[abs((n.id||0)+floor(sim))%lines.length],'kick',1)
   }
   return true
 }
 function leg(n,q,f,style,lod){
   if(!(n.streetKickUntil>sim)||q!==(n.streetKickSide||1)||n.down||n.swim||n.courtSit||n.fly)return false;
   const t=clamp(1-(n.streetKickUntil-sim)/.31);
   const power=sin(t*PI),shin=.56*power*(1+cos(t*PI));
   torso.multiplyMatrices(f,trs(pivot,.134*q,-.116,0,1,1,1,0,-.11-power*(.92+.35*sin(PI*t)),q*.094*power));
   People.art.thigh(style,torso,q,lod);
   limb.multiplyMatrices(torso,trs(pivot,0,-.306,0,1,1,1,0,shin+.056));
   People.art.shin(style,limb,q,lod);
   People.art.shoe(style,BModel.frame(limb,0,-275,0,.31*power),q,lod);
   return true
 }
 function gesture(n,head,face){
   if(n.streetKickUntil>sim)face.expression='smile';
   if(n.backAt!=null&&sim-n.backAt<2.45){
     const t=sim-n.backAt;
     const u=clamp(2.45-t);
     head.multiply(trs(nod,0,0,0,1,1,1,.26*sin(5*t)*u,.12*cos(t*7)*u,.16*cos(6.6*t)*u));
     face.expression='panic'
   }
 }
 function label(tone){
   const el=document.createElement('div'),span=document.createElement('span');
   el.className='streetCheer';el.dataset.tone=tone;el.setAttribute('translate','no');
   el.append(span);el.hidden=true;document.body.append(el);return {el,span}
 }
 // The roadside exchange follows simulation time, including pauses, unlike
 // short reactions to a kicked object. Use the same collision solver for both.
 function roadside(t){
   const scene=typeof StreetEvents!=='undefined'&&StreetEvents.roadside?.();
   if(!scene&&!aside.length)return labels;
   for(let i=0;i<2;i++){
     const l=scene?.lines[i];
     if(!l||scene.since<l.from||scene.since>=l.to||!projected(l.n.x,l.n.y+1.52,l.n.z).in){
       if(aside[i]){aside[i].el.hidden=true;aside[i].n=null;aside[i].until=0}
       continue
     }
     const q=aside[i]??=label(l.tone),text=english()?l.en:l.zh;
     if(q.n!==l.n||q.span.textContent!==text){
       q.el.dataset.scene='fourth';q.span.textContent=text;q.n=l.n;
       q.state={vw:0,vh:0,edge:'',x:null,y:null}
     }
     q.at=t+l.from-scene.since;q.until=t+l.to-scene.since
   }
   return aside.filter(Boolean).concat(labels)
 }
 function reset(){for(const list of [labels,aside])for(const q of list)if(q){q.el.hidden=true;q.n=null;q.until=0}}
 function paint(){
   const t=clock();
   const current=roadside(t);
   if(!current.length)return;
   let active=false;
   for(const q of current){
     if(q.until>t){active=true;continue}
     if(q.n){q.n=null;q.el.hidden=true}
   }
   if(!active)return;
   const boxes=[],common=[$('streetVoice'),$('marketVoice'),$('speech'),$('streetAction'),$('streetPlay')];
   for(const el of common.slice(0,3))if(el?.earlier)common.push(el.earlier);
   if(gate==='bottle')common.push($('flipSay'),$('flipCap'),$('flipExtra'),$('flipThrow'),$('flipSip'),$('flipBack'));
   for(const el of common)if(el?.hidden===false&&el.getBoundingClientRect){
     const box=el.getBoundingClientRect();if(box.width&&box.height)boxes.push(box)
   }
   for(const q of current){
     const {n,el,state}=q;
     if(q.until<=t||!awake(n)||!alive()||gate&&gate!=='bottle'||director||viewer||mutedUI||
        spotDistance(n,player)>19**2||voice?.n===n&&!voices.hidden){el.hidden=true;continue}
     el.hidden=false;pin(el,n,state);
     const half=state.width*.5,h=state.height;
     let y=state.y,x=clamp(state.x,half+8,W-half-8);
     const good=v=>v>=h*.5+8&&v<=H-h*.5-8&&boxes.every(b=>
       x+half+8<b.left||x-half-8>b.right||v+h*.5+8<b.top||v-h*.5-8>b.bottom);
     if(!good(y)){
       let loc;
       for(const center of [x,clamp(x*.63+W*.185,half+8,W-half-8),half+8,W-half-8]){
         x=center;
         loc=[0,-1,1,-2,2,-3,3].map(m=>y+m*(h+11)).find(good);
         if(loc!=null)break
       }
       if(loc==null){el.hidden=true;continue}y=loc
     }
     if(!state.edge&&el.style.setProperty){
       const tip=clamp((state.tip||0)+round(state.x-x),-half+13,half-13);
       el.style.setProperty('--voice-x',tip+'px')
     }
     el.style.left=round(x)+'px';el.style.top=round(y)+'px';
     el.style.opacity=String(clamp(min((t-q.at+.08)*7,(q.until-t)*4.7)));
     boxes.push({left:x-half,right:x+half,top:y-h*.5,bottom:y+h*.5})
   }
 }
 return {canKick,leg,react,gesture,reset,paint}
})();
