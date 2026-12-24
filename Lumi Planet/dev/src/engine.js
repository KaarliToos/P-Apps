/* ================= ENGINE — state, world, simulation, rules (no rendering here) ================= */
const EXTRA_ICONS = {
  coin: ['..yyyy..', '.yYYYYy.', 'yYYyyYYy', 'yYyYYYYy', 'yYyYYYYy', 'yYYyyYYy', '.yYYYYy.', '..yyyy..'],
  rp: ['...BB...', '...HB...', '...HB...', '..BHHB..', '.BHGGHB.', '.BGGGGB.', '..BBBB..', '........'],
  energy: ['....YY..', '...YY...', '..YYY...', '.YYYYYY.', '...YYY..', '...YY...', '..YY....', '.Y......'],
  bio: ['....gG..', '...gGGG.', '..gGGMG.', '.gGMGGg.', '.GMGGg..', '.MGgg...', 'M.......', '........'],
  xp: ['...Y....', '...Y....', '.YYYYY..', '..YYY...', '..Y.Y...', '........', '........', '........'],
};
(() => { const old = Art.icon; const cache = {}; Art.icon = id => { if (EXTRA_ICONS[id]) { return cache[id] || (cache[id] = Art.mk(8, 8, (g, H) => H.pat(EXTRA_ICONS[id], 0, 0)).toDataURL()); } return old(id); }; })();

const SAVE_VERSION = 2;
const MAP = 24;
const BOUNDS = [[6, 6, 17, 17], [4, 4, 19, 19], [2, 2, 21, 21], [0, 0, 23, 23]];
let S = null; // current game state

function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
const key = (x, y) => x + ',' + y;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------- world generation (deterministic per save seed) ---------- */
function genWorld(seed) {
  const R = rng(seed), tiles = [], objs = {};
  for (let y = 0; y < MAP; y++) for (let x = 0; x < MAP; x++) tiles.push('g');
  const setT = (x, y, t) => { if (x >= 0 && y >= 0 && x < MAP && y < MAP) tiles[y * MAP + x] = t; };
  // starting pond
  [[8, 13], [9, 13], [8, 14], [9, 14], [10, 14]].forEach(([x, y]) => setT(x, y, 'w'));
  [[7, 13], [7, 14], [8, 15], [9, 15], [10, 15], [10, 13], [11, 14], [8, 12], [9, 12]].forEach(([x, y]) => setT(x, y, 's'));
  // beach + lake in the outer rings
  for (let y = 0; y < MAP; y++) for (let x = 19; x < MAP; x++) if (y > 13 && y < 20 && x > 19) setT(x, y, x > 21 && y > 15 && y < 19 ? 'w' : 's');
  for (let y = 1; y < 5; y++) for (let x = 2; x < 7; x++) setT(x, y, (x > 2 && x < 6 && y > 1 && y < 4) ? 'w' : (tiles[y * MAP + x]));
  const put = (x, y, o) => { if (!objs[key(x, y)]) objs[key(x, y)] = o; };
  // core: one tree, some stones, grass, flowers, buried stuff, capsule
  put(12, 10, { t: 'capsule' });
  put(14, 9, { t: 'tree', hp: 4 });
  put(9, 9, { t: 'rock', k: 'stone', hp: 3 }); put(15, 14, { t: 'rock', k: 'stone', hp: 3 }); put(10, 8, { t: 'rock', k: 'stone', hp: 3 });
  [[13, 14], [11, 15], [16, 11], [7, 9], [15, 7], [12, 16]].forEach(([x, y]) => put(x, y, { t: 'grass', hp: 1 }));
  [[16, 9], [8, 16], [13, 7]].forEach(([x, y]) => put(x, y, { t: 'flower', hp: 1, c: ['#FF80B3', '#7C59D1', '#FF5C6C'][(x + y) % 3] }));
  put(16, 16, { t: 'mound', hp: 1 }); put(7, 11, { t: 'mound', hp: 1 });
  put(8, 10, { t: 'bush', hp: 1 });
  put(11, 13, { t: 'dune', hp: 1 });
  // outer rings
  for (let y = 0; y < MAP; y++) for (let x = 0; x < MAP; x++) {
    if (x >= 6 && x <= 17 && y >= 6 && y <= 17) continue;
    if (tiles[y * MAP + x] === 'w' || objs[key(x, y)]) continue;
    const ring = (x >= 4 && x <= 19 && y >= 4 && y <= 19) ? 1 : (x >= 2 && x <= 21 && y >= 2 && y <= 21) ? 2 : 3;
    const r = R();
    if (tiles[y * MAP + x] === 's') { if (r < .15) put(x, y, { t: 'dune', hp: 1 }); continue; }
    if (r < .17) put(x, y, { t: 'tree', hp: 4, k: R() < .2 ? 1 : 0 });
    else if (r < .23) put(x, y, { t: 'rock', k: 'stone', hp: 3 });
    else if (r < .26) put(x, y, { t: 'rock', k: 'coal', hp: 3 });
    else if (r < .28 + ring * .01) put(x, y, { t: 'rock', k: ring >= 2 && R() < .5 ? 'iron' : 'copper', hp: 4 });
    else if (r < .33) put(x, y, { t: 'grass', hp: 1 });
    else if (r < .36) put(x, y, { t: 'bush', hp: 1 });
    else if (r < .385) put(x, y, { t: 'mound', hp: 1 });
    else if (r < .41) put(x, y, { t: 'flower', hp: 1, c: ['#FF80B3', '#7C59D1', '#FF5C6C', '#4D8FEB'][Math.floor(R() * 4)] });
  }
  return { tiles: tiles.join(''), objs };
}

