 function style(){
   if($('streetTrophyStyle'))return;
   const el=document.createElement('style');el.id='streetTrophyStyle';
   el.textContent=`
#streetFlash{pointer-events:none;position:absolute;left:0;display:flex;align-items:center;gap:9px;z-index:1;border-radius:7px;border:1px solid #ffcb5b9c;border-left:3px solid #ffbd32;background:linear-gradient(102deg,#352d1df7,#101e2bf5 54%);box-shadow:0 4px 13px #00111d40;color:#fff3d2;line-height:1.19;padding:4px 8px;overflow:hidden;text-shadow:none;white-space:nowrap;animation:stIn .18s ease-out}
#streetFlash strong{font-size:13px;font-weight:850;overflow:hidden;text-overflow:ellipsis}
#streetFlash small{font-size:10.5px;color:#ffcb51;letter-spacing:.7px;font-weight:750}
#streetFlash>span{display:grid;gap:2px;flex:1;min-width:0}
#streetFlash>svg{height:30px;width:28px;flex:none}
#streetFlash>i{font:700 11px var(--num);color:#7ff6dc;letter-spacing:.2px}
#streetFlash.stSlim{gap:6px;padding:2px 7px}
#streetFlash.stSlim svg{height:22px;width:21px}
#streetFlash.stSlim small,#streetFlash.stSlim i{display:none}
#streetFlash.stSlim strong{font-size:12px}
@keyframes stIn{from{opacity:0;transform:translateY(-3px)}}
@media(prefers-reduced-motion:reduce){#streetFlash{animation:none}}
body:has(#sheet:not([hidden])) #streetFlash{display:none}
#sheet.trophy{--stGold:#ffcd5e;--stMint:#70ebd3;--stPaper:#eef5fc;--stRule:#a0c1dd2b;background:linear-gradient(115deg,#020f20ad,#06131aa8);padding:min(20px,1.5vw,1.75dvh);overflow:hidden;overscroll-behavior:contain}
#stAlbum{display:flex;flex-direction:column;overflow:hidden;width:min(952px,96vw);height:min(672px,94dvh);border:1px solid #bcd5ee38;background:linear-gradient(135deg,#14283b,#0b1929 70%);border-radius:16px;box-shadow:0 22px 80px #020b159e;color:var(--stPaper);--stPad:26px;outline:none}
#stAlbum svg{flex:none;display:block}
#stAlbum button{display:flex;white-space:nowrap;gap:6px;font-size:13px;color:#bed0e1;transition:background .17s,border-color .17s;outline-offset:-3px}
#stAlbum button:hover{background:#28445b;color:#fff}
#stAlbum button:focus-visible{outline:2px solid var(--stMint);outline-offset:-3px}
#stAlbum [data-cg],#stAlbum [data-st]{touch-action:manipulation}
#stHeader{position:relative;display:flex;align-items:center;gap:15px;isolation:isolate;padding:21px var(--stPad);border-bottom:1px solid #efc9683d;background:linear-gradient(96deg,#122638,#204259 63%,#122a40)}
#stHeader>.stMedal{width:51px;height:55px;filter:drop-shadow(0 4px 5px #00111d88)}
#stHeader h2{font-size:26px;font-weight:900;line-height:1.22;margin:0 0 4px;letter-spacing:2px;text-align:left}
#stHeader p{margin:0;font-size:12px;color:#bdcedf;font-weight:550;white-space:nowrap}
#stArt,.stMedal{stroke:none}
#stArt{position:absolute;z-index:-1;left:31%;bottom:0;opacity:.67;width:40%;height:100%}
#stHeadCount{margin-left:auto;display:grid;gap:6px;width:clamp(142px,22%,217px);position:relative}
#stHeadCount>div{display:flex;align-items:baseline;gap:7px;font-weight:bold;letter-spacing:.3px}
#stHeadCount small{color:#ccdee8;margin-right:auto;font-size:12px}
#stHeadCount b{color:var(--stGold);font:900 29px/1 var(--num)}
#stHeadCount span{font:600 15px var(--num);color:#cfdeed}
#stAlbum .stFill{display:block;background:#a8bcd229;overflow:hidden;border-radius:2px;height:4px}
#stAlbum .stFill i{display:block;height:100%;background:var(--stMint);border-radius:inherit}
#stAlbum #stHeadCount .stFill{height:6px}
#stAlbum #stHeadCount i{background:linear-gradient(90deg,#ffae2d,#ffe087)}
#stAlbum button.stExit{height:32px;width:32px;border-radius:8px;background:#0e213281;border:1px solid #d7edff30}
#stAlbum button.stExit:hover{border-color:#ffc752}
#stBody{display:flex;flex:1;min-height:0}
#stRail{display:flex;flex-direction:column;gap:5px;flex:none;width:185px;background:#08142077;padding:15px 11px;border-right:1px solid var(--stRule);overflow-y:auto;scrollbar-width:thin;scrollbar-color:#527283 #091929}
#stAlbum #stRail button{position:relative;justify-content:flex-start;gap:11px;color:#b8cddd;border:1px solid transparent;border-radius:7px;padding:9px 13px;min-height:38px;flex:1 0 38px;max-height:54px;font-size:14px;font-weight:750}
#stAlbum #stRail button svg{width:19px;height:19px}
#stRail small{margin-left:auto;font:650 12px var(--num);font-variant-numeric:tabular-nums;color:#93abbf}
#stRail button.stFull small{color:var(--stMint)}
#stAlbum #stRail [aria-pressed=true]{color:#ffe29d;background:linear-gradient(105deg,#ffbd3030,#ffbd300b);border-color:#ffd76966}
#stAlbum #stRail [aria-pressed=true] small{color:#ffd367}
#stShelf{display:flex;flex-direction:column;flex:1;min-width:0;min-height:0}
#stFilters{display:flex;align-items:center;justify-content:space-between;gap:13px;padding:16px 23px 13px}
#stCaption{display:flex;align-items:center;gap:9px;font-size:15px;font-weight:800;white-space:nowrap}
#stCaption b{font:650 13px var(--num);color:var(--stMint)}
#stFilters #stScope{display:flex;line-height:1;gap:2px;border:1px solid var(--stRule);border-radius:8px;padding:3px;background:#010b1663}
#stFilters button{padding:6px 12px;border-radius:5px;font-size:12px;font-weight:700}
#stFilters [aria-pressed=true]{background:#274258;color:#82f5de}
#stPages{flex:1;min-height:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-rows:max-content;align-content:start;gap:10px;padding:1px 20px 17px 23px;overflow:auto;overscroll-behavior:contain;scrollbar-color:#496780 transparent;scrollbar-width:thin;scrollbar-gutter:stable}
#stPages::-webkit-scrollbar,#stRail::-webkit-scrollbar{width:7px}
#stPages::-webkit-scrollbar-thumb,#stRail::-webkit-scrollbar-thumb{background:#466379;border-radius:8px}
.stCard{min-width:0;display:flex;align-items:center;gap:13px;position:relative;padding:13px 15px 13px 13px;min-height:94px;border:1px solid #cbdfff1c;background:linear-gradient(102deg,#263c50a8,#1a2e4179);border-radius:10px;overflow:hidden}
.stCard.stWon{border-color:#e5b54955;background:linear-gradient(118deg,#ffbe3225,#f6e1990a 88%),#142636}
.stCoin{position:relative;display:grid;place-items:center;flex:0 0 43px;height:43px;color:#b4cfdd;background:linear-gradient(145deg,#254055,#162b40);box-shadow:0 1px 3px #030b1340,inset 0 0 0 1px #526c7e;border-radius:50%}
.stCoin>svg{width:24px;height:24px}
.stWon .stCoin{color:#ffcf61;box-shadow:inset 0 0 0 1px #ffcc65bb,0 2px 7px #101826;background:linear-gradient(135deg,#614516,#2e2d2a 78%)}
.stCoin i{position:absolute;right:-1px;bottom:-1px;border-radius:50%;width:16px;height:16px;background:var(--stMint);color:#153544;display:grid;place-items:center}
.stCoin i svg{width:13px;height:13px;stroke-width:3.2}
.stCopy{display:grid;gap:4px;flex:1;min-width:0}
.stCopy>div{display:flex;align-items:center;gap:6px;font-size:14px;font-weight:850;line-height:1.27}
.stCopy>p{margin:0;font-size:12px;color:#b6cada;line-height:1.5;text-align:left}
.stCopy>div span{margin-left:auto;font-size:10.5px;white-space:nowrap;color:#89a4b9}
.stWon .stCopy>div{color:#ffdd87}
.stCopy>div span.stRecent{color:var(--stMint)}
.stProgress{display:flex;align-items:center;gap:10px;min-height:14px}
.stProgress small{font:600 11px var(--num);font-variant-numeric:tabular-nums;color:#b5cedd;white-space:nowrap}
.stProgress .stFill{flex:1}
.stWon .stProgress small{color:var(--stMint);font-family:inherit}
#stAlbum .stTip{border:0;align-self:center;background:none;color:var(--stMint);font-size:11px;padding:2px 6px;margin:-3px 0 -2px auto;min-height:25px;border-radius:4px}
#stAlbum button.stTip:hover{background:#22374c}
.stEmpty{grid-column:1/-1;padding:40px 16px;text-align:center;align-self:center;margin:auto;color:#b2cede;font-size:13px}
.stEmpty svg{margin:0 auto 15px;width:38px;height:38px;color:#86a9be}
.stEmpty strong{display:block;margin-bottom:9px;color:#f7faff;font-size:16px}
#stFooter{display:flex;align-items:center;gap:9px;padding:14px var(--stPad);background:#0c1929b3;border-top:1px solid var(--stRule)}
#stFooter p{margin:0 auto 0 0;font-size:12px;color:#a3bed3;line-height:1.5}
#stAlbum #stFooter button{flex:0 0 auto}
#stFooter button{padding:10px 19px;border:1px solid #c8d9e534;border-radius:7px;color:#e2ebf3}
#stFooter button.stContinue{border-color:var(--stGold);color:#122132;background:linear-gradient(114deg,#ffdb73,#ffb42d)}
#stFooter button.stContinue:hover{color:#020a10;background:#ffdf84}
#stFooter kbd{font:700 11px var(--num);opacity:.7}
#stFooter .stContinue kbd{background:#081d3221;border-color:#081d322b;color:#081d32;opacity:1}
@media (max-width:880px),(max-height:585px){
 #stAlbum{--stPad:16px;border-radius:12px}
 #stHeader{padding:13px var(--stPad);gap:11px}
 #stHeader>.stMedal{width:39px;height:43px}
 #stHeader h2{font-size:22px}
 #stArt{left:34%;width:34%}
 #stRail{width:142px;gap:3px;padding:9px 7px}
 #stAlbum #stRail button{padding:6px 9px;gap:7px;font-size:13px}
 #stAlbum #stRail button svg{width:17px;height:17px}
 #stFilters{padding:10px 14px}
 #stPages{padding:0 10px 12px 14px;gap:7px}
 .stCard{gap:10px;min-height:85px;padding:9px 10px}
 .stCoin{flex-basis:36px;height:36px}
 .stCoin>svg{width:21px;height:21px}
 #stFooter{padding:9px var(--stPad)}
 #stFooter button{padding:8px 15px}
}
@media (max-width:680px){
 #stAlbum{width:97vw;height:96dvh;--stPad:12px}
 #stBody{flex-direction:column}
 #stRail{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;width:100%;padding:8px var(--stPad);border:0;border-bottom:1px solid var(--stRule);overflow:visible}
 #stAlbum #stRail button{gap:4px;justify-content:center;min-height:30px;padding:5px 4px;font-size:12px}
 #stRail small{margin-left:0;font-size:10.5px}
 #stAlbum #stRail button svg{display:none}
 #stHeader>.stMedal{width:30px;height:35px}
 #stAlbum #stArt,#stHeadCount small{display:none}
 #stHeadCount{width:86px;gap:2px}
 #stHeadCount>div{justify-content:flex-end}
 #stHeadCount b{font-size:22px}
 #stHeader h2{font-size:19px;letter-spacing:1px}
 #stHeader p{font-size:10.5px}
 #stHeader{gap:8px;padding-top:10px;padding-bottom:10px}
 #stCaption{font-size:13px;gap:5px}
 #stFilters{padding:8px var(--stPad);gap:6px}
 #stFilters button{padding:7px 8px}
 #stPages{padding:1px 9px 12px var(--stPad)}
 #stFooter p{font-size:11px}
 #stFooter kbd{display:none}
 #stFooter button{padding:9px 13px}
}
@media (max-width:580px){
 #stPages{grid-template-columns:minmax(0,1fr)}
 .stCard{min-height:78px}
 #stHeader p .stLong{display:none}
 #stFooter .stLong{display:none}
}
@media (max-width:364px){
 #stAlbum #stHeader>.stMedal,#stCaption b{display:none}
 #stHeadCount{width:66px}
 #stAlbum{--stPad:8px}
 #stRail small{font-size:10px}
 #stFilters button{font-size:11px;padding:6px}
 #stFooter button{padding:8px}
}
@media(max-height:475px){
 #stAlbum{height:96dvh}
 #stHeader{padding-block:7px}
 #stHeader h2{font-size:18px;margin-bottom:0}
 #stHeader>.stMedal{width:30px;height:32px}
 #stHeader p,#stAlbum #stArt{display:none}
 #stHeadCount b{font-size:20px}
 #stHeadCount .stFill{display:none}
 #stFilters{padding-block:5px}
 #stFilters button{padding-block:5px}
 #stFooter{padding-block:5px}
 #stFooter button{padding-block:7px}
 .stCard{min-height:73px}
 .stCopy{gap:3px}
}
@media(max-height:475px) and (min-width:470px){
 #stBody{flex-direction:row}
 #stRail{width:121px;display:flex;flex-direction:column;overflow:auto;border-right:1px solid var(--stRule);padding:5px}
 #stAlbum #stRail button{justify-content:space-between;min-height:30px;flex-basis:30px;padding:3px 8px}
 #stRail small{margin-left:auto}
 #stAlbum #stRail button svg{display:none}
 .stCoin{flex-basis:31px;height:31px}
 .stCopy>p{font-size:11px}
 .stCopy>div{font-size:13px}
}
`;
   document.head.append(el)
 }
