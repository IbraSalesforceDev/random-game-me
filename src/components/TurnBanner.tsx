import type { ReactNode } from "react";

/**
 * Cartel de turno, igual en todos los juegos. Cuando te toca se enciende y
 * late un punto, para que se note de un vistazo aunque mires el tablero.
 */
export default function TurnBanner({ yourTurn, children }: { yourTurn: boolean; children: ReactNode }) {
  return (
    <div
      data-turn={yourTurn ? "you" : "rival"}
      className={[
        "relative flex min-h-12 items-center justify-center gap-2 rounded-2xl px-10 py-3 text-center font-semibold transition-colors duration-300",
        yourTurn
          ? "bg-linear-to-r from-emerald-300 to-teal-300 text-emerald-950 shadow-[0_12px_30px_-14px_rgba(45,212,191,0.8),inset_0_1px_0_rgba(255,255,255,0.5)]"
          : "bg-white/[0.04] text-foam/70 ring-1 ring-inset ring-white/[0.08]",
      ].join(" ")}
    >
      {yourTurn && (
        <span className="absolute left-4 flex size-2.5" aria-hidden>
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-950/50" />
          <span className="relative inline-flex size-2.5 rounded-full bg-emerald-950/70" />
        </span>
      )}
      {children}
    </div>
  );
}
