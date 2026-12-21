// A build-time include stays at the call site's lexical depth. Parts are
// complete declarations/statements or CSS rules, never separate web requests.
import { readFileSync, realpathSync } from 'node:fs';
import { extname, relative, resolve, isAbsolute } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gearCatalog,emptyPackSize,guns,vests } from '../hosting/online/gear-catalog.mjs';
import { characterFields } from '../hosting/online/character.mjs';
import { sceneDamage } from '../hosting/online/scene-damage.mjs';
import { foodMenu } from '../hosting/online/river-menu.mjs';
import { stallCatalog } from '../hosting/online/chengdu-checkout.mjs';
import hospitals from '../hosting/online/hospitals.mjs';
import motorStops from '../hosting/online/motor-stops.mjs';
import {parkWater} from '../hosting/online/parkboats.mjs';
import { driverStops } from '../hosting/online/driver-stops.mjs';
import { catalog as wheels, taxiKinds, skipFee, fare, repairFee, refill } from '../hosting/online/motor-market.mjs';
import { partsFor, finishes, fitParts, partBill } from '../hosting/online/motor-tuning.mjs';
import { front, approach, bay, waypoints } from '../hosting/online/workshop-bays.mjs';
import { beachRules } from '../hosting/online/beach-rules.mjs';
import { racketRules } from '../hosting/online/racket-rules.mjs';
import { saturdayRules } from '../hosting/online/saturday-rules.mjs';
import { campusField } from '../hosting/online/campus-field.mjs';
import { campusRays } from '../hosting/online/campus-cs-rays.mjs';
import {bumperRules} from '../hosting/online/bumper-rules.mjs';
import {maltSites} from '../hosting/online/malt-sites.mjs';
import { racePace } from '../hosting/online/activity-pace.mjs';
import { regattaTracks } from '../hosting/online/regatta-tracks.mjs';
import { regattaRules } from '../hosting/online/regatta-rules.mjs';

const root = new URL('../src/', import.meta.url);
const directive = /^[ \t]*\/\*[ \t]*@include\b[^\r\n]*(?:\r?\n|$)/gm;
const partPath = /^\/\* @include ((?:[a-zA-Z][\w-]*\/)+[a-zA-Z][\w-]*\.(?:js|css)) \*\/$/;

// Each build (and the independent test harness) gets its own file registry.
// The optional visitor lets tools trace a packed line back to the editor.
export function sourceReader(base, visit) {
  const dir = realpathSync(fileURLToPath(base));
  const files = new Map();
  function load(file, owner) {
    if (files.has(file)) {
      throw new Error(file + ' included twice by ' + files.get(file) + ' and ' + owner);
    }
    const path = realpathSync(resolve(dir, file));
    const rel = relative(dir, path);
    if (isAbsolute(rel) || rel.replaceAll('\\', '/') !== file) {
      throw new Error('Unexpected source path or case in ' + owner + ': ' + file);
    }
    files.set(file, owner);
    return readFileSync(path, 'utf8');
  }

  function read(entry) {
    if (!/^[a-zA-Z][\w-]*\.(?:js|css)$/.test(entry)) throw new Error('Invalid entry: ' + entry);
    const input = load(entry, entry);
    let start = 0;
    const output = [];
    function add(file, offset, text) {
      if (!text) return;
      if (visit) visit({ entry, file, line: input.slice(0, offset).split('\n').length, text });
      output.push(text);
    }
    for (const match of input.matchAll(directive)) {
      const file = partPath.exec(match[0].trim())?.[1];
      if (!file || extname(file) !== extname(entry)) {
        throw new Error('Invalid include in ' + entry + ': ' + match[0].trim());
      }
      const part = load(file, entry);
      if (part.search(directive) >= 0) throw new Error('Nested include in ' + file + ' is not supported');
      const eol = match[0].endsWith('\r\n') ? '\r\n' : '\n';
      // Git stores new parts with LF. Older entries can require CRLF bytes.
      // Follow the anchor line even if the editor changed the part's endings.
      const body = part.replace(/\r?\n/g, eol);
      add(entry, start, input.slice(start, match.index));
      add(file, 0, body.endsWith('\n') ? body : body + eol);
      start = match.index + match[0].length;
    }
    add(entry, start, input.slice(start));
    return output.join('');
  }
  return { read, files };
}

