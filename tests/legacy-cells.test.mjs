// Exact client geometry routines with a CPU substitute for matrix uploads.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {readFileSync} from 'node:fs';
import {sourceReader} from '../tools/sources.mjs';

function fixture(){
 const root=new URL('../',import.meta.url),{read}=sourceReader(new URL('src/',root));
 const vm={AbortController,console};
 runInNewContext(readFileSync(new URL('vendor/three.min.js',root),'utf8')+';this.pkg=T',vm);
 const T=vm.pkg,V=(...a)=>new T.Vector3(...a),M=()=>new T.Matrix4();
 const B=()=>{
   const rows=new Map(),attributes=new Map(),returned=[];
   return {rows,returned,cap:3e4,
     a:{getY:k=>attributes.get(k)[1],getZ:k=>attributes.get(k)[2],getW:k=>attributes.get(k)[3]},
     mesh:{count:0,setMatrixAt:(k,m)=>rows.set(k,m.clone())},
     add(m,c,t,u,v,ao){const k=returned.pop()??this.mesh.count++;attributes.set(k,[t,u,v,ao]);rows.set(k,m.clone());return k},
     release(k){assert.ok(rows.delete(k),'slot released twice');attributes.delete(k);returned.push(k)}
   }
 };
 const stat=B();
 const shared=read('rubbleNet.js'),scope={
   ...Object.fromEntries(Object.getOwnPropertyNames(Math).map(k=>[k,Math[k]])),stat,street:B(),V,M,T,m1:M(),HPI:Math.PI/2,
   hitTypes:{wall:1,core:2},clamp:(a,l=0,h=1)=>Math.max(l,Math.min(h,a)),
   trs:(m,x,y,z,w,h,d,a=0,p=0,r=0)=>m.makeRotationFromEuler(new T.Euler(p,a,r,'YXZ')).scale(V(w,h,d)).setPosition(x,y,z),
   SourceCut:{substance:()=> 'glass'},network:true,panels:new Map(),roots:new WeakMap()
 };
 const extract=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)+a.length));
 const api=runInNewContext([
   read('city.js').split('function* sealCustomPanels')[0],read('members.js'),read('facades.js'),
   readFileSync(new URL('src/destruction/raycast.js',root),'utf8').split('function scanRay')[0],
   extract(shared,'function split(root','function code('),
   extract(shared,'function reunite(','function pavement('),
   extract(shared,'function restore(o)','function moveAside('),
   'const RubbleNet={active:true,split};({piece,form,anchor,Members,volumeBands,chipPanel,reunite,grid,parts,panels})'
 ].join('\n'),scope);
 return {...api,stat,V}
}

test('X/Y/Z subdivisions stay within the 64 registered cell addresses',()=>{
 const {volumeBands}=fixture();
 for(const x of [.1,1,1.3,2,4,8,12,90])for(const y of [.48,1.3,3.2,4,9,30])for(const z of [1.25,3,7,22,36,90]){
   const [a,b,c]=volumeBands(x,y,z);
   assert.ok(a>0&&b>0&&c>0&&a<=8&&b<=8&&c<=8&&a*b*c<=64);
   if(x>2.2)assert(a>=2);if(y>2.2)assert(b>=2);if(z>2.2)assert(c>=2)
 }
});

