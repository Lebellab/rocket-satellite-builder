# 🔧 Catalogue des pièces

Toutes les pièces du jeu, avec leurs caractéristiques. Les prix sont en millions d'euros (M€), les masses en kilogrammes (kg), les poussées en kilonewtons (kN) et l'impulsion spécifique (Isp) en secondes.

## Moteurs (1 obligatoire)

| Nom | Poussée | Masse | Isp | Prix | Description |
|---|---|---|---|---|---|
| Kestrel-1 | 350 kN | 500 kg | 280 s | 1,2 M€ | Petit moteur fiable pour lanceurs légers |
| Mistral-9 | 900 kN | 1 200 kg | 300 s | 3,5 M€ | Le polyvalent, bon rapport poussée/prix |
| Vulcain-X | 2 000 kN | 3 500 kg | 335 s | 9 M€ | Gros moteur hydrolox pour lanceurs lourds |
| Phoenix-Heavy | 4 500 kN | 7 000 kg | 350 s | 20 M€ | Le maître des lancements très lourds |
| Ion-Drive | 5 kN | 800 kg | 3 000 s | 15 M€ | Propulsion ionique : poussée trop faible pour décoller (non sélectionnable comme moteur principal) |

## Réservoirs (1 minimum, plusieurs autorisés)

| Nom | Carburant | Masse à vide | Prix | Diamètre | Hauteur |
|---|---|---|---|---|---|
| Tank-S | 8 000 kg | 800 kg | 0,4 M€ | 2 m | 8 m |
| Tank-M | 25 000 kg | 2 200 kg | 1 M€ | 3 m | 15 m |
| Tank-L | 60 000 kg | 5 000 kg | 2,5 M€ | 4 m | 22 m |
| Tank-XL | 120 000 kg | 9 500 kg | 5 M€ | 5 m | 30 m |

## Boosters (optionnels, plusieurs autorisés)

Propulseurs à poudre largués en vol. Leur Isp propre est de 240 s.

| Nom | Poussée | Carburant | Masse à vide | Prix |
|---|---|---|---|---|
| Booster-S | 800 kN | 12 000 kg | 1 500 kg | 0,8 M€ |
| Booster-M | 1 600 kN | 28 000 kg | 3 200 kg | 1,6 M€ |

## Coiffes (1 obligatoire)

Doit être au moins aussi large que le diamètre requis par la charge utile de la mission.

| Nom | Diamètre | Masse | Prix |
|---|---|---|---|
| Fairing-2m | 2 m | 400 kg | 0,2 M€ |
| Fairing-3m | 3 m | 900 kg | 0,5 M€ |
| Fairing-5m | 5 m | 2 000 kg | 1,2 M€ |

## Avionique (1 obligatoire)

| Nom | Masse | Prix | Particularité |
|---|---|---|---|
| Avionique de base | 150 kg | 0,5 M€ | Suffit pour les missions automatiques proches |
| Avionique avancée | 300 kg | 2 M€ | Requise pour les missions habitées et lointaines |

## Étages supérieurs (optionnel, 1 maximum)

Largué par-dessus l'étage principal pour gagner du delta-v.

| Nom | Poussée | Isp | Masse à vide | Carburant | Prix |
|---|---|---|---|---|---|
| Étage-Cryo | 120 kN | 450 s | 1 200 kg | 12 000 kg | 4 M€ |
| Étage-Cryo-Lourd | 350 kN | 460 s | 3 200 kg | 32 000 kg | 12 M€ |

L'Étage-Cryo est le polyvalent des missions moyennes. L'Étage-Cryo-Lourd est indispensable pour les charges lourdes et les destinations lointaines.

## Charges utiles

Imposées par la mission (tu ne choisis pas : la mission te les impose).

| Nom | Masse | Diamètre requis | Prix | Type |
|---|---|---|---|---|
| CubeSat | 50 kg | 1 m | 0,3 M€ | Satellite |
| Satellite météo | 800 kg | 2 m | 8 M€ | Satellite |
| Satellite com | 2 500 kg | 3 m | 25 M€ | Satellite |
| Cargo station | 4 000 kg | 3 m | 15 M€ | Cargo |
| Capsule habitée | 6 000 kg | 3 m | 40 M€ | Habité |
| Rover | 1 200 kg | 2 m | 30 M€ | Exploration |
| Sonde lointaine | 900 kg | 2 m | 35 M€ | Exploration |
| Télescope spatial | 3 500 kg | 4 m | 60 M€ | Science |
| Module station | 8 000 kg | 5 m | 50 M€ | Cargo lourd |

## Règles d'assemblage

- **1 moteur** principal obligatoire (l'Ion-Drive ne peut pas être moteur principal : poussée insuffisante au décollage).
- **1 à 4 réservoirs** : ils s'empilent, leurs hauteurs s'additionnent. Tous les réservoirs doivent avoir le même diamètre (cohérence mécanique).
- **0 à 4 boosters** : ils s'attachent autour du premier étage.
- **1 coiffe** obligatoire, **1 avionique** obligatoire, **0 ou 1 étage supérieur**.
- La **hauteur totale** = somme des hauteurs de réservoirs + 4 m (moteur + coiffe + avionique, forfait).
- Le **diamètre de la fusée** = diamètre des réservoirs (les boosters sont largués en vol et ne comptent pas dans la contrainte de diamètre du pas de tir).
