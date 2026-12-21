// A quote is private to one connected player. Its random ticket, flavour and
// payment are committed together before a serving is handed to the browser.
import {randomUUID} from 'node:crypto';
import {maltSites} from './malt-sites.mjs';

const {price,sites}=maltSites(),byId=new Map(sites.map(s=>[s.id,s]));
const valid=p=>!!p.started&&p.hp>0&&!p.hidden&&!p.disconnected&&!p.ride&&!p.transit&&!p.activity;
const recovery=180000;
function at(p,site){
 if(!site||!valid(p)||!Number.isFinite(p.y)||Math.abs(p.y)>.74)return false;
 const x=p.x-site.x,z=p.z-site.z;
 return x*x+z*z<=3.16**2&&x*site.s+z*site.c>-.1
}
export function malt(ctx){
 const sessions=new WeakMap();
 function leave(p){sessions.delete(p)}
 function handle(p,m){
   if(!['malt.quote','malt.buy','malt.end'].includes(m.t))return;
   if(ctx.players.get(p.id)!==p||!Number.isSafeInteger(m.req)||m.req<1)return;
   const now=ctx.clock(),site=byId.get(m.site);
   // An interrupted delivery may be resumed at this counter. Closing a
   // serving never changes the balance and stale closes cannot eat a new one.
   const last=p.data.malt;
   if(m.t==='malt.end'){
     if(last&&last.site===m.site&&last.ticket===m.ticket&&!last.done){
       last.done=true;ctx.save(p)
     }
     return
   }
   const tell=(kind,extra)=>ctx.send(p,{t:'malt.reply',req:m.req,site:site?.id||0,kind,...extra});
   const fail=why=>tell('error',{why});
   const served=order=>tell('served',{ticket:order.ticket,flavor:order.flavor,cash:p.cash});
   if(!at(p,site))return fail('away');
   // Each cart owns the sole static member of its surveyed 12 m cell.
   // Recheck at checkout in case the counter broke after the quote.
   if(ctx.modules?.rubble?.streetPieceDown?.(site.x,site.z,0))return fail('damaged');
   let session=sessions.get(p);
   if(!session){session={next:0,quote:null};sessions.set(p,session)}
   const resume=last&&!last.done&&last.site===site.id&&now>=last.at&&now-last.at<recovery;
   if(m.t==='malt.quote'){
     if(session.next>now)return fail('slow');
     session.next=now+450;
     if(resume)return served(last);
     const q=session.quote;
     if(!q||q.site!==site.id||q.until<=now)
       session.quote={ticket:randomUUID(),site:site.id,until:now+90000};
     return tell('quote',{ticket:session.quote.ticket,cash:p.cash})
   }
   if(m.flavor!=='red'&&m.flavor!=='green')return fail('flavor');
   if(resume&&last.ticket===m.ticket)return served(last);
   const q=session.quote;
   if(!q||q.ticket!==m.ticket||q.site!==site.id||q.until<=now||resume)return fail('expired');
   // Consume the ticket before entering the ledger. Never retry the debit on
   // delivery timeout. A fresh quote either resumes a serving or re-prices it.
   session.quote=null;session.next=now+520;
   const order={ticket:q.ticket,site:site.id,at:now,flavor:m.flavor};
   const why=ctx.buyMalt(p,price,order);
   if(why)return fail(why);
   served(order)
 }
 return {handle,leave,disconnect:leave}
}
