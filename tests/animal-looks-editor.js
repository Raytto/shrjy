// Exercise the same fitting room and local encoded draft used before login.
// The preview stays offline. Never press the account's submit button.
function animalEditor({expect,same,looks}){
 const {identity,encode,decode,valid,costumes}=WardrobeB;
 const human=identity({hat:2,hair:8,glasses:1,coat:7,cap:3});
 let draft=null,english=false,touch=false,mode='',gesture=0,beforeRotation;
 const read=()=>window.animalDraft.parts();
 const visible=b=>{
   const r=b.getBoundingClientRect();
   return !b.disabled&&r.width>0&&r.height>0&&r.left>=-1&&r.top>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1&&
     b.contains(document.elementFromPoint(r.x+r.width*.5,r.y+r.height*.5))
 };
 function hit(id,scroll=true){
   const b=$(id);
   if(!b)throw Error('Missing editor button '+id);
   if(scroll)b.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
   if(!visible(b))throw Error('Unreachable '+id+' '+JSON.stringify(b.getBoundingClientRect().toJSON()));
   if(touch){
     const r=b.getBoundingClientRect(),pid=++gesture;
     for(const type of ['pointerdown','pointerup'])b.dispatchEvent(new PointerEvent(type,{
       bubbles:true,cancelable:true,isPrimary:true,pointerId:pid,pointerType:'touch',button:0,
       buttons:type==='pointerdown'?1:0,clientX:r.x+r.width/2,clientY:r.y+r.height/2
     }))
   }
   b.click()
 }
 function close(){
   if(!draft)return;
   window.animalDraft.close();closeSheet(true);draft=null
 }
 function open(hat,en,phone){
   close();
   touchUI=touchPinned=touch=phone;english=en;
   window.parkLanguage.set(en);
   draft=encode(human);
   window.animalDraft.open({look:draft,avatar:4});
   same(read(),draft,'Opening the saved human outfit');
   for(const [id,cn,us] of costumes){
     const b=$('bCostume-'+id);
     expect(visible(b)&&b.querySelector('svg')&&b.getAttribute('aria-label')===(en?us:cn),'Visible translated shortcut '+id)
   }
   hit('bCostume-'+hat,false);
   same(read(),encode({...human,hat}),'Only hat should change');
   if(hat===4&&!en&&!phone)looks.set(0,draft)
 }
 function select(op,hat,en=false,phone=false){
   mode=op;
   if(op==='blocked'){
     // Portrait deliberately blocks all game input. Only inspect the rotate prompt.
     expect(window.parkViewport?.blocked&&!$('landscapeGate').hidden,'Portrait gate active');
     return
   }
   expect(!window.parkViewport?.blocked&&$('landscapeGate').hidden,'Landscape available');
   if(op==='resumed'){
     same(read(),beforeRotation,'Rotation must preserve the previous draft');
     expect($('bCostume-'+hat).getAttribute('aria-pressed')==='true','Previous costume still selected')
   }
   if(op==='open'){
     open(hat,en,phone);
     beforeRotation=read()
   }
   if(op==='hats'){
     hit('bTab-3');
     for(const id of [4,6,5]){
       hit('bOpt-hat-'+id);
       expect(decode(read()).hat===id&&$('bOpt-hat-'+id).getAttribute('aria-pressed')==='true','Headwear tab '+id)
     }
     hit('bRight');hit('bRight')
   }
   if(op==='clothes'){
     for(const [id] of costumes){
       hit('bReset');hit('bTab-0');hit('bCostume-'+id,false);
       const parts={...human,hat:id,coat:id-3,legs:id-3,shoes:id+1};
       hit('bTab-4');hit('bOpt-coat-'+parts.coat);
       hit('bTab-5');hit('bOpt-legs-'+parts.legs);hit('bOpt-shoes-'+parts.shoes);
       const row=read();expect(valid(row),'Valid draft '+id);
       same(row,encode(parts),'Retain head with new coat, trousers and shoes '+id);
       looks.set(id,row);
       hit('bTab-0');hit('bCostume-0',false);
       same(read(),encode({...parts,hat:human.hat}),'Restore previous hat and keep changed clothes '+id);
       hit('bCostume-'+id,false)
     }
     hit('bPose');hit('bLeft')
   }
   if(op==='restore'){
     hit('bCostume-0',false);
     same(read(),encode({...decode(looks.get(6)),hat:human.hat}),'Back to original head');
     hit('bReset');same(read(),draft,'Reset restores full original outfit');
     close();
     draft=looks.get(6);
     window.animalDraft.open({look:draft,avatar:4});
     same(read(),draft,'Reopening an animal draft');
     hit('bCostume-0',false);
     same(read(),encode({...decode(draft),hat:0}),'Switch a saved animal to a bare head')
   }
   expect(!Online.active&&gate==='auth','Preview must remain offline');
   expect(decode(read()).hat===hat,'Selected hat '+hat)
 }
 const icons=()=>[...document.querySelectorAll('#bMount .bMini>i')];
 function ready(){
   if(mode==='blocked')return true;
   const canvas=$('bMount').querySelector('canvas');
   if(canvas.width<2||canvas.height<2||icons().some(el=>!el.style.backgroundImage))return false;
   const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
   return ctx.getImageData(w>>1,0,1,h).data.some((a,i)=>i%4===3&&a>50)
 }
 function measure(){
   if(mode==='blocked'){
     const cover=document.elementFromPoint(innerWidth/2,innerHeight/2)?.closest('#landscapeGate');
     expect(cover&&$('landscapeTitle').innerText.trim(),'Portrait shows the native orientation notice');
     return {blocked:!!cover,title:$('landscapeTitle').innerText}
   }
   const box=$('bMount'),scroll=box.querySelector('.bScroll'),canvas=box.querySelector('canvas');
   const w=canvas.width,h=canvas.height,data=canvas.getContext('2d').getImageData(0,0,w,h).data;
   const bounds=canvas.getBoundingClientRect(),zoom=$('bZoom').getAttribute('aria-pressed')==='true';
   const overlays=[...box.querySelectorAll('.bIdentity,.bIdentityTitle')].filter(b=>b.offsetWidth).map(b=>b.getBoundingClientRect());
   let left=w,top=h,right=0,bottom=0,pixels=0,covered=0;
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){
     if(data[(y*w+x)*4+3]<80)continue;
     pixels++;left=min(left,x);right=max(right,x);top=min(top,y);bottom=max(bottom,y);
     const px=bounds.x+x*bounds.width/w,py=bounds.y+y*bounds.height/h;
     for(const r of overlays)if(px>=r.left&&px<=r.right&&py>=r.top&&py<=r.bottom){covered++;break}
   }
   const parts=read(),hat=decode(parts).hat;
   const buttons=[...box.querySelectorAll('.bCostumes button')],sizes=buttons.map(b=>[b.offsetWidth,b.offsetHeight]);
   expect(pixels>w*h*.02,'Empty character canvas');
   if(hat>=4){
     expect(left>0&&top>0&&right<w-1&&(zoom||bottom<h-1),'Clipped animal in preview '+[left,top,right,bottom,w,h]);
     expect(covered<pixels*.05,'Identity overlay covers the character');
     expect(box.dataset.form==='animal','Animal preview state')
   }
   expect(scroll.scrollWidth<=scroll.clientWidth+1,'Horizontal option overflow '+[scroll.scrollWidth,scroll.clientWidth]);
   expect(visible($('onGo'))&&visible($('onBack')),'Entry and back controls remain available');
   if(mode==='hats'){
     const images=costumes.map(([i])=>$('bOpt-hat-'+i).querySelector('.bMini>i').style.backgroundImage);
     expect(images.every(Boolean)&&new Set(images).size===3,'Three distinct fitted thumbnails')
   }else{
     expect(buttons.length===4&&buttons.every(b=>visible(b)&&b.offsetHeight>=36),'All four choices above the fold');
     expect($('bCostume-'+(hat>=4?hat:0)).getAttribute('aria-pressed')==='true','Selected shortcut state');
     expect(icons().length===6&&icons().every(n=>n.style.backgroundImage),'Existing six presets still render')
   }
   if(english)expect(!/[\u3400-\u9fff]|undefined/.test(box.innerText),'Untranslated English editor');
   return {hat,english,touch,zoom,parts,sizes,icons:icons().length,canvas:[w,h],bounds:[left,top,right,bottom],pixels,covered}
 }
 return {select,ready,measure,close}
}
