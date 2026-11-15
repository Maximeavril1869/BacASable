// Définition des éléments de BacASable (noms et couleurs originaux, génériques).
export const K = { EMPTY: 0, POWDER: 1, LIQUID: 2, GAS: 3, SOLID: 4 };

// L'index dans ce tableau est l'identifiant de l'élément dans la grille.
export const ELEMENTS = [
  { key: 'vide', name: 'Vide', kind: K.EMPTY, dens: 0, colors: ['#10141c'] },
  { key: 'sable', name: 'Sable', kind: K.POWDER, dens: 5, slide: 1, colors: ['#e2c275', '#d9b865', '#ebce85', '#d0ad5c'] },
  { key: 'terre', name: 'Terre', kind: K.POWDER, dens: 4.8, slide: 0.3, colors: ['#7a5230', '#6e4a2b', '#85593a', '#664425'] },
  { key: 'gravier', name: 'Gravier', kind: K.POWDER, dens: 5.5, slide: 0.7, colors: ['#8c8c8c', '#7a7a7a', '#9a9a96', '#6f6f6f'] },
  { key: 'neige', name: 'Neige', kind: K.POWDER, dens: 2.8, slide: 0.5, colors: ['#f2f6fb', '#e6edf5', '#ffffff', '#dce6f0'] },
  { key: 'cendre', name: 'Cendre', kind: K.POWDER, dens: 2.5, slide: 0.8, colors: ['#5b5b5e', '#4c4c4f', '#6a6a6d', '#424245'] },
  { key: 'graine', name: 'Graine', kind: K.POWDER, dens: 2.9, slide: 0.8, colors: ['#8aa63a', '#7a9632', '#9bb544', '#6e8a2c'] },
  { key: 'pierre', name: 'Pierre', kind: K.SOLID, dens: 9, colors: ['#6b6f77', '#60646c', '#767a82', '#585c63'] },
  { key: 'bois', name: 'Bois', kind: K.SOLID, dens: 9, colors: ['#8a5a2b', '#7b4f25', '#98652f', '#6c4420'] },
  { key: 'metal', name: 'Métal', kind: K.SOLID, dens: 9, colors: ['#aeb8c4', '#9ca7b4', '#bcc6d1', '#8d98a5'] },
  { key: 'mur', name: 'Mur', kind: K.SOLID, dens: 9, colors: ['#2b2438', '#332b44', '#251f31', '#3a3150'] },
  { key: 'glace', name: 'Glace', kind: K.SOLID, dens: 9, colors: ['#aee3f5', '#9bd8ee', '#c2eef9', '#8fd0e8'] },
  { key: 'herbe', name: 'Herbe', kind: K.SOLID, dens: 9, colors: ['#3f9a3b', '#368b33', '#49aa45', '#2f7d2d'] },
  { key: 'eau', name: 'Eau', kind: K.LIQUID, dens: 3, spread: 4, colors: ['#2f6fd0', '#2a65c2', '#3b7ee0', '#2459b3'] },
  { key: 'huile', name: 'Huile', kind: K.LIQUID, dens: 2, spread: 3, colors: ['#6b5a1f', '#5d4e19', '#7a6827', '#50430f'] },
  { key: 'lave', name: 'Lave', kind: K.LIQUID, dens: 6, spread: 1, move: 0.3, anim: true, colors: ['#ff6a00', '#ff8a1f', '#e24a00', '#ffb03a'] },
  { key: 'acide', name: 'Acide', kind: K.LIQUID, dens: 3.5, spread: 2, move: 0.8, anim: true, colors: ['#8aff3a', '#6fe62a', '#a6ff5c', '#58cc20'] },
  { key: 'nitro', name: 'Nitro', kind: K.LIQUID, dens: 3.2, spread: 3, colors: ['#ff4fa3', '#e8398f', '#ff6fb5', '#cc2a7c'] },
  { key: 'vapeur', name: 'Vapeur', kind: K.GAS, dens: 0.1, colors: ['#dfe6ef', '#cbd5e1', '#eef2f7', '#bac6d4'] },
  { key: 'fumee', name: 'Fumée', kind: K.GAS, dens: 0.1, colors: ['#55565b', '#46474c', '#646569', '#3b3c40'] },
  { key: 'gaz', name: 'Gaz', kind: K.GAS, dens: 0.1, colors: ['#c8e66a', '#b6d457', '#d6f07f', '#a7c44a'] },
  { key: 'feu', name: 'Feu', kind: K.GAS, dens: 0.05, anim: true, colors: ['#ff5a1a', '#ff8c1a', '#ffc233', '#e83b0e'] },
  { key: 'braise', name: 'Braise', kind: K.SOLID, dens: 9, anim: true, colors: ['#ff4a12', '#c8350c', '#ff7a2a', '#8a2208'] },
  { key: 'tnt', name: 'TNT', kind: K.SOLID, dens: 9, colors: ['#d23a3a', '#c02e2e', '#e04a4a', '#a82424'] },
];

export const ID = {};
ELEMENTS.forEach((e, i) => { ID[e.key] = i; });

