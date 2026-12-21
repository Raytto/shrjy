// Product inventory, deliberately independent of the implementation.
// When moving an icon, record the requested move here and update the
// actual shelf separately. Do not generate this list from the game.
// Settings moved from Dock to slot 3. Wallet stays on the balance card.
// Nearby food and Sky Stack are direct icons in both game modes.
const play=['tower','mahjong','pool','playFish','cards','basket','playRace'];
const more=['weekend','ping','beach','tennis','parkRides','rowing'];
const first=['work','mall','settings','garage','homes','food','city'];
export const desktop={
 solo:[...first,'race','events',...play,...more],
 online:[...first,'taxi','service','race','friends','boss','events',...play,'campusCS',...more]
};
export const dock=['dialer','messages','photos','camera'];
export const work=['sell','dev','cake','driver','takeout','jobs','boss'];
export const mall={solo:['kit','shop','buyHome'],online:['kit','shop','buyHome','boards']};
export const inventory=mode=>({grid:desktop[mode],dock,work,mall:mall[mode]});
