import { World, generateTemplate } from './engine.js';
import { ELEMENTS, ID, CATS, SPECIALS, buildPalette, ANIM, STARTERS, RECIPES, recipeFor, ALL_KEYS, nameOf, colorsOf } from './elements.js';
import * as store from './store.js';

const VERSION = '0.3.0';
const $ = (s, r = document) => r.querySelector(s);
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };

// ---------- Réglages
const SPEEDS = [0.5, 1, 2, 4];
const SPEED_LABELS = ['×½', '×1', '×2', '×4'];
const settings = Object.assign({ speed: 1 }, JSON.parse(localStorage.getItem('bacasable.settings') || '{}'));
const saveSettings = () => localStorage.setItem('bacasable.settings', JSON.stringify(settings));

// ---------- Navigation
const views = ['menu', 'templates', 'worlds', 'settings', 'editor'];
let currentView = 'menu';
function show(name) {
  currentView = name;
  views.forEach((v) => $('#v-' + v).classList.toggle('hidden', v !== name));
  if (name === 'menu') updateDiscCount();
  if (name === 'worlds') renderWorlds();
  if (name === 'settings') renderSettings();
  if (name === 'templates') renderTemplates();
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-go]');
  if (b) show(b.dataset.go);
});

// ---------- Fenêtres
const modal = $('#modal'), sheet = $('#sheet');
function closeModal() { modal.classList.add('hidden'); sheet.innerHTML = ''; }
modal.addEventListener('pointerdown', (e) => { if (e.target === modal && modal._cancel) modal._cancel(); });
function openSheet(build) {
  return new Promise((resolve) => {
    sheet.innerHTML = '';
    const done = (v) => { closeModal(); resolve(v); };
    modal._cancel = () => done(null);
    build(sheet, done);
    modal.classList.remove('hidden');
  });
}
function askText(title, value = '') {
  return openSheet((s, done) => {
    s.append(el('h4', '', title));
    const inp = el('input'); inp.type = 'text'; inp.value = value; inp.maxLength = 40; s.append(inp);
    const row = el('div', 'row');
    const no = el('button', '', 'Annuler'); no.onclick = () => done(null);
    const ok = el('button', 'primary', 'OK'); ok.onclick = () => done(inp.value.trim() || null);
    row.append(no, ok); s.append(row);
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') ok.click(); });
    setTimeout(() => { inp.focus(); inp.select(); }, 50);
  });
}
function askConfirm(msg, okLabel = 'Confirmer') {
  return openSheet((s, done) => {
    s.append(el('h4', '', msg));
    const row = el('div', 'row');
    const no = el('button', '', 'Annuler'); no.onclick = () => done(false);
    const ok = el('button', 'primary', okLabel); ok.onclick = () => done(true);
    row.append(no, ok); s.append(row);
  }).then((v) => !!v);
}
function actionSheet(title, actions) {
  return openSheet((s, done) => {
    s.append(el('h4', '', title));
    actions.forEach((a) => {
      const b = el('button', a.danger ? 'danger' : '', a.label);
      b.onclick = () => done(a.id);
      s.append(b);
    });
    const c = el('button', '', 'Fermer'); c.onclick = () => done(null); s.append(c);
  });
}
let toastT;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.remove('hidden');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.add('hidden'), 1800);
}

