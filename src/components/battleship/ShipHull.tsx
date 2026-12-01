/**
 * Un trozo de casco. Cada casilla de un barco pinta el suyo —popa, centro o
 * proa— y juntos forman el barco entero. Se dibuja siempre en horizontal con
 * la proa a la derecha; en vertical se gira para que la proa mire arriba.
 *
 * Los trozos se salen un poco de su casilla (`overflow-visible`) para tapar
 * la separación de la rejilla y que el casco se vea continuo.
 */

export type HullTone = "normal" | "selected" | "sunk";

const FILL: Record<HullTone, { hull: string; deck: string; edge: string }> = {
  normal: { hull: "url(#hull-normal)", deck: "#64748b", edge: "#334155" },
  selected: { hull: "url(#hull-selected)", deck: "#047857", edge: "#065f46" },
  sunk: { hull: "url(#hull-sunk)", deck: "#3f1d1d", edge: "#1c0a0a" },
};

/** Degradados compartidos: se definen una sola vez por tablero. */
export function HullDefs() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden>
      <defs>
        <linearGradient id="hull-normal" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e2e8f0" />
          <stop offset="1" stopColor="#94a3b8" />
        </linearGradient>
        <linearGradient id="hull-selected" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6ee7b7" />
          <stop offset="1" stopColor="#10b981" />
        </linearGradient>
        <linearGradient id="hull-sunk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7f3b3b" />
          <stop offset="1" stopColor="#3b1515" />
        </linearGradient>
      </defs>
    </svg>
  );
}

type Props = {
  /** Tipo de barco: cambia lo que lleva en cubierta. */
  kind: string;
  /** Posición del trozo contando desde la popa. */
  index: number;
  size: number;
  horizontal: boolean;
  tone: HullTone;
};

export default function HullSegment({
  kind,
  index,
  size,
  horizontal,
  tone,
}: Props) {
  const c = FILL[tone];
  const stern = index === 0;
  const bow = index === size - 1;
  const middle = Math.floor((size - 1) / 2);

  // Casco: de y=2 a y=8 en una casilla de 10×10, alargado 1,2 por cada lado
  // que toca a otro trozo para tapar la junta.
  const hull = stern
    ? "M11.2,1.6 L2.4,1.6 Q0.7,1.6 0.7,3.4 L0.7,6.6 Q0.7,8.4 2.4,8.4 L11.2,8.4 Z"
    : bow
      ? "M-1.2,1.6 L4.5,1.6 Q8.8,2.8 9.7,5 Q8.8,7.2 4.5,8.4 L-1.2,8.4 Z"
      : "M-1.2,1.6 L11.2,1.6 L11.2,8.4 L-1.2,8.4 Z";

  const outline = stern
    ? "M11.2,1.6 L2.4,1.6 Q0.7,1.6 0.7,3.4 L0.7,6.6 Q0.7,8.4 2.4,8.4 L11.2,8.4"
    : bow
      ? "M-1.2,1.6 L4.5,1.6 Q8.8,2.8 9.7,5 Q8.8,7.2 4.5,8.4 L-1.2,8.4"
      : "M-1.2,1.6 L11.2,1.6 M-1.2,8.4 L11.2,8.4";

  let deck: React.ReactNode = null;
  if (kind === "carrier") {
    // Pista de despegue a lo largo y la isla de mando en un costado.
    deck = (
      <>
        <line
          x1={stern ? 2.5 : -1.2}
          y1="5"
          x2={bow ? 6 : 11.2}
          y2="5"
          stroke={c.deck}
          strokeWidth="0.5"
          strokeDasharray="1.4 1"
        />
        {index === middle + 1 && (
          <rect x="3" y="2.6" width="3.4" height="1.5" rx="0.4" fill={c.deck} />
        )}
      </>
    );
  } else if (kind === "battleship") {
    // Una torreta con su cañón en cada trozo menos en la proa.
    if (!bow)
      deck = (
        <>
          <circle cx="5" cy="5" r="1.6" fill={c.deck} />
          <rect
            x="5.6"
            y="4.6"
            width="3.2"
            height="0.8"
            rx="0.3"
            fill={c.deck}
          />
        </>
      );
  } else if (kind === "cruiser") {
    if (index === middle)
      deck = (
        <>
          <rect
            x="2.6"
            y="3.4"
            width="4.8"
            height="3.2"
            rx="0.8"
            fill={c.deck}
          />
          <rect
            x="6.8"
            y="4.6"
            width="3.4"
            height="0.8"
            rx="0.3"
            fill={c.deck}
          />
        </>
      );
    else if (stern) deck = <circle cx="5.5" cy="5" r="1.2" fill={c.deck} />;
  } else if (kind === "submarine") {
    // Casco redondeado y la torreta en el centro.
    if (index === middle)
      deck = (
        <rect x="3" y="3.6" width="4" height="2.8" rx="1.4" fill={c.deck} />
      );
  } else if (kind === "destroyer") {
    if (stern)
      deck = (
        <rect x="4" y="3.8" width="4" height="2.4" rx="0.6" fill={c.deck} />
      );
    else deck = <circle cx="3.5" cy="5" r="1.1" fill={c.deck} />;
  }

  return (
    <svg
      viewBox="0 0 10 10"
      aria-hidden
      className="pointer-events-none absolute inset-0 size-full overflow-visible"
      style={horizontal ? undefined : { transform: "rotate(-90deg)" }}
    >
      <path d={hull} fill={c.hull} />
      {/* El contorno va aparte y abierto por las juntas: si cada trozo cerrara
          su borde, se verían rayas donde se unen. */}
      <path d={outline} fill="none" stroke={c.edge} strokeWidth="0.35" />
      {/* Brillo de la borda: una línea clara arriba da volumen al casco. */}
      <path
        d={
          stern
            ? "M11.2,2.2 L2.6,2.2"
            : bow
              ? "M-1.2,2.2 L5,2.2"
              : "M-1.2,2.2 L11.2,2.2"
        }
        stroke="white"
        strokeOpacity={tone === "sunk" ? 0.1 : 0.45}
        strokeWidth="0.35"
      />
      {deck}
    </svg>
  );
}
