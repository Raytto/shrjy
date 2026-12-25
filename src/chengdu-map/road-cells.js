// Segment objects and lane numbers remain permanent. Expand only queried
// 64 m cells, including lookups made by the map and distant traffic. A
// negative chain handle marks a road embedded in the older city.
class RoadCells{
 constructor(){
   this.links=new CellChains();this.heads=new Map();this.live=new Map();
   this.limit=3072;this.next=this.limit*2
 }
 add(key,s,inside){
   const prev=this.heads.get(key)||0;
   const id=this.links.add(Math.abs(prev),s);
   this.heads.set(key,inside||prev<0?-id:id);
   // A junction may have been inspected before the next extension.
   // Keep any attached pier and plot spans, and update existing readers.
   const q=this.live.get(key);
   if(q){
     if(inside)q.embedded=true;
     cellList(q,s.k===-1?'water':'ways').push(s)
   }
 }
 get(key){
   const known=this.live.get(key);
   if(known)return known;
   const head=this.heads.get(key);
   if(!head)return;
   const q={ways:vacantCellList,water:vacantCellList,piers:vacantCellList,lots:vacantCellList};
   if(head<0)q.embedded=true;
   for(const s of this.links.list(Math.abs(head)))cellList(q,s.k===-1?'water':'ways').push(s);
   this.set(key,q);return q
 }
 set(key,q){
   if(this.live.size>=this.next)this.trim(this.limit);
   this.live.set(key,q)
 }
 trim(limit){
   this.limit=limit;
   for(const [key,q] of this.live){
     if(this.live.size<=limit)break;
     // Piers and current lots may be modified by the owner tile. Keep
     // these cells until that owner explicitly drops the last contact.
     if(!q.piers.length&&!q.lots.length)this.live.delete(key)
   }
   this.next=Math.max(limit,this.live.size)+limit
 }
}
