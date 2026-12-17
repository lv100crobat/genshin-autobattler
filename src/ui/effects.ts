import type { Element } from '../engine/types';

/**
 * Efectos visuales del combate. Todo se dibuja con código (sin imágenes del juego).
 * Cada efecto busca su objetivo por el atributo data-fx dentro del escenario.
 */

export const EL_COLOR: Record<Element, string> = {
  Pyro: '#ef6a3f',
  Hydro: '#3f95f0',
  Anemo: '#4fd0ae',
  Electro: '#b06cf0',
  Dendro: '#86c94a',
  Cryo: '#96dcf0',
  Geo: '#e8bd45',
};

const SHARD = 'polygon(50% 0,100% 38%,72% 100%,22% 92%,0 35%)';
const ICE = 'polygon(50% 0,62% 40%,100% 50%,62% 60%,50% 100%,38% 60%,0 50%,38% 40%)';
const LEAF = 'ellipse(50% 30% at 50% 50%)';
const rnd = (a: number, b: number) => a + Math.random() * (b - a);

export function boltPts(w: number, seg: number, hScale = 1): string {
  const pts: string[] = [];
  let x = rnd(0, w);
  let y = 0;
  for (let i = 0; i <= seg; i++) {
    pts.push(`${x.toFixed(1)},${(y * hScale).toFixed(1)}`);
    x = Math.max(0, Math.min(w, x + rnd(-w * 0.35, w * 0.35)));
    y += w / seg;
  }
  return pts.join(' ');
}

export function boltSVG(): string {
  let h = '';
  for (let i = 0; i < 3; i++) {
    const pts = boltPts(100, 7);
    h += `<polyline points="${pts}" fill="none" stroke="#b06cf0" stroke-width="4" stroke-linejoin="round"/><polyline points="${pts}" fill="none" stroke="#f3e6ff" stroke-width="1.4"/>`;
  }
  return h;
}

interface Pt {
  x: number;
  y: number;
  w: number;
  h: number;
}

type BurstOpts = {
  n?: number;
  color: string | string[];
  size?: [number, number];
  dist?: [number, number];
  ms?: number;
  cls?: string;
  shape?: string;
  rot?: boolean;
};

export class FxStage {
  constructor(
    private stage: HTMLElement,
    private layer: HTMLElement,
    private speed: () => number,
  ) {}

  private target(key: string): HTMLElement | null {
    return this.stage.querySelector(`[data-fx="${key}"]`);
  }

  center(key: string): Pt | null {
    const el = this.target(key);
    const box = (el?.querySelector('.por, .portrait') as HTMLElement | null) ?? el;
    if (!box) return null;
    const a = this.stage.getBoundingClientRect();
    const r = box.getBoundingClientRect();
    return { x: r.left - a.left + r.width / 2, y: r.top - a.top + r.height / 2, w: r.width, h: r.height };
  }

  private add(cls: string, css: Partial<CSSStyleDeclaration>): HTMLDivElement {
    const d = document.createElement('div');
    d.className = cls;
    Object.assign(d.style, css);
    this.layer.appendChild(d);
    return d;
  }

  private anim(el: HTMLElement, frames: Keyframe[], ms: number, easing = 'ease-out') {
    const a = el.animate(frames, { duration: ms / Math.max(1, this.speed() * 0.75), easing, fill: 'forwards' });
    a.onfinish = () => el.remove();
  }

  num(key: string, text: string, color: string, cls = '') {
    const p = this.center(key);
    if (!p) return;
    const d = this.add('fx-num ' + cls, { left: p.x + rnd(-15, 15) + 'px', top: p.y + (cls.includes('react') ? -34 : rnd(-8, 8)) + 'px', color });
    d.textContent = text;
    this.anim(
      d,
      [
        { transform: 'translate(-50%,-50%) scale(.6)', opacity: 0 },
        { transform: 'translate(-50%,-110%) scale(1.1)', opacity: 1, offset: 0.2 },
        { transform: 'translate(-50%,-260%) scale(1)', opacity: 0 },
      ],
      1100,
    );
  }

