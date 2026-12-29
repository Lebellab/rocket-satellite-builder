const DesignCodec = (() => {
  const PREFIX = 'RSB1.';
  const fields = ['engineId', 'tankId', 'tankCount', 'boosterId', 'boosterCount', 'fairingId', 'avionicsId', 'upperStageId'];
  const idFields = ['engineId', 'tankId', 'boosterId', 'fairingId', 'avionicsId', 'upperStageId'];

  function encodePayload(payload) {
    const json = JSON.stringify(payload);
    if (typeof btoa === 'function') return btoa(json);
    return encodeURIComponent(json);
  }

  function decodePayload(value) {
    if (typeof atob === 'function') {
      try { return atob(value); } catch (e) {}
    }
    return decodeURIComponent(value);
  }

  function serialize(design, missionId) {
    if (!design || typeof design !== 'object' || !Number.isInteger(Number(missionId))) {
      throw new Error('Design ou mission invalide.');
    }
    const payload = { version: 1, missionId: Number(missionId), design: {} };
    for (const field of fields) payload.design[field] = design[field] ?? null;
    return PREFIX + encodePayload(payload);
  }

  function deserialize(code) {
    if (typeof code !== 'string' || !code.trim().startsWith(PREFIX)) {
      throw new Error('Le code doit commencer par RSB1.');
    }
    let payload;
    try {
      payload = JSON.parse(decodePayload(code.trim().slice(PREFIX.length)));
    } catch (e) {
      throw new Error('Code de design illisible.');
    }
    if (!payload || payload.version !== 1 || !Number.isInteger(payload.missionId) || payload.missionId < 1 || !payload.design || typeof payload.design !== 'object') {
      throw new Error('Version ou mission du code invalide.');
    }
    const design = {};
    for (const field of fields) {
      if (!Object.prototype.hasOwnProperty.call(payload.design, field)) throw new Error(`Champ manquant : ${field}.`);
      design[field] = payload.design[field];
    }
    for (const field of idFields) {
      if (design[field] !== null && typeof design[field] !== 'string') throw new Error(`Identifiant invalide : ${field}.`);
    }
    design.tankCount = Math.max(1, Math.min(4, Math.round(Number(design.tankCount) || 1)));
    design.boosterCount = Math.max(0, Math.min(4, Math.round(Number(design.boosterCount) || 0)));
    if (!design.boosterId) design.boosterCount = 0;
    return { missionId: payload.missionId, design };
  }

  return { serialize, deserialize, PREFIX };
})();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = DesignCodec;
}
