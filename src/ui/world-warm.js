// Pre-rasterise the paint combinations used by the HUD and phone.
// Rounded gradients at subpixel coordinates compile different compositing
// shaders from flat or integer-aligned panels on a fresh Chromium profile.
// Use one alpha step to prevent culling during the cover. These are inert
// paint samples only, with no text, controls, listeners or saved state.
function warmPanels(){
 const palette=document.createElement('div');palette.inert=true;palette.setAttribute('aria-hidden','true');
 palette.style.cssText='position:fixed;z-index:1100;left:20px;bottom:20px;display:flex;gap:4px;opacity:.004;pointer-events:none;flex-wrap:wrap;contain:layout;width:min(90vw,460px)';
 for(const style of [
  'background:var(--hudColor);box-shadow:var(--plateShadow)',
  'width:90.25px;border-color:#ffe494;border-radius:6px;background:var(--ui-primary);box-shadow:var(--ui-lift);transform:translateX(-.5px)',
  'width:94.75px;height:39.25px;background:linear-gradient(120deg,#624b42,#8a7065 65%,#605454);border:6px solid #0b0d11;border-radius:26.5px 26.5px 0 0;box-shadow:0 0 0 2px #87909b,0 0 0 3px #42434a,0 -5px 16px #00131e45',
  'width:5.75px;height:5.75px;border:none;border-radius:50%;background:radial-gradient(closest-side at 38% 36%,#4a5689,#151526 63%,#0d0c17);box-shadow:0 0 1px #959fbe77',
  // Desktop wallpaper uses a multi-stop gradient inside a round clip.
  // Keep the fill square inside it, as in the phone's SVG background.
  'width:45.3px;height:33.4px;border:none;border-radius:0;clip-path:inset(0 round 8.2px);background:linear-gradient(154deg,#554238,#bb885c 31%,#e4d8bd 48%,#78554a 82%,#302b36)'
 ]){
  const p=document.createElement('i');p.style.cssText='width:72px;height:34px;border:1px solid #fff2;border-radius:8px;background:#0c1d2aad;'+style;palette.appendChild(p)
 }
 document.body.appendChild(palette);StreetStart.built.then(()=>palette.remove())
}

// A completed KHR link can still leave the first material query behind
// other shader work. Resolve ready programs a slice at a time. A broken
// extension falls back to the ordinary draw, never to a fake ready event.
async function finishPrograms(){
 if(typeof warmMapBase==='function')warmMapBase();
 if(!renderer.extensions.has('KHR_parallel_shader_compile'))return;
 const limit=performance.now()+1500;
 renderer.getContext().flush();
 while(!document.hidden&&performance.now()<limit){
   const list=renderer.info.programs;
   if(!list?.some(p=>p.program&&!completedLinks.has(p)))return;
   primeProgram();
   await new Promise(done=>setTimeout(done,8))
 }
}

// Allocate the complete mip chain but upload the 4K CPU canvas a narrow
// band at a time. Preserve the source for context restore. The last copy
// alone generates the final mip chain. Texture rows run bottom to top.
async function uploadDistrict(tex,read=null){
 const image=tex.image,w=image?.width,h=image?.height;
 if(!tex.isCanvasTexture||!tex.flipY||!tex.generateMipmaps||!tex.source?.dataReady||
    w*h<3800000||max(w,h)>renderer.capabilities.maxTextureSize||!renderer.copyTextureToTexture)
   return renderer.initTexture(tex);
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=192;
 const g=canvas.getContext('2d',{willReadFrequently:true});
 if(!g)return renderer.initTexture(tex);
 const strip=new T.CanvasTexture(canvas);
 try{
   tex.source.dataReady=false;
   try{renderer.initTexture(tex)}finally{tex.source.dataReady=true}
   for(let y=0;y<h;){
     const rows=min(192,h-y);
     if(rows!==canvas.height)canvas.height=rows;
     g.globalCompositeOperation='copy';g.drawImage(image,0,y,w,rows,0,0,w,rows);
     read?.(g,y,rows);
     y+=rows;tex.generateMipmaps=y===h;
     renderer.copyTextureToTexture(strip,tex,null,{x:0,y:h-y});
     await StreetStart.yieldToUI()
   }
 }catch{
   // A device may expose canvas upload but reject copying subimages.
   tex.generateMipmaps=true;tex.needsUpdate=true;renderer.initTexture(tex)
 }finally{strip.dispose();tex.generateMipmaps=true}
}
