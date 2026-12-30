// Serve the local plugin inside Recto without copying files.
// Run node tools/serve.mjs [port] [--no-isolate] [--recto <path>].
// The default port 5051 lets both development servers run together.

import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from './build.mjs';
import { args, PLUGIN, RECTO } from './recto.mjs';

// A Recto that cannot overlay a plugin would serve its own copy without a
// word; stop here instead. Any other build error is the page's to show.
try { build(); } catch (e) { if (/predates/.test(e.message)) throw e; }

const port = args.find(a => /^\d+$/.test(a)) ?? '5051';
const server = path.join(RECTO, 'tools', 'serve.mjs');
// Recto's server reads its options from process.argv when it loads.
process.argv = [process.argv[0], server, port, '--plugin', PLUGIN, ...args.filter(a => a !== port)];
await import(pathToFileURL(server).href);
