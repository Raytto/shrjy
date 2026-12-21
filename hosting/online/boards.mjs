import {randomUUID} from 'node:crypto';
import {reviewStreetText,publicPlayerName,publicBoardText} from './chat-filter.mjs';
import {boardSite} from './boards-site.mjs';
import {streets} from './streets.mjs';

// Board poses are public. Text and votes only leave the server when a player
// is standing beside that board with the page open. No account ids on wire.
const price=500,minimum=100,repair=90000,pageSize=10,reach=3.9;
const sector=(x,z)=>Math.floor(x/256)*512+Math.floor(z/256);
const square=(p,q)=>(p.x-q.x)**2+(p.z-q.z)**2;
const alphabet=n=>n.toString(16).replace(/./g,c=>String.fromCharCode(97+parseInt(c,16)));
const pageKey=(id,page)=>'board_'+alphabet(id)+(page?'_'+alphabet(page):'');
// A placement touches at most one small block, regardless of the number of
// boards in the city. The directory and this block commit with the inventory.
const blockSize=128;
const blockKey=id=>'board_sites_'+alphabet(Math.floor((id-1)/blockSize));
const inventory=p=>p.data.boards||{rev:0,count:0};
const present=p=>!!p.started&&p.hp>0&&!p.hidden&&!p.disconnected&&!p.ride&&!p.transit&&!p.activity;
const active=(p,b,t)=>b&&present(p)&&b.until<=t&&square(p,b)<=reach*reach&&Math.abs(p.y-b.y)<1.4;
const pose=b=>({id:b.id,x:b.x,y:b.y,z:b.z,a:b.a,until:b.until});

