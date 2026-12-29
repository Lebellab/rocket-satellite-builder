(() => {
  const STORAGE_KEY = 'rsb-progress-v2';
  const LEGACY_STORAGE_KEY = 'rsb-progress-v1';

  let progress = loadProgress();
  let currentMission = null;
  let design = null;
  let lastLaunchSucceeded = false;
  let missionFilter = 'all';
  let comparisonDesign = null;

  const $ = (id) => document.getElementById(id);
  const number = (value) => Number(value).toLocaleString('fr-FR');
  const money = (value) => `${Number(value).toFixed(1)} M€`;
  const findById = (list, id) => list.find((item) => item.id === id) || null;

  function freshProgress() {
    return { unlocked: 1, completed: [], reputation: 0, best: {}, launches: 0, successes: 0 };
  }

  function normalizeProgress(saved) {
    const completed = Array.isArray(saved.completed) ? saved.completed : [];
    const successes = Math.max(Number(saved.successes) || 0, completed.length);
    return {
      unlocked: Number(saved.unlocked) || 1,
      completed,
      reputation: Number(saved.reputation) || 0,
      best: saved.best && typeof saved.best === 'object' ? saved.best : {},
      launches: Math.max(Number(saved.launches) || 0, successes),
      successes,
    };
  }

  function loadProgress() {
    for (const key of [STORAGE_KEY, LEGACY_STORAGE_KEY]) {
      try {
        const saved = JSON.parse(localStorage.getItem(key));
        if (saved && typeof saved.unlocked === 'number') return normalizeProgress(saved);
      } catch (e) {}
    }
    return freshProgress();
  }

  function saveProgress() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(progress)); } catch (e) {}
  }

  function defaultDesign(mission) {
    const engines = Physics.availableParts(DATA.engines.filter((engine) => engine.main), mission);
    const tanks = Physics.availableParts(DATA.tanks, mission);
    const fairings = Physics.availableParts(DATA.fairings, mission);
    const avionics = Physics.availableParts(DATA.avionics, mission);
    const payload = DATA.payloads[mission.payload];
    const tankChoice = findById(tanks, 'tankS') || tanks[0];
    const requiredDiameter = Math.max(payload.diameter, tankChoice.diameter);
    const fairing = fairings.find((item) => item.diameter >= requiredDiameter && item.diameter <= mission.maxDiameter)
      || fairings.find((item) => item.diameter >= requiredDiameter)
      || fairings[0];
    const avionicsChoice = mission.advanced
      ? avionics.find((item) => item.advanced) || avionics[0]
      : avionics.slice().sort((a, b) => a.price - b.price)[0];
    return {
      engineId: (findById(engines, 'kestrel') || engines[0]).id,
      tankId: tankChoice.id,
      tankCount: 1,
      boosterId: null,
      boosterCount: 0,
      fairingId: fairing.id,
      avionicsId: avionicsChoice.id,
      upperStageId: null,
    };
  }

  function missionMatchesFilter(mission) {
    if (missionFilter === 'all') return true;
    if (missionFilter === 'available') return mission.id <= progress.unlocked && !progress.completed.includes(mission.id);
    if (missionFilter === 'completed') return progress.completed.includes(mission.id);
    return missionFilter === `phase-${mission.phase}`;
  }

  function renderMissions() {
    const grid = $('mission-grid');
    grid.innerHTML = '';
    const completedCount = progress.completed.length;
    const successRate = progress.launches > 0 ? Math.round((progress.successes / progress.launches) * 100) : 0;
    $('career-progress').innerHTML = `
      <div class="progress-label"><span>Progression de carrière</span><strong>${completedCount}/${DATA.missions.length}</strong></div>
      <div class="progress-track"><i style="width:${(completedCount / DATA.missions.length) * 100}%"></i></div>
      <div class="career-mini"><span>${progress.successes} réussites</span><span>${progress.launches} tirs</span><span>${successRate}% de réussite</span></div>
    `;

    const missions = DATA.missions.filter(missionMatchesFilter);
    for (const mission of missions) {
      const locked = mission.id > progress.unlocked;
      const completed = progress.completed.includes(mission.id);
      const payload = DATA.payloads[mission.payload];
      const unlockCount = mission.id === 1 ? 0 : Physics.unlocksAt(mission.id, DATA).length;
      const best = progress.best[mission.id];
      const card = document.createElement('div');
      card.className = `mission-card phase-${mission.phase}${locked ? ' locked' : ''}${completed ? ' completed' : ''}`;
      card.innerHTML = `
        <div class="mission-card-top">
          <span class="mission-number">CONTRAT ${String(mission.id).padStart(2, '0')} · PHASE ${mission.phase}</span>
          <span class="badge ${completed ? 'done' : locked ? 'lock' : 'available'}">${completed ? '✔ Réussie' : locked ? '🔒 Verrouillée' : 'Disponible'}</span>
        </div>
        <div class="mission-icon">${mission.icon}</div>
        <h3>${mission.name}</h3>
        <div class="mission-payload">${payload.icon} ${payload.name} · ${number(payload.mass)} kg</div>
        <div class="mission-tags">
          <span class="tag budget">💳 ${mission.budget} M€</span>
          <span class="tag dv">Δv ${number(mission.deltaV)} m/s</span>
          <span class="tag">📏 ${mission.maxHeight} m</span>
          ${unlockCount ? `<span class="tag">✨ +${unlockCount} tech</span>` : ''}
          ${best ? `<span class="tag record">🏅 ${money(best.cost)} · ${number(best.score)}★</span>` : ''}
        </div>
      `;
      if (!locked) card.addEventListener('click', () => openMission(mission));
      grid.appendChild(card);
    }
    if (missions.length === 0) grid.innerHTML = '<p class="empty-state">Aucun contrat ne correspond à ce filtre.</p>';
    $('reputation').textContent = number(progress.reputation);
  }

  function openMission(mission) {
    currentMission = mission;
    design = defaultDesign(mission);
    comparisonDesign = null;
    $('design-code').value = '';
    $('share-feedback').textContent = '';
    $('mission-select').classList.add('hidden');
    $('hangar').classList.remove('hidden');
    renderBrief();
    renderPickers();
    update();
  }

  function renderBrief() {
    const mission = currentMission;
    const payload = DATA.payloads[mission.payload];
    const best = progress.best[mission.id];
    const unlocks = mission.id === 1 ? [] : Physics.unlocksAt(mission.id, DATA);
    $('brief-title').textContent = `${mission.icon} ${mission.name}`;
    $('brief-desc').textContent = mission.desc;
    $('pad-code').textContent = `CONTRAT ${String(mission.id).padStart(2, '0')}`;
    $('brief-constraints').innerHTML = `
      <li>🎯 <span>Charge utile imposée<br><strong>${payload.name}</strong> · ${number(payload.mass)} kg · Ø ${payload.diameter} m</span></li>
      <li>🧮 <span>Delta-v requis<br><strong>${number(mission.deltaV)} m/s</strong> · pertes incluses</span></li>
      <li>💳 <span>Budget contractuel<br><strong>${mission.budget} M€</strong> · pièces et charge utile comprises</span></li>
      <li>📏 <span>Encombrement maximal<br><strong>${mission.maxHeight} m</strong> de haut · <strong>${mission.maxDiameter} m</strong> de diamètre</span></li>
      <li>🖥️ <span>Qualification requise<br><strong>${mission.advanced ? 'Avionique avancée' : 'Avionique de base suffisante'}</strong></span></li>
      <li>🏅 <span>Récompense<br><strong>100 pts + économies + marge Δv + fiabilité</strong>${best ? `<br>Record : ${money(best.cost)} · ${number(best.score)}★` : '<br>Aucun record sur ce contrat'}</span></li>
    `;
    $('tech-banner').innerHTML = unlocks.length
      ? `<strong>✨ Nouvelles technologies :</strong>${unlocks.map((unlock) => `<span class="tech-chip">${unlock.part.name}</span>`).join('')}`
      : `<span>Niveau technologique ${mission.id} · 5 options de base par catégorie</span>`;
  }

  function renderPickers() {
    const container = $('pickers');
    container.innerHTML = '';
    $('parts-count').textContent = '6 catégories · 5+ options';

    container.appendChild(selectGroup('Moteur principal', 'engineId',
      DATA.engines.filter((engine) => engine.main),
      (engine) => `${engine.name} · ${engine.thrust} kN · Isp ${engine.isp}s · ${money(engine.price)}`,
      'engine-desc'));

    const tankGroup = document.createElement('div');
    tankGroup.appendChild(selectGroup('Réservoirs', 'tankId', DATA.tanks,
      (tank) => `${tank.name} · ${number(tank.fuel)} kg · Ø ${tank.diameter}m · ${money(tank.price)}`,
      'tank-desc'));
    tankGroup.appendChild(numberGroup('Quantité de réservoirs', 'tankCount', 1, 4));
    container.appendChild(tankGroup);

    const boosterGroup = document.createElement('div');
    boosterGroup.appendChild(selectGroup('Boosters', 'boosterId',
      [{ id: '', name: 'Aucun booster', unlock: 1 }, ...DATA.boosters],
      (booster) => booster.id === '' ? 'Aucun booster' : `${booster.name} · ${booster.thrust} kN · ${money(booster.price)}`,
      'booster-desc'));
    boosterGroup.appendChild(numberGroup('Quantité de boosters', 'boosterCount', 0, 4));
    container.appendChild(boosterGroup);

    container.appendChild(selectGroup('Coiffe', 'fairingId', DATA.fairings,
      (fairing) => `${fairing.name} · Ø ${fairing.diameter}m · ${number(fairing.mass)} kg · ${money(fairing.price)}`,
      'fairing-desc'));

    container.appendChild(selectGroup('Avionique', 'avionicsId', DATA.avionics,
      (avionics) => `${avionics.name} · ${number(avionics.mass)} kg · ${money(avionics.price)} · ★${avionics.reliability}`,
      'avionics-desc'));

    container.appendChild(selectGroup('Étage supérieur', 'upperStageId',
      [{ id: '', name: 'Aucun étage', unlock: 1 }, ...DATA.upperStages],
      (upper) => upper.id === '' ? "Pas d'étage supérieur" : `${upper.name} · Isp ${upper.isp}s · ${number(upper.fuel)} kg · ${money(upper.price)}`,
      'upper-desc'));
  }

  function selectGroup(label, key, options, format, descId) {
    const group = document.createElement('div');
    group.className = 'picker-group';
    const labelEl = document.createElement('label');
    const available = options.filter((option) => Physics.isUnlocked(option, currentMission)).length;
    labelEl.innerHTML = `<span>${label}</span><span>${available}/${options.length} dispos</span>`;
    const select = document.createElement('select');
    select.setAttribute && select.setAttribute('aria-label', label);
    for (const option of options) {
      const element = document.createElement('option');
      const unlocked = Physics.isUnlocked(option, currentMission);
      element.value = option.id;
      element.disabled = !unlocked;
      element.textContent = `${format(option)}${unlocked ? '' : ` · 🔒 mission ${option.unlock}`}`;
      select.appendChild(element);
    }
    select.value = design[key] || '';
    select.addEventListener('change', () => {
      const selected = options.find((option) => option.id === select.value);
      if (selected && !Physics.isUnlocked(selected, currentMission)) {
        select.value = design[key] || '';
        return;
      }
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
      let value = parseInt(input.value, 10);
      if (isNaN(value)) value = min;
      value = Math.max(min, Math.min(max, value));
      input.value = value;
      design[key] = value;
      update();
    });
    group.appendChild(labelEl);
    group.appendChild(input);
    return group;
  }

  function update() {
    if (!currentMission) return null;
    const result = Physics.evaluateDesign(design, currentMission, DATA);
    renderChecklist(result);
    renderStats(result);
    renderBudget(result);
    renderFlightDetails(result);
    renderComparison(result);
    renderRocket(result);
    renderPickerDescriptions();
    $('btn-launch').disabled = !result.complete;
    const status = $('design-status');
    status.className = `status-pill ${result.complete && result.success ? 'ready' : 'fix'}`;
    status.textContent = result.complete && result.success ? 'Prêt au vol' : 'À corriger';
    return result;
  }

  function renderChecklist(result) {
    const list = $('checklist');
    list.innerHTML = '';
    if (!result.complete) {
      for (const error of result.errors) {
        const item = document.createElement('li');
        item.className = 'ko';
        item.innerHTML = `<span class="check-icon">✖</span><span class="check-copy">${error}</span>`;
        list.appendChild(item);
      }
      return;
    }
    for (const check of result.checks) {
      const item = document.createElement('li');
      item.className = check.ok ? 'ok' : 'ko';
      item.innerHTML = `<span class="check-icon">${check.ok ? '✔' : '✖'}</span><span class="check-copy">${check.label}<span class="detail">${check.detail}</span></span>`;
      list.appendChild(item);
    }
  }

  function renderStats(result) {
    const stats = $('stats');
    if (!result.complete) {
      stats.innerHTML = '';
      return;
    }
    const mission = currentMission;
    stats.innerHTML = `
      <div class="stat-card ${result.cost <= mission.budget ? 'ok' : 'ko'}"><span class="stat-label">💳 Achat neuf</span><span class="stat-value">${money(result.cost)}</span></div>
      <div class="stat-card"><span class="stat-label">⚖️ Masse au décollage</span><span class="stat-value">${number(Math.round(result.liftoffMass))} kg</span></div>
      <div class="stat-card ${result.twr >= Physics.MIN_TWR ? 'ok' : 'ko'}"><span class="stat-label">⬆️ Poussée / poids</span><span class="stat-value">${result.twr.toFixed(2)}</span></div>
      <div class="stat-card ${result.totalDv >= mission.deltaV ? 'ok' : 'ko'}"><span class="stat-label">🧮 Delta-v total</span><span class="stat-value">${number(Math.round(result.totalDv))} m/s</span></div>
    `;
  }

  function renderBudget(result) {
    const fill = $('budget-fill');
    if (!result.complete) {
      $('budget-text').textContent = `${currentMission.budget} M€ disponibles`;
      fill.style.width = '0%';
      fill.className = 'budget-fill';
      $('invoice').innerHTML = '';
      return;
    }
    const ratio = result.cost / currentMission.budget;
    const remaining = result.budgetRemaining;
    $('budget-text').textContent = remaining >= 0 ? `${money(remaining)} restants` : `${money(Math.abs(remaining))} de dépassement`;
    fill.style.width = `${Math.min(100, ratio * 100)}%`;
    fill.className = `budget-fill${ratio > 1 ? ' over' : ratio > 0.85 ? ' warning' : ''}`;
    $('invoice').innerHTML = result.purchases.map((purchase) => `
      <div class="invoice-line"><span>${purchase.label}${purchase.quantity > 1 ? ` <small>× ${purchase.quantity}</small>` : ''}</span><span>${money(purchase.total)}</span></div>
    `).join('') + `<div class="invoice-line invoice-total"><span>Total acheté pour ce lancement</span><span>${money(result.cost)}</span></div>`;
  }

  function renderFlightDetails(result) {
    const container = $('flight-detail-content');
    if (!result.complete) {
      container.innerHTML = '<p class="empty-state">Complète le design pour afficher les calculs.</p>';
      return;
    }
    const mass = result.massBreakdown;
    const dryMass = mass.engine + mass.tanksDry + mass.boostersDry + mass.fairing + mass.avionics + mass.upperDry;
    const fuelMass = mass.tanksFuel + mass.boostersFuel + mass.upperFuel;
    const rows = result.stages.map((stage) => `
      <tr>
        <td><strong>${safeText(stage.name)}</strong><small>${stage.type === 'boosters' ? 'Propulseurs d’appoint' : stage.type === 'core' ? 'Premier étage' : 'Étage supérieur'}</small></td>
        <td>${stage.isp} s</td>
        <td>${number(stage.thrust)} kN</td>
        <td>${number(stage.fuel)} kg</td>
        <td>${number(Math.round(stage.massBefore))} → ${number(Math.round(stage.massAfter))} kg</td>
        <td>${stage.massRatio.toFixed(2)}</td>
        <td>+${number(Math.round(stage.dv))} m/s</td>
        <td><strong>${number(Math.round(stage.cumulativeDv))} m/s</strong></td>
      </tr>
    `).join('');
    container.innerHTML = `
      <div class="mass-summary">
        <span><small>Masse à vide</small><strong>${number(Math.round(dryMass))} kg</strong></span>
        <span><small>Carburant</small><strong>${number(Math.round(fuelMass))} kg</strong></span>
        <span><small>Charge utile</small><strong>${number(mass.payload)} kg</strong></span>
        <span><small>Masse totale</small><strong>${number(Math.round(result.liftoffMass))} kg</strong></span>
      </div>
      <div class="flight-table-wrap">
        <table class="flight-table">
          <thead><tr><th>Étage</th><th>Isp</th><th>Poussée</th><th>Carburant</th><th>Masse avant → après</th><th>Ratio</th><th>Δv</th><th>Cumul</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
      <p class="flight-formula">Δv = Isp × ${Physics.G0} × ln(masse avant / masse après) · propergols et largages inclus étage par étage.</p>
    `;
  }

  function renderComparison(currentResult) {
    const container = $('comparison-content');
    if (!comparisonDesign) {
      container.innerHTML = '<p class="empty-state">Figer le design actuel, puis modifie-le pour comparer deux stratégies.</p>';
      return;
    }
    if (!currentResult.complete) {
      container.innerHTML = '<p class="empty-state">Le design actuel est incomplet.</p>';
      return;
    }
    const alternative = Physics.evaluateDesign(comparisonDesign, currentMission, DATA);
    if (!alternative.complete) {
      container.innerHTML = '<p class="empty-state">Le design alternatif est incomplet.</p>';
      return;
    }
    const signed = (value, format) => `${value > 0 ? '+' : value < 0 ? '−' : ''}${format(Math.abs(value))}`;
    const status = (result) => result.success ? '<span class="compare-ok">Gagnant</span>' : '<span class="compare-ko">À corriger</span>';
    container.innerHTML = `
      <div class="comparison-table-wrap">
        <table class="comparison-table">
          <thead><tr><th>Indicateur</th><th>Actuel</th><th>Alternatif</th><th>Écart</th></tr></thead>
          <tbody>
            <tr><td>Statut</td><td>${status(currentResult)}</td><td>${status(alternative)}</td><td>—</td></tr>
            <tr><td>Coût</td><td>${money(currentResult.cost)}</td><td>${money(alternative.cost)}</td><td>${signed(currentResult.cost - alternative.cost, money)}</td></tr>
            <tr><td>Delta-v</td><td>${number(Math.round(currentResult.totalDv))} m/s</td><td>${number(Math.round(alternative.totalDv))} m/s</td><td>${signed(currentResult.totalDv - alternative.totalDv, (value) => `${number(Math.round(value))} m/s`)}</td></tr>
            <tr><td>TWR</td><td>${currentResult.twr.toFixed(2)}</td><td>${alternative.twr.toFixed(2)}</td><td>${signed(currentResult.twr - alternative.twr, (value) => value.toFixed(2))}</td></tr>
            <tr><td>Masse</td><td>${number(Math.round(currentResult.liftoffMass))} kg</td><td>${number(Math.round(alternative.liftoffMass))} kg</td><td>${signed(currentResult.liftoffMass - alternative.liftoffMass, (value) => `${number(Math.round(value))} kg`)}</td></tr>
            <tr><td>Fiabilité</td><td>${currentResult.reliability}/5</td><td>${alternative.reliability}/5</td><td>${signed(currentResult.reliability - alternative.reliability, (value) => `${value}/5`)}</td></tr>
          </tbody>
        </table>
      </div>
      <p class="comparison-note">Écart = design actuel − design alternatif. Les deux designs sont réévalués avec le budget et les technologies de cette mission.</p>
    `;
  }

  function saveComparison() {
    if (!currentMission || !design) return;
    comparisonDesign = { ...design };
    renderComparison(Physics.evaluateDesign(design, currentMission, DATA));
  }

  function clearComparison() {
    comparisonDesign = null;
    if (currentMission && design) renderComparison(Physics.evaluateDesign(design, currentMission, DATA));
  }

  function renderPickerDescriptions() {
    const set = (id, text) => { const element = $(id); if (element) element.textContent = text; };
    const engine = findById(DATA.engines, design.engineId);
    const tank = findById(DATA.tanks, design.tankId);
    const booster = findById(DATA.boosters, design.boosterId);
    const fairing = findById(DATA.fairings, design.fairingId);
    const avionics = findById(DATA.avionics, design.avionicsId);
    const upper = findById(DATA.upperStages, design.upperStageId);
    set('engine-desc', engine ? `${engine.desc} Masse : ${number(engine.mass)} kg.` : '');
    set('tank-desc', tank ? `${tank.desc} Masse à vide : ${number(tank.dry)} kg · hauteur : ${tank.height} m.` : '');
    set('booster-desc', booster ? `${booster.desc} Isp ${booster.isp}s · masse à vide ${number(booster.dry)} kg.` : 'Les boosters sont optionnels et largués après leur combustion.');
    set('fairing-desc', fairing ? `${fairing.desc} Diamètre au sol : ${Math.max(fairing.diameter, tank ? tank.diameter : 0)} m · maximum autorisé : ${currentMission.maxDiameter} m.` : '');
    set('avionics-desc', avionics ? `${avionics.desc} Fiabilité : ${avionics.reliability}/5 · ${avionics.advanced ? 'qualifiée habitée/lointain' : 'missions automatiques proches'}.` : '');
    set('upper-desc', upper ? `${upper.desc} Masse à vide : ${number(upper.dry)} kg · poussée : ${upper.thrust} kN.` : 'Un étage supérieur ajoute du delta-v après la séparation du premier étage.');
  }

  function safeText(value) {
    return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function buildRocketSvg(result) {
    const { engine, tank, booster, fairing, upper, payload } = result.parts;
    const { nTanks, nBoost } = result.counts;
    const cx = 160;
    const baseY = 405;
    const scale = Math.min(7, 285 / Math.max(1, nTanks * tank.height));
    const tankH = tank.height * scale;
    const bodyW = Math.max(26, Math.min(66, tank.diameter * 13));
    const fairingW = Math.max(bodyW, Math.min(76, fairing.diameter * 13));
    const engineW = bodyW * 0.72;
    const engineH = 28;
    const upperH = upper ? 22 : 0;
    const fairingH = 50;
    const engineY = baseY - engineH;
    const tanksTop = engineY - nTanks * tankH;
    const upperY = tanksTop - upperH;
    const fairingY = upperY - fairingH;
    const tankColor = tank.color || '#c7d2e8';
    const fairingColor = fairing.color || '#ff7b7b';
    const engineColor = engine.color || '#8ea7c9';
    const upperColor = upper ? upper.color || '#ffe9a8' : '#ffe9a8';
    let svg = `<svg class="rocket-svg" viewBox="0 0 320 440" role="img" aria-label="Fusée ${safeText(engine.name)} et ${safeText(payload.name)}">
      <title>${safeText(engine.name)} · ${safeText(payload.name)}</title>
      <defs>
        <linearGradient id="bodyGradient" x1="0" x2="1"><stop offset="0" stop-color="#71819e"/><stop offset=".42" stop-color="${tankColor}"/><stop offset=".7" stop-color="#f4f7ff"/><stop offset="1" stop-color="#71819e"/></linearGradient>
        <linearGradient id="fairingGradient" x1="0" x2="1"><stop offset="0" stop-color="#8e3542"/><stop offset=".45" stop-color="${fairingColor}"/><stop offset="1" stop-color="#8e3542"/></linearGradient>
        <linearGradient id="engineGradient" x1="0" x2="1"><stop offset="0" stop-color="#3c4c68"/><stop offset=".5" stop-color="${engineColor}"/><stop offset="1" stop-color="#3c4c68"/></linearGradient>
        <linearGradient id="upperGradient" x1="0" x2="1"><stop offset="0" stop-color="#9b7434"/><stop offset=".45" stop-color="${upperColor}"/><stop offset="1" stop-color="#9b7434"/></linearGradient>
        <linearGradient id="flameGradient" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff7c2"/><stop offset=".35" stop-color="#ffd25e"/><stop offset=".75" stop-color="#ff7b45"/><stop offset="1" stop-color="#ff4d6d" stop-opacity="0"/></linearGradient>
      </defs>`;

    svg += `<g class="svg-flame"><path d="M ${cx - engineW * 0.3} ${baseY - 2} Q ${cx - engineW * 0.2} ${baseY + 22} ${cx} ${baseY + 34} Q ${cx + engineW * 0.2} ${baseY + 22} ${cx + engineW * 0.3} ${baseY - 2} Z" fill="url(#flameGradient)"/><path d="M ${cx - 4} ${baseY} Q ${cx} ${baseY + 25} ${cx + 4} ${baseY} Z" fill="#fffbd6" opacity=".85"/></g>`;

    if (nBoost > 0 && booster) {
      const boosterH = Math.min(Math.max(24, tankH * 0.9), Math.max(24, booster.fuel / 260));
      const boosterW = 11;
      for (let index = 0; index < nBoost; index++) {
        const left = index % 2 === 0;
        const slot = Math.floor(index / 2);
        const x = left ? cx - bodyW / 2 - 15 - slot * 13 : cx + bodyW / 2 + 4 + slot * 13;
        const y = engineY - boosterH;
        svg += `<g class="svg-booster"><path d="M ${x} ${y + 7} Q ${x + boosterW / 2} ${y - 5} ${x + boosterW} ${y + 7} L ${x + boosterW} ${y + boosterH} L ${x} ${y + boosterH} Z" fill="url(#engineGradient)" stroke="#a9b8cf" stroke-width=".7"/><path d="M ${x + 2} ${y + boosterH} L ${x + boosterW / 2} ${y + boosterH + 12} L ${x + boosterW - 2} ${y + boosterH} Z" fill="#ffb84d" opacity=".8"/></g>`;
      }
    }

    svg += `<path d="M ${cx - engineW / 2} ${engineY} L ${cx + engineW / 2} ${engineY} L ${cx + engineW * 0.62} ${baseY} L ${cx - engineW * 0.62} ${baseY} Z" fill="url(#engineGradient)" stroke="#b7c5da" stroke-width="1"/><path d="M ${cx - engineW * 0.62} ${baseY} L ${cx + engineW * 0.62} ${baseY}" stroke="#e6efff" stroke-width="2"/><text x="${cx}" y="${engineY + 17}" class="svg-label light svg-small">${safeText(engine.name)}</text>`;

    for (let index = 0; index < nTanks; index++) {
      const y = engineY - (index + 1) * tankH;
      svg += `<rect x="${cx - bodyW / 2}" y="${y}" width="${bodyW}" height="${tankH}" rx="3" fill="url(#bodyGradient)" stroke="#d7e2f2" stroke-width=".8"/><path d="M ${cx - bodyW / 2} ${y + tankH * 0.22} L ${cx + bodyW / 2} ${y + tankH * 0.22} M ${cx - bodyW / 2} ${y + tankH * 0.78} L ${cx + bodyW / 2} ${y + tankH * 0.78}" stroke="#6e7e9b" stroke-width=".7" opacity=".65"/>`;
      if (tankH > 17) svg += `<text x="${cx}" y="${y + tankH / 2 + 2}" class="svg-label svg-small">${safeText(tank.name)}</text>`;
    }

    if (upper) {
      const upperW = bodyW * 0.84;
      svg += `<rect x="${cx - upperW / 2}" y="${upperY}" width="${upperW}" height="${upperH}" rx="3" fill="url(#upperGradient)" stroke="#ffe8ad" stroke-width=".8"/><text x="${cx}" y="${upperY + 14}" class="svg-label svg-small">${safeText(upper.name)}</text>`;
    }

    svg += `<path d="M ${cx - fairingW / 2} ${fairingY + fairingH} L ${cx - fairingW / 2} ${fairingY + 17} Q ${cx - fairingW * 0.32} ${fairingY + 2} ${cx} ${fairingY - 8} Q ${cx + fairingW * 0.32} ${fairingY + 2} ${cx + fairingW / 2} ${fairingY + 17} L ${cx + fairingW / 2} ${fairingY + fairingH} Z" fill="url(#fairingGradient)" stroke="#ffc1c1" stroke-width="1"/><path d="M ${cx - fairingW / 2} ${fairingY + 34} L ${cx + fairingW / 2} ${fairingY + 34}" stroke="#ffd0d0" stroke-width="1" opacity=".7"/><text x="${cx}" y="${fairingY + 25}" class="svg-label light svg-small">${safeText(payload.icon || '●')}</text><text x="${cx}" y="${fairingY + 45}" class="svg-label light svg-small">${safeText(payload.name.length > 18 ? `${payload.name.slice(0, 17)}…` : payload.name)}</text>`;

    svg += '</svg>';
    return svg;
  }

  function renderRocket(result) {
    const rocket = $('rocket');
    rocket.classList.remove('liftoff', 'ignited');
    rocket.innerHTML = result.complete ? buildRocketSvg(result) : '';
  }

  function exportDesign() {
    if (!currentMission || !design) return;
    try {
      const code = DesignCodec.serialize(design, currentMission.id);
      $('design-code').value = code;
      $('share-feedback').className = 'share-feedback success';
      $('share-feedback').textContent = `Design de la mission ${currentMission.id} exporté. Copie le code pour le partager.`;
      const textarea = $('design-code');
      if (typeof textarea.focus === 'function') textarea.focus();
      if (typeof textarea.select === 'function') textarea.select();
    } catch (error) {
      $('share-feedback').className = 'share-feedback error';
      $('share-feedback').textContent = error.message;
    }
  }

  function importDesign() {
    if (!currentMission) return;
    try {
      const imported = DesignCodec.deserialize($('design-code').value);
      if (imported.missionId !== currentMission.id) {
        throw new Error(`Ce design appartient à la mission ${imported.missionId}, pas à la mission ${currentMission.id}.`);
      }
      const evaluation = Physics.evaluateDesign(imported.design, currentMission, DATA);
      if (!evaluation.complete) throw new Error('Le code contient des pièces inconnues ou incomplètes.');
      design = imported.design;
      renderPickers();
      update();
      $('share-feedback').className = `share-feedback ${evaluation.success ? 'success' : 'error'}`;
      $('share-feedback').textContent = evaluation.success
        ? 'Design importé : toutes les contraintes sont satisfaites.'
        : 'Design importé, mais certaines contraintes ou technologies ne sont pas satisfaites.';
    } catch (error) {
      $('share-feedback').className = 'share-feedback error';
      $('share-feedback').textContent = error.message;
    }
  }

  function sleep(ms) { return new Promise((resolve) => setTimeout(resolve, ms)); }

  function setLaunchProgress(value, label) {
    const bounded = Math.max(0, Math.min(100, value));
    $('launch-progress-fill').style.width = `${bounded}%`;
    $('launch-progress-text').textContent = `${Math.round(bounded)}%`;
    $('launch-stage-label').textContent = label;
  }

  async function launch() {
    const result = update();
    if (!result || !result.complete) return;
    progress.launches += 1;
    saveProgress();
    $('launch-overlay').classList.remove('hidden');
    $('launch-result').classList.add('hidden');
    $('btn-close-overlay').classList.add('hidden');
    $('launch-title').textContent = `Mission ${currentMission.id} · ${currentMission.name}`;
    const log = $('launch-log');
    log.innerHTML = '';
    const overlayRocket = $('overlay-rocket');
    overlayRocket.className = 'overlay-rocket';
    overlayRocket.innerHTML = buildRocketSvg(result);
    setLaunchProgress(0, 'Préparation du vol');
    const addLog = (html) => {
      const item = document.createElement('li');
      item.innerHTML = html;
      log.appendChild(item);
    };
    const failedChecks = result.checks.filter((check) => !check.ok);

    if (failedChecks.length > 0) {
      addLog('⏱️ Séquence de compte à rebours démarrée…');
      await sleep(650);
      overlayRocket.classList.add('shake');
      addLog('🔴 <strong>Échec au décollage.</strong> La commission de vol a relevé les problèmes suivants :');
      await sleep(450);
      for (const check of failedChecks) {
        addLog(`✖ ${check.label} — <em>${check.detail}</em>`);
        await sleep(300);
      }
      setLaunchProgress(100, 'Diagnostic terminé');
      showResult(false, result);
      return;
    }

    addLog('⏱️ Compte à rebours… 3… 2… 1…');
    setLaunchProgress(8, 'Compte à rebours');
    await sleep(700);
    addLog(`🔥 Allumage ! Poussée ${number(result.liftoffThrust)} kN · masse ${number(Math.round(result.liftoffMass))} kg · achat neuf ${money(result.cost)}.`);
    setLaunchProgress(18, 'Allumage des moteurs');
    overlayRocket.classList.add('ignited');
    $('rocket').classList.add('ignited');
    await sleep(450);
    overlayRocket.classList.add('fly');
    $('rocket').classList.add('liftoff');
    setLaunchProgress(28, 'Décollage');
    await sleep(1300);

    let cumulative = 0;
    for (const [index, stage] of result.stages.entries()) {
      cumulative += stage.dv;
      if (index > 0) {
        overlayRocket.classList.add('stage-separation');
        setLaunchProgress(28 + (index / result.stages.length) * 62, `Séparation · ${stage.name}`);
        await sleep(220);
        overlayRocket.classList.remove('stage-separation');
      }
      setLaunchProgress(28 + ((index + 1) / result.stages.length) * 62, stage.name);
      addLog(`🛰️ <strong>${stage.name}</strong> : +${number(Math.round(stage.dv))} m/s · cumul ${number(Math.round(cumulative))} m/s.`);
      await sleep(750);
    }
    setLaunchProgress(94, 'Vérification de la trajectoire');
    addLog(`🎯 Delta-v total : <strong>${number(Math.round(result.totalDv))} m/s</strong> · objectif ${number(currentMission.deltaV)} m/s.`);
    await sleep(500);
    addLog(`✅ <strong>${DATA.payloads[currentMission.payload].name}</strong> délivré avec succès !`);
    setLaunchProgress(100, 'Mission accomplie');
    showResult(true, result);
  }

  function showResult(success, result) {
    lastLaunchSucceeded = success;
    const resultEl = $('launch-result');
    resultEl.classList.remove('hidden', 'success', 'failure');
    if (success) {
      const gain = computeReputationGain(result);
      const alreadyDone = progress.completed.includes(currentMission.id);
      if (!alreadyDone) {
        progress.completed.push(currentMission.id);
        progress.reputation += gain;
        if (currentMission.id === progress.unlocked && progress.unlocked < DATA.missions.length) progress.unlocked++;
      }
      progress.successes += 1;
      const candidate = {
        cost: Number(result.cost.toFixed(1)),
        totalDv: Math.round(result.totalDv),
        score: gain,
        reliability: result.reliability,
      };
      const previousBest = progress.best[currentMission.id];
      if (!previousBest || candidate.score > previousBest.score || (candidate.score === previousBest.score && candidate.cost < previousBest.cost)) {
        progress.best[currentMission.id] = candidate;
      }
      saveProgress();
      resultEl.classList.add('success');
      resultEl.innerHTML = `🎉 Mission réussie !<span class="sub">${alreadyDone ? 'Contrat déjà validé : pas de réputation supplémentaire.' : `+${gain} réputation · fiabilité avionique ${result.reliability}/5.`} Achat neuf : ${money(result.cost)} · Δv : ${number(Math.round(result.totalDv))} m/s.</span>`;
      const next = DATA.missions.find((mission) => mission.id === currentMission.id + 1);
      if (next && !alreadyDone) {
        const unlocks = Physics.unlocksAt(next.id, DATA);
        resultEl.innerHTML += `<span class="sub">🔓 Mission ${next.id} · ${next.name} débloquée · budget ${next.budget} M€.${unlocks.length ? ` Nouvelles pièces : ${unlocks.map((unlock) => unlock.part.name).join(', ')}.` : ''}</span>`;
      }
      if (currentMission.id === DATA.missions.length && !alreadyDone) resultEl.innerHTML += '<span class="sub">🏆 Tous les contrats sont accomplis. Astra Nova entre dans l’histoire !</span>';
    } else {
      resultEl.classList.add('failure');
      resultEl.innerHTML = '💥 Mission échouée.<span class="sub">Chaque tentative chiffre un nouvel achat complet dans le budget de cette mission. Corrige les points rouges, puis retente ta chance : Tsiolkovski ne négocie pas.</span>';
    }
    $('btn-close-overlay').classList.remove('hidden');
    $('btn-close-overlay').innerHTML = success ? 'Retour aux missions <span>→</span>' : 'Corriger mon design <span>↩</span>';
    const closeButton = $('btn-close-overlay');
    if (typeof closeButton.focus === 'function') closeButton.focus();
    $('reputation').textContent = number(progress.reputation);
  }

  function computeReputationGain(result) {
    const budgetSaved = Math.max(0, currentMission.budget - result.cost);
    const dvMargin = Math.max(0, result.totalDv - currentMission.deltaV);
    return 100 + Math.round(budgetSaved) + Math.round(dvMargin / 100) + result.reliability * 10;
  }

  $('btn-compare-save').addEventListener('click', saveComparison);
  $('btn-compare-clear').addEventListener('click', clearComparison);
  $('btn-export').addEventListener('click', exportDesign);
  $('btn-import').addEventListener('click', importDesign);

  $('mission-filter').addEventListener('change', (event) => {
    missionFilter = event.target.value;
    renderMissions();
  });

  $('btn-back').addEventListener('click', () => {
    $('hangar').classList.add('hidden');
    $('mission-select').classList.remove('hidden');
    currentMission = null;
    design = null;
    comparisonDesign = null;
    renderMissions();
  });

  $('btn-launch').addEventListener('click', launch);

  function closeLaunchOverlay() {
    if ($('launch-overlay').classList.contains('hidden') || $('btn-close-overlay').classList.contains('hidden')) return;
    $('launch-overlay').classList.add('hidden');
    $('rocket').classList.remove('liftoff', 'ignited');
    if (lastLaunchSucceeded) {
      $('hangar').classList.add('hidden');
      $('mission-select').classList.remove('hidden');
      currentMission = null;
      design = null;
      comparisonDesign = null;
    }
    renderMissions();
  }

  $('btn-close-overlay').addEventListener('click', closeLaunchOverlay);

  if (typeof document.addEventListener === 'function') {
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeLaunchOverlay();
    });
  }

  $('btn-reset').addEventListener('click', () => {
    if (confirm('Effacer toute la progression (missions réussies et réputation) ?')) {
      progress = freshProgress();
      saveProgress();
      renderMissions();
    }
  });

  renderMissions();
})();