function newGame(opts) {
  const seed = Math.floor(Math.random() * 1e9);
  const w = genWorld(seed);
  S = {
    v: SAVE_VERSION, id: 'p' + Date.now().toString(36), seed, created: Date.now(), mode: opts.mode || 'adventure',
    planet: opts.planet || 'Genesis', player: opts.player || 'Lumi', shirt: opts.shirt || '#FF5C6C', hat: 'none',
    lvl: 1, xp: 0, coins: 0, rp: 0,
    inv: { wood: 5, stone: 3, seed: 1 }, tools: { axe: 0, pickaxe: 0, shovel: 0, can: 0 }, basicTool: true,
    upgrades: {}, techs: { basics: true }, expand: 0,
    tiles: w.tiles, objs: w.objs, builds: [], buds: [], nextId: 1,
    pos: { x: 12.5, y: 12.5 },
    quests: { done: {} }, ach: {}, eco: {},
    stats: { harvest: {}, total: {}, built: {}, crafted: {}, planted: 0, crops: 0, dug: 0, saplings: 0, soldCoins: 0, expand: 0, techs: 0 },
    disc: { wood: 1, stone: 1, seed: 1 }, discB: {},
    furniture: [], outfits: ['red'], hats: ['none'],
    sim: 0, lastSaved: Date.now(), journal: [], tutorial: 0,
  };
  if (S.mode === 'creative') { Object.keys(RES).forEach(r => { S.inv[r] = 999; S.disc[r] = 1; }); TECHS.forEach(t => { if (!t.soon) S.techs[t.id] = true; }); S.coins = 99999; S.tools = { axe: 4, pickaxe: 4, shovel: 2, can: 2 }; S.expand = 3; }
  if (S.mode === 'zen') { S.inv.wood = 30; S.inv.stone = 20; S.coins = 50; }
  journal('Arrivée sur ' + S.planet + '. Il n\'y a pas grand-chose ici… parfait !');
  return S;
}

/* ---------- helpers on state ---------- */
const terr = (x, y) => (x < 0 || y < 0 || x >= MAP || y >= MAP) ? null : S.tiles[y * MAP + x];
const bounds = () => BOUNDS[S.expand];
const unlocked = (x, y) => { const b = bounds(); return x >= b[0] && y >= b[1] && x <= b[2] && y <= b[3]; };
const buildAt = (x, y) => S.builds.find(b => b.x === x && b.y === y);
const objAt = (x, y) => S.objs[key(x, y)];
const count = id => S.builds.filter(b => b.t === id).length;
const has = id => S.builds.some(b => b.t === id);
const houseLvl = () => { const h = S.builds.find(b => b.t === 'house'); return h ? h.lvl : 0; };
const ownsF = id => S.furniture.includes(id);
function cap() { return BAL.storageBase + count('chest') * BAL.storagePerChest + houseLvl() * BAL.storagePerHouseLvl + (S.upgrades.bag || 0) * 30 + (S.mode === 'creative' ? 9999 : 0); }
function free(res) { return Math.max(0, cap() - (S.inv[res] || 0)); }
function canPay(cost) { return Object.entries(cost).every(([k, v]) => k === 'coins' ? S.coins >= v : (S.inv[k] || 0) >= v); }
function pay(cost) { if (S.mode === 'creative') return true; if (!canPay(cost)) return false; for (const [k, v] of Object.entries(cost)) { if (k === 'coins') S.coins -= v; else S.inv[k] -= v; } return true; }
// add with storage cap; returns amount actually added (never silently: caller is told the overflow)
function give(res, n, silent) {
  if (res === 'coins') { S.coins += n; return n; }
  if (res === 'rp') { S.rp += n; return n; }
  const add = Math.min(n, free(res)); S.inv[res] = (S.inv[res] || 0) + add;
  S.stats.total[res] = (S.stats.total[res] || 0) + add;
  if (add > 0 && !S.disc[res]) discover(res);
  if (add < n && !silent) Game.emit('full', res);
  return add;
}
function discover(res) { S.disc[res] = 1; S.rp += 1; gainXP(4); Game.emit('discover', res); journal('Nouvelle ressource : ' + RES[res].n); }
function journal(t) { S.journal.unshift({ t: Date.now(), txt: t }); S.journal.length = Math.min(S.journal.length, 60); }
function title(l = S.lvl) { let t = TITLES[0][1]; for (const [lv, n] of TITLES) if (l >= lv) t = n; return t; }
function gainXP(n) {
  if (S.mode === 'zen') n = Math.round(n * 1.5);
  S.xp += n; let up = false;
  while (S.lvl < 100 && S.xp >= BAL.xpFor(S.lvl)) { S.xp -= BAL.xpFor(S.lvl); S.lvl++; up = true; S.coins += 5 * S.lvl; }
  if (up) { journal('Niveau ' + S.lvl + ' — ' + title()); Game.emit('levelup', S.lvl); }
}
function bio() { let n = Object.keys(S.eco).length + (ownsF('plant') ? 1 : 0) + (ownsF('aquarium') ? 1 : 0); return n; }
function eco(tag, label) { if (!S.eco[tag]) { S.eco[tag] = label; S.rp += 1; gainXP(6); Game.emit('eco', label); journal('Biodiversité : ' + label); } }

