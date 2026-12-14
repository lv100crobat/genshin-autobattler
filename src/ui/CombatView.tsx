import { useEffect, useMemo, useRef, useState } from 'react';
import type { CombatResult, FxEvent } from '../engine/combat';
import { REVIVE_TIME_PENALTY } from '../engine/config';
import { getChar } from '../engine/data';
import type { Element } from '../engine/types';
import { Card } from './Card';
import { boltSVG, EL_COLOR, FxStage } from './effects';

/** ×1 = el combate corre 3 veces más rápido que en tiempo real. */
const BASE_RATE = 3;

function Bar({ value, max, color, shield }: { value: number; max: number; color: string; shield?: number }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  const sp = shield ? Math.min(100 - pct, (shield / max) * 100) : 0;
  return (
    <div className="bar">
      <div className="bar-fill" style={{ width: `${pct}%`, background: color }} />
      {sp > 0 && <div className="bar-shield" style={{ left: `${pct}%`, width: `${sp}%` }} />}
    </div>
  );
}

/** Nombre corto de una habilidad, sacado del texto del kit ("Baron Bunny (10 s): ..."). */
function abilityName(charId: string, ability: 'skill' | 'burst'): string {
  const kit = getChar(charId).kit;
  return (ability === 'skill' ? kit.skillName : kit.burstName) ?? (ability === 'skill' ? 'Habilidad' : 'Definitiva');
}

interface Span {
  s: number;
  e: number;
}
type StatusMap = Record<string, { freeze: Span[]; burn: Span[]; quicken: Span[]; cloud: Span[] }>;

function buildStatuses(fx: FxEvent[]): StatusMap {
  const map: StatusMap = {};
  const get = (k: string) => (map[k] ??= { freeze: [], burn: [], quicken: [], cloud: [] });
  for (const e of fx) {
    if (e.type === 'status') get(e.tgt)[e.status].push({ s: e.t, e: e.t + e.dur });
    if (e.type === 'statusEnd') {
      const q = get(e.tgt)[e.status];
      const last = q[q.length - 1];
      if (last && last.e > e.t) last.e = e.t;
    }
  }
  return map;
}

const active = (spans: Span[], t: number) => spans.find((x) => x.s <= t && t < x.e);

function reactionColor(name: string, el: Element): string {
  if (name === 'Torbellino') return EL_COLOR.Anemo;
  if (name === 'Cristalizar') return EL_COLOR.Geo;
  if (name === 'Aceleración' || name === 'Propagación' || name === 'Núcleo Dendro') return EL_COLOR.Dendro;
  if (name === 'Hiperflorecimiento' || name === 'Rayo de Inazuma' || name === 'Nube lunar') return EL_COLOR.Electro;
  if (name === 'Cargado-Lunar') return '#cbb8ff';
  if (name === 'Florecimiento-Lunar') return '#c9f5b0';
  if (name === 'Cristalización-Lunar' || name === 'Núcleo lunar') return '#ffe9a8';
  if (name === 'Florecimiento ardiente') return EL_COLOR.Pyro;
  if (name === 'Fragmentación') return EL_COLOR.Cryo;
  if (name === 'Intensificación' || name === 'Superconductor' || name === 'Electrocargado') return EL_COLOR.Electro;
  if (name === 'Congelar') return EL_COLOR.Cryo;
  if (name === 'Sobrecarga' || name === 'Quemadura') return EL_COLOR.Pyro;
  return EL_COLOR[el];
}

function playReaction(fx: FxStage, key: string, name: string, el: Element) {
  switch (name) {
    case 'Torbellino':
      return fx.swirl(key, el);
    case 'Cristalizar':
      return fx.crystal(key, el);
    case 'Vaporizar':
      return fx.smoke(key, 'rgba(170,205,240,.7)');
    case 'Derretir':
      return fx.smoke(key, 'rgba(240,190,160,.7)');
    case 'Sobrecarga':
      return fx.overload(key);
    case 'Superconductor':
      return fx.superconduct(key);
    case 'Florecimiento':
      return fx.core(key);
    case 'Núcleo Dendro':
      return fx.bloom(key);
    case 'Hiperflorecimiento':
      return fx.hyperbloom(key);
    case 'Florecimiento ardiente':
      return fx.burgeon(key);
    case 'Fragmentación':
      return fx.shatter(key);
    case 'Electrocargado':
      fx.zap(key, 3);
      return fx.burst(key, { n: 8, color: [EL_COLOR.Electro, EL_COLOR.Hydro], size: [3, 6], dist: [20, 50], ms: 500 });
    case 'Propagación':
    case 'Intensificación':
      return fx.spreadAggravate(key, name);
    case 'Cargado-Lunar':
      return fx.lunarCharged(key);
    case 'Nube lunar':
      return fx.zap(key, 2);
    case 'Florecimiento-Lunar':
      return fx.lunarBloom(key);
    case 'Cristalización-Lunar':
      return fx.lunarCrystal(key);
    case 'Rayo de Inazuma':
      fx.flash(key);
      return fx.zap(key, 2);
    default:
      return; // Congelar, Quemadura y Aceleración se dibujan como estados sobre la carta.
  }
}

