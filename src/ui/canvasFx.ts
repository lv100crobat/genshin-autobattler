import { EL_COLOR } from "./effects";

/**
 * Capa de efectos en canvas para el combate: partículas, ondas, rayos, luna y destellos.
 * Todo se dibuja con código. Las posiciones están en píxeles del escenario (CSS).
 */

export interface Pt {
  x: number;
  y: number;
  w: number;
  h: number;
}

type Shape =
  | "dot"
  | "streak"
  | "puff"
  | "crystal"
  | "shard"
  | "crescent"
  | "petal"
  | "flower"
  | "hex";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  size: number;
  c: string;
  g: number;
  drag: number;
  glow: boolean;
  shape: Shape;
  rot: number;
  vr: number;
  grow: boolean;
  swirl?: { cx: number; cy: number; a: number; r: number; sp: number };
}
interface Ring {
  x: number;
  y: number;
  c: string;
  r: number;
  max: number;
  w: number;
  life: number;
  maxL: number;
}
interface Bolt {
  a: { x: number; y: number };
  b: { x: number; y: number };
  life: number;
  max: number;
  c: string;
}
interface Shot {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  t: number;
  dur: number;
  c: string;
  arc: number;
  cb?: () => void;
  done?: boolean;
}

const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const C = EL_COLOR;

export class CanvasFx {
  private g: CanvasRenderingContext2D;
  private parts: Particle[] = [];
  private rings: Ring[] = [];
  private bolts: Bolt[] = [];
  private shots: Shot[] = [];
  private flashA = 0;
  private flashC = "#fff";
  private moonT = 0;
  private moonC = "#eef2ff";
  private raf = 0;
  private last = performance.now();
  private ro: ResizeObserver;
  /** Sacudida pendiente (px). */
  shakeAmt = 0;

  constructor(
    private canvas: HTMLCanvasElement,
    private speed: () => number,
    private onShake: (px: number) => void,
  ) {
    this.g = canvas.getContext("2d")!;
    const el = this.g.ellipse.bind(this.g);
    this.g.ellipse = (x, y, a, b, ...r) =>
      el(x, y, Math.abs(a), Math.abs(b), ...r);
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(canvas);
    this.resize();
    this.raf = requestAnimationFrame(this.frame);
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    this.ro.disconnect();
  }

  clear() {
    this.parts = [];
    this.rings = [];
    this.bolts = [];
    this.shots = [];
    this.flashA = 0;
    this.moonT = 0;
  }

  private resize() {
    const r = this.canvas.getBoundingClientRect();
    const d = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = Math.max(1, Math.round(r.width * d));
    this.canvas.height = Math.max(1, Math.round(r.height * d));
    this.g.setTransform(d, 0, 0, d, 0, 0);
  }
  private get W() {
    return this.canvas.getBoundingClientRect().width;
  }

  // ---------- Primitivas ----------
  private P(x: number, y: number, o: Partial<Particle>) {
    if (this.parts.length > 900) return;
    const life = o.life ?? 1;
    this.parts.push({
      x,
      y,
      vx: 0,
      vy: 0,
      size: 4,
      c: "#fff",
      g: 0,
      drag: 0.98,
      glow: true,
      shape: "dot",
      rot: 0,
      vr: 0,
      grow: false,
      ...o,
      life,
      max: life,
    });
  }
  ring(x: number, y: number, c: string, max: number, w = 4, life = 0.5) {
    this.rings.push({ x, y, c, r: 4, max, w, life, maxL: life });
  }
  bolt(
    a: { x: number; y: number },
    b: { x: number; y: number },
    c: string,
    life = 0.35,
  ) {
    this.bolts.push({ a, b, c, life, max: life });
  }
  flash(c: string, a = 0.3) {
    this.flashC = c;
    this.flashA = Math.max(this.flashA, a);
  }
  private shake(px: number) {
    this.onShake(px);
  }
  streaks(
    p: Pt,
    cols: string[],
    n = 14,
    v: [number, number] = [80, 300],
    g = 0,
  ) {
    for (let i = 0; i < n; i++) {
      const a = rnd(0, 7);
      const s = rnd(...v);
      this.P(p.x, p.y, {
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s - (g ? 100 : 0),
        g,
        c: cols[i % cols.length],
        size: rnd(2, 4),
        life: rnd(0.4, 0.7),
        shape: "streak",
      });
    }
  }

