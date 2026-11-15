import assert from 'node:assert/strict';
import { World, generateTemplate } from '../js/engine.js';
import { ID } from '../js/elements.js';

function run(wd, n) { for (let i = 0; i < n; i++) wd.step(); }
function count(wd, id) { let c = 0; for (const v of wd.cells) if (v === id) c++; return c; }

// Le sable tombe et se pose au fond
{
  const wd = new World(20, 20);
  wd.set(10, 2, ID.sable);
  run(wd, 40);
  assert.equal(wd.get(10, 19), ID.sable, 'sable au fond');
}
// La masse est conservée pour les liquides
{
  const wd = new World(30, 30);
  wd.brush(15, 5, 4, ID.eau, false);
  const before = count(wd, ID.eau);
  run(wd, 200);
  assert.equal(count(wd, ID.eau), before, 'eau conservée');
  assert.equal(wd.get(15, 29), ID.eau, 'eau au fond');
}
// Lave + eau = pierre
{
  const wd = new World(20, 20);
  wd.rect(0, 15, 19, 19, ID.lave);
  wd.rect(0, 10, 19, 14, ID.eau);
  run(wd, 300);
  assert.ok(count(wd, ID.pierre) > 0, 'pierre formée');
}
// Le feu brûle le bois
{
  const wd = new World(20, 20);
  wd.rect(5, 15, 14, 19, ID.bois);
  for (let x = 6; x <= 12; x++) wd.set(x, 14, ID.feu);
  run(wd, 600);
  assert.ok(count(wd, ID.bois) < 50, 'bois entamé');
}
// L'eau éteint le feu
{
  const wd = new World(10, 10);
  wd.rect(0, 7, 9, 9, ID.pierre); wd.rect(2, 6, 8, 6, ID.eau); wd.set(5, 5, ID.feu);
  run(wd, 3);
  assert.equal(count(wd, ID.feu), 0, 'feu éteint');
}
// TNT explose au contact du feu
{
  const wd = new World(40, 40);
  wd.rect(10, 30, 30, 39, ID.terre);
  wd.rect(18, 28, 22, 29, ID.tnt);
  wd.set(20, 27, ID.feu);
  run(wd, 80);
  assert.ok(count(wd, ID.tnt) === 0, 'tnt explosé');
}
// Les modèles se génèrent sans erreur
for (const k of ['vide', 'prairie', 'volcan', 'desert', 'ocean']) {
  const wd = generateTemplate(k, 160, 120);
  run(wd, 20);
}
console.log('Tests moteur : OK');

// Mode Découverte : tout est atteignable depuis les 4 éléments de départ, sans doublon de recette
{
  const { STARTERS, RECIPES, ALL_KEYS, recipeFor } = await import('../js/elements.js');
  const found = new Set(STARTERS);
  let grew = true;
  while (grew) {
    grew = false;
    for (const [a, b, r] of RECIPES) if (found.has(a) && found.has(b) && !found.has(r)) { found.add(r); grew = true; }
  }
  const missing = ALL_KEYS.filter((k) => !found.has(k));
  assert.deepEqual(missing, [], 'éléments inatteignables : ' + missing.join(', '));
  const seen = new Set();
  for (const [a, b] of RECIPES) { const k = [a, b].sort().join('+'); assert.ok(!seen.has(k), 'recette en double ' + k); seen.add(k); }
  assert.ok(recipeFor('feu', 'eau') >= 0 && recipeFor('eau', 'feu') >= 0, 'ordre indifférent');
  console.log('Recettes : OK (' + ALL_KEYS.length + ' éléments atteignables)');
}
