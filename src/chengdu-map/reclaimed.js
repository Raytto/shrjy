 // Independent prefix tables keep all previously published survey bits
 // intact. The original mask still owns fallback lots on the tile edge.
 // Server anchor extraction and the playable city use the same tile join.
 function mergeReclaimed(base,additionTiles=reclaimedTiles,codes=reclaimedCodes){
   const extra=new Map(additionTiles.map(row=>[row[0]*2048+row[1],row]));
   const result=base.map(row=>{
     const [i,j,mask,near,n]=row,key=i*2048+j,addition=extra.get(key);
     if(!addition)return row;
     extra.delete(key);
     const merged=[i,j,mask,near|addition[3],n+addition[4],''];
     const source=addition.slice();
     source.codes=codes;
     if(additionTiles===westBuildingTiles)source.postSurvey=true;
     merged.sources=row.sources?[...row.sources,source]:[row,source];
     return merged
   });
   if(extra.size)throw Error('Restored address outside survey coverage');
   return result
 }
 function citySurveyRows(base){
   const rows=mergeReclaimed(mergeReclaimed(base),westBuildingTiles,westBuildingCodes);
   // Pidu adds cells beyond the old bounds. Its masks include the old
   // bits at the seam. Keep empty neighbours for cross-tile ray tests.
   const index=new Map(rows.map((row,k)=>[row[0]*2048+row[1],k]));
   for(const row of piduBuildingTiles){
     const [i,j,mask,near,n]=row,slot=index.get(i*2048+j),old=rows[slot];
     const merged=[i,j,mask||old?.[2]||0,near|(old?.[3]||0),n+(old?.[4]||0),''];
     const src=row.slice();
     src.codes=piduBuildingCodes;src.postSurvey=src.pidu=true;
     merged.sources=old?[...(old.sources||[old]),src]:[src];
     if(old)rows[slot]=merged;else rows.push(merged)
   }
   return rows
 }
