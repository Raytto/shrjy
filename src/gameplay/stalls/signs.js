// A private sheet for food carts. The last slots of the architecture atlas
// belong to the metro, including some that are filled after the game starts.
let plates,labels=0;
function prepareSigns(){
 const paper=document.createElement('canvas'),w=isTouch?256:512,h=isTouch?80:160;
 paper.width=w*3;paper.height=h*4;
 const g=paper.getContext('2d');
 for(let k=0;k<menu.length;k++){
   const [name,enName]=menu[k];
   g.save();g.translate(k%3*w,floor(k/3)*h);g.scale(w/512,h/160);
   g.fillStyle='#'+tints[k].toString(16).padStart(6,'0');g.fillRect(0,0,512,160);
   g.strokeStyle='#f8dca1';g.lineWidth=3;g.strokeRect(10,10,492,140);
   g.fillStyle='#fff2ca';g.textAlign='center';g.textBaseline='middle';
   g.font='900 76px "Microsoft YaHei",sans-serif';g.fillText(name,256,61,422);
   g.font='700 24px Arial,sans-serif';g.fillText(enName.toUpperCase(),256,123,388);
   for(const x of [33,479]){
     g.fillStyle='#eeb569';g.beginPath();g.moveTo(x,61);g.lineTo(x+7,78);g.lineTo(x,95);g.lineTo(x-7,78);g.closePath();g.fill()
   }
   g.restore()
 }
 const texture=new T.CanvasTexture(paper);texture.colorSpace=T.NoColorSpace;
 const geom=new T.BufferGeometry(),positions=new T.BufferAttribute(new Float32Array(20*4*3),3),uvs=new T.BufferAttribute(new Float32Array(20*4*2),2);
 geom.setAttribute('position',positions);geom.setAttribute('uv',uvs);
 const indices=[];
 for(let i=0;i<20;i++)indices.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3);
 geom.setIndex(indices);geom.setDrawRange(0,0);
 const mesh=new T.Mesh(geom,new T.MeshBasicMaterial({map:texture,toneMapped:false}));
 mesh.frustumCulled=false;mesh.visible=false;scene.add(mesh);
 plates={geom,positions,uvs,mesh}
}
function nameplate(o,x,y,z){
 if(!plates)prepareSigns();
 if(labels>=20)return;
 const col=o.dish%3,row=floor(o.dish/3),{positions,uvs}=plates;
 const u=labels++*4;
 for(let i=0;i<4;i++){
   const right=i===1||i===2,up=i>=2;
   const X=x+(right?.704:-.704);
   positions.setXYZ(i+u,o.x+o.c*X+o.s*z,o.y+y+(up?.21:-.21),o.z-o.s*X+o.c*z);
   uvs.setXY(i+u,(col+(right?.994:.006))/3,1-(row+(up?.012:.988))/4)
 }
}
function flushSigns(){
 if(!plates)return;
 plates.mesh.visible=labels>0;
 if(labels){
   plates.geom.setDrawRange(0,labels*6);
   plates.positions.needsUpdate=plates.uvs.needsUpdate=true
 }
}
