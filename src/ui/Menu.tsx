import { useState } from "react";
import { BONDS, bondMembers, erranteBonusText } from "../engine/bonds";
import { REVIVE_TIME_PENALTY } from "../engine/config";
import { CHARACTERS, getChar } from "../engine/data";
import { TRIBES, TRIBE_ENEMIES } from "../engine/enemies";
import {
  LEY_DIFFICULTY,
  LEY_LINES,
  leyPlanesLabel,
  LEY_RARITY_LABEL,
  MEDAL_NAME,
  type LeyRarity,
} from "../engine/leylines";
import { Card } from "./Card";
import { ItemChip } from "./ItemChip";
import { MedalIcon } from "./Medal";
import { ADVANCED_ITEMS, BASIC_ITEMS, ITEM_BY_ID } from "../engine/items";
import { DetailModal, Shell } from "./common";
import { loadProgress } from "./progress";
import { lang, setLang, locale, tr } from "./i18n";

// ---------- Menú de inicio ----------

export function StartMenu({
  hasSave,
  onContinue,
  onNew,
  onEncyclopedia,
}: {
  hasSave: boolean;
  onContinue: () => void;
  onNew: () => void;
  onEncyclopedia: () => void;
}) {
  const [confirmNew, setConfirmNew] = useState(false);
  return (
    <Shell>
      <div className="start-menu">
        <h1>{tr("Genshin Autobattler")}</h1>
        <p className="based-on">{tr("Basado en HSR: Guerra de Divisas")}</p>
        <p className="small">
          {tr(
            "Arma tu equipo, activa lazos y supera los 3 Planos. El combate es automático.",
          )}
        </p>
        <div className="menu-buttons">
          {hasSave && (
            <button className="primary" onClick={onContinue}>
              {tr("Continuar partida")}
            </button>
          )}
          {confirmNew ? (
            <div className="menu-confirm">
              <span className="small">
                {tr("Se perderá la partida guardada.")}
              </span>
              <button className="danger" onClick={onNew}>
                {tr("Empezar de nuevo")}
              </button>
              <button onClick={() => setConfirmNew(false)}>
                {tr("Cancelar")}
              </button>
            </div>
          ) : (
            <button
              className={hasSave ? "" : "primary"}
              onClick={() => (hasSave ? setConfirmNew(true) : onNew())}
            >
              {tr("Nueva partida")}
            </button>
          )}
          <button onClick={onEncyclopedia}>{tr("Enciclopedia")}</button>
        </div>
        <div
          className="lang-switch"
          role="group"
          aria-label="Idioma / Language"
        >
          <button
            className={lang === "es" ? "active" : ""}
            onClick={() => lang !== "es" && setLang("es")}
          >
            Español
          </button>
          <button
            className={lang === "en" ? "active" : ""}
            onClick={() => lang !== "en" && setLang("en")}
          >
            English
          </button>
        </div>
        <details className="how-to">
          <summary>{tr("Cómo se juega")}</summary>
          <ul className="rules">
            <li>
              {tr(
                "Compra personajes con Mora. 3 copias iguales suben de Tier (9 copias para Tier 3).",
              )}
            </li>
            <li>
              {tr(
                "On-Field: atacan y reciben golpes; si caen, reviven pero el combate pierde {0} s. Off-Field: no atacan ni reciben daño, solo usan habilidades.",
                REVIVE_TIME_PENALTY,
              )}
            </li>
            <li>
              {tr(
                'Cada personaje usa sus habilidades solo en su zona (toca una carta o "Detalles" para ver su kit).',
              )}
            </li>
            <li>
              {tr(
                "En los Planos 2 y 3, algunos nodos marcados en morado tienen Locura: enemigos con +75% de vida y ataque.",
              )}
            </li>
            <li>
              {tr(
                "Al iniciar los nodos 1-3, 2-2 y 3-2 eliges una Línea Ley: las raras y legendarias son más fuertes pero endurecen a los enemigos.",
              )}
            </li>
            <li>
              {tr(
                "Las medallas dan su lazo a quien las equipa. El Martillo de Herrero las quita (los nodos de Recompensa dan 2).",
              )}
            </li>
            <li>
              {tr(
                "Si no completas un combate, pierdes vida. Llega al final con vida para ganar.",
              )}
            </li>
          </ul>
        </details>
      </div>
    </Shell>
  );
}

