"use client";

import { useState } from "react";
import { LuChevronLeft, LuChevronRight, LuUsers } from "react-icons/lu";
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

/**
 * Las tres mazmorras van juntas: en la lista sale una sola tarjeta y, al
 * tocarla, se elige el modo. Así la lista no se llena de variantes.
 */
const DUNGEON_MODES: Record<string, { label: string; blurb: string }> = {
  dungeon: {
    label: "Duelo",
    blurb: "A oscuras contra tu rival: saquea más que él… o acaba con él.",
  },
  dungeon_coop: {
    label: "En equipo",
    blurb:
      "Juntos contra los monstruos, con el oro como meta y los turnos contados.",
  },
  dungeon_explore: {
    label: "Exploración",
    blurb:
      "Sin reloj: descubrid la mazmorra entera y subid de nivel por el camino.",
  },
};
const DUNGEON = "dungeon-group";

type Entry = {
  id: string;
  name: string;
  tagline: string;
  icon: string;
  team: boolean;
  modes?: number;
};

export default function GamePicker({ scores, soloOnly, onChoose }: Props) {
  const games = soloOnly ? GAMES.filter((g) => g.bot) : GAMES;
  const [choosing, setChoosing] = useState<string | null>(null);
  const [group, setGroup] = useState<string | null>(null);

  const equipoDe = (g: (typeof GAMES)[number]) =>
    "cooperative" in g && Boolean(g.cooperative);
  const mazmorras = games.filter((g) => g.id in DUNGEON_MODES);
  const entries: Entry[] = [];
  for (const g of games) {
    if (g.id in DUNGEON_MODES) {
      if (g.id !== mazmorras[0]?.id) continue;
      entries.push({
        id: DUNGEON,
        name: "Mazmorra",
        tagline: "Héroes, monstruos y tesoros a la luz de la antorcha.",
        icon: "dungeon",
        team: false,
        modes: mazmorras.length,
      });
    } else {
      entries.push({
        id: g.id,
        name: g.name,
        tagline: g.tagline,
        icon: g.id,
        team: equipoDe(g),
      });
    }
  }
  // La tarjeta agrupada enseña el duelo: es el único marcador entre
  // vosotros; los de equipo cuentan partidas contra la mazmorra.
  const sumaMazmorra: PlayerTally | undefined = scores["dungeon"];
  const shown: Entry[] =
    group === DUNGEON
      ? mazmorras.map((g) => ({
          id: g.id,
          name: DUNGEON_MODES[g.id].label,
          tagline: DUNGEON_MODES[g.id].blurb,
          icon: g.id,
          team: equipoDe(g),
        }))
      : entries;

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
      {group === DUNGEON ? (
        <div key="modos" className="animate-rise mb-2 text-center">
          {/* Enlace de texto, no otro botón redondo: el de la cabecera ya es
              «salir» y dos iguales seguidos parecían un fallo. */}
          <button
            type="button"
            onClick={() => setGroup(null)}
            disabled={choosing !== null}
            className="mb-1 inline-flex items-center gap-1 py-1 text-sm text-foam/60 transition hover:text-foam disabled:opacity-40"
          >
            <LuChevronLeft className="size-4" /> Todos los juegos
          </button>
          <h2 className="text-2xl font-semibold tracking-tight">Mazmorra</h2>
          <p className="mt-1 text-sm text-foam/55">¿Cómo queréis bajar?</p>
        </div>
      ) : (
        <div key="juegos" className="animate-rise mb-2 text-center">
          <h2 className="text-2xl font-semibold tracking-tight">
            ¿A qué jugamos?
          </h2>
          <p className="mt-1 text-sm text-foam/55">
            {soloOnly
              ? "Estos son los que el bot sabe jugar."
              : "Elige uno: empieza para los dos al instante."}
          </p>
        </div>
      )}

      {shown.map((game, i) => {
        const equipo = game.team;
        return (
          <button
            key={game.id}
            type="button"
            onClick={() =>
              game.id === DUNGEON ? setGroup(DUNGEON) : pick(game.id)
            }
            disabled={choosing !== null}
            style={{ animationDelay: `${60 + i * 45}ms` }}
            className="animate-rise group flex items-center gap-4 rounded-3xl bg-white/[0.035] p-3 pr-4 text-left ring-1 ring-inset ring-white/[0.08] transition duration-150 hover:bg-white/[0.06] active:scale-[0.99] disabled:opacity-50"
          >
            <GameIcon id={game.icon} size="lg" />
            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="font-semibold">{game.name}</span>
                {/* Dentro de la mazmorra el nombre del modo ya lo dice. */}
                {equipo && group === null && (
                  <Chip className="py-0.5 text-[0.65rem] text-teal-200">
                    <LuUsers className="size-3" /> En equipo
                  </Chip>
                )}
                {game.modes && (
                  <Chip className="py-0.5 text-[0.65rem] text-amber-200">
                    {game.modes} modos
                  </Chip>
                )}
                <Scoreboard
                  tally={game.id === DUNGEON ? sumaMazmorra : scores[game.id]}
                  compact
                  team={equipo}
                />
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
