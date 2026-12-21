import { createHash } from 'node:crypto';
import { copyFileSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Script } from 'node:vm';
import { gzipSync } from 'node:zlib';
import { byteDelta } from './hosting/delta.mjs';
import { build, unpack, version } from './build.mjs';

const source = name => new URL('hosting/' + name, import.meta.url);
const sha256 = value => createHash('sha256').update(value).digest('hex');
// A native 16:9 gameplay frame from the trailer. It is only requested by
// link previews, never downloaded on the game's startup path.
const share = readFileSync(source('share.webp'));
const cover = 'vista-' + sha256(share).slice(0, 16) + '.webp';
const shareUrl = 'https://tfgta.com/' + cover;
const tagline = '怪兽打完了，办公室也没了。周一照常上班。';
const discovery = [
  ['name','author','PP'],['name','description',tagline],
  ['property','og:title','守护软件园'],['property','og:description',tagline],
  ['property','og:type','website'],['property','og:image',shareUrl],
  ['property','og:image:width','1920'],['property','og:image:height','1080'],
  ['name','twitter:card','summary_large_image'],
  ['name','loveaigame:title','守护软件园'],['name','loveaigame:tagline',tagline],
  ['name','loveaigame:cover',shareUrl],['name','loveaigame:genre','action'],
  ['name','loveaigame:ai','chatgpt'],['name','loveaigame:mobile','true'],
  ['name','loveaigame:tags','成都, 开放世界, 沙盒, 竞速, 物理破坏']
].map(([k,n,v])=>'<meta '+k+'="'+n+'" content="'+v+'">').join('\n');
const iconTags = '<link rel="canonical" href="https://tfgta.com/">' +
  '<link rel="icon" type="image/x-icon" href="/favicon.ico">' +
  '<link rel="icon" type="image/svg+xml" href="/dragon.svg">' +
  '<link rel="apple-touch-icon" href="/apple-touch-icon.png">';
const presence = "parkUpdate.ready();window.parkPresence=()=>!parkUpdate.open()&&!!guard&&(!gate&&!paused&&!freeCursor&&!director||Subway.active()||gate==='club');";

// Run the same game in both builds. Hosted startup yields to paint the load bar.
// The visit proof in the shell is supplied at request time by the loopback service.
export function hosted(html = build(), bases = []) {
  html = unpack(html);
  const poster = readFileSync(new URL('src/loading.webp', import.meta.url));
  const vista = 'vista-' + sha256(poster).slice(0, 16) + '.webp';
  const icons = iconTags.replace(/href="\/([^"]+)"/g, (_, name) => {
    const key = sha256(readFileSync(source('icons/' + name))).slice(0, 16);
    return 'href="/' + name + '?v=' + key + '"';
  });
  const start = html.lastIndexOf('<script>');
  const end = html.lastIndexOf('</script>');
  const updateCode = ['update-notice.js','archive.js','online/motion.mjs','peer-wire.js','mesh.js','album.js','sky-stack.js','bridge.js'].map(file=>readFileSync(source(file),'utf8').replace(/^export function motionCodec/m,'function motionCodec')).join('\n');
  const updateStyles = ['update-notice.css','peer-distribution.css'].map(file=>readFileSync(source(file),'utf8')).join('\n');
  const shell = html.slice(0, start).replace(/<link rel="icon"[^>]+>/, icons)
    .replace('</head>', () => '<style>' + updateStyles + '</style></head>')
    .replace('data:image/webp;base64,' + poster.toString('base64'), '/' + vista);
  const stages = [];
  // Install input capture before the game registers its listeners. Keep
  // original source lines intact for tools/locate.mjs and the offline build.
  const begin = 'await window.siegePaint();';
  const poll = 'if(!capturing)Controller.poll(t);';
  const frame = 'if(parkUpdate.frame())return; ';
  const asset = html.slice(start + 8, end)
    .replace(begin, () => begin + '\n' + updateCode + '\n')
    .replace(poll, frame + poll)
    .replace(/window\.siegeBoot\((81|82|90|96|100),[^;]*\);/g, (call, stage) => {
      stages.push(stage);
      return (stage === '100' ? presence : '') + call;
    });
  if (start === -1 || end <= start || stages.join() !== '81,82,90,96,100' || !shell.includes(icons) || !shell.includes('/' + vista)
      || !shell.includes(updateStyles) || !asset.includes(updateCode) || asset.split(frame + poll).length !== 2) {
    throw new Error('Unrecognized offline build, update startup integration');
  }
  const digest = sha256(asset);
  const file = 'city-' + digest.slice(0, 16) + '.js';
  // Fixed decoded offsets are shared by HTTP, peer chunks and cache hits.
  // The default route still receives just one negotiated gzip asset.
  const stride=512*1024, payload=Buffer.from(asset), parts=[];
  for(let i=0;i<payload.length;i+=stride){
    const bytes=payload.subarray(i,i+stride),hash=sha256(bytes);
    parts.push({file:'city-'+hash.slice(0,16)+'.js',digest:hash,bytes})
  }
  const updates=[];
  for (const base of bases) {
    const hash=sha256(base);
    if (hash===digest || updates.some(t=>t.base===hash)) continue;
    const bytes=byteDelta(base, payload);
    // Map additions are mostly already-compressed payloads. A larger
    // delta is useful only if it saves a real quarter of wire bytes.
    if (bytes.length>=Buffer.byteLength(asset)*.6 ||
        bytes.length>=Buffer.byteLength(asset)/3 && gzipSync(bytes,{level:9}).length>=gzipSync(asset,{level:9}).length*.75) continue;
    const patch=sha256(bytes);
    updates.push({base:hash,patch,len:bytes.length,bytes});
  }
  const manifest=updates.map(({base,patch,len})=>[base.slice(0,16),patch.slice(0,16),len]);
  const tiny=readFileSync(new URL('src/loading-min.webp', import.meta.url));
  const background='url("/'+vista+'")';
  const quick=shell.replace(background,background+' center 34% / cover no-repeat, url("data:image/webp;base64,'+tiny.toString('base64')+'")')
    .replace('<title>', '<link rel="preload" as="image" href="/'+vista+'" fetchpriority="high"><title>');
  // Packaging a different selection of optional deltas does not change the
  // running game. A new shell, loader or game does, even at the same version.
  const sourceLoader = readFileSync(source('loader.js'), 'utf8')
    .replace('/* @include peer-distribution */',()=>readFileSync(source('peer-distribution.js'),'utf8'))
    .replace('__PACKAGE_STRIDE__',String(stride)).replace('__PACKAGE_PARTS__',JSON.stringify(parts.map(p=>p.digest)));
  const fingerprint = sha256(quick + digest + sourceLoader).slice(0, 16);
  const template = sourceLoader.replace('__CITY_DELTAS__',JSON.stringify(manifest));
  const loader = template.replace('__FINGERPRINT__', fingerprint).replace('__SIZE__', String(Buffer.byteLength(asset)))
    .replace('__HASH__', digest).replace('__ASSET__', file);
  const marker = discovery + '\n<meta name="park-build" content="' + fingerprint + '">' +
    '\n<meta name="park-package" content="' + digest + '">';
  const index = quick.replace('<title>', marker + '<title>') + '<script>' + loader + '</script>\n</body></html>\n';
  if (index.split('__VISIT_PROOF__').length !== 2 || !index.includes(file) || !index.includes(digest)) {
    throw new Error('Incomplete host loader');
  }
  new Script(asset, { filename: file });
  new Script(loader, { filename: 'loader.js' });
  return { index, asset, file, digest, vista, poster, fingerprint, updates, parts };
}