// ---------- S02 Modèles
const TEMPLATES = [
  { key: 'vide', name: 'Bac à sable vide', desc: 'Page blanche', bg: 'linear-gradient(#10141c,#10141c)' },
  { key: 'prairie', name: 'Prairie', desc: 'Herbe, terre et un lac', bg: 'linear-gradient(#10141c 50%,#3f9a3b 50%,#3f9a3b 60%,#7a5230 60%)' },
  { key: 'volcan', name: 'Volcan', desc: 'Montagne et lave', bg: 'linear-gradient(#10141c 40%,#6b6f77 40%,#ff6a00 45%,#6b6f77 55%)' },
  { key: 'desert', name: 'Désert', desc: 'Dunes de sable', bg: 'linear-gradient(#10141c 55%,#e2c275 55%,#6b6f77 85%)' },
  { key: 'ocean', name: 'Océan', desc: 'Eau et fond sableux', bg: 'linear-gradient(#10141c 35%,#2f6fd0 35%,#2f6fd0 80%,#e2c275 80%)' },
  { key: 'pixel', name: 'Pixel art', desc: 'Bientôt', off: true, bg: 'linear-gradient(90deg,#ff4fa3,#ffb02e,#3f9a3b,#2f6fd0)' },
  { key: 'musique', name: 'Musique', desc: 'Bientôt', off: true, bg: 'repeating-linear-gradient(#10141c 0 8px,#2a3342 8px 10px)' },
  { key: 'jeu', name: 'Jeu', desc: 'Bientôt', off: true, bg: 'linear-gradient(#10141c 70%,#8a5a2b 70%)' },
];
const SIZES = [
  { key: 's', name: 'Petit', w: 160, h: 120 },
  { key: 'm', name: 'Moyen', w: 256, h: 192 },
  { key: 'l', name: 'Grand', w: 400, h: 300 },
];
let pickTpl = 'prairie', pickSize = 'm';
function renderTemplates() {
  const box = $('#tpl-cards'); box.innerHTML = '';
  TEMPLATES.forEach((t) => {
    const c = el('button', 'card' + (t.key === pickTpl ? ' sel' : '') + (t.off ? ' off' : ''));
    c.innerHTML = `<div class="pv" style="background:${t.bg}"></div><b>${t.name}</b><small>${t.desc}</small>`;
    c.onclick = () => { if (t.off) { toast('Bientôt disponible'); return; } pickTpl = t.key; renderTemplates(); };
    box.append(c);
  });
  const seg = $('#size-seg'); seg.innerHTML = '';
  SIZES.forEach((s) => {
    const b = el('button', s.key === pickSize ? 'on' : '', `${s.name} · ${s.w}×${s.h}`);
    b.onclick = () => { pickSize = s.key; renderTemplates(); };
    seg.append(b);
  });
}
$('#tpl-create').onclick = async () => {
  const sz = SIZES.find((s) => s.key === pickSize);
  const wd = generateTemplate(pickTpl, sz.w, sz.h);
  const list = (await store.listWorlds()).filter((m) => m.id !== 'decouverte');
  const meta = { id: store.newId(), name: 'Monde ' + (list.length + 1), w: sz.w, h: sz.h, template: pickTpl, created: Date.now(), updated: Date.now(), thumb: '' };
  await enterEditor(meta, wd);
};