  // ---------- Golpes ----------
  crit(p: Pt) {
    this.shake(9);
    this.flash("#fff3c4", 0.18);
    this.streaks(p, ["#ffe9a8", "#fff"], 20, [200, 480]);
    this.ring(p.x, p.y, "#ffd76a", 90, 5, 0.35);
  }
  hit(p: Pt, c: string) {
    this.streaks(p, [c, "#fff"], 6, [60, 200]);
  }
  kill(p: Pt, c: string, big = false) {
    this.shake(big ? 22 : 6);
    this.ring(p.x, p.y, "#fff", big ? 260 : 120, big ? 10 : 5, 0.6);
    for (let i = 0; i < (big ? 140 : 34); i++) {
      const a = rnd(0, 7);
      const v = rnd(80, big ? 640 : 320);
      this.P(p.x, p.y, {
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v - 80,
        g: 300,
        c: i % 3 ? c : "#fff",
        size: rnd(2, big ? 7 : 5),
        life: rnd(0.6, big ? 1.4 : 1),
      });
    }
    if (big) this.flash("#ffffff", 0.8);
  }
  hurt(p: Pt) {
    this.streaks(p, ["#ff6b6b", "#5a1a2a"], 8, [60, 180]);
  }
  /** Proyectil con estela del atacante al objetivo. */
  shot(a: Pt, b: Pt, c: string, dur = 0.22, arc = -40) {
    this.shots.push({ x0: a.x, y0: a.y, x1: b.x, y1: b.y, t: 0, dur, c, arc });
  }

