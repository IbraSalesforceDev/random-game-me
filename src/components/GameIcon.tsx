import type { IconType } from "react-icons";
import {
  GiBattleship,
  GiChessQueen,
  GiDominoTiles,
  GiDungeonGate,
  GiTemplarShield,
  GiTorch,
  GiTicTacToe,
} from "react-icons/gi";

/** Conecta 4 no tiene icono en la colección: se dibuja el tablero con fichas. */
function Connect4Glyph({ className }: { className?: string }) {
  const fichas = [
    [0, 2, "b"],
    [1, 2, "a"],
    [2, 2, "b"],
    [1, 1, "b"],
    [2, 1, "a"],
    [2, 0, "a"],
  ] as const;
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <rect x="2" y="3" width="20" height="18" rx="3" fill="currentColor" opacity="0.28" />
      {[0, 1, 2].flatMap((x) =>
        [0, 1, 2].map((y) => {
          const ficha = fichas.find(([fx, fy]) => fx === x && fy === y);
          return (
            <circle
              key={`${x}-${y}`}
              cx={6 + x * 6}
              cy={7 + y * 5}
              r="2.1"
              fill="currentColor"
              opacity={ficha ? (ficha[2] === "a" ? 1 : 0.6) : 0.18}
            />
          );
        }),
      )}
    </svg>
  );
}

/** Dibujo y color de cada juego, para la lista y las cabeceras. */
const ART: Record<string, { Icon: IconType | typeof Connect4Glyph; tile: string }> = {
  tictactoe: { Icon: GiTicTacToe, tile: "from-amber-300 to-orange-600" },
  connect4: { Icon: Connect4Glyph, tile: "from-rose-400 to-red-700" },
  domino: { Icon: GiDominoTiles, tile: "from-slate-300 to-slate-600" },
  checkers: { Icon: GiChessQueen, tile: "from-violet-400 to-indigo-700" },
  battleship: { Icon: GiBattleship, tile: "from-sky-400 to-blue-700" },
  dungeon: { Icon: GiDungeonGate, tile: "from-orange-400 to-stone-700" },
  dungeon_coop: { Icon: GiTemplarShield, tile: "from-teal-300 to-emerald-700" },
  dungeon_explore: { Icon: GiTorch, tile: "from-amber-300 to-yellow-700" },
};

/**
 * Los juegos que tienen dibujo, en el orden del selector. La portada usa esto
 * en vez del registro de juegos: importar éste le metería todas las reglas y
 * los bots, unos 40 kB, para pintar una fila de iconos.
 */
export const GAME_IDS = Object.keys(ART);

const SIZE = {
  sm: "size-7 rounded-lg [&>svg]:size-4",
  md: "size-11 rounded-xl [&>svg]:size-6",
  lg: "size-14 rounded-2xl [&>svg]:size-8",
};

export default function GameIcon({
  id,
  size = "md",
  className = "",
}: {
  id: string;
  size?: keyof typeof SIZE;
  className?: string;
}) {
  const art = ART[id];
  if (!art) return null;
  const { Icon, tile } = art;
  return (
    <span
      aria-hidden
      className={[
        "grid shrink-0 place-items-center bg-linear-to-br text-white",
        "shadow-[inset_0_1px_0_rgba(255,255,255,0.35),inset_0_-8px_16px_rgba(0,0,0,0.18),0_8px_20px_-10px_rgba(0,0,0,0.8)]",
        tile,
        SIZE[size],
        className,
      ].join(" ")}
    >
      <Icon className="drop-shadow-[0_1px_1px_rgba(0,0,0,0.35)]" />
    </span>
  );
}
