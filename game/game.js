(() => {
  const STORAGE_KEY = 'rsb-progress-v1';
  const PX_PER_METER = 4;

  let progress = loadProgress();
  let currentMission = null;
  let design = defaultDesign();

  const $ = (id) => document.getElementById(id);

  function loadProgress() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (saved && typeof saved.unlocked === 'number') return saved;
    } catch (e) { /* stockage indisponible */ }
    return { unlocked: 1, completed: [], reputation: 0 };
  }

  function saveProgress() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(progress)); } catch (e) { /* ignore */ }
  }

  function defaultDesign() {
    return {
      engineId: 'kestrel',
      tankId: 'tankS',
      tankCount: 1,
      boosterId: null,
      boosterCount: 0,
      fairingId: 'fair2',
      avionicsId: 'avioBase',
      upperStageId: null,
    };
  }

  function findById(list, id) { return list.find((x) => x.id === id) || null; }

  /* ---------- Écran des missions ---------- */

  function renderMissions() {
    const grid = $('mission-grid');
    grid.innerHTML = '';
    for (const mission of DATA.missions) {
      const locked = mission.id > progress.unlocked;
      const completed = progress.completed.includes(mission.id);
      const card = document.createElement('div');
      card.className = 'mission-card' + (locked ? ' locked' : '') + (completed ? ' completed' : '');
      const payload = DATA.payloads[mission.payload];
      card.innerHTML = `
        <span class="badge ${completed ? 'done' : locked ? 'lock' : ''}">${completed ? '✔ Réussie' : locked ? '🔒 Verrouillée' : ''}</span>
        <div class="icon">${mission.icon}</div>
        <h3>Mission ${mission.id} — ${mission.name}</h3>
        <div class="meta">${payload.name} · Δv ${mission.deltaV.toLocaleString('fr-FR')} m/s · Budget ${mission.budget} M€</div>
      `;
      if (!locked) {
        card.addEventListener('click', () => openMission(mission));
      }
      grid.appendChild(card);
    }
    $('reputation').textContent = `⭐ Réputation : ${progress.reputation}`;
  }

  function openMission(mission) {
    currentMission = mission;
    design = defaultDesign();
    $('mission-select').classList.add('hidden');
    $('hangar').classList.remove('hidden');
    renderBrief();
    renderPickers();
    update();
  }

  function renderBrief() {
    const m = currentMission;
    const payload = DATA.payloads[m.payload];
    $('brief-title').textContent = `${m.icon} Mission ${m.id} — ${m.name}`;
    $('brief-desc').textContent = m.desc;
    $('brief-constraints').innerHTML = `
      <li>🎯 Charge utile imposée : <strong>${payload.name}</strong> (${payload.mass.toLocaleString('fr-FR')} kg, Ø ${payload.diameter} m)</li>
      <li>🧮 Delta-v requis : <strong>${m.deltaV.toLocaleString('fr-FR')} m/s</strong> (pertes incluses)</li>
      <li>💰 Budget max : <strong>${m.budget} M€</strong> (charge utile comprise)</li>
      <li>📏 Taille max : <strong>${m.maxHeight} m</strong> de haut, <strong>${m.maxDiameter} m</strong> de diamètre</li>
      <li>🖥️ Avionique : <strong>${m.advanced ? 'avancée requise' : 'de base suffisante'}</strong></li>
    `;
  }

  /* ---------- Hangar : sélecteurs ---------- */

  function renderPickers() {
    const container = $('pickers');
    container.innerHTML = '';

    container.appendChild(selectGroup('Moteur principal', 'engineId',
      DATA.engines.filter((e) => e.main),
      (e) => `${e.name} — ${e.thrust} kN, Isp ${e.isp} s, ${e.price} M€`,
      'engine-desc'));

    const tankGroup = selectGroup('Réservoirs (même diamètre, empilés)', 'tankId', DATA.tanks,
      (t) => `${t.name} — carburant ${t.fuel.toLocaleString('fr-FR')} kg, Ø ${t.diameter} m, h ${t.height} m, ${t.price} M€`,
      'tank-desc');
    tankGroup.appendChild(numberGroup('Nombre de réservoirs', 'tankCount', 1, 4));
    container.appendChild(tankGroup);

    const boosterGroup = document.createElement('div');
    boosterGroup.appendChild(selectGroup('Boosters (largués en vol)', 'boosterId',
      [{ id: '', name: 'Aucun' }, ...DATA.boosters],
      (b) => b.id === '' ? 'Aucun booster' : `${b.name} — ${b.thrust} kN, carburant ${b.fuel.toLocaleString('fr-FR')} kg, ${b.price} M€`,
      'booster-desc'));
    boosterGroup.appendChild(numberGroup('Nombre de boosters', 'boosterCount', 0, 4));
    container.appendChild(boosterGroup);

    container.appendChild(selectGroup('Coiffe', 'fairingId', DATA.fairings,
      (f) => `${f.name} — Ø ${f.diameter} m, ${f.mass} kg, ${f.price} M€`, 'fairing-desc'));

    container.appendChild(selectGroup('Avionique', 'avionicsId', DATA.avionics,
      (a) => `${a.name} — ${a.mass} kg, ${a.price} M€`, 'avionics-desc'));

    container.appendChild(selectGroup('Étage supérieur (optionnel)', 'upperStageId',
      [{ id: '', name: 'Aucun' }, ...DATA.upperStages],
      (u) => u.id === '' ? "Pas d'étage supérieur" : `${u.name} — Isp ${u.isp} s, carburant ${u.fuel.toLocaleString('fr-FR')} kg, ${u.price} M€`,
      'upper-desc'));
  }

  function selectGroup(label, key, options, format, descId) {
    const group = document.createElement('div');
    group.className = 'picker-group';
    const labelEl = document.createElement('label');
    labelEl.textContent = label;
    const select = document.createElement('select');
    for (const opt of options) {
      const el = document.createElement('option');
      el.value = opt.id;
      el.textContent = format(opt);
      select.appendChild(el);
    }
    select.value = design[key] || '';
    select.addEventListener('change', () => {
      design[key] = select.value || null;
      if (key === 'boosterId' && !design.boosterId) design.boosterCount = 0;
      if (key === 'boosterId' && design.boosterId && design.boosterCount === 0) design.boosterCount = 2;
      update();
    });
    const desc = document.createElement('div');
    desc.className = 'picker-desc';
    desc.id = descId;
    group.appendChild(labelEl);
    group.appendChild(select);
    group.appendChild(desc);
    return group;
  }

  function numberGroup(label, key, min, max) {
    const group = document.createElement('div');
    group.className = 'picker-group';
    const labelEl = document.createElement('label');
    labelEl.textContent = label;
    const input = document.createElement('input');
    input.type = 'number';
    input.min = min;
    input.max = max;
    input.value = design[key];
    input.addEventListener('change', () => {
      let v = parseInt(input.value, 10);
      if (isNaN(v)) v = min;
      v = Math.max(min, Math.min(max, v));
      input.value = v;
      design[key] = v;
      update();
    });
    group.appendChild(labelEl);
    group.appendChild(input);
    return group;
  }

  /* ---------- Évaluation en direct ---------- */

  function update() {
    if (!currentMission) return;
    const result = Physics.evaluateDesign(design, currentMission, DATA);
    renderChecklist(result);
    renderStats(result);
    renderRocket(result);
    renderPickerDescriptions();
    $('btn-launch').disabled = !result.complete;
    return result;
  }

  function renderChecklist(result) {
    const list = $('checklist');
    list.innerHTML = '';
    if (!result.complete) {
      for (const err of result.errors) {
        const li = document.createElement('li');
        li.className = 'ko';
        li.textContent = '✖ ' + err;
        list.appendChild(li);
      }
      return;
    }
    for (const check of result.checks) {
      const li = document.createElement('li');
      li.className = check.ok ? 'ok' : 'ko';
      li.innerHTML = `${check.ok ? '✔' : '✖'} ${check.label}<span class="detail">${check.detail}</span>`;
      list.appendChild(li);
    }
  }

  function renderStats(result) {
    const stats = $('stats');
    if (!result.complete) { stats.innerHTML = ''; return; }
    const m = currentMission;
    stats.innerHTML = `
      <span class="${result.cost <= m.budget ? 'ok' : 'ko'}">💰 <strong>${result.cost.toFixed(1)} M€</strong> / ${m.budget} M€</span>
      <span>⚖️ Masse au décollage : <strong>${Math.round(result.liftoffMass).toLocaleString('fr-FR')} kg</strong></span>
      <span class="${result.twr >= Physics.MIN_TWR ? 'ok' : 'ko'}">⬆️ TWR : <strong>${result.twr.toFixed(2)}</strong></span>
      <span class="${result.totalDv >= m.deltaV ? 'ok' : 'ko'}">🧮 Δv : <strong>${Math.round(result.totalDv).toLocaleString('fr-FR')}</strong> / ${m.deltaV.toLocaleString('fr-FR')} m/s</span>
    `;
  }

  function renderPickerDescriptions() {
    const set = (id, text) => { const el = $(id); if (el) el.textContent = text; };
    const engine = findById(DATA.engines, design.engineId);
    const tank = findById(DATA.tanks, design.tankId);
    const booster = findById(DATA.boosters, design.boosterId);
    const upper = findById(DATA.upperStages, design.upperStageId);
    set('engine-desc', engine ? engine.desc : '');
    set('tank-desc', tank ? `Masse à vide ${tank.dry} kg · prix unitaire ${tank.price} M€` : '');
    set('booster-desc', booster ? `Isp ${booster.isp} s · masse à vide ${booster.dry} kg` : 'Les boosters augmentent la poussée au décollage et le delta-v.');
    set('fairing-desc', '');
    set('avionics-desc', '');
    set('upper-desc', upper ? `Masse à vide ${upper.dry} kg · poussée ${upper.thrust} kN` : 'Un étage supérieur ajoute beaucoup de delta-v après la séparation du premier étage.');
  }

  /* ---------- Aperçu de la fusée ---------- */

  function renderRocket(result) {
    const rocket = $('rocket');
    rocket.innerHTML = '';
    rocket.classList.remove('liftoff');
    if (!result.complete) return;

    const { engine, tank, booster, fairing, upper, payload } = result.parts;
    const { nTanks, nBoost } = result.counts;

    const fairingEl = document.createElement('div');
    fairingEl.className = 'part part-fairing';
    fairingEl.style.width = fairing.diameter * 14 + 'px';
    fairingEl.style.height = '46px';
    fairingEl.innerHTML = `<span>${payload.name}</span>`;
    fairingEl.title = `${payload.name} (${payload.mass} kg)`;
    rocket.appendChild(fairingEl);

    if (upper) {
      const upperEl = document.createElement('div');
      upperEl.className = 'part part-upper';
      upperEl.style.width = Math.max(tank.diameter * 10, 26) + 'px';
      upperEl.style.height = '18px';
      upperEl.innerHTML = `<span>${upper.name}</span>`;
      rocket.appendChild(upperEl);
    }

    for (let i = 0; i < nTanks; i++) {
      const row = document.createElement('div');
      row.className = 'stage-row';
      if (i === 0 && nBoost > 0 && booster) {
        row.appendChild(boosterColumn(booster, nBoost, 'left'));
      }
      const tankEl = document.createElement('div');
      tankEl.className = 'part part-tank';
      tankEl.style.width = tank.diameter * 14 + 'px';
      tankEl.style.height = Math.max(tank.height * PX_PER_METER * 0.55, 14) + 'px';
      tankEl.innerHTML = `<span>${tank.name}</span>`;
      row.appendChild(tankEl);
      if (i === 0 && nBoost > 0 && booster) {
        row.appendChild(boosterColumn(booster, nBoost, 'right'));
      }
      rocket.appendChild(row);
    }

    const engineEl = document.createElement('div');
    engineEl.className = 'part part-engine';
    engineEl.style.width = Math.max(tank.diameter * 10, 26) + 'px';
    engineEl.style.height = '26px';
    engineEl.innerHTML = `<span>${engine.name}</span>`;
    rocket.appendChild(engineEl);
  }

  function boosterColumn(booster, nBoost, side) {
    const col = document.createElement('div');
    col.className = 'booster-pair';
    col.style.margin = side === 'left' ? '0 6px 0 0' : '0 0 0 6px';
    const count = side === 'left' ? Math.floor(nBoost / 2) : Math.ceil(nBoost / 2);
    for (let i = 0; i < count; i++) {
      const b = document.createElement('div');
      b.className = 'part part-booster';
      b.style.width = '12px';
      b.style.height = Math.max(booster.fuel / 400, 20) + 'px';
      b.title = booster.name;
      col.appendChild(b);
    }
    return col;
  }

  /* ---------- Lancement ---------- */

  function sleep(ms) { return new Promise((resolve) => setTimeout(resolve, ms)); }

  async function launch() {
    const result = update();
    if (!result || !result.complete) return;

    $('launch-overlay').classList.remove('hidden');
    $('launch-result').classList.add('hidden');
    $('btn-close-overlay').classList.add('hidden');
    $('launch-title').textContent = `Mission ${currentMission.id} — ${currentMission.name}`;
    const log = $('launch-log');
    log.innerHTML = '';
    const overlayRocket = $('overlay-rocket');
    overlayRocket.className = 'overlay-rocket';

    const addLog = (html) => {
      const li = document.createElement('li');
      li.innerHTML = html;
      log.appendChild(li);
    };

    const failedChecks = result.checks.filter((c) => !c.ok);

    if (failedChecks.length > 0) {
      addLog('⏱️ Séquence de compte à rebours démarrée…');
      await sleep(700);
      overlayRocket.classList.add('shake');
      addLog('🔴 <strong>Échec au décollage.</strong> La commission de vol a relevé les problèmes suivants :');
      await sleep(500);
      for (const check of failedChecks) {
        addLog(`✖ ${check.label} — <em>${check.detail}</em>`);
        await sleep(350);
      }
      showResult(false, result);
      return;
    }

    addLog('⏱️ Compte à rebours… 3… 2… 1…');
    await sleep(800);
    addLog(`🔥 Allumage ! Poussée ${result.liftoffThrust.toLocaleString('fr-FR')} kN, masse ${Math.round(result.liftoffMass).toLocaleString('fr-FR')} kg.`);
    overlayRocket.classList.add('fly');
    $('rocket').classList.add('liftoff');
    await sleep(1400);

    for (const stage of result.stages) {
      addLog(`🛰️ <strong>${stage.name}</strong> : +${Math.round(stage.dv).toLocaleString('fr-FR')} m/s (Δv cumulé : ${Math.round(result.stages.slice(0, result.stages.indexOf(stage) + 1).reduce((s, x) => s + x.dv, 0)).toLocaleString('fr-FR')} m/s).`);
      await sleep(900);
    }

    addLog(`🎯 Delta-v total : <strong>${Math.round(result.totalDv).toLocaleString('fr-FR')} m/s</strong> (requis : ${currentMission.deltaV.toLocaleString('fr-FR')} m/s).`);
    await sleep(600);
    addLog(`✅ <strong>${DATA.payloads[currentMission.payload].name}</strong> délivré avec succès !`);
    showResult(true, result);
  }

  function showResult(success, result) {
    const resultEl = $('launch-result');
    resultEl.classList.remove('hidden', 'success', 'failure');
    if (success) {
      const gain = computeReputationGain(result);
      const alreadyDone = progress.completed.includes(currentMission.id);
      if (!alreadyDone) {
        progress.completed.push(currentMission.id);
        progress.reputation += gain;
        if (currentMission.id === progress.unlocked && progress.unlocked < DATA.missions.length) {
          progress.unlocked++;
        }
        saveProgress();
      }
      resultEl.classList.add('success');
      resultEl.innerHTML = `🎉 Mission réussie !<span class="sub">${alreadyDone ? 'Mission déjà validée précédemment (pas de réputation supplémentaire).' : `+${gain} points de réputation.`} Coût : ${result.cost.toFixed(1)} M€ · Δv : ${Math.round(result.totalDv).toLocaleString('fr-FR')} m/s.</span>`;
      const next = DATA.missions.find((m) => m.id === currentMission.id + 1);
      if (next && !alreadyDone) {
        resultEl.innerHTML += `<span class="sub">🔓 Mission ${next.id} — ${next.name} débloquée !</span>`;
      }
      if (currentMission.id === DATA.missions.length && !alreadyDone) {
        resultEl.innerHTML += `<span class="sub">🏆 Toutes les missions sont accomplies. Astra Nova entre dans l'histoire !</span>`;
      }
    } else {
      resultEl.classList.add('failure');
      resultEl.innerHTML = `💥 Mission échouée.<span class="sub">Corrige les points rouges dans la liste de vérifications, puis retente ta chance. Tsiolkovski ne négocie pas.</span>`;
    }
    $('btn-close-overlay').classList.remove('hidden');
    $('reputation').textContent = `⭐ Réputation : ${progress.reputation}`;
  }

  function computeReputationGain(result) {
    const budgetSaved = Math.max(0, currentMission.budget - result.cost);
    const dvMargin = Math.max(0, result.totalDv - currentMission.deltaV);
    return 100 + Math.round(budgetSaved) + Math.round(dvMargin / 100);
  }

  /* ---------- Événements globaux ---------- */

  $('btn-back').addEventListener('click', () => {
    $('hangar').classList.add('hidden');
    $('mission-select').classList.remove('hidden');
    currentMission = null;
    renderMissions();
  });

  $('btn-launch').addEventListener('click', launch);

  $('btn-close-overlay').addEventListener('click', () => {
    $('launch-overlay').classList.add('hidden');
    $('rocket').classList.remove('liftoff');
    renderMissions();
  });

  $('btn-reset').addEventListener('click', () => {
    if (confirm('Effacer toute la progression (missions réussies et réputation) ?')) {
      progress = { unlocked: 1, completed: [], reputation: 0 };
      saveProgress();
      renderMissions();
    }
  });

  renderMissions();
})();
