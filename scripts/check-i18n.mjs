// Validates every locale against en.json: same keys, same array lengths, same {placeholders}, no empty strings.
import { readFileSync, readdirSync } from 'node:fs';
const dir = new URL('../src/i18n/locales/', import.meta.url);
const en = JSON.parse(readFileSync(new URL('en.json', dir)));
const ph = (s) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',');
let bad = 0;
const only = process.argv.slice(2);
for (const f of readdirSync(dir).filter((f) => f.endsWith('.json') && f !== 'en.json')) {
  const code = f.replace('.json', '');
  if (only.length && !only.includes(code)) continue;
  let loc; const errs = [];
  try { loc = JSON.parse(readFileSync(new URL(f, dir))); } catch (e) { console.log(`${code}: INVALID JSON ${e.message}`); bad++; continue; }
  const walk = (a, b, path) => {
    if (typeof a === 'string') {
      if (typeof b !== 'string') return errs.push(`${path}: missing/not string`);
      if (!b.trim()) errs.push(`${path}: empty`);
      if (ph(a) !== ph(b)) errs.push(`${path}: placeholders {${ph(a)}} vs {${ph(b)}}`);
      return;
    }
    if (Array.isArray(a)) {
      if (!Array.isArray(b) || b.length !== a.length) return errs.push(`${path}: array length`);
      return a.forEach((x, i) => walk(x, b[i], `${path}[${i}]`));
    }
    if (!b || typeof b !== 'object') return errs.push(`${path}: missing object`);
    for (const k of Object.keys(a)) walk(a[k], b[k], path ? `${path}.${k}` : k);
    for (const k of Object.keys(b)) if (!(k in a)) errs.push(`${path}.${k}: extra key`);
  };
  walk(en, loc, '');
  const same = []; // count strings identical to English (possible untranslated)
  const cmp = (a, b, p) => { if (typeof a === 'string') { if (a === b && a.length > 3 && !/^\{/.test(a)) same.push(p); } else if (a && typeof a === 'object') for (const k of Object.keys(a)) cmp(a[k], b?.[k], p + '.' + k); };
  cmp(en, loc, '');
  if (errs.length) bad++;
  console.log(`${code}: ${errs.length ? errs.length + ' errors' : 'ok'}${same.length ? `, ${same.length} identical to English` : ''}`);
  errs.slice(0, 15).forEach((e) => console.log('   ', e));
  if (same.length && process.env.SHOWSAME) console.log('    same:', same.join(' '));
}
process.exit(bad ? 1 : 0);
