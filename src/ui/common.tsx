import { BOND_BY_ID } from "../engine/bonds";
import { BASE_STATS, ROLE_MODS } from "../engine/config";
import { getChar } from "../engine/data";
import { Card } from "./Card";

export function DetailModal({
  charId,
  onClose,
}: {
  charId: string;
  onClose: () => void;
}) {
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
              Tier 1: {Math.round(base.hp * role.hp)} de vida ·{" "}
              {Math.round(base.atk * role.atk)} de ataque · {base.def} de
              defensa
            </p>
            <p className="small">
              <b>Lazos:</b>{" "}
              {c.bonds.map((b) => BOND_BY_ID[b]?.name ?? b).join(", ")}
            </p>
          </div>
        </div>
        <KitInfo charId={charId} />
        <div
          className="row"
          style={{ justifyContent: "flex-end", marginTop: 12 }}
        >
          <button onClick={onClose}>Cerrar</button>
        </div>
      </div>
    </div>
  );
}

export function KitInfo({ charId }: { charId: string }) {
  const c = getChar(charId);
  return (
    <ul className="kit">
      <li>
        <b>Usa habilidades en:</b>{" "}
        {c.zones.length > 1
          ? "On-Field y Off-Field"
          : c.zones[0] === "on"
            ? "On-Field"
            : "Off-Field"}
      </li>
      {c.kit.skill && (
        <li>
          <b>Habilidad{c.kit.skillName ? ` · ${c.kit.skillName}` : ""}</b>{" "}
          {c.kit.skill}
        </li>
      )}
      {c.kit.burst && (
        <li>
          <b>Definitiva{c.kit.burstName ? ` · ${c.kit.burstName}` : ""}</b>{" "}
          {c.kit.burst}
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

export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="app">
      {children}
      <footer>
        Proyecto de fans no oficial y sin fines de lucro, inspirado en Genshin
        Impact. Genshin Impact, sus personajes y nombres son propiedad de
        HoYoverse (COGNOSPHERE PTE. LTD.). Este proyecto no está afiliado ni
        respaldado por HoYoverse.
      </footer>
    </div>
  );
}

/** Estadísticas de una unidad; en otro color las que mejoran por bonos. */
export function StatsTable({
  view,
}: {
  view: {
    base: import("../engine/game").StatLine;
    now: import("../engine/game").StatLine;
  } | null;
}) {
  if (!view) return null;
  const pct = (v: number) => `${Math.round(v * 1000) / 10}%`;
  const rows: [string, keyof typeof view.now, (v: number) => string][] = [
    ["Vida", "hp", (v) => v.toLocaleString("es")],
    ["Ataque", "atk", (v) => v.toLocaleString("es")],
    ["Defensa", "def", (v) => v.toLocaleString("es")],
    ["Prob. crítico", "critRate", pct],
    ["Daño crítico", "critDmg", pct],
    ["Maestría Elemental", "em", (v) => v.toLocaleString("es")],
    ["Amplificación de daño", "amp", (v) => `+${pct(v)}`],
  ];
  return (
    <div className="stats-table">
      {rows.map(([label, k, f]) => {
        const b = view.base[k];
        const n = view.now[k];
        const up = n > b + 1e-6;
        const down = n < b - 1e-6;
        return (
          <div key={k} className={`stat${up ? " up" : down ? " down" : ""}`}>
            <span>{label}</span>
            <b>{f(n)}</b>
            {(up || down) && (
              <small>
                ({up ? "+" : "−"}
                {k === "critRate" || k === "critDmg" || k === "amp"
                  ? pct(Math.abs(n - b))
                  : Math.abs(n - b).toLocaleString("es")}
                )
              </small>
            )}
          </div>
        );
      })}
    </div>
  );
}
