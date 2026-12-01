"use client";

import { useEffect, useRef } from "react";
import Thinking from "@/components/Thinking";
import PlayersBar from "@/components/PlayersBar";
import TurnBanner from "@/components/TurnBanner";
import type { Connect4View } from "@/lib/games/connect4/module";
import { COLUMNS, dropRow, ROWS } from "@/lib/games/connect4/rules";
import type { PlayerView } from "@/lib/server/games";
import type { Side } from "@/lib/games/types";

type Props = {
  view: PlayerView;
  game: Connect4View;
  onDrop: (col: number) => Promise<void>;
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

/** Aro de «aquí caería tu ficha», del color de tu ficha. */
const GHOST: Record<Side, string> = {
  host: "ring-amber-300/55 bg-amber-300/[0.07]",
  guest: "ring-rose-400/55 bg-rose-400/[0.07]",
};

/** Fichas con relieve: un brillo arriba a la izquierda y sombra dentro. */
const DISC: Record<Side, string> = {
  host: "bg-radial-[at_35%_30%] from-amber-200 via-amber-400 to-amber-600 shadow-[inset_0_-3px_6px_rgba(0,0,0,0.3)]",
  guest:
    "bg-radial-[at_35%_30%] from-rose-300 via-rose-500 to-rose-700 shadow-[inset_0_-3px_6px_rgba(0,0,0,0.3)]",
};

export default function Connect4({ view, game, onDrop, thinking }: Props) {
  const you = view.you;
  const rival: Side = you === "host" ? "guest" : "host";
  const winning = new Set(
    (game.winningLine ?? []).map((c) => `${c.col},${c.row}`),
  );

  // Aviso al recuperar el turno, por si dejaste el móvil en la mesa.
  const hadTurn = useRef(view.yourTurn);
  useEffect(() => {
    if (view.yourTurn && !hadTurn.current) buzz(45);
    hadTurn.current = view.yourTurn;
  }, [view.yourTurn]);

  const playable = view.yourTurn && view.status === "playing";

  return (
    <div className="flex flex-col gap-3">
      <TurnBanner yourTurn={view.yourTurn}>
        <span
          className={`size-4 shrink-0 rounded-full ${DISC[view.yourTurn ? you : rival]}`}
        />
        {view.yourTurn ? (
          "Tu turno — suelta ficha"
        ) : (
          <>
            Turno del rival
            <Thinking active={thinking} />
          </>
        )}
      </TurnBanner>

      <div className="rounded-3xl bg-sea-800/70 p-2 ring-1 ring-inset ring-white/10 shadow-[0_24px_48px_-24px_rgba(0,0,0,0.8)]">
        {/* Una columna entera es un botón: en el móvil no hay que afinar. */}
        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: COLUMNS }, (_, col) => {
            const landing = dropRow(game.grid, col);
            const full = landing === -1;
            return (
              <button
                key={col}
                type="button"
                disabled={!playable || full}
                onClick={() => onDrop(col)}
                aria-label={`Columna ${col + 1}`}
                className="flex flex-col-reverse gap-1 rounded-lg p-0.5 enabled:active:bg-foam/10 disabled:cursor-default"
              >
                {Array.from({ length: ROWS }, (_, row) => {
                  const cell = game.grid[col][row];
                  const isWinning = winning.has(`${col},${row}`);
                  const isLast =
                    game.lastDrop?.col === col && game.lastDrop?.row === row;
                  return (
                    <span
                      key={row}
                      className={[
                        "relative aspect-square w-full rounded-full transition-colors",
                        // Hueco vacío: hundido en el tablero.
                        cell
                          ? DISC[cell]
                          : "bg-ink/80 shadow-[inset_0_3px_6px_rgba(0,0,0,0.7)]",
                        isWinning ? "ring-2 ring-foam" : "",
                      ].join(" ")}
                    >
                      {/* Tu ficha en fantasma donde caería: se ve dónde
                          entra antes de soltarla en cada columna. */}
                      {!cell && playable && row === landing && (
                        <span
                          className={`pointer-events-none absolute inset-[3px] rounded-full ring-2 ${GHOST[you]}`}
                        />
                      )}
                      {/* Aro sobre la última ficha soltada: con el tablero a
                          medias, saber que ha caído una no basta para ver dónde. */}
                      {isLast && !isWinning && (
                        <span className="animate-last-move pointer-events-none absolute -inset-0.5 rounded-full border-2 border-foam" />
                      )}
                    </span>
                  );
                })}
              </button>
            );
          })}
        </div>
      </div>

      <PlayersBar
        turn={
          view.status === "playing" ? (view.yourTurn ? "you" : "rival") : null
        }
        you={{ token: <span className={`size-5 rounded-full ${DISC[you]}`} /> }}
        rival={{
          token: <span className={`size-5 rounded-full ${DISC[rival]}`} />,
        }}
      />
    </div>
  );
}
