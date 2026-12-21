 // Stay above the life panel. The phone controls, map and task panels move
 // independently on small screens, so postpone the ribbon if its slot is busy.
 const stops='heroTray stick rest boss warning lapOps clock raidNav centerTip promptBar belt toolTag armory speedBox atlasQuick mapTarget waveBadge legendHint speech map healFloat tripStrip rideCall'.split(' ');
 let checkAt=0,lastLayout='';
 function fits(compact=false){
   const tray=$('heroTray').getBoundingClientRect();
   if(!tray.width||!tray.top||!W||!H)return false;
   const box=compact?{w:min(154,tray.width,W*.44),h:30}:{w:min(210,tray.width),h:44};
   if(box.w<(compact?111:156))return false;
   const x=round(tray.left);
   let y=floor(tray.top-box.h-8);
   const stick=$('stick').getBoundingClientRect();
   if(stick.width&&x<stick.right&&x+box.w>stick.left&&stick.bottom>y-6)y=min(y,floor(stick.top-box.h-6));
   if(y<6)return false;
   // Leave a protected band around the reticle and the car instruments.
   if(x+box.w>W*.5-38&&y<H*.5+49&&y+box.h>H*.5-49)return false;
   if(vehicle&&modeCam===1&&x+box.w>W*.338&&y+box.h>H*.56)return false;
   const overlaps=el=>{
      if(!el||el.hidden)return false;
      const rect=el.getBoundingClientRect();
      return rect.width>0&&rect.height>0&&rect.bottom>y-4&&rect.top<y+box.h+4&&rect.right>x-3&&rect.left<x+box.w+3
   };
   for(const id of stops)if(overlaps($(id)))return false;
   if(overlaps($('raidNews'))||overlaps($('learn')))return false;
   if(!flash){
      style();flash=document.createElement('div');flash.id='streetFlash';
      flash.setAttribute('role','status');flash.setAttribute('aria-live','polite');
      // Anchor to the tray so entering a car moves the ribbon alongside its
      // health bars, even if a render arrives between simulation updates.
      $('heroTray').append(flash)
   }
   flash.classList.toggle('stSlim',compact);
   flash.style.cssText='bottom:calc(100% + '+ceil(tray.top-y-box.h)+'px);width:'+box.w+'px;height:'+box.h+'px';
   return true
 }
 function notifyHUD(){
    const g=guard;
    // Still preserve the medal in the album when a timed race, a boss or a
    // cutscene kept the HUD occupied for the whole announcement window.
    if(pending.length&&now-pending[pending.length-1].at>14)pending.length=0;
    const wait=now<settle||paused||gate||director||viewer||mutedUI||freeCursor||g.ended||g.alarmTime>0||g.phase==='alarm'||
       g.boss&&!g.boss.dead||race||shootout||raceResult?.showUntil>sim||g.hurt>.22;
    if(hold&&(now>=flashEnd||wait)){
       hold=null;flash.hidden=true
    }
    if(wait||!hold&&(now<nextFlash||now<flashAt||!pending.length))return;
    const layout=W+'-'+H+'-'+modeCam+'-'+!!vehicle+'-'+touchUI;
    if(checkAt>now&&layout===lastLayout)return;
    checkAt=now+.37;lastLayout=layout;
    if(!(H>=480&&W>=640&&fits())&&!fits(true)){
       if(hold){hold=null;flash.hidden=true}
       return
    }
    if(hold)return;
    const recent=pending.filter(a=>now-a.at<=14);
    const n=recent.length;
    hold=recent.find(a=>a.id==='win')||recent.find(a=>a.clue)||recent[n-1];
    pending.length=0;
    const top=count===total?'全部集齐':hold.clue?'隐藏成就':'街区成就';
    flash.innerHTML=medal+'<span><small>'+top+(touchUI?'':'　F4')+'</small><strong>'+hold.title+'</strong></span>'+(n>1?'<i>+'+(n-1)+'</i>':'');
    flash.hidden=false;flashEnd=now+2.64;nextFlash=now+6.74
 }
