# 🔁 Boucles de développement

Le jeu est découpé en huit lots pour éviter les améliorations isolées qui désynchroniseraient les autres parties.

| Lot | Périmètre | Boucle 1 | Boucle 2 |
|---|---|---|---|
| 1. Catalogue | Pièces, prix, paliers, identifiants et partage | Codec de design versionné `RSB1` et tests d’intégrité | Validation des identifiants et compatibilité mécanique |
| 2. Physique | Masses, poussée, TWR et delta-v | Détail des étages, carburants, ratios et delta-v cumulés | Contrôle de l’adaptation coiffe/réservoir |
| 3. Économie | Achats, budgets, réputation et sauvegarde | Records par contrat, nombre de tirs et taux de réussite | Comparateur de designs et meilleure stratégie |
| 4. Missions | Contrats, contraintes et progression | Filtres par phase, disponibilité et réussite | Lisibilité des objectifs et des récompenses |
| 5. Interface | Hangar, sélecteurs et responsive | Panneaux de calcul et d’export/import harmonisés | Accessibilité clavier et focus |
| 6. Lancement | Animation et retour de vol | Statistiques de tentatives | Séparation des étages et progression de vol |
| 7. Qualité | Tests et CI | Lanceur `test/run.js`, tests du codec et GitHub Actions | Tests des nouvelles interactions et non-régressions |
| 8. Documentation | README, roadmap et livraison | Suivi des deux boucles et commandes de test | Bilan final et synchronisation de la PR |

## Boucle 1 — Fondations et fonctionnalités manquantes

- [x] Comparer le code à la roadmap et identifier les manques
- [x] Ajouter le détail des calculs de vol
- [x] Ajouter l’export/import de designs avec validation
- [x] Ajouter les records, statistiques de carrière et filtres
- [x] Harmoniser les nouveaux panneaux avec l’interface
- [x] Ajouter le lanceur de tests et la CI
- [x] Exécuter toutes les suites avant livraison

## Boucle 2 — Cohérence, comparaison et finition

- [ ] Réauditer chaque lot après la boucle 1
- [ ] Ajouter le comparateur de designs
- [ ] Contrôler la compatibilité coiffe/réservoir sans casser la diversité des missions
- [ ] Animation de séparation des étages et progression de lancement
- [ ] Accessibilité clavier, focus et annonces dynamiques
- [ ] Validation du catalogue et tests des nouvelles interactions
- [ ] Mise à jour de la documentation, des tests et de la PR
