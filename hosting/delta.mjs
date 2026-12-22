// Copy unchanged ranges of a previous, already cached city script. Literal
// bytes can end in the middle of a UTF-8 character. Use base64 for these
// ranges. A leading ! (not in base64) flags exact UTF-8 round trips.
// Only byte offsets into the old file are shipped, never its retired contents.
const step = 384;
export function byteDelta(base, target) {
  const anchors = new Map(), changes = [];
  function literal(from,to){
    const range=target.subarray(from,to);
    if(range.length>=96){
      const value=range.toString('utf8');
      if(Buffer.from(value).equals(range)&&Buffer.byteLength(JSON.stringify(value))<range.length*1.3)
        return changes.push('!'+value);
    }
    changes.push(range.toString('base64'))
  }
  for (let p=0; p+16<=base.length; p+=step) {
    const key=base.toString('latin1',p,p+16);
    anchors.set(key,p);
  }
  let start=0, p=0;
  while (p+16<=target.length) {
    const q=anchors.get(target.toString('latin1',p,p+16));
    if (q==null) { p++; continue; }
    let head=0, tail=16;
    while (p-head>start && q-head>0 && base[q-head-1]===target[p-head-1]) head++;
    while (p+tail<target.length && q+tail<base.length && base[q+tail]===target[p+tail]) tail++;
    if (head+tail<32) { p++; continue; }
    if (p-head>start) literal(start,p-head);
    changes.push([q-head,head+tail]);
    start=p+=tail;
  }
  if (start<target.length) literal(start,target.length);
  return Buffer.from(JSON.stringify(changes));
}
