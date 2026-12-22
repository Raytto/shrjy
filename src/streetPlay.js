// Small street encounters. No new game mode, room, score or inventory.
const StreetPlay=(()=>{
 /* @include gameplay/street-play/encounters.js */
 /* @include gameplay/street-play/office.js */
 /* @include gameplay/street-play/tea.js */
 /* @include gameplay/street-play/park.js */
 /* @include gameplay/street-play/drain.js */
 /* @include gameplay/street-play/water-writing.js */
 /* @include gameplay/street-play/leaf-pull.js */
 /* @include gameplay/street-play/stone-stack.js */
 /* @include gameplay/street-play/kite.js */
 /* @include gameplay/street-play/rear-window.js */
 /* @include gameplay/street-play/return-can.js */
 /* @include gameplay/street-play/bike-seat.js */
 /* @include gameplay/street-play/pets.js */
 if(typeof DanceHall!=='undefined')DanceHall.wire(register,onReady);
 if(typeof Tennis!=='undefined')Tennis.badminton?.wire(register,onReady);
 return {reset,tick,draw,paint,active,down,up,tap,key,sceneKeys,nativeAction,nativeStop,cancel,site,held,reserved,hands,pose,forPeople,exitMini,
   inspect:()=>({sites,selected:current?.q,offer:current?.offer})}
})();
