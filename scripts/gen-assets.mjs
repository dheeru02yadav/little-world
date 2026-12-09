// Sends batches of image jobs to Antigravity (agentapi). Images are saved to assets-src/<id>.png.
// usage: node scripts/gen-assets.mjs [group ...]   (only generates files that are missing)
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { GROUPS, STYLE, CHAR, BG } from './assets.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, 'assets-src');
const daemon = join(process.env.HOME, '.gemini/antigravity/daemon');
const hub = readdirSync(daemon).find((f) => f.startsWith('hub_'));
const cfg = JSON.parse(readFileSync(join(daemon, hub), 'utf8'));
const env = { ...process.env, ANTIGRAVITY_LS_ADDRESS: `http://127.0.0.1:${cfg.httpPort}`, ANTIGRAVITY_CSRF_TOKEN: cfg.csrfToken };
const AGENT = join(process.env.HOME, '.gemini/antigravity/bin/agentapi');

const groups = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(GROUPS);
const CHUNK = Number(process.env.CHUNK || 6);
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean);
export const slug = (id) => 'lw_' + id.replace(/[^a-z0-9]+/gi, '_');

for (const g of groups) {
  const todo = GROUPS[g].filter((a) => !existsSync(join(SRC, a.id + '.png')) && !(ONLY.length && !ONLY.includes(a.id)));
  for (let i = 0; i < todo.length; i += CHUNK) {
    const part = todo.slice(i, i + CHUNK);
    const list = part
      .map((a, n) => `${n + 1}. Image name: ${slug(a.id)}\n   Picture: ${a.desc}\n   Framing: ${a.kind === 'char' ? CHAR : BG}`)
      .join('\n');
    const prompt =
      `You are producing finished illustration assets for a children's learning app called Little World. ` +
      `Use your image generation tool to create each image below, ONE AT A TIME (wait for each to finish). ` +
      `Give each generated image EXACTLY the image name listed (it is used to find the file later). ` +
      `If image generation fails or reports no capacity, wait 60 seconds and try again (up to 30 tries) - never skip an image. ` +
      `IMPORTANT: only generate the images. Do NOT save, copy, move, convert or inspect files and do NOT run any commands - the images are collected automatically from your workspace. ` +
      `Do not add text to images.

` +
      `ART STYLE FOR EVERY IMAGE (keep it identical across the set so the characters look like one family): ${STYLE}

` +
      `IMAGES:
${list}

When all are generated, reply with the list of image names.`;
    const out = execFileSync(AGENT, ['new-conversation', '--model=pro', `--title=LittleWorld ${g} ${i / CHUNK + 1}`, prompt], { env, encoding: 'utf8' });
    console.log(`[${g} #${i / CHUNK + 1}]`, out.trim().slice(0, 300));
  }
}
