// Collects Antigravity images (named lw_<id>) from ~/.gemini/antigravity/brain into assets-src/<id>.png
import { readdirSync, statSync, mkdirSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { GROUPS } from './assets.mjs';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const BRAIN = join(process.env.HOME, '.gemini/antigravity/brain');
const slug = (id) => 'lw_' + id.replace(/[^a-z0-9]+/gi, '_');
const all = Object.values(GROUPS).flat();
const files = [];
for (const d of readdirSync(BRAIN)) {
  const dir = join(BRAIN, d);
  try { for (const f of readdirSync(dir)) if (/^lw_.*\.(jpg|jpeg|png|webp)$/i.test(f)) files.push({ f, p: join(dir, f), t: statSync(join(dir, f)).mtimeMs }); } catch {}
}
let got = 0, missing = [];
for (const a of all) {
  const s = slug(a.id).toLowerCase();
  const m = files.filter((x) => x.f.toLowerCase().replace(/_\d{10,}\.\w+$/, '').replace(/\.\w+$/, '') === s).sort((x, y) => y.t - x.t)[0];
  const out = join(ROOT, 'assets-src', a.id + '.png');
  if (!m) { if (!existsSync(out)) missing.push(a.id); continue; }
  if (existsSync(out) && statSync(out).mtimeMs >= m.t && !process.env.FORCE) { got++; continue; }
  mkdirSync(dirname(out), { recursive: true });
  execFileSync('magick', [m.p, out]);
  got++;
}
console.log(`have ${got}/${all.length}`); if (missing.length) console.log('missing:', missing.join(' '));