  // ---------- Reacciones ----------
  vaporize(p: Pt, tint: string) {
    this.shake(4);
    for (let i = 0; i < 26; i++)
      this.P(p.x + rnd(-24, 24), p.y + rnd(-14, 14), {
        vx: rnd(-60, 60),
        vy: rnd(-140, -40),
        c: i % 3 ? "#e8eef7" : tint,
        size: rnd(8, 18),
        life: rnd(0.8, 1.3),
        drag: 0.96,
        glow: false,
        shape: "puff",
      });
    this.ring(p.x, p.y, tint, 80, 4);
  }
  overload(p: Pt) {
    this.shake(14);
    this.flash("#ff7a5c", 0.35);
    this.ring(p.x, p.y, "#ffcf6a", 190, 10, 0.6);
    this.ring(p.x, p.y, C.Electro, 130, 4, 0.45);
    for (let i = 0; i < 50; i++) {
      const a = rnd(0, 7);
      const v = rnd(120, 520);
      this.P(p.x, p.y, {
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v - 120,
        g: 600,
        c: i % 2 ? C.Pyro : C.Electro,
        size: rnd(2, 5),
        life: rnd(0.5, 1),
        shape: "streak",
      });
    }
    for (let i = 0; i < 12; i++)
      this.P(p.x + rnd(-16, 16), p.y + rnd(-16, 16), {
        vx: rnd(-50, 50),
        vy: rnd(-80, -20),
        c: "#3a2a2a",
        size: rnd(12, 24),
        life: 1.3,
        glow: false,
        shape: "puff",
      });
  }
  superconduct(p: Pt) {
    this.ring(p.x, p.y, C.Cryo, 140, 6, 0.5);
    for (let i = 0; i < 18; i++) {
      const a = rnd(0, 7);
      this.P(p.x, p.y, {
        vx: Math.cos(a) * rnd(120, 340),
        vy: Math.sin(a) * rnd(120, 340),
        g: 400,
        c: i % 3 ? C.Cryo : C.Electro,
        size: rnd(5, 9),
        life: 0.8,
        shape: "crystal",
        rot: a,
        vr: rnd(-9, 9),
      });
    }
    this.bolt(
      { x: p.x - 30, y: p.y - 40 },
      { x: p.x + 30, y: p.y + 20 },
      C.Electro,
      0.25,
    );
  }
  electroCharged(from: Pt | null, p: Pt) {
    if (from) this.bolt(from, p, C.Electro);
    this.shake(3);
    for (let i = 0; i < 10; i++) {
      const a = rnd(0, 7);
      this.P(p.x, p.y, {
        vx: Math.cos(a) * rnd(80, 260),
        vy: Math.sin(a) * rnd(80, 260),
        c: i % 2 ? "#e3c8ff" : C.Hydro,
        size: 2,
        life: 0.4,
        shape: "streak",
      });
    }
  }
  swirl(p: Pt, elColor: string) {
    this.shake(6);
    for (let i = 0; i < 60; i++) {
      const a = rnd(0, 6.28);
      const r = rnd(30, 150);
      this.P(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r * 0.5, {
        c: i % 3 ? C.Anemo : elColor,
        size: rnd(2, 4),
        life: rnd(0.8, 1.3),
        swirl: { cx: p.x, cy: p.y, a, r, sp: rnd(5, 9) },
      });
    }
    this.ring(p.x, p.y, C.Anemo, 170, 3, 0.8);
  }
  freeze(p: Pt) {
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * 6.28;
      this.P(p.x + Math.cos(a) * p.w * 0.4, p.y + Math.sin(a) * p.h * 0.35, {
        c: C.Cryo,
        size: rnd(7, 12),
        life: 1.4,
        shape: "crystal",
        rot: a,
        grow: true,
      });
    }
  }
  shatter(p: Pt) {
    this.shake(10);
    this.flash("#dff6ff", 0.22);
    this.ring(p.x, p.y, C.Cryo, 130, 7, 0.4);
    for (let i = 0; i < 30; i++) {
      const a = rnd(0, 7);
      const v = rnd(150, 420);
      this.P(p.x, p.y, {
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v - 80,
        g: 700,
        c: i % 4 ? C.Cryo : "#fff",
        size: rnd(5, 10),
        life: rnd(0.6, 1.1),
        shape: "crystal",
        rot: a,
        vr: rnd(-10, 10),
      });
    }
  }
  crystallize(p: Pt, elColor: string) {
    this.P(p.x, p.y, {
      c: C.Geo,
      size: Math.max(p.w, p.h) * 0.55,
      life: 0.6,
      shape: "hex",
      grow: true,
    });
    for (let i = 0; i < 14; i++) {
      const a = rnd(0, 7);
      this.P(p.x, p.y, {
        vx: Math.cos(a) * rnd(100, 280),
        vy: Math.sin(a) * rnd(100, 280) - 60,
        g: 500,
        c: i % 2 ? C.Geo : elColor,
        size: rnd(5, 9),
        life: 0.8,
        shape: "crystal",
        rot: a,
        vr: rnd(-8, 8),
      });
    }
  }
  /** Florecimiento: núcleo Dendro que late junto al objetivo. */
  core(p: Pt) {
    const x = p.x + rnd(-p.w * 0.3, p.w * 0.3);
    const y = p.y + p.h * 0.45;
    this.P(x, y, { c: C.Dendro, size: 9, life: 1.4, shape: "dot", drag: 1 });
    this.P(x, y, { c: "#e9fbe6", size: 4, life: 1.4, shape: "dot", drag: 1 });
    for (let i = 0; i < 10; i++)
      this.P(x, y, {
        vx: rnd(-60, 60),
        vy: rnd(-110, -30),
        c: C.Dendro,
        size: rnd(3, 5),
        life: 0.6,
        shape: "petal",
        rot: rnd(0, 7),
      });
  }
  bloomBurst(p: Pt) {
    this.shake(6);
    this.ring(p.x, p.y, C.Dendro, 120, 6, 0.45);
    for (let i = 0; i < 22; i++) {
      const a = rnd(0, 7);
      this.P(p.x, p.y, {
        vx: Math.cos(a) * rnd(100, 300),
        vy: Math.sin(a) * rnd(100, 300),
        c: i % 2 ? C.Dendro : "#e9fbe6",
        size: rnd(4, 7),
        life: 0.7,
        shape: "petal",
        rot: a,
        vr: 6,
      });
    }
  }
  /** Hiperflorecimiento: chispas que buscan al objetivo desde un núcleo. */
  hyperbloom(p: Pt) {
    const sx = p.x - 80;
    const sy = p.y + 40;
    this.ring(sx, sy, C.Electro, 60, 4, 0.3);
    for (let k = 0; k < 3; k++)
      this.shots.push({
        x0: sx,
        y0: sy,
        x1: p.x,
        y1: p.y,
        t: -k * 0.07,
        dur: 0.4,
        c: "#c58cff",
        arc: -110 - k * 35,
      });
    setTimeout(
      () => this.streaks(p, ["#e2c4ff", C.Dendro], 12),
      400 / this.rate(),
    );
  }
  burgeon(p: Pt) {
    this.shake(10);
    this.ring(p.x, p.y, C.Pyro, 170, 8, 0.5);
    this.streaks(p, [C.Pyro, C.Dendro, "#ffd27a"], 26, [120, 420], 400);
  }
  aggravate(p: Pt, spread: boolean) {
    if (spread) {
      this.ring(p.x, p.y, C.Dendro, 110, 5, 0.4);
      for (let i = 0; i < 14; i++) {
        const a = rnd(0, 7);
        this.P(p.x, p.y, {
          vx: Math.cos(a) * rnd(80, 260),
          vy: Math.sin(a) * rnd(80, 260),
          c: i % 2 ? C.Dendro : "#d9f7a8",
          size: rnd(4, 7),
          life: 0.7,
          shape: "petal",
          rot: a,
          vr: 6,
        });
      }
      return;
    }
    this.shake(6);
    this.flash(C.Electro, 0.14);
    for (let k = 0; k < 4; k++)
      this.bolt(
        { x: p.x + rnd(-40, 40), y: p.y - 170 },
        { x: p.x + rnd(-14, 14), y: p.y },
        k % 2 ? C.Electro : C.Dendro,
        0.3,
      );
    this.ring(p.x, p.y, C.Dendro, 100, 5, 0.4);
  }
  burn(p: Pt) {
    this.streaks(p, [C.Pyro, C.Dendro], 8, [40, 140]);
  }

  // ---------- Reacciones lunares ----------
  private moon(c: string, t = 2) {
    this.moonC = c;
    this.moonT = Math.max(this.moonT, t);
  }
  private moonPos() {
    return { x: this.W / 2, y: 70 };
  }
  lunarCharged(p: Pt) {
    this.moon("#c9a8ff");
    const m = this.moonPos();
    this.shake(7);
    this.flash("#c9a8ff", 0.12);
    this.bolt({ x: m.x + rnd(-20, 20), y: m.y + 30 }, p, "#c9a8ff", 0.4);
    this.ring(p.x, p.y, "#e3d4ff", 90, 5, 0.5);
    for (let k = 0; k < 12; k++) {
      const a = rnd(0, 7);
      this.P(p.x, p.y, {
        vx: Math.cos(a) * rnd(90, 280),
        vy: Math.sin(a) * rnd(90, 280),
        c: k % 2 ? "#e3d4ff" : C.Hydro,
        size: rnd(6, 10),
        life: 0.7,
        shape: "crescent",
        rot: a,
        vr: 8,
      });
    }
  }
  lunarBloom(p: Pt) {
    this.moon("#b8f0b0", 2.4);
    this.P(p.x, p.y, {
      c: C.Dendro,
      size: Math.max(p.w, p.h) * 0.5,
      life: 1,
      shape: "flower",
      grow: true,
      rot: rnd(0, 1),
    });
    this.P(p.x, p.y, {
      c: "#f4fff0",
      size: Math.max(p.w, p.h) * 0.2,
      life: 1,
      shape: "flower",
      grow: true,
      rot: 0.6,
    });
    const m = this.moonPos();
    setTimeout(() => {
      this.shake(4);
      this.ring(p.x, p.y, "#d4f7cf", 90, 4, 0.5);
      for (let k = 0; k < 16; k++)
        this.P(p.x + rnd(-20, 20), p.y, {
          vx: (m.x - p.x) * rnd(0.3, 0.7),
          vy: rnd(-340, -220),
          drag: 0.99,
          c: k % 3 ? "#e9fbe6" : C.Dendro,
          size: rnd(4, 7),
          life: rnd(0.9, 1.3),
          shape: "petal",
          rot: rnd(0, 7),
          vr: rnd(-6, 6),
        });
    }, 450 / this.rate());
  }
  lunarCrystal(p: Pt) {
    this.moon("#ffe7a3", 2.2);
    for (let k = 0; k < 3; k++)
      this.P(p.x + (k - 1) * 18, p.y - 220, {
        vy: 760,
        drag: 1,
        c: k === 1 ? C.Geo : "#cfe6ff",
        size: 8,
        life: 0.29,
        shape: "crystal",
      });
    setTimeout(() => {
      this.shake(8);
      this.flash("#ffe7a3", 0.12);
      this.P(p.x, p.y, {
        c: C.Geo,
        size: Math.max(p.w, p.h) * 0.6,
        life: 0.6,
        shape: "hex",
        grow: true,
      });
      for (let k = 0; k < 20; k++) {
        const a = rnd(0, 7);
        const v = rnd(140, 380);
        this.P(p.x, p.y, {
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v - 90,
          g: 650,
          c: k % 2 ? C.Geo : C.Hydro,
          size: rnd(5, 8),
          life: rnd(0.6, 1),
          shape: "crystal",
          rot: a,
          vr: rnd(-9, 9),
        });
      }
    }, 300 / this.rate());
  }

  private rate() {
    return Math.max(1, this.speed() * 0.75);
  }

  // ---------- Bucle ----------
  private frame = (now: number) => {
    const dt =
      Math.min(0.05, (now - this.last) / 1000) * Math.min(2, this.rate());
    this.last = now;
    const g = this.g;
    const W = this.W;
    const H = this.canvas.getBoundingClientRect().height;
    for (const s of this.shots) {
      s.t += dt;
      const k = Math.max(0, Math.min(1, s.t / s.dur));
      const x = s.x0 + (s.x1 - s.x0) * k;
      const y = s.y0 + (s.y1 - s.y0) * k + s.arc * Math.sin(k * Math.PI);
      if (s.t > 0)
        this.P(x, y, { c: s.c, size: rnd(2, 4), life: 0.25, drag: 0.9 });
      if (s.t >= s.dur) s.done = true;
    }
    this.shots = this.shots.filter((s) => !s.done);
    for (const p of this.parts) {
      if (p.swirl) {
        const s = p.swirl;
        s.a += s.sp * dt;
        s.r *= 0.985;
        p.x = s.cx + Math.cos(s.a) * s.r;
        p.y = s.cy + Math.sin(s.a) * s.r * 0.5 - (1 - p.life / p.max) * 40;
      } else {
        p.vy += p.g * dt;
        p.vx *= p.drag;
        p.vy *= p.drag;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vr * dt;
      }
      p.life -= dt;
    }
    this.parts = this.parts.filter((p) => p.life > 0);
    for (const r of this.rings) {
      r.life -= dt;
      r.r = r.max * (1 - Math.max(0, r.life / r.maxL) ** 2);
    }
    this.rings = this.rings.filter((r) => r.life > 0);
    for (const b of this.bolts) b.life -= dt;
    this.bolts = this.bolts.filter((b) => b.life > 0);
    this.moonT = Math.max(0, this.moonT - dt * 0.6);
    this.flashA = Math.max(0, this.flashA - dt * 1.6);

    g.clearRect(0, 0, W, H);
    if (this.moonT > 0) this.drawMoon(W);
    g.globalCompositeOperation = "lighter";
    for (const p of this.parts) if (p.shape !== "puff") this.drawPart(p);
    g.globalCompositeOperation = "source-over";
    for (const p of this.parts) if (p.shape === "puff") this.drawPart(p);
    for (const r of this.rings) {
      g.globalAlpha = Math.max(0, r.life / r.maxL);
      g.strokeStyle = r.c;
      g.lineWidth = r.w * (r.life / r.maxL) + 1;
      g.shadowColor = r.c;
      g.shadowBlur = 16;
      g.beginPath();
      g.ellipse(r.x, r.y, r.r, r.r * 0.55, 0, 0, 7);
      g.stroke();
      g.shadowBlur = 0;
    }
    g.globalAlpha = 1;
    for (const b of this.bolts) this.drawBolt(b);
    if (this.flashA > 0) {
      g.globalAlpha = this.flashA * 0.5;
      g.fillStyle = this.flashC;
      g.fillRect(0, 0, W, H);
      g.globalAlpha = 1;
    }
    this.raf = requestAnimationFrame(this.frame);
  };

  private drawMoon(W: number) {
    const g = this.g;
    const x = W / 2;
    const y = 70;
    g.save();
    g.globalAlpha = Math.min(1, this.moonT);
    g.shadowColor = this.moonC;
    g.shadowBlur = 40;
    g.fillStyle = this.moonC;
    g.beginPath();
    g.arc(x, y, 40, 0, 7);
    g.clip();
    g.beginPath();
    g.rect(x - 50, y - 50, 100, 100);
    g.arc(x + 18, y - 8, 36, 0, 7);
    g.fill("evenodd");
    g.restore();
  }

  private drawBolt(b: Bolt) {
    const g = this.g;
    const n = 9;
    g.strokeStyle = b.c;
    g.lineWidth = (4 * b.life) / b.max + 1;
    g.shadowColor = b.c;
    g.shadowBlur = 18;
    g.beginPath();
    g.moveTo(b.a.x, b.a.y);
    for (let i = 1; i < n; i++) {
      const t = i / n;
      g.lineTo(
        b.a.x + (b.b.x - b.a.x) * t + rnd(-14, 14),
        b.a.y + (b.b.y - b.a.y) * t + rnd(-14, 14),
      );
    }
    g.lineTo(b.b.x, b.b.y);
    g.stroke();
    g.strokeStyle = "#fff";
    g.lineWidth = 1.2;
    g.stroke();
    g.shadowBlur = 0;
  }

  private drawPart(p: Particle) {
    const g = this.g;
    const a = Math.max(0, p.life / p.max);
    g.globalAlpha = p.shape === "puff" ? a * 0.55 : a;
    g.fillStyle = p.c;
    g.strokeStyle = p.c;
    if (p.glow) {
      g.shadowColor = p.c;
      g.shadowBlur = 10;
    }
    const grow = p.grow ? Math.min(1, (1 - a) * 4) : 1;
    switch (p.shape) {
      case "streak":
        g.lineWidth = p.size;
        g.lineCap = "round";
        g.beginPath();
        g.moveTo(p.x, p.y);
        g.lineTo(p.x - p.vx * 0.03, p.y - p.vy * 0.03);
        g.stroke();
        break;
      case "crystal":
      case "shard": {
        const s = p.size * grow;
        g.save();
        g.translate(p.x, p.y);
        g.rotate(p.rot);
        g.beginPath();
        g.moveTo(0, -s * 1.6);
        g.lineTo(s * 0.5, 0);
        g.lineTo(0, s * 1.6);
        g.lineTo(-s * 0.5, 0);
        g.closePath();
        g.fill();
        g.restore();
        break;
      }
      case "crescent":
        g.save();
        g.translate(p.x, p.y);
        g.rotate(p.rot);
        g.lineWidth = 2.5;
        g.beginPath();
        g.arc(0, 0, p.size, -1.2, 1.2);
        g.stroke();
        g.restore();
        break;
      case "petal":
        g.save();
        g.translate(p.x, p.y);
        g.rotate(p.rot);
        g.beginPath();
        g.ellipse(0, 0, p.size, p.size * 0.45, 0, 0, 7);
        g.fill();
        g.restore();
        break;
      case "flower": {
        const s = p.size * Math.min(1, (1 - a) * 3.5);
        g.save();
        g.translate(p.x, p.y);
        g.rotate(p.rot + (1 - a) * 0.8);
        g.globalAlpha = a * 0.85;
        for (let k = 0; k < 5; k++) {
          g.rotate(1.2566);
          g.beginPath();
          g.ellipse(0, -s * 0.55, s * 0.28, s * 0.55, 0, 0, 7);
          g.fill();
        }
        g.restore();
        break;
      }
      case "hex": {
        const s = p.size * grow;
        g.save();
        g.translate(p.x, p.y);
        g.lineWidth = 3;
        g.beginPath();
        for (let k = 0; k < 6; k++) {
          const t = (k / 6) * 6.283 + 0.52;
          g.lineTo(Math.cos(t) * s, Math.sin(t) * s * 0.85);
        }
        g.closePath();
        g.stroke();
        g.globalAlpha = a * 0.18;
        g.fill();
        g.restore();
        break;
      }
      default:
        g.beginPath();
        g.arc(
          p.x,
          p.y,
          p.size * (p.shape === "puff" ? 1.6 - a * 0.6 : 1),
          0,
          7,
        );
        g.fill();
    }
    g.shadowBlur = 0;
    g.globalAlpha = 1;
  }
}
