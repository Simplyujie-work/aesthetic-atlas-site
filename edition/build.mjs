// Builds ../index.html from the private archive plus content.mjs.
// Run: node edition/build.mjs <path to the private aesthetic-atlas repository>
// The archive is copied to a temporary folder first; nothing in it is changed.
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {execFileSync} from 'node:child_process';import {fileURLToPath, pathToFileURL} from 'node:url';
import {works, artists, removed, styles, cleared} from './content.mjs';
const archive = process.argv[2];
if (!archive || !fs.existsSync(path.join(archive, 'source/build.mjs'))) throw new Error('Usage: node edition/build.mjs <path to aesthetic-atlas>');
const out = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'index.html'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'atlas-edition-'));
try {
  fs.cpSync(path.join(archive, 'source'), path.join(tmp, 'source'), {recursive: true});
  const yaml = (await import(pathToFileURL(path.join(tmp, 'source/tools/js-yaml.mjs')))).default, C = path.join(tmp, 'source/content');
  const {canDisplayImage} = await import(pathToFileURL(path.join(tmp, 'source/publication.mjs')));
  const file = (d, id) => path.join(C, d, id + '.yaml'), read = (d, id) => yaml.load(fs.readFileSync(file(d, id), 'utf8')), write = (d, o) => fs.writeFileSync(file(d, o.id), yaml.dump(o, {noRefs: true}));
  for (const [d, list] of [['works', works], ['artists', artists]]) for (const o of list) {if (fs.existsSync(file(d, o.id))) throw new Error(`${d}/${o.id} already exists in the archive`);write(d, o)}
  for (const [d, ids] of Object.entries(removed)) for (const id of ids) fs.unlinkSync(file(d, id));
  for (const [id, c] of Object.entries(cleared)) {const w = read('works', id), r = w.rights;delete r.beforeLaunch;delete r.scope;r.status = c.imageStatus;r.artwork = {status: 'public-domain', basis: c.basis};if (c.licence) w.image.licence = c.licence;write('works', w)}
  for (const [id, p] of Object.entries(styles)) {
    const s = read('styles', id), before = [s.lead, ...s.anatomy.map(x => x.work), ...s.masterworks];delete s.publicLead;Object.assign(s, p);
    const now = new Set([s.lead, ...s.anatomy.map(x => x.work), ...s.masterworks]);
    s.alsoSee = [...new Set([...(s.alsoSee || []), ...before])].filter(x => !now.has(x) && !removed.works.includes(x));if (!s.alsoSee.length) delete s.alsoSee;
    for (const x of now) if (!canDisplayImage(read('works', x))) throw new Error(`${id}: "${x}" cannot be shown in public`);
    write('styles', s);
  }
  process.stdout.write(execFileSync(process.execPath, ['source/build.mjs', '--public'], {cwd: tmp}));
  fs.copyFileSync(path.join(tmp, 'dist/index.html'), out);
} finally {fs.rmSync(tmp, {recursive: true, force: true})}
