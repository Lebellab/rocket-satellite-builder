// Test de fumée : exécute game.js avec un DOM simulé minimal.
const fs = require('fs');
const path = require('path');

const registry = new Map();

function makeElement(tag) {
  const el = {
    tagName: tag,
    children: [],
    style: {},
    _listeners: {},
    _classes: new Set(),
    className: '',
    _innerHTML: '',
    textContent: '',
    value: '',
    disabled: false,
    focused: false,
    focus() { this.focused = true; },
    title: '',
    type: '',
    min: 0,
    max: 0,
    appendChild(child) { this.children.push(child); child.parent = this; return child; },
    addEventListener(event, fn) { (this._listeners[event] = this._listeners[event] || []).push(fn); },
    dispatch(event) { (this._listeners[event] || []).forEach((fn) => fn({ target: this })); },
    classList: {
      add(...cls) { cls.forEach((c) => el._classes.add(c)); },
      remove(...cls) { cls.forEach((c) => el._classes.delete(c)); },
      contains(c) { return el._classes.has(c); },
    },
  };
  Object.defineProperty(el, 'id', {
    get() { return this._id; },
    set(v) { this._id = v; registry.set(v, this); },
  });
  Object.defineProperty(el, 'innerHTML', {
    get() { return this._innerHTML; },
    set(v) { this._innerHTML = v; if (v === '') this.children = []; },
  });
  return el;
}

const staticIds = [
  'mission-grid', 'reputation', 'mission-select', 'hangar', 'brief-title', 'brief-desc',
  'brief-constraints', 'pickers', 'checklist', 'stats', 'rocket', 'btn-launch',
  'launch-overlay', 'launch-result', 'btn-close-overlay', 'launch-title', 'launch-log',
  'overlay-rocket', 'btn-back', 'btn-reset', 'career-progress', 'tech-banner', 'pad-code',
  'budget-text', 'budget-fill', 'invoice', 'design-status', 'parts-count',
  'mission-filter', 'design-code', 'share-feedback', 'btn-export', 'btn-import', 'flight-detail-content',
  'btn-compare-save', 'btn-compare-clear', 'comparison-content',
  'launch-stage-label', 'launch-progress-text', 'launch-progress-fill',
];
for (const id of staticIds) {
  const el = makeElement('div');
  el.id = id;
}

global.document = {
  _listeners: {},
  getElementById: (id) => registry.get(id) || null,
  createElement: (tag) => makeElement(tag),
  addEventListener(event, fn) { (this._listeners[event] = this._listeners[event] || []).push(fn); },
  dispatch(event, payload) { (this._listeners[event] || []).forEach((fn) => fn(payload)); },
};
global.localStorage = {
  _store: {},
  getItem(k) { return this._store[k] || null; },
  setItem(k, v) { this._store[k] = v; },
};
global.confirm = () => true;
const realSetTimeout = global.setTimeout;
global.setTimeout = (fn) => { fn(); return 0; };

const src = ['data.js', 'physics.js', 'design-codec.js', 'game.js']
  .map((f) => fs.readFileSync(path.join(__dirname, '..', 'game', f), 'utf8'))
  .join('\n');

let failures = 0;
function assert(cond, label) {
  console.log((cond ? 'PASS' : 'FAIL') + ' | ' + label);
  if (!cond) failures++;
}

const flush = () => new Promise((r) => realSetTimeout(r, 5));