// ---------- S07 Mes mondes
async function renderWorlds() {
  const list = (await store.listWorlds()).filter((m) => m.id !== 'decouverte');
  const box = $('#world-list'); box.innerHTML = '';
  $('#worlds-empty').classList.toggle('hidden', list.length > 0);
  list.forEach((m) => {
    const c = el('div', 'card');
    c.innerHTML = `<img alt="" src="${m.thumb || ''}"><b></b><small>${m.w}×${m.h} · ${new Date(m.updated).toLocaleDateString('fr-FR')}</small>`;
    $('b', c).textContent = m.name;
    const more = el('button', 'more small', '⋯');
    more.onclick = (e) => { e.stopPropagation(); worldMenu(m); };
    c.append(more);
    c.onclick = () => openWorld(m.id);
    box.append(c);
  });
}
async function openWorld(id) {
  const r = await store.loadWorld(id);
  if (!r) { toast('Monde introuvable'); return; }
  const wd = new World(r.meta.w, r.meta.h, new Uint8Array(r.data.cells), new Uint8Array(r.data.aux));
  await enterEditor(r.meta, wd);
}
async function worldMenu(m) {
  const a = await actionSheet(m.name, [
    { id: 'open', label: 'Ouvrir' }, { id: 'rename', label: 'Renommer' }, { id: 'dup', label: 'Dupliquer' },
    { id: 'export', label: 'Exporter (fichier)' }, { id: 'del', label: 'Supprimer', danger: true },
  ]);
  if (!a) return;
  if (a === 'open') return openWorld(m.id);
  const r = await store.loadWorld(m.id);
  if (!r) return;
  if (a === 'rename') {
    const n = await askText('Nouveau nom', m.name);
    if (n) { await store.saveWorld({ ...r.meta, name: n }, r.data.cells, r.data.aux); renderWorlds(); }
  } else if (a === 'dup') {
    await store.saveWorld({ ...r.meta, id: store.newId(), name: m.name + ' (copie)', updated: Date.now() }, r.data.cells, r.data.aux);
    renderWorlds(); toast('Monde dupliqué');
  } else if (a === 'export') {
    downloadBlob(store.exportBlob(r.meta, new Uint8Array(r.data.cells), new Uint8Array(r.data.aux)), m.name.replace(/[^\w\-]+/g, '_') + '.bacasable');
  } else if (a === 'del') {
    if (await askConfirm('Supprimer « ' + m.name + ' » ?', 'Supprimer')) { await store.deleteWorld(m.id); renderWorlds(); }
  }
}
function downloadBlob(blob, name) {
  const a = el('a'); a.href = URL.createObjectURL(blob); a.download = name;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
$('#btn-import').onclick = () => $('#file-import').click();
$('#file-import').onchange = async (e) => {
  const f = e.target.files[0]; e.target.value = '';
  if (!f) return;
  try {
    const o = await store.parseImport(f);
    await store.saveWorld({ id: store.newId(), name: o.name, w: o.w, h: o.h, template: 'import', created: Date.now(), updated: Date.now(), thumb: '' }, o.cells, o.aux);
    renderWorlds(); toast('Monde importé');
  } catch (err) { toast(err.message || 'Import impossible'); }
};

// ---------- S11 Réglages
function renderSettings() {
  const seg = $('#speed-seg'); seg.innerHTML = '';
  SPEEDS.forEach((s, i) => {
    const b = el('button', settings.speed === s ? 'on' : '', SPEED_LABELS[i]);
    b.onclick = () => { settings.speed = s; saveSettings(); renderSettings(); };
    seg.append(b);
  });
  $('#ver').textContent = 'BacASable v' + VERSION + ' · Tous droits réservés';
}
$('#btn-reset-disc').onclick = async () => {
  if (await askConfirm('Réinitialiser le Mode Découverte ? Ta progression et son monde seront effacés.', 'Réinitialiser')) {
    found = new Set(STARTERS); recipesFound = new Set(); saveDiscovery();
    await store.deleteWorld('decouverte'); toast('Mode Découverte réinitialisé'); updateDiscCount();
  }
};
$('#btn-wipe').onclick = async () => {
  if (await askConfirm('Effacer tous les mondes ? Cette action est définitive.', 'Tout effacer')) { await store.wipeAll(); toast('Mondes effacés'); }
};

// ---------- Éditeur
const stage = $('#stage'), worldEl = $('#world'), cv = $('#cv'), ov = $('#ov'), flash = $('#flash');
const pal = buildPalette();
let world = null, meta = null, ctx = null, octx = null, img = null, buf32 = null, hash = null;
let view = { s: 1, tx: 0, ty: 0, fit: 1 };
let tool = 'pinceau', sel = ID.sable, brushR = 3, paused = false, speedIdx = 1;
let dirty = false, lastSave = 0;

// ---------- Mode Découverte
const TOTAL = ALL_KEYS.length;
let discovery = false, scanN = 0;
let found = new Set(STARTERS), recipesFound = new Set();
try {
  const d = JSON.parse(localStorage.getItem('bacasable.discovery') || 'null');
  if (d && Array.isArray(d.found)) { found = new Set([...STARTERS, ...d.found.filter((k) => ALL_KEYS.includes(k))]); recipesFound = new Set(d.recipes || []); }
} catch (e) { /* données illisibles : on repart des éléments de départ */ }
const saveDiscovery = () => localStorage.setItem('bacasable.discovery', JSON.stringify({ found: [...found], recipes: [...recipesFound] }));
function updateDiscCount() { $('#disc-count').textContent = `${found.size} / ${TOTAL} éléments découverts`; }
function updateTitle() { $('#ed-title').textContent = discovery ? `Découverte · ${found.size}/${TOTAL}` : meta.name; }
function unlock(key) {
  if (found.has(key)) return;
  found.add(key); saveDiscovery();
  toast('Découverte : ' + nameOf(key) + ' !');
  if (world) { updateTitle(); buildDock(); }
}
function scanDiscovery() {
  const seen = new Uint8Array(ELEMENTS.length), c = world.cells;
  for (let i = 0; i < c.length; i++) seen[c[i]] = 1;
  for (let id = 1; id < seen.length; id++) {
    const k = ELEMENTS[id].key;
    if (seen[id] && k !== 'mur' && !found.has(k)) unlock(k); // apparu par réaction dans le monde
  }
}
async function openDiscovery() {
  const r = await store.loadWorld('decouverte');
  if (r) { await enterEditor(r.meta, new World(r.meta.w, r.meta.h, new Uint8Array(r.data.cells), new Uint8Array(r.data.aux))); return; }
  const wd = new World(256, 192);
  wd.rect(0, 188, 255, 191, ID.mur);
  await enterEditor({ id: 'decouverte', name: 'Mode Découverte', w: 256, h: 192, template: 'decouverte', created: Date.now(), updated: Date.now(), thumb: '' }, wd);
  toast('Mélange des éléments pour en découvrir d\'autres');
}
$('#btn-discovery').onclick = openDiscovery;

function openFusion() {
  let a = null, b = null;
  openSheet((s, done) => {
    s.append(el('h4', '', '⚗️ Table de fusion'));
    const slots = el('div', 'slots');
    const sa = el('button', 'slot'), sb = el('button', 'slot'), plus = el('span', '', '+');
    slots.append(sa, plus, sb); s.append(slots);
    const msg = el('div', 'fmsg', 'Choisis deux éléments');
    const grid = el('div', 'fgrid');
    const rec = el('div', 'recipes');
    const fuse = el('button', 'primary', 'Fusionner');
    const close = el('button', '', 'Fermer');
    const slotHtml = (k) => (k ? `<div class="sw" style="width:40px;height:22px;border-radius:6px;background:linear-gradient(135deg,${colorsOf(k)[0]},${colorsOf(k)[1] || colorsOf(k)[0]})"></div>${nameOf(k)}` : '?');
    const refresh = () => {
      sa.innerHTML = slotHtml(a); sb.innerHTML = slotHtml(b);
      grid.innerHTML = '';
      ALL_KEYS.filter((k) => found.has(k)).forEach((k) => {
        const bt = el('button', 'el');
        bt.innerHTML = `<div class="sw" style="background:linear-gradient(135deg,${colorsOf(k)[0]},${colorsOf(k)[1] || colorsOf(k)[0]})"></div>${nameOf(k)}`;
        bt.onclick = () => { if (!a) a = k; else if (!b) b = k; else { a = k; b = null; } msg.textContent = ''; refresh(); };
        grid.append(bt);
      });
      const lines = [...recipesFound].map((i) => RECIPES[i]).filter(Boolean).map(([x, y, r]) => `${nameOf(x)} + ${nameOf(y)} → ${nameOf(r)}`);
      rec.textContent = lines.length ? 'Recettes trouvées : ' + lines.join(' · ') : '';
    };
    sa.onclick = () => { a = null; refresh(); };
    sb.onclick = () => { b = null; refresh(); };
    fuse.onclick = () => {
      if (!a || !b) { msg.textContent = 'Choisis deux éléments'; return; }
      const i = recipeFor(a, b);
      if (i < 0) { msg.textContent = 'Rien ne se passe…'; return; }
      const res = RECIPES[i][2];
      recipesFound.add(i); saveDiscovery();
      if (found.has(res)) msg.textContent = nameOf(res) + ' : déjà découvert';
      else { unlock(res); msg.textContent = 'Nouveau ! ' + nameOf(res); }
      a = null; b = null; refresh();
    };
    close.onclick = () => done(null);
    s.append(msg, grid, rec, fuse, close);
    refresh();
  });
}


const TOOLS = [
  ['pinceau', '✏️ Pinceau'], ['gomme', '🧽 Gomme'], ['seau', '🪣 Seau'], ['ligne', '╱ Ligne'], ['rect', '▭ Rect.'], ['main', '✋ Déplacer'],
];
function buildDock() {
  const tools = $('#tools'); tools.innerHTML = '';
  TOOLS.forEach(([k, label]) => {
    const b = el('button', k === tool ? 'on' : '', label);
    b.dataset.tool = k;
    b.onclick = () => { tool = k; buildDock(); };
    tools.append(b);
  });
  if (discovery) {
    const fb = el('button', '', '⚗️ Fusion');
    fb.onclick = openFusion;
    tools.append(fb);
  }
  const size = el('label', 'size', 'Taille');
  const r = el('input'); r.type = 'range'; r.min = 1; r.max = 14; r.value = brushR;
  r.oninput = () => { brushR = +r.value; };
  size.append(r); tools.append(size);

  const cats = $('#cats'); cats.innerHTML = '';
  CATS.forEach((c) => {
    const b = el('button', c.key === catKey ? 'on' : '', c.name);
    b.onclick = () => { catKey = c.key; buildDock(); };
    cats.append(b);
  });
  const elems = $('#elems'); elems.innerHTML = '';
  const cat = CATS.find((c) => c.key === catKey);
  cat.items.forEach((key) => {
    const sp = SPECIALS[key];
    const def = sp || ELEMENTS[ID[key]];
    const on = sp ? sel === key : sel === ID[key];
    const locked = discovery && !found.has(key);
    const b = el('button', 'el' + (on ? ' on' : '') + (locked ? ' locked' : ''));
    if (locked) {
      b.innerHTML = '<div class="sw"></div>???';
      b.onclick = () => toast('Pas encore découvert');
      elems.append(b);
      return;
    }
    b.innerHTML = `<div class="sw" style="background:linear-gradient(135deg,${def.colors[0]},${def.colors[1] || def.colors[0]})"></div>${def.name}`;
    b.onclick = () => { sel = sp ? key : ID[key]; if (tool === 'gomme' || tool === 'main') tool = 'pinceau'; buildDock(); };
    elems.append(b);
  });
}
let catKey = 'materiaux';

function applyView() { worldEl.style.transform = `translate(${view.tx}px,${view.ty}px) scale(${view.s})`; }
function fitView() {
  if (!world) return;
  const r = stage.getBoundingClientRect();
  const s = Math.min(r.width / world.w, r.height / world.h);
  view.s = s; view.fit = s; view.tx = (r.width - world.w * s) / 2; view.ty = (r.height - world.h * s) / 2;
  applyView();
}
window.addEventListener('resize', () => { if (currentView === 'editor') fitView(); });

async function enterEditor(m, wd) {
  meta = m; world = wd; discovery = m.id === 'decouverte';
  if (discovery && typeof sel === 'number' && !found.has(ELEMENTS[sel].key)) sel = ID.terre;
  speedIdx = Math.max(0, SPEEDS.indexOf(settings.speed)); if (speedIdx < 0) speedIdx = 1;
  paused = false;
  cv.width = ov.width = world.w; cv.height = ov.height = world.h;
  cv.style.width = ov.style.width = world.w + 'px'; cv.style.height = ov.style.height = world.h + 'px';
  worldEl.style.width = world.w + 'px'; worldEl.style.height = world.h + 'px';
  ctx = cv.getContext('2d'); octx = ov.getContext('2d');
  img = ctx.createImageData(world.w, world.h); buf32 = new Uint32Array(img.data.buffer);
  hash = new Uint8Array(world.w * world.h); for (let i = 0; i < hash.length; i++) hash[i] = (Math.random() * 256) | 0;
  updateTitle();
  $('#ed-pause').textContent = '❚❚'; $('#ed-speed').textContent = SPEED_LABELS[speedIdx];
  show('editor'); buildDock();
  requestAnimationFrame(() => { fitView(); render(); });
  dirty = true; lastSave = performance.now();
  await persist();
}

function makeThumb() {
  const t = document.createElement('canvas'); t.width = 160; t.height = Math.round(160 * world.h / world.w);
  const c = t.getContext('2d'); c.imageSmoothingEnabled = false; c.drawImage(cv, 0, 0, t.width, t.height);
  return t.toDataURL('image/jpeg', 0.7);
}
async function persist() {
  if (!world || !meta) return;
  meta.updated = Date.now(); meta.thumb = makeThumb();
  try { await store.saveWorld(meta, world.cells.slice(), world.aux.slice()); dirty = false; lastSave = performance.now(); }
  catch (e) { toast('Sauvegarde impossible (stockage plein ?)'); }
}
async function leaveEditor() {
  await persist();
  world = null; meta = null; discovery = false;
  show('menu');
}
$('#ed-back').onclick = leaveEditor;
document.addEventListener('visibilitychange', () => { if (document.hidden && world) persist(); });
window.addEventListener('pagehide', () => { if (world) persist(); });

$('#ed-title').onclick = async () => {
  if (discovery) return;
  const n = await askText('Nom du monde', meta.name);
  if (n) { meta.name = n; $('#ed-title').textContent = n; dirty = true; }
};
$('#ed-pause').onclick = () => { paused = !paused; $('#ed-pause').textContent = paused ? '▶' : '❚❚'; };
$('#ed-speed').onclick = () => { speedIdx = (speedIdx + 1) % SPEEDS.length; $('#ed-speed').textContent = SPEED_LABELS[speedIdx]; };
$('#ed-clear').onclick = async () => { if (await askConfirm('Vider tout le monde ?', 'Vider')) { world.clear(); dirty = true; } };

// ---- Gestes : 1 doigt = dessiner, 2 doigts = déplacer / zoomer
const ptrs = new Map();
let gesture = null, draw = null;
const toGrid = (cx, cy) => {
  const r = stage.getBoundingClientRect();
  return { x: Math.floor((cx - r.left - view.tx) / view.s), y: Math.floor((cy - r.top - view.ty) / view.s) };
};
const cur = () => (tool === 'gomme' ? 0 : typeof sel === 'number' ? sel : null);
const sprayFor = (id) => id !== 0 && id !== null && ELEMENTS[id].kind !== 4;

stage.addEventListener('pointerdown', (e) => {
  if (!world) return;
  stage.setPointerCapture(e.pointerId);
  ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (ptrs.size >= 2) { startGesture(); draw = null; clearOverlay(); return; }
  const g = toGrid(e.clientX, e.clientY);
  if (tool === 'main') { draw = { pan: true, sx: e.clientX, sy: e.clientY, tx: view.tx, ty: view.ty }; return; }
  if (typeof sel === 'string' && tool !== 'gomme') { trigger(sel, g); return; }
  const id = cur();
  if (tool === 'seau') { world.fill(g.x, g.y, id); dirty = true; return; }
  draw = { start: g, last: g, at: g, id };
  if (tool === 'pinceau' || tool === 'gomme') { world.brush(g.x, g.y, brushR, id, sprayFor(id)); dirty = true; }
});
stage.addEventListener('pointermove', (e) => {
  const p = ptrs.get(e.pointerId); if (!p) return;
  p.x = e.clientX; p.y = e.clientY;
  if (gesture && ptrs.size >= 2) { updateGesture(); return; }
  if (!draw) return;
  if (draw.pan) { view.tx = draw.tx + e.clientX - draw.sx; view.ty = draw.ty + e.clientY - draw.sy; applyView(); return; }
  const g = toGrid(e.clientX, e.clientY);
  draw.at = g;
  if (tool === 'pinceau' || tool === 'gomme') { world.line(draw.last.x, draw.last.y, g.x, g.y, brushR, draw.id, sprayFor(draw.id)); draw.last = g; dirty = true; }
  else if (tool === 'ligne' || tool === 'rect') previewShape();
});
const endPtr = (e) => {
  if (!ptrs.has(e.pointerId)) return;
  ptrs.delete(e.pointerId);
  if (ptrs.size < 2) gesture = null;
  if (draw && !draw.pan && (tool === 'ligne' || tool === 'rect') && ptrs.size === 0) {
    if (tool === 'ligne') world.line(draw.start.x, draw.start.y, draw.at.x, draw.at.y, brushR, draw.id, false);
    else world.rect(draw.start.x, draw.start.y, draw.at.x, draw.at.y, draw.id);
    dirty = true;
  }
  clearOverlay();
  if (ptrs.size === 0) draw = null;
};
stage.addEventListener('pointerup', endPtr);
stage.addEventListener('pointercancel', endPtr);
stage.addEventListener('wheel', (e) => {
  e.preventDefault();
  const r = stage.getBoundingClientRect();
  zoomAt(e.clientX - r.left, e.clientY - r.top, view.s * (e.deltaY < 0 ? 1.15 : 1 / 1.15));
}, { passive: false });

function zoomAt(px, py, ns) {
  ns = Math.max(view.fit * 0.8, Math.min(40, ns));
  const wx = (px - view.tx) / view.s, wy = (py - view.ty) / view.s;
  view.s = ns; view.tx = px - wx * ns; view.ty = py - wy * ns; applyView();
}
function startGesture() {
  const [a, b] = [...ptrs.values()];
  const r = stage.getBoundingClientRect();
  gesture = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, cx: (a.x + b.x) / 2 - r.left, cy: (a.y + b.y) / 2 - r.top, v: { ...view } };
}
function updateGesture() {
  const [a, b] = [...ptrs.values()];
  const r = stage.getBoundingClientRect();
  const d = Math.hypot(a.x - b.x, a.y - b.y) || 1;
  const cx = (a.x + b.x) / 2 - r.left, cy = (a.y + b.y) / 2 - r.top;
  const ns = Math.max(view.fit * 0.8, Math.min(40, gesture.v.s * d / gesture.d));
  const wx = (gesture.cx - gesture.v.tx) / gesture.v.s, wy = (gesture.cy - gesture.v.ty) / gesture.v.s;
  view.s = ns; view.tx = cx - wx * ns; view.ty = cy - wy * ns; applyView();
}

