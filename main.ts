// DealVerdict's entrypoint (Node 22, standard library only). It hands the site
// in: it copies this repository's app/ and screenshots/ into /output and writes
// /output/dossier.json with the vendored make.fun library, the summary the
// judge reads (the screenshots, the first load's files and bytes, and the
// source). Leave vendor/makefun-frontend.ts as it is: the scorer requires
// dossier.json to be byte for byte what its own copy writes.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const appDir = join(here, 'app');
const shotsDir = join(here, 'screenshots');
if (!existsSync(appDir)) throw new Error('app/ is missing from the repository');
if (!existsSync(join(appDir, 'index.html'))) throw new Error('app/index.html is missing');

mkdirSync(out, { recursive: true });
cpSync(appDir, join(out, 'app'), { recursive: true });

const shotFiles = existsSync(shotsDir)
  ? readdirSync(shotsDir).filter((f) => statSync(join(shotsDir, f)).isFile())
  : [];
if (shotFiles.length < 3 || shotFiles.length > 4) {
  throw new Error(`screenshots/ must hold 3 or 4 images, found ${shotFiles.length}`);
}
mkdirSync(join(out, 'screenshots'), { recursive: true });
cpSync(shotsDir, join(out, 'screenshots'), { recursive: true });

writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);

const dossierPath = join(out, 'dossier.json');
if (statSync(dossierPath).size === 0) throw new Error('dossier.json came out empty');
const appFiles = readdirSync(join(out, 'app'));
console.log(`DealVerdict build done: ${shotFiles.length} screenshots, ${appFiles.length} app files, dossier.json written to ${out}`);
