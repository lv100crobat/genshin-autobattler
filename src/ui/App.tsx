import { useEffect, useLayoutEffect, useState } from "react";
import {
  adeptusBonusText,
  BOND_BY_ID,
  BOND_VALUES,
  bondMembers,
} from "../engine/bonds";
import type { CombatResult } from "../engine/combat";
import {
  BASE_STATS,
  BENCH_SIZE,
  MAP,
  REFRESH_COST,
  REVIVE_TIME_PENALTY,
  ROLE_MODS,
  XP_BUY_COST,
} from "../engine/config";
import { getChar } from "../engine/data";
import { nodeInfo, TRIBE_BY_ID } from "../engine/enemies";
import { BLESSING_BY_ID } from "../engine/blessings";
import {
  GUILD_MISSIONS,
  GUILD_REWARD_TEXT,
  LEY_BY_ID,
  LEY_RARITY_LABEL,
  MEDAL_NAME,
  type LeyRarity,
} from "../engine/leylines";
import * as G from "../engine/game";
import type { GameState, NodeType } from "../engine/types";
import { Card } from "./Card";
import { CombatView } from "./CombatView";
import { DetailModal, KitInfo, Shell, StatsTable } from "./common";
import { Encyclopedia, StartMenu } from "./Menu";
import { ItemArt } from "./ItemArt";
import { ItemChip, itemTooltip } from "./ItemChip";
import { MedalIcon } from "./Medal";
import { PotionIcon } from "./PotionIcon";
import {
  BASIC_ITEMS,
  combineItems,
  isBasicItem,
  ITEM_BY_ID,
} from "../engine/items";
import { recordProgress } from "./progress";
import { tr } from "./i18n";
import { playScreenTransition } from "./transition";