function trigger(kind, g) {
  dirty = true;
  if (kind === 'bombe') world.explode(g.x, g.y, 14);
  else if (kind === 'foudre') { world.lightning(g.x); flash.classList.remove('on'); void flash.offsetWidth; flash.classList.add('on'); }
  else if (kind === 'seisme') world.quake = 120;
}

function clearOverlay() { if (octx) octx.clearRect(0, 0, ov.width, ov.height); }
function previewShape() {
  clearOverlay();
  octx.fillStyle = 'rgba(255,255,255,.55)';
  const { start: s, at: a } = draw;
  if (tool === 'rect') octx.fillRect(Math.min(s.x, a.x), Math.min(s.y, a.y), Math.abs(a.x - s.x) + 1, Math.abs(a.y - s.y) + 1);
  else {
    octx.strokeStyle = 'rgba(255,255,255,.7)'; octx.lineWidth = Math.max(1, brushR * 2); octx.lineCap = 'round';
    octx.beginPath(); octx.moveTo(s.x + 0.5, s.y + 0.5); octx.lineTo(a.x + 0.5, a.y + 0.5); octx.stroke();
  }
}

// ---- Rendu et boucle
function render() {
  const { cells } = world, n = cells.length;
  const bg = pal[0];
  for (let i = 0; i < n; i++) {
    const id = cells[i];
    buf32[i] = id === 0 ? bg : pal[id * 16 + (ANIM[id] ? (Math.random() * 16) | 0 : hash[i] & 15)];
  }
  ctx.putImageData(img, 0, 0);
}

let lastT = 0, acc = 0;
function frame(t) {
  requestAnimationFrame(frame);
  const dt = Math.min(50, t - lastT || 16); lastT = t;
  if (!world || currentView !== 'editor') return;
  // Peinture continue : on maintient le geste pour déverser l'élément.
  if (draw && !draw.pan && (tool === 'pinceau' || tool === 'gomme') && ptrs.size === 1) {
    world.brush(draw.at.x, draw.at.y, brushR, draw.id, sprayFor(draw.id));
    dirty = true;
  }
  if (!paused) {
    acc += SPEEDS[speedIdx] * dt * 0.06;
    let n = 0;
    while (acc >= 1 && n < 6) { world.step(); acc -= 1; n++; }
    if (acc > 6) acc = 0;
  }
  if (discovery && ++scanN % 12 === 0) scanDiscovery();
  stage.classList.toggle('quake', world.quake > 0);
  render();
  if (dirty && performance.now() - lastSave > 20000) persist();
}
requestAnimationFrame(frame);

// ---------- Démarrage
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
show('menu');