async function main() {
  eval(src);

  const grid = registry.get('mission-grid');
  assert(grid.children.length === 15, `15 cartes mission rendues (obtenu: ${grid.children.length})`);
  const lockedCount = grid.children.filter((c) => c.className.includes('locked')).length;
  assert(lockedCount === 14, `14 missions verrouillées au départ (obtenu: ${lockedCount})`);

  // Ouvre la mission 1
  grid.children[0].dispatch('click');
  assert(registry.get('hangar')._classes.has('hidden') === false, 'Hangar visible après sélection');
  assert(registry.get('brief-title').textContent.includes('Premier Satellite'), 'Brief de la mission 1 affiché');
  assert(registry.get('rocket').innerHTML.includes('<svg'), 'Aperçu de la fusée rendu en SVG');
  assert(registry.get('invoice').innerHTML.includes('Total acheté'), 'Facture des achats neufs affichée');
  assert(registry.get('flight-detail-content').innerHTML.includes('flight-table'), 'Détail des étages et des masses affiché');

  const checklist = registry.get('checklist');
  assert(checklist.children.length >= 7, `Checklist remplie (${checklist.children.length} contrôles)`);

  // Design par défaut : pas d'étage supérieur -> échec attendu au lancement
  const launchBtn = registry.get('btn-launch');
  assert(launchBtn.disabled === false, 'Bouton de lancement actif (design complet)');
  launchBtn.dispatch('click');
  await flush();
  const resultEl = registry.get('launch-result');
  assert(resultEl._classes.has('failure'), 'Lancement avec design insufisant = échec');
  assert(registry.get('launch-progress-text').textContent === '100%', 'Progression du diagnostic d’échec');
  assert(registry.get('launch-stage-label').textContent === 'Diagnostic terminé', 'Libellé de fin de diagnostic');
  assert(registry.get('btn-close-overlay').focused === true, 'Focus déplacé sur le bouton de résultat');
  global.document.dispatch('keydown', { key: 'Escape' });
  await flush();
  assert(!registry.get('hangar')._classes.has('hidden'), 'Échap ferme le diagnostic et le hangar reste ouvert pour corriger le design');

  // Trouve le select de l'étage supérieur (options '', 'cryo', 'cryoLourd') et choisit 'cryo'
  const allSelects = [];
  (function walk(el) {
    if (el.tagName === 'select') allSelects.push(el);
    (el.children || []).forEach(walk);
  })(registry.get('pickers'));
  const upperSelect = allSelects.find((s) => s.children.some((o) => o.value === 'cryoLourd'));
  assert(!!upperSelect, 'Select étage supérieur trouvé');
  const engineSelect = allSelects.find((s) => s.children.some((o) => o.value === 'nova'));
  assert(engineSelect.children.find((o) => o.value === 'nova').disabled === true, 'Les technologies avancées sont verrouillées sur la mission 1');
  upperSelect.value = 'cryo';
  upperSelect.dispatch('change');
  await flush();

  const checklistText = registry.get('checklist').children.map((li) => li.innerHTML).join('\n');
  assert(!checklistText.includes('✖'), 'Tous les contrôles au vert avec Kestrel+Tank-S+Cryo sur mission 1');

  registry.get('btn-export').dispatch('click');
  const exportedCode = registry.get('design-code').value;
  assert(exportedCode.startsWith('RSB1.'), 'Export du design au format RSB1');
  upperSelect.value = '';
  upperSelect.dispatch('change');
  await flush();
  registry.get('btn-import').dispatch('click');
  await flush();
  assert(registry.get('share-feedback').textContent.includes('toutes les contraintes'), 'Import du design exporté avec validation des contraintes');
  assert(!registry.get('checklist').children.map((li) => li.innerHTML).join('\n').includes('✖'), 'Le design importé restaure la configuration gagnante');

  registry.get('btn-compare-save').dispatch('click');
  assert(registry.get('comparison-content').innerHTML.includes('comparison-table'), 'Comparateur de designs affiché');
  const updatedSelects = [];
  (function walk(el) {
    if (el.tagName === 'select') updatedSelects.push(el);
    (el.children || []).forEach(walk);
  })(registry.get('pickers'));
  const currentUpperSelect = updatedSelects.find((s) => s.children.some((o) => o.value === 'cryoLourd'));
  currentUpperSelect.value = '';
  currentUpperSelect.dispatch('change');
  await flush();
  const comparisonHtml = registry.get('comparison-content').innerHTML;
  assert(comparisonHtml.includes('compare-ok') && comparisonHtml.includes('compare-ko'), 'Le comparateur distingue les designs gagnant et perdant');
  registry.get('btn-import').dispatch('click');
  await flush();

  launchBtn.dispatch('click');
  await flush();
  assert(resultEl._classes.has('success'), 'Lancement réussi avec étage Cryo');
  assert(resultEl.innerHTML.includes('Mission réussie'), 'Message de succès affiché');
  assert(registry.get('launch-progress-text').textContent === '100%', 'Progression de lancement terminée à 100%');
  assert(registry.get('launch-stage-label').textContent === 'Mission accomplie', 'Libellé de mission accomplie');

  const saved = JSON.parse(global.localStorage.getItem('rsb-progress-v2'));
  assert(saved.completed.includes(1), 'Mission 1 enregistrée comme réussie');
  assert(saved.unlocked === 2, 'Mission 2 débloquée');
  assert(saved.reputation > 0, `Réputation gagnée (${saved.reputation})`);
  assert(saved.launches === 2 && saved.successes === 1, 'Statistiques de tirs et de réussites enregistrées');
  assert(saved.best['1'] && saved.best['1'].score > 0, 'Record de la mission 1 enregistré');

  registry.get('btn-close-overlay').dispatch('click');
  assert(registry.get('hangar')._classes.has('hidden'), 'Après un succès, le retour aux missions ferme le hangar');
  const lockedAfter = registry.get('mission-grid').children.filter((c) => c.className.includes('locked')).length;
  assert(lockedAfter === 13, `13 missions verrouillées après succès (obtenu: ${lockedAfter})`);

  const filter = registry.get('mission-filter');
  filter.value = 'phase-2';
  filter.dispatch('change');
  assert(registry.get('mission-grid').children.length === 5, 'Filtre de la phase 2');
  filter.value = 'completed';
  filter.dispatch('change');
  assert(registry.get('mission-grid').children.length === 1, 'Filtre des missions réussies');
  filter.value = 'all';
  filter.dispatch('change');

  global.setTimeout = realSetTimeout;
  console.log(failures === 0 ? '\nTest de fumée OK.' : `\n${failures} échec(s).`);
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((e) => { console.error('ERREUR:', e); process.exit(1); });
