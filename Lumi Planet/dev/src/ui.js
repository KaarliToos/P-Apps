/* ================= UI — HUD, panels, cards, modals, title, intro ================= */
const UI = {
  cur: null, ctxOpen: false, tab: {}, q: '', filter: 'Tout', rebinding: null, lastInv: {},
  /* ---------- HUD ---------- */
  hud() {
    if (!S) return;
    const need = BAL.xpFor(S.lvl);
    $('#lvl').textContent = S.lvl; $('#ptitle').textContent = S.player + ' · ' + title();
    $('#xpbar').style.width = Math.min(100, S.xp / need * 100) + '%'; $('#xptxt').textContent = Math.floor(S.xp) + ' / ' + need + ' XP';
    const chips = [['coin', S.coins, 'LumiCoins']];
    for (const r of ['wood', 'stone', 'plank', 'veggie', 'copper_ingot']) if (S.disc[r]) chips.push([r, S.inv[r] || 0, RES[r].n, cap()]);
    if (S.techs.agri || S.rp) chips.push(['rp', S.rp, 'Points de recherche']);
    if (has('sawmill') || has('mine') || has('windmill')) chips.push(['energy', (S.energyUsed || 0) + '/' + (S.energy || 3), 'Énergie utilisée / disponible']);
    chips.push(['bio', bio(), 'Biodiversité']);
    $('#chips').innerHTML = chips.map(([i, v, n, c]) => `<div class="chip ${c && v >= c ? 'full' : ''}" data-r="${i}" title="${esc(n)}">${ico(i)}<b>${typeof v === 'number' ? fmt(v) : v}</b></div>`).join('');
    const q = currentMain();
    $('#quest').innerHTML = q ? `<span class="qk">Mission</span><b>${esc(q.n)}</b><small>${esc(q.d)}</small><div class="qbar"><i style="width:${Math.min(100, goalValue(q.g) / q.g[2] * 100)}%"></i></div><small class="qn">${Math.min(goalValue(q.g), q.g[2])} / ${q.g[2]}</small>` : '<b>Toutes les missions principales sont faites !</b>';
    document.querySelectorAll('#nav [data-p="research"]').forEach(n => n.classList.toggle('dot', TECHS.some(t => techState(t) === 'ready')));
    document.querySelectorAll('#nav [data-p="quests"]').forEach(n => n.classList.toggle('dot', QUESTS_SIDE.some(z => !S.quests.done[z.id] && goalValue(z.g) >= z.g[2])));
  },
  hintArrow(h) {
    document.querySelectorAll('#nav .pulse').forEach(n => n.classList.remove('pulse'));
    if (h && h.nav && !UI.cur) document.querySelectorAll(`#nav [data-p="${h.nav}"]`).forEach(n => n.classList.add('pulse'));
    const a = $('#arrow');
    if (h && h.tile && !UI.cur && S.lvl < 8) { const p = Render.w2css(h.tile.x + .5, h.tile.y + .5); a.style.display = 'block'; const PX = Game.settings.theme === 'premium' ? 2 : 3; a.style.transform = `translate(${p.x - 10}px,${p.y - 58 * PX * Render.cam.z - Math.abs(Math.sin(performance.now() / 250)) * 10}px)`; } else a.style.display = 'none';
  },
  tick(gains) {
    UI.hud();
    for (const [r, v] of Object.entries(gains)) { const c = document.querySelector(`#chips [data-r="${r}"]`); if (c) { c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); } }
    if (UI.cur && UI.P[UI.cur].live) UI.refresh();
    if (UI.ctxOpen && UI.ctxRefresh) UI.ctxRefresh();
  },
  showRecenter(v) { $('#recenter').hidden = !v; },
  overview() { const c = Render.cam; if (c.z > .8) { UI._z = c.z; c.z = .6; c.follow = false; c.x = 12; c.y = 12; UI.showRecenter(true); } else { c.z = UI._z || 1; c.follow = true; UI.showRecenter(false); } },
  /* ---------- feedback ---------- */
  toast(t, kind = '') { const d = document.createElement('div'); d.className = 'toast ' + kind; d.innerHTML = t; $('#toasts').prepend(d); setTimeout(() => d.classList.add('out'), 2300); setTimeout(() => d.remove(), 2700); while ($('#toasts').children.length > 4) $('#toasts').lastChild.remove(); },
  float(x, y, html) { const p = Render.w2css(x, y); const d = document.createElement('div'); d.className = 'float'; d.innerHTML = html; d.style.left = p.x + 'px'; d.style.top = (p.y - 40) + 'px'; $('#floats').appendChild(d); setTimeout(() => d.remove(), 1100); },
  modal(html, cls = '') { const m = $('#modal'); m.className = 'show ' + cls; m.innerHTML = `<div class="mcard">${html}</div>`; Game.paused = Game.mode === 'play'; },
  closeModal() { $('#modal').className = ''; $('#modal').innerHTML = ''; if (Game.mode === 'play') Game.paused = !!$('#pause:not([hidden])'); UI.drainQueue(); },
  queue: [], queueModal(html, cls) { if (cls === 'celebrate lv') { UI.queue = UI.queue.filter(q => q[1] !== 'celebrate lv'); if ($('#modal').classList.contains('lv')) { UI.modal(html, cls); return; } } if ($('#modal').classList.contains('show')) UI.queue.push([html, cls]); else UI.modal(html, cls); },
  drainQueue() { if (UI.queue.length) { const [h, c] = UI.queue.shift(); setTimeout(() => UI.modal(h, c), 150); } },
  onEvent(ev, d) {
    if (!S) return;
    switch (ev) {
      case 'harvest': { const p = Object.entries(d.got).filter(([k, v]) => v && k !== 'coins'); if (p.length) UI.float(d.x + .5, d.y + .5, p.map(([k, v]) => `${ico(k)}+${v}`).join(' ')); const o = objAt(d.x, d.y); const col = o && o.t === 'rock' ? ['#a4adb8', '#e1e6ec'] : o && o.t === 'tree' ? ['#3fbf62', '#8a5a2b'] : ['#8fd16a', '#FFDA43']; Render.burst(d.x + .5, d.y + .5, col, d.depleted ? 14 : 6); Audio2.play(o && o.t === 'rock' ? 'mine' : o && o.t === 'tree' ? 'chop' : 'pick'); Audio2.vibrate(8); break; }
      case 'full': UI.toast(`${ico(d)} Stockage plein pour ${esc(RES[d].n)} — construis un coffre`, 'error'); break;
      case 'discover': UI.toast(`${ico(d)} Découverte : <b>${esc(RES[d].n)}</b> · +1 ${ico('rp')}`, 'good'); Audio2.play('discover'); break;
      case 'eco': UI.toast(`${ico('bio')} Biodiversité +1 : ${esc(d)}`, 'good'); Audio2.play('discover'); break;
      case 'levelup': Audio2.play('level'); Render.burst(S.pos.x, S.pos.y, ['#FFDA43', '#FF80B3', '#4D8FEB', '#2ECC8A'], 30, 1.5); UI.queueModal(`<div class="big">Niveau ${d}</div><h2>${esc(title(d))}</h2><p>+${5 * d} ${ico('coin')} LumiCoins. ${UI.unlocksAt(d)}</p><button class="btn y" data-act="closeModal">Super !</button>`, 'celebrate lv'); break;
      case 'craft': Audio2.play('craft'); UI.toast(`Fabriqué : <b>${esc(d.r.n)}</b>${d.n > 1 ? ' ×' + d.n : ''}`, 'good'); Render.burst(S.pos.x, S.pos.y, ['#FFDA43', '#fff'], 10); break;
      case 'built': Audio2.play('build'); Render.burst(d.x + .5, d.y + .5, ['#e8c48a', '#fff', '#FFDA43'], 16); if (d.b) d.b.pop = .3; break;
      case 'upgrade': Audio2.play('unlock'); Render.burst(d.x + .5, d.y + .5, ['#FFDA43', '#fff'], 20, 1.4); UI.toast(`${esc(BUILDINGS[d.t].n)} → niveau ${d.lvl}`, 'good'); break;
      case 'removed': UI.toast('Bâtiment rangé, matériaux rendus'); break;
      case 'expand': Render.dirty(); Audio2.play('unlock'); UI.queueModal(`<div class="big">Terrain agrandi</div><p>De nouvelles terres apparaissent : arbres, minerais, trésors enterrés…</p><button class="btn y" data-act="closeModal">Explorer</button>`, 'celebrate'); break;
      case 'plant': Audio2.play('pick'); Render.burst(d.x + .5, d.y + .5, ['#8a5a2b', '#8fd16a'], 8); break;
      case 'water': Audio2.play('water'); Render.burst(d.x + .5, d.y + .5, ['#4D8FEB', '#bfe8ff'], 12); break;
      case 'tech': Audio2.play('unlock'); UI.toast(`Recherche : <b>${esc(d.n)}</b> — ${esc(d.d)}`, 'good'); break;
      case 'quest': Audio2.play('unlock'); UI.toast(`Mission accomplie : <b>${esc(d.n)}</b> ${d.rw.coins ? '· +' + d.rw.coins + ico('coin') : ''}${d.rw.rp ? ' · +' + d.rw.rp + ico('rp') : ''}`, 'good'); break;
      case 'ach': Audio2.play('discover'); UI.toast(`<span class="trophy"></span> Succès : <b>${esc(d.n)}</b>`, 'gold'); break;
      case 'newbud': { Audio2.play('bud'); const sp = CREATURES.find(z => z.id === d.sp); Render.burst(d.x, d.y, [sp.col, '#fff', '#FF80B3'], 24, 1.3); UI.queueModal(`<img class="budbig" src="${Art.bud(sp, 0, 0, false).toDataURL()}"><h2>Un Lumibud apparaît !</h2><p><b>${esc(sp.n)}</b> — ${esc(sp.spec)}. Il travaille tout seul, même quand tu es absent.</p><label class="fl">Lui donner un nom <input id="budname" maxlength="16" value="${esc(sp.n)}"></label><button class="btn y" data-act="nameBud" data-arg="${d.uid}">Bienvenue !</button>`, 'celebrate'); break; }
      case 'budlvl': if ([5, 15, 30, 50].includes(d.lvl)) UI.toast(`${esc(d.name)} évolue : <b>${CREATURE_STAGES[budStage(d.lvl)][1]}</b> !`, 'good'); break;
      case 'treasure': UI.toast(d === 'fragment' ? `${ico('fragment')} Un <b>fragment ancien</b> ! Une civilisation disparue…` : `${ico('coin')} Trésor enterré : des LumiCoins !`, 'gold'); Audio2.play('discover'); break;
      case 'sell': Audio2.play('buy'); break; case 'buy': Audio2.play('buy'); break; case 'outfit': Audio2.play('ui'); break;
      case 'grown': Audio2.play('discover'); break;
    }
    UI.hud(); if (UI.cur && ev !== 'harvest') UI.refresh(); else if (UI.cur === 'inv') UI.refresh();
  },
  unlocksAt(l) { const t = TITLES.find(([lv]) => lv === l); const items = [...OUTFITS, ...HATS].filter(o => o.lvl === l).map(o => o.n); return (t ? `Nouveau titre : <b>${esc(t[1])}</b>. ` : '') + (items.length ? 'Débloqué au dressing : ' + items.map(esc).join(', ') + '.' : ''); },

  /* ---------- panels ---------- */
  toggle(p) { if (UI.cur === p) UI.close(); else UI.open(p); },
  open(p) {
    Audio2.play('ui'); UI.closeCtx(); if (Game.view.ghost) UI.cancelBuild();
    UI.cur = p; const P = UI.P[p];
    $('#panel').hidden = false; $('#ptitle2').textContent = P.title;
    $('#ptop').innerHTML = P.top ? P.top() : ''; $('#pbody').scrollTop = 0; UI.refresh();
    document.querySelectorAll('#nav [data-p]').forEach(n => n.classList.toggle('on', n.dataset.p === p));
    if (p === 'home') setTimeout(UI.drawRoom, 0);
  },
  close() { UI.cur = null; $('#panel').hidden = true; document.querySelectorAll('#nav [data-p]').forEach(n => n.classList.remove('on')); },
  refresh() { if (!UI.cur) return; const b = $('#pbody'), s = b.scrollTop; b.innerHTML = UI.P[UI.cur].body(); b.scrollTop = s; if (UI.cur === 'home') UI.drawRoom(); },
  tabs(name, list) { const t = UI.tab[name] || list[0]; return `<div class="tabs">${list.map(x => `<button class="${x === t ? 'on' : ''}" data-act="tab" data-arg="${name}|${x}">${x}</button>`).join('')}</div>`; },
  P: {
    build: { title: 'Construire', body() {
      const cat = UI.tab.build || 'Tout';
      const items = Object.entries(BUILDINGS).filter(([id, d]) => cat === 'Tout' || d.cat === cat);
      const ec = expandCost(), el = expandLock();
      return UI.tabs('build', ['Tout', ...BUILD_CATS]) + `<div class="grid">${items.map(([id, d]) => { const st = buildState(id); const spr = id === 'sapling' ? Art.sapling(2) : Art.building(id, 1, 0, id === 'garden' ? 'veggie|2|0' : ''); return `<button class="card ${st.locked ? 'lock' : st.ok ? '' : 'poor'}" data-act="pickBuild" data-arg="${id}" ${st.locked ? 'aria-disabled="true"' : ''}><img class="spr" src="${spr.toDataURL()}" alt=""><b>${esc(d.n)}</b><small>${esc(d.d)}</small><div class="costs">${st.locked ? `<span class="lockt">${esc(st.locked)}</span>` : costHTML(d.cost)}</div>${d.energy ? `<span class="tag">${d.energy > 0 ? '+' : ''}${d.energy}${ico('energy')}</span>` : ''}</button>`; }).join('')}</div>
      <div class="expand"><b>Agrandir le terrain</b> <small>Niveau ${S.expand}/3</small>${ec && !el ? `<div class="costs">${costHTML(ec)}</div><button class="btn y" data-act="expand" ${canPay(ec) ? '' : 'disabled'}>Agrandir</button>` : `<small>${esc(el || '')}</small>`}</div>`;
    } },
    craft: { title: 'Fabriquer', top: () => `<input id="q" type="search" placeholder="Rechercher une recette…" value="${esc(UI.q)}" aria-label="Rechercher">`, body() {
      const cat = UI.tab.craft || 'Tout', q = UI.q.toLowerCase();
      const list = RECIPES.filter(r => (cat === 'Tout' || r.cat === cat || (cat === 'Favoris' && (Game.settings.favs || []).includes(r.id))) && r.n.toLowerCase().includes(q));
      const rows = list.map(r => {
        const st = recipeState(r); if (st.done) return ''; const m = st.locked ? 0 : maxCraft(r); const fav = (Game.settings.favs || []).includes(r.id);
        const outIco = r.tool ? `<span class="toolic">${esc(TOOL_TIERS[r.lvl][0])}</span>` : ico(Object.keys(r.out)[0], 'lg');
        return `<div class="row ${st.locked ? 'lock' : ''}">${outIco}<div class="rmain"><b>${esc(r.n)}</b> ${r.out && Object.values(r.out)[0] > 1 ? '×' + Object.values(r.out)[0] : ''}<small>${r.tool ? esc(TOOLS[r.tool].d) : esc(RES[Object.keys(r.out)[0]].d)}${r.station ? ' · ' + (r.station === 'kitchen' ? 'Cuisine' : esc(BUILDINGS[r.station].n)) : ''}</small><div class="costs">${st.locked ? `<span class="lockt">${esc(st.locked)}</span>` : costHTML(r.in)}</div></div>
        <div class="ract"><button class="star ${fav ? 'on' : ''}" data-act="fav" data-arg="${r.id}" aria-label="Favori">★</button>${st.locked ? '' : `<button class="btn y" data-act="craft" data-arg="${r.id}|1" ${m ? '' : 'disabled'}>Fabriquer</button>${!r.tool && m > 1 ? `<button class="btn" data-act="craft" data-arg="${r.id}|${m}">Max ×${m}</button>` : ''}`}</div></div>`;
      }).join('');
      return UI.tabs('craft', ['Tout', 'Outils', 'Matériaux', 'Objets', 'Favoris']) + `<div class="tools">${Object.entries(TOOLS).map(([k, t]) => `<div class="tool"><span class="toolic">${esc(TOOL_TIERS[S.tools[k]][0])}</span><b>${esc(t.n)}</b><small>${esc(TOOL_TIERS[S.tools[k]])}</small></div>`).join('')}</div>` + (rows || '<p class="empty">Aucune recette ici pour l\'instant.</p>');
    } },
    inv: { title: 'Inventaire', live: true, body() {
      const c = cap(); const owned = Object.keys(RES).filter(r => S.disc[r]);
      return `<p class="sub">Capacité : <b>${c}</b> par ressource · coffres ${count('chest')} · sac niv. ${S.upgrades.bag || 0}</p><div class="inv">${owned.map(r => { const v = S.inv[r] || 0; return `<div class="slot ${v >= c ? 'full' : ''}" title="${esc(RES[r].d)}">${ico(r, 'lg')}<b>${fmt(v)}</b><small>${esc(RES[r].n)}</small><i style="width:${Math.min(100, v / c * 100)}%"></i></div>`; }).join('')}</div><h3>Outils</h3><div class="tools">${Object.entries(TOOLS).map(([k, t]) => `<div class="tool"><span class="toolic">${esc(TOOL_TIERS[S.tools[k]][0])}</span><b>${esc(t.n)}</b><small>${esc(TOOL_TIERS[S.tools[k]])}</small></div>`).join('')}</div>`;
    } },
    buds: { title: 'Lumibuds', live: true, body() {
      const known = S.buds.length;
      return `<p class="sub">${known} / ${CREATURES.length} découverts · Biodiversité ${bio()}${has('budhouse') ? ' · Maison de Lumibud : +25% de vitesse' : ''}</p><div class="grid">${CREATURES.map(sp => { const c = S.buds.find(b => b.sp === sp.id); const img = Art.bud(sp, 0, c ? budStage(c.lvl) : 0, !c).toDataURL(); return `<button class="card bud ${c ? '' : 'lock'}" data-act="budCard" data-arg="${c ? c.uid : ''}"><img class="spr" src="${img}" alt=""><b>${c ? esc(c.name) : '???'}</b><small>${c ? esc(sp.spec) + ' · niv. ' + c.lvl + ' · ' + CREATURE_STAGES[budStage(c.lvl)][1] : esc(sp.how)}</small>${c ? `<div class="qbar"><i style="width:${c.xp / BAL.creatureXpFor(c.lvl) * 100}%"></i></div>` : ''}</button>`; }).join('')}</div>`;
    } },
    research: { title: 'Recherche', live: true, body() {
      const cell = 150, rowH = 96;
      const lines = TECHS.flatMap(t => t.req.map(r => { const a = TECHS.find(z => z.id === r); return `<line x1="${a.x * cell + 130}" y1="${a.y * rowH + 38}" x2="${t.x * cell + 6}" y2="${t.y * rowH + 38}" class="${S.techs[r] ? 'on' : ''}"/>`; })).join('');
      return `<p class="sub">${ico('rp')} <b>${S.rp}</b> points de recherche — gagnés en découvrant, en accomplissant des missions et grâce à la bibliothèque.</p><div class="tree scroll"><div class="treein" style="width:${6 * cell}px;height:${4 * rowH}px"><svg width="${6 * cell}" height="${4 * rowH}">${lines}</svg>${TECHS.map(t => { const st = techState(t); return `<button class="tech ${st}" style="left:${t.x * cell}px;top:${t.y * rowH}px" data-act="research" data-arg="${t.id}"><small>${esc(t.b)}</small><b>${esc(t.n)}</b><span>${st === 'done' ? 'Acquis' : st === 'soon' ? 'Prochaine phase' : st === 'locked' ? 'Prérequis manquants' : ico('rp') + techCost(t)}</span></button>`; }).join('')}</div></div><div class="techinfo">${TECHS.filter(t => techState(t) === 'ready' || techState(t) === 'afford').map(t => `<p><b>${esc(t.n)}</b> — ${esc(t.d)}</p>`).join('')}</div>`;
    } },
    shop: { title: 'Boutique', body() {
      if (!has('shop')) return `<div class="locked"><b>La boutique n'est pas encore construite.</b><p>${S.techs.trade ? 'Construis-la depuis le menu Construire.' : 'Recherche « Commerce » puis construis la boutique.'}</p><p>En attendant, tu peux acheter tes meubles directement depuis ta maison.</p></div>`;
      const tab = UI.tab.shop || 'Vendre';
      let h = UI.tabs('shop', ['Vendre', 'Acheter', 'Améliorations']);
      if (tab === 'Vendre') h += `<div class="list">${Object.keys(RES).filter(r => S.inv[r] > 0).map(r => `<div class="row">${ico(r, 'lg')}<div class="rmain"><b>${esc(RES[r].n)}</b><small>${S.inv[r]} en stock · ${RES[r].sell} ${ico('coin')} l'unité</small></div><div class="ract"><button class="btn" data-act="sell" data-arg="${r}|1">1</button><button class="btn" data-act="sell" data-arg="${r}|10">10</button><button class="btn y" data-act="sell" data-arg="${r}|half">Moitié</button></div></div>`).join('') || '<p class="empty">Rien à vendre.</p>'}</div>`;
      if (tab === 'Acheter') h += `<div class="list">${SHOP_BUY.map((it, i) => { const lock = it.lvl && S.lvl < it.lvl; return `<div class="row ${lock ? 'lock' : ''}">${ico(Object.keys(it.give)[0], 'lg')}<div class="rmain"><b>${esc(it.n)}</b><small>${lock ? 'Niveau ' + it.lvl + ' requis' : ''}</small></div><div class="ract"><button class="btn y" data-act="buy" data-arg="${i}" ${!lock && S.coins >= it.price ? '' : 'disabled'}>${it.price} ${ico('coin')}</button></div></div>`; }).join('')}</div>`;
      if (tab === 'Améliorations') h += `<div class="list">${UPGRADES.map((u, i) => { const l = S.upgrades[u.id] || 0, max = l >= u.price.length; return `<div class="row"><span class="toolic">${l}</span><div class="rmain"><b>${esc(u.n)}</b> <small>niv. ${l}/${u.price.length}</small><small>${esc(u.d)}</small></div><div class="ract">${max ? '<span class="tag">Max</span>' : `<button class="btn y" data-act="upg" data-arg="${i}" ${S.coins >= u.price[l] ? '' : 'disabled'}>${u.price[l]} ${ico('coin')}</button>`}</div></div>`; }).join('')}</div>`;
      return h;
    } },
    quests: { title: 'Missions', live: true, body() {
      const m = currentMain();
      const row = (q, main) => { const v = goalValue(q.g), done = !!S.quests.done[q.id], ok = v >= q.g[2]; return `<div class="row ${done ? 'done' : ''}"><span class="qdot ${done ? 'ok' : ''}"></span><div class="rmain"><b>${esc(q.n)}</b><small>${esc(q.d)}</small><div class="qbar"><i style="width:${Math.min(100, v / q.g[2] * 100)}%"></i></div><small>${Math.min(v, q.g[2])} / ${q.g[2]} · Récompense : ${q.rw.xp ? q.rw.xp + ' XP ' : ''}${q.rw.coins ? q.rw.coins + ico('coin') : ''}${q.rw.rp ? ' ' + q.rw.rp + ico('rp') : ''}</small></div><div class="ract">${done ? '<span class="tag">Fait</span>' : !main && ok ? `<button class="btn y" data-act="claim" data-arg="${q.id}">Réclamer</button>` : ''}</div></div>`; };
      return `<h3>Aventure principale</h3><div class="list">${QUESTS_MAIN.filter(q => S.quests.done[q.id]).slice(-2).map(q => row(q, 1)).join('')}${m ? row(m, 1) : ''}</div><p class="sub">${Object.keys(S.quests.done).filter(k => k[0] === 'm').length} / ${QUESTS_MAIN.length} missions principales</p><h3>Missions secondaires</h3><div class="list">${QUESTS_SIDE.map(q => row(q, 0)).join('')}</div>`;
    } },
    more: { title: 'Menu', body() {
      const it = [['home', 'Maison de Lumi', has('house') ? 'Entrer, décorer, meubles' : 'Construis d\'abord ta maison'], ['wardrobe', 'Dressing', 'Tenues et chapeaux'], ['buds', 'Lumibuds', 'Tes compagnons'], ['research', 'Recherche', 'Arbre technologique'], ['shop', 'Boutique', 'Vendre, acheter, améliorer'], ['prod', 'Production', 'Machines, énergie, blocages'], ['pedia', 'LumiPedia', 'Toutes tes découvertes'], ['ach', 'Succès', `${Object.keys(S.ach).length} / ${ACHIEVEMENTS.length}`], ['journal', 'Journal', 'Découvertes et événements'], ['stats', 'Statistiques', 'Tes chiffres'], ['galaxy', 'Galaxie', 'Verrouillée — âge spatial'], ['settings', 'Paramètres', 'Son, thème, sauvegardes'], ['help', 'Aide', 'Contrôles et astuces']];
      return `<div class="grid menu">${it.map(([p, n, d]) => `<button class="card" data-act="open" data-arg="${p}"><b>${n}</b><small>${esc(d)}</small></button>`).join('')}</div>`;
    } },
    home: { title: 'Maison de Lumi', body() {
      const h = S.builds.find(b => b.t === 'house');
      if (!h) return `<div class="locked"><b>Tu n'as pas encore de maison.</b><p>20 bois + 10 pierres, depuis Construire.</p></div>`;
      const d = BUILDINGS.house;
      return `<canvas id="room" width="200" height="130" aria-label="Intérieur de la maison"></canvas><p class="sub center">${esc(d.lvlNames[h.lvl])} · niveau ${h.lvl}/4 · ${S.furniture.length} meubles</p>
      <div class="swatches"><span>Murs</span>${['#F7F2E8', '#ffd9e8', '#d8ecff', '#e0f5e8'].map(c => `<button style="background:${c}" class="${(S.wall || '#F7F2E8') === c ? 'on' : ''}" data-act="wall" data-arg="${c}" aria-label="Couleur de mur"></button>`).join('')}<span>Sol</span>${['#c19a5b', '#8a5a2b', '#a4adb8', '#7C59D1'].map(c => `<button style="background:${c}" class="${(S.floor || '#c19a5b') === c ? 'on' : ''}" data-act="floor" data-arg="${c}" aria-label="Couleur de sol"></button>`).join('')}</div>
      <h3>Meubles</h3><div class="list">${FURNITURE.map(f => { const own = ownsF(f.id); return `<div class="row"><span class="fsw" style="background:${f.col}"></span><div class="rmain"><b>${esc(f.n)}</b><small>${esc(f.d)}</small></div><div class="ract">${own ? '<span class="tag">Installé</span>' : `<button class="btn y" data-act="furn" data-arg="${f.id}" ${S.coins >= f.price ? '' : 'disabled'}>${f.price} ${ico('coin')}</button>`}</div></div>`; }).join('')}</div>`;
    } },
    wardrobe: { title: 'Dressing', body() {
      const big = Art.lumi('idle', 0, S.shirt, S.hat, false).toDataURL();
      return `<div class="center"><img class="lumibig" src="${big}" alt="Lumi"></div><h3>Tenues</h3><div class="grid">${OUTFITS.map(o => { const own = S.outfits.includes(o.id), lock = o.lvl && S.lvl < o.lvl; return `<button class="card ${S.shirt === o.shirt ? 'sel' : ''} ${lock ? 'lock' : ''}" data-act="outfit" data-arg="${o.id}"><span class="fsw" style="background:${o.shirt}"></span><b>${esc(o.n)}</b><small>${own ? 'Possédée' : lock ? 'Niveau ' + o.lvl : o.price + ' LumiCoins'}</small></button>`; }).join('')}</div><h3>Chapeaux</h3><div class="grid">${HATS.map(o => { const own = S.hats.includes(o.id), lock = o.lvl && S.lvl < o.lvl; return `<button class="card ${S.hat === o.id ? 'sel' : ''} ${lock ? 'lock' : ''}" data-act="hat" data-arg="${o.id}"><img class="spr" src="${Art.lumi('idle', 0, S.shirt, o.id, false).toDataURL()}" alt=""><b>${esc(o.n)}</b><small>${own ? 'Possédé' : lock ? 'Niveau ' + o.lvl : o.price + ' LumiCoins'}</small></button>`; }).join('')}</div><p class="sub">Les tenues sont purement cosmétiques : elles ne changent jamais la progression.</p>`;
    } },
    prod: { title: 'Production', live: true, body() {
      const machines = S.builds.filter(b => BUILDINGS[b.t].prod || BUILDINGS[b.t].convert || BUILDINGS[b.t].energy);
      const rate = {}; for (const b of machines) { if (b.st !== 'ok') continue; const d = BUILDINGS[b.t], m = lvlMult(b.lvl); if (d.prod) for (const [r, v] of Object.entries(d.prod)) rate[r] = (rate[r] || 0) + v * m; if (d.convert) { const per = 60 / (d.convert.sec / m); for (const [r, v] of Object.entries(d.convert.out)) rate[r] = (rate[r] || 0) + v * per; for (const [r, v] of Object.entries(d.convert.in)) rate[r] = (rate[r] || 0) - v * per; } }
      for (const c of S.buds) { const sp = CREATURES.find(z => z.id === c.sp); if (sp.res && sp.res !== 'energy') rate[sp.res] = (rate[sp.res] || 0) + 60 / sp.sec * (has('budhouse') ? 1.25 : 1) * (1 + (c.lvl - 1) * .06); }
      return `<p class="sub">${ico('energy')} Énergie : <b>${S.energyUsed || 0}</b> utilisée / <b>${S.energy || 3}</b> disponible (capsule ⚡3${S.buds.some(c => c.sp === 'sparky') ? ', Sparky ⚡2' : ''})</p><h3>Par minute</h3><div class="inv">${Object.entries(rate).map(([r, v]) => `<div class="slot">${ico(r === 'rp' ? 'rp' : r, 'lg')}<b>${v > 0 ? '+' : ''}${v.toFixed(1)}</b><small>${r === 'rp' ? 'Recherche' : esc(RES[r].n)}</small></div>`).join('') || '<p class="empty">Aucune production automatique pour l\'instant.</p>'}</div><h3>Machines</h3><div class="list">${machines.map(b => { const d = BUILDINGS[b.t]; return `<div class="row"><span class="qdot ${b.st === 'ok' || d.energy > 0 ? 'ok' : 'bad'}"></span><div class="rmain"><b>${esc(d.n)}</b> <small>niv. ${b.lvl}</small><small>${d.energy > 0 ? 'Produit ⚡' + Math.floor(d.energy * lvlMult(b.lvl)) : b.st === 'ok' ? 'En marche' : 'Arrêtée : ' + esc(b.st)}</small></div></div>`; }).join('') || '<p class="empty">Construis une scierie ou une mine.</p>'}</div>`;
    } },
    pedia: { title: 'LumiPedia', body() {
      const tab = UI.tab.pedia || 'Ressources'; let h = UI.tabs('pedia', ['Ressources', 'Créatures', 'Bâtiments', 'Technologies']);
      const prog = (a, b) => `<p class="sub">${a} / ${b} découverts</p><div class="qbar"><i style="width:${a / b * 100}%"></i></div>`;
      if (tab === 'Ressources') { const n = Object.keys(RES).filter(r => S.disc[r]).length; h += prog(n, Object.keys(RES).length) + `<div class="list">${Object.entries(RES).map(([id, r]) => S.disc[id] ? `<div class="row">${ico(id, 'lg')}<div class="rmain"><b>${esc(r.n)}</b> <small>${esc(r.cat)} · rareté ${'★'.repeat(r.r)}</small><small>${esc(r.d)} Obtention : ${esc(r.how)}. Vente : ${r.sell} LumiCoins.</small></div></div>` : `<div class="row lock"><span class="toolic">?</span><div class="rmain"><b>???</b><small>${esc(r.cat)} — pas encore découvert</small></div></div>`).join('')}</div>`; }
      if (tab === 'Créatures') { h += prog(S.buds.length, CREATURES.length) + `<div class="list">${CREATURES.map(sp => { const c = S.buds.find(b => b.sp === sp.id); return `<div class="row ${c ? '' : 'lock'}"><img class="ico lg" src="${Art.bud(sp, 0, 0, !c).toDataURL()}" alt=""><div class="rmain"><b>${c ? esc(sp.n) : '???'}</b><small>${esc(sp.spec)} — ${esc(sp.how)}</small></div></div>`; }).join('')}</div>`; }
      if (tab === 'Bâtiments') { const n = Object.keys(BUILDINGS).filter(b => S.discB[b] || S.stats.built[b]).length; h += prog(n, Object.keys(BUILDINGS).length) + `<div class="list">${Object.entries(BUILDINGS).map(([id, d]) => `<div class="row ${S.stats.built[id] ? '' : 'lock'}"><div class="rmain"><b>${esc(d.n)}</b> <small>${esc(d.cat)}</small><small>${esc(d.d)}</small></div></div>`).join('')}</div>`; }
      if (tab === 'Technologies') { h += prog(Object.keys(S.techs).length, TECHS.length) + `<div class="list">${TECHS.map(t => `<div class="row ${S.techs[t.id] ? '' : 'lock'}"><div class="rmain"><b>${esc(t.n)}</b> <small>${esc(t.b)}</small><small>${esc(t.d)}</small></div></div>`).join('')}</div>`; }
      return h;
    } },
    ach: { title: 'Succès', body() { return `<p class="sub">${Object.keys(S.ach).length} / ${ACHIEVEMENTS.length} · chaque succès rapporte 10 LumiCoins</p><div class="grid">${ACHIEVEMENTS.map(([id, n, d]) => `<div class="card ${S.ach[id] ? 'gold' : 'lock'}"><span class="trophy"></span><b>${esc(n)}</b><small>${esc(d)}</small></div>`).join('')}</div>`; } },
    journal: { title: 'Journal des découvertes', body() { return `<div class="list">${S.journal.map(j => `<div class="row"><div class="rmain"><small>${new Date(j.t).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</small><b>${esc(j.txt)}</b></div></div>`).join('')}</div>`; } },
    stats: { title: 'Statistiques', live: true, body() {
      const st = S.stats, play = Math.floor(S.sim / 60);
      const rows = [['Temps de jeu (simulé)', play + ' min'], ['Niveau', S.lvl + ' — ' + title()], ['Bâtiments', S.builds.length], ['Lumibuds', S.buds.length], ['Biodiversité', bio()], ['Bois récolté', st.total.wood || 0], ['Pierre récoltée', st.total.stone || 0], ['Graines plantées', st.planted], ['Récoltes', st.crops], ['Jeunes arbres', st.saplings], ['Trésors', st.dug], ['LumiCoins gagnés en vente', st.soldCoins], ['Technologies', Object.keys(S.techs).length + ' / ' + TECHS.length], ['Missions', Object.keys(S.quests.done).length], ['Succès', Object.keys(S.ach).length]];
      return `<table class="stats">${rows.map(([a, b]) => `<tr><td>${a}</td><td>${esc(b)}</td></tr>`).join('')}</table>`;
    } },
    galaxy: { title: 'Galaxie', body() {
      const pl = ['Lunaris', 'Frostia', 'Vulcania', 'Botanica', 'Crystalis', 'Oceanis', 'Mechania', 'Nebula', 'Nova Prime'];
      return `<div class="locked"><b>${esc(S.planet)} est ta seule planète pour l'instant.</b><p>La fusée, la carte galactique et les 9 autres planètes arrivent avec l'âge spatial (Phase 4 du développement). La technologie « Vers les étoiles » est déjà visible dans l'arbre de recherche.</p></div><div class="planets"><div class="pl on"><i style="background:#2ECC8A"></i>${esc(S.planet)}</div>${pl.map((p, i) => `<div class="pl"><i style="background:${['#a4adb8', '#bfe8ff', '#FF5C6C', '#8fd16a', '#7C59D1', '#4D8FEB', '#6b7480', '#FF80B3', '#FFDA43'][i]}"></i>${p}<small>Verrouillée</small></div>`).join('')}</div>`;
    } },
    settings: { title: 'Paramètres', body() {
      const s = Game.settings, sl = (k, n) => `<label class="set"><span>${n}</span><input type="range" min="0" max="1" step=".05" value="${s[k]}" data-set="${k}"></label>`, ck = (k, n) => `<label class="set"><span>${n}</span><input type="checkbox" ${s[k] ? 'checked' : ''} data-set="${k}"></label>`;
      return `<h3>Son</h3>${sl('vol', 'Volume général')}${sl('music', 'Musique')}${sl('sfx', 'Effets')}${ck('mute', 'Mode silencieux')}${ck('vibrate', 'Vibrations (mobile)')}
      <h3>Affichage</h3>${ck('reduce', 'Réduire les animations')}<div class="set"><span>Thème</span><div class="seg"><button class="${s.theme === 'classic' ? 'on' : ''}" data-act="theme" data-arg="classic">Classic Pixel</button><button class="${s.theme === 'premium' ? 'on' : ''}" data-act="theme" data-arg="premium">Premium 16-bit</button></div></div>
      <h3>Touches</h3>${[['inv', 'Inventaire'], ['build', 'Construire'], ['craft', 'Fabriquer'], ['map', 'Vue d\'ensemble']].map(([k, n]) => `<div class="set"><span>${n}</span><button class="btn" data-act="rebind" data-arg="${k}">${UI.rebinding === k ? 'Appuie sur une touche…' : esc(s.keys[k].toUpperCase())}</button></div>`).join('')}<p class="sub">Déplacement : WASD / ZQSD / flèches · Espace : action · Échap : pause · R : pivoter en construction</p>
      <h3>Sauvegarde</h3><p class="sub">Partie « ${esc(S.planet)} » · emplacement ${Game.slot} · sauvegarde auto toutes les ${BAL.autosaveSec} s. ${Save.ok() ? 'Les sauvegardes restent dans ce navigateur : exporte-les pour les garder ailleurs.' : '<b>Le stockage local est indisponible ici : exporte ta partie pour ne pas la perdre.</b>'}</p>
      <div class="btns"><button class="btn y" data-act="saveNow">Sauvegarder</button><button class="btn" data-act="export">Exporter</button><button class="btn" data-act="import">Importer</button><button class="btn" data-act="toTitle">Menu principal</button></div>`;
    } },
    help: { title: 'Aide', body() { return `<div class="help"><p><b>But du jeu :</b> partir de presque rien et transformer ta planète. La mission en haut à gauche te guide toujours vers la prochaine étape, et une flèche jaune montre quoi toucher.</p><p><b>Ordinateur :</b> WASD/ZQSD ou flèches pour bouger, clic pour interagir ou marcher, molette pour zoomer, glisser pour déplacer la caméra, Espace pour récolter à côté, E inventaire, B construire, C fabriquer, M vue d'ensemble, Échap pause.</p><p><b>Mobile :</b> touche pour marcher et récolter, glisse pour déplacer la caméra, pince pour zoomer, appui long sur un objet pour ses infos.</p><p><b>Récolte :</b> les arbres, rochers et herbes repoussent toujours : tu ne peux jamais être bloqué. Les outils accélèrent tout.</p><p><b>Automatisation :</b> les machines affichent un carré rouge quand elles sont arrêtées ; touche-les pour savoir pourquoi (énergie, matière première, stockage).</p><p><b>Absence :</b> tes machines et Lumibuds continuent de travailler jusqu'à ${BAL.offlineMaxHours} h, dans la limite de ton stockage. Rien ne meurt, rien ne se casse.</p></div>`; } },
  },

  /* ---------- context cards ---------- */
  ctx(html, refresh) { $('#ctx').innerHTML = `<button class="x" data-act="closeCtx" aria-label="Fermer">×</button>` + html; $('#ctx').hidden = false; UI.ctxOpen = true; UI.ctxRefresh = refresh || null; },
  closeCtx() { $('#ctx').hidden = true; UI.ctxOpen = false; UI.ctxRefresh = null; },
  buildCard(b) {
    if (UI.cur) UI.close();
    const render = () => {
      if (!S.builds.includes(b)) { UI.closeCtx(); return; }
      const d = BUILDINGS[b.t], uc = upgradeCost(b), ul = upgradeLock(b);
      let info = esc(d.d);
      if (d.prod) info += `<br>Produit par minute : ${Object.entries(d.prod).map(([r, v]) => `${ico(r === 'rp' ? 'rp' : r)}${(v * lvlMult(b.lvl)).toFixed(1)}`).join(' ')}`;
      if (d.convert) info += `<br>${costHTML(d.convert.in)} → ${Object.entries(d.convert.out).map(([r, v]) => ico(r) + v).join('')} toutes les ${(d.convert.sec / lvlMult(b.lvl)).toFixed(1)} s`;
      if (d.prod || d.convert) info += `<br><b class="${b.st === 'ok' ? 'okc' : 'bad'}">${b.st === 'ok' ? 'En marche' : 'Arrêtée : ' + esc(b.st)}</b>`;
      if (d.energy) info += `<br>${d.energy > 0 ? 'Produit' : 'Consomme'} ${ico('energy')}${Math.abs(d.energy > 0 ? Math.floor(d.energy * lvlMult(b.lvl)) : d.energy)}`;
      let acts = '';
      if (b.t === 'garden') {
        const st = cropStage(b);
        if (st < 0) acts += `<button class="btn y" data-act="plant" data-arg="${b.uid}|veggie" ${S.inv.seed ? '' : 'disabled'}>Planter légumes ${ico('seed')}1</button>` + (S.techs.botany ? `<button class="btn" data-act="plant" data-arg="${b.uid}|flower" ${S.inv.seed && S.inv.flower ? '' : 'disabled'}>Planter fleurs ${ico('seed')}1 ${ico('flower')}1</button>` : '');
        else if (st < 2) { acts += `<span class="tag">${b.crop === 'flower' ? 'Fleurs' : 'Légumes'} : ${Math.floor(b.grow / BAL.cropGrow * 100)}%${b.wet ? ' · arrosé' : ''}</span>`; if (!b.wet) acts += S.tools.can ? `<button class="btn" data-act="water" data-arg="${b.uid}">Arroser</button>` : '<small>Un arrosoir (Botanique) ferait pousser 2× plus vite.</small>'; }
        else acts += `<button class="btn y" data-act="harvestCrop" data-arg="${b.uid}">Récolter</button>`;
      }
      if (b.t === 'house') acts += `<button class="btn y" data-act="open" data-arg="home">Entrer</button>`;
      if (b.t === 'shop') acts += `<button class="btn y" data-act="open" data-arg="shop">Ouvrir</button>`;
      if (b.t === 'workbench' || b.t === 'furnace') acts += `<button class="btn y" data-act="open" data-arg="craft">Fabriquer</button>`;
      if (b.t === 'library') acts += `<button class="btn y" data-act="open" data-arg="research">Rechercher</button>`;
      if (b.t === 'budhouse') acts += `<button class="btn y" data-act="open" data-arg="buds">Lumibuds</button>`;
      if (uc) acts += ul ? `<small class="lockt">Améliorer : ${esc(ul)}</small>` : `<button class="btn" data-act="upgrade" data-arg="${b.uid}" ${canPay(uc) ? '' : 'disabled'}>Améliorer ${costHTML(uc)}</button>`;
      acts += `<button class="btn ghost" data-act="move" data-arg="${b.uid}">Déplacer</button>`;
      if (b.t !== 'house') acts += `<button class="btn ghost" data-act="remove" data-arg="${b.uid}">Ranger</button>`;
      const name = b.t === 'house' ? d.lvlNames[b.lvl] : d.n;
      return `<div class="ctxh"><img src="${Art.building(b.t, b.lvl, 0, b.t === 'garden' ? (b.crop || '') + '|' + cropStage(b) + '|0' : '').toDataURL()}" alt=""><div><b>${esc(name)}</b> <small>niveau ${b.lvl}${d.maxLvl ? '/' + d.maxLvl : ''}</small><p>${info}</p></div></div><div class="btns">${acts}</div>`;
    };
    UI.ctx(render(), () => { const h = render(); if (h) $('#ctx').innerHTML = `<button class="x" data-act="closeCtx" aria-label="Fermer">×</button>` + h; });
    UI.ctxB = b;
  },
  budCard(c) {
    if (typeof c !== 'object') c = S.buds.find(b => b.uid == c); if (!c) return;
    const sp = CREATURES.find(z => z.id === c.sp);
    const r = () => `<div class="ctxh"><img src="${Art.bud(sp, 0, budStage(c.lvl), false).toDataURL()}" alt=""><div><b>${esc(c.name)}</b> <small>${esc(sp.n)} · niv. ${c.lvl} · ${CREATURE_STAGES[budStage(c.lvl)][1]}</small><p>${esc(sp.spec)}${sp.sec ? ' · 1 action toutes les ' + sp.sec + ' s' : ''}${c.rest ? ' · <b>se repose</b>' : ''}</p><div class="qbar"><i style="width:${c.xp / BAL.creatureXpFor(c.lvl) * 100}%"></i></div></div></div><div class="btns"><button class="btn" data-act="rest" data-arg="${c.uid}">${c.rest ? 'Remettre au travail' : 'Laisser se reposer'}</button><button class="btn ghost" data-act="rename" data-arg="${c.uid}">Renommer</button></div>`;
    if (UI.cur) UI.close(); UI.ctx(r(), () => { $('#ctx').innerHTML = `<button class="x" data-act="closeCtx" aria-label="Fermer">×</button>` + r(); });
  },
  objCard(o, t) { const h = HARVEST[o.t], i = harvestInfo(o); UI.ctx(`<div class="ctxh"><div><b>${{ tree: 'Arbre', rock: 'Rocher', grass: 'Hautes herbes', bush: 'Buisson à baies', flower: 'Fleur sauvage', mound: 'Monticule', dune: 'Dune de sable' }[o.t]}</b><p>Donne : ${ico(o.t === 'rock' ? ({ stone: 'stone', coal: 'coal', copper: 'copper_ore', iron: 'iron_ore' }[o.k]) : h.res)} ${esc(RES[o.t === 'rock' ? ({ stone: 'stone', coal: 'coal', copper: 'copper_ore', iron: 'iron_ore' }[o.k]) : h.res].n)}${h.tool ? ' · outil : ' + esc(TOOLS[h.tool].n) : ''}<br>${i && i.blocked ? esc(i.blocked) : 'Temps par coup : ' + i.dur.toFixed(2) + ' s'}</p></div></div><div class="btns"><button class="btn y" data-act="harvestAt" data-arg="${t.x}|${t.y}">Récolter</button></div>`); },

  /* ---------- build mode ---------- */
  startBuild(id, moving) { UI.close(); UI.closeCtx(); const t = Game.view.hover || { x: Math.floor(S.pos.x) + 1, y: Math.floor(S.pos.y) }; Game.view.ghost = { id, x: t.x, y: t.y, moving, lvl: moving ? moving.lvl : 1, flip: moving ? moving.flip : false }; Game.view.ghost.err = canPlace(id, t.x, t.y, moving); UI.buildBar(); },
  buildBar() { const g = Game.view.ghost; if (!g) return; const d = BUILDINGS[g.id]; $('#buildbar').hidden = false; $('#buildbar').innerHTML = `<b>${g.moving ? 'Déplacer' : 'Placer'} : ${esc(d.n)}</b>${g.moving ? '' : `<span class="costs">${costHTML(d.cost)}</span>`}<small class="${g.err ? 'bad' : 'okc'}">${g.err ? esc(g.err) : 'Emplacement valide — touche la case'}</small><button class="btn" data-act="flip">Pivoter</button><button class="btn ghost" data-act="cancelBuild">Terminer</button>`; },
  confirmPlace() {
    const g = Game.view.ghost; if (!g) return;
    if (g.moving) { if (moveBuild(g.moving, g.x, g.y)) { g.moving.flip = g.flip; UI.cancelBuild(); } return; }
    if (place(g.id, g.x, g.y)) { const b = buildAt(g.x, g.y); if (b) b.flip = g.flip; if (BUILDINGS[g.id].unique || !canPay(BUILDINGS[g.id].cost) || buildState(g.id).locked) UI.cancelBuild(); else { g.err = canPlace(g.id, g.x, g.y); UI.buildBar(); } }
    else { UI.toast('Ressources insuffisantes', 'error'); Audio2.play('error'); }
  },
  cancelBuild() { Game.view.ghost = null; $('#buildbar').hidden = true; },

  /* ---------- house interior (separate scene) ---------- */
  drawRoom() {
    const cv = $('#room'); if (!cv) return; const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, 200, 130);
    const H = Art.helpers(g), wall = S.wall || '#F7F2E8', floor = S.floor || '#c19a5b';
    for (let x = 0; x < 100; x++) H.R(x, 4, 1, 95 - x * .35 - 4, Art.shade(wall, .9)); for (let x = 100; x < 200; x++) H.R(x, 4, 1, 60 + (x - 100) * .35 - 4, wall); H.R(99, 4, 2, 56, Art.shade(wall, .8));
    H.dia(100, 95, 100, 35, floor); for (let i = 0; i < 8; i++) H.R(20 + i * 22, 92 + (i % 2) * 6, 10, 1, Art.shade(floor, .85));
    H.R(140, 30, 22, 18, '#4D8FEB'); H.R(140, 30, 22, 2, '#ffffff'); H.R(150, 30, 2, 18, '#ffffff'); // window
    const F = { rug: () => H.ell(100, 98, 26, 10, '#7C59D1'), bed: () => { H.box(48, 88, 20, 10, '#FF5C6C', '#d94a5a', '#b8323f'); H.box(38, 80, 8, 4, '#ffffff', '#e6dcc9', '#cbbfa8'); }, plant: () => { H.box(176, 92, 5, 6, '#c47a4a', '#a8582f', '#8a4422'); H.circ(176, 78, 6, '#2ECC8A', '#1e8f5f'); }, shelf: () => { H.box(30, 66, 12, 32, '#8a5a2b', '#6e4520', '#5e3a1a'); for (let i = 0; i < 3; i++) H.R(20, 44 + i * 9, 10, 4, ['#FF5C6C', '#4D8FEB', '#FFDA43'][i]); }, kitchen: () => { H.box(160, 70, 14, 14, '#F7F2E8', '#e6dcc9', '#cbbfa8'); H.R(152, 56, 6, 2, '#19163D'); }, table: () => { H.box(118, 96, 10, 9, '#c19a5b', '#a8743c', '#8a5a2b'); H.circ(120, 80, 2, '#FFDA43'); }, aquarium: () => { H.box(72, 60, 12, 12, '#4D8FEB', '#3f7fd9', '#2b5fb0'); H.P(68, 52, '#ff9a3c'); H.P(74, 55, '#FFDA43'); }, computer: () => { H.box(128, 64, 9, 8, '#a4adb8', '#8f98a3', '#6b7480'); H.R(124, 48, 10, 8, '#19163D'); H.R(125, 49, 8, 5, '#2ECC8A'); }, trophy: () => { H.box(90, 52, 8, 16, '#FFDA43', '#d9a520', '#b8860b'); H.circ(90, 30, 3, '#FFDA43'); }, lamp_in: () => { H.R(186, 60, 2, 30, '#19163D'); H.ell(187, 58, 5, 3, '#FFDA43'); } };
    ['rug', 'shelf', 'aquarium', 'trophy', 'computer', 'kitchen', 'bed', 'table', 'plant', 'lamp_in'].forEach(id => { if (ownsF(id)) F[id](); });
    g.drawImage(Art.lumi('idle', Math.floor(performance.now() / 500) % 2, S.shirt, S.hat, false), 92, 72, 16 * 1.5, 26 * 1.5);
  },

  /* ---------- pause / save ---------- */
  pause(v) { Game.paused = v; $('#pause').hidden = !v; if (v) UI.save(true); },
  save(silent) { if (!S || Game.mode !== 'play') return; const ok = Save.write(Game.slot, S); Game.settings.lastSlot = Game.slot; Save.setSettings(Game.settings); if (!silent) UI.toast(ok ? 'Partie sauvegardée' : 'Sauvegarde impossible ici — utilise Exporter', ok ? 'good' : 'error'); $('#saved').textContent = ok ? 'Sauvegardé ' + new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : 'Non sauvegardé'; },

  /* ---------- title screen, slots, new game ---------- */
  showTitle() {
    Game.mode = 'title'; $('#title').hidden = false; $('#game').classList.add('blur');
    const slots = Save.list(); const lastOk = slots[(Game.settings.lastSlot || 1) - 1] || slots.find(Boolean);
    $('#tbtns').innerHTML = `<button class="btn y xl" data-act="newMenu">Nouvelle aventure</button><button class="btn xl" data-act="continue" ${lastOk ? '' : 'disabled'}>Continuer</button><button class="btn" data-act="slots">Parties</button><button class="btn" data-act="titleSettings">Paramètres</button>`;
    $('#tsub').innerHTML = '';
  },
  slotsHTML(forNew) {
    const slots = Save.list();
    return `<div class="slots">${slots.map((s, i) => `<div class="slotc">${s ? `<b>${esc(s.planet)}</b><small>${esc(s.player)} · niv. ${s.lvl} · ${s.mode === 'creative' ? 'Créatif' : s.mode === 'zen' ? 'Zen' : 'Aventure'} · ${new Date(s.lastSaved).toLocaleDateString('fr-FR')}</small>` : '<b>Emplacement libre</b>'}<div class="btns">${forNew ? `<button class="btn y" data-act="pickSlot" data-arg="${i + 1}">${s ? 'Remplacer' : 'Choisir'}</button>` : s ? `<button class="btn y" data-act="load" data-arg="${i + 1}">Jouer</button><button class="btn ghost" data-act="delSlot" data-arg="${i + 1}">Supprimer</button>` : ''}</div></div>`).join('')}</div>`;
  },
  newMenu() {
    const shirts = ['#FF5C6C', '#4D8FEB', '#2ECC8A', '#7C59D1', '#FF80B3'];
    UI.newOpts = UI.newOpts || { shirt: shirts[0], mode: 'adventure', slot: (Save.list().findIndex(s => !s) + 1) || 1 };
    const o = UI.newOpts;
    $('#tsub').innerHTML = `<form id="newf" class="newf"><label>Nom de la planète<input name="planet" maxlength="20" value="Genesis"></label><label>Nom du joueur<input name="player" maxlength="20" value="Lumi"></label>
    <div class="fl">Apparence de Lumi<div class="swatches">${shirts.map(c => `<button type="button" style="background:${c}" class="${o.shirt === c ? 'on' : ''}" data-act="nshirt" data-arg="${c}" aria-label="T-shirt"></button>`).join('')}<img class="mini" src="${Art.lumi('idle', 0, o.shirt, 'none', false).toDataURL()}" alt=""></div></div>
    <div class="fl">Mode<div class="seg">${[['adventure', 'Aventure'], ['zen', 'Zen'], ['creative', 'Créatif']].map(([m, n]) => `<button type="button" class="${o.mode === m ? 'on' : ''}" data-act="nmode" data-arg="${m}">${n}</button>`).join('')}</div><small>${{ adventure: 'Progression complète.', zen: 'Production généreuse, pas de pression.', creative: 'Ressources illimitées, construction libre (sauvegarde séparée).' }[o.mode]}</small></div>
    <div class="fl">Emplacement de sauvegarde<div class="seg">${[1, 2, 3].map(i => `<button type="button" class="${o.slot === i ? 'on' : ''}" data-act="nslot" data-arg="${i}">${i}${Save.read(i) ? ' (occupé)' : ''}</button>`).join('')}</div></div>
    <button class="btn y xl" type="submit">C'est parti !</button></form>`;
    $('#newf').onsubmit = e => { e.preventDefault(); const f = new FormData(e.target); const sl = UI.newOpts.slot; const start = () => { newGame({ planet: (f.get('planet') || 'Genesis').trim().slice(0, 20) || 'Genesis', player: (f.get('player') || 'Lumi').trim().slice(0, 20) || 'Lumi', shirt: UI.newOpts.shirt, mode: UI.newOpts.mode }); Game.slot = sl; UI.intro(); }; if (Save.read(sl)) UI.confirm(`Remplacer la partie de l'emplacement ${sl} ? Elle sera définitivement perdue.`, start); else start(); };
  },
  confirm(text, yes) { UI.modal(`<h2>Confirmer</h2><p>${esc(text)}</p><div class="btns"><button class="btn" data-act="closeModal">Annuler</button><button class="btn r" id="yesbtn">Confirmer</button></div>`); $('#yesbtn').onclick = () => { UI.closeModal(); yes(); }; },
  startPlay(offline) {
    Game.mode = 'play'; Game.paused = false; $('#title').hidden = true; $('#game').classList.remove('blur'); $('#intro').hidden = true;
    Render.setPX(Game.settings.theme === 'premium' ? 2 : 3); Render.cam.x = S.pos.x; Render.cam.y = S.pos.y; Render.cam.z = innerWidth < 600 ? .75 : 1; Render.cam.follow = true; Render.dirty();
    economyStep(0, {}); UI.hud(); UI.save(true);
    if (offline) { const g = Object.entries(offline.gains).filter(([k, v]) => v > 0); UI.queueModal(`<h2>Pendant ton absence, ${S.buds.length ? 'tes Lumibuds ont travaillé' : 'ta planète a vécu'} !</h2><p class="sub">${Math.floor(offline.sec / 3600)} h ${Math.floor(offline.sec % 3600 / 60)} min${offline.sec >= BAL.offlineMaxHours * 3600 ? ' (maximum ' + BAL.offlineMaxHours + ' h)' : ''}</p>${g.length ? `<div class="inv">${g.map(([k, v]) => `<div class="slot">${ico(k === 'rp' ? 'rp' : k, 'lg')}<b>+${v}</b><small>${k === 'rp' ? 'Recherche' : esc(RES[k].n)}</small></div>`).join('')}</div>` : '<p>Les arbres ont repoussé et les cultures ont grandi.</p>'}<button class="btn y" data-act="closeModal">Au travail !</button>`); }
  },
  load(slot) { const s = Save.read(slot); if (!s) { UI.toast('Sauvegarde illisible', 'error'); return; } S = s; Game.slot = slot; const off = catchUp(Date.now() - (S.lastSaved || Date.now())); UI.startPlay(off); },

  /* ---------- intro cinematic ---------- */
  intro() {
    Game.mode = 'intro'; $('#title').hidden = true; const box = $('#intro'); box.hidden = false; const cv = $('#icv'); const g = cv.getContext('2d');
    const W = 160, H = 100; cv.width = W; cv.height = H; g.imageSmoothingEnabled = false; const t0 = performance.now(); const st = []; for (let i = 0; i < 80; i++) st.push([Math.random() * W, Math.random() * H, Math.random() * 6]);
    const lumi = Art.lumi('idle', 0, S.shirt, 'none', false), cap = Art.capsule();
    const bub = $('#ibub'); bub.hidden = true; $('#iwelcome').hidden = true;
    const step = () => {
      if (Game.mode !== 'intro') return; const t = (performance.now() - t0) / 1000;
      g.fillStyle = '#19163D'; g.fillRect(0, 0, W, H); for (const [x, y, p] of st) { g.fillStyle = `rgba(255,255,255,${.4 + .4 * Math.sin(t * 2 + p)})`; g.fillRect(x | 0, y | 0, 1, 1); }
      const r = Math.min(60, 8 + t * 14); const px = W / 2, py = H / 2 + r * .9 + 10 - Math.min(1, t / 3) * 30;
      g.fillStyle = '#4cb85f'; g.beginPath(); g.arc(px, py, r, 0, 7); g.fill(); g.fillStyle = '#3fa555'; g.beginPath(); g.arc(px + r * .2, py + r * .15, r * .9, 0, 7); g.fill(); g.fillStyle = '#4cb85f'; g.beginPath(); g.arc(px - r * .1, py - r * .1, r * .85, 0, 7); g.fill();
      if (t > .8 && t < 2.2) { const k = (t - .8) / 1.4; g.fillStyle = '#FFDA43'; for (let i = 0; i < 8; i++) g.fillRect((k * W * 1.2 - i * 3) | 0, (10 + k * 30 - i * 1) | 0, 2, 1); }
      const surf = py - r;
      if (t > 2) { const k = Math.min(1, (t - 2) / 1.6); const cy = -20 + k * (surf - 26 + 20); g.drawImage(cap, (W / 2 - 20) | 0, cy | 0); if (k < 1) { g.fillStyle = Math.random() < .5 ? '#ff9a3c' : '#FFDA43'; g.fillRect(W / 2 - 3, cy + 46, 6, 3 + Math.random() * 4); } else if (t < 4.2) { g.fillStyle = 'rgba(255,255,255,.6)'; for (let i = 0; i < 6; i++) g.fillRect(W / 2 - 20 + i * 7, surf + 18 - (t - 3.6) * 10, 3, 2); } }
      if (t > 4) { const k = Math.min(1, (t - 4) / .6); g.drawImage(lumi, (W / 2 + 14 + k * 8) | 0, (surf - 8) | 0); }
      if (t > 4.6 && t < 6.8) { bub.hidden = false; bub.textContent = '« Bon… il n\'y a pas grand-chose ici. »'; }
      else if (t >= 6.8 && t < 9.2) { bub.hidden = false; bub.textContent = '« Parfait ! On va pouvoir tout inventer. »'; }
      else bub.hidden = true;
      if (t > 9.2) $('#iwelcome').hidden = false;
      if (t > 12) { UI.endIntro(); return; }
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step); Audio2.start(); Audio2.play('discover');
  },
  endIntro() { if (Game.mode !== 'intro') return; UI.startPlay(null); UI.queueModal(`<h2>Bienvenue sur ${esc(S.planet)}, ${esc(S.player)} !</h2><p>Commence par toucher l'arbre indiqué par la flèche jaune. La mission en haut te guide à chaque étape.</p><button class="btn y" data-act="closeModal">Allons-y</button>`); },

  /* ---------- action dispatcher ---------- */
  A: {
    closeModal: () => UI.closeModal(), closeCtx: () => UI.closeCtx(), open: p => UI.open(p), tab: a => { const [n, v] = a.split('|'); UI.tab[n] = v; UI.refresh(); },
    pickBuild: id => { const st = buildState(id); if (st.locked) { UI.toast(st.locked, 'error'); return; } if (!st.ok) { UI.toast('Ressources insuffisantes', 'error'); Audio2.play('error'); return; } UI.startBuild(id); },
    cancelBuild: () => UI.cancelBuild(), flip: () => { if (Game.view.ghost) Game.view.ghost.flip = !Game.view.ghost.flip; },
    expand: () => { if (expandLand()) UI.close(); },
    craft: a => { const [id, n] = a.split('|'); craft(id, +n); },
    fav: id => { const f = Game.settings.favs = Game.settings.favs || []; const i = f.indexOf(id); if (i >= 0) f.splice(i, 1); else f.push(id); Save.setSettings(Game.settings); UI.refresh(); },
    research: id => { const t = TECHS.find(x => x.id === id), st = techState(t); if (st === 'ready') research(id); else UI.toast(st === 'done' ? 'Déjà acquis' : st === 'soon' ? 'Arrive avec l\'âge spatial' : st === 'locked' ? 'Prérequis : ' + t.req.map(r => TECHS.find(z => z.id === r).n).join(', ') : 'Il manque ' + (techCost(t) - S.rp) + ' points de recherche', 'error'); },
    sell: a => { const [r, n] = a.split('|'); const v = sell(r, n === 'half' ? Math.ceil((S.inv[r] || 0) / 2) : +n); if (v) UI.toast(`+${v} ${ico('coin')}`, 'good'); UI.refresh(); },
    buy: i => { if (!buy(SHOP_BUY[+i])) UI.toast('Impossible', 'error'); UI.refresh(); },
    upg: i => { if (buyUpgrade(UPGRADES[+i])) UI.toast('Amélioration achetée', 'good'); UI.refresh(); },
    claim: id => { const q = [...QUESTS_MAIN, ...QUESTS_SIDE].find(z => z.id === id); claim(q); UI.refresh(); },
    budCard: uid => { if (uid) UI.budCard(uid); },
    nameBud: uid => { const c = S.buds.find(b => b.uid == uid); const v = ($('#budname') || {}).value; if (c && v && v.trim()) c.name = v.trim().slice(0, 16); UI.closeModal(); },
    rest: uid => { const c = S.buds.find(b => b.uid == uid); c.rest = !c.rest; UI.budCard(c); },
    rename: uid => { const c = S.buds.find(b => b.uid == uid); UI.modal(`<h2>Renommer</h2><label class="fl">Nouveau nom<input id="budname" maxlength="16" value="${esc(c.name)}"></label><button class="btn y" data-act="nameBud" data-arg="${uid}">Valider</button>`); },
    plant: a => { const [uid, crop] = a.split('|'); const b = S.builds.find(z => z.uid == uid); Player.goTo(b.x, b.y, { kind: 'do', x: b.x, y: b.y, adj: true, fn: () => { if (!plant(b, crop)) UI.toast('Il manque des graines', 'error'); UI.buildCard(b); } }); },
    water: uid => { const b = S.builds.find(z => z.uid == uid); Player.goTo(b.x, b.y, { kind: 'do', x: b.x, y: b.y, adj: true, fn: () => { water(b); UI.buildCard(b); } }); },
    harvestCrop: uid => { const b = S.builds.find(z => z.uid == uid); Input.gardenTap(b); },
    harvestAt: a => { const [x, y] = a.split('|').map(Number); UI.closeCtx(); Player.goTo(x, y, { kind: 'harvest', x, y, adj: true }); },
    upgrade: uid => { const b = S.builds.find(z => z.uid == uid); if (!upgrade(b)) UI.toast('Ressources insuffisantes', 'error'); else UI.buildCard(b); },
    move: uid => { const b = S.builds.find(z => z.uid == uid); UI.startBuild(b.t, b); },
    remove: uid => { const b = S.builds.find(z => z.uid == uid); UI.confirm(`Ranger « ${BUILDINGS[b.t].n} » ? Les matériaux de construction te sont rendus (dans la limite du stockage).`, () => { removeBuild(b); UI.closeCtx(); }); },
    furn: id => { if (buyFurniture(FURNITURE.find(f => f.id === id))) UI.toast('Meuble installé', 'good'); else UI.toast('Pas assez de LumiCoins', 'error'); },
    wall: c => { S.wall = c; UI.refresh(); }, floor: c => { S.floor = c; UI.refresh(); },
    outfit: id => { const o = OUTFITS.find(z => z.id === id); if (!buyOutfit(o, false)) UI.toast(o.lvl && S.lvl < o.lvl ? 'Niveau ' + o.lvl + ' requis' : 'Pas assez de LumiCoins', 'error'); UI.refresh(); },
    hat: id => { const o = HATS.find(z => z.id === id); if (!buyOutfit(o, true)) UI.toast(o.lvl && S.lvl < o.lvl ? 'Niveau ' + o.lvl + ' requis' : 'Pas assez de LumiCoins', 'error'); UI.refresh(); },
    theme: t => { Game.settings.theme = t; Save.setSettings(Game.settings); Render.setPX(t === 'premium' ? 2 : 3); Render.dirty(); UI.refresh(); },
    rebind: k => { UI.rebinding = k; UI.refresh(); },
    saveNow: () => UI.save(false),
    export: () => { const json = JSON.stringify(S); UI.modal(`<h2>Exporter la partie</h2><p>Copie ce texte et garde-le en lieu sûr. Tu pourras le coller dans Importer.</p><textarea id="exp" readonly rows="6">${esc(json)}</textarea><div class="btns"><button class="btn y" id="copyb">Copier</button><button class="btn" data-act="closeModal">Fermer</button></div>`); $('#copyb').onclick = async () => { try { await navigator.clipboard.writeText(json); UI.toast('Copié !', 'good'); } catch (e) { $('#exp').select(); UI.toast('Sélectionné : copie avec Ctrl/Cmd+C'); } }; },
    import: () => { UI.modal(`<h2>Importer une partie</h2><p>Colle le texte exporté, ou choisis un fichier .json. La partie importée remplace l'emplacement ${Game.mode === 'play' ? Game.slot : 1}.</p><textarea id="imp" rows="6" placeholder="Colle ici…"></textarea><input type="file" id="impf" accept=".json,.txt,application/json"><div class="btns"><button class="btn" data-act="closeModal">Annuler</button><button class="btn y" id="impb">Importer</button></div>`); $('#impf').onchange = e => { const f = e.target.files[0]; if (f) f.text().then(t => $('#imp').value = t); }; $('#impb').onclick = () => { try { const o = JSON.parse($('#imp').value); if (!Save.validate(o)) throw 0; const sl = Game.mode === 'play' ? Game.slot : 1; Save.migrate(o); if (!Save.write(sl, o)) throw 0; UI.closeModal(); UI.load(sl); UI.toast('Partie importée', 'good'); } catch (e) { UI.toast('Données invalides : rien n\'a été remplacé', 'error'); } }; },
    toTitle: () => { UI.save(true); UI.close(); UI.closeCtx(); UI.pause(false); $('#pause').hidden = true; UI.showTitle(); },
    resume: () => UI.pause(false),
    newMenu: () => UI.newMenu(), nshirt: c => { UI.newOpts.shirt = c; UI.newMenu(); }, nmode: m => { UI.newOpts.mode = m; UI.newMenu(); }, nslot: i => { UI.newOpts.slot = +i; UI.newMenu(); },
    continue: () => { const sl = Game.settings.lastSlot || 1; UI.load(Save.read(sl) ? sl : Save.list().findIndex(Boolean) + 1); },
    slots: () => { $('#tsub').innerHTML = UI.slotsHTML(false) + `<div class="btns"><button class="btn" data-act="import">Importer une partie</button></div>`; },
    load: sl => UI.load(+sl),
    delSlot: sl => UI.confirm(`Supprimer définitivement la partie de l'emplacement ${sl} ?`, () => { Save.remove(+sl); UI.A.slots(); UI.showTitle(); UI.A.slots(); }),
    titleSettings: () => { const s = Game.settings; $('#tsub').innerHTML = `<div class="newf"><label class="set"><span>Volume</span><input type="range" min="0" max="1" step=".05" value="${s.vol}" data-set="vol"></label><label class="set"><span>Mode silencieux</span><input type="checkbox" ${s.mute ? 'checked' : ''} data-set="mute"></label><label class="set"><span>Réduire les animations</span><input type="checkbox" ${s.reduce ? 'checked' : ''} data-set="reduce"></label></div>`; },
    intro: () => UI.endIntro(),
    dev: a => { const [cmd] = a.split('|'); if (cmd === 'res') Object.keys(RES).forEach(r => { S.disc[r] = 1; S.inv[r] = Math.min(cap(), (S.inv[r] || 0) + 100); }); if (cmd === 'coins') S.coins += 500; if (cmd === 'rp') S.rp += 50; if (cmd === 'lvl') gainXP(BAL.xpFor(S.lvl)); if (cmd === 'tech') TECHS.forEach(t => { if (!t.soon) S.techs[t.id] = true; }); if (cmd === 'speed') Game.speed = Game.speed === 1 ? 10 : 1; if (cmd === 'night') S.sim += BAL.dayLength / 2; if (cmd === 'bud') { eco('dev1', 'dev'); eco('dev2', 'dev2'); eco('dev3', 'dev3'); } if (cmd === 'reset') { UI.confirm('Réinitialiser la partie de test ?', () => { newGame({}); Render.dirty(); }); } UI.hud(); },
  },
};
