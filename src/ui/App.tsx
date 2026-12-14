import { useEffect, useState } from 'react';
import { BOND_BY_ID, bondMembers } from '../engine/bonds';
import type { CombatResult } from '../engine/combat';
import { BASE_STATS, BENCH_SIZE, MAP, REFRESH_COST, REVIVE_TIME_PENALTY, ROLE_MODS, XP_BUY_COST } from '../engine/config';
import { getChar } from '../engine/data';
import { nodeInfo } from '../engine/enemies';
import { GUILD_MISSIONS, GUILD_REWARD_TEXT, LEY_BY_ID, LEY_RARITY_LABEL, MEDAL_NAME, type LeyRarity } from '../engine/leylines';
import * as G from '../engine/game';
import type { GameState, NodeType } from '../engine/types';
import { Card } from './Card';
import { CombatView } from './CombatView';

const SAVE_KEY = 'genshin-autobattler-save-v1';
const NODE_LABEL: Record<NodeType, string> = { recompensa: 'Recompensa', combate: 'Combate', elite: 'Élite', jefe: 'Jefe' };

function loadSave(): GameState | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    return raw ? G.normalize(JSON.parse(raw) as GameState) : null;
  } catch {
    return null;
  }
}

function save(s: GameState | null) {
  try {
    if (s) localStorage.setItem(SAVE_KEY, JSON.stringify(s));
    else localStorage.removeItem(SAVE_KEY);
  } catch {
    /* el almacenamiento puede no estar disponible */
  }
}

