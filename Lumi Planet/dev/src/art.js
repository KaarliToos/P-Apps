/* ================= ART — every sprite is generated in code as original pixel art ================= */
const Art = (() => {
  const cache = {};
  function mk(w, h, fn) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    const H = helpers(g); fn(g, H); return c;
  }
  function helpers(g) {
    const R = (x, y, w, h, c) => { if (!c) return; g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
    const P = (x, y, c) => R(x, y, 1, 1, c);
    const circ = (cx, cy, r, c, c2) => { for (let y = -r; y <= r; y++) { const s = Math.floor(Math.sqrt(r * r - y * y + r * .6)); R(cx - s, cy + y, s * 2 + 1, 1, (c2 && y > r * .25) ? c2 : c); } };
    const ell = (cx, cy, rx, ry, c) => { for (let y = -ry; y <= ry; y++) { const s = Math.floor(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry + .01)) )); R(cx - s, cy + y, s * 2 + 1, 1, c); } };
    const dia = (cx, cy, a, b, cl, cr) => { for (let r = -b; r <= b; r++) { const s = Math.round(a * (1 - Math.abs(r) / b)); if (s <= 0) continue; if (cr) { R(cx - s, cy + r, s, 1, cl); R(cx, cy + r, s, 1, cr); } else R(cx - s, cy + r, s * 2, 1, cl); } };
    // isometric box: (cx, gy) = ground centre; a = half-width; h = height
    const box = (cx, gy, a, h, cT, cL, cR) => {
      const b = a / 2;
      for (let x = Math.round(cx - a); x < cx; x++) { const yt = gy - h + (x - (cx - a)) * b / a; R(x, yt, 1, h + 1, cL); }
      for (let x = Math.round(cx); x < cx + a; x++) { const yt = gy - h + b - (x - cx) * b / a; R(x, yt, 1, h + 1, cR); }
      dia(cx, gy - h, a, b, cT);
    };
    const roof = (cx, top, a, n, cl, cr) => { for (let k = 0; k <= n; k++) { const f = 1 - k / n; dia(cx, top - k, Math.max(1, a * f), Math.max(1, a * f / 2), cl, cr); } };
    const pat = (rows, x, y, map, s = 1) => rows.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== '.') R(x + i * s, y + j * s, s, s, (map && map[ch]) || PAL[ch]); }));
    return { R, P, circ, ell, dia, box, roof, pat };
  }
  const shade = (hex, f) => { const n = parseInt(hex.slice(1), 16); let r = n >> 16, gg = (n >> 8) & 255, b = n & 255; r = Math.min(255, Math.max(0, Math.round(r * f))); gg = Math.min(255, Math.max(0, Math.round(gg * f))); b = Math.min(255, Math.max(0, Math.round(b * f))); return '#' + ((1 << 24) + (r << 16) + (gg << 8) + b).toString(16).slice(1); };
  const get = (key, w, h, fn) => cache[key] || (cache[key] = mk(w, h, fn));

  /* ---------- tiles (32x16 top + 12 side) ---------- */
  const TERR = { g: ['#58c96a', '#4cb85f', '#6dd67c'], s: ['#f2d79a', '#e6c780', '#fae6b6'], w: ['#4D8FEB', '#3f7fd9', '#7fb5ff'], d: ['#9b6b3d', '#8a5a2b', '#b07c4a'], p: ['#c9c2b3', '#b5ad9c', '#dcd6c9'] };
  function tile(kind, variant, premium) {
    return get('t' + kind + variant + (premium ? 'p' : ''), 32, 17, (g, H) => {
      const c = TERR[kind]; H.dia(16, 8, 16, 8, c[0]);
      if (kind === 'g') {
        const seeds = [[8, 7], [20, 5], [14, 11], [24, 9], [11, 4], [18, 12]];
        seeds.slice(0, 3 + variant).forEach(([x, y], i) => { H.P(x, y, i % 2 ? c[1] : c[2]); H.P(x, y - 1, c[1]); });
        if (variant === 2) { H.P(22, 7, '#FF80B3'); H.P(9, 10, '#FFDA43'); }
      }
      if (kind === 's') { H.P(10, 7, c[1]); H.P(21, 9, c[1]); H.P(16, 5, c[2]); }
      if (kind === 'w') { H.R(9 + variant * 3, 6, 4, 1, c[2]); H.R(17 - variant * 2, 10, 3, 1, c[2]); }
      if (kind === 'p') { H.R(10, 6, 5, 2, c[1]); H.R(17, 9, 5, 2, c[1]); H.R(14, 3, 4, 2, c[2]); }
      if (premium) { // 16-bit: lit edge + dithered shadow
        for (let x = 1; x < 16; x++) H.P(x, 8 - Math.round(x / 2), shade(c[0], 1.12));
        for (let x = 17; x < 31; x += 2) H.P(x, 8 + Math.round((x - 16) / 2) - 1, shade(c[0], .9));
      }
    });
  }
  function side(kind, left) {
    return get('side' + kind + left, 16, 22, (g, H) => {
      const top = kind === 'w' ? '#3f7fd9' : kind === 's' ? '#e6c780' : '#4cb85f';
      for (let x = 0; x < 16; x++) {
        const y0 = left ? x / 2 : 8 - x / 2;
        H.R(x, y0, 1, 3, top);
        H.R(x, y0 + 3, 1, 6, left ? '#8a5a2b' : '#6e4520');
        H.R(x, y0 + 9, 1, 5, left ? '#6e4520' : '#55331a');
        if ((x * 7) % 5 === 0) H.P(x, y0 + 6, left ? '#a4adb8' : '#6b7480');
      }
    });
  }

  /* ---------- nature ---------- */
  function tree(frame, kind = 0) {
    return get('tree' + frame + kind, 40, 56, (g, H) => {
      H.ell(20, 50, 10, 4, 'rgba(25,22,61,.25)');
      H.R(17, 34, 6, 16, '#8a5a2b'); H.R(17, 34, 2, 16, '#a8743c'); H.R(22, 36, 1, 14, '#5e3a1a');
      const o = frame ? 1 : 0;
      const c1 = kind ? '#2ECC8A' : '#3fbf62', c2 = kind ? '#1e8f5f' : '#2a9a4d', c3 = '#7fe08e';
      H.circ(20 + o, 22, 13, c1, c2); H.circ(12 + o, 28, 8, c1, c2); H.circ(28 + o, 28, 8, c1, c2);
      H.circ(16 + o, 16, 5, c3); H.P(25 + o, 14, c3); H.P(26 + o, 15, c3);
      if (kind === 1) { H.circ(14 + o, 24, 2, '#FF5C6C'); H.circ(26 + o, 20, 2, '#FF5C6C'); H.circ(22 + o, 30, 2, '#FF5C6C'); }
    });
  }
  const stump = () => get('stump', 40, 56, (g, H) => { H.ell(20, 50, 8, 3, 'rgba(25,22,61,.2)'); H.R(16, 43, 8, 7, '#8a5a2b'); H.dia(20, 43, 4, 2, '#e8c48a'); H.P(20, 43, '#c19a5b'); H.R(13, 48, 3, 2, '#2ECC8A'); });
  const sapling = (st) => get('sap' + st, 40, 56, (g, H) => { H.ell(20, 50, 6, 2, 'rgba(25,22,61,.2)'); H.R(19, 40 - st * 4, 2, 10 + st * 4, '#8a5a2b'); H.circ(20, 38 - st * 5, 4 + st * 2, '#4cc66a', '#2a9a4d'); });
  const ROCKS = { stone: ['#b8c0ca', '#8f98a3', '#6b7480'], coal: ['#6a6a7a', '#4a4a58', '#2e2e3a'], copper: ['#b8c0ca', '#8f98a3', '#6b7480'], iron: ['#c9ccd6', '#9a9fae', '#6d7181'] };
  function rock(kind, small) {
    return get('rock' + kind + small, 40, 40, (g, H) => {
      const c = ROCKS[kind]; H.ell(20, 34, 12, 4, 'rgba(25,22,61,.22)');
      if (small) { H.circ(15, 31, 3, c[0], c[1]); H.circ(24, 32, 2, c[0], c[1]); return; }
      H.circ(20, 25, 10, c[0], c[1]); H.circ(12, 29, 6, c[1], c[2]); H.circ(28, 30, 5, c[1], c[2]); H.R(15, 18, 4, 2, '#e1e6ec');
      const spot = kind === 'coal' ? '#19163D' : kind === 'copper' ? '#ff9a3c' : kind === 'iron' ? '#e8d6c9' : null;
      if (spot) [[17, 24], [23, 21], [21, 28], [13, 28], [26, 27]].forEach(([x, y]) => { H.R(x, y, 2, 2, spot); });
    });
  }
  const bush = (berries) => get('bush' + berries, 40, 40, (g, H) => { H.ell(20, 34, 11, 3, 'rgba(25,22,61,.2)'); H.circ(20, 26, 9, '#3fbf62', '#2a9a4d'); H.circ(13, 29, 6, '#3fbf62', '#2a9a4d'); H.circ(27, 29, 6, '#3fbf62', '#2a9a4d'); if (berries) [[15, 24], [22, 22], [25, 29], [18, 30], [11, 28]].forEach(([x, y]) => { H.R(x, y, 2, 2, '#FF5C6C'); H.P(x, y, '#ffd0d6'); }); });
  const grass = (f) => get('grass' + f, 32, 32, (g, H) => { for (let i = 0; i < 7; i++) { const x = 8 + i * 2.6, hh = 7 + (i * 5) % 6, o = f && i % 2 ? 1 : 0; H.R(x + o, 27 - hh, 1, hh, i % 2 ? '#8fd16a' : '#4f9e3a'); H.P(x + o + (i % 2 ? 1 : -1), 27 - hh, '#b6eb8f'); } });
  const wildflower = (c) => get('wf' + c, 32, 32, (g, H) => { [[10, 22], [18, 19], [22, 25]].forEach(([x, y], i) => { H.R(x, y, 1, 6, '#4f9e3a'); const col = [c, '#FFDA43', '#ffffff'][i]; H.P(x - 1, y, col); H.P(x + 1, y, col); H.P(x, y - 1, col); H.P(x, y + 1, col); H.P(x, y, '#FFDA43'); }); });
  const mound = () => get('mound', 32, 32, (g, H) => { H.ell(16, 24, 9, 4, '#8a5a2b'); H.ell(16, 22, 7, 3, '#a8743c'); H.P(13, 20, '#FFDA43'); H.P(19, 21, '#ffffff'); });
  const dune = () => get('dune', 32, 32, (g, H) => { H.ell(16, 24, 10, 4, '#e6c780'); H.ell(15, 22, 7, 3, '#fae6b6'); });
  const capsule = () => get('capsule', 40, 52, (g, H) => {
    H.ell(20, 46, 12, 4, 'rgba(25,22,61,.25)'); H.R(9, 38, 3, 8, '#6b7480'); H.R(28, 38, 3, 8, '#6b7480');
    H.circ(20, 28, 13, '#F7F2E8', '#d9d2c3'); H.R(7, 30, 26, 3, '#FF5C6C'); H.circ(20, 24, 6, '#19163D'); H.circ(20, 24, 4, '#4D8FEB'); H.R(18, 21, 2, 2, '#bfe8ff');
    H.R(16, 10, 8, 4, '#4D8FEB'); H.R(19, 6, 2, 4, '#a4adb8'); H.P(20, 5, '#FFDA43'); // solar panel
  });

  /* ---------- buildings (anchor: ground centre at (20, H-10)) ---------- */
  function building(id, lvl = 1, frame = 0, extra = '') {
    const tall = { house: 64, windmill: 72, library: 56, shop: 56, sawmill: 52, mine: 48, ironmine: 52, smelter: 56, beehive: 44, budhouse: 50, lamp: 48, furnace: 48 }[id] || 40;
    return get('b' + id + lvl + frame + extra, 40, tall, (g, H) => {
      const gy = tall - 10, cx = 20;
      H.dia(cx, gy + 1, 15, 7.5, 'rgba(25,22,61,.22)');
      const B = BuildArt[id]; if (B) B(H, cx, gy, lvl, frame, extra);
    });
  }
  const BuildArt = {
    workbench(H, cx, gy) { H.box(cx, gy, 11, 9, '#c19a5b', '#8a5a2b', '#6e4520'); H.R(cx - 8, gy - 14, 6, 2, '#a4adb8'); H.R(cx + 2, gy - 15, 2, 5, '#5e3a1a'); H.R(cx + 1, gy - 16, 4, 2, '#a4adb8'); },
    chest(H, cx, gy) { H.box(cx, gy, 8, 8, '#e8c48a', '#a8743c', '#8a5a2b'); H.R(cx - 1, gy - 7, 2, 3, '#FFDA43'); H.R(cx - 8, gy - 5, 16, 1, '#5e3a1a'); },
    house(H, cx, gy, lvl) {
      const pal = [null, ['#c19a5b', '#a8743c', '#8a5a2b', '#5e3a1a', '#4a2f18'], ['#F7F2E8', '#e6dcc9', '#cbbfa8', '#FF5C6C', '#b8323f'], ['#F7F2E8', '#e6dcc9', '#cbbfa8', '#7C59D1', '#5a3ca8'], ['#F7F2E8', '#e6dcc9', '#cbbfa8', '#2ECC8A', '#1e8f5f']][lvl];
      const a = 13 + lvl, h = 13 + lvl * 2;
      H.box(cx, gy, a, h, pal[0], pal[1], pal[2]);
      if (lvl === 1) for (let i = 0; i < 4; i++) H.R(cx - a, gy - h + 3 + i * 4, a, 1, '#8a5a2b');
      H.roof(cx, gy - h - 1, a + 2, 12 + lvl, pal[3], pal[4]);
      H.R(cx - 7, gy - 10, 4, 8, '#5e3a1a'); H.P(cx - 5, gy - 6, '#FFDA43');
      H.R(cx + 4, gy - h + 6, 4, 4, '#4D8FEB'); H.R(cx + 4, gy - h + 6, 2, 2, '#bfe8ff');
      if (lvl >= 3) { H.R(cx - 10, gy - h + 5, 3, 3, '#4D8FEB'); }
      H.R(cx + 6, gy - h - 14 - lvl, 3, 7, '#8f98a3'); // chimney
      if (lvl === 4) { H.R(cx - 8, gy - h - 6, 7, 3, '#4D8FEB'); H.R(cx - 8, gy - h - 6, 7, 1, '#bfe8ff'); }
    },
    garden(H, cx, gy, lvl, frame, extra) {
      H.dia(cx, gy, 13, 6.5, '#7a4b25'); for (let i = -1; i <= 1; i++) H.R(cx - 8 + i * 2, gy - 1 + i * 2, 14, 1, '#5e3a1a');
      const [crop, st, wet] = extra.split('|'); if (wet === '1') H.dia(cx, gy, 11, 5.5, 'rgba(43,95,176,.35)');
      const s = +st; if (!crop || isNaN(s)) return;
      [[-5, -1], [1, -3], [5, 1], [-1, 2]].forEach(([dx, dy]) => {
        const x = cx + dx, y = gy + dy;
        if (s === 0) { H.P(x, y - 1, '#8fd16a'); }
        else if (s === 1) { H.R(x, y - 4, 1, 4, '#4f9e3a'); H.P(x - 1, y - 4, '#8fd16a'); H.P(x + 1, y - 3, '#8fd16a'); }
        else if (crop === 'flower') { H.R(x, y - 6, 1, 6, '#4f9e3a'); H.R(x - 1, y - 8, 3, 3, '#FF80B3'); H.P(x, y - 7, '#FFDA43'); }
        else { H.R(x - 1, y - 2, 3, 3, '#ff9a3c'); H.R(x, y - 7, 1, 5, '#4f9e3a'); H.P(x - 1, y - 7, '#8fd16a'); H.P(x + 1, y - 6, '#8fd16a'); }
      });
    },
    flowerbed(H, cx, gy) { H.dia(cx, gy, 13, 6.5, '#7a4b25'); [[-6, 0, '#FF80B3'], [0, -3, '#FFDA43'], [5, 0, '#7C59D1'], [-1, 3, '#FF5C6C'], [3, -1, '#ffffff'], [-4, -2, '#4D8FEB']].forEach(([dx, dy, c]) => { const x = cx + dx, y = gy + dy; H.R(x, y - 5, 1, 5, '#4f9e3a'); H.R(x - 1, y - 7, 3, 3, c); H.P(x, y - 6, '#FFDA43'); }); },
    beehive(H, cx, gy, l, f) { H.box(cx, gy, 6, 4, '#8a5a2b', '#6e4520', '#5e3a1a'); H.ell(cx, gy - 12, 7, 8, '#FFDA43'); for (let i = 0; i < 4; i++) H.R(cx - 6, gy - 17 + i * 3, 12, 1, '#d9a520'); H.R(cx - 1, gy - 9, 3, 2, '#19163D'); H.P(cx + 8 + f, gy - 20, '#19163D'); H.P(cx + 9 + f, gy - 21, '#ffffff'); },
    budhouse(H, cx, gy) { H.ell(cx, gy - 10, 12, 11, '#FF80B3'); H.ell(cx, gy - 12, 10, 8, '#ff9cc6'); H.ell(cx, gy - 21, 6, 3, '#2ECC8A'); H.ell(cx - 1, gy - 5, 4, 5, '#19163D'); H.R(cx + 5, gy - 13, 3, 3, '#FFDA43'); H.R(cx - 2, gy - 25, 1, 4, '#4f9e3a'); H.circ(cx - 2, gy - 27, 2, '#FFDA43'); },
    shop(H, cx, gy) { H.box(cx, gy, 13, 14, '#F7F2E8', '#e6dcc9', '#cbbfa8'); for (let i = 0; i < 7; i++) H.box(cx - 12 + i * 4 - 0, gy - 16 + Math.abs(i - 3) * 0, 2, 2, i % 2 ? '#FF5C6C' : '#ffffff', i % 2 ? '#b8323f' : '#e6dcc9', i % 2 ? '#b8323f' : '#cbbfa8'); H.roof(cx, gy - 18, 15, 8, '#FF5C6C', '#b8323f'); H.R(cx - 9, gy - 10, 6, 5, '#4D8FEB'); H.R(cx + 3, gy - 12, 4, 9, '#5e3a1a'); H.circ(cx, gy - 30, 3, '#FFDA43'); H.P(cx, gy - 30, '#d9a520'); },
    library(H, cx, gy, lvl) { H.box(cx, gy, 13, 17, '#d8d0f0', '#b9acdf', '#9a8bcb'); H.roof(cx, gy - 18, 15, 10, '#7C59D1', '#5a3ca8'); for (let i = 0; i < 3; i++) H.R(cx - 11 + i * 3, gy - 14 + i, 2, 9, '#ffffff'); H.R(cx + 3, gy - 12, 5, 8, '#5e3a1a'); for (let i = 0; i < lvl; i++) H.R(cx - 4 + i * 3, gy - 34, 2, 3, ['#FF5C6C', '#4D8FEB', '#FFDA43'][i]); },
    sawmill(H, cx, gy, lvl, f) { H.box(cx, gy, 13, 11, '#c19a5b', '#a8743c', '#8a5a2b'); H.roof(cx, gy - 12, 14, 6, '#8a5a2b', '#5e3a1a'); const r = 6; H.circ(cx + 6, gy - 22, r, '#d6dde6', '#a4adb8'); for (let k = 0; k < 6; k++) { const an = (k / 6) * Math.PI * 2 + f * .5; H.P(cx + 6 + Math.round(Math.cos(an) * (r + 1)), gy - 22 + Math.round(Math.sin(an) * (r + 1)), '#6b7480'); } H.circ(cx + 6, gy - 22, 1, '#19163D'); H.R(cx - 11, gy - 4, 8, 2, '#e8c48a'); H.R(cx - 10, gy - 6, 8, 2, '#c19a5b'); },
    mine(H, cx, gy) { H.box(cx, gy, 14, 10, '#8f98a3', '#6b7480', '#55606b'); H.ell(cx - 2, gy - 6, 6, 6, '#19163D'); H.R(cx - 9, gy - 13, 14, 2, '#8a5a2b'); H.R(cx - 9, gy - 13, 2, 9, '#8a5a2b'); H.R(cx + 3, gy - 13, 2, 9, '#8a5a2b'); H.box(cx + 8, gy + 2, 4, 3, '#ff9a3c', '#c76a12', '#a35510'); },
    ironmine(H, cx, gy) { H.box(cx, gy, 14, 14, '#9a9fae', '#6d7181', '#55606b'); H.ell(cx - 2, gy - 6, 6, 6, '#19163D'); H.R(cx + 6, gy - 30, 3, 16, '#6b7480'); H.R(cx + 4, gy - 31, 7, 2, '#FF5C6C'); H.box(cx + 8, gy + 2, 4, 3, '#d6dde6', '#9a9fae', '#6d7181'); },
    windmill(H, cx, gy, lvl, f) {
      H.box(cx, gy, 9, 30, '#F7F2E8', '#e6dcc9', '#cbbfa8'); H.roof(cx, gy - 31, 10, 8, '#4D8FEB', '#2b5fb0');
      const hx = cx + 3, hy = gy - 30;
      for (let k = 0; k < 4; k++) { const an = k * Math.PI / 2 + f * Math.PI / 8; for (let t = 2; t < 17; t++) { const x = hx + Math.cos(an) * t, y = hy + Math.sin(an) * t * .9; H.R(x, y, 2, 2, t > 6 ? '#ffffff' : '#8a5a2b'); if (t > 6) H.P(x + Math.cos(an + 1.57) * 2, y + Math.sin(an + 1.57) * 2, '#d8d0f0'); } }
      H.circ(hx, hy, 2, '#FFDA43');
    },
    furnace(H, cx, gy, l, f) { H.box(cx, gy, 11, 16, '#8f98a3', '#6b7480', '#55606b'); for (let i = 0; i < 4; i++) H.R(cx - 11, gy - 16 + i * 4 + 4, 11, 1, '#55606b'); H.ell(cx - 5, gy - 6, 3, 3, f ? '#FFDA43' : '#ff9a3c'); H.R(cx - 7, gy - 5, 5, 2, '#FF5C6C'); H.R(cx + 3, gy - 30, 4, 12, '#6b7480'); },
    smelter(H, cx, gy, l, f) { H.box(cx, gy, 14, 16, '#d07a4a', '#a8582f', '#8a4422'); H.R(cx - 12, gy - 10, 9, 4, f ? '#FFDA43' : '#ff9a3c'); H.R(cx + 4, gy - 34, 4, 16, '#6b7480'); H.R(cx - 2, gy - 22, 6, 4, '#ff9a3c'); },
    lamp(H, cx, gy) { H.R(cx - 1, gy - 22, 2, 22, '#19163D'); H.R(cx - 3, gy - 28, 6, 7, '#19163D'); H.R(cx - 2, gy - 27, 4, 5, '#FFDA43'); H.R(cx - 2, gy - 1, 5, 2, '#19163D'); },
    fence(H, cx, gy) { for (let i = -2; i <= 2; i++) H.R(cx + i * 5, gy - 9 + i * 2.5 * 0, 2, 9, '#c19a5b'); H.R(cx - 11, gy - 7, 24, 2, '#a8743c'); H.R(cx - 11, gy - 3, 24, 1, '#a8743c'); },
    path(H, cx, gy) { H.dia(cx, gy, 15, 7.5, '#d6cfbf'); [[-6, -1], [2, -3], [6, 1], [-1, 2], [-9, 1], [9, -1]].forEach(([x, y]) => H.R(cx + x, gy + y, 4, 2, '#b5ad9c')); },
    pond(H, cx, gy, l, f) { H.dia(cx, gy, 15, 7.5, '#a4adb8'); H.dia(cx, gy, 13, 6.5, '#4D8FEB'); H.R(cx - 6 + f, gy - 1, 4, 1, '#bfe8ff'); H.R(cx + 2 - f, gy + 2, 3, 1, '#bfe8ff'); H.ell(cx + 5, gy - 2, 2, 1, '#2ECC8A'); H.P(cx - 3, gy + 1, '#ff9a3c'); },
  };

  /* ---------- Lumi (original pixel-art version: messy blond hair, big black glasses, blue eyes, black moustache, red tee) ---------- */
  const LUMI_HEAD = [
    '..Y.YY.Y.Y..',
    '.YYYYYYYYYY.',
    'YYyYYYYYyYYY',
    '.YSSSSSSSSY.',
    'KKKKKSSKKKKK',
    '.KWBKKKKWBK.',
    '.KBBKSSKBBK.',
    '.KKKKSSKKKK.',
    '..SSSSSSSS..',
    '..SKKKKKKS..',
    '...SSppSS...',
  ];
  const LUMI_BODY = ['..XXXXXXXX..', '.XXXXXXXXXX.', 'SXXXXXXXXXXS', 'S.XXXXXXXX.S', '..JJJJJJJJ..'];
  const LEGS = [['..JJJ..JJJ..', '..JJJ..JJJ..', '..nnn..nnn..'], ['..JJJ...JJJ.', '.JJJ....JJ..', '.nnn....nnn.'], ['..JJJ..JJJ..', '..JJJ..JJJ..', '..nnn..nnn..'], ['.JJJ...JJJ..', '..JJ....JJJ.', '.nnn....nnn.']];
  function lumi(state, frame, shirt, hat, flip) {
    const key = ['L', state, frame, shirt, hat, flip].join();
    return get(key, 16, 26, (g, H) => {
      const map = { S: '#ffd2a8', X: shirt, J: '#2b5fb0', p: '#ff9aa8', B: '#4D8FEB', W: '#ffffff' };
      const bob = state === 'idle' ? (frame % 2) : state === 'walk' ? (frame % 2) : 0;
      const ox = 2;
      H.ell(8, 24, 5, 1.5, 'rgba(25,22,61,.3)');
      const legs = state === 'walk' ? LEGS[frame % 4] : LEGS[0];
      H.pat(legs, ox, 21, map);
      H.pat(LUMI_BODY, ox, 16 + bob * 0, map);
      if (state === 'act') { // arm swing
        if (frame % 2) { H.R(ox + 11, 13, 2, 4, '#ffd2a8'); H.R(ox + 12, 10, 2, 4, '#8a5a2b'); } else { H.R(ox + 11, 18, 3, 2, '#ffd2a8'); H.R(ox + 13, 16, 2, 5, '#8a5a2b'); }
      }
      H.pat(LUMI_HEAD, ox, 5 + bob, map);
      if (state === 'sleep') { H.R(ox + 1, 10 + bob, 10, 2, '#19163D'); }
      if (hat === 'cap') { H.R(ox + 1, 4 + bob, 10, 3, '#FF5C6C'); H.R(ox + 7, 6 + bob, 6, 1, '#b8323f'); }
      if (hat === 'straw') { H.R(ox - 1, 6 + bob, 14, 1, '#e8c48a'); H.R(ox + 2, 3 + bob, 8, 3, '#e8c48a'); H.R(ox + 2, 5 + bob, 8, 1, '#FF5C6C'); }
      if (hat === 'crown') { H.R(ox + 2, 3 + bob, 8, 3, '#FFDA43'); H.P(ox + 2, 2 + bob, '#FFDA43'); H.P(ox + 6, 2 + bob, '#FFDA43'); H.P(ox + 9, 2 + bob, '#FFDA43'); H.P(ox + 5, 4 + bob, '#FF5C6C'); }
      if (flip) { const d = g.getImageData(0, 0, 16, 26); const o = g.createImageData(16, 26); for (let y = 0; y < 26; y++) for (let x = 0; x < 16; x++) for (let k = 0; k < 4; k++) o.data[(y * 16 + x) * 4 + k] = d.data[(y * 16 + (15 - x)) * 4 + k]; g.putImageData(o, 0, 0); }
    });
  }

  /* ---------- Lumibuds (original round companions) ---------- */
  function bud(sp, frame, stage, sil) {
    return get(['bud', sp.id, frame, stage, sil].join(), 24, 24, (g, H) => {
      const c = sil ? '#19163D' : sp.col, c2 = sil ? '#19163D' : (sp.col2 || shade(sp.col, .75));
      const r = 5 + Math.min(4, stage), cy = 20 - r - (frame ? 1 : 0);
      H.ell(12, 21, r, 1.5, 'rgba(25,22,61,.3)');
      H.circ(12, cy, r, c, shade(c, .85));
      if (sil) return;
      H.R(12 - Math.ceil(r / 2), cy - 1, 2, 2, '#19163D'); H.R(12 + Math.floor(r / 2) - 1, cy - 1, 2, 2, '#19163D');
      H.P(12 - Math.ceil(r / 2), cy - 1, '#ffffff'); H.P(12 + Math.floor(r / 2) - 1, cy - 1, '#ffffff');
      H.R(11, cy + 2, 2, 1, '#19163D'); H.P(12 - r + 1, cy + 1, '#FF80B3'); H.P(12 + r - 1, cy + 1, '#FF80B3');
      // species detail
      const top = cy - r;
      if (sp.id === 'woody') { H.R(12, top - 3, 1, 3, c2); H.ell(14, top - 3, 2, 1, '#8fd16a'); }
      if (sp.id === 'rocky') { H.R(9, top, 6, 2, c2); }
      if (sp.id === 'buzzy') { H.R(12 - r, cy - 2, r * 2, 1, c2); H.R(12 - r, cy + 1, r * 2, 1, c2); H.ell(6, top + 1, 2, 2, '#ffffff'); H.ell(18, top + 1, 2, 2, '#ffffff'); }
      if (sp.id === 'sprouty') { H.R(12, top - 4, 1, 4, '#4f9e3a'); H.circ(12, top - 5, 2, c2); }
      if (sp.id === 'sparky') { H.P(12, top - 1, c2); H.P(13, top - 2, c2); H.P(12, top - 3, c2); H.P(13, top - 4, '#FFDA43'); }
      if (stage >= 2) { H.R(10, top - 1, 4, 1, '#FFDA43'); }
      if (stage >= 4) { H.P(9, top - 2, '#FFDA43'); H.P(14, top - 2, '#FFDA43'); }
    });
  }

  /* ---------- resource icons (8x8 → canvas) ---------- */
  const iconURL = {};
  function icon(id) {
    if (iconURL[id]) return iconURL[id];
    const d = RES[id]; if (!d) return '';
    const c = mk(8, 8, (g, H) => H.pat(d.i, 0, 0)); iconURL[id] = c.toDataURL(); return iconURL[id];
  }
  function spriteURL(c) { return c.toDataURL(); }
  return { tile, side, tree, stump, sapling, rock, bush, grass, wildflower, mound, dune, capsule, building, lumi, bud, icon, spriteURL, shade, mk, helpers };
})();
