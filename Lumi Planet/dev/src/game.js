/* ================= GAME — loop, input, player, creatures AI, UI panels ================= */
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ico = (id, cls = '') => `<img class="ico ${cls}" src="${Art.icon(id)}" alt="">`;
const fmt = n => n >= 10000 ? (n / 1000).toFixed(1) + 'k' : Math.floor(n).toString();
const costHTML = c => Object.entries(c).map(([k, v]) => { const have = k === 'coins' ? S.coins : (S.inv[k] || 0); return `<span class="cost ${have >= v ? '' : 'no'}" title="${k === 'coins' ? 'LumiCoins' : esc(RES[k].n)}">${ico(k === 'coins' ? 'coin' : k)}${v}</span>`; }).join('');

const Game = {
  settings: Save.getSettings(), slot: 1, mode: 'title', paused: false, speed: 1, dev: location.hash === '#dev',
  view: { hover: null, ghost: null, target: null, player: { state: 'idle', face: 1 } },
  listeners: [], emit(ev, d) { UI.onEvent(ev, d); },
};
if (!Game.settings.keys) Game.settings.keys = { inv: 'e', build: 'b', craft: 'c', map: 'm' };

/* ---------- player ---------- */
const Player = {
  path: null, task: null, actT: 0, keys: {}, stepT: 0,
  goTo(x, y, task) {
    this.task = task || null;
    const sx = Math.floor(S.pos.x), sy = Math.floor(S.pos.y);
    let goals = [[x, y]];
    if (task && task.adj) goals = [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1], [x + 1, y + 1], [x - 1, y - 1], [x + 1, y - 1], [x - 1, y + 1]].filter(([a, b]) => !blocks(a, b));
    if (task && task.adj && Math.abs(S.pos.x - (x + .5)) <= 1.6 && Math.abs(S.pos.y - (y + .5)) <= 1.6) { this.path = []; return true; }
    if (!goals.length) { UI.toast('Inaccessible', 'error'); return false; }
    const p = findPath(sx, sy, goals);
    if (!p) { UI.toast('Lumi ne peut pas aller là', 'error'); this.task = null; return false; }
    this.path = p; Game.view.target = task ? { x, y } : { x, y }; return true;
  },
  update(dt) {
    const k = this.keys; let dx = 0, dy = 0;
    if (k.up) { dx -= 1; dy -= 1; } if (k.down) { dx += 1; dy += 1; } if (k.left) { dx -= 1; dy += 1; } if (k.right) { dx += 1; dy -= 1; }
    const spd = 3.3 * (1 + (S.upgrades.boots || 0) * .12) * dt;
    const pv = Game.view.player;
    if (dx || dy) {
      this.path = null; this.task = null; this.actT = 0; Game.view.target = null;
      const l = Math.hypot(dx, dy); dx = dx / l * spd; dy = dy / l * spd;
      const nx = S.pos.x + dx, ny = S.pos.y + dy, r = .22;
      const free = (x, y) => !blocks(Math.floor(x + Math.sign(dx) * r), Math.floor(y)) && !blocks(Math.floor(x), Math.floor(y + Math.sign(dy) * r)) && !blocks(Math.floor(x), Math.floor(y));
      if (free(nx, S.pos.y)) S.pos.x = nx; if (free(S.pos.x, ny)) S.pos.y = ny;
      pv.state = 'walk'; pv.face = (dx - dy) >= 0 ? 1 : -1; this.footstep(dt); Render.cam.follow = true; return;
    }
    if (this.path && this.path.length) {
      const [tx, ty] = this.path[0], gx = tx + .5, gy = ty + .5, ddx = gx - S.pos.x, ddy = gy - S.pos.y, d = Math.hypot(ddx, ddy);
      if (d < spd) { S.pos.x = gx; S.pos.y = gy; this.path.shift(); } else { S.pos.x += ddx / d * spd; S.pos.y += ddy / d * spd; }
      pv.state = 'walk'; if (Math.abs(ddx - ddy) > .01) pv.face = (ddx - ddy) >= 0 ? 1 : -1; this.footstep(dt); return;
    }
    this.path = null;
    const t = this.task;
    if (t) {
      const tx = t.x + .5, ty = t.y + .5; if (Math.abs(tx - S.pos.x - (ty - S.pos.y)) > .05) pv.face = (tx - S.pos.x) - (ty - S.pos.y) >= 0 ? 1 : -1;
      if (t.kind === 'harvest') {
        const o = objAt(t.x, t.y); const info = o && harvestInfo(o);
        if (!o || !info || info.blocked || o.gone) { if (info && info.blocked && !t.started) UI.toast(info.blocked, 'error'); this.task = null; Game.view.target = null; pv.state = 'idle'; return; }
        t.started = true; pv.state = 'act'; this.actT += dt;
        if (this.actT >= info.dur) {
          this.actT = 0; o.shake = .15;
          const got = harvestHit(t.x, t.y);
          if (!got || !Object.keys(got).length) { this.task = null; pv.state = 'idle'; return; }
          const still = objAt(t.x, t.y); const i2 = still && harvestInfo(still);
          if (!i2 || i2.blocked || still.gone) { this.task = null; Game.view.target = null; pv.state = 'idle'; }
        }
        return;
      }
      if (t.kind === 'do') { pv.state = 'act'; this.actT += dt; if (this.actT > .35) { this.actT = 0; this.task = null; Game.view.target = null; pv.state = 'idle'; t.fn(); } return; }
    }
    pv.state = 'idle';
  },
  footstep(dt) { this.stepT += dt; if (this.stepT > .28) { this.stepT = 0; Audio2.play('step'); } },
};

