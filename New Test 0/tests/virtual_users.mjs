/* THE Protocol · New Test 0 — Virtual User Lab (Lot 3)
   Usage : node tests/virtual_users.mjs [url] [nbUsers=20] [actions=60] [seedBase=1]
   Rejouer un utilisateur : SEED=17 node tests/virtual_users.mjs
   Chaque utilisateur virtuel a un profil (taille d'écran, thème, rythme, préférences de tap)
   et une graine : le même numéro refait exactement les mêmes gestes.
   Les actions destructives (supprimer, réinitialiser, importer, partager…) sont exclues :
   le test tourne dans un navigateur neuf, jamais sur les vraies données. */
import { chromium } from 'playwright';
import { writeFileSync, mkdirSync } from 'fs';
const URL = process.argv[2] || 'http://localhost:8765/index.html';
const N = +(process.argv[3] || 20), A = +(process.argv[4] || 60), BASE = +(process.argv[5] || 1);
const ONLY = process.env.SEED ? [+process.env.SEED] : null;
const DANGER = /del|wipe|reset|rm$|^rm|clear|imp|restore|export|share|undel|logout/i;
const PERSONAS = [
  { id: 'pressé', w: 375, h: 667, dark: 0, skipIntro: 1, nav: 0.5 },
  { id: 'explorateur', w: 390, h: 844, dark: 0, skipIntro: 0, nav: 0.25 },
  { id: 'nuit', w: 390, h: 844, dark: 1, skipIntro: 1, nav: 0.3 },
  { id: 'petit écran', w: 320, h: 568, dark: 0, skipIntro: 1, nav: 0.35 },
  { id: 'grand iPhone', w: 430, h: 932, dark: 0, skipIntro: 0, nav: 0.3 },
  { id: 'tablette', w: 768, h: 1024, dark: 0, skipIntro: 1, nav: 0.3, mobile: 0 },
  { id: 'bureau', w: 1440, h: 900, dark: 1, skipIntro: 1, nav: 0.3, mobile: 0 },
];
function rng(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const b = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
const seeds = ONLY || Array.from({ length: N }, (_, i) => BASE + i);
const report = []; const t0 = Date.now();
for (const seed of seeds) {
  const r = rng(seed), P = PERSONAS[seed % PERSONAS.length];
  const ctx = await b.newContext({ viewport: { width: P.w, height: P.h }, isMobile: P.mobile !== 0, hasTouch: P.mobile !== 0, locale: 'fr-FR', colorScheme: P.dark ? 'dark' : 'light' });
  const p = await ctx.newPage(); const errs = [], log = [], issues = new Set();
  p.on('pageerror', e => errs.push(e.message.slice(0, 160)));
  p.on('dialog', d => d.dismiss().catch(() => {}));
  await p.goto(URL); await p.waitForTimeout(900);
  if (P.dark) await p.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'));
  let stuck = 0, taps = 0;
  for (let i = 0; i < A; i++) {
    const cands = await p.evaluate(() => {
      const vis = el => { const b = el.getBoundingClientRect(); if (b.width < 2 || b.height < 2 || b.bottom < 0 || b.top > innerHeight) return null; const x = b.left + b.width / 2, y = b.top + b.height / 2; const top = document.elementFromPoint(Math.min(Math.max(x, 0), innerWidth - 1), Math.min(Math.max(y, 0), innerHeight - 1)); return top && (top === el || el.contains(top) || top.contains(el)) ? b : null; };
      return [...document.querySelectorAll('[data-a],[data-tab],#onb button,#wlc button')].map((el, k) => { const bb = vis(el); if (!bb) return null; const cx = bb.left + bb.width / 2, cy = bb.top + bb.height / 2; const hit = (x, y) => { const t = document.elementFromPoint(x, y); return t === el; }; /* zone réelle, pseudo-éléments compris */
        const hh = bb.height < 24 && hit(cx, cy - 12) && hit(cx, cy + 11) ? 24 : bb.height, ww = bb.width < 24 && hit(cx - 12, cy) && hit(cx + 11, cy) ? 24 : bb.width;
        return { k, a: el.dataset.a || (el.dataset.tab ? 'tab:' + el.dataset.tab : 'btn'), tab: !!el.dataset.tab, t: (el.textContent || '').trim().slice(0, 24), w: Math.round(ww), h: Math.round(hh) }; }).filter(Boolean);
    });
    const ok = cands.filter(c => !DANGER.test(c.a));
    if (!ok.length) { if (++stuck >= 3) { issues.add('bloqué : aucun bouton touchable'); if (process.env.SHOT) { mkdirSync('tests/out', { recursive: true }); await p.screenshot({ path: `tests/out/seed${seed}-bloque.png` }); } break; } await p.mouse.click(P.w / 2, P.h / 2).catch(() => {}); await p.waitForTimeout(300); continue; }
    stuck = 0;
    const skip = ok.find(c => /wskip|obskip/.test(c.a)); const tabs = ok.filter(c => c.tab);
    const pick = (P.skipIntro && skip) ? skip : (tabs.length && r() < P.nav) ? tabs[Math.floor(r() * tabs.length)] : ok[Math.floor(r() * ok.length)];
    log.push(`${i}:${pick.a}${pick.t ? '«' + pick.t + '»' : ''}`);
    /* wlgo = points de l'accueil : même fonction que la flèche et le défilement (exception « équivalent » WCAG 2.5.8) */
    for (const c of cands) if (P.mobile !== 0 && c.a !== 'wlgo' && (c.w < 24 || c.h < 24)) issues.add(`zone < 24 px : ${c.a} (${c.w}×${c.h})`);
    const hold = /hold/.test(pick.a);
    try {
      const h = p.locator('[data-a],[data-tab],#onb button,#wlc button').nth(pick.k);
      if (hold) { const bx = await h.boundingBox(); await p.mouse.move(bx.x + bx.width / 2, bx.y + bx.height / 2); await p.mouse.down(); await p.waitForTimeout(3300); await p.mouse.up(); }
      else await h.click({ timeout: 2500, force: true });
      taps++;
    } catch (e) { issues.add('tap impossible : ' + pick.a); }
    await p.waitForTimeout(120 + Math.floor(r() * 260));
    const ov = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (ov > 1) { if (!issues.has(`déborde de ${ov}px après ${pick.a}`) && process.env.SHOT) { mkdirSync('tests/out', { recursive: true }); await p.screenshot({ path: `tests/out/seed${seed}-deborde-${i}.png` }); } const who = await p.evaluate(() => [...document.querySelectorAll('body *')].filter(e => e.getBoundingClientRect().right > innerWidth + 1).map(e => (e.id ? '#' + e.id : e.tagName.toLowerCase() + (typeof e.className === 'string' && e.className ? '.' + e.className.split(' ')[0] : ''))).slice(-3).join(' ') + ' | bas:' + (() => { const e = document.elementFromPoint(innerWidth / 2, innerHeight - 115); return e ? (e.id || e.className) + ' ' + Math.round(e.getBoundingClientRect().width) + 'px' : '' })());
      issues.add(`déborde de ${ov}px après ${pick.a} → ${who}`); }
    if (r() < 0.15) await p.mouse.wheel(0, 300 + r() * 500);
  }
  const keys = await p.evaluate(() => localStorage.length);
  const res = { seed, profil: P.id, taille: `${P.w}×${P.h}`, taps, erreurs: [...new Set(errs)], problemes: [...issues], cles: keys, gestes: log };
  report.push(res);
  console.log(`${res.erreurs.length ? '✗' : '✓'} #${seed} ${P.id} ${res.taille} · ${taps} taps · ${res.erreurs.length} erreur(s) JS · ${res.problemes.length} remarque(s)`);
  res.erreurs.forEach(e => console.log('    JS : ' + e));
  await ctx.close();
}
await b.close();
mkdirSync('tests/out', { recursive: true });
writeFileSync('tests/out/virtual_users.json', JSON.stringify({ url: URL, date: new Date().toISOString(), duree_s: Math.round((Date.now() - t0) / 1000), report }, null, 1));
const bad = report.filter(x => x.erreurs.length);
const all = {}; report.forEach(x => x.problemes.forEach(q => { const k = q.replace(/\(.*\)/, '').trim(); all[k] = (all[k] || 0) + 1; }));
console.log(`\n${report.length} utilisateurs · ${report.reduce((s, x) => s + x.taps, 0)} taps · ${bad.length} avec erreur JS`);
Object.entries(all).sort((a, b) => b[1] - a[1]).slice(0, 15).forEach(([k, v]) => console.log(`  ${v}× ${k}`));
process.exit(bad.length ? 1 : 0);
