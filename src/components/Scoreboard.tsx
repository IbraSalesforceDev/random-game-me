import type { PlayerTally } from "@/lib/server/games";

function Score({
  value,
  label,
  tone,
}: {
  value: number;
  label: string;
  tone: string;
}) {
  return (
    <span className="flex min-w-20 flex-col items-center rounded-2xl bg-black/25 px-4 py-2.5 ring-1 ring-inset ring-white/[0.06]">
      <span
        className={`text-3xl font-semibold tabular-nums tracking-tight ${tone}`}
      >
        {value}
      </span>
      <span className="mt-0.5 text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-foam/60">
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
}: {
  tally: PlayerTally | undefined;
  compact?: boolean;
  /** Juego cooperativo: cuenta partidas ganadas y perdidas por el equipo. */
  team?: boolean;
}) {
  if (!tally) return null;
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
          tone="text-emerald-300"
        />
        <span className="self-center px-1 text-xs font-semibold uppercase tracking-widest text-foam/45">
          {team ? "·" : "vs"}
        </span>
        <Score
          value={tally.opponent}
          label={team ? "perdidas" : "rival"}
          tone="text-rose-300"
        />
      </div>
      {tally.draws > 0 && (
        <span className="text-xs font-medium text-foam/60">
          {tally.draws} {tally.draws === 1 ? "empate" : "empates"}
        </span>
      )}
    </div>
  );
}