// ---------- Enciclopedia ----------

type Tab = "personajes" | "lazos" | "objetos" | "ley" | "enemigos";
const TABS: { id: Tab; label: string }[] = [
  { id: "personajes", label: "Personajes" },
  { id: "lazos", label: "Lazos" },
  { id: "objetos", label: "Objetos" },
  { id: "ley", label: "Líneas Ley" },
  { id: "enemigos", label: "Enemigos" },
];

/** Tipos de lazo para los filtros. */
type BondKind = "region" | "faccion" | "unico";
const REGION_BONDS = [
  "mondstadt",
  "liyue",
  "inazuma",
  "sumeru",
  "fontaine",
  "natlan",
  "nodkrai",
];
const UNIQUE_BONDS = [
  "boreas",
  "gang",
  "iudex",
  "crecimiento",
  "trilunar",
  "red",
  "viajero",
  "mascarada",
  "profesora",
  "mecanica",
];
const bondKind = (id: string): BondKind =>
  REGION_BONDS.includes(id)
    ? "region"
    : UNIQUE_BONDS.includes(id)
      ? "unico"
      : "faccion";
const BOND_KIND_LABEL: Record<BondKind, string> = {
  region: "Por región",
  faccion: "Por facción",
  unico: "Únicos",
};

/** Barra de filtros: un botón por opción, "Todos" primero. */
function FilterBar<T extends string | number>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="enc-filters">
      {options.map((o) => (
        <button
          key={String(o.value)}
          className={value === o.value ? "active" : ""}
          onClick={() => onChange(o.value)}
        >
          {tr(o.label)}
        </button>
      ))}
    </div>
  );
}

/** Línea Ley que da cada medalla. */
const medalSource = (bond: string) =>
  LEY_LINES.find((l) => l.id === `medalla_${bond}`)?.name;

