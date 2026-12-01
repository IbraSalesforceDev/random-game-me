import type { ReactNode } from "react";

type Player = {
  /** Ficha, símbolo o color que te identifica en el tablero. */
  token: ReactNode;
  /** Dato a la derecha: piezas que quedan, etc. */
  extra?: ReactNode;
};

/**
 * Quién es quién, igual en todos los tableros: tu ficha y la del rival en dos
 * pastillas, y se enciende la de quien tiene el turno. Sustituye a las
 * leyendas sueltas de cada juego.
 */
export default function PlayersBar({
  you,
  rival,
  turn,
}: {
  you: Player;
  rival: Player;
  /** De quién es el turno; `null` si la partida no está en juego. */
  turn: "you" | "rival" | null;
}) {
  return (
    <div className="grid grid-cols-2 gap-2" data-players>
      {(
        [
          ["you", "Tú", you],
          ["rival", "Rival", rival],
        ] as const
      ).map(([id, label, p]) => {
        const active = turn === id;
        return (
          <div
            key={id}
            data-active={active || undefined}
            className={[
              "flex min-h-11 items-center gap-2.5 rounded-2xl px-3 py-2 ring-1 ring-inset transition-colors duration-300",
              active
                ? "bg-emerald-400/10 text-foam ring-emerald-300/45"
                : "bg-white/[0.04] text-foam/65 ring-white/[0.08]",
            ].join(" ")}
          >
            <span className="grid size-6 shrink-0 place-items-center">
              {p.token}
            </span>
            <span className="text-sm font-semibold">{label}</span>
            {p.extra !== undefined && (
              <span className="ml-auto text-sm font-semibold tabular-nums text-foam/60">
                {p.extra}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}