  proj(from: string, to: string, color: string, thick = 4) {
    const a = this.center(from);
    const b = this.center(to);
    if (!a || !b) return;
    const ang = Math.atan2(b.y - a.y, b.x - a.x);
    const d = this.add('fx-proj', { left: a.x + 'px', top: a.y + 'px', background: color, height: thick + 'px', boxShadow: `0 0 8px ${color}` });
    this.anim(d, [{ transform: `translate(0,0) rotate(${ang}rad)` }, { transform: `translate(${b.x - a.x}px,${b.y - a.y}px) rotate(${ang}rad)` }], 260);
  }

  ring(key: string, color: string, size = 120) {
    const p = this.center(key);
    if (!p) return;
    const d = this.add('fx-ring', { left: p.x + 'px', top: p.y + 'px', borderColor: color });
    this.anim(
      d,
      [
        { width: '10px', height: '10px', opacity: 1 },
        { width: size + 'px', height: size + 'px', opacity: 0 },
      ],
      600,
    );
  }

  burst(key: string, o: BurstOpts) {
    const p = this.center(key);
    if (!p) return;
    const { n = 12, size = [6, 10], dist = [40, 80], ms = 700, cls = 'fx-spark', shape, rot = false } = o;
    for (let i = 0; i < n; i++) {
      const z = rnd(...size);
      const a = rnd(0, 6.28);
      const r = rnd(...dist);
      const c = Array.isArray(o.color) ? o.color[i % o.color.length] : o.color;
      const d = this.add(cls, {
        left: p.x + 'px',
        top: p.y + 'px',
        width: z + 'px',
        height: z + 'px',
        background: c,
        boxShadow: `0 0 8px ${c}`,
        clipPath: shape ?? '',
      });
      const r0 = rot ? rnd(0, 360) : 0;
      const r1 = r0 + (rot ? rnd(-260, 260) : 0);
      this.anim(
        d,
        [
          { transform: `translate(-50%,-50%) rotate(${r0}deg) scale(.4)`, opacity: 1 },
          { transform: `translate(calc(-50% + ${Math.cos(a) * r}px),calc(-50% + ${Math.sin(a) * r}px)) rotate(${r1}deg) scale(1)`, opacity: 0.9, offset: 0.6 },
          {
            transform: `translate(calc(-50% + ${Math.cos(a) * r * 1.15}px),calc(-50% + ${Math.sin(a) * r * 1.15 + 12}px)) rotate(${r1}deg) scale(.6)`,
            opacity: 0,
          },
        ],
        ms,
      );
    }
  }

  flash(key: string) {
    const host = this.target(key);
    const el = (host?.querySelector('.por, .portrait') as HTMLElement | null) ?? host;
    if (!el) return;
    el.classList.remove('fx-hit');
    void el.offsetWidth;
    el.classList.add('fx-hit');
  }

  shake(big = false) {
    const cls = big ? 'fx-big-shake' : 'fx-shake';
    this.stage.classList.remove('fx-shake', 'fx-big-shake');
    void this.stage.offsetWidth;
    this.stage.classList.add(cls);
  }

  veil(el: HTMLElement | null) {
    el?.animate([{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 0 }], { duration: 900 / this.speed() });
  }

  banner(el: HTMLElement | null, text: string, color: string) {
    if (!el) return;
    el.textContent = text;
    el.style.borderColor = color;
    el.animate(
      [
        { opacity: 0, transform: 'translate(-50%,-8px)' },
        { opacity: 1, transform: 'translate(-50%,0)', offset: 0.15 },
        { opacity: 1, offset: 0.8 },
        { opacity: 0 },
      ],
      { duration: 1500 / this.speed(), fill: 'forwards' },
    );
  }

  zap(key: string, n = 3) {
    const p = this.center(key);
    if (!p) return;
    for (let i = 0; i < n; i++) {
      const d = this.add('fx-boom', {
        left: p.x + rnd(-40, 40) + 'px',
        top: p.y + rnd(-40, 40) + 'px',
        width: '34px',
        height: '34px',
        borderRadius: '0',
        background: 'none',
      });
      d.innerHTML = `<svg viewBox="0 0 34 34" width="34" height="34"><polyline points="${boltPts(34, 5)}" fill="none" stroke="${EL_COLOR.Electro}" stroke-width="2.5"/><polyline points="${boltPts(34, 5)}" fill="none" stroke="#fff" stroke-width="1"/></svg>`;
      this.anim(d, [{ opacity: 1 }, { opacity: 0 }], 260 + i * 60);
    }
  }

