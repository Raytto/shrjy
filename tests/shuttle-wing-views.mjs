// node tests/shuttle-wing-views.mjs path/to/previewHost.exe --html=<frozen game> --sha256=<digest>
// --route-only reduces this to the original shuttle view plus the complete walk.
import assert from 'node:assert/strict';
import {captureCampus} from './school-camera.mjs';
import {walkShuttleWing,checkShuttleWalk} from './shuttle-wing-route.mjs';

const a=Math.PI/2-1.525,c=Math.cos(a),s=Math.sin(a);
const at=(u,v,h=0)=>[-83.91+c*u-s*v,-82.66+c*v+s*u,h];
const shots=[['shuttle',[-45.42,-45.74,0],[-76.67,-75.24,1.72],10.01]];
if(!process.argv.includes('--route-only'))shots.push(
  ['approach',at(13,-4.805),at(1.4,-4.805,2.41),10.01],
  ['undercroft',at(11.74,-10),at(11.74,-31.5,1.89),10.01],
  ['west-floor2',at(4.4,-11,3.82),at(4.4,-23.66,5.62),10.01],
  ['north-floor3',at(10.7,-17.525,7.47),at(35,-17.525,9.26),10.01],
  ['north-floor4',at(17.3,-17.525,11.12),at(4.4,-17.525,12.83),10.01]
);
const {frames,walkResult}=captureCampus('shuttle-wing',69,shots,walkShuttleWing);
for(const row of frames){
  assert.equal(row.place,'石室中学（四中）',row.tag+' address');
  if(row.from[2]>1)assert(Math.abs(row.world[1]-row.from[2])<.01,row.tag+' landing height')
}
console.log('PASS Wenmiao L',checkShuttleWalk(walkResult));