const N = ELEMENTS.length;
export const KIND = new Uint8Array(N);
export const DENS = new Float32Array(N);
export const SLIDE = new Float32Array(N).fill(1);
export const SPREAD = new Uint8Array(N);
export const MOVE = new Float32Array(N).fill(1);
export const ANIM = new Uint8Array(N);
ELEMENTS.forEach((e, i) => {
  KIND[i] = e.kind;
  DENS[i] = e.dens;
  if (e.slide !== undefined) SLIDE[i] = e.slide;
  if (e.spread !== undefined) SPREAD[i] = e.spread;
  if (e.move !== undefined) MOVE[i] = e.move;
  if (e.anim) ANIM[i] = 1;
});

// Probabilité d'inflammation par contact avec le feu.
export const IGN = new Float32Array(N);
IGN[ID.bois] = 0.08;
IGN[ID.herbe] = 0.2;
IGN[ID.huile] = 0.25;
IGN[ID.gaz] = 0.6;
IGN[ID.graine] = 0.1;

// Éléments dissous par l'acide.
export const DISSOLVES = new Uint8Array(N);
[ID.terre, ID.pierre, ID.metal, ID.bois, ID.herbe, ID.graine, ID.glace, ID.neige, ID.cendre].forEach((id) => { DISSOLVES[id] = 1; });

// Outils spéciaux (déclenchés d'un toucher).
export const SPECIALS = {
  bombe: { name: 'Bombe', colors: ['#ff9a1a', '#2b2438'] },
  foudre: { name: 'Foudre', colors: ['#fff27a', '#7ab8ff'] },
  seisme: { name: 'Séisme', colors: ['#8a5a2b', '#3a3150'] },
};

// Catégories affichées dans le sélecteur.
export const CATS = [
  { key: 'materiaux', name: 'Matériaux', items: ['sable', 'terre', 'gravier', 'pierre', 'bois', 'metal', 'glace', 'neige', 'cendre', 'mur'] },
  { key: 'liquides', name: 'Liquides', items: ['eau', 'huile', 'lave', 'acide'] },
  { key: 'gaz', name: 'Gaz', items: ['vapeur', 'fumee', 'gaz'] },
  { key: 'feu', name: 'Feu', items: ['feu', 'braise'] },
  { key: 'vie', name: 'Vie', items: ['graine', 'herbe'] },
  { key: 'explosifs', name: 'Explosifs', items: ['tnt', 'nitro'] },
  { key: 'catastrophes', name: 'Catastrophes', items: ['bombe', 'foudre', 'seisme'] },
];

function hexToRgb(h) {
  return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
}

// 16 variantes de couleur par élément (légère variation de teinte et de luminosité).
export function buildPalette() {
  const pal = new Uint32Array(N * 16);
  ELEMENTS.forEach((e, id) => {
    for (let v = 0; v < 16; v++) {
      const [r, g, b] = hexToRgb(e.colors[v % e.colors.length]);
      const f = e.kind === K.EMPTY ? 1 : 0.9 + ((v * 7) % 16) / 80;
      const cl = (x) => Math.max(0, Math.min(255, Math.round(x * f)));
      pal[id * 16 + v] = (255 << 24) | (cl(b) << 16) | (cl(g) << 8) | cl(r);
    }
  });
  return pal;
}

// ---- Mode Découverte : éléments de départ et recettes de fusion (recettes originales).
export const STARTERS = ['terre', 'eau', 'feu', 'graine'];

// [élément A, élément B, résultat] ; l'ordre n'a pas d'importance.
export const RECIPES = [
  ['eau', 'feu', 'vapeur'],
  ['terre', 'feu', 'lave'],
  ['lave', 'eau', 'pierre'],
  ['terre', 'graine', 'herbe'],
  ['feu', 'herbe', 'fumee'],
  ['herbe', 'herbe', 'bois'],
  ['bois', 'feu', 'braise'],
  ['braise', 'eau', 'cendre'],
  ['pierre', 'pierre', 'gravier'],
  ['gravier', 'eau', 'sable'],
  ['vapeur', 'pierre', 'glace'],
  ['glace', 'vapeur', 'neige'],
  ['pierre', 'lave', 'metal'],
  ['bois', 'pierre', 'huile'],
  ['huile', 'vapeur', 'gaz'],
  ['fumee', 'eau', 'acide'],
  ['huile', 'acide', 'nitro'],
  ['nitro', 'bois', 'tnt'],
  ['metal', 'pierre', 'mur'],
  ['tnt', 'metal', 'bombe'],
  ['vapeur', 'fumee', 'foudre'],
  ['lave', 'gravier', 'seisme'],
];

export function recipeFor(a, b) {
  return RECIPES.findIndex((r) => (r[0] === a && r[1] === b) || (r[0] === b && r[1] === a));
}

export const ALL_KEYS = [...ELEMENTS.filter((e) => e.key !== 'vide').map((e) => e.key), ...Object.keys(SPECIALS)];
export const nameOf = (key) => (SPECIALS[key] ? SPECIALS[key].name : ELEMENTS[ID[key]].name);
export const colorsOf = (key) => (SPECIALS[key] ? SPECIALS[key].colors : ELEMENTS[ID[key]].colors);