export function Encyclopedia({ onBack }: { onBack: () => void }) {
  const [tab, setTab] = useState<Tab>("personajes");
  const [detail, setDetail] = useState<string | null>(null);
  const [rarityFilter, setRarityFilter] = useState<number>(0);
  const [bondFilter, setBondFilter] = useState<"todos" | BondKind>("todos");
  const [leyFilter, setLeyFilter] = useState<"todos" | LeyRarity>("todos");
  const [tribeFilter, setTribeFilter] = useState<string>("todos");
  const progress = loadProgress();
  const chars = [...CHARACTERS].sort(
    (a, b) =>
      a.rarity - b.rarity ||
      a.region.localeCompare(b.region) ||
      a.name.localeCompare(b.name),
  );
  // Personajes y lazos están siempre visibles; solo medallas y Líneas Ley se desbloquean.
  const counts: Partial<Record<Tab, [number, number]>> = {
    ley: [
      LEY_LINES.filter((l) => progress.ley.includes(l.id)).length,
      LEY_LINES.length,
    ],
  };

  return (
    <Shell>
      <div className="encyclopedia">
        <div className="enc-head">
          <button onClick={onBack}>{tr("← Menú")}</button>
          <h1>{tr("Enciclopedia")}</h1>
        </div>
        <p className="small">
          {tr(
            "Personajes, lazos y enemigos están siempre a la vista. Las medallas y las Líneas Ley se desbloquean al conseguirlas o elegirlas en tus partidas.",
          )}
        </p>
        <div className="enc-tabs">
          {TABS.map((t) => (
            <button
              key={t.id}
              className={tab === t.id ? "active" : ""}
              onClick={() => setTab(t.id)}
            >
              {tr(t.label)}
              {counts[t.id] && (
                <span className="enc-count">
                  {counts[t.id]![0]}/{counts[t.id]![1]}
                </span>
              )}
            </button>
          ))}
        </div>

        {tab === "personajes" && (
          <>
            <FilterBar
              value={rarityFilter}
              onChange={setRarityFilter}
              options={[
                { value: 0, label: "Todos" },
                ...[1, 2, 3, 4, 5].map((r) => ({
                  value: r,
                  label: "★".repeat(r),
                })),
              ]}
            />
            <div className="cards enc-cards">
              {chars
                .filter((c) => !rarityFilter || c.rarity === rarityFilter)
                .map((c) => (
                  <Card
                    key={c.id}
                    charId={c.id}
                    onClick={() => setDetail(c.id)}
                  />
                ))}
            </div>
          </>
        )}

        {tab === "lazos" && (
          <>
            <FilterBar
              value={bondFilter}
              onChange={setBondFilter}
              options={[
                { value: "todos", label: "Todos" },
                { value: "region", label: "Por región" },
                { value: "faccion", label: "Por facción" },
                { value: "unico", label: "Únicos" },
              ]}
            />
            {(["region", "faccion", "unico"] as BondKind[])
              .filter((k) => bondFilter === "todos" || bondFilter === k)
              .map((k) => (
                <div key={k}>
                  <h3>{tr(BOND_KIND_LABEL[k])}</h3>
                  <div className="enc-list">
                    {BONDS.filter((b) => bondKind(b.id) === k).map((b) => (
                      <div key={b.id} className="enc-entry">
                        <strong>{b.name}</strong>
                        <ul className="small">
                          {b.thresholds.map((th, i) => (
                            <li key={i}>
                              <b>{th}:</b> {b.tiers[i]}
                            </li>
                          ))}
                        </ul>
                        {b.note && <div className="small note">{b.note}</div>}
                        {b.id === "errante" && (
                          <>
                            <div className="small">
                              {tr(
                                "Cada Errante en el campo da su bono a todo el equipo; el nivel del lazo lo multiplica:",
                              )}
                            </div>
                            <ul className="small">
                              {bondMembers("errante").map((id) => (
                                <li key={id}>
                                  <b>{getChar(id).name}:</b>{" "}
                                  {erranteBonusText(id) || "—"}
                                </li>
                              ))}
                            </ul>
                          </>
                        )}
                        <div className="small">
                          {tr("Miembros:")}{" "}
                          {bondMembers(b.id)
                            .filter((id) => id !== "mavuika5")
                            .map((id) => getChar(id).name)
                            .join(", ") || "—"}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
          </>
        )}

        {tab === "ley" && (
          <FilterBar
            value={leyFilter}
            onChange={setLeyFilter}
            options={[
              { value: "todos", label: "Todas" },
              ...(["comun", "raro", "legendario"] as LeyRarity[]).map((r) => ({
                value: r,
                label: LEY_RARITY_LABEL[r],
              })),
            ]}
          />
        )}
        {tab === "ley" &&
          (["comun", "raro", "legendario"] as LeyRarity[])
            .filter((r) => leyFilter === "todos" || leyFilter === r)
            .map((r) => (
              <div key={r}>
                <h3>
                  {LEY_RARITY_LABEL[r]}
                  {LEY_DIFFICULTY[r]
                    ? tr(
                        " · enemigos +{0}%",
                        Math.round(LEY_DIFFICULTY[r] * 100),
                      )
                    : ""}
                </h3>
                <div className="enc-list">
                  {LEY_LINES.filter((l) => l.rarity === r).map((l) => {
                    const known = progress.ley.includes(l.id);
                    return (
                      <div
                        key={l.id}
                        className={`enc-entry ley-line ${r}${known ? "" : " locked"}`}
                      >
                        <strong>{known ? l.name : "???"}</strong>
                        <div className="small">
                          {known
                            ? l.desc
                            : tr("Elígela en una partida para descubrirla.")}
                        </div>
                        {leyPlanesLabel(l) && (
                          <div className="small" style={{ opacity: 0.7 }}>
                            {leyPlanesLabel(l)}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
        {tab === "objetos" && (
          <>
            <p className="small">
              {tr(
                "Cada personaje lleva hasta 3 objetos. Dos objetos básicos se combinan en uno avanzado, en el inventario o equipando un básico a quien ya lleva otro. El Martillo de Herrero los quita.",
              )}
            </p>
            <h3>{tr("Objetos básicos")}</h3>
            <div className="enc-list">
              {BASIC_ITEMS.map((it) => (
                <div key={it.id} className="enc-entry">
                  <div className="medal-entry">
                    <ItemChip id={it.id} />
                    <strong>{it.name}</strong>
                  </div>
                  <div className="small">{it.desc}</div>
                </div>
              ))}
            </div>
            <h3>{tr("Objetos avanzados")}</h3>
            <div className="enc-list">
              {ADVANCED_ITEMS.map((it) => (
                <div key={it.id} className="enc-entry">
                  <div className="medal-entry">
                    <ItemChip id={it.id} />
                    <strong>{it.name}</strong>
                  </div>
                  <div className="small">
                    {ITEM_BY_ID[it.recipe![0]].name} +{" "}
                    {ITEM_BY_ID[it.recipe![1]].name}
                  </div>
                  <div className="small">{it.desc}</div>
                </div>
              ))}
            </div>
          </>
        )}
        {tab === "objetos" && (
          <>
            <h3>{tr("Medallas")}</h3>
            <p className="small">
              {tr(
                "Las medallas ocupan uno de los 3 espacios de equipamiento del personaje.",
              )}
            </p>
            <div className="enc-list">
              {Object.entries(MEDAL_NAME).map(([bond, name]) => {
                const known = progress.medals.includes(bond);
                const bondName = BONDS.find((b) => b.id === bond)?.name ?? bond;
                return (
                  <div
                    key={bond}
                    className={`enc-entry${known ? "" : " locked"}`}
                  >
                    <div className="medal-entry">
                      <MedalIcon id={bond} size={52} locked={!known} glow />
                      <strong>{known ? name : "???"}</strong>
                    </div>
                    <div className="small">
                      {known
                        ? tr(
                            'Da el lazo {0} al personaje que la equipa. Se obtiene con la Línea Ley "{1}".',
                            bondName,
                            medalSource(bond) ?? name,
                          )
                        : tr("Consíguela en una partida para descubrirla.")}
                    </div>
                  </div>
                );
              })}
              <div className="enc-entry">
                <strong>{tr("🔨 Martillo de Herrero")}</strong>
                <div className="small">
                  {tr(
                    "Quita la medalla de un personaje y la devuelve al inventario. Los nodos de Recompensa dan 2.",
                  )}
                </div>
              </div>
            </div>
          </>
        )}
        {tab === "enemigos" && (
          <FilterBar
            value={tribeFilter}
            onChange={setTribeFilter}
            options={[
              { value: "todos", label: "Todas" },
              ...TRIBES.map((t) => ({ value: t.id, label: t.name })),
            ]}
          />
        )}
        {tab === "enemigos" && (
          <p className="small">
            {tr(
              "Cada partida sortea una tribu distinta para cada Plano. La vida y el ataque que se muestran son los de base: suben según el Plano, la Locura y las Líneas Ley. Los nodos de Recompensa siempre tienen 2 Hilichurls débiles, sea cual sea la tribu del Plano.",
            )}
          </p>
        )}
        {tab === "enemigos" &&
          TRIBES.filter(
            (t) => tribeFilter === "todos" || tribeFilter === t.id,
          ).map((t) => (
            <div key={t.id}>
              <h3>{t.name}</h3>
              <div className="enc-list">
                {(
                  [
                    ["Común", t.commons],
                    ["Élite", t.elites],
                    ["Jefe", t.bosses],
                  ] as [string, string[]][]
                ).flatMap(([role, ids]) =>
                  ids.map((id) => {
                    const e = TRIBE_ENEMIES[id];
                    return (
                      <div key={t.id + id} className="enc-entry enemy-entry">
                        <strong>
                          {e.name}{" "}
                          <span
                            className={`badge ${role === "Jefe" ? "boss" : role === "Élite" ? "elite" : ""}`}
                          >
                            {tr(role)}
                          </span>
                        </strong>
                        <div className="small">
                          {tr(
                            "Vida {0} · Ataque {1} · Defensa {2}{3}{4}",
                            Math.round(
                              e.hp * (role === "Jefe" ? 1 : (t.hpScale ?? 1)),
                            ).toLocaleString(locale),
                            e.atk,
                            e.def,
                            e.element ? ` · ${e.element}` : "",
                            e.aoe ? tr(" · ataca en área") : "",
                          )}
                        </div>
                        {e.desc && <div className="small">{e.desc}</div>}
                      </div>
                    );
                  }),
                )}
              </div>
            </div>
          ))}
      </div>
      {detail && (
        <DetailModal charId={detail} onClose={() => setDetail(null)} />
      )}
    </Shell>
  );
}
