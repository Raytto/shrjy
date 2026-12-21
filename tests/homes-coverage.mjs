// The road fixture omits the heavy landmark renderer. Exercise the actual
// live replacement function, including campus and market extensions, while
// collecting the suppressed addresses for a second saved-world audit.
import {sourceReader} from '../tools/sources.mjs';
import {runInNewContext} from 'node:vm';
export function coverage(R){
 const {read}=sourceReader(new URL('../src/',import.meta.url));
 const shouldHide=runInNewContext(read('cdplaces.js')+';CDPlaces.schools.replaced',{console});
 const omitted=new Set();
 R.qa.CDPlaces.schools={replaced:key=>{
   if(!shouldHide(key))return false;
   omitted.add(key);return true
 }};
 return omitted
}
