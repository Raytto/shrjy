// Lightweight course previews generated from the same centrelines that
// position the cars. Cache the seven tiny paths, never a raster map.
const routeCards=new Map();
function routeCard(q){
 if(routeCards.has(q.id))return routeCards.get(q.id);
 const road=(q.water&&Regatta.get(q.id))||Circuits.venues.find(v=>v.key===q.id)||RouteCup.courses.find(v=>v.id===q.id)||GlobalTrack;
 const pts=Array.from({length:121},(_,i)=>road.at(road.length*i/120));
 const x=pts.map(v=>v.x),z=pts.map(v=>v.z);
 const x0=min(...x),z0=min(...z),w=max(...x)-x0,h=max(...z)-z0;
 const k=min(114/max(w,1),51/max(h,1));
 const coords=pts.map(v=>[(64+(v.x-x0-w/2)*k).toFixed(1),(32+(v.z-z0-h/2)*k).toFixed(1)]);
 const route='M'+coords.map(v=>v.join(' ')).join('L');
 const color=q.id==='kart'||q.id==='legou'?'#ffba58':q.route?'#87eecf':'#96b9ff';
 const dot=([cx,cy],fill)=>'<circle cx="'+cx+'" cy="'+cy+'" r="3.7" fill="'+fill+'" stroke="#0f2738" stroke-width="1.6"/>';
 const svg='<svg class="clubLayout" viewBox="0 0 128 64" aria-hidden="true">'+
   '<path d="M32 0V64M64 0V64M96 0V64M0 16H128M0 32H128M0 48H128" stroke="#95e0ff14" fill="none"/>'+
   '<path d="'+route+'" stroke="#081e30" stroke-width="6" fill="none" stroke-linejoin="round"/>'+
   '<path d="'+route+'" stroke="'+color+'" stroke-width="2.25" fill="none" stroke-linejoin="round"/>'+
   dot(coords[0],'#fff')+(q.route?dot(coords.at(-1),'#ff986c'):'')+'</svg>';
 routeCards.set(q.id,svg);return svg
}
function participant(p,i){
 const badge=Online.icons?.(p.avatar)||'';
 const who='<span class="clubFace">'+badge+'</span><b translate="no">'+esc(p.name)+'</b>'+
   (p.id===Online.me.id?'<small>我</small>':'')+(i?'':'<small>房主</small>');
 return '<span class="clubUser">'+who+'</span>'
}
function theme(){
 return [
  '.clubNet{display:grid;grid-template-columns:minmax(0,1fr);gap:10px}',
  '.clubNet .onRow{gap:9px}.clubNet .onRow span{min-width:0;overflow:hidden;text-overflow:ellipsis}',
  '.clubNet .onBtn>.onRow{width:100%}',
  '.clubNet strong{white-space:nowrap;font-size:13px}',
  '.clubNet .onGrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}',
  '#sheet .clubNet .onBtn{flex-direction:column;justify-content:center;align-items:flex-start;gap:1px;text-align:left;min-height:42px;padding:10px 11px;line-height:1.38;overflow-wrap:anywhere}',
  '.clubNet .onBtn b{display:block;font-size:14px}.clubNet .onBtn small{display:block;opacity:.8;font-size:11px;font-weight:500;margin-top:3px}',
  '#sheet .clubNet .active{outline:2px solid #7ae4cd;outline-offset:-2px;background:#32796942}',
  '.clubNet .clubSeats{display:flex;gap:5px;align-items:center;color:#75e5c8;margin-bottom:4px}',
  '.clubNet .clubSeats i{flex:1;border-radius:10px;height:4px;background:#7994bf4a}.clubNet .clubSeats i.full{background:#ffc66f}.clubNet .clubSeats i.ready{background:currentColor}',
  '.clubNet .clubPrizes{display:flex;align-items:center;justify-content:space-between;color:#bed3e7;font-size:12px}.clubPrizes b{font-size:14px;color:#e5f4ff}.clubPrizes span:first-child b{color:#ffcf72}',
  '.clubNet .clubWait{padding:0 2px;color:#bed3e7;font-size:13px;font-weight:600}.clubWait strong{color:#97f2d4;font-variant-numeric:tabular-nums}.clubNet .clubWarning{color:#ffbf8b;font-size:13px}',
  '#sheet .clubNet .clubControls button{align-items:center;text-align:center}',
  '#sheet .clubNet .onBtn:focus-visible,#sheet .clubNet .onBtn.padFocus{outline:3px solid #e4fff7;outline-offset:-3px}',
  '#sheet .clubNet .clubLetter{border-color:#75e9ca82;background:linear-gradient(105deg,#2178688c,#20406366)}.clubLetter strong{color:#a2f6d7}',
  '.onApps [data-club-badge]{position:relative}#onMobile[data-club-badge]::after,.onApps [data-club-badge]::after{content:attr(data-club-badge);position:absolute;right:1px;top:1px;border-radius:20px;min-width:20px;padding:4px 6px;line-height:1;background:#ffd47d;color:#281705;font-weight:800;font-size:11px;box-shadow:0 1px 6px #03172780}',
  '#onMobile[data-club-badge]::after{right:-12px;top:-7px}',
  '.clubNet .clubUser{display:flex;align-items:center;gap:4px;min-width:0}',
  '.clubNet .clubUser b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0;font-size:14px}',
  '.clubNet .clubUser small{color:#ffd797;font-size:11px;white-space:nowrap}',
  '.clubNet .clubFace svg{width:27px;height:27px;display:block;border-radius:9px}.clubNet .clubFace{flex:none;margin-right:3px}',
  '.clubNet .clubLayout{display:block;width:100%;height:52px;background:#061a2e61;border-radius:6px;margin-bottom:6px}',
  '.clubNet .onCard>.clubLayout{height:87px;margin-bottom:0}',
  '#sheet .clubNet button.primary{text-align:center;align-items:center}',
  '.clubNet .tag{font-weight:bold;color:#80f2d1}.clubNet .onCard{display:grid;grid-template-columns:minmax(0,1fr);gap:7px;margin-bottom:0}.clubNet .onNote{line-height:1.55}',
  '.cupRows .netOut{opacity:.56}.cupRows .netName{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
  'body.onStreet .teaSeat b{max-width:8em;text-overflow:ellipsis;overflow:hidden;white-space:nowrap}',
  'body.onStreet .teaSeat svg{height:1.55em;width:1.55em;border-radius:4px}',
  'body.onStreet #teaModal:not([hidden]){pointer-events:auto;background:#041a155c}',
  'body.onStreet #teaRoom:has(#teaModal:not([hidden])) :is(#teaTop,#teaSeats,#teaNotice){visibility:hidden}',
  'body.onStreet .teaPanel .teaReceipt{display:flex;align-items:center;justify-content:space-between;margin-top:10px;padding:9px;border-radius:9px;background:#8fffc714}',
  'body.onStreet .teaReceipt+p{margin:.55em 0}.teaReceipt strong{font-size:1.17em}',
  'body.onStreet .teaPanel footer{position:sticky;bottom:-1px;background:#0e3028;border-radius:10px;box-shadow:0 0 9px 4px #0e3028}',
  'body.onStreet .teaPanel{scrollbar-width:thin;scrollbar-color:#87b9a2 #153931}',
  '@media(max-height:450px){body.onStreet #teaRoom .teaPanel{padding:11px 15px;max-height:calc(100dvh - 68px)}body.onStreet .teaPanel li{padding:.38em 0}body.onStreet .teaPanel :is(p,ul){margin:.44em 0}body.onStreet .teaPanel footer{margin-top:.75em}body.onStreet .teaPanel .teaReceipt{margin-top:6px;padding:7px}}',
  'body.onStreet:has(#teaModal:not([hidden])) #onToasts,body.onStreet:has(#sheet.cup:not([hidden]) #clubStandings) #onToasts{top:auto;bottom:max(3px,env(safe-area-inset-bottom))}',
  'body.onStreet.padMode:has(#sheet.cup:not([hidden]) #clubStandings) #onToasts{bottom:auto;top:3px}',
  'body.onStreet:is(:has(#teaModal:not([hidden])),:has(#sheet.cup:not([hidden]) #clubStandings)) #onToasts div{font-size:12px;line-height:1.3;padding:4px 8px}',
  'body.onStreet:is(:has(#teaModal:not([hidden])),:has(#sheet.cup:not([hidden]) #clubStandings)) #onToasts div:not(:last-child){display:none}',
  'body.onStreet #sheet.cup .cupPage:has(#clubStandings){max-height:calc(100dvh - 82px)}',
  'body.onStreet #teaRoom #teaNotice{max-width:min(84vw,700px);overflow-wrap:anywhere;white-space:normal;text-align:center}',
  'body.onStreet.padMode #teaRoom #teaNotice{top:27%}',
  '@media(max-width:560px){body.onStreet.padMode #teaRoom #teaNotice{top:40%}body.onStreet .teaSeat b{max-width:6em}body.onStreet #teaRoom .teaPanel li b{max-width:36%;overflow-wrap:anywhere}}',
  '@media(max-height:530px){.clubNet .clubLayout{height:34px}.clubNet .onCard>.clubLayout{height:49px}}'
 ].join('')
}
