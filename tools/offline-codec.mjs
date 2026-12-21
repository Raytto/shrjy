// Plain ASCII safe inside single-quoted inline JS. Four bytes make five
// characters. No HTML delimiters, slashes, escapes or quote characters.
export const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!#%()*+,-.:;=?@[]^_{|}~';
export function encodeCity(data){
 const out=Buffer.allocUnsafe(Math.ceil(data.length/4)*5);
 for(let i=0,j=0;i<data.length;i+=4,j+=5){
   let v=data[i]*16777216+(data[i+1]<<16)+(data[i+2]<<8)+(data[i+3]|0);
   for(let k=4;k>=0;k--){out[j+k]=alphabet.charCodeAt(v%85);v=Math.floor(v/85)}
 }
 return out.toString('ascii')
}

// The same decoder runs during the build check and in the offline page.
// Include the compressed byte length so an incomplete group can't add zeros.
export function decodeCity(text,n,alphabet){
 if(!Number.isSafeInteger(n)||n<0||Math.ceil(n/4)*5!==text.length)throw Error('Invalid stream size');
 const values=new Int16Array(128).fill(-1),bytes=new Uint8Array(n);
 for(let i=0;i<85;i++)values[alphabet.charCodeAt(i)]=i;
 for(let i=0,j=0;i<text.length;i+=5,j+=4){
   let v=0;
   for(let k=0;k<5;k++){
     const d=values[text.charCodeAt(i+k)];
     if(!(d>=0))throw Error('Invalid stream character');
     v=v*85+d
   }
   if(v>4294967295)throw Error('Invalid stream group');
   bytes[j]=v>>>24;bytes[j+1]=v>>>16;bytes[j+2]=v>>>8;bytes[j+3]=v
 }
 return bytes
}
