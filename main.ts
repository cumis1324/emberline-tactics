// Emberline: Ashes of the Nine Bells — hand-in program (Node 22).
// The tactics game is the static page in game/index.html. This program
// copies game/ and screenshots/ into the output folder and writes the
// dossier with the kit's vendored buildDossier, as the gate rebuilds it.
// Local check: MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const root = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

if (!existsSync(join(root, 'game', 'index.html'))) {
  console.error('main.ts: game/index.html missing');
  process.exit(1);
}
for (const dir of ['game', 'screenshots']) {
  const from = join(root, dir);
  if (existsSync(from)) {
    mkdirSync(join(out, dir), { recursive: true });
    cpSync(from, join(out, dir), { recursive: true });
  }
}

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
  console.log(`dossier.json ${Buffer.byteLength(dossier)} bytes`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: dossier refused: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
