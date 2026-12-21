// Database © OpenStreetMap contributors · ODbL 1.0 · openstreetmap.org/copyright
// The CDR1 schema and reproducible extraction steps are in tools/chengdu/.
const CDData=(()=>{
 /* @include chengdu-map/data-v1.js */
 /* @include chengdu-map/south-data.js */
 const roads=[],rivers=[];
 const kinds=['motorway','trunk','primary','secondary','tertiary','unclassified','residential','service','living_street','pedestrian'];
 const channels=['river','canal','stream'];
 const lon0=104.073,lat0=30.5425,east=95540,north=109600;
 const xy=(lon,lat)=>[(lon-lon0)*east,(lat0-lat)*north];
 const lonlat=(x,z)=>[lon0+x/east,lat0-z/north];
 let pending=null,baseRoads=0,baseRivers=0;
 function unpackedLength(data){
   const tail=atob(data.slice(-8)),p=tail.length-4;
   return (tail.charCodeAt(p)|tail.charCodeAt(p+1)<<8|tail.charCodeAt(p+2)<<16|tail.charCodeAt(p+3)<<24)>>>0
 }
 async function unpack(data,inflate,size,prior,total){
   const raw=atob(data),zip=new Uint8Array(raw.length);
   for(let i=0;i<raw.length;i++)zip[i]=raw.charCodeAt(i);
   const stream=new Blob([zip]).stream().pipeThrough(new DecompressionStream('gzip'));
   const buf=inflate?await inflate(stream,size,prior,total):new Uint8Array(await new Response(stream).arrayBuffer());
   let i=4,x=0,z=0;
   function read(){
     let y=0,b,n=0;
     do{b=buf[i++];y|=(b&127)<<n;n+=7}while(b>=128);
     return y
   }
   function delta(){const q=read();return (q>>>1)^-(q&1)}
   function line(hasY){
     const n=read(),pts=new Array(n);
     let y=0;
     for(let p=0;p<n;p++){
       x+=delta();z+=delta();
       if(hasY>0)y+=delta();
       pts[p]=hasY<0?[x/10,z/10,read()/2]:[x/10,z/10,y/200]
     }
     return pts
   }
   if(buf[0]!==67||buf[1]!==68||buf[2]!==82||buf[3]!==49)throw new Error('Unsupported road data');
   const length=read(),names=new TextDecoder().decode(buf.subarray(i,i+length)).split('\0');
   i+=length;
   const nr=read(),nw=read();
   const interactive=typeof StreetStart!=='undefined';
   for(let id=0;id<nr;id++){
     const flags=buf[i++],lane=buf[i++],width=read()/20,name=names[read()];
     roads.push({id:roads.length,name,kind:kinds[flags&15],lanes:lane&127,width,oneway:!!(flags&16),
       bridge:!!(flags&32),tunnel:!!(flags&64),link:!!(flags&128),pts:line(lane&128)});
     if(interactive&&(id&255)===255)await StreetStart.yieldToUI()
   }
   for(let id=0;id<nw;id++){
     const kind=channels[buf[i++]],width=read()/20,name=names[read()];
     rivers.push({id:rivers.length,name,kind,width,pts:line(-1)});
     if(interactive&&(id&31)===31)await StreetStart.yieldToUI()
   }
   if(i!==buf.length)throw new Error('Invalid road data length');
 }
 async function decode(inflate){
   const base=unpackedLength(payload),south=extension?unpackedLength(extension):0;
   await unpack(payload,inflate,base,0,base+south);
   baseRoads=roads.length;baseRivers=rivers.length;
   if(extension)await unpack(extension,inflate,south,base,base+south);
   return roads
 }
 function load(inflate){
   if(!pending)pending=decode(inflate);
   return pending
 }
 return {load,roads,rivers,xy,lonlat,get baseRoads(){return baseRoads},get baseRivers(){return baseRivers}}
})();
