// Aerobay — original low-poly transit silhouettes. Local forward is -Z.
// Reuses the game's paint shader, shadows, water reflection and moving instance pools.
// Nothing here advances gameplay, spends a random sample or assigns to a vehicle.
const AeroBay=(()=>{
 const ink=0x101e2b,carbon=0x1b2b3d,edge=0x3b5264,steel=0x6e8b99,
       silver=0xb5c8d2,frost=0xeff4ee,warm=0xffe19b,gold=0xffbd35,
       orange=0xfa6827,coral=0xee4625,brick=0xb33128,cyan=0x63f8ff,
       mint=0x00c9c4,aqua=0x008991,blue=0x17487b,navy=0x113451,
       pane=0x134661,visor=0x174f66,foam=0xd4ffff,red=0xff4234,
       soot=0x342f32,amber=0xff932a,both=[-1,1];
 const states=new WeakMap(),root=M(),stage=M(),piece=M(),point=V();
 const plans=[];
 let panels=null,list=null,hullStrip=false;
 // One triangle pool for the whole fleet. CPU work at draw time is a matrix multiply
 // per face. The same pool is cleared by the host alongside dyn and wheel.
 function init(){
   const geo=new T.BufferGeometry();
   for(const [name,data,n] of [
      ['position',[0,0,0,1,0,0,0,1,0],3],['normal',[0,0,1,0,0,1,0,0,1],3],
      ['uv',[0,0,1,0,0,1],2]
   ])geo.setAttribute(name,new T.BufferAttribute(new Float32Array(data),n));
   panels=new Batch(geo,2304,true);
   for(let k=1;k<=3;k++){
      list=plans[k]=[[],[],[]];
      if(k===1)skiff();else if(k===2)kite();else swift();
      for(const a of list)a.tris=a.reduce((n,r)=>n+(r.B===panels),0)
   }
   list=null
 }
 /* @include vehicles/air-and-water/models.js */

/* @include vehicles/air-and-water/water-and-dust.js */

/* @include vehicles/air-and-water/trails.js */
 /* @include vehicles/air-and-water/boats.js */


/* @include vehicles/air-and-water/aircraft.js */


// Broken trim is unique to each profile. The simulation supplies driving smoke;
// a parked unit shows only a local drifting plume with no persistent emitters.
function scuffs(c,s,k,stage,l,drive,n){
 if(l===2||!stage&&s.hit<.01)return;
 const air=k===2,jet=k===3;
 const X=jet?.961:air?1.158:.799,Y=jet?1.041:air?1.142:1.068,Z=jet?2.048:air?.878:2.348;
 if(stage){
    if(jet){
      local(.955,1.049,1.851,.491,.117,.785,soot,52,.162,.087,.058);
      local(2.48,.589,1.237,.88,.073,.173,carbon,4,-.532,.071,-.071);
      if(stage>=2){
         local(1.114,1.473,1.927,.273,.447,.467,soot,52,.141,.231,-.464);
         local(3.392,.589,1.815,.517,.076,.523,soot,4,-.579,.291,0);
      }
    }else if(air){
      local(1.168,.722,.821,.104,.205,.679,soot,52,.087,.411,-.148);
      local(.611,1.612,1.352,.387,.145,.812,carbon,52,.181,.215,-.119);
      if(stage>=2)local(1.733,.722,.171,.356,.256,.767,soot,4,.179,.201,.208)
    }else{
      local(.821,1.132,2.274,.431,.138,.466,soot,52,.118,-.124,.18);
      local(1.178,.693,.868,.193,.236,.511,carbon,4,.173,.168,-.138);
      if(stage>=2)local(.328,.984,1.672,.66,.161,.228,soot,52,.212,.201,-.378)
    }
    if(!l)for(let j=0;j<stage;j++){
       if(jet)local(1.436+j*.304,.521+j*.026,.426+j*.316,.354,.053,.091,ink,4,.731-.33*j);
       else local((air?1.198:1.232)-j*.021,(air?.45:.467)+j*.047,-.773+.371*j,.091,.069,.376,ink,4,0,.266-.246*j)
    }
    if(stage===3){
      local(X,Y+.052,Z,.236,.136,.322,0x70372d,4,.272,.135,-.213);
      if(!l){
        const heat=.5+.5*sin(sim*13.146+s.seed);
        local(X,Y+.139,Z,.137,.101+.09*heat,.183,amber,7,.424,.12,.143);
        glowAt(X,Y+.251,Z,.871+heat*.29,amber,.383+.236*heat+.133*n);
        if(!drive){
          for(let j=0;j<3;j++){
             const f=(sim*.773+j/3+s.seed+1)%1;
             glowAt(X+.276*f,Y+.221+f*1.462,Z+f*.41,.376+f*.951,0x354150,.369*(1-f),0,.937)
          }
        }
      }
    }
 }
 if(!l&&s.hit>.066){
   const flash=s.hit;
   glowAt(X,Y+.214,Z,1.491*flash,amber,.592*flash);
   for(let i=0;i<4;i++){
     const h=1-flash;
     local(X+sin(i*4)*h,Y+.146+h*(i*.067+.487),Z+cos(i*4)*h,.041,.044,.076+.087*flash,i%2?orange:warm,7,i*4,-flash*.513,i*.391,drops)
   }
 }
}
function draw(c){
 if(!c?.rig||c.support!==1&&c.support!==2&&c.support!==3)return false;
 const drive=c===vehicle;
 if(c.dead||drive&&modeCam)return true;
 if(!panels)init();
 const k=c.support,eye=camera.position;
 const d=(eye.x-c.x)**2+(eye.y-c.y)**2+(eye.z-c.z)**2;
 let l=drive||d<33*33?0:d<87*87?1:2;
 if(!drive&&(panels.mesh.count+plans[k][l].tris>panels.cap-236||dyn.mesh.count>dyn.cap-540))l=2;
 const hp=c.hullMax>0?clamp(c.hull/c.hullMax):clamp(1-(c.dmg||0)/26);
 const damage=hp<.29?3:hp<.53?2:hp<=.77?1:0;
 const n=uniforms.cycle.value.z;
 const s=prep(c,drive,hp);
 const moored=!drive&&c.y<1.33&&overWater(c.x,c.z);
 const bob=!drive&&(k===1||moored);
 const wave=bob?sin(sim*2.761+s.seed*3.687):0;
 const deck=moored?washLevel(c.x,c.z)+(k===1?.063:k===2?.64:.38):c.y;
 trs(root,c.x,deck+wave*(k===1?.033:.018),c.z,1,1,1,-(c.a||0),(c.pitch||0)+wave*.019,(c.roll||0)+(bob?.016*cos(sim*1.964+s.seed):0));
 const rows=plans[k][l];
 const refined=typeof GaragePlus!=='undefined'?GaragePlus.aeroPlan(k,l,rows):null;
 for(let i=0;i<rows.length;i++){
    if(refined&&refined.remove[i])continue;
    const p=rows[i];if(damage>=p.loss)continue;
    const local=p.m.elements;
    const hit=damage>0&&local[12]>.06;
    const shade=hit?(damage===3?.409:damage===2?.658:.866):damage===3?.706:damage===2?.901:1;
    const lamp=p.t===7,fail=lamp&&hit&&damage>=2&&local[14]>.564;
    const color=fail?soot:lamp||shade===1?p.c:dim(p.c,shade);
    p.B.add(piece.multiplyMatrices(root,p.m),color,fail?4:p.t)
 }
 floatsFor(c,s,k,l,drive);
 if(k===1)boat(c,s,hp,l,drive,n);
 else if(k===2)rotor(c,s,hp,l,drive,n);
 else flight(c,s,hp,l,drive,n);
 if(refined)GaragePlus.aero(c,root,k,refined,s,hp,drive);
 scuffs(c,s,k,damage,l,drive,n);
 return true
}
return {draw,finish}
})();
function drawAero(c){return AeroBay.draw(c)}
// End Aerobay.
