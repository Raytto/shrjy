import {sourceReader} from '../tools/sources.mjs';

export function mountain(observe=()=>{}){
  const {read}=sourceReader(new URL('../src/',import.meta.url));
  // Deliberately keep the Three.js adapter data-only. This verifies the
  // real typed arrays and joins without needing a graphics driver in CI.
  class BufferAttribute{
    constructor(array,itemSize){Object.assign(this,{array,itemSize,count:array.length/itemSize})}
    getX(i){return this.array[i*this.itemSize]}
    getY(i){return this.array[i*this.itemSize+1]}
    getZ(i){return this.array[i*this.itemSize+2]}
    setY(i,y){this.array[i*this.itemSize+1]=y}
  }
  class BufferGeometry{
    attributes={};
    setAttribute(k,v){this.attributes[k]=v}
    setIndex(v){this.index=v}
    dispose(){this.disposed=true}
  }
  const T={BufferAttribute,BufferGeometry,ShaderMaterial:class{constructor(o){Object.assign(this,o)}},
           Mesh:class{constructor(g){this.geometry=g}}};
  const code=[
    read('core.js').split(/\r?\n/).slice(3,7).join('\n'),
    read('metric.js').split(/\r?\n/).find(s=>s.startsWith('const west=')),
    read('cdterrain.js').split('const inBounds=')[0]+'return {foot,passZ,ridgeEast,ridgeNorth,ridgeSouth}})();',
    'const invU=x=>x,invV=z=>z,districts=[],meshes=[],objects=[],scene={add(m){meshes.push(m)}};',
    "const uniforms={},sampleShadow='',glnoise='',foothillBlend='',quality=1,camera={position:{x:0,z:0}};",
    'const greens=[],pillars=[],anchor=(b,type,x,y,z,w,h,d)=>{const o={type,x,y,z,w,h,d};objects.push(o);return o},form=observe,region=()=>{};',
    read('longquan.js'),
    'return {L:Longquan,camera,districts,objects,meshes,CDTerrain,random:()=>seed};'
  ].join('\n');
  return Function('T','observe',code)(T,observe)
}
