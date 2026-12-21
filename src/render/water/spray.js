 let droplets=0,waveCount=0;
 const splashTable=Array.from({length:137},(_,i)=>{
    const a=i*2.399963;
    return {u:(i*.385143)%1,v:(i*.716394)%1,w:(i*.655811)%1,c:cos(a),s:sin(a)}
 });
 function atom(x,y,z,w,h,d,a,b,col){
    drops.add(trs(m1,x,y,z,w,h,d,a,b),col,7);droplets++
 }