/* ---------- Lumibud wandering (visual) ---------- */
function updateBuds(dt) {
  for (const c of S.buds) {
    const sp = CREATURES.find(z => z.id === c.sp);
    if (c.working > 0) { c.working -= dt; continue; }
    if (!c.tx || Math.hypot(c.tx - c.x, c.ty - c.y) < .1) {
      if (c.tx && c.arrived !== c.tx + ',' + c.ty) { c.arrived = c.tx + ',' + c.ty; c.working = 2 + Math.random() * 2; c.tx = null; continue; }
      let cands = [];
      if (sp.target === 'tree' || sp.target === 'rock' || sp.target === 'flower') for (const [k2, o] of Object.entries(S.objs)) { if (o.t === sp.target && !o.stump && !o.small && !o.gone) { const [x, y] = k2.split(',').map(Number); if (unlocked(x, y)) cands.push([x + .5 + (Math.random() - .5) * .3, y + 1.05]); } }
      for (const b of S.builds) if (b.t === sp.target || (sp.target === 'flower' && (b.t === 'flowerbed' || b.t === 'beehive'))) cands.push([b.x + .5, b.y + 1.05]);
      if (!cands.length) { const h = S.builds.find(b => b.t === 'budhouse') || { x: Math.floor(S.pos.x), y: Math.floor(S.pos.y) }; cands.push([h.x + .5 + (Math.random() - .5) * 2, h.y + 1 + Math.random()]); }
      const pick = cands[Math.floor(Math.random() * cands.length)]; c.tx = clamp(pick[0], .5, MAP - .5); c.ty = clamp(pick[1], .5, MAP - .5); c.arrived = null;
    }
    const dx = c.tx - c.x, dy = c.ty - c.y, d = Math.hypot(dx, dy), v = 1.3 * dt;
    if (d <= v) { c.x = c.tx; c.y = c.ty; } else { c.x += dx / d * v; c.y += dy / d * v; }
    c.face = (dx - dy) >= 0 ? 1 : -1;
  }
}
function budWorkingFlag() { for (const c of S.buds) c.working = c.working > 0 ? c.working : 0; }

/* ---------- quest hints (in-world tutorial) ---------- */
function nearest(pred) { let best = null, bd = 1e9; for (const [k2, o] of Object.entries(S.objs)) if (pred(o)) { const [x, y] = k2.split(',').map(Number); if (!unlocked(x, y)) continue; const d = Math.hypot(x - S.pos.x, y - S.pos.y); if (d < bd) { bd = d; best = { x, y }; } } return best; }
function questHint() {
  const q = currentMain(); if (!q) return null;
  const [type, k] = q.g;
  if (q.id === 'm1') return { tile: nearest(o => o.t === 'tree' && !o.stump) };
  if (q.id === 'm2') return { tile: nearest(o => o.t === 'rock' && o.k === 'stone' && !o.small) };
  if (type === 'build') { if (q.id === 'm8' && (S.inv.dirt || 0) < 3) return S.tools.shovel ? { tile: nearest(o => o.t === 'mound' && !o.gone) } : { nav: 'craft' }; if (q.id === 'm14' && !S.techs.trade) return { nav: 'research' }; return { nav: 'build' }; }
  if (type === 'tool' || type === 'craft') return { nav: 'craft' };
  if (type === 'tech') return { nav: 'research' };
  if (q.id === 'm9' || q.id === 'm11') { const g2 = S.builds.find(b => b.t === 'garden'); return g2 ? { tile: { x: g2.x, y: g2.y } } : null; }
  if (q.id === 'm12') return { tile: nearest(o => (o.t === 'flower' || o.t === 'bush') && !o.gone && !o.empty) };
  if (q.id === 'm15') return { nav: 'shop' };
  if (q.id === 'm16') return { nav: 'build' };
  return null;
}

