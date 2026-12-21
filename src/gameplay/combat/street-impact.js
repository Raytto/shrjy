// Street weapons use the starting grade of each gun. Keep world damage
// independent of solo XP, boss rewards, overdrive and damage against actors.
const sceneDamage=/*@scene-damage*/{};
const streetGear=Object.fromEntries(Object.entries(arsenal).map(([k,a])=>
 [k,gearStats(k,1,a.lo,{power:1,mag:1,rate:1,holster:1})]));
function streetShot(k){
 // The room already enforces one accepted lot hit per shot. In solo play
 // carry the same ticket across delayed impacts, never the current weapon.
 return {gear:streetGear[k],claimed:false}
}
function meleeStrain(p,armed=false){
 return weaponStrain(p,armed?1.25:sceneDamage.fistReach,armed?3.8:sceneDamage.fistImpulse,streetShot('pulse'))
}
const mortarRange=gear=>3.85+gear.tier*.644;
function weaponStrain(p,r,amp,shot){
 return strain(p,r,amp,true,false,false,shot)
}
function shellReach(r,shot){
 const gear=shot?.gear;
 if(gear?.k==='shell')r=mortarRange(gear);
 if(gear?.k==='orbit')r=2.5+gear.rank*.27;
 return r*sceneDamage.shellReach
}
