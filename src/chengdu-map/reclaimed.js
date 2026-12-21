 // Independent prefix tables keep all previously published survey bits
 // intact. The original mask still owns fallback lots on the tile edge.
 // Server anchor extraction and the playable city use the same tile join.
 function mergeReclaimed(base){
   const extra=new Map(reclaimedTiles.map(row=>[row[0]*2048+row[1],row]));
   const result=base.map(row=>{
     const [i,j,mask,near,n]=row,key=i*2048+j,addition=extra.get(key);
     if(!addition)return row;
     extra.delete(key);
     const merged=[i,j,mask,near|addition[3],n+addition[4],''];
     const source=addition.slice();
     source.codes=reclaimedCodes;
     merged.sources=[row,source];
     return merged
   });
   if(extra.size)throw Error('Restored address outside survey coverage');
   return result
 }