/* ---------- main loop ---------- */
let last = performance.now(), tickAcc = 0, saveAcc = 0, fpsT = 0, fpsN = 0, fps = 0;
function loop(now) {
  let dt = Math.min(.05, (now - last) / 1000); last = now;
  fpsT += dt; fpsN++; if (fpsT > 1) { fps = fpsN; fpsN = 0; fpsT = 0; }
  if (Game.mode === 'play' && S && !Game.paused) {
    dt *= Game.speed;
    S.sim += dt; Player.update(dt); updateBuds(dt);
    const cam = Render.cam;
    if (cam.follow) { const k = Math.min(1, dt * 5); cam.x += (S.pos.x - cam.x) * k; cam.y += (S.pos.y - cam.y) * k; }
    tickAcc += dt; saveAcc += dt / Game.speed;
    if (tickAcc >= 1) { const gains = {}; economyStep(tickAcc, gains); tickAcc = 0; regrow(); checkCreatures(); checkQuests(); checkAch(); UI.tick(gains); Audio2.setMood(Render.nightAmount() > .5 ? 'night' : 'day'); }
    if (saveAcc >= BAL.autosaveSec) { saveAcc = 0; UI.save(true); }
    const h = questHint(); Game.view.hint = h; Game.view.target = Player.task ? Game.view.target : (h && h.tile) || null;
    Render.draw(dt, Game.view);
    UI.hintArrow(h);
    if (Game.dev) $('#fps').textContent = fps + ' FPS · ×' + Game.speed;
  }
  requestAnimationFrame(loop);
}

