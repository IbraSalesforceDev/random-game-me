"use client";

import {
  BOARD_SIZE,
  cellKey,
  COLUMN_LABELS,
} from "@/lib/games/battleship/rules";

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
};

export default function Board({
  marks,
  onCell,
  selected,
  disabled,
  highlight,
  compact,
}: Props) {
  const cells: React.ReactNode[] = [];

  for (let y = 0; y < BOARD_SIZE; y++) {
    for (let x = 0; x < BOARD_SIZE; x++) {
      const key = cellKey(x, y);
      const mark = marks[key] ?? "empty";
      const isSelected = selected?.x === x && selected?.y === y;
      const isLast = !isSelected && highlight?.x === x && highlight?.y === y;

      cells.push(
        <button
          key={key}
          type="button"
          disabled={disabled || !onCell}
          onClick={() => onCell?.(x, y)}
          aria-label={`${COLUMN_LABELS[x]}${y + 1}`}
          className={[
            "relative aspect-square rounded-[3px] transition-colors",
            MARK_CLASS[mark],
            isSelected
              ? "z-10 ring-2 ring-amber-300 ring-inset shadow-[0_0_14px_rgba(252,211,77,0.6)]"
              : "",
            !disabled && onCell ? "active:brightness-125" : "",
          ].join(" ")}
        >
          {mark === "miss" && (
            <span className="animate-splash absolute inset-0 m-auto size-2/5 rounded-full bg-miss" />
          )}
          {(mark === "hit" || mark === "sunk") && (
            <span className="animate-splash absolute inset-0 grid place-items-center text-[0.9em] leading-none font-black text-white drop-shadow">
              {mark === "sunk" ? "☠" : "✕"}
            </span>
          )}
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
