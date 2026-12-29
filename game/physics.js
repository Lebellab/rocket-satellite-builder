const Physics = (() => {
  const G0 = 9.81;
  const MIN_TWR = 1.15;
  const FIXED_HEIGHT = 4;

  function findById(list, id) {
    return list.find((x) => x.id === id) || null;
  }

  function evaluateDesign(design, mission, data) {
    const engine = findById(data.engines, design.engineId);
    const tank = findById(data.tanks, design.tankId);
    const booster = design.boosterId ? findById(data.boosters, design.boosterId) : null;
    const fairing = findById(data.fairings, design.fairingId);
    const avionics = findById(data.avionics, design.avionicsId);
    const upper = design.upperStageId ? findById(data.upperStages, design.upperStageId) : null;
    const payload = data.payloads[mission.payload];

    const errors = [];
    if (!engine || !tank || !fairing || !avionics) {
      return { complete: false, errors: ['Design incomplet : moteur, réservoir, coiffe et avionique sont obligatoires.'] };
    }
    if (!engine.main) {
      errors.push("L'Ion-Drive ne peut pas être le moteur principal : sa poussée est insuffisante pour quitter le pas de tir.");
    }

    const nTanks = design.tankCount;
    const nBoost = booster ? design.boosterCount : 0;

    const tanksDry = nTanks * tank.dry;
    const tanksFuel = nTanks * tank.fuel;
    const boostersDry = nBoost * (booster ? booster.dry : 0);
    const boostersFuel = nBoost * (booster ? booster.fuel : 0);
    const upperDry = upper ? upper.dry : 0;
    const upperFuel = upper ? upper.fuel : 0;

    const cost =
      engine.price +
      nTanks * tank.price +
      nBoost * (booster ? booster.price : 0) +
      fairing.price +
      avionics.price +
      (upper ? upper.price : 0) +
      payload.price;

    const height = nTanks * tank.height + FIXED_HEIGHT;
    const diameter = tank.diameter;

    let mass = engine.mass + tanksDry + tanksFuel + boostersDry + boostersFuel +
      fairing.mass + avionics.mass + payload.mass + upperDry + upperFuel;
    const liftoffMass = mass;

    const liftoffThrust = engine.thrust + nBoost * (booster ? booster.thrust : 0);
    const twr = (liftoffThrust * 1000) / (liftoffMass * G0);

    const stages = [];

    if (nBoost > 0) {
      const before = mass;
      mass -= boostersFuel;
      const dv = booster.isp * G0 * Math.log(before / mass);
      stages.push({ name: `Boosters (${nBoost}× ${booster.name})`, dv, massBefore: before, massAfter: mass });
      mass -= boostersDry;
    }

    {
      const before = mass;
      mass -= tanksFuel;
      const dv = engine.isp * G0 * Math.log(before / mass);
      stages.push({ name: `Étage principal (${engine.name} + ${nTanks}× ${tank.name})`, dv, massBefore: before, massAfter: mass });
      mass -= engine.mass + tanksDry + fairing.mass;
    }

    if (upper) {
      const before = mass;
      mass -= upperFuel;
      const dv = upper.isp * G0 * Math.log(before / mass);
      stages.push({ name: `Étage supérieur (${upper.name})`, dv, massBefore: before, massAfter: mass });
    }

    const totalDv = stages.reduce((sum, s) => sum + s.dv, 0);

    const checks = [
      {
        id: 'cost',
        label: `Budget : ${cost.toFixed(1)} M€ / ${mission.budget} M€`,
        ok: cost <= mission.budget,
        detail: cost <= mission.budget
          ? `Il te reste ${(mission.budget - cost).toFixed(1)} M€.`
          : `Dépassement de ${(cost - mission.budget).toFixed(1)} M€. Retire des pièces ou choisis moins cher.`,
      },
      {
        id: 'height',
        label: `Hauteur : ${height} m / ${mission.maxHeight} m`,
        ok: height <= mission.maxHeight,
        detail: height <= mission.maxHeight ? 'La fusée tient dans le pas de tir.' : 'Trop haute pour le pas de tir : réduis le nombre ou la taille des réservoirs.',
      },
      {
        id: 'diameter',
        label: `Diamètre : ${diameter} m / ${mission.maxDiameter} m`,
        ok: diameter <= mission.maxDiameter,
        detail: diameter <= mission.maxDiameter ? 'Diamètre conforme.' : 'Trop large pour le pas de tir : choisis des réservoirs plus étroits.',
      },
      {
        id: 'fairing',
        label: `Coiffe : ${fairing.diameter} m ≥ ${payload.diameter} m requis`,
        ok: fairing.diameter >= payload.diameter,
        detail: fairing.diameter >= payload.diameter ? 'La charge utile rentre dans la coiffe.' : `La charge utile (${payload.name}) est trop large pour cette coiffe.`,
      },
      {
        id: 'avionics',
        label: mission.advanced ? 'Avionique avancée requise' : 'Avionique de base suffisante',
        ok: !mission.advanced || avionics.advanced,
        detail: !mission.advanced || avionics.advanced ? 'Avionique conforme à la mission.' : 'Cette mission exige l\'avionique avancée (habitée ou lointaine).',
      },
      {
        id: 'twr',
        label: `Poussée/poids au décollage : ${twr.toFixed(2)} (min ${MIN_TWR})`,
        ok: twr >= MIN_TWR,
        detail: twr >= MIN_TWR ? 'La fusée quitte le pas de tir.' : 'Elle ne décolle pas : ajoute des boosters ou un moteur plus puissant, ou allège la fusée.',
      },
      {
        id: 'deltaV',
        label: `Delta-v : ${Math.round(totalDv)} m/s / ${mission.deltaV} m/s requis`,
        ok: totalDv >= mission.deltaV,
        detail: totalDv >= mission.deltaV
          ? `Marge de ${Math.round(totalDv - mission.deltaV)} m/s.`
          : `Il manque ${Math.round(mission.deltaV - totalDv)} m/s : ajoute du carburant, un étage supérieur ou des boosters.`,
      },
    ];

    if (!engine.main) {
      checks.unshift({
        id: 'engine',
        label: 'Moteur principal utilisable',
        ok: false,
        detail: "L'Ion-Drive est trop faible pour être moteur principal.",
      });
    }

    const success = checks.every((c) => c.ok);

    return {
      complete: true,
      success,
      checks,
      cost,
      height,
      diameter,
      twr,
      totalDv,
      liftoffMass,
      liftoffThrust,
      stages,
      finalMass: mass,
      parts: { engine, tank, booster, fairing, avionics, upper, payload },
      counts: { nTanks, nBoost },
    };
  }

  return { evaluateDesign, MIN_TWR, G0 };
})();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = Physics;
}
