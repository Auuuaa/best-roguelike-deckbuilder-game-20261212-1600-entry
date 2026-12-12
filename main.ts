// Lanternfall — Deck of the Drowned Stars: entry packager.
//
// The game itself is the static site in game/ (plain HTML/CSS/JS, no build
// step, no network). This program hands it in: it copies game/ and
// screenshots/ from beside this file into the output directory and writes
// dossier.json there with the vendored make.fun library, which is the
// summary the judge reads.
//
// Output directory: MAKEFUN_OUTPUT_DIR when set (local runs), otherwise
// /output when that directory exists (the grader), otherwise this folder.
// Paths always resolve from this file's directory, never from the cwd, so
// the packager behaves the same wherever it is launched from.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? (existsSync('/output') ? '/output' : here);

mkdirSync(out, { recursive: true });

// Copy a folder beside this file into the output, skipping the copy when
// source and destination are the same place (running in-place locally).
function stageFolder(name: string): void {
  const from = join(here, name);
  const to = join(out, name);
  if (!existsSync(from)) return;
  if (resolve(from) === resolve(to)) return;
  cpSync(from, to, { recursive: true });
}

stageFolder('game');
mkdirSync(join(out, 'screenshots'), { recursive: true });
stageFolder('screenshots');

// The scorer's caps for this competition: dossier text budget, at most
// four screenshots of 256 KiB each, and the game tree limits.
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
  console.log('Lanternfall packaged: dossier.json is ' + dossier.length + ' bytes in ' + out);
} catch (err) {
  if (err instanceof DossierError) {
    console.error('Lanternfall packaging refused: ' + err.message);
    console.error('Fix the entry and run again locally to see the refusal before submitting.');
    process.exitCode = 1;
  } else {
    throw err;
  }
}
