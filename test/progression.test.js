const DATA = require('../game/data.js');
const Physics = require('../game/physics.js');

let failures = 0;
function assert(condition, label) {
  console.log(`${condition ? 'PASS' : 'FAIL'} | ${label}`);
  if (!condition) failures++;
}

const categories = [
  ['moteurs', DATA.engines.filter((engine) => engine.main)],
  ['réservoirs', DATA.tanks],
  ['boosters', DATA.boosters],
  ['coiffes', DATA.fairings],
  ['avioniques', DATA.avionics],
  ['étages supérieurs', DATA.upperStages],
];

for (const [label, parts] of categories) {
  const baseCount = parts.filter((part) => part.unlock === 1).length;
  assert(baseCount >= 5, `${label} : au moins 5 options de base (${baseCount})`);
  for (const mission of DATA.missions) {
    const available = Physics.availableParts(parts, mission).length;
    if (available < 5) assert(false, `${label} : 5 options disponibles à la mission ${mission.id} (${available})`);
  }
}
assert(categories.every(([, parts]) => parts.some((part) => part.unlock > 1)), 'Des technologies avancées se débloquent après le niveau 1');
for (let index = 1; index < DATA.missions.length; index++) {
  assert(DATA.missions[index].budget >= DATA.missions[index - 1].budget, `Budget croissant entre les missions ${index} et ${index + 1}`);
}

const mission1 = DATA.missions[0];
const baseDesign = {
  engineId: 'kestrel', tankId: 'tankS', tankCount: 1,
  boosterId: null, boosterCount: 0, fairingId: 'fair2',
  avionicsId: 'avioBase', upperStageId: 'cryo',
};
const purchased = Physics.evaluateDesign(baseDesign, mission1, DATA);
const invoiceTotal = purchased.purchases.reduce((sum, purchase) => sum + purchase.total, 0);
assert(purchased.purchaseRequired === true, 'Chaque évaluation impose un achat neuf');
assert(Math.abs(invoiceTotal - purchased.cost) < 0.0001, 'La facture détail correspond au coût total');
assert(Math.abs(purchased.budgetRemaining - (mission1.budget - purchased.cost)) < 0.0001, 'Le budget restant est propre à la mission');
const twoTanks = Physics.evaluateDesign({ ...baseDesign, tankCount: 2 }, mission1, DATA);
assert(Math.abs((twoTanks.cost - purchased.cost) - DATA.tanks.find((tank) => tank.id === 'tankS').price) < 0.0001, 'Ajouter un réservoir ajoute son prix au nouvel achat');
const locked = Physics.evaluateDesign({ ...baseDesign, engineId: 'nova' }, mission1, DATA);
assert(locked.checks.some((check) => check.id === 'tech' && !check.ok), 'Une technologie de niveau supérieur est refusée sur une mission précoce');
assert(Physics.unlocksAt(4, DATA).some((unlock) => unlock.part.id === 'zephyr'), 'Le palier 4 débloque le Zephyr-2');
assert(Physics.unlocksAt(8, DATA).some((unlock) => unlock.part.id === 'nova'), 'Le palier 8 débloque le Nova-7');
const incompatibleFairing = Physics.evaluateDesign({ ...baseDesign, tankId: 'tankM', fairingId: 'fair2' }, mission1, DATA);
assert(incompatibleFairing.checks.some((check) => check.id === 'fairingMatch' && !check.ok), 'Une coiffe plus étroite que le réservoir est refusée');
const oversizedFairing = Physics.evaluateDesign({ ...baseDesign, fairingId: 'fair5' }, DATA.missions[1], DATA);
assert(oversizedFairing.checks.some((check) => check.id === 'diameter' && !check.ok), 'Le diamètre de la coiffe compte dans la limite du pas de tir');

console.log('\n--- Diversité des solutions par mission ---');
for (const mission of DATA.missions) {
  const engines = Physics.availableParts(DATA.engines.filter((engine) => engine.main), mission);
  const tanks = Physics.availableParts(DATA.tanks, mission);
  const boosters = Physics.availableParts(DATA.boosters, mission);
  const fairings = Physics.availableParts(DATA.fairings, mission);
  const avionics = Physics.availableParts(DATA.avionics, mission);
  const uppers = Physics.availableParts(DATA.upperStages, mission);
  let solutions = 0;
  let visited = 0;
  const engineSet = new Set();
  const tankSet = new Set();
  const upperSet = new Set();
  const boosterSet = new Set();

  outer: for (const engine of engines)
    for (const tank of tanks)
      for (const tankCount of [1, 2, 3, 4])
        for (const booster of [null, ...boosters])
          for (const boosterCount of (booster ? [1, 2, 3, 4] : [0]))
            for (const fairing of fairings)
              for (const avionicsChoice of avionics)
                for (const upper of [null, ...uppers]) {
                  const design = {
                    engineId: engine.id, tankId: tank.id, tankCount,
                    boosterId: booster ? booster.id : null, boosterCount,
                    fairingId: fairing.id, avionicsId: avionicsChoice.id,
                    upperStageId: upper ? upper.id : null,
                  };
                  const result = Physics.evaluateDesign(design, mission, DATA);
                  visited++;
                  if (result.success) {
                    solutions++;
                    engineSet.add(engine.id);
                    tankSet.add(tank.id);
                    upperSet.add(upper ? upper.id : 'none');
                    boosterSet.add(booster ? booster.id : 'none');
                    if (solutions >= 10 && engineSet.size >= 2 && tankSet.size >= 2 && upperSet.size >= 2) break outer;
                  }
                }

  assert(solutions >= 5, `Mission ${mission.id} : au moins 5 designs gagnants (${solutions} trouvés)`);
  assert(engineSet.size >= 2, `Mission ${mission.id} : plusieurs moteurs gagnants (${engineSet.size})`);
  assert(tankSet.size >= 2, `Mission ${mission.id} : plusieurs réservoirs gagnants (${tankSet.size})`);
  assert(upperSet.size >= 2, `Mission ${mission.id} : plusieurs stratégies d’étage (${upperSet.size})`);
  console.log(`  M${mission.id} · ${solutions} solutions analysées · ${engineSet.size} moteurs · ${tankSet.size} réservoirs · ${boosterSet.size} boosters · ${upperSet.size} étages · ${visited} designs explorés`);
}

console.log(failures === 0 ? '\nTests de progression OK.' : `\n${failures} échec(s).`);
process.exit(failures === 0 ? 0 : 1);