/* ---------- walkability & path ---------- */
function blocks(x, y) {
  const t = terr(x, y); if (!t || t === 'w' || !unlocked(x, y)) return true;
  const o = objAt(x, y); if (o && ['tree', 'rock', 'bush', 'capsule', 'sapling'].includes(o.t) && !(o.t === 'tree' && o.stump)) return true;
  const b = buildAt(x, y); if (b && !BUILDINGS[b.t].walk) return true;
  return false;
}
function findPath(sx, sy, goals) {
  const gs = new Set(goals.map(([x, y]) => key(x, y)));
  if (gs.has(key(sx, sy))) return [];
  const prev = { [key(sx, sy)]: null }, q = [[sx, sy]];
  while (q.length) {
    const [x, y] = q.shift();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy, k = key(nx, ny);
      if (k in prev || blocks(nx, ny)) continue;
      prev[k] = key(x, y);
      if (gs.has(k)) { const path = []; let c = k; while (c && c !== key(sx, sy)) { const [a, b] = c.split(',').map(Number); path.unshift([a, b]); c = prev[c]; } return path; }
      q.push([nx, ny]);
    }
  }
  return null;
}

/* ---------- harvesting ---------- */
const HARVEST = {
  tree: { tool: 'axe', base: 1.0, res: 'wood' },
  rock: { tool: 'pickaxe', base: 1.1, res: 'stone' },
  grass: { tool: null, base: .5, res: 'fiber' },
  bush: { tool: null, base: .5, res: 'berry' },
  flower: { tool: null, base: .4, res: 'flower' },
  mound: { tool: 'shovel', base: .9, res: 'dirt', need: 1 },
  dune: { tool: 'shovel', base: .7, res: 'sand', need: 1 },
};
function harvestInfo(o) {
  const h = HARVEST[o.t]; if (!h) return null;
  if (o.t === 'tree' && o.stump) return { blocked: 'Souche — repousse bientôt' };
  if (o.t === 'rock' && o.small) return { blocked: 'Rocher épuisé — repousse bientôt' };
  if (o.t === 'bush' && o.empty) return { blocked: 'Les baies repoussent…' };
  const lvl = h.tool ? (S.tools[h.tool] || 0) : 1;
  if (h.need && lvl < h.need) return { blocked: 'Il faut une ' + TOOLS[h.tool].n.toLowerCase() };
  if (o.t === 'rock' && o.k !== 'stone') { const req = o.k === 'iron' ? 3 : 1; if (S.tools.pickaxe < req) return { blocked: 'Il faut une pioche ' + (req === 3 ? 'en cuivre' : '') + ' pour ce minerai' }; }
  const spd = (1 + .45 * lvl) * (1 + (S.upgrades.speed || 0) * .15) * (ownsF('bed') ? 1.05 : 1) * (S.mode === 'zen' ? 1.4 : 1);
  return { dur: h.base / spd, lvl };
}
function harvestHit(x, y) {
  const o = objAt(x, y); if (!o) return null;
  const info = harvestInfo(o); if (!info || info.blocked) return null;
  const h = HARVEST[o.t], lvl = info.lvl, luck = (S.upgrades.luck || 0) * .1 + (S.mode === 'zen' ? .1 : 0);
  const got = {};
  const add = (r, n) => { const a = give(r, n); if (a) got[r] = (got[r] || 0) + a; S.stats.harvest[r] = (S.stats.harvest[r] || 0) + a; };
  o.hp--;
  if (o.t === 'tree') { add('wood', 1 + lvl); if (o.k === 1) add('berry', 1); if (o.hp <= 0) { o.stump = true; o.t0 = S.sim; if (Math.random() < .35 + luck) add('seed', 1); } }
  else if (o.t === 'rock') {
    const res = { stone: 'stone', coal: 'coal', copper: 'copper_ore', iron: 'iron_ore' }[o.k];
    add(res, o.k === 'stone' ? 1 + lvl : 1 + Math.floor(lvl / 2)); if (o.k !== 'stone' && Math.random() < .5) add('stone', 1);
    if (o.hp <= 0) { o.small = true; o.t0 = S.sim; }
  }
  else if (o.t === 'grass') { add('fiber', 1 + (Math.random() < .5 ? 1 : 0)); if (Math.random() < .4 + luck) add('seed', 1); o.gone = true; o.t0 = S.sim; }
  else if (o.t === 'bush') { add('berry', 2 + (Math.random() < luck ? 1 : 0)); if (Math.random() < .15 + luck) add('seed', 1); o.empty = true; o.t0 = S.sim; eco('berry', 'Baies sauvages'); }
  else if (o.t === 'flower') { add('flower', 1); if (Math.random() < .3 + luck) add('seed', 1); o.gone = true; o.t0 = S.sim; eco('flower', 'Fleurs cueillies'); }
  else if (o.t === 'mound') {
    add('dirt', 2 + lvl); if (Math.random() < .5) add('clay', 1 + Math.floor(Math.random() * 2));
    const r = Math.random(), ring = Math.max(Math.abs(x - 11.5), Math.abs(y - 11.5)) > 6.5;
    if (r < .12) { add('coins', 0); S.coins += 8 + Math.floor(Math.random() * 12); got.coins = 1; S.stats.dug++; Game.emit('treasure', 'coins'); }
    else if (r < .2 && ring) { add('fragment', 1); S.stats.dug++; Game.emit('treasure', 'fragment'); }
    else if (r < .3) { add('coal', 1); }
    o.gone = true; o.t0 = S.sim;
  }
  else if (o.t === 'dune') { add('sand', 2 + lvl); o.gone = true; o.t0 = S.sim; }
  if (o.t === 'tree' && got.wood) {}
  gainXP(o.t === 'tree' || o.t === 'rock' ? 1 : 1);
  Game.emit('harvest', { x, y, got, depleted: o.hp <= 0 || o.gone || o.stump || o.small || o.empty });
  return got;
}
// regrowth of natural objects + saplings, based on simulated time (works offline too)
function regrow() {
  for (const [k, o] of Object.entries(S.objs)) {
    if (o.t === 'tree' && o.stump && S.sim - o.t0 > BAL.treeRegrow) { o.stump = false; o.hp = 4; }
    else if (o.t === 'rock' && o.small && S.sim - o.t0 > BAL.rockRegrow) { o.small = false; o.hp = o.k === 'stone' ? 3 : 4; }
    else if (o.t === 'bush' && o.empty && S.sim - o.t0 > BAL.bushRegrow) { o.empty = false; o.hp = 1; }
    else if ((o.t === 'grass' || o.t === 'flower') && o.gone && S.sim - o.t0 > BAL.grassRegrow * (o.t === 'flower' ? 2 : 1)) { o.gone = false; o.hp = 1; }
    else if ((o.t === 'mound' || o.t === 'dune') && o.gone && S.sim - o.t0 > 45) { o.gone = false; o.hp = 1; }
    else if (o.t === 'sapling' && S.sim - o.t0 > BAL.saplingGrow) { S.objs[k] = { t: 'tree', hp: 4, k: Math.random() < .3 ? 1 : 0, planted: 1 }; eco('trees', 'Arbres plantés'); Game.emit('grown', k); }
  }
}