/* ---------- input ---------- */
const Input = (() => {
  const pts = new Map(); let downAt = null, moved = false, pinch0 = null, panStart = null;
  function tileAt(e) { const w = Render.css2w(e.clientX, e.clientY); return { x: Math.floor(w.x), y: Math.floor(w.y) }; }
  function init(cv) {
    cv.addEventListener('pointerdown', e => { Audio2.start(); cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (pts.size === 1) { downAt = { x: e.clientX, y: e.clientY, t: performance.now() }; moved = false; panStart = { cx: Render.cam.x, cy: Render.cam.y }; } else if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch0 = { d: Math.hypot(a.x - b.x, a.y - b.y), z: Render.cam.z }; moved = true; } });
    cv.addEventListener('pointermove', e => {
      const t = tileAt(e); Game.view.hover = (Game.mode === 'play' && unlocked(t.x, t.y)) ? t : null;
      if (Game.view.ghost) { Game.view.ghost.x = t.x; Game.view.ghost.y = t.y; Game.view.ghost.err = canPlace(Game.view.ghost.id, t.x, t.y, Game.view.ghost.moving); UI.buildBar(); }
      if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 2 && pinch0) { const [a, b] = [...pts.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); Render.cam.z = clamp(pinch0.z * d / pinch0.d, .5, 3); return; }
      if (downAt && Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) > 10) moved = true;
      if (moved && pts.size === 1 && !Game.view.ghost) { const PX = Game.settings.theme === 'premium' ? 2 : 3; const du = (e.clientX - downAt.x) / PX / (16 * Render.cam.z), dv = (e.clientY - downAt.y) / PX / (8 * Render.cam.z); Render.cam.follow = false; Render.cam.x = panStart.cx - (du + dv) / 2; Render.cam.y = panStart.cy - (dv - du) / 2; UI.showRecenter(true); }
    });
    const up = e => { const was = pts.has(e.pointerId); pts.delete(e.pointerId); if (pts.size < 2) pinch0 = null; if (!was || moved || pts.size) { if (!pts.size) downAt = null; return; } const long = downAt && performance.now() - downAt.t > 520; downAt = null; tap(tileAt(e), long, e); };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', e => { pts.delete(e.pointerId); downAt = null; });
    cv.addEventListener('wheel', e => { e.preventDefault(); Render.cam.z = clamp(Render.cam.z * (e.deltaY > 0 ? .9 : 1.1), .5, 3); }, { passive: false });
    cv.addEventListener('contextmenu', e => e.preventDefault());
    window.addEventListener('keydown', e => {
      if (e.target.matches('input,textarea,select')) return;
      if (UI.rebinding) { e.preventDefault(); Game.settings.keys[UI.rebinding] = e.key.toLowerCase(); UI.rebinding = null; Save.setSettings(Game.settings); UI.refresh(); return; }
      Audio2.start();
      const k = e.key.toLowerCase(), K = Game.settings.keys, P = Player.keys;
      if (Game.mode !== 'play') { if (k === 'escape' && Game.mode === 'intro') UI.endIntro(); return; }
      if (['w', 'arrowup', 'z'].includes(k)) P.up = 1; else if (['s', 'arrowdown'].includes(k)) P.down = 1; else if (['a', 'arrowleft', 'q'].includes(k)) P.left = 1; else if (['d', 'arrowright'].includes(k)) P.right = 1;
      else if (k === 'escape') { if (Game.view.ghost) UI.cancelBuild(); else if (UI.cur || UI.ctxOpen) { UI.close(); UI.closeCtx(); } else UI.pause(!Game.paused); }
      else if (k === ' ') { e.preventDefault(); contextAction(); }
      else if (k === K.inv) UI.toggle('inv'); else if (k === K.build) UI.toggle('build'); else if (k === K.craft) UI.toggle('craft'); else if (k === K.map) UI.overview();
      else if (k === 'r' && Game.view.ghost) { Game.view.ghost.flip = !Game.view.ghost.flip; }
      if (k.startsWith('arrow')) e.preventDefault();
    });
    window.addEventListener('keyup', e => { const k = e.key.toLowerCase(), P = Player.keys; if (['w', 'arrowup', 'z'].includes(k)) P.up = 0; else if (['s', 'arrowdown'].includes(k)) P.down = 0; else if (['a', 'arrowleft', 'q'].includes(k)) P.left = 0; else if (['d', 'arrowright'].includes(k)) P.right = 0; });
    window.addEventListener('blur', () => { for (const k2 in Player.keys) Player.keys[k2] = 0; });
  }
  function tap(t, long) {
    if (Game.mode !== 'play' || Game.paused) return;
    const gh = Game.view.ghost;
    if (gh) { gh.x = t.x; gh.y = t.y; gh.err = canPlace(gh.id, t.x, t.y, gh.moving); if (gh.err) { UI.toast(gh.err, 'error'); Audio2.play('error'); return; } UI.confirmPlace(); return; }
    // creature?
    const bud = S.buds.find(c => Math.abs(c.x - (t.x + .5)) < .7 && Math.abs(c.y - (t.y + .5)) < .7); if (bud) { UI.budCard(bud); return; }
    const b = buildAt(t.x, t.y); if (b) { UI.buildCard(b); if (b.t === 'garden') gardenTap(b); return; }
    const o = objAt(t.x, t.y);
    if (o && HARVEST[o.t] && !o.gone) { if (long) { UI.objCard(o, t); return; } UI.closeCtx(); Player.goTo(t.x, t.y, { kind: 'harvest', x: t.x, y: t.y, adj: true }); return; }
    if (o && o.t === 'capsule') { UI.toast('La capsule de Lumi : son panneau solaire fournit ⚡3'); return; }
    if (o && o.t === 'sapling') { UI.toast('Jeune arbre : il grandit…'); return; }
    if (!unlocked(t.x, t.y)) { if (S.expand < 3) UI.toast('Zone verrouillée — agrandis ton terrain (Construire)'); return; }
    UI.closeCtx(); Player.goTo(t.x, t.y, null);
  }
  function gardenTap(b) {
    const st = cropStage(b);
    if (st === 2) Player.goTo(b.x, b.y, { kind: 'do', x: b.x, y: b.y, adj: true, fn: () => { harvestCrop(b); UI.buildCard(b); } });
    else if (st >= 0 && !b.wet && S.tools.can) Player.goTo(b.x, b.y, { kind: 'do', x: b.x, y: b.y, adj: true, fn: () => { water(b); UI.buildCard(b); } });
  }
  function contextAction() {
    const fx = Math.floor(S.pos.x), fy = Math.floor(S.pos.y); let best = null, bd = 9;
    for (let y = fy - 1; y <= fy + 1; y++) for (let x = fx - 1; x <= fx + 1; x++) { const o = objAt(x, y); if (o && HARVEST[o.t] && !o.gone) { const i = harvestInfo(o); if (i && !i.blocked) { const d = Math.hypot(x + .5 - S.pos.x, y + .5 - S.pos.y); if (d < bd) { bd = d; best = { x, y }; } } } const b = buildAt(x, y); if (b && b.t === 'garden' && cropStage(b) === 2) { best = { x, y, garden: b }; bd = 0; } }
    if (!best) { UI.toast('Rien à récolter ici'); return; }
    if (best.garden) gardenTap(best.garden); else Player.goTo(best.x, best.y, { kind: 'harvest', x: best.x, y: best.y, adj: true });
  }
  return { init, gardenTap };
})();
