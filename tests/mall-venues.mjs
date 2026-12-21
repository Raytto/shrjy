// Compile the same retail tenant hooks as the selected game target.
// This only supplies geometry to the normal map generator, no world loop.
import {readFileSync} from 'node:fs';
export function mallVenues(read){
 const order=readFileSync(new URL('../src/order.txt',import.meta.url),'utf8').trim().split(/\s+/);
 return ['gym','danceHall'].filter(name=>order.includes(name)).map(name=>read(name+'.js')+'\n;\n').join('')
}
