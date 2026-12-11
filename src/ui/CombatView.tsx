import { useEffect, useMemo, useState } from 'react';
import type { CombatResult } from '../engine/combat';
import { Card, ELEMENT_COLOR } from './Card';

const FRAME_MS = 110;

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

export function CombatView({ result, label, onDone }: { result: CombatResult; label: string; onDone: () => void }) {
  const [i, setI] = useState(0);
  const last = result.frames.length - 1;
  const done = i >= last;

  useEffect(() => {
    if (done) return;
    const id = setInterval(() => setI((x) => Math.min(last, x + 1)), FRAME_MS);
    return () => clearInterval(id);
  }, [done, last]);

  const frame = result.frames[i];
  const events = useMemo(() => result.events.filter((e) => e.t <= frame.t).slice(-8).reverse(), [frame.t, result.events]);
  const totalMax = frame.enemies.reduce((s, e) => s + e.maxHp, 0);
  const progress = frame.enemies.reduce((s, e) => s + (e.maxHp - e.hp), 0) / totalMax;

  return (
    <div className="combat">
      <div className="combat-head">
        <h2>Combate {label}</h2>
        <span>
          {frame.t.toFixed(1)} s / {frame.timeLimit} s{result.revives > 0 && frame.timeLimit < result.frames[0].timeLimit ? ' (tiempo reducido por revivir)' : ''}
        </span>
      </div>
      <div className="completion">
        <span>Barra de completación</span>
        <Bar value={progress} max={1} color="#e0b33c" />
        <span>{Math.round(progress * 100)}%</span>
      </div>

      <div className="arena">
        <div className="side">
          <h3>Tu equipo</h3>
          {result.allyInfo.map((a) => {
            const f = frame.allies.find((x) => x.key === a.key)!;
            return (
              <div key={a.key} className={`fighter${f.hp <= 0 ? ' dead' : ''}`}>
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
                        <Bar value={f.skill} max={1} color={ELEMENT_COLOR[a.element]} />
                        <Bar value={f.burst} max={1} color="#e0b33c" />
                      </div>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
        <div className="side">
          <h3>Enemigos</h3>
          {result.enemyInfo.map((e) => {
            const f = frame.enemies.find((x) => x.key === e.key)!;
            return (
              <div key={e.key} className={`enemy${f.hp <= 0 ? ' dead' : ''}`}>
                <div className="enemy-name">
                  {e.name}
                  {e.boss && <span className="badge boss">Jefe</span>}
                  {e.elite && <span className="badge elite">Élite</span>}
                  {f.aura && f.hp > 0 && (
                    <span className="aura" style={{ background: ELEMENT_COLOR[f.aura] }}>
                      {f.aura}
                    </span>
                  )}
                </div>
                <Bar value={f.hp} max={f.maxHp} color="#d65151" />
                <div className="small">
                  {f.hp} / {f.maxHp}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="events">
        {events.map((e, k) => (
          <div key={k}>
            <span className="t">{e.t.toFixed(1)}s</span> {e.text}
          </div>
        ))}
      </div>

      <div className="actions">
        {!done && <button onClick={() => setI(last)}>Saltar animación</button>}
        {done && (
          <>
            <strong className={result.won ? 'win' : 'loss'}>{result.won ? '¡Victoria!' : 'Tiempo agotado o equipo derrotado'}</strong>
            <button className="primary" onClick={onDone}>
              Ver resultado
            </button>
          </>
        )}
      </div>
    </div>
  );
}
