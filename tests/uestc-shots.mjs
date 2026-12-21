// Qingshuihe east portal, avenue and main hall from a walking player's
// perspective. The ordinary camera, avatar, gameplay HUD and shadows stay on.
// node tests/uestc-shots.mjs path/to/previewHost.exe [--contact]
import assert from 'node:assert/strict';
import {captureCampus} from './school-camera.mjs';

const shots=[];
const take=(...args)=>shots.push(args);
take('main',[14.96,115.4,0],[-1.5,56,18.7],15.26);
take('avenue',[95.5,-41.4,0],[97,-143,11.1],14.91);
take('together',[85.67,-37.8,0],[47,21,12],9.32);
const {frames}=captureCampus('uestc',83,shots);
for(const row of frames){
  assert(Math.hypot(row.world[0]-row.eye[0],row.world[2]-row.eye[2])>1.5,row.tag+' third person');
  assert(row.geo&&row.id===83,row.tag+' location');
  assert.equal(row.place,row.tag==='main'?'电子科技大学 · 清水河':'清水河校区 · 银杏大道',row.tag+' location')
}
