// A motion sample is independently decodable from the object's immutable
// appearance. No chain of deltas, so losing a datagram cannot leave, e.g.,
// a vehicle with a permanently stuck brake or a person waving forever.
export function motionCodec(){
 const keep=(r,i)=>i===5||(r[0][0]==='c'?i>=6&&i<=8:
   i>=14&&i<=19||r[5]===1&&i>=22);
 function compatible(a,b){
   if(!a||!b||a[0]!==b[0]||a.length!==b.length)return false;
   for(let i=1;i<a.length;i++)if(keep(a,i)&&a[i]!==b[i])return false;
   return true
 }
 function pack(entry){
   const [k,e,r]=entry,v=[k,e,r[0],0];
   for(let i=1;i<r.length;i++){
     if(keep(r,i)||!r[i])continue;
     v[3]|=1<<i;v.push(r[i])
   }
   return v
 }
 function read(v,r){
   if(!Array.isArray(v)||v.length<4||v.length>30||!r||r[0]!==v[2])return null;
   const mask=v[3];
   if(!Number.isInteger(mask)||mask<0||mask&1||mask>=(1<<r.length))return null;
   const out=[r[0]];
   let offset=4;
   for(let i=1;i<r.length;i++){
     if(keep(r,i)){
       if(mask&(1<<i))return null;
       out.push(r[i])
     }else if(mask&(1<<i)){
       const n=v[offset++];
       if(!Number.isFinite(n)||Math.abs(n)>=1e10)return null;
       out.push(n)
     }else out.push(0)
   }
   return offset===v.length?[v[0],v[1],out]:null
 }
 // WSS downlink v2 can reuse an ID prefix and equal fields from the
 // previous row in THIS packet only. No dependency on delivery order or
 // a previous frame. Uplink, RTC and legacy clients retain their formats.
 const scratch=new Uint8Array(16384),max=2**49;
 const uid=/^[nc][\w.-]{1,39}$/;
 // Both room frame types already round positions and vehicle stats to
 // hundredths. A value that cannot be reproduced exactly stays on JSON.
 // Even IDs such as 12 and "12" must retain their original types.
 function writeFrame(m,put){
   const player=m.t==='frame';
   function name(v){
     if(typeof v!=='string')return Number.isSafeInteger(v)&&put(v*2);
     if(!v.length||v.length>40||!put(v.length*2+1))return false;
     for(let i=0;i<v.length;i++){
       const code=v.charCodeAt(i);
       if(code<32||code>126||!put(code))return false
     }
     return true
   }
   if(player&&(!put(m.n)||!put(m.at)))return false;
   for(const r of m.list){
     if(!Array.isArray(r)||r.length!==(player?11:10))return false;
     if(player?r[0]>=60||!put(r[0]):!name(r[0]))return false;
     for(let i=1;i<=(player?4:7);i++){
       const n=Math.round(r[i]*100);
       if(n/100!==r[i]||!put(n<0?-2*n-1:2*n))return false
     }
     if(player){
       if(!put(r[5]))return false;
       const ride=r[6];
       if(ride===0)put(0);
       else if(!Array.isArray(ride)||ride.length!==3||!ride[0]||!name(ride[0])||!put(ride[1])||!put(ride[2]))return false;
       if(!name(r[7]))return false
     }
     for(let i=8;i<r.length;i++)if(!put(r[i]))return false
   }
   return true
 }
 function readFrame(player,count,get){
   let valid=true;
   function number(){
     const n=get();if(n<0)valid=false;
     return n
   }
   function name(){
     const n=number();
     if(!(n&1))return n/2;
     const len=(n-1)/2;
     if(len<1||len>40){valid=false;return 0}
     let s='';
     for(let i=0;i<len;i++){
       const code=number();
       if(code<32||code>126){valid=false;return 0}
       s+=String.fromCharCode(code)
     }
     return s
   }
   const list=[],msg=player?{t:'frame',n:number(),at:number(),list}:{t:'motor.frame',list};
   for(let j=0;j<count;j++){
     const r=[player?number():name()];
     if(player&&r[0]>=60)return null;
     for(let i=1;i<=(player?4:7);i++){
       const n=number();
       r.push((n&1?-(n+1)/2:n/2)/100)
     }
     if(player){
       const hp=number(),id=name();
       r.push(hp,id===0?0:[id,number(),number()],name(),number())
     }
     r.push(number(),number());
     if(!valid)return null;
     list.push(r)
   }
   return msg
 }
 function packet(m,version=1){
   let pos=0;
   function put(n){
     if(!Number.isSafeInteger(n)||n<0||n>=max)return false;
     while(n>=128){scratch[pos++]=128|(n&127);n=Math.floor(n/128)}
     scratch[pos++]=n;return true
   }
   if(version===2&&(m.t==='frame'||m.t==='motor.frame')){
     const player=m.t==='frame';
     if(!Array.isArray(m.list)||!m.list.length||m.list.length>(player?60:72))return null;
     scratch[pos++]=player?148:149;scratch[pos++]=m.list.length;
     return writeFrame(m,put)?scratch.slice(0,pos):null
   }
   const push=m.t==='zone.push',rows=m.d;
   const dense=!push&&version===2;
   if(push?m.packed!==1:m.t!=='zone.rows'||m.initial||m.gone?.length)return null;
   // Push uses this field as either the WSS delivery mask or a peer's
   // datagram sequence. In the other direction it is a zero-based slot.
   if(push?m.fast>=2**31:m.source>=60)return null;
   if(!rows?.length||rows.length>45||m.seq<1)return null;
   // Keep narrow payloads byte-identical. Only high-slot recipients
   // require a second 30-bit acknowledgement word.
   const high=push&&m.fastHi;
   if(high&&high>=2**30)return null;
   scratch[pos++]=high?150:push?145:dense?147:146;
   scratch[pos++]=rows.length;
   if(!put(m.seq)||!(push?put(m.fast??0):put(m.source)&&put(m.head)))return null;
   if(high&&!put(high))return null;
   let key=null,lease=null,prev;
   for(const v of rows){
     if(v.length<4||v.length>30||typeof v[2]!=='string'||!uid.test(v[2]))return null;
     const k=v[0],e=v[1],id=v[2],same=k===key&&e===lease;
     const repeat=dense&&prev&&prev[3]===v[3]&&prev.length===v.length;
     scratch[pos++]=(id.length<<1)|+same|(repeat?128:0);
     if(!same){
       if(!Number.isInteger(k)||!put(k<0?-2*k-1:2*k)||!put(e))return null;
       key=k;lease=e
     }
     let prefix=0;
     if(dense){
       while(prev&&prefix<id.length&&id[prefix]===prev[2][prefix])prefix++;
       scratch[pos++]=prefix
     }
     for(let i=prefix;i<id.length;i++)scratch[pos++]=id.charCodeAt(i);
     // With the same field mask, one bit per packed value marks changes.
     let bits=v[3];
     if(repeat){
       bits=0;
       for(let i=4;i<v.length;i++)if(v[i]!==prev[i])bits|=1<<(i-4)
     }
     if(!put(bits))return null;
     for(let i=4;i<v.length;i++){
       if(repeat&&!(bits&(1<<(i-4))))continue;
       const n=v[i],fraction=!Number.isInteger(n);
       const x=fraction?Math.round(n*1000):n;
       if(fraction&&x/1000!==n||!put((x<0?-2*x-1:2*x)*2+Number(fraction)))return null
     }
     prev=v
   }
   return scratch.slice(0,pos)
 }
 function readPacket(raw){
   const a=raw instanceof Uint8Array?raw:raw instanceof ArrayBuffer?new Uint8Array(raw):null;
   if(!a||a.length<6||a.length>16384||a[0]<145||a[0]>150||a[1]<1||a[1]>(a[0]===148?60:a[0]===149?72:45))return null;
   const push=a[0]===145||a[0]===150,dense=a[0]===147,d=[];
   let pos=2;
   function get(){
     let out=0,mult=1;
     for(let j=0;j<7&&pos<a.length;j++){
       const x=a[pos++];out+=mult*(x&127);
       if(x<128)return x||!j?out:-1;
       mult*=128
     }
     return -1
   }
   if(a[0]===148||a[0]===149){
     const msg=readFrame(a[0]===148,a[1],get);
     return pos===a.length?msg:null
   }
   const seq=get(),arg=get(),head=push?0:get(),hi=a[0]===150?get():0;
   if(hi<0||hi>=2**30)return null;
   if(seq<1||arg<0||arg>=2**31||head<0||!push&&arg>=60)return null;
   let k,e;
   for(let j=0;j<a[1];j++){
     const word=a[pos++],len=(word>>1)&63,repeat=!!(word&128),prev=d[j-1];
     if(len<2||len>40||repeat&&(!dense||!prev))return null;
     if(!(word&1)){
       const code=get();e=get();
       if(code<0||code>100000||e<1)return null;
       k=code&1?-(code+1)/2:code/2
     }else if(!j)return null;
     const prefix=dense?a[pos++]:0;
     if(prefix>len||prefix>(prev?.[2].length||0)||pos+len-prefix>=a.length)return null;
     let id=prefix?prev[2].slice(0,prefix):'';
     for(let i=prefix;i<len;i++)id+=String.fromCharCode(a[pos++]);
     const fields=get(),mask=repeat?prev[3]:fields;
     if(!uid.test(id)||fields<0||mask&1||mask>=1<<27||repeat&&fields>=1<<(prev.length-4))return null;
     const row=[k,e,id,mask];
     for(let bits=mask;bits;bits&=bits-1){
       if(repeat&&!(fields&(1<<(row.length-4)))){row.push(prev[row.length]);continue}
       const v=get();
       if(v<0)return null;
       const x=Math.floor(v/4),value=v&2?-x-1:x;
       row.push(v&1?value/1000:value)
     }
     d.push(row)
   }
   if(pos!==a.length)return null;
   return push?{t:'zone.push',seq,fast:arg,...(hi?{fastHi:hi}:{}),packed:1,d}:
     {t:'zone.rows',seq,source:arg,head,initial:false,gone:[],d}
 }
 return Object.freeze({compatible,pack,read,packet,readPacket,rowsVersion:2})
}
