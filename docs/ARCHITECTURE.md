# Architecture — BacASable

PWA statique (GitHub Pages), 100 % locale, sans build.

```
index.html · style.css · manifest.webmanifest · sw.js
js/
├─ elements.js   définition des éléments (couleurs, états, densités, inflammabilité, catégories)
├─ engine.js     simulation (automate cellulaire), outils de dessin, explosions, catastrophes, modèles de départ
├─ store.js      IndexedDB : mondes (meta + data), export / import fichier
└─ app.js        interface : vues, éditeur, gestes tactiles, rendu canvas, boucle
tests/engine.test.js   tests du moteur (node)
icons/                 icônes de l'app
replica/               recon, matrice de fonctionnalités, architecture
```

## Fonctionnement du moteur
- Grille = `Uint8Array` d'identifiants d'éléments + `Uint8Array` auxiliaire (durée de vie du feu, budget de croissance de l'herbe…).
- Chaque image : parcours du bas vers le haut, un marqueur (`stamp`) empêche une cellule de bouger deux fois.
- Quatre états : poudre (tombe et glisse), liquide (tombe, s'écoule, densités), gaz (monte), solide (fixe).
- Réactions dans `react()` : feu, braise, lave, acide, explosifs, graine, herbe, vapeur, fumée.
- Ajouter un élément : une ligne dans `elements.js` (+ une règle dans `react()` s'il réagit).

## Données locales
`meta` (nom, taille, vignette, dates) et `data` (cellules + aux) dans IndexedDB ; réglages dans `localStorage`.

## Mode Découverte
- `elements.js` : `STARTERS`, `RECIPES` (paires → résultat), `recipeFor`, `ALL_KEYS`.
- `app.js` : état `found` (éléments découverts) et `recipesFound` dans `localStorage` (`bacasable.discovery`) ; monde dédié d'identifiant `decouverte` ; analyse périodique du monde pour découvrir les éléments apparus par réaction ; feuille « Table de fusion ».
- Test : tous les éléments sont atteignables depuis les 4 de départ (`tests/engine.test.js`).

## Identité visuelle (0.3.0, 2026-11-29)

Palette « Minuit » (mode sombre uniquement, iPhone et iPad Pro toujours en sombre).

| Rôle | Valeur |
|---|---|
| Fond | #0F1115 |
| Surfaces | #1A1D24 / #232733 |
| Bordures | #2C313C |
| Texte | #E8EAF0 |
| Texte secondaire | #8B93A7 |
| Accent | #7C9CFF |

Emplacement : bloc `:root` de `style.css` (`--bg`, `--panel`, `--text`, `--accent`…).
Polices : Avenir Next (système iOS, rien n'est chargé depuis le réseau).

## Cache partagé entre applications

Toutes les applications du compte partagent la même origine GitHub Pages. `sw.js` ne doit donc effacer que ses propres anciens caches (préfixe `bacasable-v`), jamais ceux des autres.
