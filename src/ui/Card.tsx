import { useState } from "react";
import { BOND_BY_ID } from "../engine/bonds";
import { COST } from "../engine/config";
import { getChar } from "../engine/data";
import type { Element, Tier } from "../engine/types";

export const ELEMENT_COLOR: Record<Element, string> = {
  Pyro: "#e8613c",
  Hydro: "#3c8fe8",
  Anemo: "#4fc8a8",
  Electro: "#a35ee8",
  Dendro: "#7bbf3a",
  Cryo: "#8fd3e8",
  Geo: "#e0b33c",
};

export const RARITY_COLOR = [
  "",
  "#8a8f98",
  "#5fae6b",
  "#4a8fd6",
  "#a465d8",
  "#e0a53c",
];

export const ZONE_LABEL = (zones: string[]) =>
  zones.length > 1
    ? "On y Off-Field"
    : zones[0] === "on"
      ? "On-Field"
      : "Off-Field";

/** Imagen del personaje: usa assets/personajes/<id>.png si existe, si no una tarjeta provisional. */
function Portrait({ id, element }: { id: string; element: Element }) {
  const [failed, setFailed] = useState(false);
  const c = getChar(id);
  if (!failed) {
    return (
      <img
        className="portrait"
        src={`${import.meta.env.BASE_URL}assets/personajes/${id}.png`}
        alt={c.name}
        onError={() => setFailed(true)}
      />
    );
  }
  return (
    <div
      className="portrait placeholder"
      style={{
        background: `linear-gradient(160deg, ${ELEMENT_COLOR[element]}cc, #1b1f2a)`,
      }}
    >
      <span>{c.name.slice(0, 2)}</span>
    </div>
  );
}

export function Card({
  charId,
  tier,
  showCost,
  cost,
  compact,
  children,
  onClick,
  selected,
  warning,
  stars,
  element,
  bonds,
  activeBonds,
}: {
  /** Lazos que se muestran en la carta (tienda). */
  bonds?: string[];
  /** Lazos que ya tienes en el campo: se resaltan. */
  activeBonds?: Set<string>;
  charId: string;
  /** Estrellas actuales si crecen (Mavuika). */
  stars?: number;
  /** Elemento si cambia (Viajero). */
  element?: Element;
  tier?: Tier;
  showCost?: boolean;
  /** Precio si no es el normal (Tier 2 en la tienda). */
  cost?: number;
  compact?: boolean;
  children?: React.ReactNode;
  onClick?: () => void;
  selected?: boolean;
  warning?: string;
}) {
  const c = getChar(charId);
  const el = element ?? c.element;
  const rarity = (stars ?? c.rarity) as typeof c.rarity;
  return (
    <div
      className={`card${compact ? " compact" : ""}${selected ? " selected" : ""}${onClick ? " clickable" : ""}`}
      style={{ borderColor: RARITY_COLOR[rarity] }}
      onClick={onClick}
    >
      <Portrait id={charId} element={el} />
      <div className="card-body">
        <div className="card-name">{c.name}</div>
        <div className="card-meta">
          <span style={{ color: RARITY_COLOR[rarity] }}>
            {"★".repeat(rarity)}
          </span>
          {tier && tier > 1 && <span className="tier">T{tier}</span>}
          {showCost && (
            <span className="cost">{cost ?? COST[c.rarity]} Mora</span>
          )}
        </div>
        {!compact && (
          <div className="card-meta small">
            <span className="element" style={{ color: ELEMENT_COLOR[el] }}>
              {el}
            </span>
            <span>{ZONE_LABEL(c.zones)}</span>
          </div>
        )}
        {bonds && (
          <div className="card-bonds">
            {bonds.length === 0 && (
              <span className="bond-chip none">Sin lazo</span>
            )}
            {bonds.map((b) => (
              <span
                key={b}
                className={`bond-chip${activeBonds?.has(b) ? " active" : ""}`}
                title={
                  activeBonds?.has(b)
                    ? "Ya tienes este lazo en el campo"
                    : undefined
                }
              >
                {BOND_BY_ID[b]?.name ?? b}
              </span>
            ))}
          </div>
        )}
        {warning && <div className="zone-warning">{warning}</div>}
        {children}
      </div>
    </div>
  );
}
