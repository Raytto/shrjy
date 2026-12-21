// All B1 choices must affect a real mesh, stay inside the shared buffers,
// and keep the same canonical indices at every distance and pose.
function checkCharacters({expect,draw}){
 beginGame(false,0,true);closeSheet(false);leaveLook(false);modeCam=1;
 const {identity,encode,decode,keys,fields,looks,generate}=WardrobeB;
 const {geometry}=People;
 const tri=geometry.map(g=>(g.index||g.getAttribute('position')).count/3);
 const snapshot=(style,action='idle')=>{
   const marks=[];let count=0;
   const art=BModel.render((i,m,c)=>{
     const values=m.elements.map(v=>Math.round(v*100000));
     if(!values.every(Number.isFinite)||!Number.isInteger(c)||c<0||c>0xffffff)throw Error('Invalid B1 geometry or tint');
     count+=tri[i];marks.push(i,c,...values)
   });
   CharacterView.mannequin(art,style,.413,2.477,action);
   return {mark:marks.join(','),count}
 };
 let options=0;
 for(const key of keys){
   const unique=new Set();
   for(const i of fields[key].values.keys()){
     // Matching the default gold top is intentionally identical to solid gold.
     // A lime top distinguishes the two choices without skipping either.
     const spec=identity({coat:key==='cap'?8:0,[key]:i}),row=encode(spec);
     const style=BModel.style(decode(row),{glove:true});
     const {mark,count}=snapshot(style);
     expect(count>=1400&&count<4850,'Triangle budget for '+key+' '+i+' = '+count);
     unique.add(mark);options++
   }
   expect(unique.size===fields[key].values.length,'Missing visual choice '+key)
 }
 const ref=BModel.style(identity(),{bag:1,glove:true});
 const reference=snapshot(ref);
 expect(reference.count>=2800&&reference.count<=3550,'B reference changed '+reference.count);
 expect(new Set(['idle','walk','wave'].map(act=>snapshot(ref,act).mark)).size===3,'Pose previews differ');
 const row=encode(identity({...looks[5][1],legs:3,hat:0,hair:8,shoes:2}));
 Object.assign(player,People.profile(row,4));
 const style=People.of(player,true,{});
 const gear=People.of(player,true,{body:'aqua',bag:'trail',feet:'snow',head:'cap'});
 expect(!style.hat&&!style.bag&&gear.bag&&gear.hat&&style.coat!==gear.coat&&style.shoe!==gear.shoe,'Equipped overrides');
 expect(JSON.stringify(style)===JSON.stringify(People.of(player,true,{})),'Equipment must not rewrite choices');
 expect(JSON.stringify(style)===JSON.stringify(People.of({...People.profile([...row],4),streetPeer:true,outfit:{}})),'Peer outfit matches');
 const citizen={id:42,walkId:'n-test-5',wave:0,role:0,variant:4,skin:0xe9a169,hair:0x2c252c,palette:0x4774b1,pants:0x31435b,work:true};
 const peer={...citizen,id:347,wave:1,x:123.29,z:498.44,step:1.3};
 expect(JSON.stringify(People.of(citizen))===JSON.stringify(People.of(peer)),'Walk identity survives authority change');
 expect(People.of(citizen)===People.of(citizen),'NPC material cache');
 // Isolate the four character batches from other instanced effects by
 // intercepting one complete draw, including the button on the cap.
 const taken=new Set();
 const add=Batch.prototype.add;
 for(const b of moving)b.mesh.count=0;
 try{
    Batch.prototype.add=function(m,c,...args){taken.add(this);return add.call(this,m,c,...args)};
    CharacterView.mannequin(People.art,ref,.1,1.44,'wave')
 }finally{Batch.prototype.add=add}
 expect(taken.size===4,'Four instanced B primitives');
 function clear(){for(const b of moving)b.mesh.count=0}
 function health(label){
   for(const b of taken){
     const count=b.mesh.count;
     expect(count<b.cap,'Character batch overflow in '+label+' at '+b.cap);
     expect(b.mesh.instanceMatrix.array.subarray(0,16*count).every(Number.isFinite),'Non-finite pose '+label);
     expect(b.mesh.instanceColor.array.subarray(0,3*count).every(Number.isFinite),'Non-finite color '+label)
   }
 }
 const base={...player,id:14,y:0,a:0,p:0,step:1,tilt:0,speed:0,vy:0,wave:0,panic:0,ground:true,swim:false,streetPeer:true,outfit:{},role:null};
 const poses=[{},{swim:true},{down:1,tilt:1},{strike:.17},{flinch:.72,hitFlash:true},{panic:1,speed:5},{wave:1},{handset:true},{heldGun:'pulse',flash:.1,recoil:.6},{courtSit:true},{speed:3.6,step:2.3}];
 camera.position.set(0,1.4,3);
 for(const [i,state] of poses.entries()){
    clear();const o={...base,x:0,y:0,z:0,...state};
    personMesh(o);health('pose '+i);expect(People.count()[1]>18,'Missing limbs '+i);
    People.chair(o,M(),0,.98,0,{driver:true,wheel:1.83,shock:.8});health('car '+i)
 }
 clear();
 for(let i=0;i<60;i++){
    const look=encode(identity({...generate(i),top:6,hair:8,hat:1,glasses:1,legs:0}));
    const o={...base,...People.profile(look,i%8),id:101+i,x:i%10-5,z:2-Math.floor(i/10),y:0,outfit:{bag:'trail'},wave:i%2};
    personMesh(o)
 }
 const full=People.count();
 health('60 near players');
 for(let i=0;i<120;i++){
   personMesh({...citizen,id:151+i,walkId:'npc:'+i,x:i%10,y:0,z:-(12+i*.43),a:.33,step:.79,tilt:0,speed:2.74,look:0,role:i%5})
 }
 health('60 players and 120 pedestrians');
 const total=People.count();
 expect(total[1]>full[1]&&full[1]>2800,'Missing crowd');
 clear();
 beginGame(false,0,true);closeSheet(false);leaveLook(false);draw();
 expect(!player.character&&!player.characterId,'New solo session did not inherit a saved login');
 expect(renderer.getContext().getError()===0,'B1 WebGL error');
 return {options,triangles:reference.count,poses:poses.length,full,total}
}
