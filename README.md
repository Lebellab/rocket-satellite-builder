# 🚀 Rocket Satellite Builder

Un jeu de conception de fusées sous contraintes. Dessine ta fusée pièce par pièce, achète tout le matériel pour le contrat, respecte le budget, la taille et le delta-v imposés, puis envoie ta charge utile dans le système solaire.

## 🎮 Jouer

Ouvre `game/index.html` dans un navigateur. Aucun serveur, aucune installation et aucune image externe : le jeu est en HTML/CSS/JS vanilla, avec une fusée dessinée dynamiquement en SVG.

## 📁 Contenu

| Fichier | Description |
|---|---|
| `docs/ROADMAP.md` | Feuille de route du projet |
| `docs/PIECES.md` | Catalogue complet, prix et paliers de déblocage |
| `docs/SCENARIO.md` | L'univers et le scénario du jeu |
| `docs/MISSIONS.md` | Les 15 missions et leurs contraintes |
| `docs/DEVELOPMENT_LOOPS.md` | Découpage en lots et suivi des deux boucles |
| `game/` | Le jeu jouable hors-ligne |
| `test/` | Tests de physique, de progression et d'interface |

## ⚙️ Règles du jeu

1. **Choisis un contrat** : chacun impose un budget, une taille maximale, une charge utile et un delta-v requis.
2. **Achète une fusée neuve** : chaque niveau repart d'un design vierge et d'un budget contractuel. Les moteurs, réservoirs, boosters, coiffe, avionique, étage supérieur et charge utile sont facturés dans la liste d'achat. Aucun stock n'est reporté au niveau suivant.
3. **Utilise les technologies du palier** : chaque catégorie possède au moins 5 options de base. Des variantes plus performantes portent la mention 🔒 et se débloquent à des missions précises. Le niveau technologique est celui du contrat joué.
4. **Vérifie les contraintes** : prix total, hauteur, diamètre au sol (réservoir et coiffe), adaptation coiffe/réservoir, charge utile, qualification de l'avionique, rapport poussée/poids au décollage (TWR ≥ 1,15) et delta-v total.
5. **Lance la mission** : la simulation décolle étage par étage. En cas d'échec, tu restes dans le hangar pour corriger le design ; en cas de succès, le contrat suivant et ses technologies sont débloqués.

Il existe de nombreuses combinaisons gagnantes : les tests vérifient au moins 5 designs victorieux par mission, avec plusieurs moteurs, réservoirs et stratégies d'étage.

## 🧮 Physique simplifiée (mais réelle)

- **Delta-v** : équation de Tsiolkovski `Δv = Isp × g0 × ln(m0 / mf)`, étage par étage (boosters → étage principal → étage supérieur).
- **TWR au décollage** : `poussée totale / (masse totale × 9,81)`, doit être ≥ 1,15.
- Les delta-v requis incluent déjà les pertes gravitationnelles et atmosphériques.
- La fiabilité de l'avionique ne change pas le résultat déterministe du vol : elle bonifie la réputation gagnée et permet de comparer les options.

## 🗺️ Progression

Les budgets augmentent avec les contrats, de 25 M€ à 300 M€. Les missions se débloquent dans l'ordre et chaque réussite rapporte de la réputation. Les paliers 4, 5, 6, 7, 8, 9, 10 et 12 ajoutent notamment des moteurs, réservoirs, boosters, coiffes, avioniques et étages supérieurs plus avancés. Ton objectif : mener à bien les 15 missions, jusqu'à la mission habitée vers Mars.

## 🎨 Interface

- Fusée SVG proportionnée au diamètre, à la hauteur et aux pièces choisies
- Pas de tir, étoiles, orbites, flammes et animation de décollage en CSS
- Jauge de budget, facture détaillée et indicateurs de vol en direct
- Sélecteurs avec nombre d'options disponibles et verrous technologiques
- Détail des masses, carburants, ratios et delta-v de chaque étage
- Export/import de designs avec code versionné `RSB1` et validation de la mission
- Comparateur en direct entre le design actuel et un alternatif figé
- Records par contrat, statistiques de tirs et filtres de missions
- Compatibilité coiffe/réservoir et diamètre au sol calculé sur le maître-couple
- Progression de lancement, séparations animées, focus clavier et fermeture avec Échap
- Mise en page responsive pour ordinateur, tablette et mobile

## 🧪 Tests

Les tests tournent sous Node.js, sans dépendance :

```bash
node test/run.js               # toutes les suites, utilisé aussi par la CI
node test/design-codec.test.js # export/import, version et codes invalides
node test/validation.test.js   # catalogue, compatibilités et cohérence des calculs
node test/physics.test.js      # équation de Tsiolkovski et scénarios de contraintes
node test/progression.test.js  # 5+ options, budgets, achats, verrous et diversité des solutions
node test/smoke.test.js        # parcours complet de l'interface SVG avec DOM simulé
```

Le workflow GitHub Actions `.github/workflows/ci.yml` exécute `node test/run.js` sur Node.js 20 pour les branches `main`, `vibe/**` et les pull requests.