/* ---------- crafting ---------- */
function recipeState(r) {
  if (r.tech && !S.techs[r.tech]) return { locked: 'Recherche : ' + TECHS.find(t => t.id === r.tech).n };
  if (r.station === 'kitchen') { if (!ownsF('kitchen')) return { locked: 'Achète une cuisine pour ta maison' }; }
  else if (r.station && !has(r.station)) return { locked: 'Construis : ' + BUILDINGS[r.station].n };
  if (r.tool) { const cur = S.tools[r.tool] || 0; if (cur >= r.lvl) return { done: true }; if (cur < r.lvl - 1) return { locked: 'Fabrique d\'abord le niveau précédent' }; }
  return { ok: canPay(r.in) };
}
function maxCraft(r) { if (r.tool) return canPay(r.in) ? 1 : 0; let m = Infinity; for (const [k, v] of Object.entries(r.in)) m = Math.min(m, Math.floor((S.inv[k] || 0) / v)); for (const [k, v] of Object.entries(r.out)) m = Math.min(m, Math.floor(free(k) / v)); return m === Infinity ? 0 : m; }
function craft(id, n = 1) {
  const r = RECIPES.find(x => x.id === id); const st = recipeState(r);
  if (st.locked || st.done) return 0;
  let made = 0;
  for (let i = 0; i < n; i++) {
    if (!canPay(r.in)) break;
    if (r.out && Object.entries(r.out).some(([k, v]) => free(k) < v)) { Game.emit('full', Object.keys(r.out)[0]); break; }
    pay(r.in);
    if (r.tool) { S.tools[r.tool] = r.lvl; } else for (const [k, v] of Object.entries(r.out)) give(k, v);
    made++;
    const outKey = r.tool ? r.tool : Object.keys(r.out)[0];
    const first = !S.stats.crafted[outKey];
    S.stats.crafted[outKey] = (S.stats.crafted[outKey] || 0) + (r.out ? r.out[outKey] || 1 : 1);
    gainXP(first ? 12 : 2);
    if (r.tool) break;
  }
  if (made) { Game.emit('craft', { r, n: made }); journal('Fabriqué : ' + r.n + (made > 1 ? ' ×' + made : '')); }
  return made;
}

