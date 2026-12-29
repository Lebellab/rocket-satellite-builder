# 🔁 Boucles de développement — bilan

Le jeu a été découpé en huit lots pour éviter les améliorations isolées qui désynchroniseraient les autres parties. Chaque lot a été audité, amélioré puis revu lors de deux boucles complètes.

| Lot | Périmètre | Boucle 1 | Boucle 2 |
|---|---|---|---|
| 1. Catalogue | Pièces, prix, paliers, identifiants et partage | Codec `RSB1` versionné et tests d’intégrité | Validation des identifiants, statistiques et compatibilités |
| 2. Physique | Masses, poussée, TWR et delta-v | Détail des étages, carburants, ratios et delta-v cumulés | Adaptation coiffe/réservoir et diamètre au sol complet |
| 3. Économie | Achats, budgets, réputation et sauvegarde | Records par contrat, tirs et taux de réussite | Comparateur actuel/alternatif et meilleure stratégie |
| 4. Missions | Contrats, contraintes et progression | Filtres par phase, disponibilité et réussite | Récompenses et records expliqués dans le brief |
| 5. Interface | Hangar, sélecteurs et responsive | Panneaux de calcul et d’export/import harmonisés | Comparateur, focus visible et navigation clavier |
| 6. Lancement | Animation et retour de vol | Statistiques de tentatives | Séparations animées, progression et annonces dynamiques |
| 7. Qualité | Tests et CI | Lanceur `test/run.js`, tests du codec et GitHub Actions | Validation du catalogue et tests des nouvelles interactions |
| 8. Documentation | README, roadmap et livraison | Suivi des lots et commandes de test | Bilan final et synchronisation de la PR |

## Boucle 1 — Fondations et fonctionnalités manquantes

- [x] Comparer le code à la roadmap et identifier les manques
- [x] Ajouter le détail des calculs de vol
- [x] Ajouter l’export/import de designs avec validation
- [x] Ajouter les records, statistiques de carrière et filtres
- [x] Harmoniser les nouveaux panneaux avec l’interface
- [x] Ajouter le lanceur de tests et la CI
- [x] Exécuter toutes les suites et pousser l’incrément `4285be2`
- [x] Vérifier les runs CI de la boucle 1 : succès

## Boucle 2 — Cohérence, comparaison et finition

- [x] Réauditer chaque lot après la boucle 1
- [x] Ajouter le comparateur de designs actuel/alternatif
- [x] Contrôler la compatibilité coiffe/réservoir et le diamètre au sol
- [x] Vérifier que les 15 missions conservent de nombreuses solutions après cette règle
- [x] Ajouter les séparations animées et la progression de lancement
- [x] Ajouter le focus, les annonces dynamiques et la fermeture avec Échap
- [x] Valider le catalogue et tester les nouvelles interactions
- [x] Exécuter les cinq suites avec `node test/run.js`
- [x] Synchroniser la documentation et la PR

## Périmètre suivant, hors de ces deux boucles

Les éléments de versions ultérieures restent planifiés sans bloquer la finition de ces deux boucles : mode défi aléatoire, sons procéduraux, carburants compatibles, étages multiples, traînée atmosphérique, mécanique orbitale et éditeur communautaire. Ils sont conservés dans `ROADMAP.md` avec leur priorité.
