# Architecture (replica-architect, adaptée)

Le modèle par défaut du skill (Next.js, Postgres, auth, paiements) ne s'applique pas : BacASable est une PWA 100 % locale. Pas de base serveur, pas de compte, pas d'API, pas de paiement. Choix adaptés :

| couche | choix | pourquoi |
| --- | --- | --- |
| app | HTML + CSS + JavaScript (modules ES), sans framework | aucune étape de build, déploiement GitHub Pages direct, comme les autres jeux |
| simulation | automate cellulaire sur `Uint8Array` (éléments + aux) | rapide, sérialisable tel quel |
| rendu | `<canvas>` 2D + `ImageData` en `Uint32Array`, mis à l'échelle en CSS (pixellisé) | un seul `putImageData` par image |
| stockage | IndexedDB (stores `meta` et `data`) | mondes volumineux, hors ligne |
| hors ligne | service worker, stale-while-revalidate | installable sur iPad et iPhone |
| tests | `node tests/engine.test.js` (moteur sans DOM) | vérifie chute, liquides, réactions |

## « Schéma » de données local
- `meta` : `id, name, w, h, template, created, updated, thumb`
- `data` : `id, cells (Uint8Array w*h), aux (Uint8Array w*h)`
- Réglages : `localStorage` (`bacasable.settings`)
- Export : JSON `{format:'bacasable', v:1, name, w, h, cells(b64), aux(b64)}`

## Routes
Aucune. Navigation interne entre vues : menu, modèles, mes mondes, réglages, éditeur.

## Les parties qui mordent
1. **Performance** : une passe par image sur toute la grille ; vitesse normalisée sur le temps (écrans 120 Hz de l'iPad).
2. **Cohérence des interactions** : règles dans `engine.js` (`react`), données dans `elements.js`.
3. **Cohérence des mouvements** : un marqueur par cellule et par tick évite qu'une cellule bouge deux fois.
4. **Gestes tactiles** : 1 doigt dessine, 2 doigts déplacent et zooment.

## Ordre de build
1. Tranche verticale (fait) : modèle → éditeur → peinture → simulation → sauvegarde.
2. Cœur (fait) : 23 éléments, outils, catastrophes, mes mondes, export/import, PWA.
3. À venir : tornade et cercle, électricité, vie ambiante, héros et mode jeu (S06), campagne (S10), musique (S08), pixel art (S09).
