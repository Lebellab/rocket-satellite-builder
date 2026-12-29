# 🗺️ Roadmap — Rocket Satellite Builder

## Vision

Un jeu pédagogique et addictif de conception de lanceurs spatiaux : le joueur apprend les vraies contraintes de l'astronautique (budget, masse, poussée, delta-v) en concevant ses propres fusées, avec plusieurs stratégies viables à chaque contrat.

## Version 1.0 — Noyau jouable

- [x] 15 missions avec contraintes (budget, hauteur, diamètre, delta-v, charge utile)
- [x] Moteur physique : Tsiolkovski étage par étage, TWR au décollage
- [x] Validation des contraintes avec messages d'erreur explicites
- [x] Simulation de lancement animée, hors-ligne
- [x] Progression séquentielle et sauvegarde locale

## Version 1.1 — Catalogues, économie et interface (version actuelle)

- [x] Au moins 5 options de base dans chacune des 6 catégories de pièces
- [x] Variantes avancées avec paliers de déblocage technologique
- [x] Budget contractuel croissant de 25 à 300 M€
- [x] Achat neuf de toutes les pièces à chaque mission, avec facture détaillée
- [x] Preuve automatisée de la diversité des solutions pour les 15 missions
- [x] Fusée SVG dynamique, pas de tir, étoiles, flammes et animations CSS
- [x] Jauge de budget, statistiques en direct et interface responsive
- [x] Retour au hangar après un échec pour corriger le design

## Version 1.2 — Confort de jeu (en cours)

- [ ] Mode « défi » : missions générées aléatoirement avec contraintes aléatoires
- [ ] Sons procéduraux optionnels
- [x] Animations de séparation des étages et barre de progression de vol
- [x] Écran de détail des calculs (masses, carburants, ratios et delta-v étage par étage)
- [x] Export / partage d'un design (code versionné `RSB1` avec validation)
- [x] Comparateur entre le design actuel et un design alternatif
- [x] Compatibilité coiffe/réservoir et prise en compte de la coiffe dans le diamètre au sol
- [x] Accessibilité clavier, focus et annonces dynamiques
- [x] Filtres de missions, records par contrat et statistiques de carrière
- [x] Lanceur de tests unique et CI GitHub Actions

## Version 1.3 — Profondeur technique

- [ ] Carburants multiples (kerolox, hydrolox, solide) avec réservoirs compatibles
- [ ] Étages multiples personnalisables (jusqu'à 3 étages)
- [ ] Traînée atmosphérique dépendant du diamètre et de la forme de la coiffe
- [ ] Fenêtres de tir et mécanique orbitale simplifiée (transfert de Hohmann)
- [ ] Pannes aléatoires influencées par la fiabilité des pièces

## Version 2.0 — Extension communautaire

- [ ] Éditeur de pièces et de missions personnalisé
- [ ] Classement en ligne et défis hebdomadaires
- [ ] Mode carrière long avec arbre technologique de recherche
- [ ] Port mobile / tactile natif

## Idées écartées (pour l'instant)

- Simulation 3D complète : trop lourde pour un jeu hors-ligne léger ; le SVG procédural offre un meilleur rapport légèreté/lisibilité
- Multijoueur temps réel : hors sujet, le jeu est un puzzle solo
- Génération d'images externes : inutile, tous les graphismes sont dessinés en SVG/CSS
