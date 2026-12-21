 function prepare(g){
    g.m.material=material;
    if(g.drift)return;
    g.drift=new T.BufferAttribute(new Float32Array(g.pos.array.length),3).setUsage(T.DynamicDrawUsage);
    g.g.setAttribute('drift',g.drift)
 }
