# 🛰️ Les 15 missions

Les missions se débloquent dans l'ordre. Le **delta-v requis** inclut les pertes gravitationnelles et atmosphériques. Le **budget contractuel** couvre l'achat neuf de toutes les pièces et de la charge utile ; il augmente avec la carrière, de 25 à 300 M€.

Chaque mission possède de nombreuses combinaisons gagnantes. `test/progression.test.js` vérifie au moins 5 designs victorieux par niveau, avec plusieurs moteurs, réservoirs et stratégies d'étage, en n'utilisant que les technologies autorisées à ce palier. Cette diversité est également préservée après l'ajout de la compatibilité coiffe/réservoir et du calcul du diamètre au sol sur le maître-couple.

## Paliers technologiques

| Mission | Nouvelles pièces |
|---|---|
| M4 | Zephyr-2 |
| M5 | Tank-Lite |
| M6 | Fairing-3m-Lite |
| M7 | Booster-Heavy |
| M8 | Nova-7, Étage-Hydro+ |
| M9 | Tank-Slim, Avionique Quantum |
| M10 | Fairing-5m-Lite |
| M12 | Tank-XXL, Avionique Crew+, Étage-Vac |

Les 5 options de base de chaque catégorie restent disponibles à tous les paliers. Une pièce verrouillée est refusée par le moteur de jeu même si son prix respecte le budget.

## Phase 1 — Premiers pas (missions 1 à 5)

### Mission 1 — « Premier Satellite » 📡
- **Objectif** : mettre un satellite météo en orbite basse (LEO)
- **Charge utile** : Satellite météo (800 kg, diamètre 2 m)
- **Delta-v requis** : 9 400 m/s
- **Budget max** : 25 M€
- **Hauteur max** : 40 m — **Diamètre max** : 3 m
- **Avionique avancée** : non requise

### Mission 2 — « CubeSat Express » 🛰️
- **Objectif** : déployer un CubeSat en orbite basse, au moindre coût
- **Charge utile** : CubeSat (50 kg, diamètre 1 m)
- **Delta-v requis** : 9 400 m/s
- **Budget max** : 25 M€
- **Hauteur max** : 30 m — **Diamètre max** : 2 m
- **Avionique avancée** : non requise

### Mission 3 — « Ravitaillement ISS » 📦
- **Objectif** : livrer du cargo à la station spatiale
- **Charge utile** : Cargo station (4 000 kg, diamètre 3 m)
- **Delta-v requis** : 9 500 m/s
- **Budget max** : 45 M€
- **Hauteur max** : 55 m — **Diamètre max** : 4 m
- **Avionique avancée** : non requise

### Mission 4 — « Œil de l'Univers » 🔭
- **Objectif** : placer un télescope spatial en orbite haute
- **Charge utile** : Télescope spatial (3 500 kg, diamètre 4 m)
- **Delta-v requis** : 10 200 m/s
- **Budget max** : 90 M€
- **Hauteur max** : 60 m — **Diamètre max** : 5 m
- **Avionique avancée** : requise
- **Technologie débloquée** : Zephyr-2

### Mission 5 — « Relay Com » 📶
- **Objectif** : placer un satellite de communication en orbite de transfert géostationnaire (GTO)
- **Charge utile** : Satellite com (2 500 kg, diamètre 3 m)
- **Delta-v requis** : 11 500 m/s
- **Budget max** : 100 M€
- **Hauteur max** : 60 m — **Diamètre max** : 4 m
- **Avionique avancée** : requise
- **Technologie débloquée** : Tank-Lite

## Phase 2 — Exploration (missions 6 à 10)

### Mission 6 — « Retour sur la Lune » 🌕
- **Objectif** : envoyer une sonde en orbite lunaire
- **Charge utile** : Sonde lointaine (900 kg, diamètre 2 m)
- **Delta-v requis** : 12 500 m/s
- **Budget max** : 110 M€
- **Hauteur max** : 65 m — **Diamètre max** : 4 m
- **Avionique avancée** : requise
- **Technologie débloquée** : Fairing-3m-Lite

### Mission 7 — « Rouge Passion » 🔴
- **Objectif** : déposer un rover à la surface de Mars
- **Charge utile** : Rover (1 200 kg, diamètre 2 m)
- **Delta-v requis** : 13 000 m/s
- **Budget max** : 125 M€
- **Hauteur max** : 70 m — **Diamètre max** : 5 m
- **Avionique avancée** : requise
- **Technologie débloquée** : Booster-Heavy

