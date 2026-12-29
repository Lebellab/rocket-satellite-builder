# 🗺️ Roadmap — Rocket Satellite Builder

## Vision

Un jeu pédagogique et addictif de conception de lanceurs spatiaux : le joueur apprend les vraies contraintes de l'astronautique (budget, masse, poussée, delta-v) en concevant ses propres fusées.

## Version 1.0 — Noyau jouable (version actuelle)

- [x] Catalogue de pièces : 5 moteurs, 4 réservoirs, 2 boosters, 3 coiffes, 9 charges utiles, 2 avioniques, 2 étages supérieurs
- [x] 15 missions avec contraintes (budget, hauteur, diamètre, delta-v, charge utile)
- [x] Moteur physique : Tsiolkovski étage par étage, TWR au décollage
- [x] Validation des contraintes avec messages d'erreur explicites
- [x] Simulation de lancement animée (HTML/CSS/JS vanilla, hors-ligne)
- [x] Progression : déblocage séquentiel des missions, score de réputation
- [x] Sauvegarde locale (localStorage)

## Version 1.1 — Confort de jeu

- [ ] Mode « défie » : missions générées aléatoirement avec contraintes aléatoires
- [ ] Vue schématique de la fusée assemblée (dessin SVG dynamique)
- [ ] Sons et animations de décollage améliorés
- [ ] Écran de détail des calculs (décomposition du delta-v étage par étage)
- [ ] Export / partage d'un design (code textualisé)

## Version 1.2 — Profondeur technique

- [ ] Carburants multiples (kerolox, hydrolox, solide, ionique) avec Isp différents
- [ ] Étages multiples personnalisables (jusqu'à 3 étages)
- [ ] Traînée atmosphérique dépendant du diamètre et de la forme de la coiffe
- [ ] Fenêtres de tir et mechanics orbitales simplifiées (transfert de Hohmann)
- [ ] Pannes aléatoires influencées par la qualité des pièces (fiabilité)

## Version 2.0 — Extension communautaire

- [ ] Éditeur de pièces et de missions personnalisé
- [ ] Classement en ligne et défis hebdomadaires
- [ ] Mode carrière long avec arbre technologique de recherche
- [ ] Port mobile / tactile

## Idées écartées (pour l'instant)

- Simulation 3D complète : trop lourde pour un jeu hors-ligne léger
- Multijoueur temps réel : hors sujet, le jeu est un puzzle solo
