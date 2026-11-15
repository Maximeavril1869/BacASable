# Architecture — BacASable

## Vue d'ensemble (cible v1, à confirmer par replica-architect)
```
PWA statique (GitHub Pages)
├─ index.html + manifest + service worker   → installable, hors ligne
├─ moteur de simulation                      → automate cellulaire sur Uint8Array/Uint16Array
├─ rendu                                     → <canvas> 2D (ImageData), pas de framework lourd
├─ interface                                 → menu, éditeur, sélecteur d'éléments, mes mondes
└─ stockage                                  → IndexedDB (mondes, réglages, progression)
```

## Modules prévus
| module | rôle |
| --- | --- |
| `sim/` | grille, table des éléments, règles d'interaction, boucle de mise à jour |
| `render/` | dessin de la grille, zoom/déplacement, vignettes |
| `ui/` | écrans S01–S11, barre d'outils, sélecteur |
| `store/` | sauvegarde/chargement des mondes (IndexedDB), export/import fichier |
| `game/` | héros, plateformes, niveaux (phase 2) |
| `audio/` | éditeur de musique chiptune (phase 3) |

## Principes
- 100 % local, aucune donnée réelle, aucun réseau.
- Éléments définis par données (couleur, état, densité, inflammabilité, règles) pour en ajouter facilement.
- Code et assets originaux uniquement.
