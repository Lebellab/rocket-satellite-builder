const assert = require('node:assert/strict');
const DATA = require('../game/data.js');
const Physics = require('../game/physics.js');

const categories = {
  engines: ['thrust', 'mass', 'isp', 'price'],
  tanks: ['fuel', 'dry', 'price', 'diameter', 'height'],
  boosters: ['thrust', 'fuel', 'dry', 'price', 'isp'],
  fairings: ['diameter', 'mass', 'price'],
  avionics: ['mass', 'price', 'reliability'],
  upperStages: ['thrust', 'isp', 'dry', 'fuel', 'price'],
};

for (const [category, numericFields] of Object.entries(categories)) {
  const ids = new Set();
  for (const part of DATA[category]) {
    assert.ok(part.id && !ids.has(part.id), `${category} : identifiant unique ${part.id}`);
    ids.add(part.id);
    assert.ok(Number.isInteger(part.unlock) && part.unlock >= 1 && part.unlock <= DATA.missions.length, `${part.id} : palier valide`);
    for (const field of numericFields) {
      assert.ok(Number.isFinite(part[field]) && part[field] > 0, `${part.id} : ${field} positif`);
    }
  }
  assert.ok(ids.size >= 5, `${category} : au moins 5 pièces`);
}

for (const [index, mission] of DATA.missions.entries()) {
  assert.equal(mission.id, index + 1, 'Les missions sont séquentielles');
  assert.ok(DATA.payloads[mission.payload], `Mission ${mission.id} : charge utile connue`);
  assert.ok(mission.deltaV > 0 && mission.budget > 0 && mission.maxHeight > 0 && mission.maxDiameter > 0, `Mission ${mission.id} : contraintes positives`);
  const payload = DATA.payloads[mission.payload];
  const compatible = Physics.availableParts(DATA.tanks, mission).some((tank) =>
    Physics.availableParts(DATA.fairings, mission).some((fairing) =>
      fairing.diameter >= Math.max(payload.diameter, tank.diameter)
      && fairing.diameter <= mission.maxDiameter
      && tank.diameter <= mission.maxDiameter
    )
  );
  assert.ok(compatible, `Mission ${mission.id} : au moins un couple réservoir/coiffe compatible`);
}

const mission = DATA.missions[0];
const result = Physics.evaluateDesign({
  engineId: 'kestrel', tankId: 'tankS', tankCount: 1,
  boosterId: 'boostS', boosterCount: 2, fairingId: 'fair2',
  avionicsId: 'avioBase', upperStageId: 'cryo',
}, mission, DATA);
const massTotal = Object.values(result.massBreakdown).reduce((sum, value) => sum + value, 0);
assert.ok(Math.abs(massTotal - result.liftoffMass) < 0.0001, 'La répartition des masses correspond à la masse au décollage');
assert.ok(result.stages.length === 3, 'Les trois phases de vol sont détaillées');
for (const stage of result.stages) {
  assert.ok(Number.isFinite(stage.massRatio) && stage.massRatio > 1, 'Ratio de masse cohérent');
  assert.ok(Number.isFinite(stage.cumulativeDv) && stage.cumulativeDv > 0, 'Delta-v cumulé cohérent');
  assert.ok(Number.isFinite(stage.fuel) && stage.fuel > 0, 'Carburant de phase cohérent');
}
assert.ok(Math.abs(result.stages[result.stages.length - 1].cumulativeDv - result.totalDv) < 0.0001, 'Le cumul final correspond au delta-v total');
assert.ok(result.checks.some((check) => check.id === 'fairingMatch' && check.ok), 'Le contrôle coiffe/réservoir est présent');

console.log('PASS | Catalogue, missions, compatibilités et détail physique validés.');
