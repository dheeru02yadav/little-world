// usage: node scripts/shots.mjs <outdir> w h path1 path2 ...   (setup pre-completed; LW_LANG=hi sets text language)
// a path can add clicks: "/lesson/ani-1|text=Next|text=Next"
import { chromium } from 'playwright';
const [out, w, h, ...paths] = process.argv.slice(2);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: +w, height: +h } });
const errs = [];
p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
await p.goto('http://localhost:5183/setup');
await p.evaluate(([lang, prog]) => {
  localStorage.setItem('lw.settings.v1', JSON.stringify({ textLang: lang, voiceLang: 'en', setupDone: true, narration: true, autoRead: false, rate: 0.9, sfx: false }));
  if (prog) localStorage.setItem('lw.progress.v1', prog);
}, [process.env.LW_LANG || 'en', process.env.LW_PROG || '']);
for (const [i, path] of paths.entries()) {
  const [url, ...clicks] = path.split('|');
  await p.goto('http://localhost:5183' + url); await p.waitForTimeout(1300);
  for (const c of clicks) { await p.locator(c).first().click(); await p.waitForTimeout(800); }
  await p.screenshot({ path: `${out}/${String(i).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 70 });
}
console.log(errs.length ? 'ERRORS:\n' + [...new Set(errs)].join('\n') : 'no errors');
await b.close();
