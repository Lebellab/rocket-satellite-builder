const DATA = {
  g0: 9.81,
  engines: [
    { id: 'kestrel',  name: 'Kestrel-1',     thrust: 350,  mass: 500,  isp: 280,  price: 1.2,  main: true,  desc: 'Petit moteur fiable pour lanceurs légers' },
    { id: 'mistral9', name: 'Mistral-9',     thrust: 900,  mass: 1200, isp: 300,  price: 3.5,  main: true,  desc: 'Le polyvalent, bon rapport poussée/prix' },
    { id: 'vulcain',  name: 'Vulcain-X',     thrust: 2000, mass: 3500, isp: 335,  price: 9,    main: true,  desc: 'Gros moteur hydrolox pour lanceurs lourds' },
    { id: 'phoenix',  name: 'Phoenix-Heavy', thrust: 4500, mass: 7000, isp: 350,  price: 20,   main: true,  desc: 'Le maître des lancements très lourds' },
    { id: 'iondrive', name: 'Ion-Drive',     thrust: 5,    mass: 800,  isp: 3000, price: 15,   main: false, desc: 'Propulsion ionique : poussée trop faible pour décoller (non sélectionnable)' },
  ],
  tanks: [
    { id: 'tankS',  name: 'Tank-S',  fuel: 8000,   dry: 800,  price: 0.4, diameter: 2, height: 8 },
    { id: 'tankM',  name: 'Tank-M',  fuel: 25000,  dry: 2200, price: 1,   diameter: 3, height: 15 },
    { id: 'tankL',  name: 'Tank-L',  fuel: 60000,  dry: 5000, price: 2.5, diameter: 4, height: 22 },
    { id: 'tankXL', name: 'Tank-XL', fuel: 120000, dry: 9500, price: 5,   diameter: 5, height: 30 },
  ],
  boosters: [
    { id: 'boostS', name: 'Booster-S', thrust: 800,  fuel: 12000, dry: 1500, price: 0.8, isp: 240 },
    { id: 'boostM', name: 'Booster-M', thrust: 1600, fuel: 28000, dry: 3200, price: 1.6, isp: 240 },
  ],
  fairings: [
    { id: 'fair2', name: 'Fairing-2m', diameter: 2, mass: 400,  price: 0.2 },
    { id: 'fair3', name: 'Fairing-3m', diameter: 3, mass: 900,  price: 0.5 },
    { id: 'fair5', name: 'Fairing-5m', diameter: 5, mass: 2000, price: 1.2 },
  ],
  avionics: [
    { id: 'avioBase', name: 'Avionique de base',   mass: 150, price: 0.5, advanced: false },
    { id: 'avioAdv',  name: 'Avionique avancée',   mass: 300, price: 2,   advanced: true },
  ],
  upperStages: [
    { id: 'cryo',     name: 'Étage-Cryo',      thrust: 120, isp: 450, dry: 1200, fuel: 12000, price: 4 },
    { id: 'cryoLourd', name: 'Étage-Cryo-Lourd', thrust: 350, isp: 460, dry: 3200, fuel: 32000, price: 12 },
  ],
  payloads: {
    cubesat:    { name: 'CubeSat',           mass: 50,   diameter: 1, price: 0.3 },
    meteo:      { name: 'Satellite météo',   mass: 800,  diameter: 2, price: 8 },
    com:        { name: 'Satellite com',     mass: 2500, diameter: 3, price: 25 },
    cargo:      { name: 'Cargo station',     mass: 4000, diameter: 3, price: 15 },
    capsule:    { name: 'Capsule habitée',   mass: 6000, diameter: 3, price: 40 },
    rover:      { name: 'Rover',             mass: 1200, diameter: 2, price: 30 },
    sonde:      { name: 'Sonde lointaine',   mass: 900,  diameter: 2, price: 35 },
    telescope:  { name: 'Télescope spatial', mass: 3500, diameter: 4, price: 60 },
    module:     { name: 'Module station',    mass: 8000, diameter: 5, price: 50 },
  },
  missions: [
    { id: 1,  name: 'Premier Satellite',   icon: '📡', phase: 1, payload: 'meteo',     deltaV: 9400,  budget: 25,  maxHeight: 40, maxDiameter: 3, advanced: false, desc: 'Mettre un satellite météo en orbite basse (LEO).' },
    { id: 2,  name: 'CubeSat Express',     icon: '🛰️', phase: 1, payload: 'cubesat',   deltaV: 9400,  budget: 8,   maxHeight: 30, maxDiameter: 2, advanced: false, desc: 'Déployer un CubeSat en orbite basse, au moindre coût.' },
    { id: 3,  name: 'Ravitaillement ISS',  icon: '📦', phase: 1, payload: 'cargo',     deltaV: 9500,  budget: 45,  maxHeight: 55, maxDiameter: 4, advanced: false, desc: 'Livrer du cargo à la station spatiale.' },
    { id: 4,  name: "Œil de l'Univers",    icon: '🔭', phase: 1, payload: 'telescope', deltaV: 10200, budget: 90,  maxHeight: 60, maxDiameter: 5, advanced: true,  desc: 'Placer un télescope spatial en orbite haute.' },
    { id: 5,  name: 'Relay Com',           icon: '📶', phase: 1, payload: 'com',       deltaV: 11500, budget: 70,  maxHeight: 60, maxDiameter: 4, advanced: true,  desc: 'Placer un satellite de com en orbite de transfert géostationnaire (GTO).' },
    { id: 6,  name: 'Retour sur la Lune',  icon: '🌕', phase: 2, payload: 'sonde',     deltaV: 12500, budget: 80,  maxHeight: 65, maxDiameter: 4, advanced: true,  desc: 'Envoyer une sonde en orbite lunaire.' },
    { id: 7,  name: 'Rouge Passion',       icon: '🔴', phase: 2, payload: 'rover',     deltaV: 13000, budget: 110, maxHeight: 70, maxDiameter: 5, advanced: true,  desc: 'Déposer un rover à la surface de Mars.' },
    { id: 8,  name: 'Vénus nous voilà',    icon: '🌋', phase: 2, payload: 'sonde',     deltaV: 12000, budget: 95,  maxHeight: 65, maxDiameter: 4, advanced: true,  desc: 'Envoyer une sonde vers Vénus.' },
    { id: 9,  name: "Gardien des Astéroïdes", icon: '☄️', phase: 2, payload: 'sonde',  deltaV: 14000, budget: 140, maxHeight: 70, maxDiameter: 5, advanced: true,  desc: "Mission de retour d'échantillons d'un astéroïde." },
    { id: 10, name: "Brique de l'Espace",  icon: '🏗️', phase: 2, payload: 'module',    deltaV: 9500,  budget: 130, maxHeight: 75, maxDiameter: 5, advanced: true,  desc: 'Assembler un module de station spatiale en orbite.' },
    { id: 11, name: 'Premier Équipage',    icon: '👨‍🚀', phase: 3, payload: 'capsule',  deltaV: 9400,  budget: 120, maxHeight: 70, maxDiameter: 4, advanced: true,  desc: 'Envoyer une capsule habitée en orbite basse.' },
    { id: 12, name: 'Géant de Gaz',        icon: '🪐', phase: 3, payload: 'sonde',     deltaV: 14000, budget: 130, maxHeight: 100, maxDiameter: 5, advanced: true,  desc: 'Envoyer une sonde vers Jupiter.' },
    { id: 13, name: 'Base Alpha',          icon: '🌙', phase: 3, payload: 'cargo',     deltaV: 12000, budget: 100, maxHeight: 100, maxDiameter: 5, advanced: true,  desc: 'Ravitailler une base lunaire (cargo lourd vers la Lune).' },
    { id: 14, name: 'Anneaux de Saturne',  icon: '💍', phase: 3, payload: 'sonde',     deltaV: 14500, budget: 140, maxHeight: 100, maxDiameter: 5, advanced: true,  desc: 'Envoyer une sonde vers Saturne.' },
    { id: 15, name: 'Objectif Mars',       icon: '🔴', phase: 3, payload: 'capsule',   deltaV: 11200, budget: 160, maxHeight: 100, maxDiameter: 5, advanced: true,  desc: 'Mission habitée vers Mars — le graal.' },
  ],
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = DATA;
}
