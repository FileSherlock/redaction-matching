// Build Recto in memory with the local plugin. Keep this import path
// so tests work in both repositories. WEB points to Recto's fonts,
// shaper and vendor files. Resolve plugin files relative to the tests.

import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { NAME, PLUGIN, RECTO } from './recto.mjs';

const recto = await import(pathToFileURL(path.join(RECTO, 'tools', 'build.mjs')).href);

export const WEB = recto.WEB;

const hash8 = file => createHash('sha256').update(fs.readFileSync(file)).digest('hex').slice(0, 8);
const walk = dir => fs.readdirSync(dir, { withFileTypes: true }).flatMap(e =>
  e.isDirectory() ? walk(path.join(dir, e.name)) : e.isFile() ? [path.join(dir, e.name)] : []);

export function build(options = {}) {
  const result = recto.build({ ...options, write: false, overlay: { [NAME]: PLUGIN, ...options.overlay } });
  // A Recto whose build predates overlays quietly builds its own copy instead:
  // make sure the page's plugin files are the ones here.
  if (result.plugins.some(p => p.name === NAME))
    for (const file of walk(PLUGIN)) {
      const rel = `plugins/${NAME}/${path.relative(PLUGIN, file).split(path.sep).join('/')}`;
      if (!rel.endsWith('/plugin.json') && result.assets[rel] !== hash8(file))
        throw new Error(`${RECTO} built its own copy of ${NAME}, not this one — its tools/build.mjs predates plugin overlays; update that checkout`);
    }
  return result;
}