export function CombatView({ result, label, onDone }: { result: CombatResult; label: string; onDone: () => void }) {
  const [T, setT] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [paused, setPaused] = useState(false);
  const speedRef = useRef(1);
  const pausedRef = useRef(false);
  const skipRef = useRef(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const bannerRef = useRef<HTMLDivElement>(null);
  const veilRef = useRef<HTMLDivElement>(null);
  const clockRef = useRef<HTMLSpanElement>(null);

  speedRef.current = speed;
  pausedRef.current = paused;

  const statuses = useMemo(() => buildStatuses(result.fx), [result]);
  const allyInfo = useMemo(() => Object.fromEntries(result.allyInfo.map((a) => [a.key, a])), [result]);
  const done = T >= result.duration;

  useEffect(() => {
    const stage = stageRef.current!;
    const fx = new FxStage(stage, layerRef.current!, () => speedRef.current);
    let tt = 0;
    let idx = 0;
    let last = performance.now();
    let lastUi = 0;
    let raf = 0;

    const play = (e: FxEvent) => {
      switch (e.type) {
        case 'dmg': {
          const color = e.el ? EL_COLOR[e.el] : '#f2f2f2';
          fx.num(e.tgt, String(e.amount), color, e.crit ? 'crit' : e.kind === 'dot' ? 'small' : '');
          fx.flash(e.tgt);
          if (allyInfo[e.src] && (e.kind === 'normal' || e.kind === 'charged')) fx.proj(e.src, e.tgt, e.el ? color : '#f3e2c0', e.kind === 'charged' ? 5 : 3);
          else if (e.kind === 'skill' || e.kind === 'burst') fx.ring(e.tgt, color, 90);
          break;
        }
        case 'react':
          playReaction(fx, e.tgt, e.name, e.el);
          fx.num(e.tgt, e.name, reactionColor(e.name, e.el), 'react');
          break;
        case 'status':
          if (e.status === 'freeze') fx.freeze(e.tgt);
          if (e.status === 'burn') fx.ignite(e.tgt);
          if (e.status === 'quicken') fx.zap(e.tgt, 3);
          break;
        case 'hurt':
          if (e.tgt === 'taunt') {
            stage.querySelector('.token.taunt')?.animate([{ transform: 'scale(1.15)' }, { transform: 'scale(1)' }], { duration: 200 });
          } else {
            fx.num(e.tgt, `-${e.amount}`, '#ff8080', 'small');
            fx.flash(e.tgt);
          }
          break;
        case 'heal':
          fx.num(e.tgt, `+${e.amount}`, '#5fd07a');
          break;
        case 'cast': {
          const a = allyInfo[e.src];
          if (!a) break;
          const color = EL_COLOR[a.element];
          fx.banner(bannerRef.current, `${a.name} · ${abilityName(a.charId, e.ability)}`, color);
          fx.ring(e.src, color, e.ability === 'burst' ? 150 : 100);
          if (e.ability === 'burst') {
            fx.veil(veilRef.current);
            fx.shake();
          }
          break;
        }
        case 'revive':
          fx.ring(e.tgt, '#fff3b0', 160);
          fx.burst(e.tgt, { n: 18, color: '#fff3b0' });
          fx.num(e.tgt, `¡Revive! −${REVIVE_TIME_PENALTY} s`, '#fff3b0', 'react');
          clockRef.current?.animate([{ color: '#e05656', transform: 'scale(1.2)' }, { transform: 'scale(1)' }], { duration: 900 });
          break;
        case 'kill':
          fx.burst(e.tgt, { n: 10, color: '#ffffff' });
          break;
      }
    };

    const updateStatuses = (t: number) => {
      for (const [key, st] of Object.entries(statuses)) {
        const el = stage.querySelector(`[data-fx="${key}"]`);
        if (!el) continue;
        const dead = el.classList.contains('dead');
        const ice = el.querySelector('.ice') as HTMLElement | null;
        const face = el.querySelector('.face') as HTMLElement | null;
        const edge = el.querySelector('.edge') as HTMLElement | null;
        const bolts = el.querySelector('.bolts') as SVGElement | null;
        const cloud = el.querySelector('.lunar-cloud') as HTMLElement | null;
        if (!ice || !face || !edge || !bolts) continue;
        if (cloud) cloud.style.opacity = !dead && active(st.cloud, t) ? '1' : '0';
        const fz = !dead && active(st.freeze, t);
        if (fz) {
          const r = (fz.e - t) / (fz.e - fz.s);
          ice.style.opacity = '0.95';
          ice.style.clipPath = `inset(${((1 - r) * 100).toFixed(1)}% 0 0 0)`;
          if (Math.random() < 0.06) fx.drip(key);
        } else ice.style.opacity = '0';
        const b = !dead && active(st.burn, t);
        if (b) {
          const y = Math.min(100, ((t - b.s) / (b.e - b.s)) * 100);
          const m = `linear-gradient(to bottom,transparent ${y}%,#000 ${Math.min(100, y + 7)}%)`;
          face.style.maskImage = m;
          face.style.webkitMaskImage = m;
          edge.style.opacity = '1';
          edge.style.top = `${y}%`;
          if (Math.random() < 0.2) fx.ember(key, y);
        } else {
          face.style.maskImage = 'none';
          face.style.webkitMaskImage = 'none';
          edge.style.opacity = '0';
        }
        const q = !dead && active(st.quicken, t);
        if (q) {
          bolts.style.opacity = '1';
          if (Math.random() < 0.35) bolts.innerHTML = boltSVG();
        } else bolts.style.opacity = '0';
      }
    };

    const loop = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (skipRef.current) {
        skipRef.current = false;
        tt = result.duration;
        idx = result.fx.length;
        layerRef.current!.innerHTML = '';
        setT(tt);
      }
      if (!pausedRef.current && tt < result.duration) {
        tt = Math.min(result.duration, tt + dt * BASE_RATE * speedRef.current);
        while (idx < result.fx.length && result.fx[idx].t <= tt) play(result.fx[idx++]);
        if (now - lastUi > 80 || tt >= result.duration) {
          setT(tt);
          lastUi = now;
        }
      }
      updateStatuses(tt);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [result, statuses, allyInfo]);

  const fi = Number.isFinite(T) ? Math.floor(T / 0.5 + 1e-6) : 0;
  const frame = result.frames[Math.max(0, Math.min(result.frames.length - 1, fi))];
  const totalMax = frame.enemies.reduce((s, e) => s + e.maxHp, 0);
  const progress = frame.enemies.reduce((s, e) => s + (e.maxHp - e.hp), 0) / totalMax;
  const left = Math.max(0, frame.timeLimit - T);
  const events = result.events.filter((e) => e.t <= T).slice(-6).reverse();
  const tokens = result.fx.filter(
    (e): e is Extract<FxEvent, { type: 'token' }> =>
      e.type === 'token' && e.t <= T && T < e.until && !result.fx.some((x) => x.type === 'tokenEnd' && x.id === e.id && x.t <= T),
  );
  const maxDmg = Math.max(1, ...Object.values(result.damageByAlly));

  return (
    <div className="combat">
      <div className="combat-head">
        <h2>Combate {label}</h2>
        <div className="row">
          <button className={paused ? 'on' : ''} onClick={() => setPaused((p) => !p)} disabled={done}>
            {paused ? 'Seguir' : 'Pausa'}
          </button>
          {[1, 2, 4].map((s) => (
            <button key={s} className={speed === s ? 'on' : ''} onClick={() => setSpeed(s)}>
              ×{s}
            </button>
          ))}
          {!done && <button onClick={() => (skipRef.current = true)}>Saltar</button>}
        </div>
      </div>
      <div className="completion">
        <span>Tiempo</span>
        <Bar value={left} max={result.frames[0].timeLimit} color="#6f7aa0" />
        <span ref={clockRef} className="clock">
          {left.toFixed(1)} s
        </span>
        <span>Barra de completación</span>
        <Bar value={progress} max={1} color="#e0b33c" />
        <span>{Math.round(progress * 100)}%</span>
      </div>

      <div className="arena fx-stage" ref={stageRef}>
        <div className="side">
          <h3>Tu equipo</h3>
          {result.allyInfo.map((a) => {
            const f = frame.allies.find((x) => x.key === a.key)!;
            return (
              <div key={a.key} className={`fighter${f.shield > 0 ? ' has-shield' : ''}`} data-fx={a.key}>
                <div className="shield-ring" />
                <Card charId={a.charId} tier={a.tier} compact />
                <div className="fighter-bars">
                  <span className="zone-tag">
                    {a.zone === 'on' ? 'On-Field' : 'Off-Field'}
                    {!a.active && ' · sin habilidades en esta zona'}
                  </span>
                  {a.zone === 'on' && <Bar value={f.hp} max={f.maxHp} color="#5fae6b" shield={f.shield} />}
                  {a.active && (
                    <>
                      <span className="zone-tag">Habilidad / definitiva</span>
                      <div className="cd-row">
                        <Bar value={f.skill} max={1} color={EL_COLOR[a.element]} />
                        <Bar value={f.burst} max={1} color="#e0b33c" />
                      </div>
                    </>
                  )}
                </div>
              </div>
            );
          })}
          {tokens.length > 0 && (
            <div className="tokens">
              {tokens.map((tk) => (
                <div key={tk.id} className={`token${tk.taunt ? ' taunt' : ''}`}>
                  <b style={{ background: EL_COLOR[tk.el] }}>{tk.label[0]}</b>
                  {tk.label}
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="side">
          <h3>Enemigos</h3>
          {result.enemyInfo.map((e) => {
            const f = frame.enemies.find((x) => x.key === e.key)!;
            const dead = f.hp <= 0;
            return (
              <div key={e.key} className={`enemy${dead ? ' dead' : ''}`} data-fx={e.key}>
                <div className="por">
                  <div className="face" style={{ background: `linear-gradient(160deg, ${e.element ? EL_COLOR[e.element] + '99' : '#5b6075cc'}, #1b1f2a)` }}>
                    {e.name.slice(0, 2)}
                  </div>
                  <div className="edge" />
                  <svg className="bolts" viewBox="0 0 100 100" preserveAspectRatio="none" />
                  <div className="lunar-cloud" />
                  <div className="ice" />
                </div>
                <div className="enemy-info">
                  <div className="enemy-name">
                    {e.name}
                    {e.boss && <span className="badge boss">Jefe</span>}
                    {e.elite && <span className="badge elite">Élite</span>}
                    {f.aura && !dead && (
                      <span className="aura" style={{ background: EL_COLOR[f.aura] }}>
                        {f.aura}
                      </span>
                    )}
                  </div>
                  <Bar value={f.hp} max={f.maxHp} color="#d65151" />
                  <div className="small">
                    {f.hp} / {f.maxHp}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <div className="fx-veil" ref={veilRef} />
        <div className="fx-banner" ref={bannerRef} />
        <div className="fx-layer" ref={layerRef} />
        {done && (
          <div className="fx-summary">
            <div className="fx-summary-card">
              <h2 className={result.won ? 'win' : 'loss'}>{result.won ? '¡Victoria!' : 'Tiempo agotado'}</h2>
              <p className="small">
                Duración: {result.duration} s de {result.timeLimit} s disponibles
                {result.revives > 0 && ` · ${result.revives} ${result.revives === 1 ? 'revivida' : 'revividas'} (−${result.revives * REVIVE_TIME_PENALTY} s)`}
              </p>
              <p className="small">Daño por personaje</p>
              {result.allyInfo.map((a) => (
                <div key={a.key} className="drow">
                  <span>{a.name}</span>
                  <div className="bar">
                    <div className="bar-fill" style={{ width: `${(result.damageByAlly[a.key] / maxDmg) * 100}%`, background: EL_COLOR[a.element] }} />
                  </div>
                  <span>{Math.round(result.damageByAlly[a.key])}</span>
                </div>
              ))}
              <div className="row" style={{ justifyContent: 'flex-end', marginTop: 10 }}>
                <button className="primary" onClick={onDone}>
                  Ver resultado
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="events">
        {events.map((e, k) => (
          <div key={`${e.t}-${k}`}>
            <span className="t">{e.t.toFixed(1)}s</span> {e.text}
          </div>
        ))}
      </div>
    </div>
  );
}
