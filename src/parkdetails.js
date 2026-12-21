// PARK DETAILS START
// Original street-life props. No data or identities from any real office are represented.
const parkStops=[];
/* @include city/park-details/textures.js */

/* @include city/park-details/d4-delivery-lockers.js */

function parkDetails(){
 parkStops.length=0;
 const iron=0x293b46,coal=0x192939,ice=0xb9cdd1,cream=0xffefcd,oak=0xc08757,teal=0x137e71,mint=0x49efcf,amber=0xffb634;
 /* @include city/park-details/desk-and-badge.js */

 /* @include city/park-details/refreshments.js */
 
 /* @include city/park-details/shelves-and-bikes.js */

 /* @include city/park-details/floor-details.js */
 const d=k=>houses.find(b=>b.name==='软件园 D'+k);
 const c7=houses.find(b=>b.name==='软件园 C7'&&abs(b.rot+1.54)<.04);
 ribbonFloors();
 for(let no of [6,5,7]){const b=d(no);if(b){entryFloors(b,true);badge(b,no)}}
 for(let no of [3,2,4]){
    const b=d(no);if(!b)continue;
    entryFloors(b,false);workstation(b,no);
    directions(b,0,5.53,0,98,-1);
    directions(b,0,-5.53,0,115,1);
    if(no===3){
       coffee(b);vending(b,2.682,-3.411,.121,'D3 · 冰饮机',0xe94d38)
    }else if(no===2){
       gardenSeat(b,2.643,3.424,PI,'D2 · 廊下长椅');
       vending(b,2.753,-3.466,.114,'D2 · 冰饮机',0x187b8d)
    }else{
       d4PickupBanks(b,frame);gardenSeat(b,2.671,3.464,PI,'D4 · 取件长椅')
    }
 }
 const c6=houses.find(b=>b.name==='软件园 C6'&&abs(b.rot+1.54)<.04);
 if(c6)shelf(c6);
 if(c7)vending(c7,-56.358,.361,HPI+.031,'C7 · 运动补给',0x14958b,true);
 rack(-6.356,9.846,-HPI+.036,'D6');
 rack(-19.899,-29.539,PI+.031,'D1',false);
 rack(-45.596,21.202,.031,'C11');
 existingBench(-16.58,9.43,HPI,'D3 · 街角长椅',false);
 existingBench(-8.44,29.34,-HPI,'D7 · 午休长椅',true);
 existingBench(-70.921,-4.878,HPI,'C2 · 林下长椅',true);
 existingBench(-61.531,22.05,PI,'C6 · 读书长椅',true);
 existingBench(-53.663,3.88,HPI,'C7 · 银杏长椅',false)
}
// PARK DETAILS END
