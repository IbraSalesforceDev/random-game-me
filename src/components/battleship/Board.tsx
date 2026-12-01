"use client";

import HullSegment, {
  HullDefs,
  type HullTone,
} from "@/components/battleship/ShipHull";
import {
  BOARD_SIZE,
  cellKey,
  COLUMN_LABELS,
  FLEET,
  type Ship,
  shipCells,
} from "@/lib/games/battleship/rules";

/** Barco a dibujar entero sobre el tablero, con su tono. */
export type DrawnShip = { ship: Ship; tone?: HullTone };

export type CellMark =
  | "empty"
  | "ship"
  | "hit"
  | "miss"
  | "sunk"
  | "preview"
  | "invalid"
  | "halo";

const MARK_CLASS: Record<CellMark, string> = {
  empty: "bg-linear-to-br from-sea-700/70 to-sea-800/80",
  ship: "bg-linear-to-b from-slate-200 to-slate-400",
  hit: "bg-linear-to-b from-red-400 to-red-600",
  sunk: "bg-linear-to-b from-red-900 to-sunk",
  miss: "bg-linear-to-br from-sea-800/80 to-sea-900",
  preview: "bg-emerald-400/70",
  invalid: "bg-red-500/40",
  // Agua obligatoria alrededor de un barco: no se puede colocar nada aquí.
  halo: "bg-[repeating-linear-gradient(45deg,rgba(5,9,19,0.75)_0_4px,rgba(148,163,184,0.18)_4px_6px)]",
};

type Props = {
  /** Mapa "x,y" -> estado de la casilla. Lo que no aparezca es agua sin tocar. */
  marks: Record<string, CellMark>;
  onCell?: (x: number, y: number) => void;
  selected?: { x: number; y: number } | null;
  disabled?: boolean;
  /**
   * Casilla a señalar por ser lo último que ha pasado. En tu propio tablero
   * todos los disparos recibidos se pintan igual, así que sin esto hay que
   * mirar cuál es el nuevo comparando de memoria.
   */
  highlight?: { x: number; y: number } | null;
  /** Versión pequeña, para el tablero propio durante la partida. */
  compact?: boolean;
  /**
   * Barcos de los que se conoce la forma: los tuyos y los del rival ya
   * hundidos. Se dibujan como barcos; los impactos van encima.
   */
  ships?: DrawnShip[];
};

export default function Board({
  marks,
  onCell,
  selected,
  disabled,
  highlight,
  compact,
  ships = [],
}: Props) {
  const cells: React.ReactNode[] = [];

  // Qué trozo de qué barco cae en cada casilla.
  const hull = new Map<
    string,
    {
      kind: string;
      index: number;
      size: number;
      horizontal: boolean;
      tone: HullTone;
    }
  >();
  for (const { ship, tone = "normal" } of ships) {
    const size = FLEET.find((k) => k.id === ship.id)?.size ?? 1;
    shipCells(ship).forEach((c, i) => {
      // En vertical el trozo se gira y la proa mira arriba: la primera
      // casilla (la de arriba) es la proa.
      const index = ship.horizontal ? i : size - 1 - i;
      hull.set(cellKey(c.x, c.y), {
        kind: ship.id,
        index,
        size,
        horizontal: ship.horizontal,
        tone,
      });
    });
  }

  for (let y = 0; y < BOARD_SIZE; y++) {
    for (let x = 0; x < BOARD_SIZE; x++) {
      const key = cellKey(x, y);
      const mark = marks[key] ?? "empty";
      const isSelected = selected?.x === x && selected?.y === y;
      const isLast = !isSelected && highlight?.x === x && highlight?.y === y;
      const seg = hull.get(key);
      // Bajo un barco dibujado se ve agua; sólo el aviso de «no cabe» manda.
      const bg =
        seg && mark !== "invalid" ? MARK_CLASS.empty : MARK_CLASS[mark];

      cells.push(
        <button
          key={key}
          type="button"
          disabled={disabled || !onCell}
          onClick={() => onCell?.(x, y)}
          aria-label={`${COLUMN_LABELS[x]}${y + 1}`}
          className={[
            "relative aspect-square rounded-[3px] transition-colors",
            bg,
            isSelected
              ? "z-10 ring-2 ring-amber-300 ring-inset shadow-[0_0_14px_rgba(252,211,77,0.6)]"
              : "",
            !disabled && onCell ? "active:brightness-125" : "",
          ].join(" ")}
        >
          {seg && <HullSegment {...seg} />}
          {mark === "miss" && (
            <span className="animate-splash absolute inset-0 m-auto size-2/5 rounded-full bg-miss" />
          )}
          {(mark === "hit" || mark === "sunk") &&
            (seg ? (
              // Sobre el casco, el impacto es un fogonazo: brasa con su halo.
              <span
                className={[
                  "animate-splash absolute inset-0 m-auto rounded-full bg-radial from-amber-200 via-orange-500 to-red-600/0",
                  // Hundido, las brasas se quedan pequeñas y dejan ver el casco.
                  seg.tone === "sunk" ? "size-2/5 opacity-80" : "size-3/5",
                ].join(" ")}
              />
            ) : (
              <span className="animate-splash absolute inset-0 grid place-items-center text-[0.9em] leading-none font-black text-white drop-shadow">
                {mark === "sunk" ? "☠" : "✕"}
              </span>
            ))}
          {isLast && (
            <span className="animate-last-move pointer-events-none absolute -inset-px z-10 rounded-[3px] border-2 border-foam" />
          )}
        </button>,
      );
    }
  }

  const labelClass =
    "grid place-items-center text-[0.65rem] font-medium text-foam/60";

  return (
    <div
      className={[
        "grid gap-[2px] rounded-2xl bg-sea-950/60 p-1.5 ring-1 ring-inset ring-white/10 shadow-[0_24px_48px_-24px_rgba(0,0,0,0.8)] select-none",
        compact ? "text-xs" : "text-base",
      ].join(" ")}
      style={{
        gridTemplateColumns: `1.1rem repeat(${BOARD_SIZE}, minmax(0, 1fr))`,
      }}
    >
      <HullDefs />
      <div />
      {COLUMN_LABELS.map((letter) => (
        <div key={letter} className={labelClass}>
          {letter}
        </div>
      ))}

      {Array.from({ length: BOARD_SIZE }, (_, y) => (
        <div key={`row-${y}`} className="contents">
          <div className={labelClass}>{y + 1}</div>
          {cells.slice(y * BOARD_SIZE, (y + 1) * BOARD_SIZE)}
        </div>
      ))}
    </div>
  );
}