### Mission 8 — « Vénus nous voilà » 🌋
- **Objectif** : envoyer une sonde vers Vénus
- **Charge utile** : Sonde lointaine (900 kg, diamètre 2 m)
- **Delta-v requis** : 12 000 m/s
- **Budget max** : 140 M€
- **Hauteur max** : 65 m — **Diamètre max** : 4 m
- **Avionique avancée** : requise
- **Technologies débloquées** : Nova-7, Étage-Hydro+

### Mission 9 — « Gardien des Astéroïdes » ☄️
- **Objectif** : mission de retour d'échantillons d'un astéroïde
- **Charge utile** : Sonde lointaine (900 kg, diamètre 2 m)
- **Delta-v requis** : 14 000 m/s
- **Budget max** : 160 M€
- **Hauteur max** : 70 m — **Diamètre max** : 5 m
- **Avionique avancée** : requise
- **Technologies débloquées** : Tank-Slim, Avionique Quantum

### Mission 10 — « Brique de l'Espace » 🏗️
- **Objectif** : assembler un module de station spatiale en orbite
- **Charge utile** : Module station (8 000 kg, diamètre 5 m)
- **Delta-v requis** : 9 500 m/s
- **Budget max** : 180 M€
- **Hauteur max** : 75 m — **Diamètre max** : 5 m
- **Avionique avancée** : requise
- **Technologie débloquée** : Fairing-5m-Lite

## Phase 3 — L'humain et l'infini (missions 11 à 15)

### Mission 11 — « Premier Équipage » 👨‍🚀
- **Objectif** : envoyer une capsule habitée en orbite basse
- **Charge utile** : Capsule habitée (6 000 kg, diamètre 3 m)
- **Delta-v requis** : 9 400 m/s
- **Budget max** : 200 M€
- **Hauteur max** : 70 m — **Diamètre max** : 4 m
- **Avionique avancée** : requise

### Mission 12 — « Géant de Gaz » 🪐
- **Objectif** : envoyer une sonde vers Jupiter
- **Charge utile** : Sonde lointaine (900 kg, diamètre 2 m)
- **Delta-v requis** : 14 000 m/s
- **Budget max** : 220 M€
- **Hauteur max** : 100 m — **Diamètre max** : 5 m
- **Avionique avancée** : requise
- **Technologies débloquées** : Tank-XXL, Avionique Crew+, Étage-Vac

### Mission 13 — « Base Alpha » 🌙
- **Objectif** : ravitailler une base lunaire (cargo lourd vers la Lune)
- **Charge utile** : Cargo station (4 000 kg, diamètre 3 m)
- **Delta-v requis** : 12 000 m/s
- **Budget max** : 240 M€
- **Hauteur max** : 100 m — **Diamètre max** : 5 m
- **Avionique avancée** : requise

### Mission 14 — « Anneaux de Saturne » 💍
- **Objectif** : envoyer une sonde vers Saturne
- **Charge utile** : Sonde lointaine (900 kg, diamètre 2 m)
- **Delta-v requis** : 14 500 m/s
- **Budget max** : 260 M€
- **Hauteur max** : 100 m — **Diamètre max** : 5 m
- **Avionique avancée** : requise

### Mission 15 — « Objectif Mars » 🔴👨‍🚀
- **Objectif** : mission habitée vers Mars — le graal
- **Charge utile** : Capsule habitée (6 000 kg, diamètre 3 m)
- **Delta-v requis** : 11 200 m/s
- **Budget max** : 300 M€
- **Hauteur max** : 100 m — **Diamètre max** : 5 m
- **Avionique avancée** : requise

## Équilibrage — conseils de conception

- **Missions LEO légères (1, 2)** : plusieurs couples moteur/réservoir fonctionnent ; compare le prix, le TWR et l'Isp plutôt que de chercher une solution unique.
- **GTO et au-delà (5+)** : un étage supérieur est généralement nécessaire, mais les étages Léger, Kéro, Cryo et Lourd offrent des stratégies différentes.
- **Missions lointaines (8, 9, 12, 14)** : les paliers Nova-7, Hydro+ et Vac élargissent les possibilités sans imposer un design unique.
- **Charges lourdes (10, 11, 13, 15)** : la masse de la charge utile réduit le delta-v de l'étage supérieur ; compense avec des réservoirs supplémentaires, des boosters ou un étage plus capacitif.
- **Optimisation** : la réputation récompense le budget économisé, la marge de delta-v et la fiabilité de l'avionique.
