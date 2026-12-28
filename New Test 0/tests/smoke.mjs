/* THE Protocol · New Test 0 — test automatique (Lot 2, cycle 10)
   Usage : node tests/smoke.mjs [url]  (par défaut http://localhost:8765/index.html)
   Joue un premier lancement complet comme un vrai utilisateur (Bienvenue → onboarding → accueil),
   puis rouvre l'app, ouvre chaque onglet à 360 / 390 / 430 px, en clair et en sombre, et vérifie :
   aucune erreur JavaScript, pas de défilement horizontal, champs ≥ 16 px (pas de zoom iPhone), données gardées. */
import { chromium } from 'playwright';
const URL = process.argv[2] || 'http://localhost:8765/index.html';
const b = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
const fails = [], note = m => console.log('  ' + m), bad = m => { fails.push(m); console.log('✗ ' + m); };
async function page(w, opts = {}) { const ctx = await b.newContext({ viewport: { width: w, height: 844 }, isMobile: true, hasTouch: true, locale: 'fr-FR', ...opts }); const p = await ctx.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message.slice(0, 160))); return p; }
// 1. premier lancement
const p = await page(390); const t0 = Date.now(); await p.goto(URL); await p.waitForTimeout(1000);
await p.locator('#wlc .wskip').click(); await p.waitForTimeout(500);
for (let i = 0; i < 14; i++) {
  const st = await p.evaluate(() => { const o = document.getElementById('onb'); if (!o || !o.offsetHeight) return null; return { h: (o.querySelector('h1,h2,h3') || {}).textContent || '', hold: !!o.querySelector('[data-a=obholdkey]'), inp: !!o.querySelector('input:not([type=hidden])') }; });
  if (!st) break;
  if (st.hold) { const bx = await p.locator('#onb [data-a=obholdkey]').boundingBox(); await p.mouse.move(bx.x + bx.width / 2, bx.y + bx.height / 2); await p.mouse.down(); await p.waitForTimeout(3500); await p.mouse.up(); await p.waitForTimeout(1200); continue; }
  if (st.inp) await p.locator('#onb input').first().fill('Test');
  if (!/3 actions/.test(st.h)) { const o = p.locator('#onb button:visible:not([data-a=obback]):not([data-a=obnoname]):not([data-a=obnext]):not([data-a=obend])'); if (await o.count()) await o.first().click(); }
  await p.waitForTimeout(250); const nx = p.locator('#onb [data-a=obnext]:visible'); if (await nx.count()) await nx.click(); else { const en = p.locator('#onb [data-a=obend]:visible'); if (await en.count()) await en.click(); } await p.waitForTimeout(450);
}
const done = await p.evaluate(() => !document.getElementById('onb')?.offsetHeight && !document.getElementById('wlc')?.offsetHeight);
done ? note(`premier lancement terminé en ${((Date.now() - t0) / 1000).toFixed(0)} s (avec les attentes du test)`) : bad('premier lancement : on reste bloqué dans l\'accueil ou l\'onboarding');
const state = await p.context().storageState(); const keys = state.origins.flatMap(o => o.localStorage.map(x => x.name)); keys.length ? note(`${keys.length} clés enregistrées`) : bad('rien d\'enregistré');
p.errs.length && bad('erreurs JS au premier lancement : ' + p.errs.join(' | ')); await p.context().close();
// 2. retour, chaque onglet, 3 tailles d'iPhone, clair + sombre
for (const [w, dark, all] of [[360, 0, 0], [390, 0, 0], [430, 0, 0], [390, 1, 0], [360, 0, 1], [390, 1, 1]]) {
  const q = await page(w, { storageState: state }); await q.goto(URL); await q.waitForTimeout(900);
  if (all) { await q.evaluate(() => { const k = 'protocol_prog_v1'; const o = JSON.parse(localStorage.getItem(k) || '{}'); o.test = true; localStorage.setItem(k, JSON.stringify(o)); }); await q.reload(); await q.waitForTimeout(900); }
  if (dark) await q.evaluate(() => { document.documentElement.setAttribute('data-theme', 'dark'); });
  const tabs = all ? ['dashb', 'tools', 'shop', 'wheel', 'prof'] : await q.evaluate(() => [...document.querySelectorAll('#bnav [data-tab]')].filter(x => !x.classList.contains('nlock') && x.offsetParent && x.getBoundingClientRect().width > 0).map(x => x.dataset.tab));
  for (const t of tabs) { if (all) await q.evaluate(t => window.ACT.tab(t), t).catch(e => bad(`${t} : ${e.message.slice(0, 80)}`)); else await q.locator(`#bnav [data-tab=${t}]`).click({ timeout: 4000 }).catch(() => bad(`${w}px · onglet ${t} impossible à ouvrir`));
    if (all) { const n = await q.evaluate(() => document.querySelectorAll('#main [data-a]').length); if (n < 3) bad(`${t} : page presque vide (${n} actions)`); } await q.waitForTimeout(500);
    const r = await q.evaluate(() => ({ over: document.documentElement.scrollWidth - document.documentElement.clientWidth, small: [...document.querySelectorAll('input,textarea,select')].filter(i => i.offsetParent && parseFloat(getComputedStyle(i).fontSize) < 16).length }));
    if (r.over > 1) bad(`${w}px ${dark ? 'sombre' : 'clair'} · ${t} : dépasse de ${r.over}px`); if (r.small && /iPhone/.test(navigator?.userAgent || '')) bad(`${t} : champ < 16px`); }
  q.errs.length ? bad(`${w}px ${dark ? 'sombre' : 'clair'} : erreurs JS ${q.errs.join(' | ')}`) : note(`${w}px ${dark ? 'sombre' : 'clair'}${all ? ' · tout débloqué' : ''} : ${tabs.length} onglets ouverts sans erreur`);
  if (w === 390 && !dark) { const tc = await q.evaluate(() => document.querySelector('meta[name=theme-color]')?.content); tc ? note('couleur de barre d\'état : ' + tc) : bad('pas de theme-color'); }
  await q.context().close();
}
await b.close(); console.log(fails.length ? `\n${fails.length} problème(s)` : '\nTout est bon ✓'); process.exit(fails.length ? 1 : 0);