/* ---------- building ---------- */
function buildState(id) {
  const d = BUILDINGS[id];
  if (d.tech && !S.techs[d.tech]) return { locked: 'Recherche : ' + TECHS.find(t => t.id === d.tech).n };
  if (d.unique && has(id)) return { locked: 'Déjà construit' };
  if (id !== 'workbench' && id !== 'house' && id !== 'chest' && id !== 'fence' && id !== 'path' && !has('workbench')) return { locked: 'Construis d\'abord un établi' };
  return { ok: canPay(d.cost) };
}
function canPlace(id, x, y, ignore) {
  const t = terr(x, y); if (!t || !unlocked(x, y)) return 'Hors de la zone';
  if (t === 'w') return 'Dans l\'eau';
  const b = buildAt(x, y); if (b && b !== ignore) return 'Occupé';
  const o = objAt(x, y); if (o && !(o.t === 'grass' && o.gone) && !(o.t === 'flower' && o.gone) && !(o.t === 'mound' && o.gone)) return 'Un objet gêne';
  if (Math.floor(S.pos.x) === x && Math.floor(S.pos.y) === y && !BUILDINGS[id].walk) return 'Lumi est là';
  return null;
}
function place(id, x, y) {
  const d = BUILDINGS[id]; const st = buildState(id);
  if (st.locked || canPlace(id, x, y) || !pay(d.cost)) return false;
  delete S.objs[key(x, y)];
  if (d.plant) { S.objs[key(x, y)] = { t: 'sapling', t0: S.sim }; S.stats.saplings++; gainXP(5); Game.emit('built', { id, x, y }); return true; }
  const b = { uid: S.nextId++, t: id, x, y, lvl: 1, acc: 0, st: 'ok' };
  if (id === 'garden') b.crop = null;
  S.builds.push(b);
  const first = !S.stats.built[id]; S.stats.built[id] = (S.stats.built[id] || 0) + 1;
  if (!S.discB[id]) S.discB[id] = 1;
  gainXP(first ? 25 : 5);
  if (id === 'flowerbed') eco('flowerbed', 'Parterre de fleurs');
  if (id === 'pond') eco('pond', 'Bassin et poissons');
  if (id === 'beehive') eco('bees', 'Abeilles');
  journal('Construit : ' + d.n);
  Game.emit('built', { id, x, y, b });
  return true;
}
function moveBuild(b, x, y) { if (canPlace(b.t, x, y, b)) return false; b.x = x; b.y = y; Game.emit('built', { id: b.t, x, y, b, moved: 1 }); return true; }
function removeBuild(b) { const d = BUILDINGS[b.t]; if (b.t === 'house') return false; S.builds = S.builds.filter(z => z !== b); for (const [k, v] of Object.entries(d.cost)) give(k, v, true); Game.emit('removed', b); return true; }
function upgradeCost(b) { const d = BUILDINGS[b.t]; if (!d.maxLvl || b.lvl >= d.maxLvl) return null; if (d.up) return d.up[b.lvl]; const m = b.lvl + 1; const c = {}; for (const [k, v] of Object.entries(d.cost)) c[k] = Math.ceil(v * m * 1.2); if (b.lvl >= 2) c.gear = (c.gear || 0) + 1; return c; }
function upgradeLock(b) {
  if (b.t === 'house') { if (b.lvl === 1 && !S.techs.habitat) return 'Recherche : Habitat'; if (b.lvl >= 2 && !S.techs.architecture) return 'Recherche : Architecture'; }
  else if (b.lvl >= 2 && !S.techs.mechanics) return 'Recherche : Mécanique';
  return null;
}
function upgrade(b) { const c = upgradeCost(b); if (!c || upgradeLock(b) || !pay(c)) return false; b.lvl++; gainXP(20); journal(BUILDINGS[b.t].n + ' → niveau ' + b.lvl); Game.emit('upgrade', b); return true; }
function expandCost() { return BAL.expandCost[S.expand]; }
function expandLock() { if (S.expand >= 3) return 'Terrain au maximum'; if (S.expand === 1 && !S.techs.masonry) return 'Recherche : Maçonnerie'; if (S.expand === 2 && !S.techs.architecture) return 'Recherche : Architecture'; return null; }
function expandLand() { const c = expandCost(); if (!c || expandLock() || !pay(c)) return false; S.expand++; S.stats.expand++; gainXP(40); journal('Le terrain s\'agrandit ! Nouvelles zones à explorer.'); Game.emit('expand', S.expand); return true; }

/* ---------- farming ---------- */
function plant(b, crop) {
  if (b.crop) return false;
  const seedCost = crop === 'flower' ? { seed: 1, flower: 1 } : { seed: 1 };
  if (!pay(seedCost)) return false;
  b.crop = crop; b.t0 = S.sim; b.grow = 0; b.wet = false; S.stats.planted++; gainXP(4); Game.emit('plant', b); return true;
}
function cropStage(b) { if (!b.crop) return -1; const p = b.grow / BAL.cropGrow; return p >= 1 ? 2 : p >= .45 ? 1 : 0; }
function water(b) { if (!b.crop || b.wet || !S.tools.can) return false; b.wet = true; Game.emit('water', b); return true; }
function harvestCrop(b) {
  if (cropStage(b) < 2) return null;
  const got = {}; const luck = (S.upgrades.luck || 0) * .1;
  if (b.crop === 'flower') { got.flower = give('flower', 3); eco('flowerbed', 'Parterre de fleurs'); }
  else { got.veggie = give('veggie', 2 + (Math.random() < .5 ? 1 : 0) + (S.tools.can >= 2 ? 1 : 0)); eco('crops', 'Cultures'); }
  if (Math.random() < .6 + luck) got.seed = give('seed', 1 + (Math.random() < .3 ? 1 : 0));
  b.crop = null; b.wet = false; S.stats.crops++; gainXP(8);
  Game.emit('harvest', { x: b.x, y: b.y, got, crop: true }); return got;
}

/* ---------- research ---------- */
function techCost(t) { return Math.ceil(t.cost * (ownsF('computer') ? .9 : 1)); }
function techState(t) { if (S.techs[t.id]) return 'done'; if (t.soon) return 'soon'; if (!t.req.every(r => S.techs[r])) return 'locked'; return S.rp >= techCost(t) ? 'ready' : 'afford'; }
function research(id) { const t = TECHS.find(x => x.id === id); if (techState(t) !== 'ready') return false; S.rp -= techCost(t); S.techs[id] = true; S.stats.techs++; gainXP(15 + t.cost); journal('Recherche terminée : ' + t.n); Game.emit('tech', t); return true; }