  private boom(key: string, background: string, scale: number, ms: number, easing = 'ease-out') {
    const p = this.center(key);
    if (!p) return;
    const b = this.add('fx-boom', { left: p.x + 'px', top: p.y + 'px', width: '30px', height: '30px', background });
    this.anim(
      b,
      [
        { transform: 'translate(-50%,-50%) scale(.25)', opacity: 1 },
        { transform: `translate(-50%,-50%) scale(${scale})`, opacity: 0 },
      ],
      ms,
      easing,
    );
  }

  swirl(key: string, el: Element) {
    const p = this.center(key);
    if (!p) return;
    const c = EL_COLOR[el];
    const g = EL_COLOR.Anemo;
    const mask = 'radial-gradient(circle,transparent 38%,#000 40%,#000 62%,transparent 64%)';
    const r = this.add('fx-boom', {
      left: p.x + 'px',
      top: p.y + 'px',
      width: '40px',
      height: '40px',
      background: `conic-gradient(from 0deg,transparent,${g}cc,transparent 30%,${c}cc,transparent 55%,${g}aa,transparent 80%,${c}bb,transparent)`,
      webkitMask: mask,
      mask,
    } as Partial<CSSStyleDeclaration>);
    this.anim(
      r,
      [
        { transform: 'translate(-50%,-50%) rotate(0) scale(.5)', opacity: 1 },
        { transform: 'translate(-50%,-50%) rotate(540deg) scale(4.2)', opacity: 0 },
      ],
      900,
      'cubic-bezier(.2,.7,.3,1)',
    );
    for (let i = 0; i < 16; i++) {
      const a0 = (i / 16) * 6.28;
      const cc = i % 2 ? c : g;
      const d = this.add('fx-spark', { left: p.x + 'px', top: p.y + 'px', width: '7px', height: '7px', background: cc, boxShadow: `0 0 8px ${cc}` });
      const fr: Keyframe[] = [];
      for (let k = 0; k <= 6; k++) {
        const a = a0 + k * 0.75;
        const rr = 8 + k * 13;
        fr.push({ transform: `translate(calc(-50% + ${Math.cos(a) * rr}px),calc(-50% + ${Math.sin(a) * rr}px))`, opacity: 1 - k / 7 });
      }
      this.anim(d, fr, 850, 'linear');
    }
  }

  crystal(key: string, el: Element) {
    const c = EL_COLOR[el];
    const geo = EL_COLOR.Geo;
    this.boom(key, `radial-gradient(circle,${geo},${c}88 55%,transparent 70%)`, 3.4, 520);
    this.burst(key, { n: 14, color: [c, geo, '#8a6a2e'], size: [9, 18], dist: [45, 90], shape: SHARD, cls: 'fx-shard', rot: true, ms: 820 });
    this.burst(key, { n: 10, color: '#c9a96a', size: [3, 5], dist: [30, 70], ms: 700 });
  }

  smoke(key: string, tint: string) {
    const p = this.center(key);
    if (!p) return;
    for (let i = 0; i < 11; i++) {
      const z = rnd(26, 46);
      const dx = rnd(-30, 30);
      const d = this.add('fx-puff', {
        left: p.x + dx * 0.4 + 'px',
        top: p.y + rnd(-6, 10) + 'px',
        width: z + 'px',
        height: z + 'px',
        background: i % 3 ? 'rgba(236,240,244,.75)' : tint,
      });
      this.anim(
        d,
        [
          { transform: 'translate(-50%,-50%) scale(.4)', opacity: 0 },
          { transform: `translate(calc(-50% + ${dx * 0.6}px),-90%) scale(1.1)`, opacity: 0.9, offset: 0.25 },
          { transform: `translate(calc(-50% + ${dx}px),-260%) scale(2.1)`, opacity: 0 },
        ],
        rnd(1100, 1600),
      );
    }
  }

