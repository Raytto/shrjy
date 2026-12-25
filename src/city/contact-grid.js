// A single slab often covers hundreds of four-metre contact cells. During
// construction, adjacent cells with the same history share one immutable
// chain. A query or edit materialises just that cell, in insertion order.
class CellChains{
 constructor(){this.pages=[];this.count=0;this.previous=null;this.parent=0}
 add(head,item){
   if(this.previous!==item||this.parent!==head){
     const offset=this.count++&8191;
     if(!offset)this.pages.push({items:new Array(8192),links:new Uint32Array(8192)});
     const p=this.pages.at(-1);
     p.items[offset]=this.previous=item;
     this.parent=head;p.links[offset]=head||0
   }
   return this.count
 }
 list(id){
   const result=[];
   do{
     const p=this.pages[(id-1)>>>13],offset=(id-1)&8191;
     result.push(p.items[offset]);id=p.links[offset]
   }while(id);
   return result.reverse()
 }
}
class ContactGrid extends Map{
 constructor(){super();this.clear()}
 clear(){
   super.clear();this.links=new CellChains();this.building=true;
   this.tag=new Uint32Array(8192);this.cache=[];this.open=new Set()
 }
 set(key,value){this.open.add(key);return super.set(key,value)}
 delete(key){this.open.delete(key);return super.delete(key)}
 seal(){this.building=false}
 append(key,item){
   const head=super.get(key);
   if(Array.isArray(head)){head.push(item);return}
   if(this.building)super.set(key,this.links.add(head,item));
   else if(head)this.get(key).push(item);
   else this.set(key,[item])
 }
 // Walking and ray queries must not gradually unpack the whole map.
 // Cache immutable chains by their handle. Edits always get a private list.
 read(key){
   const id=super.get(key);
   if(!id||Array.isArray(id))return id;
   const slot=id&8191;
   if(this.tag[slot]!==id){
     this.tag[slot]=id;this.cache[slot]=this.links.list(id)
   }
   return this.cache[slot]
 }
 get(key){
   const id=super.get(key);
   if(!id||Array.isArray(id))return id;
   const result=this.links.list(id);
   this.set(key,result);return result
 }
 // Player constructions are appended after seal(). Recycling those
 // buildings must never expand the untouched cells of the rest of town.
 *editable(){for(const key of this.open)yield [key,super.get(key)]}
 *entries(){for(const k of this.keys())yield [k,this.get(k)]}
 *values(){for(const k of this.keys())yield this.get(k)}
 [Symbol.iterator](){return this.entries()}
 forEach(fn,self){for(const [key,value] of this)fn.call(self,value,key,this)}
}