export default function boards(ctx){
 const {send,clock,players,loadWorld,saveWorld}=ctx;
 const sight=streets(ctx),cells=new Map(),centres=new WeakMap(),views=new Map(),traffic=new Map();
 let list=[],loaded=false,nextCheck=0,sweep=0;
 function index(b){
   const cell=sector(b.x,b.z);
   if(!cells.has(cell))cells.set(cell,[]);
   cells.get(cell).push(b)
 }
 function load(){
   if(loaded)return;
   const state=loadWorld('boards');
   if(state){
     if(state.format!==1||!Number.isSafeInteger(state.count)||state.count<0)throw Error('Invalid board index');
     const rows=[];
     for(let id=1;id<=state.count;id+=blockSize){
       const block=loadWorld(blockKey(id));
       if(!Array.isArray(block)||block.length!==Math.min(blockSize,state.count-id+1)||
          block.some((b,n)=>b.id!==id+n||![b.x,b.y,b.z,b.a,b.until].every(Number.isFinite)))
         throw Error('Invalid board block');
       rows.push(...block)
     }
     list=rows;for(const b of list)index(b)
   }
   loaded=true
 }
 function nearby(p,r,visit){
   const cell=sector(p.x,p.z),n=Math.ceil(r/256);
   for(let dx=-n;dx<=n;dx++)for(let dz=-n;dz<=n;dz++){
     const local=cells.get(cell+dx*512+dz);if(!local)continue;
     for(const b of local)if(square(p,b)<=r*r&&visit(b))return b
   }
 }
 function sync(p,fresh=false){
   const rows=[];
   nearby(p,340,b=>{rows.push(pose(b))});
   centres.set(p,{x:p.x,z:p.z});
   send(p,{t:'boards.local',rows,fresh,...inventory(p)})
 }
 function join(p){
   if(!p.canBoards)return;
   try{load();sync(p,true)}catch{send(p,{t:'boards.error',reason:'storage'})}
 }
 function leave(p){views.delete(p);centres.delete(p)}
 function readable(p,b,t){
   return active(p,b,t)&&sight.visible({x:p.x,y:p.y+1.4,z:p.z},{x:b.x,y:b.y+1.25,z:b.z})
 }
 function shut(p,reason){
   if(views.delete(p))send(p,{t:'boards.closed',reason})
 }
 function tick(dt,t){
   if(t<sweep&&(!loaded||t<nextCheck))return;
   if(t>=sweep){
     sweep=t+60000;
     for(const [id,data] of traffic)if(t-data.at>60000)traffic.delete(id)
   }
   if(!loaded||t<nextCheck)return;
   nextCheck=t+260;
   for(const [p,v] of views)if(!active(p,v.board,t))shut(p,'away');
   if(!list.length)return;
   for(const p of players.values()){
     if(!p.canBoards||!p.ws||p.hidden||p.transit)continue;
     const centre=centres.get(p);
     if(!centre||square(centre,p)>64*64)sync(p)
   }
 }
 function limit(p,kind,t){
   let user=traffic.get(p.id);
   if(!user){user={all:[],posts:[],lastBuy:-Infinity};traffic.set(p.id,user)}
   user.at=t;
   while(user.all[0]<=t-3000)user.all.shift();
   if(user.all.length>=18)return false;
   user.all.push(t);
   if(kind==='post'){
     while(user.posts[0]<=t-15000)user.posts.shift();
     if(user.posts.length>=4||t-user.posts.at(-1)<1000)return false;
     user.posts.push(t)
   }
   if(kind==='buy'){
     if(t-user.lastBuy<420)return false;
     user.lastBuy=t
   }
   return true
 }
 function head(id){return loadWorld(pageKey(id))||{page:1,rows:[]}}
 function pageFor(id,top,page){
   if(!page||page===top.page)return top;
   if(!Number.isSafeInteger(page)||page<1||page>top.page)return;
   return loadWorld(pageKey(id,page))
 }
 function display(p,v,top,page,req){
   const rows=page.rows.map(o=>({id:o.id,name:publicPlayerName(o.name),text:publicBoardText(o.text),likes:o.votes.length,liked:o.votes.includes(p.id)}));
   send(p,{t:'boards.view',req,id:v.board.id,page:page.page,latest:top.page,
     total:(top.page-1)*pageSize+top.rows.length,nonce:v.nonce,rows})
 }
 // Reading older notes must not move a player back to the top on every
 // new post. Only readers on the affected page need its updated contents.
 function share(author,board,top,page,req){
   for(const [p,v] of views){
     if(v.board!==board)continue;
     if(!readable(p,board,clock())){shut(p,'away');continue}
     if((v.page||top.page)!==page.page)continue;
     display(p,v,top,page,p===author?req:undefined)
   }
 }
 function execute(p,m){
   if(!p.canBoards)return;
   const t=clock(),kind=m.t.slice(7),req=Number.isSafeInteger(m.req)?m.req:0;
   if(kind==='close'){views.delete(p);return}
   if(!req||!['buy','place','read','like','post','sync'].includes(kind))return;
   const reject=reason=>send(p,{t:'boards.error',req,reason,...inventory(p)});
   if(!limit(p,kind,t))return reject('rate');
   load();
   if(kind==='sync')return sync(p,true);
   if(!present(p))return reject('away');
   if(kind==='buy'||kind==='place'){
     const stock=inventory(p);
     if(m.rev!==stock.rev)return reject('changed');
     if(kind==='buy'){
       const error=ctx.buyBoard(p,price,{rev:stock.rev+1,count:stock.count+1});
       if(error)return reject(error);
       return send(p,{t:'boards.done',req,kind,cash:p.cash,...inventory(p)})
     }
     if(!stock.count)return reject('emptyStock');
     const site=boardSite(p,m,ctx.ward);
     if(site.error)return reject(site.error);
     // Damaged signs still reserve their spot. Do not consume the item if
     // another player placed first, even when both previews were green.
     if(nearby(site,minimum,b=>square(b,site)<minimum*minimum))return reject('distance');
     const board={...site,id:list.length+1,until:0};
     const next={header:{format:1,revision:randomUUID(),count:board.id},key:blockKey(board.id),
       rows:list.slice(list.length-list.length%blockSize).concat(board)};
     p.data.boards={rev:stock.rev+1,count:stock.count-1};
     if(!ctx.commitBoards(p,next)){
       p.data.boards=stock;
       return reject('storage')
     }
     list.push(board);index(board);
     for(const q of players.values())if(q.canBoards&&q.ws&&square(q,board)<360*360)sync(q);
     return send(p,{t:'boards.done',req,kind,id:board.id,...inventory(p)})
   }
   const b=Number.isSafeInteger(m.id)&&list[m.id-1];
   if(!readable(p,b,t))return reject(b&&b.until>t?'damaged':'away');
   const top=head(b.id);
   if(kind==='read'){
     const page=pageFor(b.id,top,m.page);
     if(!page)return reject('changed');
     const v={board:b,page:m.page||0,nonce:randomUUID()};
     views.set(p,v);return display(p,v,top,page,req)
   }
   const v=views.get(p);
   if(v?.board!==b||v.nonce!==m.nonce)return reject('changed');
   if(kind==='post'){
     const {text,reason}=reviewStreetText(m.text,100);
     if(reason)return reject(reason);
     // This check also covers a lost SQLite success acknowledgement.
     if(top.rows.at(-1)?.nonce!==m.nonce){
       if(top.rows.length===pageSize){
         // The immutable old head remains authoritative until the new head
         // is committed. A retry just refreshes the same archive key.
         saveWorld(pageKey(b.id,top.page),top);
         top.page++;top.rows=[]
       }
       top.rows.push({id:(top.page-1)*pageSize+top.rows.length+1,name:p.name,text,votes:[],nonce:m.nonce});
       saveWorld(pageKey(b.id),top)
     }
     v.nonce=randomUUID();v.page=0;
     return share(p,b,top,top,req)
   }
   const page=pageFor(b.id,top,v.page);
   const note=page?.rows.find(x=>x.id===m.note);
   if(!note)return reject('changed');
   if(note.votes.includes(p.id))return display(p,v,top,page,req);
   note.votes.push(p.id);
   saveWorld(pageKey(b.id,page===top?0:page.page),page);
   share(p,b,top,page,req)
 }
 function handle(p,m){
   try{execute(p,m)}catch{
     send(p,{t:'boards.error',req:Number.isSafeInteger(m.req)?m.req:0,reason:'storage',...inventory(p)})
   }
 }
 function breakAt(b,t){
   const until=t+repair;
   const offset=(b.id-1)%blockSize,start=b.id-1-offset;
   const rows=list.slice(start,start+blockSize);
   rows[offset]={...b,until};
   try{saveWorld(blockKey(b.id),rows)}catch{return}
   b.until=until;
   for(const [p,v] of views)if(v.board===b)shut(p,'damaged');
   for(const p of players.values())if(p.canBoards&&square(p,b)<420*420)
     send(p,{t:'boards.break',id:b.id,until})
 }
 // Called only by field after the room accepts the weapon, ammunition,
 // cooldown and course ward. No public "destroy this board" RPC exists.
 function shot(p,m,radius,t){
   if(!list.length)return;
   const range=Math.max(.97,radius||0);
   nearby(m,range+.85,b=>{
     if(b.until>t||ctx.ward?.inside?.(b,.8)||ctx.school?.hit(m,b))return;
     const x=m.x-b.x,z=m.z-b.z,y=m.y-b.y,c=Math.cos(b.a),s=Math.sin(b.a);
     const u=Math.abs(c*x-s*z),v=Math.abs(s*x+c*z);
     const direct=(u<.95&&v<.54&&y>.68&&y<1.92)||(u<.53&&v<.53&&y>-.09&&y<=1.35);
     if(!direct&&!(radius>0&&Math.hypot(x,y-1.2,z)<radius))return;
     if(sight.visible({x:p.x,y:p.y+1.45,z:p.z},{x:b.x,y:b.y+1.27,z:b.z}))breakAt(b,t)
   })
 }
 function punch(p,id,t){
   if(!Number.isSafeInteger(id))return;
   const b=list[id-1];
   if(!readable(p,b,t)||square(p,b)>3.65**2||ctx.ward?.hit?.(p,b)||ctx.school?.hit(p,b))return;
   breakAt(b,t)
 }
 return {join,resume:join,leave,disconnect:leave,handle,tick,shot,punch}
}
