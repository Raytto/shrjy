// The banks are generated offline from the two pure sound modules of the released game.
// Restrict the input to reviewed revisions. Never run the DOM or the rest of the game.
'use strict';
const fs = require('node:fs'), vm = require('node:vm'), crypto = require('node:crypto');
const src=fs.readFileSync(process.argv[2],'utf8').replace(/\r\n?/g,'\n');
function moduleText(start,end,...reviews) {
  const a=src.indexOf('const '+start+'='), b=src.indexOf('const '+end+'=',a);
  if(!(a>0 && b>a)) throw Error('missing sound module '+start);
  const body=src.slice(a,b);
  if(!reviews.includes(crypto.createHash('sha256').update(body).digest('hex')))throw Error('review new sound module revision before using '+start);
  return vm.runInNewContext(body+'\n'+start, Object.create(null),{timeout:5000,contextCodeGeneration:{strings:false,wasm:false}});
}
const score=moduleText('JinScore','ParkRadio',
  'd5fcfcd3909b85c6b856c75375a16897fe0d0b1b7607bc782e6164fd26975575', // original trailer
  'fc0495940345e53dec6b8fbdba62a90f4bb8266d2c8d2caad2e991edfb52f845'); // Jinjiang Breeze
const foley=moduleText('ParkFoil','TownSound','d02d5f085405223c827dda4c1560b907bbabae93bffb1c618e29ecf2c50cca18');
const meta={score:{},bank:{},info:score.info};
const names=new Set('sub tine pad silk hat night thum shaker open clack sn wood grit volt drone fm wire high crash bamboo reverse boom temple anvil hit brass bend'.split(' '));
fs.mkdirSync('bank',{recursive:true});
function dump(k,s){
 if(!k.match(/^[a-z]+$/)||s.data.some(x=>!isFinite(x)))throw Error('invalid sample '+k);
 meta.bank[k]={key:s.key,rate:s.sampleRate,size:s.data.length};
 fs.writeFileSync('bank/'+k+'.f32',Buffer.from(s.data.buffer));
}
for(const cue of Object.keys(score.info)){
   meta.score[cue]=Array.from({length:64},(_,n)=>score.bar(cue,n));
   for(const b of meta.score[cue])for(const e of b.out)names.add(e.k);
}
for(const k of names)dump(k,score.get(k));
for(const k of foley.names)dump(k,foley.get(k));
fs.writeFileSync('bank/index.json',JSON.stringify(meta));
console.log('Instruments',names.size,'foley',foley.names.length,'themes',Object.keys(score.info).length);
