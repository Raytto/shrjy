// Count the actual triangles and live instance matrices, independent of the camera plates.
function animalBatches({expect,same,looks}){
 const {identity,encode,decode,valid,costumes}=WardrobeB;
 same(costumes.map(c=>c[0]),[4,5,6],'Stable animal IDs');
 const tri=People.geometry.map(g=>(g.index||g.getAttribute('position')).count/3);
 function capture(fn){
   const counts=tri.map(()=>0),marks=[];
   let finite=true,high=-Infinity,low=Infinity;
   const art=BModel.render((i,m,c)=>{
     counts[i]++;
     const e=m.elements;
     if(!e.every(Number.isFinite)||!Number.isInteger(c)||c<0||c>0xffffff)finite=false;
     const a=.5*(abs(e[1])+abs(e[5])+abs(e[9]));
     high=max(high,e[13]+a);low=min(low,e[13]-a);
     marks.push(i,c,...e.map(a=>round(a*1e5)))
   });
   fn(art);
   const size=counts.reduce((a,n)=>a+n,0),triangles=counts.reduce((a,n,i)=>a+n*tri[i],0);
   expect(finite&&size>0&&counts.every(n=>n<620),'Invalid batch or fitting buffer overflow');
   return {signature:marks.join(','),size,triangles,high,low}
 }
 const heads=[new Set(),new Set(),new Set()],rows=[];
 for(let id=0;id<=6;id++){
   const part=identity({hat:id,glasses:1,hair:8});
   const row=encode(part);
   expect(valid(row)&&row[0]===1&&row.length===14&&row[7]===id,'B1 shape '+id);
   same(decode(row),part,'B1 round trip '+id);
   const s=BModel.style(part,{glove:true}),f=M();
   const body=capture(art=>CharacterView.mannequin(art,s,.21,1.225,'wave'));
   const loaded=capture(art=>CharacterView.mannequin(art,{...s,bag:1},.21,1.225,'wave'));
   expect(loaded.size>body.size&&loaded.size<=144&&loaded.triangles<4850,'Backpack budget '+id);
   expect(body.triangles>=1400&&body.triangles<4850,'Preview triangle budget '+id+' '+body.triangles);
   const head=(opts,style=s)=>capture(a=>a.head(style,f,1.15,opts));
   const levels=[0,1,2].map(lod=>head({lod}));
   levels.forEach((h,k)=>heads[k].add(h.signature));
   const info={id,head:levels.map(h=>h.size),body:body.size,triangles:body.triangles,packed:[loaded.size,loaded.triangles],height:body.high-body.low};
   rows.push(info);
   if(id<4)continue;
   expect(levels.every((v,i)=>v.size<=[40,20,9][i]),'Animal head budget '+id);
   const full=BModel.style({...part,top:6},{glove:true,bag:1});
   const work=capture(a=>CharacterView.mannequin(a,{...full,large:true},.21,1.225,'wave'));
   info.workwear=[work.size,work.triangles];
   expect(work.size<=144&&work.triangles<4850,'Workwear and large backpack budget '+id+' '+work.triangles);
   const tucked=head({tucked:true});
   info.ear=levels[0].high;info.tucked=tucked.high;
   expect(tucked.high<.33&&(id===6||tucked.high<info.ear-.04),'Ears in a car '+id);
   same(head({},{...s,glasses:0,hairId:2,hair:0xabcdef}).signature,levels[0].signature,'No glasses or hair on the mask '+id);
   for(const opts of [{covered:true},{helmet:true},{cap:1}]){
     expect(head(opts).signature!==levels[0].signature,'Headgear takes priority '+id)
   }
   const torso=(tucked,lod)=>capture(a=>a.torso(s,f,f,lod,tucked,1.37));
   info.tail=[0,1,2].map(lod=>torso(false,lod).size-torso(true,lod).size);
   expect(info.tail[0]>0&&info.tail[1]>0&&!info.tail[2],'Tail only at close and middle distance '+id);
   const seat=capture(a=>a.seated(s,f,1.71,{driver:true,wheel:1.35}));
   expect(seat.size<115,'Driver budget '+id);
   info.seat=seat.size;
   const who=People.profile(looks.get(id),4);
   const styled=People.of(who,true,{}),packed=People.of(who,true,{bag:'trail'}),capped=People.of(who,true,{head:'cap'});
   expect(styled.hat===id&&packed.hat===id&&packed.bag&&capped.hat===1,'Bag and hard headgear '+id);
   same(People.of({...who,streetPeer:true,outfit:{}}),styled,'Peer mirrors the local loadout '+id);
   same(People.of(who,true,{}),styled,'Temporary gear leaves the saved look intact '+id)
 }
 expect(heads[0].size===7,'Full-detail head choices must differ');
 for(const lod of [1,2]){
   const ids=[4,5,6].map(hat=>capture(a=>a.head(BModel.style(identity({hat})),M(),1.15,{lod})).signature);
   expect(new Set(ids).size===3,'Distinct animal silhouettes at level '+lod)
 }
 const batches=new Set(),add=Batch.prototype.add,eye=camera.position.clone();
 const reset=()=>{for(const b of moving)b.mesh.count=0};
 reset();
 try{
   Batch.prototype.add=function(m,c,...args){batches.add(this);return add.call(this,m,c,...args)};
   CharacterView.mannequin(People.art,BModel.style(identity({hat:1}),{bag:1,glove:true}),.1,1.44,'wave')
 }finally{Batch.prototype.add=add}
 expect(batches.size===4,'Four existing mesh batches');
 function health(tag){
   const usage=[];
   for(const b of batches){
     const n=b.mesh.count;
     usage.push([n,b.cap]);
     expect(n<b.cap,tag+' instance buffer overflow '+n+'/'+b.cap);
     expect(b.mesh.instanceMatrix.array.subarray(0,16*n).every(Number.isFinite)&&
        b.mesh.instanceColor.array.subarray(0,3*n).every(Number.isFinite),tag+' invalid matrix or colour')
   }
   return usage
 }
 const profile={a:0,p:0,step:1,tilt:0,speed:2.7,wave:0,down:0,panic:0,ground:true,swim:false,role:null};
 let nearby,mixed;
 try{
   reset();camera.position.set(0,1.4,3);
   for(let i=0;i<60;i++){
     const row=looks.get(4+i%3);
     personMesh({...profile,...People.profile(row,i%8),id:100+i,x:i%10-5,y:0,z:2-floor(i/10),
       wave:i%2,streetPeer:true,outfit:{bag:'trail'}})
   }
   nearby=health('60 costumed peers');
   const count=People.count()[1];
   for(let i=0;i<120;i++)personMesh({...profile,id:501+i,walkId:'pedestrian-'+i,type:'citizen',
     extra:true,x:i%10-5,y:0,z:-(12+i*.43)});
   mixed=health('60 costumed peers and 120 walkers');
   expect(count>1800&&People.count()[1]>count,'Crowd should contribute actual geometry')
 }finally{reset();camera.position.copy(eye)}
 return {rows,nearby,mixed}
}
