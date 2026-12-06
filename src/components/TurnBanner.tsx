import type { ReactNode } from "react";

/**
 * Cartel de turno, igual en todos los juegos. Cuando te toca se enciende y
 * late un punto, para que se note de un vistazo aunque mires el tablero.
 */
export default function TurnBanner({
  yourTurn,
  children,
  theme = "app",
}: {
  yourTurn: boolean;
  children: ReactNode;
  /** «dungeon»: madera y latón, a juego con las fichas pintadas. */
  theme?: "app" | "dungeon";
}) {
  const madera = theme === "dungeon";
  return (
    <div
      data-turn={yourTurn ? "you" : "rival"}
      className={[
        "relative flex min-h-12 items-center justify-center gap-2 rounded-2xl px-4 py-3 text-center font-semibold transition-colors duration-300",
        // Tintado, no relleno: el verde sólido queda para el botón de acción,
        // que si no compiten dos bloques iguales en la misma pantalla.
        madera
          ? yourTurn
            ? "bg-linear-to-b from-[#4a2e16] to-[#24160b] font-display tracking-wide text-[#f7e3a1] ring-2 ring-inset ring-[#d4a94f]/80 shadow-[0_0_28px_-8px_rgba(212,169,79,0.7),inset_0_1px_0_rgba(255,255,255,0.18)]"
            : "bg-linear-to-b from-[#33200f] to-[#1a100a] font-display tracking-wide text-[#e8d5a8]/70 ring-2 ring-inset ring-[#d4a94f]/40"
          : yourTurn
            ? "bg-emerald-400/15 text-emerald-100 ring-1 ring-inset ring-emerald-300/45 shadow-[0_0_28px_-10px_rgba(52,211,153,0.6)]"
            : "bg-white/[0.04] text-foam/70 ring-1 ring-inset ring-white/[0.08]",
      ].join(" ")}
    >
      {yourTurn && (
        <span className="relative flex size-2.5 shrink-0" aria-hidden>
          <span
            className={`absolute inline-flex size-full animate-ping ${madera ? "rotate-45 rounded-[2px] bg-amber-300/60" : "rounded-full bg-emerald-300/60"}`}
          />
          <span
            className={`relative inline-flex size-2.5 ${madera ? "rotate-45 rounded-[2px] bg-linear-to-br from-[#fff3b0] to-[#d4a94f] ring-1 ring-black/60" : "rounded-full bg-emerald-300"}`}
          />
        </span>
      )}
      {children}
      {/* Remaches de latón en los extremos del cartel. */}
      {madera &&
        ["left-2.5", "right-2.5"].map((lado) => (
          <span
            key={lado}
            aria-hidden
            className={`absolute top-1/2 ${lado} size-2 -translate-y-1/2 rounded-full bg-radial-[at_35%_35%] from-[#fff3c4] to-[#8a6a2a] ring-1 ring-black/60`}
          />
        ))}
    </div>
  );
}
