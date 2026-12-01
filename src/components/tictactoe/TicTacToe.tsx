"use client";

import { useEffect, useRef } from "react";
import Thinking from "@/components/Thinking";
import PlayersBar from "@/components/PlayersBar";
import TurnBanner from "@/components/TurnBanner";
import type { TicTacToeView } from "@/lib/games/tictactoe/module";
import { cellLabel, CELLS } from "@/lib/games/tictactoe/rules";
import type { Side } from "@/lib/games/types";
import type { PlayerView } from "@/lib/server/games";

type Props = {
  view: PlayerView;
  game: TicTacToeView;
  onMark: (cell: number) => Promise<void>;
  thinking: boolean;
};

function buzz(pattern: number | number[]) {
  if (
    typeof navigator !== "undefined" &&
    typeof navigator.vibrate === "function"
  ) {
    navigator.vibrate(pattern);
  }
}

const MARK: Record<Side, string> = { host: "✕", guest: "◯" };
const MARK_COLOR: Record<Side, string> = {
  host: "text-amber-300",
  guest: "text-rose-400",
};
/** Un halo del mismo color, para que la marca brille sobre la casilla oscura. */
const MARK_GLOW: Record<Side, string> = {
  host: "drop-shadow-[0_0_14px_rgba(252,211,77,0.45)]",
  guest: "drop-shadow-[0_0_14px_rgba(251,113,133,0.45)]",
};

export default function TicTacToe({ view, game, onMark, thinking }: Props) {
  const you = view.you;
  const rival: Side = you === "host" ? "guest" : "host";
  const winning = new Set(game.winningLine ?? []);

  // Aviso al recuperar el turno, por si dejaste el móvil en la mesa.
  const hadTurn = useRef(view.yourTurn);
  useEffect(() => {
    if (view.yourTurn && !hadTurn.current) buzz(45);
    hadTurn.current = view.yourTurn;
  }, [view.yourTurn]);

  const playable = view.yourTurn && view.status === "playing";

  return (
    <div className="flex flex-col gap-4">
      <TurnBanner yourTurn={view.yourTurn}>
        <span
          className={`text-xl leading-none ${MARK_COLOR[view.yourTurn ? you : rival]}`}
        >
          {MARK[view.yourTurn ? you : rival]}
        </span>
        {view.yourTurn ? (
          "Tu turno"
        ) : (
          <>
            Turno del rival
            <Thinking active={thinking} />
          </>
        )}
      </TurnBanner>

      <div className="grid grid-cols-3 gap-2 rounded-3xl bg-sea-800/70 p-2 ring-1 ring-inset ring-white/10 shadow-[0_24px_48px_-24px_rgba(0,0,0,0.8)]">
        {Array.from({ length: CELLS }, (_, i) => {
          const owner = game.cells[i];
          return (
            <button
              key={i}
              type="button"
              disabled={!playable || Boolean(owner)}
              onClick={() => onMark(i)}
              aria-label={cellLabel(i)}
              className={[
                "relative grid aspect-square place-items-center rounded-xl text-5xl font-black transition-colors",
                owner
                  ? `${MARK_COLOR[owner]} ${MARK_GLOW[owner]}`
                  : "text-transparent",
                winning.has(i)
                  ? "bg-emerald-400/25 ring-2 ring-emerald-300"
                  : "bg-ink/70 shadow-[inset_0_2px_10px_rgba(0,0,0,0.55)]",
                playable && !owner ? "active:bg-white/[0.06]" : "",
              ].join(" ")}
            >
              {owner ? MARK[owner] : "·"}
              {/* Recuadro sobre la última jugada: en un tablero medio lleno
                  no basta con que aparezca una ficha, hay que ver cuál. */}
              {game.lastMove === i && !winning.has(i) && (
                <span className="animate-last-move pointer-events-none absolute inset-0 rounded-xl border-2 border-foam/80" />
              )}
            </button>
          );
        })}
      </div>

      <PlayersBar
        turn={
          view.status === "playing" ? (view.yourTurn ? "you" : "rival") : null
        }
        you={{
          token: (
            <span
              className={`text-lg leading-none font-black ${MARK_COLOR[you]}`}
            >
              {MARK[you]}
            </span>
          ),
        }}
        rival={{
          token: (
            <span
              className={`text-lg leading-none font-black ${MARK_COLOR[rival]}`}
            >
              {MARK[rival]}
            </span>
          ),
        }}
      />
    </div>
  );
}
