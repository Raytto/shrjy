// Early A/B courts. Stone returns frame a two-storey glass recess,
// keeping the arcade and the pedestrian route genuinely open below.
Object.assign(civicSigns,{
 664:['A1','','#a29380','#fffdfa'],
 667:['天府软件园','TIANFU SOFTWARE PARK','#2a4248','#f5e6b4'],
 668:['天府软件园 E 区','TIANFU SOFTWARE PARK   /   E','#343d48','#f4f7f6']
});
function campusStone(id,g){
 if(id===666){
    g.fillStyle='#522f26';g.fillRect(0,0,512,512);
    for(let i=0;i<28;i++){
       const y=i*512/28;
       g.fillStyle=i%7===0?'#956047':'#ae674b';g.fillRect(0,y,512,11);
       g.fillStyle='#e0936a';g.fillRect(0,y,512,2.5)
    }
    for(let i=0;i<4;i++){
       g.fillStyle='#57352d';g.fillRect(i*128,0,5,512);
       g.fillStyle='#ca8565';g.fillRect(i*128+4,0,3,512)
    }
    return
 }
 // The horizontal stone joints stop at every jamb. Tall narrow pairs
 // alternate between an open top sash and an office with blinds drawn.
 g.fillStyle='#76695d';g.fillRect(0,0,512,512);
 for(let i=0;i<8;i++)for(let j=0;j<12;j++){
    g.fillStyle=['#b9afa0','#c2b7a9','#bcb2a5','#c4b9a8'][(i+7*j)%4];
    g.fillRect(i*64+1,j*512/12+.7,62.58,41.2)
 }
 for(let i=0;i<4;i++)for(let j=0;j<2;j++){
    const x=i*128,y=j*256;
    g.fillStyle='#4e4946';g.fillRect(x+22,y+43,84,143);
    g.fillStyle='#776f67';g.fillRect(x+24,y+47,82,135);
    const glass=g.createLinearGradient(x+18,y+64,x+116,y+153);
    glass.addColorStop(0,'#386075');glass.addColorStop(1,'#8dabb9');
    g.fillStyle=glass;g.fillRect(x+28,y+54,76,128);
    g.fillStyle='#363f46';g.fillRect(x+64,y+54,4,128);g.fillRect(x+27,y+86,77,4);
    if(i%3===j){
       g.fillStyle='#e2ddce';g.fillRect(x+29,y+55,34,46);
       g.fillStyle='#c1d4de';g.fillRect(x+68,y+55,36,23)
    }
    g.fillStyle='#d6c8b3';g.fillRect(x+23,y+184,85,3)
 }
}