export function writeSite(output, bases = []) {
  const { index, asset, file, digest, vista, poster, fingerprint, updates, parts } = hosted(build(), bases);
  const web = join(output, 'web');
  const service = join(output, 'service');
  const gz = gzipSync(asset, { level: 9 });
  mkdirSync(web, { recursive: true });
  mkdirSync(service, { recursive: true });
  for (const icon of ['favicon.ico', 'dragon.svg', 'apple-touch-icon.png']) {
    copyFileSync(source('icons/' + icon), join(web, icon));
  }
  copyFileSync(source('visits.py'), join(service, 'visits.py'));
  for (const template of ['shrjy.nginx.in','shrjy-online.service.in','shrjy-stun.service.in']) {
    copyFileSync(source(template), join(service, template));
  }
  const online = join(service, 'online');
  mkdirSync(online, { recursive:true });
  for (const name of readdirSync(source('online/'))) {
    if (/^[a-z0-9-]+\.mjs$|^package(-lock)?\.json$/.test(name))
      copyFileSync(source('online/' + name), join(online, name));
  }
  writeFileSync(join(web, vista), poster);
  writeFileSync(join(web, cover), share);
  writeFileSync(join(web, file), asset);
  writeFileSync(join(web, file + '.gz'), gz);
  const packageParts=parts.map(({file,digest,bytes})=>{
    const packed=gzipSync(bytes,{level:9});
    writeFileSync(join(web,file),bytes);
    writeFileSync(join(web,file+'.gz'),packed);
    return {file,digest,bytes:bytes.length,gzipHash:sha256(packed),compressed:packed.length}
  });
  const patchFiles=updates.map(({base,patch,len,bytes})=>{
    const name='city-'+patch.slice(0,16)+'.js';
    const packed=gzipSync(bytes,{level:9});
    writeFileSync(join(web,name),bytes);
    writeFileSync(join(web,name+'.gz'),packed);
    return {base:base.slice(0,16),file:name,digest:patch,bytes:len,gzipHash:sha256(packed),compressed:packed.length};
  });
  writeFileSync(join(web, 'index.html'), index);
  return { version: version(), patchFiles, packageParts, file, digest, vista, cover, shareHash:sha256(share), fingerprint, posterHash: sha256(poster), bytes: Buffer.byteLength(asset), compressed: gz.length,
    gzipHash: sha256(gz), shellHash: sha256(index), serviceHash: sha256(readFileSync(source('visits.py'))) };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  console.log(JSON.stringify(writeSite(resolve(process.argv[2] ?? 'dist/site'), process.argv.slice(3).map(path=>readFileSync(path)))));
}
