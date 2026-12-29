# 🚀 Rocket Satellite Builder

Un jeu de conception de fusées sous contraintes. Dessine ta fusée pièce par pièce (moteur, réservoirs, boosters, coiffe, charge utile), respecte le budget, la taille et la masse imposés, puis envoie-la accomplir des missions dans le système solaire.

## 🎮 Jouer

Ouvre `game/index.html` dans un navigateur. Aucun serveur, aucune installation : tout est en HTML/CSS/JS vanilla.

## 📁 Contenu

| Fichier | Description |
|---|---|
| `docs/ROADMAP.md` | Feuille de route du projet (versions, fonctionnalités) |
| `docs/PIECES.md` | Catalogue complet des pièces et leurs caractéristiques |
| `docs/SCENARIO.md` | L'univers et le scénario du jeu |
| `docs/MISSIONS.md` | Les 15 missions, de la plus simple à la plus difficile |
| `game/` | Le jeu lui-même (jouable hors-ligne) |

## ⚙️ Règles du jeu

1. **Choisis une mission** : chacune impose un budget max, une taille max, une charge utile et un delta-v requis.
2. **Conçois ta fusée** dans le hangar : 1 moteur, des réservoirs, des boosters optionnels, une coiffe, l'avionique et la charge utile imposée.
3. **Vérifie les contraintes** : prix total, hauteur, diamètre, rapport poussée/poids au décollage (TWR ≥ 1,15) et delta-v total (équation de Tsiolkovski).
4. **Lance la mission** : la simulation décolle et réussit si ton design tient la route. Sinon, elle t'explique précisément quoi corriger.

## 🧮 Physique simplifiée (mais réelle)

- **Delta-v** : équation de Tsiolkovski `Δv = Isp × g0 × ln(m0 / mf)`, étage par étage (boosters → étage principal → étage supérieur).
- **TWR au décollage** : `poussée totale / (masse totale × 9,81)`, doit être ≥ 1,15.
- Les delta-v requis incluent déjà les pertes gravitationnelles et atmosphériques.

## 🗺️ Progression

Les missions se débloquent dans l'ordre. Chaque réussite rapporte des crédits de réputation et débloque la mission suivante. Ton objectif : mener à bien les 15 missions, de la mise en orbite d'un simple satellite météo jusqu'à une mission habitée vers Mars.

## 🧪 Tests

Les tests tournent sous Node.js, sans dépendance :

```bash
node test/physics.test.js   # équation de Tsiolkovski, contraintes, et preuve que les 15 missions sont réalisables
node test/smoke.test.js     # parcours complet de l'interface (DOM simulé) : sélection, lancement, progression
```
