// Low furniture repeats at the scale of a real office. Clear central route from both lobbies to the lift.
function clockApartment(b,l,W,D){
 const y=l*b.step+(l?0:.122),top=l===40,gold=0xf3c983,coal=0x2a3c41,leaf=0x397353;
 const stove=(x,z,w,d,h,c=0xd2c3a9)=>blockAt(b,l,'trim',x,y+h*.5,z,w,h,d,c,48);
 for(let s of [-1,1])for(let j of [-1,1]){
   const x=s*(W*.5-6.31),z=j*(D*.5-6.72);
   const a=blockAt(b,l,'trim',x,y+3.751,z,6.426,.11,.571,0x443a30,4);
   band(b,a,x,y+3.68,z,6.311,.055,.419,l%3===0?0xfff0bf:0xd8f0ff,7);
   if(l===0||top){
     const seat=stove(x,z,5.41,1.7,.43,top?0x304e5c:0x9f734e);
     band(b,seat,x,y+.563,z,5.54,.263,1.754,top?0x397683:0xc38d67,51);
     band(b,seat,x,y+.837,z+.757*j,5.54,.762,.221,top?0x2d6275:0x995f3b,51);
     for(let i of [-1,1])band(b,seat,x+i*2.555,y+.82,z,.45,.445,1.76,top?0x254154:0x8a5036,51);
     const fern=stove(x+s*3.83,z,1.039,1.039,.88,0x655543);
     band(b,fern,x+s*3.83,y+.893,z,1.087,.088,1.087,gold,4);
     band(b,fern,x+s*3.83,y+1.34,z,.17,1.13,.17,0x765035);
     for(let i=-1;i<=1;i++)band(b,fern,x+s*3.83+i*.286,y+1.97+.151*(i===0),z,.626,.992,.726,i===0?0x356448:leaf,0,0,.104*i,-.41*i);
     const rug=stove(x,z-j*1.863,6.496,6.226,.027,l?0xa37f57:0x315058);
     for(let i of [-1,1])band(b,rug,x+i*3.12,y+.035,z-j*1.863,.091,.017,6.201,gold,4);
     if(top){
        const table=stove(x,z-j*2.43,2.612,1.312,.51,0x324346);
        band(b,table,x,y+.558,z-j*2.43,2.78,.095,1.463,0xb58059,51)
     }
   }else{
     const c=l%3===1?0x39727c:l%3===2?0xa4653d:0x59646f;
     for(let n of [-1,1]){
       const v=z+n*2.405,desk=stove(x,v,6.27,1.27,.752,0xd9d7ce);
       band(b,desk,x,y+.754,v,6.46,.086,1.384,0xb68759,51);
       band(b,desk,x,y+1.093,v+n*.52,6.306,.627,.063,c);
       for(let q of [-1,0,1]){
          const u=x+q*1.944;
          band(b,desk,u,y+1.082,v+n*.214,.094,.594,.107,coal);
          band(b,desk,u,y+1.291,v+n*.227,.892,.532,.083,coal);
          band(b,desk,u,y+.535,v-n*.895,.626,.153,.543,coal);
          band(b,desk,u,y+.79,v-n*1.14,.622,.623,.121,0x44545d)
       }
     }
   }
 }
 if(!l||top){
    for(let s of [-1,1]){
      const a=blockAt(b,l,'trim',0,y+3.23,s*8.57,4.61,.714,.121,0x222c2e,4);
      band(b,a,0,y+3.234,s*8.671,4.493,.645,.09,0xffffff,top?342:205,s===1?0:PI);
      for(let i of [-1,1])band(b,a,i*1.619,y+3.81,s*8.57,.04,.699,.045,gold,4)
    }
 }
}
