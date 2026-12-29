const DATA = require('../game/data.js');
const Physics = require('../game/physics.js');

let failures = 0;

function check(missionId, design, expectSuccess, label) {
  const mission = DATA.missions.find((m) => m.id === missionId);
  const result = Physics.evaluateDesign(design, mission, DATA);
  const ok = result.success === expectSuccess;
  if (!ok) failures++;
  const failedChecks = result.checks ? result.checks.filter((c) => !c.ok).map((c) => c.id) : [];
  console.log(
    `${ok ? 'PASS' : 'FAIL'} | M${missionId} ${label} | succès=${result.success} (attendu ${expectSuccess})` +
    ` | Δv=${Math.round(result.totalDv || 0)}/${mission.deltaV} | TWR=${(result.twr || 0).toFixed(2)}` +
    ` | coût=${(result.cost || 0).toFixed(1)}/${mission.budget} M€` +
    (failedChecks.length ? ` | échecs: ${failedChecks.join(',')}` : '')
  );
}

const base = { engineId: 'mistral9', tankId: 'tankM', tankCount: 1, boosterId: null, boosterCount: 0, fairingId: 'fair2', avionicsId: 'avioBase', upperStageId: 'cryo' };

check(1, { ...base }, false, 'Coiffe Fairing-2m incompatible avec Tank-M');
check(1, { ...base, fairingId: 'fair3' }, true, 'Mistral9+TankM+Fairing-3m+Cryo');
check(1, { ...base, engineId: 'kestrel', tankId: 'tankS', tankCount: 2 }, false, 'Kestrel+2xTankS sans booster (TWR)');
check(1, { ...base, engineId: 'kestrel', tankId: 'tankS', tankCount: 2, boosterId: 'boostS', boosterCount: 1 }, true, 'Kestrel+2xTankS+BoosterS');
check(2, { ...base, engineId: 'kestrel', tankId: 'tankS' }, true, 'Kestrel+TankS+Cryo');
check(2, { ...base, engineId: 'phoenix', tankId: 'tankXL', tankCount: 4, boosterId: 'boostM', boosterCount: 4, fairingId: 'fair5', upperStageId: 'cryoLourd' }, false, 'config hors budget/taille');
check(3, { ...base, tankCount: 3, boosterId: 'boostS', boosterCount: 2, fairingId: 'fair3' }, true, 'Mistral9+3xTankM+2xBoosterS+Cryo');
check(5, { ...base, engineId: 'vulcain', tankId: 'tankL', tankCount: 2, boosterId: 'boostM', boosterCount: 2, fairingId: 'fair4', avionicsId: 'avioAdv' }, true, 'Vulcain+2xTankL+2xBoosterM+Fairing-4m+Cryo');

// Balayage exhaustif : solution de coût minimum par mission
console.log('\n--- Coût minimum d\'une solution par mission ---');
const engines = ['kestrel', 'mistral9', 'vulcain', 'phoenix'];
const tanks = ['tankS', 'tankM', 'tankL', 'tankXL'];
const boosters = [null, 'boostS', 'boostM'];
const fairings = ['fair2', 'fair3', 'fair5'];
const uppers = [null, 'cryo', 'cryoLourd'];

for (const mission of DATA.missions) {
  let best = null;
  for (const e of engines)
    for (const t of tanks)
      for (const tc of [1, 2, 3, 4])
        for (const b of boosters)
          for (const bc of (b ? [1, 2, 3, 4] : [0]))
            for (const f of fairings)
              for (const a of ['avioBase', 'avioAdv'])
                for (const u of uppers) {
                  const design = { engineId: e, tankId: t, tankCount: tc, boosterId: b, boosterCount: bc, fairingId: f, avionicsId: a, upperStageId: u };
                  const r = Physics.evaluateDesign(design, mission, DATA);
                  if (r.success && (!best || r.cost < best.cost)) {
                    best = { design, cost: r.cost, dv: Math.round(r.totalDv) };
                  }
                }
  if (best) {
    const d = best.design;
    console.log(`M${mission.id} ${mission.name} : ${best.cost.toFixed(1)} M€ / budget ${mission.budget} | Δv ${best.dv}/${mission.deltaV} | ${d.engineId}+${d.tankCount}x${d.tankId}+${d.boosterCount}x${d.boosterId || 'none'}+${d.upperStageId || 'noUpper'}+${d.fairingId}+${d.avionicsId}`);
  } else {
    failures++;
    console.log(`M${mission.id} ${mission.name} : AUCUNE SOLUTION`);
  }
}

console.log(failures === 0 ? '\nTous les tests passent.' : `\n${failures} échec(s).`);
process.exit(failures === 0 ? 0 : 1);
