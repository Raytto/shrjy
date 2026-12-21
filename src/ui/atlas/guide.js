// Resize the drawing surface itself so the projection, touch hit tests and
// label collisions keep using the same coordinate system in every layout.
function atlasGuide(direct=''){
 const view=$('atlasCanvas').closest('.citySheet'),panel=$('atlasGuide');
 const open=$('guideOpen'),collapse=$('guideFold'),list=$('guideList');
 const wide=matchMedia('(min-width: 960px) and (min-height: 520px)');
 let folded=false,mode='map';
 function show(next){
   const before=mode;
   mode=wide.matches&&next!=='map'?'dock':next;
   view.dataset.guide=mode;
   const closed=mode==='map';
   panel.hidden=closed;
   open.hidden=!closed;open.setAttribute('aria-expanded',String(!closed));
   list.hidden=mode!=='detail';
   if(closed&&panel.contains(document.activeElement))open.focus({preventScroll:true});
   else if(!closed&&before!==mode&&
     (document.activeElement===open||document.activeElement===list))collapse.focus({preventScroll:true})
 }
 function fold(){
   if(mode==='map')return false;
   folded=true;show('map');return true
 }
 function browse(){show('list')}
 function detail(){show('detail')}
 function resize(){show(wide.matches&&!folded?'dock':'map')}
 open.onclick=list.onclick=browse;collapse.onclick=fold;
 wide.addEventListener('change',resize);
 if(direct)show(direct);else resize();
 return {fold,browse,detail,get mode(){return mode},dispose(){wide.removeEventListener('change',resize)}}
}
