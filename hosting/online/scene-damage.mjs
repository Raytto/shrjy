// The room imports this table directly. tools/sources.mjs embeds the same
// public values in the browser, including the self-contained solo build.
// Health, armour, vehicle collisions and game rules are independent.
export const sceneDamage=Object.freeze({
  lotLimit:18,
  lotPower:Object.freeze({pulse:1,rapid:1,fan:3,bolt:5,storm:2,rail:2,arc:3,glaze:5,shell:8,rift:10,orbit:9}),
  shellReach:.62,shellImpulse:7.4,
  fistReach:1.04,fistImpulse:4.73
});
