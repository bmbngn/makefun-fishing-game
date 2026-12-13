// SUNPOST hand-in program (Node 22, standard library only).
//
// The game is the game/ folder beside this file: plain static files a desktop
// browser plays offline (game/index.html plus its ES modules, no library, no
// network). This program copies game/ and screenshots/ to /output and writes
// /output/dossier.json with buildDossier from the kit's vendored library —
// the summary the judge reads. Outside the grader, MAKEFUN_OUTPUT_DIR stands
// in for /output, so a local check is:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// SUNPOST itself: a bright split-level fishing postcard — sky and shore above
// the surface, a see-through underwater cutaway below it — over 6 waters,
// 18 species, 6 legends and 3 modes. Casts choose a depth band, nibbles lie
// and plunges don't, and a hooked fish telegraphs its surge so the fight is
// read, not mashed. See README.md for how to play.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's caps: only text_max_bytes shapes the dossier bytes; the rest
// refuse an entry the gate would refuse (more than 4 screenshots or one over
// 256 KiB; more than 993 entries or 48 MiB under game/, paths over 1000
// bytes), so a local run fails exactly where the grader would.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log(`SUNPOST dossier written: ${dossier.length} bytes to ${join(out, 'dossier.json')}`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: buildDossier refuses this entry: ${err.message}`);
  console.error('Check game/ file count and size, and that screenshots/ holds 3-4 images of at most 256 KiB.');
  process.exitCode = 1;
}
