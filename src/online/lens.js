// Read the visible slice of the game framebuffer after the main camera pass.
 // Nothing is taken from the OS, webcam, DOM overlays or other players' devices.
 let lens=null,localShots=[];
 const photoOwner=()=>me?.id??(soloUser()?'solo':null);
 const temporaryPhotoLimit=60,photoWrites=new WeakMap();
 const photoText=(zh,en)=>window.parkLanguage.en?en:zh;
 const photoFull=()=>phoneToast(photoText('临时相册已满，这张未保存。请到「照片」下载并删除一张临时照片。',
   'Temporary album full. Shot not saved. In Photos, download and delete a temporary shot.'),5000);
 // Each run gets a new temporary roll. A write from a previous run must
 // never add its fallback JPEG to the next one, even for the same owner.
 async function savePhoto(l,roll,row){
   const album=window.parkOnline?.album;
   let problem='';
   if(album){
     try{await album.add(l.user,row)}catch(e){problem=e?.message||'unavailable'}
     if(!problem){
       if(l===lens)phoneToast('已存入本机相册 · '+row.w+' × '+row.h);
       return
     }
   }
   if(roll!==localShots||photoOwner()!==l.user)return;
   if(roll.length>=temporaryPhotoLimit){if(l===lens)photoFull();return}
   roll.unshift({...row,file:'visit-'+row.at});
   if(l!==lens)return;
   if(!album)phoneToast(photoText('本局暂存，可从照片页下载到本机','Saved for this game. Download it in Photos.'));
   else phoneToast(problem==='album full'?'相册已满，请从照片页下载这张临时照片':'本机相册不可写，请在退出前从照片页下载',4800)
 }
 function endLens(){
   lens=null
 }
 function cameraApp(){
   const el=phone('相机',
    '<div class="ios-camera"><div class="ios-view"><canvas id="iosFinder" width="300" height="400"></canvas><span class="ios-composition"></span><b>照片</b></div>'+
    '<div class="ios-camera-controls"><button type="button" id="iosRoll" aria-label="本机相册">'+face('photos')+'</button>'+
    '<button type="button" id="iosShoot" aria-label="拍照"></button><button type="button" id="iosZoom" aria-label="切换倍数">1×</button></div>'+
    '<small>只拍取景框内的街景 · 保存在这台设备</small></div>');
   el.parentElement.classList.add('ios-dark');
   const finder=$('iosFinder');
   const l=lens={finder,ctx:finder.getContext('2d',{alpha:false}),last:-1e4,scale:1,save:false,user:photoOwner()};
   $('iosShoot').onclick=()=>{
     if(lens!==l||l.save||l.saving)return;
     if(photoWrites.has(localShots))return phoneToast(photoText('上一张还在保存，请稍候','Still saving the last photo.'));
     if(!window.parkOnline?.album&&localShots.length>=temporaryPhotoLimit)return photoFull();
     l.save=true;l.last=-1e4
   };
   $('iosRoll').onclick=()=>photoRoll();
   $('iosZoom').onclick=e=>{l.scale=l.scale===1?2:1;e.currentTarget.textContent=l.scale+'×';l.last=-1e4}
 }
 function photoFrame(){
   if(!lens)return;
   const l=lens,at=performance.now();
   if(gate!=='phone'||!l.finder.isConnected||photoOwner()!==l.user){endLens();return}
   if(at-l.last<66)return;
   const box=l.finder.getBoundingClientRect(),v=canvas.getBoundingClientRect();
   if(!box.width||!v.width||!canvas.width||box.bottom>v.bottom+1||box.left<v.left-1)return;
   const dx=canvas.width/v.width,dz=canvas.height/v.height;
   const w=box.width*dx/l.scale,h=box.height*dz/l.scale;
   const x=(box.left+box.width/2-v.left)*dx-w/2,y=(box.top+box.height/2-v.top)*dz-h/2;
   const cw=clamp(round(box.width*dx),1,1220),ch=clamp(round(cw*box.height/box.width),1,1600);
   if(l.finder.width!==cw||l.finder.height!==ch){l.finder.width=cw;l.finder.height=ch}
   l.last=at;
   try{
     l.ctx.drawImage(canvas,x,y,w,h,0,0,cw,ch);
     if(!l.save)return;
     l.save=false;l.saving=true;
     const image=l.finder.toDataURL('image/jpeg',.94);
     if(!image.startsWith('data:image/jpeg'))throw Error('camera');
     const row={at:Date.now(),time:phoneTime(),place:placeName(player),image,w:cw,h:ch};
     l.finder.animate?.([{opacity:.1},{opacity:1}],{duration:260});sfx('click');
     const roll=localShots;
     photoWrites.set(roll,savePhoto(l,roll,row).finally(()=>{photoWrites.delete(roll);l.saving=false}))
   }catch{l.saving=l.save=false;phoneToast('这张没拍好，再试一次吧')}
 }
 async function photoRoll(){
   const owner=photoOwner(),el=phone('照片','<div class="onNote">正在读取本机相册…</div>');
   const roll=localShots,album=window.parkOnline?.album,writing=photoWrites.get(roll);
   const current=()=>owner&&photoOwner()===owner&&roll===localShots&&el?.isConnected;
   if(writing){await writing;if(!current())return}
   let records=[],unavailable=false;
   try{if(album)records=await album.list(owner)}catch{unavailable=true}
   if(!current())return;
   const list=[...roll,...records].sort((a,b)=>b.at-a.at);
   const capacity=unavailable?'—':album?records.length+' / 60':roll.length+' / '+temporaryPhotoLimit;
   const more='<button type="button" class="onBtn" id="iosMore">打开相机</button>';
   el.innerHTML='<div class="ios-albumhead"><strong>本机相册</strong><small>'+capacity+'</small></div>'+
    (unavailable?'<p class="onNote">'+photoText('暂时无法读取本机相册。','Local photos are unavailable.')+
       '</p><button type="button" class="onBtn" id="iosRetry">'+photoText('重新读取','Try again')+'</button>':'')+
    (album&&roll.length?'<p class="onNote">'+photoText('临时照片 ','Temporary ')+roll.length+' / '+temporaryPhotoLimit+'</p>':'')+
    (roll.length?'<p class="onNote">'+(roll.length>=temporaryPhotoLimit?
       photoText('临时相册已满，退出前请先下载照片。删除临时照片可腾出空间。',
         'Temporary album full. Download photos before leaving. Delete a temporary shot to free space.'):
       '临时照片仅保留到退出，请先下载。')+'</p>':'')+
    (list.length>9?more:'')+
    '<div class="ios-album">'+list.map((p,i)=>'<button type="button" data-photo="'+i+'"><img loading="lazy" alt="'+esc(p.place)+'">'+(p.file.startsWith('visit-')?'<small>临时</small>':'')+'</button>').join('')+'</div>'+
    (!list.length&&!unavailable?'<div class="ios-empty">'+face('photos')+'<strong>还没有照片</strong><p>晴天去天府广场，夜里去金融城。</p></div>':'')+
    (list.length>9?'':more);
   for(const img of el.querySelectorAll('[data-photo] img'))img.src=list[+img.parentElement.dataset.photo].image;
   $('iosMore').onclick=cameraApp;
   if(unavailable)$('iosRetry').onclick=photoRoll;
   el.onclick=e=>{
     if(!current())return;
     const b=e.target.closest('[data-photo]');if(!b)return;
     const p=list[+b.dataset.photo];
     const page=phone('街景 · '+p.time,'<div class="ios-detail"><img alt="">'+
      '<b>'+esc(p.place)+'</b><small>'+new Date(p.at).toLocaleDateString('zh-CN')+' · '+p.w+' × '+p.h+'</small>'+
      '<button type="button" id="iosGet" class="onBtn primary">保存到下载目录</button>'+
      '<button type="button" id="iosDrop" class="onBtn danger">删除这张照片</button></div>',photoRoll);
     page.querySelector('img').src=p.image;
     $('iosGet').onclick=()=>{
       if(!page.isConnected||photoOwner()!==owner||roll!==localShots)return;
       const a=document.createElement('a');a.href=p.image;a.download='成都街景-'+p.at+'.jpg';a.click()
     };
     const del=$('iosDrop');
     del.onclick=async()=>{
       if(del.disabled||!page.isConnected||photoOwner()!==owner||roll!==localShots)return;
       if(!del.dataset.confirm){del.dataset.confirm='1';del.textContent='确定删除？';return}
       del.disabled=true;
       try{
         if(p.file.startsWith('visit-')){const i=roll.indexOf(p);if(i>=0)roll.splice(i,1)}
         else await window.parkOnline.album.drop(owner,p.file);
         if(page.isConnected&&photoOwner()===owner&&roll===localShots)return photoRoll()
       }catch{if(page.isConnected){del.disabled=false;phoneToast('删除失败，原图仍保留')}}
     }
   }
 }
