// Verify the local WebView race artifacts after the room has shut down.
// Unlike the live test, this cannot see a popup after its acknowledged
// receipt is removed. It records that coverage separately and never infers it.
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import assert from 'node:assert/strict';
import tracks from '../hosting/online/race-tracks.mjs';
const near=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]))<.11;
const areas=process.argv.slice(2);
assert.ok(areas.length,'provide the qa-* room directories written by longquan-live.mjs');
for(const dir of areas){
 const records=JSON.parse(readFileSync(join(dir,'shanquan-live.json'),'utf8'));
 assert.ok(records.length>0);
 const db=new DatabaseSync(join(dir,'players.sqlite'),{readOnly:true});
 try{
   for(const stage of records){
     const q=tracks[stage.track];
     assert.ok(q?.route&&stage.verified&&stage.accepted===q.stations.length);
     assert.ok(stage.solo&&stage.city&&stage.roster===5&&stage.style===2);
     assert.ok(near(stage.grid,q.grid[0])&&!near(stage.grid,stage.from));
     assert.deepEqual(stage.ticket,[stage.finish,stage.place,stage.gain]);
     assert.ok(Math.abs(stage.wall-stage.finish)<600);
     assert.equal(stage.gain,stage.prices[stage.place-1]||0);
     const rows=readFileSync(join(dir,'shanquan-'+stage.track+'.log'),'utf8').trim().split(/\r?\n/);
     assert.match(rows.at(-1),/^Check \[\[\],\d+\]$/);
     const ui=JSON.parse(rows.find(s=>s.includes('"roadFinish":true')));
     assert.ok(ui.roadFinish&&ui.rank===stage.place);
     assert.equal(Number(ui.paid.replace(/\D/g,'')),stage.gain);
     const [m,s,c]=ui.time.match(/\d+/g).map(Number);
     assert.equal((m*60+s)*100+c,Math.round(stage.finish/10));
     assert.equal(stage.recoveries,0);assert.equal(stage.controls.recoveries,0);
     assert.equal(stage.controls.travel,Math.round(q.length));
     assert.ok(stage.left&&near(stage.from,stage.to));
     const player='街坊'+(stage.track==='up'?1:2);
     const account=db.prepare('SELECT id,cash,pos FROM users WHERE name=?').get(player);
     const {x,y,z}=JSON.parse(account.pos);
     assert.ok(near([x,y,z],stage.from),'saved exit position');
     assert.equal(account.cash,stage.wallet-stage.fee+stage.gain);
     const ledger=db.prepare('SELECT delta,balance FROM balance_log WHERE player=? ORDER BY seq').all(account.id);
     assert.equal(ledger.filter(v=>v.delta===-stage.fee).length,1);
     assert.equal(ledger.at(-1).balance,account.cash);
     assert.equal(stage.remaining,account.cash);
     if(stage.receipt){
       assert.equal(stage.receipt.elapsed,stage.finish);
       assert.equal(stage.receipt.fee,stage.fee);
       assert.equal(stage.receipt.amount,stage.gain)
     }
     console.log(JSON.stringify({track:stage.track,gates:stage.accepted,ticket:stage.ticket,display:ui.time,
       stored:account.cash,exit:[x,y,z],popupCaptured:!!stage.receipt}))
   }
 }finally{db.close()}
}