const SAVE_KEY = "genshin-autobattler-save-v1";
const NODE_LABEL: Record<NodeType, string> = {
  recompensa: "Recompensa",
  combate: "Combate",
  elite: "Élite",
  jefe: "Jefe",
};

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
  // Unidad que se está arrastrando (para mostrar la casilla de venta).
  const [dragUid, setDragUid] = useState<number | null>(null);
  // Objetos del inventario elegidos para combinar (índices).
  const [pickItems, setPickItems] = useState<number[]>([]);
  const itemCount = state?.items?.length ?? 0;
  useEffect(() => setPickItems([]), [itemCount]);
  const [overSell, setOverSell] = useState(false);
  const [screen, setScreen] = useState<"menu" | "game" | "enciclopedia">(
    "menu",
  );

  // Transición Constelación: la pantalla nueva aparece desenfocada y destellan estrellas.
  const viewKey = `${screen}:${state?.phase ?? ""}:${combat ? "combate" : ""}`;
  useLayoutEffect(() => {
    playScreenTransition();
  }, [viewKey]);

  useEffect(() => {
    save(state);
    if (state) recordProgress(state);
  }, [state]);
  useEffect(() => {
    if (!error) return;
    const id = setTimeout(() => setError(null), 2600);
    return () => clearTimeout(id);
  }, [error]);

  const startNew = () => {
    setCombat(null);
    setSelected(null);
    setState(G.newGame());
    setScreen("game");
  };
  if (screen === "enciclopedia")
    return <Encyclopedia onBack={() => setScreen("menu")} />;
  if (screen === "menu" || !state) {
    const canContinue =
      !!state && state.phase !== "gameover" && state.phase !== "victory";
    return (
      <StartMenu
        hasSave={canContinue}
        onContinue={() => setScreen("game")}
        onNew={startNew}
        onEncyclopedia={() => setScreen("enciclopedia")}
      />
    );
  }
  const toMenu = () => {
    setSelected(null);
    setScreen("menu");
  };

  const act = (r: G.Result) => {
    if (r.ok) {
      setState(r.state);
      setError(null);
    } else setError(r.error);
  };

  const info = nodeInfo(state.node);

  if (state.phase === "gameover" || state.phase === "victory") {
    return (
      <Shell>
        <div className="end">
          <h1>
            {state.phase === "victory"
              ? tr("¡Victoria!")
              : tr("Fin de la partida")}
          </h1>
          <p>
            {state.phase === "victory"
              ? tr("Completaste los 3 Planos con {0} de vida.", state.hp)
              : tr("Tu vida llegó a 0 en el nodo {0}.", info.label)}
          </p>
          <div className="row" style={{ justifyContent: "center" }}>
            <button className="primary" onClick={startNew}>
              {tr("Jugar de nuevo")}
            </button>
            <button onClick={() => setScreen("enciclopedia")}>
              {tr("Enciclopedia")}
            </button>
            <button onClick={toMenu}>{tr("Menú")}</button>
          </div>
        </div>
      </Shell>
    );
  }

  if (combat) {
    return (
      <Shell>
        <CombatView
          result={combat}
          label={`${info.label}${G.isMadness(state) ? tr(" · Locura") : ""}`}
          onDone={() => {
            setState(G.resolveNode(state, combat));
            setCombat(null);
          }}
        />
      </Shell>
    );
  }

  if (state.phase === "ley" && state.leyOffer) {
    return (
      <Shell>
        <Header state={state} />
        <div className="result ley-choice">
          <h2>{tr("Disturbación de Líneas Ley · Nodo {0}", info.label)}</h2>
          <p className="small">
            {tr(
              "Elige una. Las raras suben 10% el ataque, la defensa y la vida de los enemigos; las legendarias, 20%. Se acumula (ahora: +{0}%).",
              Math.round(state.enemyBuff * 100),
            )}
          </p>
          <div className="ley-options">
            {state.leyOffer.map((o, k) => {
              const d = LEY_BY_ID[o.id];
              return (
                <button
                  key={k}
                  className={`ley-card ${o.rarity}`}
                  onClick={() => act(G.chooseLey(state, k))}
                >
                  <span className="ley-rarity">
                    {LEY_RARITY_LABEL[o.rarity]}
                  </span>
                  <strong>{d.name}</strong>
                  <span>{d.desc}</span>
                  {o.free && (
                    <span className="ley-cost">
                      {tr("No sube la dificultad")}
                    </span>
                  )}
                  {o.rarity !== "comun" && !o.free && (
                    <span className="ley-cost">
                      {tr("Enemigos +{0}%", o.rarity === "raro" ? 10 : 20)}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          {state.leyLines.includes("irminsul") && (
            <div
              className="row"
              style={{ justifyContent: "center", marginTop: 12 }}
            >
              <button
                disabled={(state.run.leyRefreshes ?? 0) >= 3}
                onClick={() => act(G.refreshLey(state))}
              >
                ↻ Refrescar (Irminsul) · {3 - (state.run.leyRefreshes ?? 0)}{" "}
                restantes
              </button>
            </div>
          )}
        </div>
      </Shell>
    );
  }

  if (state.phase === "result" && state.lastOutcome) {
    const o = state.lastOutcome;
    return (
      <Shell>
        <Header state={state} />
        <div className="result">
          <h2>
            {tr(
              "Nodo {0}: {1}",
              info.label,
              o.won ? tr("victoria") : tr("derrota"),
            )}
          </h2>
          <p>
            {tr("Barra de completación: {0}%", Math.round(o.completion * 100))}
          </p>
          {o.damageTaken > 0 && (
            <p className="loss">{tr("Pierdes {0} de vida.", o.damageTaken)}</p>
          )}
          <ul>
            {o.moraBreakdown.map((b, k) => (
              <li key={k}>{tr("{0}: +{1} Mora", b.label, b.amount)}</li>
            ))}
            <li>{tr("Experiencia: +2")}</li>
            {o.extra.map((e, k) => (
              <li key={`x${k}`}>{e}</li>
            ))}
          </ul>
          <button
            className="primary"
            onClick={() => setState(G.nextNode(state))}
          >
            Ir al nodo {nodeInfo(state.node + 1).label}
          </button>
        </div>
      </Shell>
    );
  }

  // ---- Fase de tienda ----
  const bonds = G.currentBonds(state);
  const fieldBondIds = new Set(bonds.map((b) => b.def.id));
  const fightBlock = G.canFight(state);
  const adeptusOnField = G.fieldCharIds(state).filter((id) =>
    getChar(id).bonds.includes("adeptus"),
  );
  const sel = selected !== null && state.units[selected] ? selected : null;
  const selOnField = sel !== null && state.field.some((f) => f.uid === sel);
  const medalBadge = (uid: number) => (
    <>
      {state.equipment[uid] && (
        <div className="medal-badge">
          <MedalIcon id={state.equipment[uid]} size={14} />{" "}
          {BOND_BY_ID[state.equipment[uid]]?.name}
        </div>
      )}
      {state.units[uid]?.locked && (
        <div
          className="medal-badge locked-badge"
          title={tr(
            "Bloqueada: no se puede vender ni añadir al equipo hasta que Aino la repare.",
          )}
        >
          🔒 {tr("En reparación: {0} nodos", state.run.krumkakeLeft ?? 0)}
        </div>
      )}
      {state.potionUsed?.[uid] && (
        <div
          className="medal-badge"
          title={G.POTION_NAME[state.potionUsed[uid]]}
        >
          <PotionIcon id={state.potionUsed[uid]} size={16} />
        </div>
      )}
      {(state.unitItems?.[uid]?.length ?? 0) > 0 && (
        <div className="item-dots">
          {state.unitItems[uid].map((it, k) => (
            <ItemChip key={k} id={it} small />
          ))}
        </div>
      )}
    </>
  );
  // Arrastrar una poción a un personaje, o un personaje delante de otro.
  const dropProps = (uid: number, dest: "on" | "off" | "bench") => ({
    onDragOver: (e: React.DragEvent) => {
      if (
        e.dataTransfer.types.includes("text/potion") ||
        e.dataTransfer.types.includes("text/item") ||
        e.dataTransfer.types.includes("text/commission") ||
        e.dataTransfer.types.includes("text/unit")
      )
        e.preventDefault();
    },
    onDrop: (e: React.DragEvent) => {
      e.stopPropagation();
      const unit = e.dataTransfer.getData("text/unit");
      if (unit) {
        setDragUid(null);
        act(G.placeUnit(state, Number(unit), dest, uid));
        return;
      }
      const com = e.dataTransfer.getData("text/commission");
      if (com !== "") {
        act(G.useCommission(state, Number(com), uid));
        return;
      }
      const item = e.dataTransfer.getData("text/item");
      if (item !== "") {
        act(G.equipItem(state, uid, Number(item)));
        return;
      }
      const idx = Number(e.dataTransfer.getData("text/potion"));
      if (!Number.isNaN(idx)) act(G.usePotion(state, idx, uid));
    },
  });
  // Soltar un personaje en el espacio libre de una zona: va al final.
  const zoneDrop = (dest: "on" | "off" | "bench") => ({
    onDragOver: (e: React.DragEvent) => {
      if (e.dataTransfer.types.includes("text/unit")) e.preventDefault();
    },
    onDrop: (e: React.DragEvent) => {
      const unit = e.dataTransfer.getData("text/unit");
      if (!unit) return;
      setDragUid(null);
      act(G.placeUnit(state, Number(unit), dest, null));
    },
  });
  const dragProps = (uid: number) => ({
    draggable: true,
    onDragStart: (e: React.DragEvent) => {
      e.dataTransfer.setData("text/unit", String(uid));
      e.dataTransfer.effectAllowed = "move";
      setDragUid(uid);
    },
    onDragEnd: () => {
      setDragUid(null);
      setOverSell(false);
    },
  });
  const zoneOk = (uid: number, zone: "on" | "off") =>
    getChar(state.units[uid].charId).zones.includes(zone) ||
    (state.units[uid].charId === "fischl" && G.hasLey(state, "waltz"));
  const gLvl = G.guildLevel(state);

  return (
    <Shell>
      <Header state={state} />
      <MapStrip
        node={state.node}
        madness={state.madness ?? []}
        tribes={state.tribes ?? []}
      />
      {state.node === 0 && (
        <div className="panel tribes-intro">
          <h2>{tr("Enemigos de esta partida")}</h2>
          <div className="tribes">
            {(state.tribes ?? []).map((id, p) => (
              <div key={p} className="tribe">
                <b>{tr("Plano {0}: {1}", p + 1, TRIBE_BY_ID[id]?.name)}</b>
                <span className="small">{TRIBE_BY_ID[id]?.desc}</span>
              </div>
            ))}
          </div>
          <p className="small">
            {tr("Los nodos de Recompensa siempre tienen 2 Hilichurls débiles.")}
          </p>
        </div>
      )}
      {error && <div className="toast">{error}</div>}
      {detail && (
        <DetailModal charId={detail} onClose={() => setDetail(null)} />
      )}
      {dragUid !== null && state.units[dragUid] && (
        <div
          className={`sell-zone${overSell ? " over" : ""}`}
          onDragOver={(e) => {
            if (e.dataTransfer.types.includes("text/unit")) {
              e.preventDefault();
              setOverSell(true);
            }
          }}
          onDragLeave={() => setOverSell(false)}
          onDrop={(e) => {
            const unit = Number(e.dataTransfer.getData("text/unit"));
            setDragUid(null);
            setOverSell(false);
            if (state.units[unit]) {
              setSelected(null);
              act(G.sell(state, unit));
            }
          }}
        >
          💰 Suelta aquí para vender a{" "}
          {getChar(state.units[dragUid].charId).name} (+
          {G.sellValue(state.units[dragUid])} Mora)
        </div>
      )}
      {state.commission && (
        <div className="modal-bg">
          <div className="modal">
            <h2>
              {tr(
                "Comisión de copia{0}",
                state.commission.premium ? tr(" premium") : "",
              )}
            </h2>
            <p className="small">
              {tr("Elige un personaje: recibes una copia base.")}
            </p>
            <div className="cards">
              {state.commission.options.map((id) => (
                <Card
                  key={id}
                  charId={id}
                  onClick={() => act(G.chooseCommission(state, id))}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="layout">
        <main>
          <section className="panel">
            <div className="panel-head">
              <h2>{tr("Tienda")}</h2>
              <div className="row">
                <button onClick={() => act(G.refreshShop(state))}>
                  {tr(
                    "Refrescar ({0})",
                    state.freeRefreshes > 0
                      ? tr("gratis ×{0}", state.freeRefreshes)
                      : G.refreshCost(state) < REFRESH_COST
                        ? tr(
                            "{0} Mora, antes {1}",
                            G.refreshCost(state),
                            REFRESH_COST,
                          )
                        : `${G.refreshCost(state)} Mora`,
                  )}
                </button>
                <button onClick={() => act(G.toggleLock(state))}>
                  {state.shopLocked ? tr("🔒 Bloqueada") : tr("🔓 Bloquear")}
                </button>
                <button onClick={() => act(G.buyXp(state))}>
                  {G.hasLey(state, "pacto")
                    ? tr("Comprar 4 XP ({0} de vida)", G.PACTO_HP_COST)
                    : tr("Comprar 4 XP ({0} Mora)", XP_BUY_COST)}
                </button>
              </div>
            </div>
            <div className="cards">
              {state.shop.map((id, slot) => {
                // Bendiciones lunares: Tier 3 ocupa toda la tienda; Tier 1 y 2, el espacio de la derecha.
                const offer = state.blessing?.offer ?? [];
                const tier3 =
                  offer.length > 0 && BLESSING_BY_ID[offer[0]].tier === 3;
                const bId = tier3
                  ? offer[slot]
                  : slot === state.shop.length - 1 && !id
                    ? offer[0]
                    : undefined;
                if (bId) {
                  const b = BLESSING_BY_ID[bId];
                  return (
                    <div
                      key={slot}
                      className={`card blessing t${b.tier}`}
                      onClick={() => act(G.buyBlessing(state, bId))}
                      title={tr("Comprar bendición")}
                    >
                      <div className="blessing-moon" />
                      <div className="blessing-body">
                        <span className="ley-rarity">
                          {tr("Bendición lunar · Tier {0}", b.tier)}
                        </span>
                        <strong>{b.name}</strong>
                        <span className="small">{b.desc}</span>
                        <span className="cost">
                          {b.cost ? `${b.cost} Mora` : "Gratis"}
                        </span>
                      </div>
                    </div>
                  );
                }
                return id ? (
                  <Card
                    key={slot}
                    charId={id}
                    tier={(state.shopTier?.[slot] ?? 1) as 1 | 2 | 3}
                    showCost
                    cost={G.slotCost(state, slot)}
                    bonds={getChar(id).bonds}
                    activeBonds={fieldBondIds}
                    onClick={() => act(G.buy(state, slot))}
                  >
                    <button
                      className="details-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        setDetail(id);
                      }}
                    >
                      {tr("Detalles")}
                    </button>
                  </Card>
                ) : (
                  <div key={slot} className="card empty">
                    {tr("Vendido")}
                  </div>
                );
              })}
              {(state.blessing?.offer.length ?? 0) > 5 &&
                state.blessing.offer.slice(5).map((bId) => (
                  <div
                    key={bId}
                    className="card blessing t3"
                    onClick={() => act(G.buyBlessing(state, bId))}
                  >
                    <div className="blessing-moon" />
                    <div className="blessing-body">
                      <strong>{BLESSING_BY_ID[bId].name}</strong>
                      <span className="small">{BLESSING_BY_ID[bId].desc}</span>
                    </div>
                  </div>
                ))}
            </div>
          </section>

          <section className="panel">
            <div className="panel-head">
              <h2>
                {tr(
                  "Campo ({0}/{1})",
                  G.fieldUsed(state),
                  G.fieldCapacity(state),
                )}
              </h2>
              <button
                className="primary"
                disabled={!!fightBlock}
                title={fightBlock ?? ""}
                onClick={() => setCombat(G.runCombat(state))}
              >
                {tr(
                  "⚔ Combatir: {0} {1}",
                  tr(NODE_LABEL[info.type]),
                  info.label,
                )}
                {G.isMadness(state) && tr(" · Locura (+75% vida y ataque)")}
              </button>
            </div>
            {(["on", "off"] as const).map((zone) => (
              <div key={zone} className="zone">
                <h3>
                  {zone === "on"
                    ? tr(
                        "On-Field: atacan y reciben golpes. No caen: al llegar a 0 reviven con 70% de vida y el combate pierde {0} s. El primero va al frente.",
                        REVIVE_TIME_PENALTY,
                      )
                    : tr(
                        "Off-Field: no atacan ni reciben daño; solo usan sus habilidades.",
                      )}
                </h3>
                <div className="cards zone-drop" {...zoneDrop(zone)}>
                  {state.field
                    .filter((f) => f.zone === zone)
                    .map((f) => (
                      <div
                        key={f.uid}
                        className={`drop-target${dragUid === f.uid ? " dragging" : ""}`}
                        {...dropProps(f.uid, zone)}
                        {...dragProps(f.uid)}
                      >
                        <Card
                          charId={state.units[f.uid].charId}
                          tier={state.units[f.uid].tier}
                          stars={state.units[f.uid].stars}
                          element={G.unitElement(state, f.uid)}
                          selected={sel === f.uid}
                          onClick={() => setSelected(f.uid)}
                          warning={
                            zoneOk(f.uid, f.zone)
                              ? undefined
                              : tr("Sin habilidades aquí")
                          }
                        >
                          {medalBadge(f.uid)}
                        </Card>
                      </div>
                    ))}
                  {!state.field.some((f) => f.zone === zone) && (
                    <div className="hint">{tr("Vacío")}</div>
                  )}
                </div>
              </div>
            ))}
          </section>

          <section className="panel">
            <h2>{tr("Banca ({0}/{1})", state.bench.length, BENCH_SIZE)}</h2>
            {G.benchOverflow(state) > 0 && (
              <div className="bench-over">
                {tr(
                  "La banca está excedida: vende o combina {0} {1} para poder combatir.",
                  G.benchOverflow(state),
                  G.benchOverflow(state) === 1
                    ? tr("personaje")
                    : tr("personajes"),
                )}
              </div>
            )}
            <div className="cards zone-drop" {...zoneDrop("bench")}>
              {state.bench.map((uid) => (
                <div
                  key={uid}
                  className={`drop-target${dragUid === uid ? " dragging" : ""}`}
                  {...dropProps(uid, "bench")}
                  {...dragProps(uid)}
                >
                  <Card
                    charId={state.units[uid].charId}
                    tier={state.units[uid].tier}
                    stars={state.units[uid].stars}
                    element={G.unitElement(state, uid)}
                    selected={sel === uid}
                    onClick={() => setSelected(uid)}
                  >
                    {medalBadge(uid)}
                  </Card>
                </div>
              ))}
              {state.bench.length === 0 && (
                <div className="hint">
                  {tr("Compra personajes en la tienda.")}
                </div>
              )}
            </div>
          </section>

          {sel !== null && (
            <section className="panel selection">
              <strong>
                {getChar(state.units[sel].charId).name} (
                {state.units[sel].stars ? `${state.units[sel].stars}★, ` : ""}
                Tier {state.units[sel].tier})
              </strong>
              <StatsTable view={G.unitStatsView(state, sel)} />
              {!selOnField && (
                <p
                  className="small"
                  style={{ opacity: 0.7, margin: "2px 0 6px" }}
                >
                  {tr(
                    "En la banca se muestran sin lazos, como si estuviera sola en el campo.",
                  )}
                </p>
              )}
              <div className="row">
                {selOnField ? (
                  <>
                    <button
                      onClick={() =>
                        act(
                          G.setZone(
                            state,
                            sel,
                            state.field.find((f) => f.uid === sel)!.zone ===
                              "on"
                              ? "off"
                              : "on",
                          ),
                        )
                      }
                    >
                      {tr(
                        "Pasar a {0}",
                        state.field.find((f) => f.uid === sel)!.zone === "on"
                          ? "Off-Field"
                          : "On-Field",
                      )}
                    </button>
                    {state.field.find((f) => f.uid === sel)!.zone === "on" && (
                      <button onClick={() => act(G.moveToFront(state, sel))}>
                        {tr("Poner primero")}
                      </button>
                    )}
                    <button onClick={() => act(G.moveToBench(state, sel))}>
                      {tr("A la banca")}
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => act(G.moveToField(state, sel, "on"))}
                    >
                      Al campo (On-Field)
                    </button>
                    <button
                      onClick={() => act(G.moveToField(state, sel, "off"))}
                    >
                      Al campo (Off-Field)
                    </button>
                  </>
                )}
                <button
                  className="danger"
                  onClick={() => {
                    act(G.sell(state, sel));
                    setSelected(null);
                  }}
                >
                  {tr("Vender (+{0} Mora)", G.sellValue(state.units[sel]))}
                </button>
                <button onClick={() => setSelected(null)}>
                  {tr("Cerrar")}
                </button>
              </div>
              {state.commissions.length > 0 && (
                <div className="row equip">
                  {[...new Set(state.commissions)].map((c) => (
                    <button
                      key={c}
                      onClick={() =>
                        act(
                          G.useCommission(
                            state,
                            state.commissions.indexOf(c),
                            sel,
                          ),
                        )
                      }
                    >
                      📜{" "}
                      {tr(
                        "Usar {0}",
                        c === "premium" ? tr("Copia Premium") : tr("Copia"),
                      )}
                    </button>
                  ))}
                </div>
              )}
              {state.potions.length > 0 && !state.potionUsed[sel] && (
                <div className="row equip">
                  {[...new Set(state.potions)].map((p) => (
                    <button
                      key={p}
                      onClick={() =>
                        act(G.usePotion(state, state.potions.indexOf(p), sel))
                      }
                      title={G.POTION_NAME[p]}
                      aria-label={G.POTION_NAME[p]}
                      className="icon-btn"
                    >
                      <PotionIcon id={p} size={30} />
                    </button>
                  ))}
                </div>
              )}
              {((state.unitItems?.[sel]?.length ?? 0) > 0 ||
                state.items.length > 0) && (
                <div className="row equip items-row">
                  <span className="small">
                    {tr(
                      "Objetos ({0}/{1})",
                      (state.unitItems?.[sel]?.length ?? 0) +
                        (state.equipment[sel] ? 1 : 0),
                      3,
                    )}
                  </span>
                  {(state.unitItems?.[sel] ?? []).map((it, k) => (
                    <ItemChip key={k} id={it} />
                  ))}
                  {[...new Set(state.items)].map((it) => (
                    <button
                      key={it}
                      title={itemTooltip(it)}
                      onClick={() =>
                        act(G.equipItem(state, sel, state.items.indexOf(it)))
                      }
                    >
                      <ItemArt id={it} size={22} />
                      {tr("Equipar {0}", ITEM_BY_ID[it].name)}
                    </button>
                  ))}
                </div>
              )}
              {state.diplomas > 0 && (
                <div className="row equip">
                  <button onClick={() => act(G.useDiploma(state, sel))}>
                    {tr("🎓 Usar Diploma de Egreso (Tier 3)")}
                  </button>
                </div>
              )}
              {!state.equipment[sel] &&
                (state.unitItems?.[sel]?.length ?? 0) > 0 && (
                  <div className="row equip">
                    <button
                      disabled={state.hammers <= 0}
                      onClick={() => act(G.useHammer(state, sel))}
                    >
                      🔨 {tr("Quitar con Martillo ({0})", state.hammers)}
                    </button>
                  </div>
                )}
              <div className="row equip">
                {state.equipment[sel] ? (
                  <>
                    <span className="small">
                      {tr("Equipada: {0}", MEDAL_NAME[state.equipment[sel]])}
                    </span>
                    <button
                      disabled={state.hammers <= 0}
                      onClick={() => act(G.useHammer(state, sel))}
                    >
                      🔨 {tr("Quitar con Martillo ({0})", state.hammers)}
                    </button>
                  </>
                ) : (
                  [...new Set(state.medals)].map((m) => (
                    <button
                      key={m}
                      disabled={getChar(state.units[sel].charId).bonds.includes(
                        m,
                      )}
                      onClick={() =>
                        act(G.equipMedal(state, sel, state.medals.indexOf(m)))
                      }
                    >
                      <MedalIcon id={m} size={18} />{" "}
                      {tr("Equipar {0}", MEDAL_NAME[m])}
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
            <h2>{tr("Lazos")}</h2>
            {bonds.length === 0 && (
              <div className="hint">
                {tr("Pon personajes en el campo para activar lazos.")}
              </div>
            )}
            {bonds.map((b) => (
              <div
                key={b.def.id}
                className={`bond${b.level >= 0 ? " active" : ""}${!b.def.implemented ? " wip" : ""}`}
              >
                <div className="bond-head">
                  <strong>{b.def.name}</strong>
                  <span>
                    {b.count} / {b.def.thresholds.join(" · ")}
                  </span>
                </div>
                <div className="small">
                  {b.level >= 0
                    ? b.def.tiers[b.level]
                    : tr(
                        "Activa con {0}: {1}",
                        b.def.thresholds[0],
                        b.def.tiers[0],
                      )}
                </div>
                {b.def.note && <div className="small note">{b.def.note}</div>}
                {b.def.id === "yokai" && b.level >= 0 && (
                  <select
                    value={G.yokaiChosen(state) ?? ""}
                    onChange={(e) =>
                      act(G.setYokaiChoice(state, Number(e.target.value)))
                    }
                  >
                    {G.yokaiOnField(state).map((uid) => (
                      <option key={uid} value={uid}>
                        {tr(
                          "Elegido: {0}",
                          getChar(state.units[uid].charId).name,
                        )}
                      </option>
                    ))}
                  </select>
                )}
                {b.def.id === "yokai" && (
                  <div className="small">
                    {tr(
                      "Bono permanente del elegido: +{0}% ataque y vida (pasa al nuevo elegido si lo cambias)",
                      Math.round(state.yokai.bonus * 100),
                    )}
                  </div>
                )}
                {b.def.id === "iudex" && (
                  <div className="small">
                    {tr(
                      "Vida extra permanente de Neuvillette: +{0}%",
                      Math.round(state.iudex * 100),
                    )}
                  </div>
                )}
                {b.def.id === "sumeru" && (
                  <div className="small">
                    {tr(
                      "Grado {0}/10 · {1}/10 puntos{2}",
                      state.sumeru.grade,
                      state.sumeru.points,
                      state.sumeru.grade < 10 &&
                        tr(
                          " · Siguiente: {0}",
                          G.sumeruGradeReward(state.sumeru.grade + 1),
                        ),
                    )}
                  </div>
                )}
                {b.def.id === "red" && (
                  <div className="small">
                    {tr(
                      "Nefer se une ahora a: {0}",
                      G.neferBond(state) === "sumeru"
                        ? tr("Sumeru")
                        : tr("Nod Krai"),
                    )}
                  </div>
                )}
                {b.def.id === "red" && (
                  <select
                    value={state.neferChoice}
                    onChange={(e) =>
                      act(
                        G.setNeferChoice(
                          state,
                          e.target.value as "sumeru" | "nodkrai",
                        ),
                      )
                    }
                  >
                    <option value="sumeru">{tr("En empate: Sumeru")}</option>
                    <option value="nodkrai">{tr("En empate: Nod Krai")}</option>
                  </select>
                )}
                {b.def.id === "hexerei" &&
                  b.level >= 0 &&
                  G.hexereiChosen(state).map((uid, slot) => (
                    <select
                      key={slot}
                      value={uid}
                      onChange={(e) =>
                        act(
                          G.setHexereiChoice(
                            state,
                            slot,
                            Number(e.target.value),
                          ),
                        )
                      }
                    >
                      {G.hexereiOnField(state).map((u) => (
                        <option key={u} value={u}>
                          {tr(
                            "Elegido {0}: {1}",
                            slot + 1,
                            getChar(state.units[u].charId).name,
                          )}
                        </option>
                      ))}
                    </select>
                  ))}
                {b.def.id === "crecimiento" &&
                  Object.values(state.units)
                    .filter((u) => u.charId === "mavuika")
                    .map((u) => (
                      <div key={u.uid} className="small">
                        {tr(
                          "Mavuika {0}★ · {1}/3 combates para la siguiente estrella",
                          u.stars ?? 3,
                          u.growth ?? 0,
                        )}
                      </div>
                    ))}
                {b.def.id === "viajero" && (
                  <select
                    value={state.viajeroRegion}
                    onChange={(e) =>
                      act(G.setViajeroRegion(state, e.target.value))
                    }
                  >
                    {Object.entries(BOND_VALUES.viajero.regions).map(
                      ([r, el]) => (
                        <option key={r} value={r}>
                          {tr(
                            "Región: {0} ({1})",
                            BOND_BY_ID[r]?.name ?? r,
                            el,
                          )}
                        </option>
                      ),
                    )}
                  </select>
                )}
                {b.def.id === "mascarada" && (
                  <select
                    value={state.furina.mode}
                    onChange={(e) =>
                      act(
                        G.setFurinaMode(
                          state,
                          e.target.value as "pneuma" | "ousia",
                        ),
                      )
                    }
                  >
                    <option value="pneuma">
                      {tr("Arkhe Pneuma (lazo Fontaine)")}
                    </option>
                    <option value="ousia">
                      {tr("Arkhe Ousia (lazo Arconte)")}
                    </option>
                  </select>
                )}
                {b.def.id === "profesora" && b.level >= 0 && (
                  <>
                    <select
                      value={G.profesoraStudent(state) ?? ""}
                      disabled={!G.profesoraCanChange(state)}
                      onChange={(e) =>
                        act(
                          G.setProfesora(
                            state,
                            Number(e.target.value),
                            state.profesora.training,
                          ),
                        )
                      }
                    >
                      {state.field
                        .filter((f) => state.units[f.uid].charId !== "skirk")
                        .map((f) => (
                          <option key={f.uid} value={f.uid}>
                            {tr(
                              "Estudiante: {0}",
                              getChar(state.units[f.uid].charId).name,
                            )}
                          </option>
                        ))}
                    </select>
                    <select
                      value={state.profesora.training}
                      disabled={!G.profesoraCanChange(state)}
                      onChange={(e) =>
                        act(
                          G.setProfesora(
                            state,
                            G.profesoraStudent(state),
                            e.target.value,
                          ),
                        )
                      }
                    >
                      {Object.entries(G.TRAININGS).map(([k, v]) => (
                        <option key={k} value={k}>
                          {v}
                        </option>
                      ))}
                    </select>
                    <div className="small">
                      {tr(
                        "Progreso: {0}/2 combates · completados: {1}",
                        state.profesora.progress,
                        state.profesora.completed,
                      )}
                    </div>
                  </>
                )}
                {b.def.id === "mecanica" && (
                  <select
                    value={state.mecanica}
                    onChange={(e) => act(G.setMecanica(state, e.target.value))}
                  >
                    {Object.entries(G.SUBJECTS).map(([k, v]) => (
                      <option key={k} value={k}>
                        {tr("Fagio: {0}", v)}
                      </option>
                    ))}
                  </select>
                )}
                {b.def.id === "fontaine" &&
                  !state.furina.given &&
                  state.furina.streak > 0 && (
                    <div className="small">
                      {tr(
                        "Victorias seguidas para Furina: {0}/5",
                        state.furina.streak,
                      )}
                    </div>
                  )}
                {b.def.id === "trilunar" &&
                  state.triLunar?.node === state.node &&
                  state.units[state.triLunar.uid] && (
                    <div className="small">
                      {tr(
                        "Bendecido en este nodo: {0}",
                        getChar(state.units[state.triLunar.uid].charId).name,
                      )}
                    </div>
                  )}
                {b.def.id === "rescate" && !state.rescate.given && (
                  <div className="small">
                    {tr(
                      "Combates con los tres juntos: {0}/2",
                      state.rescate.combats,
                    )}
                  </div>
                )}
                {b.def.id === "adeptus" && b.level >= 0 && (
                  <select
                    value={state.adeptusChoice ?? adeptusOnField[0]}
                    onChange={(e) =>
                      act(G.setAdeptusChoice(state, e.target.value))
                    }
                  >
                    {adeptusOnField.map((id) => (
                      <option key={id} value={id}>
                        {tr(
                          "Elegido: {0} ({1})",
                          getChar(id).name,
                          adeptusBonusText(id, b.level),
                        )}
                      </option>
                    ))}
                  </select>
                )}
                <div className="small members">
                  {bondMembers(b.def.id)
                    .map((id) => getChar(id).name)
                    .join(", ")}
                </div>
              </div>
            ))}
          </section>
          {(state.leyLines.length > 0 || state.enemyBuff > 0) && (
            <section className="panel">
              <h2>{tr("Líneas Ley")}</h2>
              {state.enemyBuff > 0 && (
                <div className="small loss">
                  {tr(
                    "Enemigos: +{0}% ataque, defensa y vida",
                    Math.round(state.enemyBuff * 100),
                  )}
                </div>
              )}
              {state.leyLines.map((id) => (
                <div
                  key={id}
                  className={`ley-line ${LEY_BY_ID[id].rarity as LeyRarity}`}
                  title={LEY_BY_ID[id].desc}
                >
                  <strong>{LEY_BY_ID[id].name}</strong>
                  <div className="small">{LEY_BY_ID[id].desc}</div>
                </div>
              ))}
            </section>
          )}
          {(state.medals.length > 0 ||
            state.hammers > 0 ||
            state.diplomas > 0 ||
            state.commissions.length > 0 ||
            state.items.length > 0 ||
            state.potions.length > 0) && (
            <section className="panel">
              <h2>{tr("Inventario")}</h2>
              {state.medals.map((m, k) => (
                <div key={k} className="small">
                  <MedalIcon id={m} size={18} />{" "}
                  {tr(
                    "{0}: selecciona un personaje para equiparla.",
                    MEDAL_NAME[m],
                  )}
                </div>
              ))}
              {state.hammers > 0 && (
                <div className="small">
                  {tr(
                    "🔨 Martillo de Herrero ×{0}: quita el equipamiento de un personaje.",
                    state.hammers,
                  )}
                </div>
              )}
              {state.diplomas > 0 && (
                <div className="small">
                  {tr(
                    "🎓 Diploma de Egreso ×{0}: selecciona un personaje de Sumeru para subirlo a Tier 3.",
                    state.diplomas,
                  )}
                </div>
              )}
              {state.commissions.length > 0 && (
                <>
                  <div className="small">
                    {tr(
                      "Comisiones de Copia del Gremio: arrástralas a un personaje (o selecciónalo y elige la comisión) para recibir una copia. La normal sirve hasta 3★; la Premium, para cualquiera.",
                    )}
                  </div>
                  <div className="potions">
                    {state.commissions.map((c, k) => (
                      <span
                        key={k}
                        className={`potion commission ${c}`}
                        draggable
                        onDragStart={(e) =>
                          e.dataTransfer.setData("text/commission", String(k))
                        }
                      >
                        📜 {c === "premium" ? tr("Copia Premium") : tr("Copia")}
                      </span>
                    ))}
                  </div>
                </>
              )}
              {state.potions.length > 0 && (
                <>
                  <div className="small">
                    {tr(
                      "Pociones de Sucrose: arrástralas a un personaje (o selecciónalo y elige la poción).",
                    )}
                  </div>
                  <div className="potions">
                    {state.potions.map((p, k) => (
                      <span
                        key={k}
                        className="potion-icon"
                        draggable
                        onDragStart={(e) =>
                          e.dataTransfer.setData("text/potion", String(k))
                        }
                        title={G.POTION_NAME[p]}
                        aria-label={G.POTION_NAME[p]}
                      >
                        <PotionIcon id={p} size={44} />
                      </span>
                    ))}
                  </div>
                </>
              )}
              {state.items.length > 0 && (
                <>
                  <div className="small">
                    {tr(
                      "Objetos: arrástralos a un personaje (o selecciónalo y elige el objeto). Toca dos objetos básicos para combinarlos.",
                    )}
                  </div>
                  <div className="potions">
                    {state.items.map((it, k) => (
                      <ItemChip
                        key={k}
                        id={it}
                        selected={pickItems.includes(k)}
                        onClick={() =>
                          setPickItems((p) =>
                            p.includes(k)
                              ? p.filter((x) => x !== k)
                              : [...p, k].slice(-2),
                          )
                        }
                        onDragStart={(e) =>
                          e.dataTransfer.setData("text/item", String(k))
                        }
                      />
                    ))}
                  </div>
                  {pickItems.length === 1 &&
                    isBasicItem(state.items[pickItems[0]] ?? "") && (
                      <div className="combo-list">
                        <div className="small">
                          {tr(
                            "Combinaciones de {0}:",
                            ITEM_BY_ID[state.items[pickItems[0]]].name,
                          )}
                        </div>
                        {BASIC_ITEMS.map((b) => {
                          const adv = combineItems(
                            state.items[pickItems[0]],
                            b.id,
                          )!;
                          const owned = state.items.some(
                            (x, k) => x === b.id && k !== pickItems[0],
                          );
                          return (
                            <div
                              key={b.id}
                              className={`combo ${owned ? "owned" : ""}`}
                            >
                              <ItemArt id={adv} size={36} />
                              <div>
                                <b>{ITEM_BY_ID[adv].name}</b>{" "}
                                <span className="small">
                                  {tr("con {0}", b.name)}
                                  {owned ? tr(" · ¡lo tienes!") : ""}
                                </span>
                                <div className="small">
                                  {ITEM_BY_ID[adv].desc}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  {pickItems.length === 2 &&
                    pickItems.every((k) =>
                      isBasicItem(state.items[k] ?? ""),
                    ) && (
                      <button
                        onClick={() => {
                          act(
                            G.combineInventoryItems(
                              state,
                              pickItems[0],
                              pickItems[1],
                            ),
                          );
                          setPickItems([]);
                        }}
                      >
                        {tr(
                          "Combinar en {0}",
                          ITEM_BY_ID[
                            combineItems(
                              state.items[pickItems[0]],
                              state.items[pickItems[1]],
                            )!
                          ].name,
                        )}
                      </button>
                    )}
                </>
              )}
            </section>
          )}
          {(gLvl >= 0 || Object.keys(state.guild.missions).length > 0) && (
            <section className="panel">
              <h2>{tr("Misiones del Gremio")}</h2>
              <div className="small">
                {tr(
                  "Una misión por escalón. Solo avanza y se completa mientras su escalón esté activo.",
                )}
              </div>
              {[0, 1, 2, 3].map((tier) => {
                const picked = GUILD_MISSIONS.find(
                  (m) => m.tier === tier && state.guild.missions[m.id],
                );
                if (!picked && tier > gLvl) return null;
                return (
                  <div key={tier} className="guild-tier">
                    <h3>
                      {tr(
                        "Escalón {0} ({1} {2})",
                        tier + 1,
                        tier + 1,
                        tier ? tr("miembros") : tr("miembro"),
                      )}
                    </h3>
                    {picked
                      ? (() => {
                          const done = state.guild.done.includes(picked.id);
                          const [cur, goal] = G.missionProgress(
                            state,
                            picked.id,
                          );
                          return (
                            <div className={`bond${done ? "" : " active"}`}>
                              <strong>{picked.text}</strong>
                              <div className="small">
                                {tr(
                                  "{0} · Recompensa: {1}",
                                  done
                                    ? tr("Completada")
                                    : tr("Progreso: {0}/{1}", cur, goal),
                                  GUILD_REWARD_TEXT[picked.reward],
                                )}
                              </div>
                              {!done && gLvl < tier && (
                                <div className="small loss">
                                  {tr(
                                    "Pausada: necesitas {0} miembros del Gremio.",
                                    tier + 1,
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })()
                      : GUILD_MISSIONS.filter((m) => m.tier === tier).map(
                          (m) => (
                            <div key={m.id} className="bond">
                              <strong>{m.text}</strong>
                              <div className="small">
                                {tr(
                                  "Recompensa: {0}",
                                  GUILD_REWARD_TEXT[m.reward],
                                )}
                              </div>
                              {m.available === false ? (
                                <div className="small">
                                  {tr("No disponible en esta versión")}
                                </div>
                              ) : (
                                <button
                                  onClick={() =>
                                    act(G.acceptMission(state, m.id))
                                  }
                                >
                                  {tr("Elegir")}
                                </button>
                              )}
                            </div>
                          ),
                        )}
                  </div>
                );
              })}
            </section>
          )}
          <section className="panel log">
            <h2>{tr("Registro")}</h2>
            {state.log
              .slice(-8)
              .reverse()
              .map((l, k) => (
                <div key={k} className="small">
                  {l}
                </div>
              ))}
          </section>
          <button className="subtle" onClick={toMenu}>
            {tr("Menú (la partida se guarda)")}
          </button>
        </aside>
      </div>
    </Shell>
  );
}

function Header({ state }: { state: GameState }) {
  const need = G.xpNeeded(state);
  return (
    <header className="hud">
      <div className="title">{tr("Genshin Autobattler")}</div>
      <div className="stat">
        ❤ {state.hp}/{state.maxHp ?? 100}
      </div>
      <div className="stat">{tr("🪙 {0} Mora", state.mora)}</div>
      <div className="stat">
        {tr(
          "Nivel {0} {1}",
          state.level,
          need ? `(${state.xp}/${need} XP)` : tr("(máx.)"),
        )}
      </div>
      <div className="stat">
        {tr("Racha:")}{" "}
        {state.winStreak
          ? `${state.winStreak} ${state.winStreak === 1 ? tr("victoria") : tr("victorias")}`
          : state.lossStreak
            ? `${state.lossStreak} ${state.lossStreak === 1 ? tr("derrota") : tr("derrotas")}`
            : "—"}
      </div>
    </header>
  );
}

function MapStrip({
  node,
  madness,
  tribes,
}: {
  node: number;
  madness: number[];
  tribes: string[];
}) {
  return (
    <div className="map">
      {MAP.map((plane, p) => (
        <div key={p} className="plane">
          <span className="plane-label" title={TRIBE_BY_ID[tribes[p]]?.desc}>
            {tr("Plano {0}", p + 1)}
            {tribes[p] && (
              <small className="plane-tribe">
                {TRIBE_BY_ID[tribes[p]]?.name}
              </small>
            )}
          </span>
          {plane.map((type, i) => {
            const n = p * 6 + i;
            return (
              <span
                key={i}
                className={`node ${type}${n === node ? " current" : ""}${n < node ? " done" : ""}${madness.includes(n) ? " madness" : ""}`}
                title={`${p + 1}-${i + 1}: ${tr(NODE_LABEL[type])}${madness.includes(n) ? tr(" · Locura (+75% vida y ataque)") : ""}`}
              >
                {type === "jefe"
                  ? "☠"
                  : type === "elite"
                    ? "◆"
                    : type === "recompensa"
                      ? "🎁"
                      : "⚔"}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
}
