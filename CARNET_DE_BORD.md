# Carnet de bord — BacASable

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

## À faire
- Test sur iPad Pro et iPhone (gestes, performance du grand monde).
- Tornade, outil cercle, électricité, vie ambiante.
- Mode jeu avec héros (S06), campagne (S10), musique (S08), pixel art (S09).
