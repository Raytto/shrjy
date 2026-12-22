// Pure UI state. Selecting colours, randomising and turning the model do
// not send traffic or grant any equipment. Only the caller commits a draft.
function mountCharacter(host,initial,english=false){
 const {fields,identity,looks,costumes,generate,encode}=WardrobeB;
 const tr=(cn,en)=>english?en:cn;
 const en={
   sex:'Gender|Male|Female',face:'Face|Bright|Kind|Delicate|Bold|Focused|Round',skin:'Skin tone|Apricot|Peach|Sand|Honey|Chestnut|Umber',
   glasses:'Glasses|None|Square|Thin|Shades',hair:'Hair|Side part|Wavy|Crop|Curtains|Bob|Long|Ponytail|Bun|Twin tails',
   dye:'Hair colour|Jet|Cocoa|Auburn|Flax|Navy|Silver|Plum|Walnut',hat:'Headwear|None|Cap|Bucket|Beanie',
   cap:'Hat colour|Match|Navy|Cream|Gold|Teal|Brick|Blue|Rose',
   top:'Top|Zip top|T-shirt|Polo|Hoodie|Shirt|Varsity|Workwear',
   coat:'Top colour|Gold|Jade|Coral|Blue|Cream|Charcoal|Violet|Sky|Lime|Rose|Khaki|Pine',
   legs:'Bottoms|Cargo|Straight|Joggers|Shorts|Jeans',
   pants:'Bottom colour|Navy|Black|Denim|Grey|Sand|Pine|Ivory|Coffee|Lilac|Slate',
   shoes:'Shoes|Black|Cream|Amber|Red|Blue|Green|Grey|Brown|Pink|Lilac'
 };
 const groups=[[],['face','skin','glasses'],['hair','dye'],['hat','cap'],['top','coat'],['legs','pants','shoes']];
 const tabs=tr(['搭配','脸部','发型','帽子','上衣','裤鞋'],['Looks','Face','Hair','Hats','Top','Legs']);
 let s=identity(initial),page=0,turn=-.38,action=0,zoom=false,stop=false,dirty=true,drag=null,last=0,token=0;
 const costume=id=>costumes.find(([hat])=>hat===id);
 let humanHat=costume(s.hat)?0:s.hat;
 const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const actions=tr(['站立','走路','挥手'],['Idle','Walk','Wave']);
 const prop=(key,i)=>{
   const mask=key==='hat'&&costume(i);
   if(mask)return mask[english?2:1];
   if(key==='cap'&&i<0&&costume(s.hat))return tr('领巾颜色','Scarf colour');
   const f=fields[key];return english?en[key].split('|')[i+1]:i<0?f.title:f.values[i]
 };
 const button=(key,val,text,selected,id='',attrs='')=>'<button type="button" '+(id?'id="'+id+'" ':'')+'data-pick-key="'+key+'" data-index="'+val+'" '+(selected==null?'':'aria-pressed="'+selected+'" ')+attrs+'>'+text+'</button>';
 // These silhouettes appear immediately, before any of the six original
 // outfit portraits finish rendering. The Hats tab shows the fitted models.
 const heads={
   4:'<path fill="#ee782e" d="M4 3 14 10H22L32 3 31 19 35 23 18 34 1 23 5 19Z"/><path fill="#ffb07a" d="M7 8 13 12 8 15ZM29 8 23 12 28 15Z"/><path fill="#ffebc2" d="M1 23 10 21 18 25 26 21 35 23 18 34Z"/>',
   5:'<path fill="#eae7fa" d="M9 16C1 -2 13 -4 15 13H21C25 -5 37 1 27 16A14 11 0 1 1 9 16Z"/><path fill="#fe9bb8" d="M10 14Q6 -1 13 13ZM23 13Q31 0 26 14Z"/><ellipse fill="#fff9ef" cx="18" cy="27" rx="9" ry="5"/>',
   6:'<rect fill="#f3be7a" x="5" y="8" width="26" height="25" rx="10"/><path fill="#764134" d="M13 8Q-1 3 1 21Q4 26 9 18ZM23 8Q35 4 35 19Q32 25 27 18Z"/><circle cx="12" cy="19" r="6" fill="#ab613c"/><ellipse fill="#ffefd0" cx="18" cy="26" rx="9" ry="6"/>',
   0:'<rect x="6" y="7" width="24" height="25" rx="10" fill="#ffc892"/><path fill="#593c39" d="M5 20Q1 1 20 4Q33 3 31 20L24 11Q15 16 9 15Z"/><path d="M15 25Q18 28 21 25" stroke="#9e4943" fill="none" stroke-width="1.7"/>'
 };
 function quickLooks(){
   const active=costume(s.hat),title=tr('动物装扮','Animal looks');
   const sets=[...costumes,active?[0,'恢复人类','Back to human']:[0,'人类','Human']];
   return '<div class="bCostumes" role="group" aria-label="'+title+'"><div class="bCaption">'+title+'<b>'+tr('保留衣裤鞋','Keep your outfit')+'</b></div>'+
    sets.map(([id,cn,en])=>{
      const label=tr(cn,en);
      const icon='<svg viewBox="0 0 36 36" aria-hidden="true">'+heads[id]+'<g fill="#301f32"><circle cx="12" cy="20" r="1.8"/><circle cx="24" cy="20" r="1.8"/>'+
        (id?'<path d="M15 24H21L18 27Z"/>':'')+'</g></svg>';
      return button('costume',id,icon+'<span>'+label+'</span>',id?s.hat===id:!active,'bCostume-'+id,'aria-label="'+label+'" title="'+label+'"')
    }).join('')+'</div>'
 }
 let thumbnails=[];
 const mini='<b class="bMini" aria-hidden="true"><i></i></b>';
 function paintMini(){
    // Spread small previews over a few frames. A new tab cancels queued
    // thumbnails, and cached renders are reused after any further edits.
    for(let i=0;i<2&&thumbnails.length&&!CharacterView.full;i++){
       const icon=thumbnails.shift(),b=icon.closest('button');
       const k=b.dataset.pickKey,index=Number(b.dataset.index);
       const raw=k==='template'?identity({...looks[index][1],sex:s.sex}):{...s,[k]:index};
       if(k==='face'){raw.glasses=0;if(costume(raw.hat))raw.hat=0}
       if(k==='hair')raw.hat=0;
       const style=BModel.style(raw,{glove:true}),angle=k==='hair'?(index>=5?-1.08:-.59):-.23;
       CharacterView.prefetch(style,angle).then(src=>{
         if(!stop&&icon.isConnected)icon.style.backgroundImage='url("'+(src||CharacterView.portrait(style,true,angle))+'")'
       })
    }
 }
 const options=key=>{
   const f=fields[key],swatches=f.colors;
   const unmasked=costume(s.hat)&&(key==='face'||key==='hair');
   const caption=swatches?prop(key,s[key]):unmasked?tr('小图为摘下头套的效果','Shown without mask'):key==='hair'&&s.hat?tr('小图为摘帽效果','Without hats below'):'';
   let html='<div class="bField" data-field-key="'+key+'"><div class="bCaption">'+prop(key,-1)+(caption?'<b>'+caption+'</b>':'')+'</div>';
   html+='<div class="'+(swatches?'bSwatches':'bChoices')+'" role="group" aria-label="'+prop(key,-1)+'">';
   for(let i=0;i<f.values.length;i++){
     const label=prop(key,i),color=swatches&&swatches[i];
     const a='aria-label="'+label+'" title="'+label+'"'+(color?' style="--hue:#'+color.toString(16).padStart(6,'0')+'"':'');
     html+=button(key,i,color?'<i></i>':['face','hair','hat'].includes(key)?mini+label:label,s[key]===i,'bOpt-'+key+'-'+i,a)
   }
   return html+'</div></div>'
 };
 host.translate=false;host.classList.add('bStudio');
 host.innerHTML='<div class="bStage"><canvas aria-label="'+tr('三维形象，拖动旋转','3D model. Drag to rotate.')+'"></canvas>'+
   '<div class="bLens">'+button('zoom',0,tr('看脸','Face'),false,'bZoom')+button('pose',0,actions[0],null,'bPose')+'</div>'+
   '<div class="bTurn">'+button('rotate',-1,'‹',null,'bLeft','aria-label="'+tr('向左转','Turn left')+'"')+
   '<span>'+tr('拖动旋转','Drag to turn')+'</span>'+button('rotate',1,'›',null,'bRight','aria-label="'+tr('向右转','Turn right')+'"')+'</div></div>'+
   '<div class="bOptions"><div class="bBar"><nav>'+tabs.map((v,i)=>button('tab',i,v,i===0,'bTab-'+i)).join('')+'</nav></div>'+
   '<div class="bScroll"></div><div class="bMix">'+button('random',0,tr('随机搭配','Shuffle'),null,'bRandom')+button('reset',0,tr('还原','Reset'),null,'bReset')+'</div></div>';
 const root=host.querySelector('.bScroll'),canvas=host.querySelector('canvas');
 let ctx;
 try{ctx=canvas.getContext('2d')}catch{/* The editor can use a vector background. */}
 const live=CharacterView.fitting(ctx,canvas);
 const lens=host.querySelector('#bZoom'),pose=host.querySelector('#bPose');
 function redraw(reset=false){
   const y=reset?0:root.scrollTop;
   const prev=document.activeElement;
   const focus=prev&&root.contains(prev)?prev.id:'';
   const code=encode(s).join('.');
   host.dataset.form=costume(s.hat)?'animal':'human';
   let content=page?groups[page].filter(k=>k!=='cap'||s.hat).map(options).join(''):
     quickLooks()+options('sex')+'<div class="bCaption">'+tr('快速搭配','Starter looks')+'</div><div class="bPresets">'+looks.map(([name,values],i)=>{
       const spec=identity(values);
       const mark=code===encode({...spec,sex:s.sex}).join('.');
       const stripes=['coat','pants','shoes'].map(k=>'<i style="background:#'+fields[k].colors[spec[k]].toString(16).padStart(6,'0')+'"></i>').join('');
       return button('template',i,mini+'<b class="bSetName">'+tr(name,['Guardian','Developer','Commuter','Runner','Skater','Explorer'][i])+'<span>'+stripes+'</span></b>',mark,'bSet-'+i)
     }).join('')+'</div><p>'+tr('搭配保留当前性别。各部位都能单独调整。','Looks keep your gender. Customise every part in the tabs.')+'</p>';
   if(!page||page===4||page===5){
     const hint=tr('在背包里穿上衣裤。空着的栏位默认穿白短袖或短裤。','Equip clothes from your bag. Empty slots use a white tee or shorts.');
     content+='<p>'+hint+'</p>'
   }
   root.innerHTML=content;
   thumbnails=Array.from(root.querySelectorAll('.bMini>i'));
   root.scrollTop=y;
   if(focus)host.querySelector('#'+focus)?.focus({preventScroll:true});
   host.querySelectorAll('[data-pick-key=tab]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===page)));
   lens.textContent=zoom?tr('全身','Full'):tr('看脸','Face');lens.setAttribute('aria-pressed',String(zoom));
   pose.textContent=actions[action];dirty=true;
 }
 function handle(event){
   const b=event.target.closest('button');if(!b||!host.contains(b)||b.disabled)return;
   const k=b.dataset.pickKey,i=Number(b.dataset.index);
   switch(k){
    case 'tab':page=i;zoom=i>0&&i<4;redraw(true);return;
    case 'zoom':zoom=!zoom;break;
    case 'pose':action=(action+1)%3;zoom=false;break;
    case 'rotate':turn+=i*Math.PI/4;break;
    case 'random':s={...generate(Math.floor(Math.random()*2147483647)),sex:s.sex};break;
    case 'template':s=identity({...looks[i][1],sex:s.sex});break;
    case 'reset':s=identity(initial);humanHat=costume(s.hat)?0:s.hat;turn=-.38;action=0;zoom=page>0&&page<4;break;
    case 'hat':
    case 'costume':
      if(!costume(s.hat))humanHat=s.hat;
      s.hat=k==='costume'&&!i?humanHat:i;
      break;
    default:if(!Object.hasOwn(fields,k))return;s[k]=i
   }
   redraw()
 }
 host.addEventListener('click',handle);
 canvas.onpointerdown=e=>{drag={id:e.pointerId,x:e.clientX,turn};if(e.isTrusted)canvas.setPointerCapture(e.pointerId)};
 canvas.onpointermove=e=>{if(drag?.id===e.pointerId){turn=drag.turn+(e.clientX-drag.x)*.017;dirty=true}};
 canvas.onpointercancel=canvas.onpointerup=canvas.onlostpointercapture=()=>{drag=null};
 let w=0,h=0;
 function paint(t){
   if(stop||!host.isConnected)return;
   token=requestAnimationFrame(paint);
   // Once a look has been accepted, keep the confirmed pose. The
   // progress strip can resize the editor again just before it closes.
   // A late GPU read then stalls the first street or phone frame.
   const light=canvas.dataset?.preview==='canvas'||canvas.dataset?.preview==='vector';
   if(document.hidden||(!dirty&&t-last<(light?100:33)))return;
   if(thumbnails.length)paintMini();
   if(host.inert&&!dirty)return;
   const ratio=Math.min(2,window.devicePixelRatio||1,Math.sqrt(720000/Math.max(1,canvas.clientWidth*canvas.clientHeight)));
   const width=Math.round(canvas.clientWidth*ratio),height=Math.round(canvas.clientHeight*ratio);
   if(!(width&&height))return;
   if(width!==w||height!==h){canvas.width=w=width;canvas.height=h=height;dirty=true}
   if(reduced&&!dirty&&action===0)return;
   const time=reduced&&!action ? .18 : t*.001;
   if(!live.draw(w,h,BModel.style(s,{glove:true}),turn,zoom,time,['idle','walk','wave'][action]))return;
   dirty=false;last=t
 }
 redraw(true);token=requestAnimationFrame(paint);
 return {parts:()=>encode(s),lock(value){host.inert=value},
    stop(){stop=true;live.stop();cancelAnimationFrame(token);host.removeEventListener('click',handle)}}
}
