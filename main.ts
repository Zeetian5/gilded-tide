// main.ts — hands Gilded Tide in: copies game/ and screenshots/ to the
// output directory and writes dossier.json with the vendored make.fun
// library. The screenshot gate is measured here first, so a bad shot
// fails locally instead of on the server: 3–4 images, long side ≤1280,
// short side ≥480, each ≤256 KiB.

import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// ---- screenshot gate -----------------------------------------------------

function imageSize(buf: Buffer): { w: number; h: number } | null {
  // PNG: IHDR width/height at fixed offsets
  if (buf.length > 24 && buf[0] === 0x89 && buf[1] === 0x50) {
    return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
  }
  // JPEG: walk segments to a start-of-frame marker
  if (buf.length > 4 && buf[0] === 0xff && buf[1] === 0xd8) {
    let i = 2;
    while (i + 9 < buf.length) {
      if (buf[i] !== 0xff) { i++; continue; }
      const marker = buf[i + 1];
      const len = buf.readUInt16BE(i + 2);
      if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
        return { h: buf.readUInt16BE(i + 5), w: buf.readUInt16BE(i + 7) };
      }
      i += 2 + len;
    }
  }
  return null;
}

const shotDir = join(here, 'screenshots');
const shots = existsSync(shotDir)
  ? readdirSync(shotDir).filter((f) => /\.(png|jpe?g)$/i.test(f)).sort()
  : [];
const problems: string[] = [];
if (shots.length < 3 || shots.length > 4) {
  problems.push(`screenshots: ${shots.length} images (need 3-4)`);
}
for (const name of shots) {
  const path = join(shotDir, name);
  const bytes = statSync(path).size;
  if (bytes > 262144) problems.push(`${name} is ${bytes} bytes (max 262144)`);
  const size = imageSize(readFileSync(path));
  if (!size) {
    problems.push(`${name}: could not read image dimensions`);
    continue;
  }
  const long = Math.max(size.w, size.h);
  const short = Math.min(size.w, size.h);
  if (long > 1280) problems.push(`${name} long side ${long} > 1280`);
  if (short < 480) problems.push(`${name} short side ${short} < 480`);
  console.log(`screenshot ${name}: ${size.w}x${size.h}, ${bytes} bytes`);
}
if (problems.length) {
  console.error(`main.ts: screenshot gate failed:\n  ${problems.join('\n  ')}`);
  process.exit(1);
}

// ---- dossier -------------------------------------------------------------

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
cpSync(shotDir, join(out, 'screenshots'), { recursive: true });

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
  console.log(`dossier.json: ${Buffer.byteLength(dossier)} bytes`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: dossier refused: ${err.message}`);
    process.exit(1);
  }
  throw err;
}
