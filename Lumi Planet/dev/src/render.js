/* ================= RENDERER — low-res buffer upscaled with nearest-neighbour = true pixel art ================= */
const Render = (() => {
  let cv, g, W = 0, H = 0, PX = 3;
  const cam = { x: 12, y: 12, z: 1, follow: true, shake: 0 };
  let terrCache = [], terrDirty = true, stars = [], clouds = [], nightCv = null;
  const parts = [];
  let time = 0;
  function init(canvas) {
    cv = canvas; g = cv.getContext('2d');
    for (let i = 0; i < 140; i++) stars.push([Math.random(), Math.random(), Math.random() * 6.28, Math.random() < .15]);
    for (let i = 0; i < 6; i++) clouds.push({ x: Math.random() * 1.4 - .2, y: Math.random(), s: .6 + Math.random() * .8, v: .004 + Math.random() * .006 });
    resize();
  }
  function setPX(p) { PX = p; resize(); terrDirty = true; }
  function resize() {
    const r = cv.getBoundingClientRect(); W = Math.max(1, Math.floor(r.width / PX)); H = Math.max(1, Math.floor(r.height / PX));
    cv.width = W; cv.height = H; g.imageSmoothingEnabled = false;
  }
  const w2b = (x, y) => ({ x: W / 2 + ((x - y) - (cam.x - cam.y)) * 16 * cam.z, y: H / 2 + ((x + y) - (cam.x + cam.y)) * 8 * cam.z });
  const b2w = (bx, by) => { const u = (bx - W / 2) / (16 * cam.z) + (cam.x - cam.y), v = (by - H / 2) / (8 * cam.z) + (cam.x + cam.y); return { x: (u + v) / 2, y: (v - u) / 2 }; };
  const css2w = (cx, cy) => { const r = cv.getBoundingClientRect(); return b2w((cx - r.left) / PX, (cy - r.top) / PX); };
  const w2css = (x, y) => { const r = cv.getBoundingClientRect(), p = w2b(x, y); return { x: r.left + p.x * PX, y: r.top + p.y * PX }; };

  /* ---------- terrain cache (rebuilt only when the map changes) ---------- */
  function tileVisible(x, y) {
    if (!S || x < 0 || y < 0 || x >= MAP || y >= MAP) return 0;
    if (unlocked(x, y)) return 2;
    const nb = BOUNDS[Math.min(3, S.expand + 1)];
    return (S.expand < 3 && x >= nb[0] && y >= nb[1] && x <= nb[2] && y <= nb[3]) ? 1 : 0;
  }
  function buildTerrain() {
    const prem = Game.settings.theme === 'premium';
    terrCache = [0, 1, 2].map(fr => {
      return Art.mk(MAP * 32 + 32, MAP * 16 + 48, (tg) => {
        for (let s = 0; s <= 2 * MAP; s++) for (let x = 0; x < MAP; x++) {
          const y = s - x; if (y < 0 || y >= MAP) continue;
          const vis = tileVisible(x, y); if (!vis) continue;
          const t = terr(x, y), tx = (x - y) * 16 + MAP * 16, ty = (x + y) * 8 + 4;
          tg.globalAlpha = vis === 1 ? .38 : 1;
          tg.drawImage(Art.tile(t, t === 'w' ? fr : (x * 7 + y * 13) % 3, prem), tx, ty);
          if (tileVisible(x + 1, y) !== 2 && vis === 2 || (vis === 1 && !tileVisible(x + 1, y))) tg.drawImage(Art.side(t, false), tx + 16, ty + 8);
          if (tileVisible(x, y + 1) !== 2 && vis === 2 || (vis === 1 && !tileVisible(x, y + 1))) tg.drawImage(Art.side(t, true), tx, ty + 8);
        }
        tg.globalAlpha = 1;
      });
    });
    terrDirty = false;
  }

  /* ---------- particles ---------- */
  function burst(x, y, col, n = 10, up = 1) {
    if (Game.settings.reduce) n = Math.ceil(n / 3);
    for (let i = 0; i < n; i++) parts.push({ x, y, h: .3, vx: (Math.random() - .5) * 1.6, vy: (Math.random() - .5) * 1.6, vh: (1 + Math.random() * 1.5) * up, life: .6 + Math.random() * .5, col: Array.isArray(col) ? col[i % col.length] : col, s: Math.random() < .3 ? 2 : 1 });
  }
  function smoke(x, y, h) { parts.push({ x, y, h, vx: .05, vy: -.05, vh: .5, life: 2.2, col: 'rgba(240,240,250,.7)', s: 2, smoke: 1 }); }

  /* ---------- day / night ---------- */
  function nightAmount() { const t = (S.sim % BAL.dayLength) / BAL.dayLength; if (t < .55) return 0; if (t < .65) return (t - .55) / .1; if (t < .92) return 1; return 1 - (t - .92) / .08; }
  function lerpCol(a, b, t) { const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16); const r = Math.round(((pa >> 16) * (1 - t)) + ((pb >> 16) * t)), gg = Math.round((((pa >> 8) & 255) * (1 - t)) + (((pb >> 8) & 255) * t)), bb = Math.round(((pa & 255) * (1 - t)) + ((pb & 255) * t)); return `rgb(${r},${gg},${bb})`; }

  /* ---------- main draw ---------- */
  function draw(dt, view) {
    time += dt; if (!S) return;
    if (terrDirty) buildTerrain();
    const night = nightAmount();
    if (night > .6) S.sawNight = true;
    // sky
    const sky = g.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, lerpCol('#7cc4ff', '#19163D', night)); sky.addColorStop(1, lerpCol('#ffe9c7', '#3b2a78', night));
    g.fillStyle = sky; g.fillRect(0, 0, W, H);
    const sa = .25 + night * .75;
    for (const [sx, sy, ph, big] of stars) { const a = sa * (.5 + .5 * Math.sin(time * 2 + ph)); if (a < .08) continue; g.fillStyle = `rgba(255,255,255,${a})`; g.fillRect(Math.floor(sx * W), Math.floor(sy * H), big ? 2 : 1, 1); }
    // distant planet decoration
    g.fillStyle = lerpCol('#ff9cc6', '#7C59D1', night); g.beginPath(); g.arc(W * .86, H * .16, 6 * cam.z + 4, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(Math.round(W * .86 - 11 * cam.z - 6), Math.round(H * .16), Math.round(22 * cam.z + 12), 1);
    // clouds under the island
    for (const c of clouds) { c.x += c.v * dt * (Game.settings.reduce ? .2 : 1); if (c.x > 1.3) c.x = -.3; drawCloud(c.x * W, c.y * H, c.s, .35 + .25 * (1 - night)); }
    // terrain
    const o = w2b(0, 0), fr = Math.floor(time * 1.5) % 3, tc = terrCache[Game.settings.reduce ? 0 : fr];
    g.drawImage(tc, Math.round(o.x - MAP * 16 * cam.z), Math.round(o.y - 4 * cam.z), Math.round(tc.width * cam.z), Math.round(tc.height * cam.z));
    // locked-area fog clouds
    if (S.expand < 3) { const nb = BOUNDS[S.expand + 1], b = bounds(); for (let y = nb[1]; y <= nb[3]; y++) for (let x = nb[0]; x <= nb[2]; x++) if (!unlocked(x, y) && (x * 7 + y * 3) % 6 === 0) { const p = w2b(x + .5, y + .5); drawCloud(p.x, p.y - 4 * cam.z, cam.z * .9, .5); } }
    // hover / ghost tile
    if (view.hover && !view.ghost) diamondOutline(view.hover.x, view.hover.y, 'rgba(255,255,255,.8)');
    if (view.target) diamondOutline(view.target.x, view.target.y, '#FFDA43');
    // collect drawables
    const list = [];
    const b = bounds();
    for (let y = b[1]; y <= b[3]; y++) for (let x = b[0]; x <= b[2]; x++) { const ob = objAt(x, y); if (ob) list.push({ d: x + y + 1, k: 'o', o: ob, x, y }); }
    for (const bd of S.builds) list.push({ d: bd.x + bd.y + 1 + (BUILDINGS[bd.t].walk || bd.t === 'path' ? -.6 : 0), k: 'b', o: bd });
    for (const c of S.buds) list.push({ d: c.x + c.y, k: 'c', o: c });
    list.push({ d: S.pos.x + S.pos.y, k: 'p' });
    list.sort((a, b2) => a.d - b2.d);
    for (const it of list) {
      if (it.k === 'o') drawObj(it.o, it.x, it.y);
      else if (it.k === 'b') drawBuild(it.o, view);
      else if (it.k === 'c') drawBud(it.o);
      else drawPlayer(view.player);
    }
    // ghost
    if (view.ghost) {
      const gh = view.ghost, ok = !gh.err;
      diamondFill(gh.x, gh.y, ok ? 'rgba(46,204,138,.45)' : 'rgba(255,92,108,.5)');
      g.globalAlpha = .75; const spr = gh.id === 'sapling' ? Art.sapling(0) : Art.building(gh.id, gh.lvl || 1, 0, gh.id === 'garden' ? '' : ''); drawSprite(spr, gh.x + .5, gh.y + .5, 20, spr.height - 10, gh.flip); g.globalAlpha = 1;
    }
    // particles
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt; if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.h += p.vh * dt; if (!p.smoke) p.vh -= 4 * dt; if (p.h < 0) { p.h = 0; p.vh *= -.3; }
      const q = w2b(p.x, p.y); g.fillStyle = p.col; if (p.smoke) g.globalAlpha = Math.min(1, p.life / 2.2); const s = Math.max(1, Math.round(p.s * cam.z));
      g.fillRect(Math.round(q.x), Math.round(q.y - p.h * 16 * cam.z), s, s); g.globalAlpha = 1;
    }
    // night overlay with lights
    if (night > 0.01) drawNight(night);
  }
  function drawCloud(x, y, s, a) { g.fillStyle = `rgba(255,255,255,${a})`; const r = Math.max(3, Math.round(7 * s)); [[0, 0, 1.6], [-1, .35, 1], [1, .3, 1.1], [.4, -.45, .9]].forEach(([dx, dy, k]) => { const rr = Math.round(r * k); for (let j = -rr; j <= rr; j++) { const w = Math.round(Math.sqrt(rr * rr - j * j) * 1.6); g.fillRect(Math.round(x + dx * r * 1.4 - w), Math.round(y + dy * r + j * .55), w * 2, 1); } }); }
  function diamondPath(x, y) { const a = w2b(x, y), b2 = w2b(x + 1, y), c = w2b(x + 1, y + 1), d = w2b(x, y + 1); g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b2.x, b2.y); g.lineTo(c.x, c.y); g.lineTo(d.x, d.y); g.closePath(); }
  function diamondOutline(x, y, col) { diamondPath(x, y); g.strokeStyle = col; g.lineWidth = 1; g.stroke(); }
  function diamondFill(x, y, col) { diamondPath(x, y); g.fillStyle = col; g.fill(); }
  function drawSprite(img, wx, wy, ax, ay, flip, sq = 0) {
    const p = w2b(wx, wy), z = cam.z;
    if (flip) { g.save(); g.translate(Math.round(p.x), 0); g.scale(-1, 1); g.drawImage(img, Math.round(-ax * z), Math.round(p.y - ay * z), Math.round(img.width * z), Math.round(img.height * z)); g.restore(); return; }
    g.drawImage(img, Math.round(p.x - ax * z + sq), Math.round(p.y - ay * z), Math.round(img.width * z), Math.round(img.height * z));
  }
  function drawObj(o, x, y) {
    const cx = x + .5, cy = y + .5, sh = o.shake > 0 ? Math.round(Math.sin(time * 60) * 1.5 * cam.z) : 0; if (o.shake > 0) o.shake -= 1 / 60;
    switch (o.t) {
      case 'tree': if (o.stump) drawSprite(Art.stump(), cx, cy, 20, 50); else drawSprite(Art.tree(Game.settings.reduce ? 0 : Math.floor(time * 1.2 + x) % 2, o.k || 0), cx, cy, 20, 50, false, sh); break;
      case 'sapling': drawSprite(Art.sapling(Math.min(2, Math.floor((S.sim - o.t0) / BAL.saplingGrow * 3))), cx, cy, 20, 50); break;
      case 'rock': drawSprite(Art.rock(o.k, !!o.small), cx, cy, 20, 34, false, sh); break;
      case 'bush': drawSprite(Art.bush(!o.empty), cx, cy, 20, 34, false, sh); break;
      case 'grass': if (!o.gone) drawSprite(Art.grass(Math.floor(time * 1.5 + y) % 2), cx, cy, 16, 26); break;
      case 'flower': if (!o.gone) drawSprite(Art.wildflower(o.c || '#FF80B3'), cx, cy, 16, 26); break;
      case 'mound': if (!o.gone) drawSprite(Art.mound(), cx, cy, 16, 24); break;
      case 'dune': if (!o.gone) drawSprite(Art.dune(), cx, cy, 16, 24); break;
      case 'capsule': drawSprite(Art.capsule(), cx, cy, 20, 46); break;
    }
  }
  function drawBuild(b, view) {
    if (view.ghost && view.ghost.moving === b) return;
    let frame = 0, extra = '';
    const running = b.st === 'ok';
    if (b.t === 'windmill') frame = Game.settings.reduce ? 0 : Math.floor(time * 4 * lvlMult(b.lvl)) % 4;
    if (b.t === 'sawmill') frame = running && !Game.settings.reduce ? Math.floor(time * 8) % 3 : 0;
    if (b.t === 'furnace' || b.t === 'smelter' || b.t === 'pond' || b.t === 'beehive') frame = Math.floor(time * 3) % 2;
    if (b.t === 'garden') extra = (b.crop || '') + '|' + cropStage(b) + '|' + (b.wet ? 1 : 0);
    const spr = Art.building(b.t, b.lvl, frame, extra);
    drawSprite(spr, b.x + .5, b.y + .5, 20, spr.height - 10, b.flip, b.pop > 0 ? 0 : 0);
    if (b.pop > 0) b.pop -= 1 / 60;
    // smoke from chimneys / machines
    if (!Game.settings.reduce && Math.random() < .04) {
      if (b.t === 'house') smoke(b.x + .7, b.y + .3, (1.6 + b.lvl * .25));
      if ((b.t === 'furnace' || b.t === 'smelter') && running) smoke(b.x + .7, b.y + .3, 1.7);
      if ((b.t === 'mine' || b.t === 'ironmine') && running) burst(b.x + .5, b.y + .6, ['#a4adb8', '#6b7480'], 2, .5);
    }
    if (b.st && b.st !== 'ok' && (BUILDINGS[b.t].prod || BUILDINGS[b.t].convert)) { const p = w2b(b.x + .5, b.y + .5); const yy = Math.round(p.y - (spr.height - 6) * cam.z); g.fillStyle = '#FF5C6C'; g.fillRect(Math.round(p.x - 3 * cam.z), yy, Math.round(6 * cam.z), Math.round(6 * cam.z)); g.fillStyle = '#fff'; g.fillRect(Math.round(p.x - .5 * cam.z), yy + Math.round(1 * cam.z), Math.max(1, Math.round(cam.z)), Math.round(3 * cam.z)); }
    if (b.t === 'garden' && cropStage(b) === 2 && Math.floor(time * 2) % 2) { const p = w2b(b.x + .5, b.y + .5); g.fillStyle = '#FFDA43'; g.fillRect(Math.round(p.x), Math.round(p.y - 14 * cam.z), Math.max(1, Math.round(2 * cam.z)), Math.max(1, Math.round(2 * cam.z))); }
  }
  function drawBud(c) {
    const sp = CREATURES.find(z => z.id === c.sp), st = budStage(c.lvl);
    const fr = c.working ? Math.floor(time * 8) % 2 : Math.floor(time * 3 + c.uid) % 2;
    drawSprite(Art.bud(sp, fr, st, false), c.x, c.y, 12, 21, c.face < 0);
    if (c.working && Math.random() < .05 && !Game.settings.reduce) burst(c.x, c.y, sp.col, 2);
  }
  function drawPlayer(pv) {
    const st = pv.state, fr = st === 'walk' ? Math.floor(time * 8) % 4 : st === 'act' ? Math.floor(time * 7) % 2 : Math.floor(time * 2) % 2;
    drawSprite(Art.lumi(st, fr, S.shirt, S.hat, false), S.pos.x, S.pos.y, 8, 24, pv.face < 0);
  }
  function drawNight(n) {
    if (!nightCv || nightCv.width !== W || nightCv.height !== H) { nightCv = document.createElement('canvas'); nightCv.width = W; nightCv.height = H; }
    const dark = nightCv; { const lg = nightCv.getContext('2d'); lg.globalCompositeOperation = 'source-over'; lg.clearRect(0, 0, W, H);
      lg.fillStyle = `rgba(20,16,60,${.55 * n})`; lg.fillRect(0, 0, W, H);
      lg.globalCompositeOperation = 'destination-out';
      const light = (x, y, r, h = 0) => { const p = w2b(x, y); const R = r * cam.z; const gr = lg.createRadialGradient(p.x, p.y - h * 16 * cam.z, 0, p.x, p.y - h * 16 * cam.z, R); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); lg.fillStyle = gr; lg.fillRect(p.x - R, p.y - h * 16 * cam.z - R, R * 2, R * 2); };
      light(S.pos.x, S.pos.y, 26, .5);
      for (const b of S.builds) { if (b.t === 'lamp') light(b.x + .5, b.y + .5, 60, 1.4); if (b.t === 'house') light(b.x + .5, b.y + .5, 34 + b.lvl * 4, 1); if (b.t === 'furnace' || b.t === 'smelter') light(b.x + .5, b.y + .5, 30, .5); if (b.t === 'shop' || b.t === 'library') light(b.x + .5, b.y + .5, 26, .8); }
      for (const [k, o] of Object.entries(S.objs)) if (o.t === 'capsule') { const [x, y] = k.split(',').map(Number); light(x + .5, y + .5, 28, 1); }
      for (const c of S.buds) light(c.x, c.y, 14, .3);
      lg.globalCompositeOperation = 'source-over'; }
    g.drawImage(dark, 0, 0);
    // warm glow on lamps
    g.globalCompositeOperation = 'lighter';
    for (const b of S.builds) if (b.t === 'lamp' || b.t === 'house') { const p = w2b(b.x + .5, b.y + .5); const h = b.t === 'lamp' ? 24 : 12; g.fillStyle = `rgba(255,200,80,${.25 * n})`; g.beginPath(); g.arc(p.x, p.y - h * cam.z, 8 * cam.z, 0, 7); g.fill(); }
    g.globalCompositeOperation = 'source-over';
  }
  function centerOn(x, y, k = 1) { cam.x += (x - cam.x) * k; cam.y += (y - cam.y) * k; }
  return { init, resize, setPX, draw, cam, w2b, b2w, css2w, w2css, burst, smoke, dirty: () => { terrDirty = true; }, nightAmount, get W() { return W; }, get H() { return H; } };
})();
