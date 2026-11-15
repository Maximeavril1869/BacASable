// Moteur de simulation : automate cellulaire sur tableaux typés. Aucune dépendance au DOM.
import { ID, K, KIND, DENS, SLIDE, SPREAD, MOVE, IGN, DISSOLVES } from './elements.js';

const DX = [0, 0, -1, 1];
const DY = [-1, 1, 0, 0];
const rnd = Math.random;

export class World {
  constructor(w, h, cells, aux) {
    this.w = w;
    this.h = h;
    this.cells = cells || new Uint8Array(w * h);
    this.aux = aux || new Uint8Array(w * h);
    this.stamp = new Uint8Array(w * h);
    this.tick = 0;
    this.quake = 0;
    this.pending = []; // explosions en chaîne : x, y, rayon
  }

  inb(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h; }

  get(x, y) { return this.inb(x, y) ? this.cells[y * this.w + x] : 255; }

  set(x, y, id) {
    if (!this.inb(x, y)) return;
    const i = y * this.w + x;
    this.cells[i] = id;
    this.aux[i] = initAux(id);
  }

  swap(i, j) {
    const { cells, aux, stamp, tick } = this;
    const c = cells[i]; cells[i] = cells[j]; cells[j] = c;
    const a = aux[i]; aux[i] = aux[j]; aux[j] = a;
    stamp[i] = tick; stamp[j] = tick;
  }

  clear() { this.cells.fill(0); this.aux.fill(0); this.pending.length = 0; this.quake = 0; }

  step() {
    this.tick = (this.tick % 255) + 1;
    const { w, h, cells, stamp, tick } = this;
    if (this.quake > 0) this.doQuake();
    const ltr = (tick & 1) === 0;
    for (let y = h - 1; y >= 0; y--) {
      const row = y * w;
      for (let k = 0; k < w; k++) {
        const x = ltr ? k : w - 1 - k;
        const i = row + x;
        const id = cells[i];
        if (id === 0 || stamp[i] === tick) continue;
        this.update(x, y, i, id);
      }
    }
    this.processPending();
  }

  update(x, y, i, id) {
    if (this.react(x, y, i, id)) return;
    switch (KIND[id]) {
      case K.POWDER: this.powder(x, y, i, id); break;
      case K.LIQUID: this.liquid(x, y, i, id); break;
      case K.GAS: this.gas(x, y, i, id); break;
      default: break;
    }
  }