  overload(key: string) {
    this.shake(true);
    this.stage.animate([{ filter: 'brightness(1.9)' }, { filter: 'none' }], { duration: 260 / this.speed() });
    this.boom(
      key,
      `radial-gradient(circle,#fff 0,#ffd27a 20%,${EL_COLOR.Pyro} 45%,${EL_COLOR.Electro}aa 65%,transparent 72%)`,
      6.5,
      650,
      'cubic-bezier(.1,.8,.3,1)',
    );
    [0, 90, 180].forEach((dl) => setTimeout(() => this.ring(key, dl === 90 ? EL_COLOR.Electro : EL_COLOR.Pyro, 230), dl / this.speed()));
    this.burst(key, { n: 26, color: [EL_COLOR.Pyro, '#ffd27a', EL_COLOR.Electro], size: [5, 10], dist: [70, 140], ms: 800 });
    this.burst(key, { n: 8, color: '#3a2a22', size: [16, 26], dist: [30, 70], ms: 1100, cls: 'fx-puff' });
  }

  superconduct(key: string) {
    const c = EL_COLOR.Cryo;
    this.boom(key, `radial-gradient(circle,#fff,${c} 40%,transparent 70%)`, 4, 600);
    this.ring(key, c, 170);
    this.burst(key, { n: 14, color: [c, '#ffffff', '#6fc2e0'], size: [8, 15], dist: [50, 95], shape: ICE, cls: 'fx-shard', rot: true, ms: 800 });
    setTimeout(() => {
      this.burst(key, { n: 16, color: [EL_COLOR.Electro, '#e7c9ff'], size: [3, 6], dist: [20, 75], ms: 550 });
      this.zap(key, 4);
    }, 260 / this.speed());
  }

  freeze(key: string) {
    this.burst(key, { n: 10, color: [EL_COLOR.Cryo, '#fff'], size: [6, 12], dist: [30, 60], shape: ICE, cls: 'fx-shard', rot: true, ms: 600 });
  }

  ignite(key: string) {
    this.burst(key, { n: 10, color: [EL_COLOR.Pyro, EL_COLOR.Dendro], size: [4, 8], dist: [25, 55], ms: 600 });
  }

  bloom(key: string) {
    this.boom(key, `radial-gradient(circle,#eaffd0,${EL_COLOR.Dendro} 45%,transparent 70%)`, 3.6, 600);
    this.burst(key, {
      n: 14,
      color: [EL_COLOR.Dendro, EL_COLOR.Hydro, '#eaffd0'],
      size: [6, 11],
      dist: [40, 85],
      shape: LEAF,
      cls: 'fx-shard',
      rot: true,
      ms: 800,
    });
  }

  /** Cargado-Lunar: halo de luna plateada con descargas Electro. */
  lunarCharged(key: string) {
    this.boom(key, `radial-gradient(circle,#ffffff,#d9d2ff 30%,${EL_COLOR.Electro}99 55%,transparent 72%)`, 3, 650);
    this.moon(key, '#e6ddff');
    this.zap(key, 4);
  }

  /** Florecimiento-Lunar: luna creciente verde que se abre en pétalos de luz. */
  lunarBloom(key: string) {
    this.boom(key, `radial-gradient(circle,#f4fff0,${EL_COLOR.Dendro}aa 45%,transparent 70%)`, 3.2, 700);
    this.moon(key, '#dfffd0');
    this.burst(key, {
      n: 14,
      color: ['#f4fff0', EL_COLOR.Dendro, '#cfe9ff'],
      size: [4, 8],
      dist: [40, 90],
      shape: 'ellipse(50% 30% at 50% 50%)',
      rot: true,
      ms: 800,
    });
  }

