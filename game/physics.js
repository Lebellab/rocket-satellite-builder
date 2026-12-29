const Physics = (() => {
  const G0 = 9.81;
  const MIN_TWR = 1.15;
  const FIXED_HEIGHT = 4;

  function findById(list, id) {
    return list.find((x) => x.id === id) || null;
  }

  function isUnlocked(part, mission) {
    return Boolean(part && (!part.unlock || part.unlock <= mission.id));
  }

  function availableParts(list, mission) {
    return list.filter((part) => isUnlocked(part, mission));
  }

  function evaluateDesign(design, mission, data) {
    const engine = findById(data.engines, design.engineId);
    const tank = findById(data.tanks, design.tankId);
    const booster = design.boosterId ? findById(data.boosters, design.boosterId) : null;
    const fairing = findById(data.fairings, design.fairingId);
    const avionics = findById(data.avionics, design.avionicsId);
    const upper = design.upperStageId ? findById(data.upperStages, design.upperStageId) : null;
    const payload = data.payloads[mission.payload];

    if (!engine || !tank || !fairing || !avionics || !payload) {
      return { complete: false, errors: ['Design incomplet : moteur, réservoir, coiffe, avionique et charge utile sont obligatoires.'] };
    }

    const nTanks = Math.max(1, Math.min(4, Math.round(design.tankCount || 1)));
    const nBoost = booster ? Math.max(0, Math.min(4, Math.round(design.boosterCount || 0))) : 0;
    const tanksDry = nTanks * tank.dry;
    const tanksFuel = nTanks * tank.fuel;
    const boostersDry = nBoost * (booster ? booster.dry : 0);
    const boostersFuel = nBoost * (booster ? booster.fuel : 0);
    const upperDry = upper ? upper.dry : 0;
    const upperFuel = upper ? upper.fuel : 0;

    const purchases = [
      { id: 'engine', label: engine.name, quantity: 1, unitPrice: engine.price, total: engine.price },
      { id: 'tanks', label: tank.name, quantity: nTanks, unitPrice: tank.price, total: nTanks * tank.price },
      { id: 'boosters', label: booster ? booster.name : null, quantity: nBoost, unitPrice: booster ? booster.price : 0, total: nBoost * (booster ? booster.price : 0) },
      { id: 'fairing', label: fairing.name, quantity: 1, unitPrice: fairing.price, total: fairing.price },
      { id: 'avionics', label: avionics.name, quantity: 1, unitPrice: avionics.price, total: avionics.price },
      { id: 'upper', label: upper ? upper.name : null, quantity: upper ? 1 : 0, unitPrice: upper ? upper.price : 0, total: upper ? upper.price : 0 },
      { id: 'payload', label: payload.name, quantity: 1, unitPrice: payload.price, total: payload.price },
    ].filter((purchase) => purchase.quantity > 0);

    const cost = purchases.reduce((sum, purchase) => sum + purchase.total, 0);
    const budgetRemaining = mission.budget - cost;
    const height = nTanks * tank.height + FIXED_HEIGHT;
    const diameter = Math.max(tank.diameter, fairing.diameter);

    let mass = engine.mass + tanksDry + tanksFuel + boostersDry + boostersFuel +
      fairing.mass + avionics.mass + payload.mass + upperDry + upperFuel;
    const liftoffMass = mass;
    const massBreakdown = {
      engine: engine.mass,
      tanksDry,
      tanksFuel,
      boostersDry,
      boostersFuel,
      fairing: fairing.mass,
      avionics: avionics.mass,
      payload: payload.mass,
      upperDry,
      upperFuel,
    };
    const liftoffThrust = engine.thrust + nBoost * (booster ? booster.thrust : 0);
    const twr = (liftoffThrust * 1000) / (liftoffMass * G0);
    const stages = [];

    if (nBoost > 0) {
      const before = mass;
      mass -= boostersFuel;
      const dv = booster.isp * G0 * Math.log(before / mass);
      stages.push({
        name: `Boosters (${nBoost}× ${booster.name})`,
        type: 'boosters',
        dv,
        isp: booster.isp,
        thrust: nBoost * booster.thrust,
        fuel: boostersFuel,
        jettisoned: boostersDry,
        massBefore: before,
        massAfter: mass,
      });
      mass -= boostersDry;
    }

    {
      const before = mass;
      mass -= tanksFuel;
      const dv = engine.isp * G0 * Math.log(before / mass);
      stages.push({
        name: `Étage principal (${engine.name} + ${nTanks}× ${tank.name})`,
        type: 'core',
        dv,
        isp: engine.isp,
        thrust: engine.thrust,
        fuel: tanksFuel,
        jettisoned: engine.mass + tanksDry + fairing.mass,
        massBefore: before,
        massAfter: mass,
      });
      mass -= engine.mass + tanksDry + fairing.mass;
    }

    if (upper) {
      const before = mass;
      mass -= upperFuel;
      const dv = upper.isp * G0 * Math.log(before / mass);
      stages.push({
        name: `Étage supérieur (${upper.name})`,
        type: 'upper',
        dv,
        isp: upper.isp,
        thrust: upper.thrust,
        fuel: upperFuel,
        jettisoned: 0,
        massBefore: before,
        massAfter: mass,
      });
    }

    let cumulativeDv = 0;
    const flightStages = stages.map((stage) => {
      cumulativeDv += stage.dv;
      return {
        ...stage,
        cumulativeDv,
        massRatio: stage.massBefore / stage.massAfter,
      };
    });
    const totalDv = cumulativeDv;
    const lockedParts = [engine, tank, booster, fairing, avionics, upper]
      .filter((part) => part && !isUnlocked(part, mission));

    const checks = [
      {
        id: 'cost',
        label: `Budget : ${cost.toFixed(1)} M€ / ${mission.budget} M€`,
        ok: cost <= mission.budget,
        detail: cost <= mission.budget
          ? `Achat neuf de toutes les pièces. Reste ${budgetRemaining.toFixed(1)} M€ sur le budget de cette mission.`
          : `Dépassement de ${Math.abs(budgetRemaining).toFixed(1)} M€. Le budget est propre à la mission : retire des pièces ou choisis moins cher.`,
      },
      {
        id: 'height',
        label: `Hauteur : ${height} m / ${mission.maxHeight} m`,
        ok: height <= mission.maxHeight,
        detail: height <= mission.maxHeight ? 'La fusée tient dans le pas de tir.' : 'Trop haute pour le pas de tir : réduis le nombre ou la taille des réservoirs.',
      },
      {
        id: 'diameter',
        label: `Diamètre au sol : ${diameter} m / ${mission.maxDiameter} m`,
        ok: diameter <= mission.maxDiameter,
        detail: diameter <= mission.maxDiameter ? 'Le maître-couple réservoir/coiffe respecte le pas de tir.' : 'Trop large pour le pas de tir : réduis le diamètre du réservoir ou de la coiffe.',
      },
      {
        id: 'fairing',
        label: `Coiffe : ${fairing.diameter} m ≥ ${payload.diameter} m requis`,
        ok: fairing.diameter >= payload.diameter,
        detail: fairing.diameter >= payload.diameter ? 'La charge utile rentre dans la coiffe.' : `La charge utile (${payload.name}) est trop large pour cette coiffe.`,
      },
      {
        id: 'fairingMatch',
        label: `Adaptation coiffe/réservoir : ${fairing.diameter} m ≥ ${tank.diameter} m`,
        ok: fairing.diameter >= tank.diameter,
        detail: fairing.diameter >= tank.diameter
          ? 'La coiffe couvre correctement le diamètre du réservoir.'
          : 'La coiffe est plus étroite que le réservoir : choisis une coiffe compatible ou un réservoir plus fin.',
      },
      {
        id: 'avionics',
        label: mission.advanced ? 'Avionique avancée requise' : 'Avionique de base suffisante',
        ok: !mission.advanced || avionics.advanced,
        detail: !mission.advanced || avionics.advanced ? `Avionique conforme · fiabilité ${avionics.reliability || 1}/5.` : 'Cette mission exige une avionique avancée (habitée ou lointaine).',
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

    if (lockedParts.length > 0) {
      checks.unshift({
        id: 'tech',
        label: 'Technologies autorisées pour ce niveau',
        ok: false,
        detail: `${lockedParts.map((part) => `${part.name} (mission ${part.unlock})`).join(', ')} : pièce(s) pas encore débloquée(s) pour cette mission.`,
      });
    }

    const success = checks.every((check) => check.ok);

    return {
      complete: true,
      success,
      checks,
      cost,
      budgetRemaining,
      purchases,
      purchaseRequired: true,
      height,
      diameter,
      twr,
      totalDv,
      liftoffMass,
      liftoffThrust,
      stages: flightStages,
      massBreakdown,
      finalMass: mass,
      reliability: avionics.reliability || 1,
      parts: { engine, tank, booster, fairing, avionics, upper, payload },
      counts: { nTanks, nBoost },
    };
  }

  function unlocksAt(missionId, data) {
    const categories = [
      ['engines', 'Moteurs'],
      ['tanks', 'Réservoirs'],
      ['boosters', 'Boosters'],
      ['fairings', 'Coiffes'],
      ['avionics', 'Avioniques'],
      ['upperStages', 'Étages supérieurs'],
    ];
    return categories.flatMap(([key, label]) => data[key]
      .filter((part) => part.unlock === missionId)
      .map((part) => ({ category: label, part })));
  }

  return { evaluateDesign, availableParts, isUnlocked, unlocksAt, MIN_TWR, G0 };
})();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = Physics;
}