/* ---------- economy: machines, energy, creatures (simulation by ticks, not per frame) ---------- */
const lvlMult = l => [0, 1, 1.6, 2.3, 3][l] || 1;
function energySupply() { let e = 3; for (const b of S.builds) if (BUILDINGS[b.t].energy > 0) e += BUILDINGS[b.t].energy * lvlMult(b.lvl); if (S.buds.some(c => c.sp === 'sparky')) e += 2; return Math.floor(e); }
function flowersOnMap() { let n = 0; for (const o of Object.values(S.objs)) if (o.t === 'flower' && !o.gone) n++; n += count('flowerbed') * 3; return n; }
// dt in seconds. Returns gains map. Used live (dt≈1) and for offline catch-up (dt≈10).
function economyStep(dt, gains) {
  let supply = energySupply(), used = 0;
  const bh = has('budhouse') ? 1.25 : 1;
  for (const b of S.builds) {
    const d = BUILDINGS[b.t]; if (!d.prod && !d.convert) continue;
    const need = d.energy < 0 ? -d.energy : 0;
    if (need && used + need > supply) { b.st = 'Manque d\'énergie'; continue; }
    used += need;
    const m = lvlMult(b.lvl);
    if (d.prod) {
      if (b.t === 'beehive' && flowersOnMap() < 2) { b.st = 'Pas assez de fleurs'; continue; }
      b.acc = (b.acc || 0);
      let anyRoom = false;
      for (const [r, perMin] of Object.entries(d.prod)) {
        if (r === 'rp') { const v = perMin / 60 * dt * m * (ownsF('shelf') ? 1.15 : 1); b['f_' + r] = (b['f_' + r] || 0) + v; const w = Math.floor(b['f_' + r]); if (w) { b['f_' + r] -= w; S.rp += w; gains.rp = (gains.rp || 0) + w; } anyRoom = true; continue; }
        if (r === 'copper_ore' && !S.techs.metal && b.t === 'mine') continue;
        const v = perMin / 60 * dt * m; b['f_' + r] = (b['f_' + r] || 0) + v; const w = Math.floor(b['f_' + r]);
        if (w) { b['f_' + r] -= w; const a = give(r, w, true); if (a) { gains[r] = (gains[r] || 0) + a; anyRoom = true; } } else if (free(r) > 0) anyRoom = true;
      }
      b.st = anyRoom ? 'ok' : 'Stockage plein';
    } else if (d.convert) {
      const cyc = d.convert.sec / m; b.acc = (b.acc || 0) + dt; let st = 'ok';
      while (b.acc >= cyc) {
        if (!canPay(d.convert.in)) { st = 'Manque de matière première'; b.acc = Math.min(b.acc, cyc); break; }
        if (Object.entries(d.convert.out).some(([k, v]) => free(k) < v)) { st = 'Stockage plein'; b.acc = Math.min(b.acc, cyc); break; }
        b.acc -= cyc; for (const [k, v] of Object.entries(d.convert.in)) S.inv[k] -= v;
        for (const [k, v] of Object.entries(d.convert.out)) { give(k, v, true); gains[k] = (gains[k] || 0) + v; }
      }
      b.st = st;
    }
  }
  S.energyUsed = used; S.energy = supply;
  // crops grow
  for (const b of S.builds) if (b.t === 'garden' && b.crop && b.grow < BAL.cropGrow) b.grow = Math.min(BAL.cropGrow, b.grow + dt * (b.wet ? 1 + BAL.waterBoost * (1 + S.tools.can) : 1) * (S.mode === 'zen' ? 1.5 : 1));
  // creatures (rate-based production; visible movement is in the renderer)
  for (const c of S.buds) {
    const sp = CREATURES.find(z => z.id === c.sp); if (!sp.sec) continue;
    if (c.rest) continue;
    c.acc = (c.acc || 0) + dt * bh * (1 + (c.lvl - 1) * .06);
    while (c.acc >= sp.sec) {
      c.acc -= sp.sec;
      if (sp.res && sp.res !== 'energy') { if (sp.id === 'buzzy' && flowersOnMap() < 2) break; const a = give(sp.res, 1, true); if (a) gains[sp.res] = (gains[sp.res] || 0) + a; else { c.st = 'Stockage plein'; break; } }
      if (sp.id === 'sprouty') { const g = S.builds.filter(b => b.t === 'garden' && b.crop && b.grow < BAL.cropGrow); if (g.length) { const t = g[Math.floor(Math.random() * g.length)]; t.grow = Math.min(BAL.cropGrow, t.grow + 5); } }
      c.st = 'ok'; budXP(c, 1);
    }
  }
}
function budXP(c, n) { c.xp = (c.xp || 0) + n; while (c.lvl < 60 && c.xp >= BAL.creatureXpFor(c.lvl)) { c.xp -= BAL.creatureXpFor(c.lvl); c.lvl++; Game.emit('budlvl', c); } }
function budStage(l) { let s = 0; CREATURE_STAGES.forEach(([lv], i) => { if (l >= lv) s = i; }); return s; }
function checkCreatures() {
  const want = [];
  if (bio() >= 3) want.push('woody');
  if (has('mine')) want.push('rocky');
  if (has('beehive')) want.push('buzzy');
  if (count('garden') >= 3) want.push('sprouty');
  if (has('windmill')) want.push('sparky');
  for (const id of want) if (!S.buds.some(c => c.sp === id)) {
    const sp = CREATURES.find(c => c.id === id);
    const c = { uid: S.nextId++, sp: id, name: sp.n, lvl: 1, xp: 0, x: S.pos.x + .6, y: S.pos.y + .4 };
    S.buds.push(c); eco('bud_' + id, 'Lumibud : ' + sp.n); gainXP(30); journal('Nouveau Lumibud : ' + sp.n + ' !'); Game.emit('newbud', c);
  }
}

