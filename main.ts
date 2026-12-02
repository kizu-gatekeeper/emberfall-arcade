// Emberfall entry program: copies game/ and screenshots/ into the output
// directory and writes the dossier buildDossier derives from them.
//
// Runs on Node 22, standard library only, no network. The output directory
// is /output in the grader and MAKEFUN_OUTPUT_DIR when run locally.
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const OUTPUT_ENV = 'MAKEFUN_OUTPUT_DIR';
const DEFAULT_OUTPUT = '/output';

const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function fail(message: string): never {
  throw new Error(`emberfall main.ts: ${message}`);
}

function main(): void {
  const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)));
  const outputDir = resolve(process.env[OUTPUT_ENV] ?? DEFAULT_OUTPUT);
  const gameDir = join(repoRoot, 'game');
  const shotsDir = join(repoRoot, 'screenshots');

  if (!existsSync(gameDir)) fail('game/ is missing from the repository');
  if (!existsSync(shotsDir)) fail('screenshots/ is missing from the repository');

  // Start from a clean directory so a second run writes the same bytes.
  rmSync(outputDir, { recursive: true, force: true });
  mkdirSync(outputDir, { recursive: true });

  cpSync(gameDir, join(outputDir, 'game'), { recursive: true, dereference: true });
  cpSync(shotsDir, join(outputDir, 'screenshots'), { recursive: true, dereference: true });

  const dossier = buildDossier(outputDir, DOSSIER_CAPS);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
}

main();