test('old masks, reversed side returns and thick glazing restore exact slots, volume and collision grid',()=>{
 const {V,piece,form,Members,chipPanel,reunite,grid,parts,stat}=fixture();
 const data=[
   ['wall',7.25,4,.48],['wall',.34,3.7,4.33],['floor',13,.25,8],
   ['wall',17.5,3.7,21],['wall',40,8,62],['core',49.75,5.36,2.8],
   ['wallInner',4.7,2.76,.18],['lintel',29.8,.38,.37]
 ];
 let sequence=0;
 const entries=()=>[...grid.values()].reduce((a,v)=>a+v.length,0);
 const vol=m=>Math.abs(m.determinant());
 for(const [kind,w,h,d] of data)for(const angle of [0,.505,1.57,2.8,-2.313]){
   const b={all:[],levels:1},x=sequence++*86,y=4,z=-100;
   const o=piece(b,kind,x,y,z,w,h,d,0xdddddd,4,0,angle);
   if(d>2&&w>2&&h>1){
     const c=Math.cos(angle),s=Math.sin(angle);
     form(o,x-s*(d*.5+.06),y,z-c*(d*.5+.06),w*.97,2,.14,0xabbcc1,6,angle);
     form(o,x+c*(w*.5+.11),y,z-s*(w*.5+.11),.17,2,d-.16,0xe8e2df,4,angle)
   }
   Members.register(o);
   const slots=stat.rows.size,size=parts.length,count=entries(),base=o.draw.map(a=>a.m.clone());
   const original=base.reduce((n,r)=>n+vol(r),0);
   const q=V(.314,.214,-.49).applyMatrix4(base[0]);
   let code;
   for(let repeat=0;repeat<12;repeat++){
     const view={replay:repeat>0},hit=chipPanel(o,q,view,{});
     assert.notEqual(hit,o);
     assert(view.cells.length>1&&view.cells.length<=64);
     if(kind==='wall'&&d<1.2)assert.equal(view.cells.length,15);
     if(kind==='floor')assert.equal(view.cells.length,24);
     if(code===undefined)code=view.cells.indexOf(hit);
     assert.equal(view.cells.indexOf(hit),code);
     assert(view.cells.every(a=>a.solid&&a.partial));
     const sum=view.cells.flatMap(a=>a.draw).reduce((t,r)=>t+vol(r.m),0);
     assert.ok(Math.abs(sum-original)<.00001,[kind,w,h,d,original,sum].join(' '));
     if(kind==='wall'||kind==='core'){
       const weight=view.cells.reduce((n,r)=>n+r.weight,0);
       assert(Math.abs(weight-(kind==='core'?2:1))<.00001)
     }
     reunite([o]);
     assert.equal(views(o),base.length);
     assert.ok(o.draw.every((r,i)=>stat.rows.get(r.k).equals(base[i])));
     assert.equal(b.all.length,1);assert.equal(parts.length,size);assert.equal(entries(),count);assert.equal(stat.rows.size,slots)
   }
 }
 function views(o){return o.dead?0:o.draw.length}
});

test('out-of-order repairs preserve other cut cells and service boundaries',()=>{
 const {V,piece,chipPanel,reunite,grid,parts,panels,stat}=fixture();
 const b={all:[],levels:2},make=i=>piece(b,'wall',i*8,1.8,2,6,3.6,.42,0x345678,4);
 const [first,second,third,rail,stair]=Array.from({length:5},(_,i)=>make(i));
 rail.footRails=[stair];stair.openingParent=rail;
 for(const o of [rail,stair])assert.equal(chipPanel(o,V(o.x,o.y,o.z),null,{}),o);
 const hit=o=>chipPanel(o,V(o.x,o.y,o.z),null,{});
 const a=hit(first),q=hit(second),c=hit(third),untouched=make(9);
 reunite([second]);
 assert.equal(panels.size,2);assert(parts.includes(a)&&parts.includes(c)&&!parts.includes(q));
 assert([...grid.values()].every(list=>!list.includes(q)));
 assert.equal(parts.at(-1),untouched);
 reunite([third,first]);
 assert.equal(stat.rows.size,6);assert.equal(panels.size,0);assert.equal(parts.length,6);
 assert(parts.every((o,i)=>o===b.all[i]&&!o.dead))
});