/* ---------- quests & achievements ---------- */
function goalValue(g) {
  const [type, k] = g;
  switch (type) {
    case 'harvest': return S.stats.harvest[k] || 0;
    case 'total': return S.stats.total[k] || 0;
    case 'build': return count(k);
    case 'tool': return S.tools[k] || 0;
    case 'tech': return S.techs[k] ? 1 : 0;
    case 'stat': return S.stats[k] || 0;
    case 'craft': return S.stats.crafted[k] || 0;
    case 'bio': return bio();
    case 'creatures': return S.buds.length;
    case 'buildings': return S.builds.length;
    case 'houseLvl': return houseLvl();
    case 'level': return S.lvl;
  }
  return 0;
}
function currentMain() { return QUESTS_MAIN.find(q => !S.quests.done[q.id]); }
function claim(q) {
  if (S.quests.done[q.id] || goalValue(q.g) < q.g[2]) return false;
  S.quests.done[q.id] = Date.now(); const r = q.rw;
  if (r.coins) S.coins += r.coins; if (r.rp) S.rp += r.rp; if (r.items) for (const [k, v] of Object.entries(r.items)) give(k, v, true);
  if (r.xp) gainXP(r.xp); journal('Mission accomplie : ' + q.n); Game.emit('quest', q); return true;
}
function checkQuests() { const m = currentMain(); if (m && goalValue(m.g) >= m.g[2]) claim(m); }
const ACH_CHECK = {
  first_tree: () => (S.stats.harvest.wood || 0) > 0, first_house: () => has('house'), first_bud: () => S.buds.length > 0,
  coins100: () => S.coins >= 100, coins1000: () => S.coins >= 1000, inventor: () => Object.values(S.stats.crafted).reduce((a, b) => a + b, 0) >= 10,
  forest: () => bio() >= 8, planter: () => S.stats.planted >= 10, automate: () => has('sawmill') || has('mine'), energy: () => has('windmill'),
  metal: () => (S.stats.crafted.copper_ingot || 0) + (S.stats.crafted.iron_ingot || 0) > 0 || (S.stats.total.copper_ingot || 0) > 0,
  lvl5: () => S.lvl >= 5, lvl10: () => S.lvl >= 10, lvl20: () => S.lvl >= 20, treasure: () => (S.stats.total.fragment || 0) > 0,
  expand3: () => S.expand >= 3, decor: () => S.furniture.length >= 5, fashion: () => S.shirt !== '#FF5C6C' || S.hat !== 'none',
  night: () => S.sawNight, budlvl5: () => S.buds.some(c => c.lvl >= 5), research5: () => S.stats.techs >= 5, village: () => S.builds.length >= 20,
  honey: () => (S.stats.total.honey || 0) > 0, pie: () => (S.stats.crafted.pie || 0) > 0,
};
function checkAch() { for (const [id, n, d] of ACHIEVEMENTS) if (!S.ach[id] && ACH_CHECK[id] && ACH_CHECK[id]()) { S.ach[id] = Date.now(); S.coins += 10; Game.emit('ach', { id, n, d }); journal('Succès : ' + n); } }

/* ---------- shop ---------- */
function sell(res, n) { n = Math.min(n, S.inv[res] || 0); if (n <= 0) return 0; const v = RES[res].sell * n; S.inv[res] -= n; S.coins += v; S.stats.soldCoins += v; gainXP(Math.ceil(n / 5)); Game.emit('sell', { res, n, v }); return v; }
function buy(item) { if (item.lvl && S.lvl < item.lvl) return false; if (S.coins < item.price) return false; for (const [k, v] of Object.entries(item.give)) if (free(k) < v) { Game.emit('full', k); return false; } S.coins -= item.price; for (const [k, v] of Object.entries(item.give)) give(k, v); Game.emit('buy', item); return true; }
function buyUpgrade(u) { const l = S.upgrades[u.id] || 0; if (l >= u.price.length || S.coins < u.price[l]) return false; S.coins -= u.price[l]; S.upgrades[u.id] = l + 1; gainXP(10); Game.emit('buy', u); return true; }
function buyFurniture(f) { if (ownsF(f.id) || S.coins < f.price) return false; S.coins -= f.price; S.furniture.push(f.id); gainXP(5); journal('Nouveau meuble : ' + f.n); Game.emit('buy', f); return true; }
function buyOutfit(o, isHat) { const list = isHat ? S.hats : S.outfits; if (list.includes(o.id)) { if (isHat) S.hat = o.id; else S.shirt = o.shirt; Game.emit('outfit'); return true; } if ((o.lvl && S.lvl < o.lvl) || S.coins < o.price) return false; S.coins -= o.price; list.push(o.id); if (isHat) S.hat = o.id; else S.shirt = o.shirt; Game.emit('outfit'); return true; }