  /** Cristalización-Lunar: tres fragmentos de luna caen sobre el objetivo. */
  lunarCrystal(key: string) {
    const p = this.center(key);
    if (!p) return;
    const cx = p.x + p.w / 2;
    const cy = p.y + p.h / 2;
    for (let i = 0; i < 3; i++) {
      const ang = (i / 3) * Math.PI * 2 - Math.PI / 2;
      const sx = cx + Math.cos(ang) * 90;
      const sy = cy + Math.sin(ang) * 90;
      const d = this.add('fx-boom', {
        left: sx + 'px',
        top: sy + 'px',
        width: '16px',
        height: '16px',
        background: `radial-gradient(circle,#fffbe8,${EL_COLOR.Geo} 60%,transparent 75%)`,
        boxShadow: `0 0 14px ${EL_COLOR.Geo}`,
        clipPath: 'polygon(50% 0,100% 50%,50% 100%,0 50%)',
      });
      this.anim(
        d,
        [
          { transform: 'translate(-50%,-50%) scale(.4)', opacity: 0 },
          { transform: 'translate(-50%,-50%) scale(1.1)', opacity: 1, offset: 0.35 },
          { transform: `translate(calc(-50% + ${cx - sx}px),calc(-50% + ${cy - sy}px)) scale(.6)`, opacity: 1 },
        ],
        520 + i * 80,
        'ease-in',
      );
    }
    setTimeout(() => {
      this.moon(key, '#fff2c2');
      this.burst(key, {
        n: 12,
        color: ['#fffbe8', EL_COLOR.Geo],
        size: [5, 10],
        dist: [30, 70],
        shape: 'polygon(50% 0,100% 50%,50% 100%,0 50%)',
        rot: true,
        ms: 600,
      });
    }, 600);
  }

  /** Luna creciente que aparece sobre la carta. */
  private moon(key: string, color: string) {
    const p = this.center(key);
    if (!p) return;
    const m = this.add('fx-boom', {
      left: p.x + p.w / 2 + 'px',
      top: p.y - 6 + 'px',
      width: '34px',
      height: '34px',
      borderRadius: '50%',
      background: 'transparent',
      boxShadow: `inset -9px 3px 0 0 ${color}`,
      filter: `drop-shadow(0 0 8px ${color})`,
    });
    this.anim(
      m,
      [
        { transform: 'translate(-50%,-50%) rotate(-30deg) scale(.5)', opacity: 0 },
        { transform: 'translate(-50%,-50%) rotate(0) scale(1.15)', opacity: 1, offset: 0.4 },
        { transform: 'translate(-50%,-70%) rotate(10deg) scale(1)', opacity: 0 },
      ],
      1100,
    );
  }

  /** Florecimiento: aparece un núcleo Dendro que late. */
  core(key: string) {
    const p = this.center(key);
    if (!p) return;
    const d = this.add('fx-boom', {
      left: p.x + p.w / 2 + 'px',
      top: p.y - p.h / 2 + 'px',
      width: '18px',
      height: '18px',
      background: `radial-gradient(circle,#f3ffd9,${EL_COLOR.Dendro} 60%,${EL_COLOR.Hydro}88)`,
      boxShadow: `0 0 12px ${EL_COLOR.Dendro}`,
    });
    this.anim(
      d,
      [
        { transform: 'translate(-50%,-50%) scale(.2)', opacity: 0 },
        { transform: 'translate(-50%,-50%) scale(1.2)', opacity: 1, offset: 0.2 },
        { transform: 'translate(-50%,-50%) scale(1)', opacity: 1, offset: 0.8 },
        { transform: 'translate(-50%,-50%) scale(.6)', opacity: 0 },
      ],
      1400,
    );
    this.burst(key, { n: 8, color: [EL_COLOR.Dendro, EL_COLOR.Hydro], size: [4, 7], dist: [20, 45], ms: 600 });
  }

  /** Hiperflorecimiento: el núcleo estalla en espinas eléctricas que caen sobre el objetivo. */
  hyperbloom(key: string) {
    this.boom(key, `radial-gradient(circle,#ffffff,${EL_COLOR.Electro} 35%,${EL_COLOR.Dendro}aa 60%,transparent 72%)`, 3.2, 500);
    this.burst(key, {
      n: 14,
      color: [EL_COLOR.Dendro, EL_COLOR.Electro, '#f3e6ff'],
      size: [5, 9],
      dist: [35, 80],
      shape: 'polygon(50% 0,60% 100%,40% 100%)',
      cls: 'fx-shard',
      rot: true,
      ms: 650,
    });
    this.zap(key, 4);
  }

