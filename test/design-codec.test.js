const assert = require('node:assert/strict');
const DesignCodec = require('../game/design-codec.js');

const design = {
  engineId: 'aurora',
  tankId: 'tankLite',
  tankCount: 2,
  boosterId: 'boostLite',
  boosterCount: 3,
  fairingId: 'fair3Light',
  avionicsId: 'avioRedundant',
  upperStageId: 'upperHydro',
};

const code = DesignCodec.serialize(design, 8);
assert.ok(code.startsWith('RSB1.'), 'Le code utilise le préfixe de version');
const restored = DesignCodec.deserialize(code);
assert.equal(restored.missionId, 8, 'La mission est conservée');
assert.deepEqual(restored.design, design, 'Le design fait un aller-retour sans perte');

const clamped = DesignCodec.deserialize(DesignCodec.serialize({ ...design, tankCount: 99, boosterCount: -4 }, 8));
assert.equal(clamped.design.tankCount, 4, 'Le nombre de réservoirs est borné');
assert.equal(clamped.design.boosterCount, 0, 'Le nombre de boosters est borné');

const withoutBoosters = DesignCodec.deserialize(DesignCodec.serialize({ ...design, boosterId: null, boosterCount: 4 }, 8));
assert.equal(withoutBoosters.design.boosterCount, 0, 'Aucun booster implique une quantité nulle');

assert.throws(() => DesignCodec.deserialize('INVALID'), /RSB1/, 'Un préfixe inconnu est refusé');
assert.throws(() => DesignCodec.deserialize('RSB1.not-base64'), /illisible/, 'Un code corrompu est refusé');
assert.throws(() => DesignCodec.serialize(null, 8), /invalide/, 'Un design absent est refusé');

console.log('PASS | Codec de design : aller-retour, version, mission, bornes et erreurs.');
