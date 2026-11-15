// Stockage local : IndexedDB. Aucun réseau.
const DB_NAME = 'bacasable';
let dbp = null;

function open() {
  if (dbp) return dbp;
  dbp = new Promise((res, rej) => {
    const r = indexedDB.open(DB_NAME, 1);
    r.onupgradeneeded = () => {
      const db = r.result;
      db.createObjectStore('meta', { keyPath: 'id' });
      db.createObjectStore('data', { keyPath: 'id' });
    };
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
  return dbp;
}

function tx(stores, mode, fn) {
  return open().then((db) => new Promise((res, rej) => {
    const t = db.transaction(stores, mode);
    let out;
    t.oncomplete = () => res(out);
    t.onerror = () => rej(t.error);
    t.onabort = () => rej(t.error);
    out = fn(t);
  }));
}

const reqP = (r) => new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });

export function newId() {
  return 'w' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

export async function saveWorld(meta, cells, aux) {
  await tx(['meta', 'data'], 'readwrite', (t) => {
    t.objectStore('meta').put(meta);
    t.objectStore('data').put({ id: meta.id, cells, aux });
  });
}

export async function loadWorld(id) {
  const db = await open();
  const t = db.transaction(['meta', 'data'], 'readonly');
  const [meta, data] = await Promise.all([reqP(t.objectStore('meta').get(id)), reqP(t.objectStore('data').get(id))]);
  return meta && data ? { meta, data } : null;
}

export async function listWorlds() {
  const db = await open();
  const all = await reqP(db.transaction('meta', 'readonly').objectStore('meta').getAll());
  return all.sort((a, b) => b.updated - a.updated);
}

export async function deleteWorld(id) {
  await tx(['meta', 'data'], 'readwrite', (t) => { t.objectStore('meta').delete(id); t.objectStore('data').delete(id); });
}

export async function wipeAll() {
  await tx(['meta', 'data'], 'readwrite', (t) => { t.objectStore('meta').clear(); t.objectStore('data').clear(); });
}

// ---- Export / import (fichier JSON)
function toB64(u8) {
  let s = '';
  for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
  return btoa(s);
}
function fromB64(b64) {
  const s = atob(b64);
  const u8 = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) u8[i] = s.charCodeAt(i);
  return u8;
}

export function exportBlob(meta, cells, aux) {
  const json = JSON.stringify({ format: 'bacasable', v: 1, name: meta.name, w: meta.w, h: meta.h, cells: toB64(cells), aux: toB64(aux) });
  return new Blob([json], { type: 'application/json' });
}

export async function parseImport(file) {
  const o = JSON.parse(await file.text());
  if (o.format !== 'bacasable' || !o.w || !o.h) throw new Error('Fichier non reconnu');
  const cells = fromB64(o.cells), aux = fromB64(o.aux);
  if (cells.length !== o.w * o.h || aux.length !== cells.length) throw new Error('Fichier corrompu');
  return { name: String(o.name || 'Monde importé').slice(0, 40), w: o.w, h: o.h, cells, aux };
}