export function gameSources(visit) {
  const names = readFileSync(new URL('order.txt', root), 'utf8').trim().split(/\s+/);
  if (new Set(names).size !== names.length || names.some(key => !/^[a-zA-Z][a-zA-Z_0-9]*$/.test(key))) {
    throw new Error('Invalid or duplicated source name in src/order.txt');
  }
  const { read, files } = sourceReader(root, visit);
  const styles = ['styles.css', 'new.css'].map(read).join('\n');
  // Drop leading JS indentation at build time only. Keep every newline for
  // stack traces and preserve template strings, shaders and continued literals.
  let template = false, continued = false;
  const body = names.map(name => read(name + '.js')).join('\n').split('\n').map(line => {
    const text = template || continued ? line : line.replace(/^[ \t]+/, '');
    if (line.includes('`') && !/^\s*\/\//.test(line)) {
      const ticks = line.replace(/\\./g, '').split('`').length-1;
      if (ticks % 2) template = !template;
    }
    continued = /\\\r?$/.test(line);
    return text;
  }).join('\n');
  // Bake only the public catalogs into the offline and hosted games. Keep
  // source line numbers, and never import a server runtime into the client.
  const characters='/*@character-fields*/{}';
  if(body.split(characters).length!==2)throw Error('Expected one public appearance catalog');
  const scene='/*@scene-damage*/{}';
  if(body.split(scene).length!==2)throw Error('Expected one scene damage table');
  const token='/*@river-menu*/[]';
  const carts='/*@chengdu-stalls*/{}';
  if(body.split(carts).length!==2)throw Error('Expected one lane vendor catalog');
  if(body.split(token).length!==2)throw Error('Expected one riverside menu slot');
  const gear='/*@gear-catalog*/{}';
  if(body.split(gear).length!==2)throw Error('Expected one wardrobe catalog slot');
  const services='/*@avenue-services*/{}';
  if(body.split(services).length!==2)throw Error('Expected one avenue service map');
  const publicSites={clinics:hospitals,bays:motorStops.filter(q=>q.bay)};
  // Solo uses the same public model prices, installation menus and driveway
  // geometry. Do not include any room objects, accounts or network actions.
  const soloCars=wheels.filter(s=>!s.flight);
  const motor={catalog:soloCars,books:Object.fromEntries(soloCars.map(s=>[s.style,partsFor(s.style,true)])),
    finishes,skipFee,taxiKinds,stops:motorStops.map(s=>[s.kind,s.name,s.x,s.z,s.a,s.ref,s.bay])};
  const rates=[fare,repairFee,refill,fitParts,partBill,front,approach,bay,waypoints];
  return { styles, body:body.replace(token,()=>JSON.stringify(foodMenu))
    .replace(carts,()=>JSON.stringify(stallCatalog))
    .replace(characters,()=>JSON.stringify(characterFields))
    .replace(scene,()=>JSON.stringify(sceneDamage))
    .replace(services,()=>JSON.stringify(publicSites))
    .replace(gear,()=>JSON.stringify({catalog:gearCatalog,base:emptyPackSize,guns,vests}))
    // Hoisted public rules follow the last source line to preserve all
    // existing debug locations. The room and its adapters stay server-side.
    +'\n'+beachRules.toString()+'\n'+racketRules.toString()+'\n'+saturdayRules.toString()+'\n'+campusField.toString()+'\n'+campusRays.toString()+'\n'+racePace.toString()+'\n'+bumperRules.toString()+'\n'
    +regattaTracks.toString()+'\n'+regattaRules.toString()+'\n'
    +maltSites.toString()+'\n'
    +'function bankWorkshopFront(){return '+JSON.stringify(motorStops[0].front)+'}\n'
    +parkWater.toString()+'\n'
    +'function soloWorkMap(){return '+JSON.stringify({stops:driverStops,meals:foodMenu.map(([x,z,,,name])=>[x,z,name])})+'}\n'
    +'function soloMotorMenu(){const {sin,cos,PI}=Math,menu='+JSON.stringify(motor)+',{taxiKinds}=menu;\n'
    +rates.map(f=>f.toString()).join('\n')+'\nreturn {...menu,fare,repairFee,refill,fitParts,partBill,front,waypoints}}\n', files };
}
