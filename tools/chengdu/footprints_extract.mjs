// This is a data export, not a game build. It works without rendering or
// loading CDData, network calls, or access to the original field extracts.
import {Script} from 'node:vm';
import {readFileSync,createWriteStream} from 'node:fs';
import {once} from 'node:events';
import {gunzipSync} from 'node:zlib';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const local=name=>readFileSync(new URL('../../src/chengdu-map/'+name+'.js',import.meta.url),'utf8');
const cli=process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url);
const includeRestored=cli&&process.argv[2]==='--all';
let payload=cli&&!includeRestored&&process.argv[3]?readFileSync(process.argv[2],'utf8'):local('footprints-data');
if(payload.includes('/*chengdu-gzip-1*/')){
  const packed=/const bytes=atob\('([A-Za-z0-9+/=]+)'\)/.exec(payload)?.[1];
  if(!packed)throw Error('Game stream missing');
  payload=gunzipSync(Buffer.from(packed,'base64'),{maxOutputLength:64<<20}).toString('utf8')
}
function table(label){
  const marker='const '+label+'=';
  const start=payload.indexOf(marker);
  if(start===-1)throw Error('Missing '+label);
  return JSON.parse(payload.slice(start+marker.length,payload.indexOf(';',start)))
}
export const models=payload.includes('const footprintModels=')?table('footprintModels'):[];
export const credits=payload.includes('const footprintCredits=')?table('footprintCredits'):
  '© OpenStreetMap contributors, Overture Maps, Shi et al. (2023), doi:10.5281/zenodo.8174931 (CC BY 4.0). '+
  'Modified polygons and game height estimates. Model estimates adapted from CMAB by Yecheng Zhang, Huimin Zhao '+
  'and Ying Long (doi:10.6084/m9.figshare.27992417.v2) and CNBH-10 m by Wanben Wu (doi:10.5281/zenodo.7923866), both CC BY 4.0.';
const footprintCodes=table('footprintCodes');
export const tiles=table('footprintTiles');
export const shade=payload.includes('const footprintShade=')?table('footprintShade'):[];
for(const tree of footprintCodes){
  if(!Array.isArray(tree)||tree.length%2||!tree.length)throw Error('Invalid prefix table');
  for(let i=0;i<tree.length;i++)if(!Number.isInteger(tree[i])||
    tree[i]>=0&&(tree[i]<=i||tree[i]>=tree.length||tree[i]%2))throw Error('Invalid prefix offset')
}
for(const row of tiles){
  if(!Array.isArray(row)||row.length!==6||!Number.isInteger(row[4])||row[4]<0||row[4]>1600||
    typeof row[5]!=='string'||row[5].length<row[4])throw Error('Invalid tile')
}
export const survey=new Script(local('footprints')+'\nSurvey').runInNewContext({atob,footprintCodes});

export function eachBuilding(f){
  for(const row of tiles)survey.decode(row,f)
}

export function asFeature(b){
  const coordinates=b.outline().map(loop=>[...loop,loop[0]].map(([x,z])=>
    [+(104.073+x/95540).toFixed(9),+(30.5425-z/109600).toFixed(9)]).reverse());
  return {type:'Feature',id:b.key,geometry:{type:'Polygon',coordinates},properties:{
    x:b.x,z:b.z,height_game_m:b.h,storeys_game:b.levels,
    shape_source:b.origin===1?'CMAB':b.origin===2?'CBMF':b.source===3?'Overture / Shi et al. 2023':'OpenStreetMap',
    height_basis:b.model?'estimated / '+models[b.model-1]:['height tag','level tag','estimated','estimated'][b.source],
    construction:b.variant===8,facade:b.style
  }}
}
async function extract(path,rows){
  const out=createWriteStream(path,{encoding:'utf8',flags:'wx'});
  out.write('{"type":"FeatureCollection","license":"ODbL-1.0","attribution":'+JSON.stringify(credits)+',"features":[\n');
  let count=0;
  for(const row of rows){
    const lines=[];
    survey.decode(row,b=>lines.push((count++?',':'')+JSON.stringify(asFeature(b))+'\n'));
    if(lines.length&&!out.write(lines.join('')))await once(out,'drain')
  }
  out.end(']}\n');
  await once(out,'finish');
  console.log(count,'features',path)
}
if(cli){
  if(!process.argv[2]||includeRestored&&!process.argv[3])throw Error('Provide an unused path for the GeoJSON export');
  const rows=includeRestored?(await import('./reclaimed.mjs')).citySurveyRows(tiles):tiles;
  await extract(process.argv[3]||process.argv[2],rows)
}