const CampusNorth=(()=>{
 const stone=0xc2b4a0,edge=0xe0d4be,graphite=0x423f3e,glaze=0x84a2b3;
 function portal(b,k,tag){
    const f=streetSide(b,k),H=b.H,wide=tag.startsWith('A')?15.76:20.08;
    const last=b.levels-1,h=H/2;
    for(let i=0;i<2;i++){
       const y=i*h+h*.5;
       for(let s of [-1,1]){
          const u=s*(wide-.87)/2;
          const pier=f.put(i,'wall',u,y,1.07,1.47,h,2.67,stone,48);
          for(let j of [-1,1])f.trim(pier,u+j*.735,y,1.79,.14,h,1.76,edge,48);
          f.trim(pier,u,y,2.44,1.384,h,.1,stone,48)
       }
       const cap=f.put(i,'wall',0,(i+1)*h-.684,.936,wide+.597,1.405,3.374,stone,48);
       f.trim(cap,0,(i+1)*h-1.371,1.092,wide-2.34,.171,2.713,graphite);
       f.light(cap,0,(i+1)*h-1.47,2.169,wide-2.46,.056,.128,0xfdeace,0xffd797);
       if(!i)continue;
       const span=wide-2.17;
       const bay=f.put(last,'wall',0,y-.46,.254,span,h-1.19,.413,0xecf1f3,670,1,.5);
       for(let j=-3;j<=3;j++)f.trim(bay,j*span/7,y-.586,.5,.124,h-1.352,.174,edge)
    }
    for(let s of [-1,1]){
       const p=f.put(0,'core',s*3.487,3.835,.663,.738,7.67,.811,edge,48);
       f.trim(p,s*3.487,.396,.71,.938,.792,.994,graphite);
    }
    if(tag==='A1')f.board(last,-f.len*.414,H-2.11,.925,3.48,2.47,664,stone)
 }
 function court(b,tag){
    const A=tag.startsWith('A');
    portal(b,3,tag);
    for(let k of [0,2]){
       const f=streetSide(b,k),L=f.len,H=b.H;
       // The exposed narrow end reads as a glass box set well behind
       // the cream outer frame. Turn the upper ledge into the long side.
       for(let i=0;i<2;i++){
          const h=H/2;
          const q=f.put(i,'wall',0,h*(i+.5),.392,L-1.15,h-.24,.712,0xeff5f9,670,1,.5);
          f.trim(q,0,h*(i+1)-.504,.949,L+.33,1.024,2.76,stone,48);
          for(let s of [-1,1])f.trim(q,s*(L-.98)*.5,h*(i+.5),.689,1.154,h,2.24,stone,48);
          for(let j=-2;j<=2;j++)f.trim(q,j*2.779,h*(i+.5),.769,.068,h,.098,graphite)
       }
    }
    const f=streetSide(b,1),L=f.len;
    for(let s of [-1,1]){
       const y=b.H+1.381,u=s*(L*.5-8.26);
       const p=f.put(b.levels-1,'trim',u,y,-5.18,10.031,.34,6.22,edge,48);
       for(let i=-3;i<=3;i++)f.trim(p,u+i*1.46,y+.218,-5.18,.222,.277,6.66,graphite);
       for(let j of [-1,1])for(let r of [-1,1])f.trim(p,u+4.733*j,y-.711,-5.18+2.779*r,.259,1.59,.245,stone)
    }
    f.board(0,0,5.95,.61,9.667,1.73,A?405:406,graphite)
 }
 function annexe(b,tag,side){
    const n=b.levels,H=b.H,B=tag.startsWith('B');
    const f=streetSide(b,side);
    for(let k=0;k<4;k++){
       const q=streetSide(b,k),L=q.len;
       for(let l=0;l<n;l++){
          const h=b.step,Y=h*(l+.5);
          for(let s of [-1,1]){
             const u=s*(L/2-1.283);
             const post=q.put(l,'wall',u,Y,.732,2.678,h,1.141,B?0xb4b3aa:stone,48);
             q.trim(post,u-.855*s,Y,1.328,.215,h,.115,edge,48)
          }
          const a=q.put(l,'wall',0,h*(l+1)-.28,.724,L+.502,.756,1.77,stone,48);
          q.trim(a,0,h*(l+1)-.684,1.37,L+.431,.149,.43,graphite);
          if(l===n-1)q.light(a,0,H-.797,1.469,L-.36,.071,.138,0xffefca,0xffd283)
       }
    }
    // Open mechanical screen and roof pergola. The raised letter fascia
    // faces the spine even where the B towers rotate off the street grid.
    const r=f.put(n-1,'wall',0,H+1.849,-1.77,f.len*.697,.472,.59,edge,48);
    for(let i=-4;i<=4;i++)f.trim(r,i*f.len*.084,H+.858,-1.77,.247,2.1,.283,stone,48);
    f.board(n-1,-f.len*.126,H-2.39,1.548,18.328,3.087,667,graphite);
    for(let i of [-1,1]){
       const v=f.put(0,'core',i*5.531,3.466,2.764,.887,6.932,.978,stone,48);
       f.trim(v,i*5.531,.526,2.764,1.068,1.051,1.062,graphite)
    }
    canopy(f,0,0,7.097,14.51,5.38,stone,graphite)
 }
 function ground(){
    for(let i=0;i<4;i++){
       const z=78+i*123.4;
       for(let s of [-1,1]){
          const [x,v]=gp(35,1032,z+19.41*s);
          const p=piece(null,'bench',x,.321,v,3.55,.642,9.71,0x786a5f,48);
          form(p,x,.684,v,3.71,.198,9.82,0xb7a797,48);
          form(p,x,.903,v,3.44,.35,9.55,0x567747,52);
          for(let j=-2;j<=2;j++)form(p,x-.91,1.143,v+j*1.82,1.167,.302,1.652,j%2?0xd59465:0x8eac54,52);
          parkBench(x-2.427,v,-HPI,'软件园 A 区 · 花台')
       }
    }
 }
 return {court,annexe,ground}
})();
