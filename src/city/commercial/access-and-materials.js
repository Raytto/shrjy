Object.assign(skinRepeat,{399:[8,4],400:[8,4]});
function crystalSkin(g,id){
  g.clearRect(0,0,512,512);
  const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const line=(x,y,u,v,w,col)=>{g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()};
  if(id===401){
    box(0,0,512,512,'#295579');
    for(let j=0;j<4;j++)for(let k=0;k<4;k++){
      const X=j*128,Y=k*128;
      g.fillStyle=['#4a718f','#2e4968','#6891af','#7bb5cb'][(j*5+k*3)%4];
      g.beginPath();g.moveTo(X,Y);g.lineTo(X+128,Y+(j%2)*128);g.lineTo(X+(1-j%2)*128,Y+128);g.fill();
      line(X,Y,X+128,Y+128,4.1,'#c4e0ee');line(X+128,Y,X,Y+128,4.2,'#7fb8db')
    }
    return
  }
  for(let j=0;j<4;j++){
     const Y=j*128,G=g.createLinearGradient(0,Y,0,Y+125);
     G.addColorStop(0,'#86aac1');G.addColorStop(.67,id===399?'#5d899f':'#4d798b');G.addColorStop(1,'#526a83');
     g.globalAlpha=.682;box(0,Y,512,128,G);g.globalAlpha=1;
     for(let i=0;i<8;i++){
       const X=i*64,z=(i*67+j*12+id)%17;
       if(z<7)box(X,Y,64,108,z<3?'#e6e7e515':'#07082024');
       if(z<3)box(X+3,Y+3,57,(z+2)*11,'#eee9d537');
       box(X,Y,2.84,123,'#739cb1');box(X+3.11,Y,1.55,122,'#29475d');
       if(z===1)box(X+7,Y+6,49,4,'#efd7b527')
     }
     box(0,Y+102.4,512,24.312,'#395974');
     box(0,Y+105,512,4.32,'#b1c5d4');box(0,Y+121.8,512,2.21,'#75a2c0');
     box(0,Y+123,512,1.53,'#cddbe3');box(0,Y+126.32,512,1.75,'#7c92ae');
  }
}
// Frontage roads, courtyard drives, and service alleys. They share the city paving brush
// and its destruction cells. They are narrower than a through street and have no traffic phase.
const sideStreets=[];
function breezeway(id,width,...points){
 const p=points.map(([x,z])=>gp(id,x,z));sideStreets.push({pts:p,width:width+6,drive:width,kind:'service',id:'alley'+sideStreets.length});
 const xs=points.map(k=>k[0]),zs=points.map(k=>k[1]),r=refPoints[id][2],B=(width+8)/r*.5;
 plantYard(id,min(...xs)-B,min(...zs)-B,max(...xs)+B,max(...zs)+B,({path,g,radar})=>{
   path(radar?'#4f666c':'#c7c6bd',(width+5.8)/r,...points);
   path(radar?'#678087':'#90908d',(width+.64)/r,...points);
   path(radar?'#567075':'#545e65',width/r,...points);
   if(radar)return;
   g.setLineDash([2.49,3.27]);
   path(width>9?'#e3c57c':'#d4d6cc',.154/r,...points)
 },1)
}
function roundedOutline(x0,x1,z0,z1,r,steps=3){
 const A=[];
 for(const [x,z,a] of [[x1-r,z1-r,0],[x1-r,z0+r,1],[x0+r,z0+r,2],[x0+r,z1-r,3]]){
    for(let i=0;i<=steps;i++){
       const t=(a+i/steps)*HPI;
       A.push([x+sin(t)*r,z+cos(t)*r])
    }
 }
 return A
}
function greenDeck(b,l,x,z,y,width,depth,rail=1){
 const slab=blockAt(b,l,'trim',x,y+.29,z,width,.58,depth,0xc4c4bd,48);
 band(b,slab,x,y+.634,z,width-.246,.134,depth-.26,0x799844,52);
 const N=max(1,round(width/4.67)),D=max(1,round(depth/4.67));
 for(let i=0;i<N;i++)for(let k=0;k<D;k++){
   const X=x+width*((i+.5)/N-.5),Z=z+depth*((k+.5)/D-.5),r=.72+.224*cos(i*7.73+k*3.84);
   band(b,slab,X,y+1.393,Z,.223,1.642,.24,0x6a5333,4);
   band(b,slab,X,y+2.82,Z,2.82*r,2.46*r,2.81*r,(k+i)%4===1?0x648642:0x4e7b48,52,.383*i,.085*k,.218)
 }
 if(rail){
   const along=depth<width;
   for(const s of [-1,1])band(b,slab,x+(along?0:s*width*.5),y+.884,z+(along?s*depth*.5:0),along?width:.07,1.124,along?.077:depth,0x718e9b,6)
 }
 return slab
}