  /** Florecimiento ardiente: el núcleo arde y explota en llamas verdes y naranjas. */
  burgeon(key: string) {
    this.shake();
    this.boom(key, `radial-gradient(circle,#fff6d0,${EL_COLOR.Pyro} 35%,${EL_COLOR.Dendro}bb 60%,transparent 72%)`, 5, 650, 'cubic-bezier(.1,.8,.3,1)');
    this.ring(key, EL_COLOR.Pyro, 200);
    this.burst(key, { n: 20, color: [EL_COLOR.Pyro, EL_COLOR.Dendro, '#ffd27a'], size: [5, 10], dist: [60, 120], ms: 800 });
  }

  /** Fragmentación: el hielo se rompe en pedazos. */
  shatter(key: string) {
    const p = this.center(key);
    if (!p) return;
    const crack = this.add('fx-boom', { left: p.x + 'px', top: p.y + 'px', width: p.w + 'px', height: p.h + 'px', borderRadius: '8px', background: 'none' });
    crack.innerHTML = `<svg viewBox="0 0 100 100" width="100%" height="100%"><polyline points="50,50 20,10 5,30" fill="none" stroke="#fff" stroke-width="3"/><polyline points="50,50 85,15 95,40" fill="none" stroke="#fff" stroke-width="3"/><polyline points="50,50 40,95" fill="none" stroke="#fff" stroke-width="3"/><polyline points="50,50 90,80" fill="none" stroke="#fff" stroke-width="2"/></svg>`;
    this.anim(crack, [{ opacity: 1 }, { opacity: 0 }], 450);
    this.burst(key, {
      n: 18,
      color: ['#ffffff', EL_COLOR.Cryo, '#bfefff'],
      size: [8, 16],
      dist: [50, 100],
      shape: 'polygon(0 0,100% 20%,70% 100%,10% 80%)',
      cls: 'fx-shard',
      rot: true,
      ms: 850,
    });
    this.ring(key, '#ffffff', 140);
  }

  spreadAggravate(key: string, kind: 'Propagación' | 'Intensificación') {
    if (kind === 'Propagación') {
      this.burst(key, {
        n: 16,
        color: [EL_COLOR.Dendro, '#d9f7a8', EL_COLOR.Electro],
        size: [6, 11],
        dist: [40, 90],
        shape: LEAF,
        cls: 'fx-shard',
        rot: true,
        ms: 800,
      });
      this.ring(key, EL_COLOR.Dendro, 150);
      return;
    }
    const p = this.center(key);
    if (!p) return;
    const d = this.add('fx-boom', { left: p.x + 'px', top: p.y - 90 + 'px', width: '60px', height: '120px', borderRadius: '0', background: 'none' });
    d.innerHTML = `<svg viewBox="0 0 60 120" width="60" height="120"><polyline points="${boltPts(60, 8, 2)}" fill="none" stroke="${EL_COLOR.Electro}" stroke-width="5"/></svg>`;
    this.anim(d, [{ opacity: 1 }, { opacity: 0 }], 380);
    this.ring(key, EL_COLOR.Electro, 160);
    this.zap(key, 4);
  }

  drip(key: string) {
    const p = this.center(key);
    if (!p) return;
    const d = this.add('fx-spark', {
      left: p.x + rnd(-p.w / 2, p.w / 2) + 'px',
      top: p.y + p.h / 2 + 'px',
      width: '4px',
      height: '7px',
      background: '#bfefff',
    });
    this.anim(
      d,
      [
        { transform: 'translate(-50%,0)', opacity: 1 },
        { transform: 'translate(-50%,26px)', opacity: 0 },
      ],
      600,
    );
  }

  ember(key: string, yPct: number) {
    const p = this.center(key);
    if (!p) return;
    const d = this.add('fx-spark', {
      left: p.x + rnd(-p.w / 2, p.w / 2) + 'px',
      top: p.y - p.h / 2 + (p.h * yPct) / 100 + 'px',
      width: '4px',
      height: '4px',
      background: Math.random() < 0.5 ? '#ffb347' : EL_COLOR.Pyro,
    });
    this.anim(
      d,
      [
        { transform: 'translate(-50%,-50%)', opacity: 1 },
        { transform: `translate(-50%,-${rnd(20, 40)}px)`, opacity: 0 },
      ],
      700,
    );
  }
}
