/* THE Protocol · Virtual User Lab (X10000, cycle 2)
   Parcours aléatoires reproductibles : node tests/lab.mjs <url> <sessions> <actions> <graine>
   Chaque session = un profil (taille d'écran, langue, thème, progression, absence, hors connexion…)
   puis des actions au hasard parmi les boutons visibles, avec des saisies piégées.
   On cherche : erreurs JS, failles d'injection (XSS), écrans bloqués, débordements, données perdues. */
import { chromium } from 'playwright';
import fs from 'fs';
const [URL = 'http://localhost:8765/index.html', NS = '20', NA = '40', SEED = '1'] = process.argv.slice(2);
const PERSONAS = [
  { id: 'debutant', w: 390, h: 844, fresh: 1 }, { id: 'perdu', w: 375, h: 812, fresh: 1, slow: 1 }, { id: 'expert', w: 430, h: 932, all: 1 },
  { id: 'stats', w: 390, h: 844, all: 1, days: 60 }, { id: 'sportif', w: 390, h: 844, all: 1 }, { id: 'demotive', w: 375, h: 812, days: 3, away: 12 },
  { id: 'presse', w: 390, h: 844, fresh: 1, quick: 1 }, { id: 'deux-minutes', w: 320, h: 568, fresh: 1, quick: 1 }, { id: 'ado', w: 390, h: 844, fresh: 1, teen: 1 },
  { id: 'senior', w: 430, h: 932, fresh: 1, big: 1 }, { id: 'accessibilite', w: 390, h: 844, all: 1, reduce: 1, big: 1 }, { id: 'anti-jeu', w: 390, h: 844, all: 1 },
  { id: 'gamer', w: 430, h: 932, all: 1, days: 20 }, { id: 'retour-30j', w: 390, h: 844, all: 1, days: 15, away: 30 }, { id: 'fidele-1an', w: 390, h: 844, all: 1, days: 365 },
  { id: 'hors-ligne', w: 390, h: 844, all: 1, offline: 1 }, { id: 'prive', w: 390, h: 844, fresh: 1 }, { id: 'tablette', w: 768, h: 1024, all: 1 },
  { id: 'desktop', w: 1440, h: 900, all: 1 }, { id: 'fondateur', w: 390, h: 844, all: 1, dark: 1, lang: 'en' },
];
const TRAPS = ['', ' ', 'a'.repeat(400), '<img src=x onerror="window.__xss=1">', '"><svg onload="window.__xss=1">', '😀🔥🌙', '-5', '99999999', '12,5', 'Ő ű é à'];
function rng(s) { let x = s >>> 0 || 1; return () => (x = (x * 1664525 + 1013904223) >>> 0) / 4294967296; }
const SKIP = /^(doreset|reset|asyncimpok|asyncimp|asyncexp|wipe|erase|logout|bkrestore|bkimp|rstok)$/i;
const b = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
const out = { url: URL, seed: +SEED, sessions: [], issues: {} };
const issue = (k, d) => { (out.issues[k] ||= { n: 0, ex: [] }).n++; if (out.issues[k].ex.length < 3) out.issues[k].ex.push(d); };
for (let s = 0; s < +NS; s++) {
  const seed = +SEED * 1000 + s, R = rng(seed), P = PERSONAS[s % PERSONAS.length];
  const ctx = await b.newContext({ viewport: { width: P.w, height: P.h }, isMobile: P.w < 1000, hasTouch: P.w < 1000, colorScheme: P.dark ? 'dark' : 'light', reducedMotion: P.reduce ? 'reduce' : 'no-preference', locale: P.lang === 'en' ? 'en-US' : 'fr-FR' });
  if (P.offline || P.slow) await ctx.route(u => !u.href.startsWith(new globalThis.URL(URL).origin), r => P.offline ? r.abort() : setTimeout(() => r.continue().catch(() => { }), 3000));
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 140)));
  const shift = (P.away || 0) * 864e5 + (P.days || 0) * 0;
  if (shift) await p.addInitScript(ms => { const D = Date, off = ms; class FD extends D { constructor(...a) { super(...(a.length ? a : [D.now() + off])); } static now() { return D.now() + off; } } globalThis.Date = FD; }, shift);
  await p.goto(URL); await p.waitForTimeout(700);
  // profil
  await p.evaluate(P => { const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)); const get = k => { try { return JSON.parse(localStorage.getItem(k) || 'null') } catch (e) { return null } };
    if (!P.fresh) { set('protocol_welc_v1', { done: Date.now() }); set('protocol_intro_v1', { seen: true }); set('protocol_onb_v1', { st: 6, go: 0, _f: 1, name: 'Lab', age: P.teen ? 'teen' : 'adult', w: 'perf', sel: [1, 7, 0] }); set('protocol_age_v1', P.teen ? 'teen' : 'adult'); }
    if (P.all) { const g = get('protocol_prog_v1') || {}; g.test = true; set('protocol_prog_v1', g); const bb = get('protocol_base_v1') || {}; bb.xp = 1500 + (P.days || 0) * 20; bb.lang = P.lang || 'fr'; if (P.dark) bb.theme = 'dark'; set('protocol_base_v1', bb); }
    if (P.lang && !P.all) { const bb = get('protocol_base_v1') || {}; bb.lang = P.lang; set('protocol_base_v1', bb); }
  }, P); await p.reload(); await p.waitForTimeout(800);
  if (P.big) await p.evaluate(() => document.documentElement.classList.add('big'));
  let acts = 0, stuck = 0, last = '';
  for (let a = 0; a < +NA; a++) {
    const cands = await p.evaluate(SK => { document.querySelectorAll('[data-lab-id]').forEach(e => e.removeAttribute('data-lab-id')); const vis = e => { const r = e.getBoundingClientRect(); if (!r.width || !r.height || r.bottom < 0 || r.top > innerHeight) return false; const x = r.left + r.width / 2, y = r.top + Math.min(r.height / 2, 20); const t = document.elementFromPoint(x, y); return t && (t === e || e.contains(t)); };
      return [...document.querySelectorAll('button,[data-a],a[href^="#"],input,textarea,select')].filter(e => !e.disabled && vis(e) && !new RegExp(SK, 'i').test(e.dataset.a || '')).map((e, i) => { e.dataset.labId = 'L' + i; return { id: 'L' + i, tag: e.tagName, type: e.type || '', a: e.dataset.a || '', t: (e.textContent || '').trim().slice(0, 20) }; }); }, SKIP.source);
    if (!cands.length) { stuck++; if (stuck > 2) { issue('écran sans aucune action possible', { persona: P.id, seed, after: last }); break; } await p.mouse.click(5, 5).catch(() => { }); continue; }
    stuck = 0; const c = cands[Math.floor(R() * cands.length)]; last = `${c.tag}:${c.a || c.t}`; const el = p.locator(`[data-lab-id="${c.id}"]`).first();
    try {
      if ((c.tag === 'INPUT' && !/checkbox|radio|range|button|submit|file|color/.test(c.type)) || c.tag === 'TEXTAREA') { await el.fill(TRAPS[Math.floor(R() * TRAPS.length)], { timeout: 1500 }); await el.press('Enter').catch(() => { }); }
      else if (c.tag === 'SELECT') { await el.selectOption({ index: 0 }, { timeout: 1500 }).catch(() => { }); }
      else if (c.type === 'file') continue;
      else await el.click({ timeout: 1500 });
      acts++;
    } catch (e) { if (process.env.LAB_DEBUG) console.log('  fail', P.id, last, e.message.split('\n')[0].slice(0, 120)); }
    await p.waitForTimeout(P.quick ? 60 : 140);
    if (R() < 0.08) await p.keyboard.press('Escape').catch(() => { });
  }
  const end = await p.evaluate(() => ({ xss: !!window.__xss, over: document.documentElement.scrollWidth - innerWidth, keys: Object.keys(localStorage).length })).catch(() => ({ dead: 1 }));
  if (end.dead) issue('page morte', { persona: P.id, seed });
  if (end.xss) issue('INJECTION (XSS) : un texte saisi exécute du code', { persona: P.id, seed, after: last });
  if (end.over > 2) issue('défilement horizontal', { persona: P.id, seed, w: P.w, over: end.over });
  // la donnée survit-elle à un rechargement ?
  const k1 = end.keys; await p.reload().catch(() => { }); await p.waitForTimeout(500); const k2 = await p.evaluate(() => Object.keys(localStorage).length).catch(() => 0); if (k2 < k1) issue('données perdues au rechargement', { persona: P.id, seed, k1, k2 });
  for (const e of errs) issue('erreur JS : ' + e, { persona: P.id, seed, after: last });
  out.sessions.push({ persona: P.id, seed, acts, errs: errs.length });
  process.stdout.write(`${P.id}(${acts}${errs.length ? ' ✗' + errs.length : ''}) `);
  await ctx.close();
}
await b.close();
fs.writeFileSync(process.env.LAB_OUT || 'lab-result.json', JSON.stringify(out, null, 1));
const n = Object.values(out.issues).reduce((a, x) => a + x.n, 0);
console.log(`\n${out.sessions.length} sessions, ${out.sessions.reduce((a, x) => a + x.acts, 0)} actions, ${Object.keys(out.issues).length} types de problème (${n})`);
for (const [k, v] of Object.entries(out.issues)) console.log(` · ${k} ×${v.n}  ex: ${JSON.stringify(v.ex[0])}`);