  // ---- Réactions : renvoie true si la cellule a été consommée ou modifiée.
  react(x, y, i, id) {
    const { w, h, cells, aux, stamp, tick } = this;
    switch (id) {
      case ID.feu: {
        const life = aux[i];
        if (life <= 1) { cells[i] = rnd() < 0.3 ? ID.fumee : 0; aux[i] = 0; stamp[i] = tick; return true; }
        aux[i] = life - 1;
        for (let n = 0; n < 4; n++) {
          const nx = x + DX[n], ny = y + DY[n];
          if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
          const j = ny * w + nx, t = cells[j];
          if (t === ID.eau) {
            cells[i] = 0; aux[i] = 0; stamp[i] = tick;
            if (rnd() < 0.3) { cells[j] = ID.vapeur; aux[j] = 0; stamp[j] = tick; }
            return true;
          }
          if (t === ID.neige || t === ID.glace) { if (rnd() < 0.1) { cells[j] = ID.eau; aux[j] = 0; } continue; }
          if (t === ID.tnt || t === ID.nitro) { this.explodeCell(nx, ny, t); continue; }
          const p = IGN[t];
          if (p > 0 && rnd() < p) this.ignite(j, nx, ny, t);
        }
        return false;
      }
      case ID.braise: {
        const life = aux[i];
        if (life <= 1) { cells[i] = rnd() < 0.6 ? ID.cendre : 0; aux[i] = 0; stamp[i] = tick; return true; }
        aux[i] = life - 1;
        if (rnd() < 0.08 && y > 0 && cells[i - w] === 0) { cells[i - w] = ID.feu; aux[i - w] = 12 + ((rnd() * 8) | 0); stamp[i - w] = tick; }
        for (let n = 0; n < 4; n++) {
          const nx = x + DX[n], ny = y + DY[n];
          if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
          const j = ny * w + nx, t = cells[j];
          if (t === ID.eau) {
            cells[i] = ID.cendre; aux[i] = 0; cells[j] = ID.vapeur; aux[j] = 0; stamp[i] = stamp[j] = tick;
            return true;
          }
          if (t === ID.tnt || t === ID.nitro) { this.explodeCell(nx, ny, t); continue; }
          const p = IGN[t];
          if (p > 0 && rnd() < p * 0.3) this.ignite(j, nx, ny, t);
        }
        return false;
      }
      case ID.lave: {
        if (rnd() >= 0.35) return false;
        for (let n = 0; n < 4; n++) {
          const nx = x + DX[n], ny = y + DY[n];
          if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
          const j = ny * w + nx, t = cells[j];
          if (t === ID.eau) {
            cells[i] = ID.pierre; aux[i] = 0; cells[j] = ID.vapeur; aux[j] = 0; stamp[i] = stamp[j] = tick;
            return true;
          }
          if (t === ID.neige || t === ID.glace) { cells[j] = ID.eau; aux[j] = 0; continue; }
          if (t === ID.tnt || t === ID.nitro) { this.explodeCell(nx, ny, t); continue; }
          const p = IGN[t];
          if (p > 0 && rnd() < Math.min(1, p * 1.5)) this.ignite(j, nx, ny, t);
        }
        return false;
      }
      case ID.acide: {
        if (rnd() >= 0.25) return false;
        for (let n = 0; n < 4; n++) {
          const nx = x + DX[n], ny = y + DY[n];
          if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
          const j = ny * w + nx, t = cells[j];
          if (DISSOLVES[t] && rnd() < 0.5) {
            cells[j] = rnd() < 0.3 ? ID.fumee : 0; aux[j] = 0; stamp[j] = tick;
            if (rnd() < 0.5) { cells[i] = 0; aux[i] = 0; stamp[i] = tick; return true; }
          }
        }
        return false;
      }
      case ID.nitro:
      case ID.tnt: {
        for (let n = 0; n < 4; n++) {
          const nx = x + DX[n], ny = y + DY[n];
          if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
          const t = cells[ny * w + nx];
          if (t === ID.feu || t === ID.lave || t === ID.braise) { this.explodeCell(x, y, id); return true; }
        }
        return false;
      }
      case ID.graine: {
        if (rnd() >= 0.03 || y >= h - 1 || cells[i + w] !== ID.terre) return false;
        for (let n = 0; n < 4; n++) {
          const nx = x + DX[n], ny = y + DY[n];
          if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
          const j = ny * w + nx;
          if (cells[j] === ID.eau) {
            if (rnd() < 0.3) { cells[j] = 0; aux[j] = 0; }
            cells[i] = ID.herbe; aux[i] = 7; stamp[i] = tick;
            return true;
          }
        }
        return false;
      }
      case ID.herbe: {
        const b = aux[i];
        if (b === 0 || rnd() >= 0.04) return false;
        const r = rnd();
        let nx = x, ny = y;
        if (r < 0.5) ny = y - 1;
        else if (r < 0.8) { nx = x + (rnd() < 0.5 ? -1 : 1); ny = y - 1; }
        else nx = x + (rnd() < 0.5 ? -1 : 1);
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) return false;
        const j = ny * w + nx;
        if (cells[j] === 0) { cells[j] = ID.herbe; aux[j] = b - 1; stamp[j] = tick; aux[i] = 0; }
        return false;
      }
      case ID.vapeur: {
        if (rnd() < (y < 3 ? 0.05 : 0.003)) { cells[i] = ID.eau; aux[i] = 0; stamp[i] = tick; return true; }
        return false;
      }
      case ID.fumee: {
        if (rnd() < 0.012) { cells[i] = 0; stamp[i] = tick; return true; }
        return false;
      }
      default: return false;
    }
  }

  ignite(j, x, y, t) {
    const { cells, aux } = this;
    switch (t) {
      case ID.bois: cells[j] = ID.braise; aux[j] = 120 + ((rnd() * 100) | 0); break;
      case ID.herbe: cells[j] = ID.feu; aux[j] = 12 + ((rnd() * 10) | 0); break;
      case ID.huile: cells[j] = ID.feu; aux[j] = 40; break;
      case ID.gaz: cells[j] = ID.feu; aux[j] = 6; break;
      case ID.graine: cells[j] = ID.feu; aux[j] = 8; break;
      default: break;
    }
    this.stamp[j] = this.tick;
  }

  explodeCell(x, y, t) {
    this.cells[y * this.w + x] = ID.feu;
    this.aux[y * this.w + x] = 6;
    this.pending.push(x, y, t === ID.tnt ? 7 : 5);
  }

  processPending() {
    let n = 0;
    while (this.pending.length && n < 12) {
      const x = this.pending.shift(), y = this.pending.shift(), r = this.pending.shift();
      this.explode(x, y, r);
      n++;
    }
  }

  explode(cx, cy, r) {
    const { w, h, cells, aux, stamp, tick } = this;
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > r * r) continue;
        const x = cx + dx, y = cy + dy;
        if (x < 0 || y < 0 || x >= w || y >= h) continue;
        const i = y * w + x, t = cells[i], d = Math.sqrt(d2);
        if (t === ID.mur) continue;
        if (t === ID.metal && d > r * 0.45) continue;
        if (t === ID.pierre && d > r * 0.7) continue;
        if ((t === ID.tnt || t === ID.nitro) && (dx !== 0 || dy !== 0)) {
          this.explodeCell(x, y, t);
          continue;
        }
        if (rnd() < 0.55 * (1 - d / r) + 0.2) { cells[i] = ID.feu; aux[i] = 8 + ((rnd() * 14) | 0); }
        else if (rnd() < 0.3) { cells[i] = ID.fumee; aux[i] = 0; }
        else { cells[i] = 0; aux[i] = 0; }
        stamp[i] = tick;
      }
    }
  }

  // ---- Mouvements
  canSink(a, b) {
    if (b === 0) return true;
    const kb = KIND[b];
    return (kb === K.LIQUID || kb === K.GAS) && DENS[b] < DENS[a];
  }

  powder(x, y, i, id) {
    const { w, h, cells, stamp, tick } = this;
    if (y >= h - 1) return;
    const b = i + w;
    if (stamp[b] !== tick && this.canSink(id, cells[b])) { this.swap(i, b); return; }
    const s = SLIDE[id];
    if (s < 1 && rnd() > s) return;
    const d = rnd() < 0.5 ? -1 : 1;
    for (let k = 0; k < 2; k++) {
      const nx = x + (k ? -d : d);
      if (nx < 0 || nx >= w) continue;
      const j = b + (nx - x);
      if (stamp[j] !== tick && this.canSink(id, cells[j])) { this.swap(i, j); return; }
    }
  }

  liquid(x, y, i, id) {
    const { w, h, cells, stamp, tick } = this;
    const mv = MOVE[id];
    if (mv < 1 && rnd() > mv) return;
    if (y < h - 1) {
      const b = i + w;
      const tb = cells[b];
      if (tb === 0 || KIND[tb] === K.GAS || (KIND[tb] === K.LIQUID && DENS[tb] < DENS[id])) {
        if (stamp[b] !== tick) this.swap(i, b);
        return;
      }
      const d = rnd() < 0.5 ? -1 : 1;
      let blocked = false;
      for (let k = 0; k < 2; k++) {
        const nx = x + (k ? -d : d);
        if (nx < 0 || nx >= w) continue;
        const j = b + (nx - x), t = cells[j];
        if (t === 0 || KIND[t] === K.GAS) {
          if (stamp[j] !== tick) { this.swap(i, j); return; }
          blocked = true;
        }
      }
      if (blocked) return;
    }
    const spread = SPREAD[id];
    let dir = rnd() < 0.5 ? -1 : 1;
    const open = (c, d) => {
      const nx = (c % w) + d;
      if (nx < 0 || nx >= w || stamp[c + d] === tick) return false;
      const t = cells[c + d];
      return t === 0 || KIND[t] === K.GAS;
    };
    if (!open(i, dir)) { dir = -dir; if (!open(i, dir)) return; }
    // Sur une surface plate, le liquide ne bouge presque plus ; devant un vide, il s'écoule.
    const cliff = y < h - 1 && (cells[i + dir + w] === 0 || KIND[cells[i + dir + w]] === K.GAS);
    if (!cliff && rnd() > 0.15) return;
    let cur = i;
    for (let s = 0; s < spread; s++) {
      if (!open(cur, dir)) break;
      this.swap(cur, cur + dir);
      cur += dir;
      if (y < h - 1 && (cells[cur + w] === 0 || KIND[cells[cur + w]] === K.GAS)) break;
    }
  }

  gas(x, y, i, id) {
    const { w, h, cells, stamp, tick } = this;
    if (id === ID.feu) {
      if (rnd() > 0.4) return;
      if (y < h - 1 && IGN[cells[i + w]] > 0) return; // le feu reste posé sur son combustible
    }
    const r = rnd();
    let nx = x, ny = y;
    if (r < 0.6) ny = y - 1;
    else if (r < 0.95) { nx = x + (rnd() < 0.5 ? -1 : 1); ny = y - 1; }
    else nx = x + (rnd() < 0.5 ? -1 : 1);
    if (nx < 0 || ny < 0 || nx >= w || ny >= h) return;
    const j = ny * w + nx, t = cells[j];
    if (stamp[j] === tick) return;
    if (t === 0 || (t !== 0 && KIND[t] === K.LIQUID && id !== ID.feu && rnd() < 0.5)) this.swap(i, j);
  }

  // ---- Catastrophes
  doQuake() {
    const { w, h, cells } = this;
    this.quake--;
    for (let n = 0; n < Math.max(60, (w * h) >> 6); n++) {
      const x = (rnd() * w) | 0, y = (rnd() * h) | 0, i = y * w + x, id = cells[i];
      if (id === 0 || id === ID.mur || id === ID.metal) continue;
      const k = KIND[id];
      if (k !== K.SOLID && k !== K.POWDER) continue;
      if (id === ID.pierre && rnd() < 0.03) { cells[i] = ID.gravier; continue; }
      const nx = x + ((rnd() * 3) | 0) - 1, ny = y + (rnd() < 0.6 ? 1 : 0);
      if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
      const j = ny * w + nx, t = cells[j];
      if (t === 0 || KIND[t] === K.POWDER) { this.swap(i, j); this.stamp[i] = 0; this.stamp[j] = 0; }
    }
  }

  lightning(x) {
    const { w, h, cells } = this;
    let cx = Math.max(0, Math.min(w - 1, x));
    for (let y = 0; y < h; y++) {
      const t = cells[y * w + cx];
      if (t !== 0 && KIND[t] !== K.GAS) { this.explode(cx, y, 3); return; }
      cells[y * w + cx] = ID.feu;
      this.aux[y * w + cx] = 5 + ((rnd() * 6) | 0);
      cx = Math.max(0, Math.min(w - 1, cx + ((rnd() * 3) | 0) - 1));
    }
  }

  // ---- Outils de dessin
  brush(cx, cy, r, id, spray) {
    const { w, h, cells, aux } = this;
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (dx * dx + dy * dy > r * r + r * 0.5) continue;
        const x = cx + dx, y = cy + dy;
        if (x < 0 || y < 0 || x >= w || y >= h) continue;
        const i = y * w + x;
        if (id === 0) { cells[i] = 0; aux[i] = 0; continue; }
        const cur = cells[i];
        if (cur !== 0 && KIND[cur] !== K.GAS) continue;
        if (spray && rnd() > 0.35) continue;
        cells[i] = id; aux[i] = initAux(id);
      }
    }
  }

  line(x0, y0, x1, y1, r, id, spray) {
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy, x = x0, y = y0, guard = 0, c = 0;
    const stepEvery = Math.max(1, r >> 1);
    while (guard++ < 5000) {
      if (c++ % stepEvery === 0 || (x === x1 && y === y1)) this.brush(x, y, r, id, spray);
      if (x === x1 && y === y1) break;
      const e2 = 2 * err;
      if (e2 > -dy) { err -= dy; x += sx; }
      if (e2 < dx) { err += dx; y += sy; }
    }
  }

  rect(x0, y0, x1, y1, id) {
    const { w, h } = this;
    for (let y = Math.max(0, Math.min(y0, y1)); y <= Math.min(h - 1, Math.max(y0, y1)); y++) {
      for (let x = Math.max(0, Math.min(x0, x1)); x <= Math.min(w - 1, Math.max(x0, x1)); x++) {
        const i = y * w + x;
        if (id === 0) { this.cells[i] = 0; this.aux[i] = 0; continue; }
        const cur = this.cells[i];
        if (cur === 0 || KIND[cur] === K.GAS) { this.cells[i] = id; this.aux[i] = initAux(id); }
      }
    }
  }

  fill(x, y, id) {
    const { w, h, cells } = this;
    if (!this.inb(x, y)) return;
    const target = cells[y * w + x];
    if (target === id) return;
    const stack = [y * w + x];
    let count = 0;
    while (stack.length && count < 120000) {
      const i = stack.pop();
      if (cells[i] !== target) continue;
      cells[i] = id; this.aux[i] = initAux(id); count++;
      const cx = i % w, cy = (i / w) | 0;
      if (cx > 0) stack.push(i - 1);
      if (cx < w - 1) stack.push(i + 1);
      if (cy > 0) stack.push(i - w);
      if (cy < h - 1) stack.push(i + w);
    }
  }
}

