// Use the game's own merger for every online parcel index and audit.
import {readFileSync} from 'node:fs';
import {Script} from 'node:vm';

const local=name=>readFileSync(new URL('../../src/chengdu-map/'+name+'.js',import.meta.url),'utf8');
const compiled=new Script(['reclaimed-data','west-buildings-data','pidu-buildings-data','reclaimed'].map(local).join('\n')+
  '\n({mergeReclaimed,reclaimedTiles,reclaimedShade,reclaimedCodes,citySurveyRows,westBuildingTiles,westBuildingShade,piduBuildingTiles,piduShade})').runInNewContext({});
export const {mergeReclaimed,reclaimedTiles,reclaimedShade,reclaimedCodes,citySurveyRows,westBuildingTiles,westBuildingShade,piduBuildingTiles,piduShade}=compiled;
