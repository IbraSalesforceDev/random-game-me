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
        "flex min-h-12 items-center justify-center gap-2 rounded-2xl px-4 py-3 text-center font-semibold transition-colors duration-300",
        // Tintado, no relleno: el verde sólido queda para el botón de acción,
        // que si no compiten dos bloques iguales en la misma pantalla.
        yourTurn
          ? "bg-emerald-400/15 text-emerald-100 ring-1 ring-inset ring-emerald-300/45 shadow-[0_0_28px_-10px_rgba(52,211,153,0.6)]"
          : "bg-white/[0.04] text-foam/70 ring-1 ring-inset ring-white/[0.08]",
      ].join(" ")}
    >
      {yourTurn && (
        <span className="relative flex size-2.5 shrink-0" aria-hidden>
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-300/60" />
          <span className="relative inline-flex size-2.5 rounded-full bg-emerald-300" />
        </span>
      )}
      {children}
    </div>
  );
}