export function App() {
  const [state, setState] = useState<GameState | null>(() => loadSave());
  const [error, setError] = useState<string | null>(null);
  const [combat, setCombat] = useState<CombatResult | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [detail, setDetail] = useState<string | null>(null);

  useEffect(() => save(state), [state]);
  useEffect(() => {
    if (!error) return;
    const id = setTimeout(() => setError(null), 2600);
    return () => clearTimeout(id);
  }, [error]);

  if (!state) return <Title onStart={() => setState(G.newGame())} hasSave={false} />;

  const act = (r: G.Result) => {
    if (r.ok) {
      setState(r.state);
      setError(null);
    } else setError(r.error);
  };

  const info = nodeInfo(state.node);

  if (state.phase === 'gameover' || state.phase === 'victory') {
    return (
      <Shell>
        <div className="end">
          <h1>{state.phase === 'victory' ? '¡Victoria!' : 'Fin de la partida'}</h1>
          <p>
            {state.phase === 'victory'
              ? `Completaste los 3 Planos con ${state.hp} de vida.`
              : `Tu vida llegó a 0 en el nodo ${info.label}.`}
          </p>
          <button
            className="primary"
            onClick={() => {
              setCombat(null);
              setState(G.newGame());
            }}
          >
            Jugar de nuevo
          </button>
        </div>
      </Shell>
    );
  }

  if (combat) {
    return (
      <Shell>
        <CombatView
          result={combat}
          label={`${info.label}${G.isMadness(state) ? ' · Locura' : ''}`}
          onDone={() => {
            setState(G.resolveNode(state, combat));
            setCombat(null);
          }}
        />
      </Shell>
    );
  }

  if (state.phase === 'ley' && state.leyOffer) {
    return (
      <Shell>
        <Header state={state} />
        <div className="result ley-choice">
          <h2>Disturbación de Líneas Ley · Nodo {info.label}</h2>
          <p className="small">Elige una. Las raras suben 10% el ataque, la defensa y la vida de los enemigos; las legendarias, 20%. Se acumula (ahora: +{Math.round(state.enemyBuff * 100)}%).</p>
          <div className="ley-options">
            {state.leyOffer.map((o, k) => {
              const d = LEY_BY_ID[o.id];
              return (
                <button key={k} className={`ley-card ${o.rarity}`} onClick={() => act(G.chooseLey(state, k))}>
                  <span className="ley-rarity">{LEY_RARITY_LABEL[o.rarity]}</span>
                  <strong>{d.name}</strong>
                  <span>{d.desc}</span>
                  {o.rarity !== 'comun' && <span className="ley-cost">Enemigos +{o.rarity === 'raro' ? 10 : 20}%</span>}
                </button>
              );
            })}
          </div>
        </div>
      </Shell>
    );
  }

  if (state.phase === 'result' && state.lastOutcome) {
    const o = state.lastOutcome;
    return (
      <Shell>
        <Header state={state} />
        <div className="result">
          <h2>
            Nodo {info.label}: {o.won ? 'victoria' : 'derrota'}
          </h2>
          <p>Barra de completación: {Math.round(o.completion * 100)}%</p>
          {o.damageTaken > 0 && <p className="loss">Pierdes {o.damageTaken} de vida.</p>}
          <ul>
            {o.moraBreakdown.map((b, k) => (
              <li key={k}>
                {b.label}: +{b.amount} Mora
              </li>
            ))}
            <li>Experiencia: +2</li>
            {o.extra.map((e, k) => (
              <li key={`x${k}`}>{e}</li>
            ))}
          </ul>
          <button className="primary" onClick={() => setState(G.nextNode(state))}>
            Ir al nodo {nodeInfo(state.node + 1).label}
          </button>
        </div>
      </Shell>
    );
  }

  // ---- Fase de tienda ----
  const bonds = G.currentBonds(state);
  const fightBlock = G.canFight(state);
  const adeptusOnField = G.fieldCharIds(state).filter((id) => getChar(id).bonds.includes('adeptus'));
  const sel = selected !== null && state.units[selected] ? selected : null;
  const selOnField = sel !== null && state.field.some((f) => f.uid === sel);
  const medalBadge = (uid: number) => (state.equipment[uid] ? <div className="medal-badge">🎖 {BOND_BY_ID[state.equipment[uid]]?.name}</div> : null);
  const zoneOk = (uid: number, zone: 'on' | 'off') => getChar(state.units[uid].charId).zones.includes(zone) || (state.units[uid].charId === 'fischl' && G.hasLey(state, 'waltz'));
  const gLvl = G.guildLevel(state);

  return (
    <Shell>
      <Header state={state} />
      <MapStrip node={state.node} madness={state.madness ?? []} />
      {error && <div className="toast">{error}</div>}
      {detail && <DetailModal charId={detail} onClose={() => setDetail(null)} />}
      {state.commission && (
        <div className="modal-bg">
          <div className="modal">
            <h2>Comisión de copia{state.commission.premium ? ' premium' : ''}</h2>
            <p className="small">Elige un personaje: recibes una copia base.</p>
            <div className="cards">
              {state.commission.options.map((id) => (
                <Card key={id} charId={id} onClick={() => act(G.chooseCommission(state, id))} />
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="layout">
        <main>
          <section className="panel">
            <div className="panel-head">
              <h2>Tienda</h2>
              <div className="row">
                <button onClick={() => act(G.refreshShop(state))}>
                  Refrescar ({state.freeRefreshes > 0 ? `gratis ×${state.freeRefreshes}` : `${REFRESH_COST} Mora`})
                </button>
                <button onClick={() => act(G.toggleLock(state))}>{state.shopLocked ? '🔒 Bloqueada' : '🔓 Bloquear'}</button>
                <button onClick={() => act(G.buyXp(state))}>Comprar 4 XP ({XP_BUY_COST} Mora)</button>
              </div>
            </div>
            <div className="cards">
              {state.shop.map((id, slot) =>
                id ? (
                  <Card key={slot} charId={id} showCost onClick={() => act(G.buy(state, slot))}>
                    <button
                      className="details-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        setDetail(id);
                      }}
                    >
                      Detalles
                    </button>
                  </Card>
                ) : (
                  <div key={slot} className="card empty">Vendido</div>
                ),
              )}
            </div>
          </section>

          <section className="panel">
            <div className="panel-head">
              <h2>
                Campo ({G.fieldUsed(state)}/{G.fieldCapacity(state)})
              </h2>
              <button className="primary" disabled={!!fightBlock} title={fightBlock ?? ''} onClick={() => setCombat(G.runCombat(state))}>
                ⚔ Combatir: {NODE_LABEL[info.type]} {info.label}
                {G.isMadness(state) && ' · Locura (+75% vida y ataque)'}
              </button>
            </div>
            {(['on', 'off'] as const).map((zone) => (
              <div key={zone} className="zone">
                <h3>
                  {zone === 'on'
                    ? `On-Field: atacan y reciben golpes. No caen: al llegar a 0 reviven con 70% de vida y el combate pierde ${REVIVE_TIME_PENALTY} s. El primero va al frente.`
                    : 'Off-Field: no atacan ni reciben daño; solo usan sus habilidades.'}
                </h3>
                <div className="cards">
                  {state.field
                    .filter((f) => f.zone === zone)
                    .map((f) => (
                      <Card
                        key={f.uid}
                        charId={state.units[f.uid].charId}
                        tier={state.units[f.uid].tier}
                        stars={state.units[f.uid].stars}
                        selected={sel === f.uid}
                        onClick={() => setSelected(f.uid)}
                        warning={zoneOk(f.uid, f.zone) ? undefined : 'Sin habilidades aquí'}
                      >
                        {medalBadge(f.uid)}
                      </Card>
                    ))}
                  {!state.field.some((f) => f.zone === zone) && <div className="hint">Vacío</div>}
                </div>
              </div>
            ))}
          </section>

          <section className="panel">
            <h2>
              Banca ({state.bench.length}/{BENCH_SIZE})
            </h2>
            <div className="cards">
              {state.bench.map((uid) => (
                <Card key={uid} charId={state.units[uid].charId} tier={state.units[uid].tier} stars={state.units[uid].stars} selected={sel === uid} onClick={() => setSelected(uid)}>
                  {medalBadge(uid)}
                </Card>
              ))}
              {state.bench.length === 0 && <div className="hint">Compra personajes en la tienda.</div>}
            </div>
          </section>

          {sel !== null && (
            <section className="panel selection">
              <strong>
                {getChar(state.units[sel].charId).name} (Tier {state.units[sel].tier})
              </strong>
              <div className="row">
                {selOnField ? (
                  <>
                    <button onClick={() => act(G.setZone(state, sel, state.field.find((f) => f.uid === sel)!.zone === 'on' ? 'off' : 'on'))}>
                      Pasar a {state.field.find((f) => f.uid === sel)!.zone === 'on' ? 'Off-Field' : 'On-Field'}
                    </button>
                    {state.field.find((f) => f.uid === sel)!.zone === 'on' && <button onClick={() => act(G.moveToFront(state, sel))}>Poner primero</button>}
                    <button onClick={() => act(G.moveToBench(state, sel))}>A la banca</button>
                  </>
                ) : (
                  <>
                    <button onClick={() => act(G.moveToField(state, sel, 'on'))}>Al campo (On-Field)</button>
                    <button onClick={() => act(G.moveToField(state, sel, 'off'))}>Al campo (Off-Field)</button>
                  </>
                )}
                <button
                  className="danger"
                  onClick={() => {
                    act(G.sell(state, sel));
                    setSelected(null);
                  }}
                >
                  Vender (+{G.sellValue(state.units[sel])} Mora)
                </button>
                <button onClick={() => setSelected(null)}>Cerrar</button>
              </div>
              {state.diplomas > 0 && (
                <div className="row equip">
                  <button onClick={() => act(G.useDiploma(state, sel))}>🎓 Usar Diploma de Egreso (Tier 3)</button>
                </div>
              )}
              <div className="row equip">
                {state.equipment[sel] ? (
                  <>
                    <span className="small">Equipada: {MEDAL_NAME[state.equipment[sel]]}</span>
                    <button disabled={state.hammers <= 0} onClick={() => act(G.useHammer(state, sel))}>
                      🔨 Quitar con Martillo ({state.hammers})
                    </button>
                  </>
                ) : (
                  [...new Set(state.medals)].map((m) => (
                    <button key={m} disabled={getChar(state.units[sel].charId).bonds.includes(m)} onClick={() => act(G.equipMedal(state, sel, state.medals.indexOf(m)))}>
                      🎖 Equipar {MEDAL_NAME[m]}
                    </button>
                  ))
                )}
              </div>
              <KitInfo charId={state.units[sel].charId} />
            </section>
          )}
        </main>

        <aside>
          <section className="panel">
            <h2>Lazos</h2>
            {bonds.length === 0 && <div className="hint">Pon personajes en el campo para activar lazos.</div>}
            {bonds.map((b) => (
              <div key={b.def.id} className={`bond${b.level >= 0 ? ' active' : ''}${!b.def.implemented ? ' wip' : ''}`}>
                <div className="bond-head">
                  <strong>{b.def.name}</strong>
                  <span>
                    {b.count} / {b.def.thresholds.join(' · ')}
                  </span>
                </div>
                <div className="small">{b.level >= 0 ? b.def.tiers[b.level] : `Activa con ${b.def.thresholds[0]}: ${b.def.tiers[0]}`}</div>
                {b.def.note && <div className="small note">{b.def.note}</div>}
                {b.def.id === 'yokai' && b.level >= 0 && (
                  <select value={G.yokaiChosen(state) ?? ''} onChange={(e) => act(G.setYokaiChoice(state, Number(e.target.value)))}>
                    {G.yokaiOnField(state).map((uid) => (
                      <option key={uid} value={uid}>
                        Elegido: {getChar(state.units[uid].charId).name}
                      </option>
                    ))}
                  </select>
                )}
                {b.def.id === 'yokai' && <div className="small">Bono permanente del elegido: +{Math.round(state.yokai.bonus * 100)}% ataque y vida (pasa al nuevo elegido si lo cambias)</div>}
                {b.def.id === 'iudex' && <div className="small">Vida extra permanente de Neuvillette: +{Math.round(state.iudex * 100)}%</div>}
                {b.def.id === 'sumeru' && (
                  <div className="small">
                    Grado {state.sumeru.grade}/10 · {state.sumeru.points}/10 puntos
                    {state.sumeru.grade < 10 && ` · Siguiente: ${G.sumeruGradeReward(state.sumeru.grade + 1)}`}
                  </div>
                )}
                {b.def.id === 'red' && <div className="small">Nefer se une ahora a: {G.neferBond(state) === 'sumeru' ? 'Sumeru' : 'Nod Krai'}</div>}
                {b.def.id === 'red' && (
                  <select value={state.neferChoice} onChange={(e) => act(G.setNeferChoice(state, e.target.value as 'sumeru' | 'nodkrai'))}>
                    <option value="sumeru">En empate: Sumeru</option>
                    <option value="nodkrai">En empate: Nod Krai</option>
                  </select>
                )}
                {b.def.id === 'hexerei' &&
                  b.level >= 0 &&
                  G.hexereiChosen(state).map((uid, slot) => (
                    <select key={slot} value={uid} onChange={(e) => act(G.setHexereiChoice(state, slot, Number(e.target.value)))}>
                      {G.hexereiOnField(state).map((u) => (
                        <option key={u} value={u}>
                          Elegido {slot + 1}: {getChar(state.units[u].charId).name}
                        </option>
                      ))}
                    </select>
                  ))}
                {b.def.id === 'crecimiento' &&
                  Object.values(state.units)
                    .filter((u) => u.charId === 'mavuika')
                    .map((u) => (
                      <div key={u.uid} className="small">
                        Mavuika {u.stars ?? 2}★ · {u.growth ?? 0}/3 combates para la siguiente estrella
                      </div>
                    ))}
                {b.def.id === 'trilunar' && state.triLunar?.node === state.node && state.units[state.triLunar.uid] && (
                  <div className="small">Bendecido en este nodo: {getChar(state.units[state.triLunar.uid].charId).name}</div>
                )}
                {b.def.id === 'rescate' && !state.rescate.given && <div className="small">Combates con los tres juntos: {state.rescate.combats}/2</div>}
                {b.def.id === 'adeptus' && b.level >= 0 && (
                  <select value={state.adeptusChoice ?? adeptusOnField[0]} onChange={(e) => act(G.setAdeptusChoice(state, e.target.value))}>
                    {adeptusOnField.map((id) => (
                      <option key={id} value={id}>
                        Elegido: {getChar(id).name}
                      </option>
                    ))}
                  </select>
                )}
                <div className="small members">{bondMembers(b.def.id).map((id) => getChar(id).name).join(', ')}</div>
              </div>
            ))}
          </section>
          {(state.leyLines.length > 0 || state.enemyBuff > 0) && (
            <section className="panel">
              <h2>Líneas Ley</h2>
              {state.enemyBuff > 0 && <div className="small loss">Enemigos: +{Math.round(state.enemyBuff * 100)}% ataque, defensa y vida</div>}
              {state.leyLines.map((id) => (
                <div key={id} className={`ley-line ${LEY_BY_ID[id].rarity as LeyRarity}`} title={LEY_BY_ID[id].desc}>
                  <strong>{LEY_BY_ID[id].name}</strong>
                  <div className="small">{LEY_BY_ID[id].desc}</div>
                </div>
              ))}
            </section>
          )}
          {(state.medals.length > 0 || state.hammers > 0 || state.diplomas > 0) && (
            <section className="panel">
              <h2>Inventario</h2>
              {state.medals.map((m, k) => (
                <div key={k} className="small">🎖 {MEDAL_NAME[m]}: selecciona un personaje para equiparla.</div>
              ))}
              {state.hammers > 0 && <div className="small">🔨 Martillo de Herrero ×{state.hammers}: quita el equipamiento de un personaje.</div>}
              {state.diplomas > 0 && <div className="small">🎓 Diploma de Egreso ×{state.diplomas}: selecciona un personaje de Sumeru para subirlo a Tier 3.</div>}
            </section>
          )}
          {(gLvl >= 0 || Object.keys(state.guild.missions).length > 0) && (
            <section className="panel">
              <h2>Misiones del Gremio</h2>
              <div className="small">Una misión por escalón. Solo avanza y se completa mientras su escalón esté activo.</div>
              {[0, 1, 2, 3].map((tier) => {
                const picked = GUILD_MISSIONS.find((m) => m.tier === tier && state.guild.missions[m.id]);
                if (!picked && tier > gLvl) return null;
                return (
                  <div key={tier} className="guild-tier">
                    <h3>
                      Escalón {tier + 1} ({tier + 1} {tier ? 'miembros' : 'miembro'})
                    </h3>
                    {picked ? (
                      (() => {
                        const done = state.guild.done.includes(picked.id);
                        const [cur, goal] = G.missionProgress(state, picked.id);
                        return (
                          <div className={`bond${done ? '' : ' active'}`}>
                            <strong>{picked.text}</strong>
                            <div className="small">
                              {done ? 'Completada' : `Progreso: ${cur}/${goal}`} · Recompensa: {GUILD_REWARD_TEXT[picked.reward]}
                            </div>
                            {!done && gLvl < tier && <div className="small loss">Pausada: necesitas {tier + 1} miembros del Gremio.</div>}
                          </div>
                        );
                      })()
                    ) : (
                      GUILD_MISSIONS.filter((m) => m.tier === tier).map((m) => (
                        <div key={m.id} className="bond">
                          <strong>{m.text}</strong>
                          <div className="small">Recompensa: {GUILD_REWARD_TEXT[m.reward]}</div>
                          {m.available === false ? (
                            <div className="small">No disponible en esta versión</div>
                          ) : (
                            <button onClick={() => act(G.acceptMission(state, m.id))}>Elegir</button>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                );
              })}
            </section>
          )}
          <section className="panel log">
            <h2>Registro</h2>
            {state.log
              .slice(-8)
              .reverse()
              .map((l, k) => (
                <div key={k} className="small">
                  {l}
                </div>
              ))}
          </section>
          <button
            className="danger subtle"
            onClick={() => {
              if (typeof window !== 'undefined') {
                setCombat(null);
                setSelected(null);
                setState(G.newGame());
              }
            }}
          >
            Reiniciar partida
          </button>
        </aside>
      </div>
    </Shell>
  );
}

function DetailModal({ charId, onClose }: { charId: string; onClose: () => void }) {
  const c = getChar(charId);
  const base = BASE_STATS[c.rarity];
  const role = ROLE_MODS[c.role];
  return (
    <div className="modal-bg" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <Card charId={charId} showCost />
          <div>
            <h2>{c.name}</h2>
            <p className="small">
              {c.rarity}★ · {c.region} · {c.element}
            </p>
            <p className="small">
              Tier 1: {Math.round(base.hp * role.hp)} de vida · {Math.round(base.atk * role.atk)} de ataque · {base.def} de defensa
            </p>
            <p className="small">
              <b>Lazos:</b> {c.bonds.map((b) => BOND_BY_ID[b]?.name ?? b).join(', ')}
            </p>
          </div>
        </div>
        <KitInfo charId={charId} />
        <div className="row" style={{ justifyContent: 'flex-end', marginTop: 12 }}>
          <button onClick={onClose}>Cerrar</button>
        </div>
      </div>
    </div>
  );
}

function KitInfo({ charId }: { charId: string }) {
  const c = getChar(charId);
  return (
    <ul className="kit">
      <li>
        <b>Usa habilidades en:</b> {c.zones.length > 1 ? 'On-Field y Off-Field' : c.zones[0] === 'on' ? 'On-Field' : 'Off-Field'}
      </li>
      {c.kit.skill && (
        <li>
          <b>Habilidad{c.kit.skillName ? ` · ${c.kit.skillName}` : ''}</b> {c.kit.skill}
        </li>
      )}
      {c.kit.burst && (
        <li>
          <b>Definitiva{c.kit.burstName ? ` · ${c.kit.burstName}` : ''}</b> {c.kit.burst}
        </li>
      )}
      {c.kit.passive && (
        <li>
          <b>Pasiva:</b> {c.kit.passive}
        </li>
      )}
    </ul>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="app">
      {children}
      <footer>
        Proyecto de fans no oficial y sin fines de lucro, inspirado en Genshin Impact. Genshin Impact, sus personajes y nombres son propiedad de
        HoYoverse (COGNOSPHERE PTE. LTD.). Este proyecto no está afiliado ni respaldado por HoYoverse.
      </footer>
    </div>
  );
}

function Header({ state }: { state: GameState }) {
  const need = G.xpNeeded(state);
  return (
    <header className="hud">
      <div className="title">Genshin Autobattler</div>
      <div className="stat">
        ❤ {state.hp}/{state.maxHp ?? 100}
      </div>
      <div className="stat">🪙 {state.mora} Mora</div>
      <div className="stat">
        Nivel {state.level} {need ? `(${state.xp}/${need} XP)` : '(máx.)'}
      </div>
      <div className="stat">
        Racha: {state.winStreak ? `${state.winStreak} ${state.winStreak === 1 ? 'victoria' : 'victorias'}` : state.lossStreak ? `${state.lossStreak} ${state.lossStreak === 1 ? 'derrota' : 'derrotas'}` : '—'}
      </div>
    </header>
  );
}

function MapStrip({ node, madness }: { node: number; madness: number[] }) {
  return (
    <div className="map">
      {MAP.map((plane, p) => (
        <div key={p} className="plane">
          <span className="plane-label">Plano {p + 1}</span>
          {plane.map((type, i) => {
            const n = p * 6 + i;
            return (
              <span
                key={i}
                className={`node ${type}${n === node ? ' current' : ''}${n < node ? ' done' : ''}${madness.includes(n) ? ' madness' : ''}`}
                title={`${p + 1}-${i + 1}: ${NODE_LABEL[type]}${madness.includes(n) ? ' · Locura (+75% vida y ataque)' : ''}`}
              >
                {type === 'jefe' ? '☠' : type === 'elite' ? '◆' : type === 'recompensa' ? '🎁' : '⚔'}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
}

function Title({ onStart }: { onStart: () => void; hasSave: boolean }) {
  return (
    <Shell>
      <div className="end">
        <h1>Genshin Autobattler</h1>
        <p>Arma tu equipo en la tienda, activa lazos y supera los 3 Planos. El combate es automático.</p>
        <ul className="rules">
          <li>Compra personajes con Mora. 3 copias iguales suben de Tier (9 copias para Tier 3).</li>
          <li>On-Field: atacan y reciben golpes; si caen, reviven pero el combate pierde {REVIVE_TIME_PENALTY} s. Off-Field: no atacan ni reciben daño, solo usan habilidades.</li>
          <li>Cada personaje usa sus habilidades solo en su zona (toca una carta o "Detalles" para ver su kit).</li>
          <li>En los Planos 2 y 3, algunos nodos marcados en morado tienen Locura: enemigos con +75% de vida y ataque.</li>
          <li>Al iniciar los nodos 1-3, 2-2 y 3-2 eliges una Línea Ley: las raras y legendarias son más fuertes pero endurecen a los enemigos.</li>
          <li>Las medallas dan su lazo a quien las equipa. El Martillo de Herrero las quita (los nodos de Recompensa dan 2).</li>
          <li>Si no completas un combate, pierdes vida. Llega al final con vida para ganar.</li>
        </ul>
        <button className="primary" onClick={onStart}>
          Nueva partida
        </button>
        <p className="small">Versión mínima: Mondstadt, Liyue y Fontaine ({Object.keys(BOND_BY_ID).length} lazos).</p>
      </div>
    </Shell>
  );
}