export function initAux(id) {
  switch (id) {
    case ID.feu: return 18 + ((rnd() * 22) | 0);
    case ID.braise: return 120 + ((rnd() * 100) | 0);
    case ID.herbe: return 4;
    default: return 0;
  }
}

// ---- Modèles de départ
function noise1(x, seed) {
  return Math.sin(x * 0.045 + seed) * 0.5 + Math.sin(x * 0.11 + seed * 2.3) * 0.3 + Math.sin(x * 0.023 + seed * 0.7) * 0.7;
}

export function generateTemplate(kind, w, h) {
  const wd = new World(w, h);
  const seed = rnd() * 100;
  const set = (x, y, id) => wd.set(x, y, id);
  if (kind === 'prairie') {
    const lakeX0 = Math.floor(w * 0.55), lakeX1 = Math.floor(w * 0.8);
    for (let x = 0; x < w; x++) {
      let top = Math.floor(h * 0.6 + noise1(x, seed) * h * 0.06);
      if (x >= lakeX0 && x <= lakeX1) top += Math.floor(Math.sin(((x - lakeX0) / (lakeX1 - lakeX0)) * Math.PI) * h * 0.1);
      for (let y = top; y < h; y++) set(x, y, y > top + h * 0.2 ? ID.pierre : ID.terre);
      if (!(x >= lakeX0 && x <= lakeX1)) set(x, top, ID.herbe);
      if (x >= lakeX0 && x <= lakeX1) { const level = Math.floor(h * 0.62); for (let y = level; y < top; y++) set(x, y, ID.eau); }
    }
  } else if (kind === 'volcan') {
    const cx = w / 2;
    for (let x = 0; x < w; x++) {
      const base = Math.floor(h * 0.82 + noise1(x, seed) * 2);
      const slope = Math.max(0, 1 - Math.abs(x - cx) / (w * 0.4));
      let top = base - Math.floor(slope * h * 0.5);
      const crater = Math.abs(x - cx) < w * 0.05;
      if (crater) top += Math.floor(h * 0.09);
      for (let y = top; y < h; y++) set(x, y, y > base + 4 ? ID.pierre : (slope > 0 ? ID.pierre : ID.terre));
      if (crater) for (let y = top - Math.floor(h * 0.04); y < top + 3; y++) if (y >= 0) set(x, y, ID.lave);
    }
    for (let x = 0; x < w; x++) if (wd.get(x, Math.floor(h * 0.81)) === 0 && x % 7 < 3) set(x, Math.floor(h * 0.81), ID.herbe);
  } else if (kind === 'desert') {
    for (let x = 0; x < w; x++) {
      const top = Math.floor(h * 0.65 + noise1(x, seed) * h * 0.08);
      for (let y = top; y < h; y++) set(x, y, y > top + h * 0.22 ? ID.pierre : ID.sable);
    }
  } else if (kind === 'ocean') {
    for (let x = 0; x < w; x++) {
      const floor = Math.floor(h * 0.8 + noise1(x, seed) * h * 0.04);
      for (let y = floor; y < h; y++) set(x, y, ID.sable);
      for (let y = Math.floor(h * 0.4); y < floor; y++) set(x, y, ID.eau);
    }
  }
  return wd;
}
