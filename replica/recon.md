# Recon — The Sandbox + The Sandbox Evolution (Pixowl) → « BacASable »

> Méthode clean-room : fonctionnalités et parcours uniquement. Aucun code, asset, nom de contenu sous licence ni son de l'original. Les éléments portent des noms génériques (eau, sable, lave…).

## 1. Périmètre (validé avec l'utilisateur)
- **Apps** : The Sandbox (2012) et The Sandbox Evolution (2016), fusionnées en un seul jeu.
- **Plateforme cible** : PWA iPad Pro + iPhone, 100 % local, hors ligne, gratuit.
- **Tranche v1** : le cœur du jeu — simulation des éléments et leurs interactions, outils de dessin, sauvegarde locale. Puis enrichissement.
- **Public** : usage personnel.

## 2. Sources
| source | ce qu'elle apporte |
| --- | --- |
| [Fiche App Store Evolution](https://apps.apple.com/us/app/-/id944393180) | pitch, templates, nombre d'éléments, campagnes, héros |
| [Fiche Steam Evolution](https://store.steampowered.com/app/466940) | éléments (200+), catastrophes (séisme, foudre), templates |
| [Annonce Pixowl 2016](https://pixowl.com/gamesposts/the-sandbox-evolution-launches-worldwide) | familles d'éléments (technologie, destruction), mondes 10x plus grands, chiptune, héros, portails, pointes |
| [Fiche App Store The Sandbox](https://apps.apple.com/app/id520777858) | version 1 : humains/ninjas/robots/zombies, musique, pixel art, blueprints |
| [Wikipédia The Sandbox](https://en.wikipedia.org/wiki/The_Sandbox_(2012_video_game)) | historique, modèle économique |
| [GameSkinny guide de niveaux](https://www.gameskinny.com/mtdgv/the-sandbox-evolution-level-building-guide) | boucle plateformer (collectibles, ennemis, arrivée) |
| [Giant Bomb](https://giantbomb.com/wiki/Games/The_Sandbox_Evolution) | héros (Caveman, Avatar) |

Limites : pas de compte ni de captures de l'original ; les écrans sont déduits des descriptions publiques (confiance moyenne). `replica/screens/` est vide pour l'instant.

## 3. Boucle centrale
Choisir un template → peindre le monde avec des éléments qui réagissent entre eux (eau + lave = pierre, feu brûle les plantes, etc.) → regarder/déclencher le chaos (explosions, séisme, foudre) → optionnellement transformer le monde en niveau jouable avec un héros → sauvegarder.

## 4. Inventaire des écrans
| ID | écran | accès | but | composants clés | états |
| --- | --- | --- | --- | --- | --- |
| S01 | Menu principal | lancement | accéder aux modes | boutons Nouveau / Mes mondes / Campagne / Réglages | premier lancement |
| S02 | Choix du template | Nouveau | choisir le type de monde | cartes : Bac à sable, Pixel art, Musique, Jeu, Caveman, Avatar, taille de monde | — |
| S03 | Éditeur de monde | template | peindre et simuler | canvas, barre d'outils, élément actif, pause/lecture, zoom/déplacement | vide, en simulation, en pause |
| S04 | Sélecteur d'éléments | S03 | choisir un élément | catégories, grille d'éléments, recherche | catégorie ouverte |
| S05 | Outils de dessin | S03 | pinceau, gomme, remplissage, formes, taille | slider de taille, formes | actif/inactif |
| S06 | Mode jeu | S03 « Jouer » | contrôler un héros | joystick tactile, bouton saut/action, vies, collectibles | en jeu, victoire, défaite |
| S07 | Mes mondes | S01 | gérer les sauvegardes | liste de vignettes, renommer, dupliquer, supprimer, export | vide, rempli |
| S08 | Éditeur de musique | template Musique | composer une mélodie chiptune | grille de notes, instruments, tempo | vide, lecture |
| S09 | Éditeur pixel art | template Pixel art | dessiner avec 100+ couleurs | palette, grille, zoom | — |
| S10 | Campagne | S01 | niveaux scénarisés | liste de niveaux, progression | verrouillé, terminé |
| S11 | Réglages | S01 | vitesse, grille, son, langue | interrupteurs | — |

## 5. Parcours
- **F01 Créer un monde** : S01 → S02 → S03 (3 clics jusqu'à peindre).
- **F02 Expérimenter** : S03 → S04 (choisir élément) → peindre → regarder → déclencher catastrophe. Cas limites : monde plein, performance, élément inconnu.
- **F03 Créer un niveau jouable** : S03 → placer héros, départ, arrivée, pièges → S06 → victoire/défaite → retour S03.
- **F04 Sauvegarder / rouvrir** : S03 → sauvegarde auto → S07 → ouvrir. Cas : stockage plein.
- **F05 Composer** : S02 → S08 → lecture → sauvegarde.
- **F06 Pixel art** : S02 → S09 → sauvegarde → export image.
- **F07 Campagne** : S01 → S10 → niveau → S06.

## 6. Composants
Barre d'outils flottante (pinceau/gomme/seau/forme/pause), sélecteur d'éléments à catégories, curseur de taille, joystick virtuel, modale de confirmation, toast de sauvegarde, vignette de monde, piano-roll chiptune, palette de couleurs.

## 7. Familles d'éléments (cœur, noms génériques)
- **Terre** : sable, terre, pierre, gravier, neige
- **Liquides** : eau, lave, acide, huile, boue
- **Gaz** : vapeur, fumée, gaz inflammable
- **Feu** : feu, braise, glace
- **Vie** : herbe, graine, arbre, algue, humains, animaux (vie ambiante, prédateur/proie)
- **Technologie** : métal, fil, pile, ampoule, résistance, chauffage, refroidisseur, capteur, LED
- **Destruction** : TNT, C4, nitro, météorite, bombe nucléaire
- **Catastrophes** : séisme, foudre, tornade
- **Jeu** : plateformes, pointes, portails, ennemis, collectibles, héros (guerrier, volant, tireur)
- Interactions déduites (confiance moyenne) : eau éteint le feu, lave + eau = pierre, feu brûle plantes/bois, acide ronge métal/pierre, électricité circule dans le métal et allume ampoules, explosifs détruisent par rayon.

## 8. Modèle de données inféré
- **World** : id, nom, largeur, hauteur, template, grille d'éléments (tableau typé), entités, créé/modifié, vignette. *Confiance haute.*
- **Element** : id, nom, catégorie, couleur(s), état (solide/poudre/liquide/gaz), densité, inflammabilité, conductivité, règles d'interaction. *Confiance moyenne (règles devinées).*
- **Entity** : type (humain, animal, héros, ennemi), x, y, vitesse, état. *Moyenne.*
- **Level** : world_id, départ, arrivée, collectibles, règles de victoire. *Moyenne.*
- **Song** : id, tempo, pistes de notes. *Moyenne.*
- **Settings** : vitesse de simulation, son, langue. *Haute.*
- **Progress** : niveaux terminés. *Moyenne.*

## 9. Ce qui ne se clone pas (skip)
Galerie en ligne et notation sociale (réseau et communauté) ; boutique, abonnement Premium, monnaie (Mana) ; contenus sous licence (packs de films, personnages tiers) ; assets, sons et musiques de Pixowl ; défis quotidiens issus des joueurs ; Game Center.

## 10. Dimensionnement
- Écrans : 11. Parcours : 7. Entités : 7.
- **Parties difficiles** : (1) performance de la simulation sur grand monde (automate cellulaire sur tableau typé, canvas), (2) cohérence des interactions entre ~100 éléments, (3) physique plateformer des héros par-dessus la grille, (4) éditeur de musique.
- **Taille** : cœur (S01–S05, S07, S11) = **M** ; complet (jeu, musique, pixel art, campagne) = **L**.
- **Prochaine étape** : `/replica-architect`.
