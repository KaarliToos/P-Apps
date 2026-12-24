/* ================= BOOT ================= */
{
  const errs = validateData(); if (errs.length) console.warn('[LumiPlanet] data errors', errs);
  Render.init($('#world')); Input.init($('#world'));
  addEventListener('resize', () => { Render.resize(); });
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-act]'); if (el) { if (el.getAttribute('aria-disabled') === 'true' && el.dataset.act !== 'pickBuild') return; const f = UI.A[el.dataset.act]; if (f) { e.preventDefault(); Audio2.start(); f(el.dataset.arg); } return; }
    const n = e.target.closest('#nav [data-p]'); if (n) { Audio2.start(); UI.toggle(n.dataset.p); }
    if (e.target.id === 'modal' && !e.target.querySelector('#newf')) UI.closeModal();
  });
  document.addEventListener('input', e => {
    if (e.target.id === 'q') { UI.q = e.target.value; UI.refresh(); }
    const k = e.target.dataset && e.target.dataset.set; if (k) { Game.settings[k] = e.target.type === 'checkbox' ? e.target.checked : +e.target.value; Save.setSettings(Game.settings); Audio2.apply(); }
  });
  $('#pclose').onclick = () => UI.close();
  $('#recenter').onclick = () => { Render.cam.follow = true; if (Render.cam.z < .7) Render.cam.z = 1; UI.showRecenter(false); };
  $('#zin').onclick = () => Render.cam.z = clamp(Render.cam.z * 1.25, .5, 3);
  $('#zout').onclick = () => Render.cam.z = clamp(Render.cam.z / 1.25, .5, 3);
  $('#pausebtn').onclick = () => UI.pause(true);
  $('#quest').onclick = () => UI.open('quests');
  $('#skip').onclick = () => UI.endIntro();
  const saveOut = () => { if (Game.mode === 'play') UI.save(true); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) saveOut(); else if (Game.mode === 'play' && S) { const off = catchUp(Date.now() - S.lastSaved); if (off) UI.startPlay(off); } });
  addEventListener('pagehide', saveOut);
  if (Game.dev) { $('#dev').hidden = false; $('#dev').innerHTML = '<b>DEV</b> <span id="fps"></span>' + [['res', '+100 tout'], ['coins', '+500 ¢'], ['rp', '+50 RP'], ['lvl', '+1 niv'], ['tech', 'Toutes techs'], ['bud', 'Biodiv+3'], ['speed', 'Vitesse ×10'], ['night', '+½ jour'], ['reset', 'Reset']].map(([a, n]) => `<button data-act="dev" data-arg="${a}">${n}</button>`).join(''); }
  // title screen backdrop: render a tiny demo planet behind the menu
  newGame({ planet: 'Genesis' }); const demo = S; demo.builds.push({ uid: 900, t: 'house', x: 11, y: 12, lvl: 2, st: 'ok' }, { uid: 901, t: 'windmill', x: 14, y: 13, lvl: 1, st: 'ok' }, { uid: 902, t: 'garden', x: 13, y: 15, lvl: 1, crop: 'veggie', grow: 99, st: 'ok' }, { uid: 903, t: 'lamp', x: 10, y: 11, lvl: 1 });
  demo.buds.push({ uid: 904, sp: 'woody', name: 'Woody', lvl: 6, x: 13.2, y: 11.6 }, { uid: 905, sp: 'buzzy', name: 'Buzzy', lvl: 1, x: 12, y: 14.5 });
  Render.setPX(3); Render.cam.z = innerWidth < 600 ? .8 : 1.1; Render.cam.x = 12.5; Render.cam.y = 12.5;
  (function titleLoop() { if (Game.mode === 'title' && S === demo) { S.sim += 1 / 60; S.pos.x = 12.5 + Math.sin(S.sim / 2) * 1.2; S.pos.y = 13.2; updateBuds(1 / 60); Render.draw(1 / 60, { player: { state: 'walk', face: Math.cos(S.sim / 2) > 0 ? 1 : -1 } }); } if (Game.mode === 'title') requestAnimationFrame(titleLoop); })();
  UI.showTitle();
  requestAnimationFrame(loop);
  window.LP = { get S() { return S; }, Game, UI, Render, Player, validateData, harvestHit, craft, place, research, economyStep, catchUp, Save, plant, harvestCrop, checkQuests, checkCreatures };
}
