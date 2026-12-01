"use client";

import { useState } from "react";
import { LuChevronRight, LuUsers } from "react-icons/lu";
import GameIcon from "@/components/GameIcon";
import Scoreboard from "@/components/Scoreboard";
import { Chip, Spinner } from "@/components/ui";
import { GAMES } from "@/lib/games";
import type { PlayerTally } from "@/lib/server/games";

type Props = {
  /** Marcador de la sala por juego, para ver cómo va cada uno. */
  scores: Record<string, PlayerTally>;
  /** En solitario sólo se ofrecen los juegos que tienen bot. */
  soloOnly?: boolean;
  onChoose: (gameId: string) => Promise<void>;
};

export default function GamePicker({ scores, soloOnly, onChoose }: Props) {
  const games = soloOnly ? GAMES.filter((g) => g.bot) : GAMES;
  const [choosing, setChoosing] = useState<string | null>(null);

  const pick = async (id: string) => {
    setChoosing(id);
    try {
      await onChoose(id);
    } finally {
      setChoosing(null);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="animate-rise mb-2 text-center">
        <h2 className="text-2xl font-semibold tracking-tight">
          ¿A qué jugamos?
        </h2>
        <p className="mt-1 text-sm text-foam/55">
          {soloOnly
            ? "Estos son los que el bot sabe jugar."
            : "Elige uno: empieza para los dos al instante."}
        </p>
      </div>

      {games.map((game, i) => {
        const equipo = "cooperative" in game && game.cooperative;
        return (
          <button
            key={game.id}
            type="button"
            onClick={() => pick(game.id)}
            disabled={choosing !== null}
            style={{ animationDelay: `${60 + i * 45}ms` }}
            className="animate-rise group flex items-center gap-4 rounded-3xl bg-white/[0.035] p-3 pr-4 text-left ring-1 ring-inset ring-white/[0.08] transition duration-150 hover:bg-white/[0.06] active:scale-[0.99] disabled:opacity-50"
          >
            <GameIcon id={game.id} size="lg" />
            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="font-semibold">{game.name}</span>
                {equipo && (
                  <Chip className="py-0.5 text-[0.65rem] text-teal-200">
                    <LuUsers className="size-3" /> En equipo
                  </Chip>
                )}
                <Scoreboard tally={scores[game.id]} compact team={equipo} />
              </span>
              <span className="mt-0.5 block text-sm leading-snug text-balance text-foam/60">
                {game.tagline}
              </span>
            </span>
            {choosing === game.id ? (
              <Spinner className="text-foam/60" />
            ) : (
              <LuChevronRight className="size-5 shrink-0 text-foam/25 transition group-hover:translate-x-0.5 group-hover:text-foam/50" />
            )}
          </button>
        );
      })}
    </div>
  );
}
