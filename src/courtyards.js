// Repeated homes on the older fixed grid already have addressable walls,
// decks and lift shafts. An adjusted shell must match the old reservation
// by number, original centre and title, even after another map is edited.
/* @include city/courtyard-data.js */
const enableCourtyardSurvey=true;
const adjustedYards=new Map(courtyardData.map(e=>[e[0],e]));
function courtyardFit(title,x,z,w,d,a){
 if(!enableCourtyardSurvey)return;
 const e=adjustedYards.get(houses.length);
 if(!e||e[1]!==title||abs(x*100-e[2])>.501||abs(z*100-e[3])>.501)return;
 return {prior:{x,z,w,d,rot:a,co:cos(a),si:sin(a)},shell:e.slice(4,9),source:e[9]}
}