test('a bumper contacting a wide attached trim carries off a local patch with its wall',()=>{
 const {piece,form,V,chipPanel,reunite,Members}=fixture();
 for(const kind of ['clinic','workshop']){
   const b={all:[],levels:1,kind};
   const [w,d]=kind==='clinic'?[17.5,21]:[9.42,.222];
   const o=piece(b,'wall',0,1.91,0,w,3.82,d,0xeeeeee,4);
   form(o,0,1.1,d*.5+.04,w-.1,.34,.08,0x7acbe1,kind==='clinic'?6:5);
   Members.register(o);
   const point=V(.1,1.1,d*.5+.08);
   assert.equal(Members.detach(o,point),o);
   const view={},hit=chipPanel(o,point,view);
   assert.notEqual(hit,o);assert.ok(hit.draw.some(r=>r.panelBand));
   assert.ok(view.cells.some(c=>c!==hit&&c.draw.some(r=>r.panelBand)));
   reunite([o]);assert.equal(o.draw.length,2)
 }
});

test('reflective strips keep their original UVs beside a cut, including uneven end cells',()=>{
 const {piece,form,V,chipPanel,reunite,Members,stat}=fixture();
 const decode=value=>{
   const v=-Math.fround(value)-1;
   assert.ok(value< -1&&Number.isInteger(v));
   return [Math.floor(v/4096)/4095,(v%4096)/4095]
 };
 for(const angle of [0,.323,-2])for(const attached of [true,false]){
   const b={all:[],levels:1},tint=0x72aabe;
   const o=piece(b,'wall',0,6,0,17.5,3.7,attached?21:.15,tint,attached?4:6,0,angle);
   if(attached){
     const c=Math.cos(angle),s=Math.sin(angle);
     form(o,1.25*c-10.57*s,6.06,-1.25*s-10.57*c,12.67,2.55,.135,tint,6,angle)
   }
   Members.register(o);
   const ref=o.draw.at(-1),inv=ref.m.clone().invert(),view={};
   assert.equal(stat.a.getY(ref.k),1);
   chipPanel(o,V(0,6,0),view,{});
   const panes=view.cells.flatMap(c=>c.draw.filter(r=>r.t===6));
   assert.ok(panes.length>=4);
   let area=0;
   for(const row of panes){
     const m=inv.clone().multiply(row.m).elements;
     const u=decode(stat.a.getY(row.k)),v=decode(stat.a.getZ(row.k));
     for(const i of [0,1]){
       assert.ok(Math.abs(u[i]-(.5+m[12]+m[0]*(i-.5)))<=.501/4095);
       assert.ok(Math.abs(v[i]-(.5+m[13]+m[5]*(i-.5)))<=.501/4095)
     }
     area+=(u[1]-u[0])*(v[1]-v[0])
   }
   assert.ok(Math.abs(area-1)<1e-6);
   reunite([o]);assert.equal(stat.a.getY(ref.k),1);assert.equal(stat.a.getZ(ref.k),1)
 }
});

test('borrowed glass slots return to the same owners on every network repair',()=>{
 const {anchor,V,Members,reunite,chipPanel,panels,form,grid,stat}=fixture();
 const b={all:[]},o=anchor(b,'wall',0,2,0,2.4,3,.044,0x89bed2);
 const glass=[-.6,.6].map(x=>Members.glass({o,x,y:2,z:0,w:1.19,h:3,a:0}));
 form(o,0,2,.03,.05,3,.12,0x9a9ba0,4);
 Members.register(o);
 const entries=()=>[...grid.values()].reduce((a,v)=>a+v.length,0);
 const initial=entries();
 for(let k=0;k<80;k++){
   const c=chipPanel(o,V(.55,2,0),null,{});
   assert.equal(panels.get(o).cells.length,3);
   assert.equal(c,glass[1].o);assert.notEqual(c,glass[0].o);assert.equal(c.draw[0].film,glass[1]);
   reunite([o]);assert.equal(stat.rows.size,1);assert(!o.dead);assert.equal(entries(),initial);
   assert.equal(glass[0].o,o);assert.equal(glass[1].o,o)
 }
});