/* ---------- offline progress ---------- */
function catchUp(ms) {
  const sec = Math.min(ms / 1000, BAL.offlineMaxHours * 3600); if (sec < 30) return null;
  const gains = {}; const before = Object.values(S.techs).length;
  let left = sec; while (left > 0) { const dt = Math.min(10, left); economyStep(dt, gains); left -= dt; }
  S.sim += sec; regrow();
  return { sec, gains };
}

/* ---------- save system (localStorage, backup copy, validation, import/export) ---------- */
const Save = {
  KEY: 'lumiplanet.slot.', BK: 'lumiplanet.backup.', META: 'lumiplanet.meta',
  ok() { try { localStorage.setItem('lp.t', '1'); localStorage.removeItem('lp.t'); return true; } catch (e) { return false; } },
  validate(o) { return o && typeof o === 'object' && typeof o.v === 'number' && typeof o.tiles === 'string' && o.tiles.length === MAP * MAP && o.inv && Array.isArray(o.builds) && o.objs && o.pos; },
  migrate(o) {
    if (o.v < 2) { o.eco = o.eco || {}; o.hats = o.hats || ['none']; o.hat = o.hat || 'none'; o.stats.techs = o.stats.techs || 0; o.v = 2; }
    o.mode = o.mode || 'adventure'; o.upgrades = o.upgrades || {}; o.furniture = o.furniture || []; o.journal = o.journal || [];
    return o;
  },
  write(slot, state) {
    state.lastSaved = Date.now(); const json = JSON.stringify(state);
    try { JSON.parse(json); } catch (e) { return false; }
    try { const prev = localStorage.getItem(this.KEY + slot); if (prev) localStorage.setItem(this.BK + slot, prev); localStorage.setItem(this.KEY + slot, json); return true; } catch (e) { return false; }
  },
  read(slot) {
    for (const k of [this.KEY, this.BK]) { try { const raw = localStorage.getItem(k + slot); if (!raw) continue; const o = JSON.parse(raw); if (this.validate(o)) return this.migrate(o); } catch (e) { } }
    return null;
  },
  list() { const out = []; for (let i = 1; i <= 3; i++) out.push(this.read(i)); return out; },
  remove(slot) { try { localStorage.removeItem(this.KEY + slot); localStorage.removeItem(this.BK + slot); } catch (e) { } },
  getSettings() { try { return Object.assign({ vol: .7, music: .35, sfx: .8, mute: false, reduce: false, theme: 'classic', quality: 'high', lastSlot: 1 }, JSON.parse(localStorage.getItem(this.META) || '{}')); } catch (e) { return { vol: .7, music: .35, sfx: .8, mute: false, reduce: false, theme: 'classic', quality: 'high', lastSlot: 1 }; } },
  setSettings(s) { try { localStorage.setItem(this.META, JSON.stringify(s)); } catch (e) { } },
};

/* ---------- data validation (run at load and in tests) ---------- */
function validateData() {
  const errs = [];
  const chk = (obj, where) => Object.keys(obj || {}).forEach(k => { if (!RES[k] && k !== 'coins') errs.push(where + ' → ressource inconnue ' + k); });
  for (const [id, b] of Object.entries(BUILDINGS)) { chk(b.cost, 'bâtiment ' + id); if (b.tech && !TECHS.find(t => t.id === b.tech)) errs.push('bâtiment ' + id + ' → tech inconnue'); (b.up || []).forEach(u => u && chk(u, 'amélioration ' + id)); if (b.prod) Object.keys(b.prod).forEach(k => { if (!RES[k] && k !== 'rp') errs.push('prod ' + id + ' ' + k); }); }
  RECIPES.forEach(r => { chk(r.in, 'recette ' + r.id); chk(r.out, 'recette ' + r.id); if (r.station && r.station !== 'kitchen' && !BUILDINGS[r.station]) errs.push('recette ' + r.id + ' station'); });
  TECHS.forEach(t => t.req.forEach(q => { if (!TECHS.find(z => z.id === q)) errs.push('tech ' + t.id + ' prérequis ' + q); }));
  const ids = new Set(); [...QUESTS_MAIN, ...QUESTS_SIDE].forEach(q => { if (ids.has(q.id)) errs.push('mission dupliquée ' + q.id); ids.add(q.id); });
  // circular / impossible recipe check: every resource used must be obtainable from a non-recipe source or a recipe
  const natural = new Set(['wood', 'stone', 'fiber', 'seed', 'dirt', 'berry', 'veggie', 'flower', 'clay', 'coal', 'copper_ore', 'iron_ore', 'sand', 'honey', 'fragment']);
  const makeable = new Set([...natural]); let changed = true;
  while (changed) { changed = false; for (const r of RECIPES) if (r.out && Object.keys(r.in).every(k => makeable.has(k))) for (const k of Object.keys(r.out)) if (!makeable.has(k)) { makeable.add(k); changed = true; } for (const b of Object.values(BUILDINGS)) if (b.convert && Object.keys(b.convert.in).every(k => makeable.has(k))) for (const k of Object.keys(b.convert.out)) if (!makeable.has(k)) { makeable.add(k); changed = true; } }
  Object.keys(RES).forEach(k => { if (!makeable.has(k)) errs.push('ressource impossible à obtenir : ' + k); });
  return errs;
}
