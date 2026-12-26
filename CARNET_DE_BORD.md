# Carnet de bord — BacASable

## 2026-12-23 — 0.3.1 : correction du cache hors ligne

1. Cause : tous les jeux partagent la même adresse GitHub Pages, donc le même espace de caches. À l'activation, `sw.js` effaçait tous les caches sauf le sien, y compris ceux des autres applications, qui ne s'ouvraient alors plus hors ligne.
2. `sw.js` n'efface plus que les caches dont le nom commence par `bacasable-v`.
3. Version affichée 0.3.1, cache `bacasable-v3`.

## 2026-11-29 — 0.3.0 : nouvelle identité visuelle « Minuit » (mode sombre)

- Palette A : fond #0F1115, surfaces #1A1D24 / #232733, bordures #2C313C, texte #E8EAF0, texte secondaire #8B93A7, accent #7C9CFF.
- Polices : Avenir Next (polices système d'iOS, aucune police chargée depuis le réseau : l'app reste locale et hors ligne).
- Couleurs : bloc `:root` de `style.css` (`--bg`, `--panel`, `--text`, `--accent`…).
- Cache `bacasable-v2`.
- Vérifié par captures navigateur (390×844, mode sombre) : aucune erreur de script. Rendu réel sur iPhone / iPad Pro à valider par l'auteur.

## 2026-11-15 (soir) — cadrage et recon
- Cadrage validé : fusion The Sandbox + The Sandbox Evolution, PWA iPad Pro + iPhone, local, cœur du jeu d'abord.
- Recon faite à partir de sources publiques. Fichiers : `replica/recon.md`, `replica/features.csv`.

## 2026-11-15 (soir) — architecture et premier build
- Architecture adaptée au cas local (voir `replica/architecture.md`) : JavaScript sans framework, canvas, IndexedDB, service worker.
- Moteur : poudres, liquides, gaz, solides ; réactions feu / lave / eau / acide / explosifs / plantes ; séisme, foudre, bombe.
- Correctifs moteur en cours de route : les liquides ne glissent plus en l'air (ils tombaient mal) ; sur surface plate ils restent presque immobiles ; le feu reste posé sur son combustible.
- Interface : menu, choix du modèle et de la taille, éditeur (pinceau, gomme, seau, ligne, rectangle, déplacer, taille réglable, pause, vitesse), Mes mondes (renommer, dupliquer, supprimer, export, import), réglages.
- Sauvegarde automatique locale (à la sortie, en quittant l'app, toutes les 20 s).
- Tests moteur : `node tests/engine.test.js` (chute du sable, conservation de l'eau, lave + eau, feu sur bois, eau éteint feu, TNT, modèles).
- Vérification dans Chrome (viewport iPad) : menu, modèle Volcan, peinture d'eau qui dévale la pente, sauvegarde et liste des mondes, sans erreur console. Pas encore testé sur un vrai iPad.

## 2026-11-15 (soir) — Mode Découverte
- Question de l'utilisateur : le déblocage par fusion (type Little Alchemy) existe-t-il dans les originaux ? Non : dans The Sandbox les éléments se débloquent avec une monnaie (mana, karma) et les « fusions » sont des réactions physiques dans le monde. La version Steam a tout débloqué.
- Décision : ajouter un **Mode Découverte** (bouton au menu), avec réactions dans le monde ET table de fusion combinées. Le bac libre reste entièrement débloqué.
- Fonctionnement : 4 éléments de départ (terre, eau, feu, graine) ; un élément qui apparaît dans le monde par réaction est découvert (analyse toutes les 12 images) ; la table de fusion combine 2 éléments (22 recettes originales, 26 éléments atteignables, vérifié par test). Le mur ne se débloque que par fusion. Progression globale dans `localStorage`, monde dédié `decouverte` (caché de « Mes mondes »), réinitialisable dans les réglages.
- Vérifié dans Chrome : compteur au menu, éléments verrouillés « ??? », découverte par réaction (fumée), fusion terre + feu = lave, message « Rien ne se passe » pour une recette inconnue.

## 2026-12-26 — 0.3.2 : plus de zoom au double appui

- Correction : un double appui zoomait l’écran sur iPhone. `touch-action: manipulation` posé sur tous les éléments, et garde sur `touchend` (le second appui est rejoué en clic).

## À faire
- Test sur iPad Pro et iPhone (gestes, performance du grand monde).
- Tornade, outil cercle, électricité, vie ambiante.
- Mode Découverte : indices pour les recettes, succès éventuels.
- Mode jeu avec héros (S06), campagne (S10), musique (S08), pixel art (S09).
