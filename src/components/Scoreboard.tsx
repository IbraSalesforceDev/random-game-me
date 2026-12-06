import type { PlayerTally } from "@/lib/server/games";

function Score({
  value,
  label,
  tone,
  madera = false,
}: {
  value: number;
  label: string;
  tone: string;
  madera?: boolean;
}) {
  return (
    <span
      className={`flex min-w-20 flex-col items-center rounded-2xl px-4 py-2.5 ring-1 ring-inset ${madera ? "bg-black/35 ring-[#8a6a2a]/50" : "bg-black/25 ring-white/[0.06]"}`}
    >
      <span
        className={`text-3xl tabular-nums ${madera ? "font-display font-bold" : "font-semibold tracking-tight"} ${tone}`}
      >
        {value}
      </span>
      <span
        className={`mt-0.5 text-[0.7rem] font-semibold uppercase tracking-[0.14em] ${madera ? "font-display text-[#e8d5a8]/65" : "text-foam/60"}`}
      >
        {label}
      </span>
    </span>
  );
}

/** Marcador de la sala para un juego. Devuelve null si aún no se jugó nada. */
export default function Scoreboard({
  tally,
  compact,
  team,
  theme = "app",
}: {
  tally: PlayerTally | undefined;
  /** «dungeon»: cifras de inscripción en latón y pergamino. */
  theme?: "app" | "dungeon";
  compact?: boolean;
  /** Juego cooperativo: cuenta partidas ganadas y perdidas por el equipo. */
  team?: boolean;
}) {
  if (!tally) return null;
  const madera = theme === "dungeon";
  const played = tally.you + tally.opponent + tally.draws;
  if (played === 0) return null;

  if (compact) {
    return (
      <span className="rounded-full bg-black/30 px-2 py-0.5 text-[0.7rem] font-semibold tabular-nums text-foam/70 ring-1 ring-inset ring-white/[0.06]">
        {tally.you}–{tally.opponent}
        {tally.draws > 0 && (
          <span className="font-normal opacity-60"> · {tally.draws}✕</span>
        )}
      </span>
    );
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="flex items-stretch justify-center gap-2">
        <Score
          value={tally.you}
          label={team ? "ganadas" : "tú"}
          tone={madera ? "text-[#f7d77a]" : "text-emerald-300"}
          madera={madera}
        />
        <span
          className={`self-center px-1 text-xs font-semibold uppercase tracking-widest ${madera ? "font-display text-[#d4a94f]/70" : "text-foam/45"}`}
        >
          {madera ? (
            <span className="block size-2.5 rotate-45 rounded-[2px] bg-linear-to-br from-[#f7e3a1] to-[#8a6a2a] ring-1 ring-black/70" />
          ) : team ? (
            "·"
          ) : (
            "vs"
          )}
        </span>
        <Score
          value={tally.opponent}
          label={team ? "perdidas" : "rival"}
          tone={madera ? "text-[#e57373]" : "text-rose-300"}
          madera={madera}
        />
      </div>
      {tally.draws > 0 && (
        <span
          className={`text-xs font-medium ${madera ? "font-display text-[#e8d5a8]/65" : "text-foam/60"}`}
        >
          {tally.draws} {tally.draws === 1 ? "empate" : "empates"}
        </span>
      )}
    </div>
  );
}
