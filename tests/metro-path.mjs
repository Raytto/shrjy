// DOM and input only. All hosts, including free-play builds without QA
// state, traverse both flights on foot. The central aisle marker is set by
// the same distance check as the visible "Face exit again" instruction.
export function stationPath({at,key,until,snap}){
 const up=k=>key(k).replace('keydown','keyup'),shift=key('X').replace('KeyX','ShiftLeft');
 const down=up('X').replace('KeyX','ShiftLeft'),panel=at('#metroPanel');
 const zone=n=>until(panel+'.dataset.zone==="'+n+'"');
 const hint=at('#metroHint')+'.textContent';
 const boardArrow=until(hint+'.includes("对准车门")||'+hint+'.includes("走进车厢")');
 const heading=[key('Q'),up('Q')];
 return {
   toDoor:side=>[key(side),until(at('#metroGo')+'.textContent.includes("候车")||'+at('#metroGo')+'.textContent.includes("上车")'),up(side)],
   descend:[shift,key('W'),zone('security'),snap('inspection'),zone('gates'),snap('turnstiles'),
     zone('down'),snap('platform-stairs'),boardArrow,up('W'),snap('platform')],
   ascend:[shift,...heading,key('W'),until(panel+'.dataset.aisle==="center"'),up('W'),
     ...heading,key('W'),zone('down'),snap('leaving-platform'),zone('hall'),snap('leaving-hall'),
     zone('gates'),snap('return-gates'),zone('security'),snap('return-security'),
     zone('stairs'),snap('street-stairs'),until('!document.body.classList.contains("underground")'),up('W'),down]
 }
}
