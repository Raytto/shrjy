// A guided in-engine replay in the sandbox. Camera moves through the actual city, and each cue
// spawns the same pulse, debris, attraction, collapse and spillway simulation a player controls.

// Teaser mode. The camera follows the live terrain, actors and breaching simulation.
function cityReplay(a,u,cue,shot){
 function fly(label,b,e,st,en,aim,aim2=aim,fov=55){
   a.label=label;
   shot(b,e,st[0],st[2],st[1],en[0],en[2],en[1],aim[0],aim[2],aim[1],aim2[0],aim2[2],aim2[1],fov)
 }
 if(u<3.7){
   fly('01   /   软件园 D4',0,3.7,[-67,180,1.945],[-64,159,5.93],[-87.5,169,4.73],[-88.1,177,7.29],62)
 }else if(u<10.61){
   fly(u<6.46?'02   /   引力漩涡':'03   /   楼体坍塌',3.7,10.61,[-64,159,5.93],[-52,128,21.9],[-88.1,177,7.29],[-101.2,185.4,6.62],64)
 }else if(u<13.7){
   fly('04   /   中国—欧洲中心',10.61,13.7,[-209,490,90],[-311,594,109],[-487,341,88],[-487,341,95],52)
 }else if(u<16.46){
   fly('05   /   希顿国际广场',13.7,16.46,[-562,-809,124],[-499,-980,91],[-716,-982,77],[-746,-965,82],56)
 }else if(u<19.04){
   fly('06   /   皇庭国际',16.46,19.04,[-724,-1508,146],[-643,-1573,178],[-884,-1658,106],[-884,-1658,107],60)
 }else if(u<21.78){
   fly('07   /   世纪城',19.04,21.78,[395,-1852,354],[369,-1563,299],[-20,-1783,8],[-13,-1723,19],64)
 }else if(u<26.28){
   fly('08   /   SKP 与环球中心',21.78,26.28,[-463,-2880,26],[-619,-2993,104],[-531,-2946,13],[-1194,-3146,53],54)
 }else if(u<35.78){
    a.label=u<29?'09   /   都江堰':'10   /   决口洪峰';
    shot(26.28,35.78,-10,4.65,DZ-36.8,11.87,17.18,DZ-18.53,.5,8.14,DZ-60.4,-4,4.36,DZ-45.1,61)
 }else a.label='11   /   驾驶穿越洪峰';
 cue(1.13,()=>castPulse(V(-85.93,8.13,177.03)));
 cue(3.82,()=>castPulse(V(-87.81,6.68,169.12),1));
 cue(6.15,()=>castPulse(V(-103.73,4.17,155.72),0,8.22));
 cue(6.61,()=>castPulse(V(-86.15,3.95,192.06),0,8.22));
 cue(7.33,()=>castPulse(V(-121.6,2.76,155.83),0,8.22));
 cue(27.28,()=>castPulse(V(.19,8.85,DZ-59.71)));
 cue(29.28,()=>castPulse(V(-9.4,6.56,DZ-59.7)));
 cue(31.86,()=>castPulse(V(8.6,5.6,DZ-59.7)));
 cue(35.78,()=>{
   const c=addCar(-1.72,DZ+15,0,0xef4937,3,false,false);
   player.x=c.x;player.z=c.z;player.y=0;board(c);pressed.add('KeyW');driveCam=0;player.p=-.268
 });
 cue(38.55,()=>{pressed.delete('KeyW');pressed.add('KeyS')});
 cue(39.52,()=>{pressed.delete('KeyS');pressed.add('KeyW')});
 cue(41.46,()=>pressed.delete('KeyW'))
}


