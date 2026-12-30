// Run Recto's browser tests with this plugin and its local smoke steps.
// Chrome and puppeteer-core from ../tol0 are required. The harness
// uploads every golden document or the one named by --only and clicks every toolbar
// toggle. Any console error, page error or failed request fails the run.
//
// node tools/smoke.mjs [--only <golden name>] [--chrome <exe>] [--recto <path>]

import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from './build.mjs';
import { args, PLUGIN, RECTO } from './recto.mjs';

try { build(); } catch (e) { if (/predates/.test(e.message)) throw e; }

const smoke = path.join(RECTO, 'tests', 'smoke', 'smoke.mjs');
// Recto's smoke test reads its options from process.argv when it loads.
process.argv = [process.argv[0], smoke, ...args, '--plugin', PLUGIN];
await import(pathToFileURL(smoke).href);
