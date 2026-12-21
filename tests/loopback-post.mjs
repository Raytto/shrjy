import {request} from 'node:http';
import assert from 'node:assert/strict';

// Give each simulated visitor an actual loopback source. Non-proxy sites
// deliberately ignore forwarded IP headers. Keep the SMS quotas enabled.
export function loopbackPost(target,route,body,player,origin=target) {
 assert.match(target,/^http:\/\/127\.0\.0\.1:\d+$/);
 assert.ok(Number.isInteger(player)&&player>=0&&player<254);
 return new Promise((resolve,reject)=>{
   const req=request(target+'/online/'+route,{
     method:'POST',localAddress:'127.0.0.'+(player+1),agent:false,
     headers:{Origin:origin,'Content-Type':'application/json'}
   },res=>{
     const chunks=[];
     res.on('data',c=>chunks.push(c));
     res.once('error',reject);
     res.once('end',()=>resolve(new Response(Buffer.concat(chunks),{status:res.statusCode})));
   });
   req.once('error',reject);
   req.setTimeout(9000,()=>req.destroy(Error('Loopback timeout')));
   req.end(JSON.stringify(body));
 });
}
