/**
 * Barcos dibujados enteros, vistos desde arriba: casco, cubierta y lo que
 * lleva cada tipo (aviones en el portaaviones, torretas en el acorazado…),
 * con su estela de espuma. Se dibujan en horizontal con la proa a la derecha
 * y, en vertical, se giran para que la proa mire arriba.
 *
 * Cada barco se pinta una sola vez, en su primera casilla, y se sale de ella
 * hasta cubrir las demás. Así es una pieza continua y no trozos con juntas.
 */

export type HullTone = "normal" | "selected" | "sunk";

type Colors = {
  hull: string;
  deck: string;
  detail: string;
  edge: string;
  wake: number;
};

const TONE: Record<HullTone, Colors> = {
  normal: {
    hull: "url(#ship-hull)",
    deck: "#c3cad3",
    detail: "#5d6672",
    edge: "#2f3742",
    wake: 0.35,
  },
  selected: {
    hull: "url(#ship-hull-sel)",
    deck: "#a7f3d0",
    detail: "#047857",
    edge: "#064e3b",
    wake: 0.45,
  },
  // Hundido: chamuscado y sin estela, que ya no navega.
  sunk: {
    hull: "url(#ship-hull-sunk)",
    deck: "#5b3a32",
    detail: "#2a1714",
    edge: "#140806",
    wake: 0,
  },
};

/** Degradados compartidos: se definen una vez por tablero. */
export function HullDefs() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden>
      <defs>
        <linearGradient id="ship-hull" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#aeb6c0" />
          <stop offset="0.5" stopColor="#8e97a3" />
          <stop offset="1" stopColor="#6b7480" />
        </linearGradient>
        <linearGradient id="ship-hull-sel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6ee7b7" />
          <stop offset="1" stopColor="#059669" />
        </linearGradient>
        <linearGradient id="ship-hull-sunk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6b3a2e" />
          <stop offset="1" stopColor="#2a120d" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/** Silueta del casco para un largo `L` (10 unidades por casilla). */
function hullPath(kind: string, L: number) {
  if (kind === "submarine") {
    // Puro: redondeado por los dos lados y más estrecho.
    return `M4,2.6 L${L - 4},2.6 Q${L - 0.4},2.6 ${L - 0.4},5 Q${L - 0.4},7.4 ${L - 4},7.4 L4,7.4 Q0.8,7.4 0.8,5 Q0.8,2.6 4,2.6 Z`;
  }
  const top = kind === "carrier" ? 0.9 : 1.6;
  const bot = 10 - top;
  return `M2.2,${top} L${L - 8},${top} Q${L - 1.8},${top + 1} ${L - 0.3},5 Q${L - 1.8},${bot - 1} ${L - 8},${bot} L2.2,${bot} Q0.7,${bot} 0.7,${bot - 1.6} L0.7,${top + 1.6} Q0.7,${top} 2.2,${top} Z`;
}

/** Torreta con dos cañones apuntando a proa. */
function Turret({ x, c }: { x: number; c: Colors }) {
  return (
    <g>
      <rect
        x={x + 1}
        y="4.15"
        width="4.2"
        height="0.55"
        rx="0.25"
        fill={c.detail}
      />
      <rect
        x={x + 1}
        y="5.3"
        width="4.2"
        height="0.55"
        rx="0.25"
        fill={c.detail}
      />
      <circle cx={x} cy="5" r="1.9" fill={c.detail} />
      <circle cx={x - 0.3} cy="4.7" r="0.9" fill={c.deck} opacity="0.5" />
    </g>
  );
}

/** Avión visto desde arriba, morro a proa. */
function Plane({ x, y, c }: { x: number; y: number; c: Colors }) {
  return (
    <path
      d={`M${x + 2.4},${y} L${x - 1.6},${y - 1.7} L${x - 1},${y} L${x - 1.6},${y + 1.7} Z M${x - 1.4},${y} L${x - 2.4},${y - 0.7} L${x - 2.4},${y + 0.7} Z`}
      fill={c.detail}
    />
  );
}

function Deck({ kind, L, c }: { kind: string; L: number; c: Colors }) {
  if (kind === "carrier") {
    return (
      <g>
        {/* Cubierta de vuelo: pista central, pista en ángulo, isla y aviones. */}
        <path
          d={`M2,2 L${L - 9},2 L${L - 4},5 L${L - 9},8 L2,8 Z`}
          fill={c.deck}
          opacity="0.55"
        />
        <line
          x1="3"
          y1="5"
          x2={L - 6}
          y2="5"
          stroke="white"
          strokeOpacity="0.7"
          strokeWidth="0.35"
          strokeDasharray="1.6 1.2"
        />
        <line
          x1="4"
          y1="7.4"
          x2={L * 0.55}
          y2="3"
          stroke="#f59e0b"
          strokeOpacity="0.7"
          strokeWidth="0.3"
        />
        <rect
          x={L * 0.55}
          y="7.2"
          width="6"
          height="1.6"
          rx="0.4"
          fill={c.detail}
        />
        <Plane x={L * 0.25} y={3.6} c={c} />
        <Plane x={L * 0.25 + 6} y={3.6} c={c} />
        <Plane x={L * 0.72} y={3.8} c={c} />
      </g>
    );
  }
  if (kind === "battleship") {
    return (
      <g>
        <rect
          x={L * 0.38}
          y="3.4"
          width={L * 0.22}
          height="3.2"
          rx="0.6"
          fill={c.deck}
        />
        <circle cx={L * 0.5} cy="5" r="1" fill={c.detail} />
        <Turret x={L * 0.18} c={c} />
        <Turret x={L * 0.7} c={c} />
        <Turret x={L * 0.82} c={c} />
      </g>
    );
  }
  if (kind === "cruiser") {
    return (
      <g>
        <rect
          x={L * 0.32}
          y="3.5"
          width={L * 0.26}
          height="3"
          rx="0.6"
          fill={c.deck}
        />
        <rect
          x={L * 0.4}
          y="4.3"
          width="2.4"
          height="1.4"
          rx="0.3"
          fill={c.detail}
        />
        <Turret x={L * 0.17} c={c} />
        <Turret x={L * 0.76} c={c} />
      </g>
    );
  }
  if (kind === "submarine") {
    return (
      <g>
        <rect
          x={L * 0.42}
          y="3.7"
          width="5"
          height="2.6"
          rx="1.3"
          fill={c.detail}
        />
        <line
          x1="3"
          y1="5"
          x2={L - 3}
          y2="5"
          stroke={c.deck}
          strokeOpacity="0.35"
          strokeWidth="0.3"
        />
      </g>
    );
  }
  // Destructor: puente y una torreta a proa.
  return (
    <g>
      <rect x="3" y="3.6" width="6" height="2.8" rx="0.6" fill={c.deck} />
      <rect x="4.2" y="4.3" width="2" height="1.4" rx="0.3" fill={c.detail} />
      <Turret x={L * 0.7} c={c} />
    </g>
  );
}

type Props = {
  kind: string;
  size: number;
  horizontal: boolean;
  tone: HullTone;
};

export default function ShipSprite({ kind, size, horizontal, tone }: Props) {
  const c = TONE[tone];
  const L = size * 10;
  const hull = hullPath(kind, L);
  // En vertical: proa (x = L) arriba. matrix(0,-1,1,0,0,L) lleva (x, y) a (y, L − x).
  const giro = horizontal ? undefined : `matrix(0,-1,1,0,0,${L})`;
  // La rejilla separa las casillas 2 px: el dibujo cubre también esos huecos.
  const largo = `calc(${size * 100}% + ${(size - 1) * 2}px)`;
  return (
    <svg
      viewBox={horizontal ? `0 0 ${L} 10` : `0 0 10 ${L}`}
      preserveAspectRatio="none"
      aria-hidden
      className="pointer-events-none absolute top-0 left-0 z-10 overflow-visible"
      style={
        horizontal
          ? { width: largo, height: "100%" }
          : { width: "100%", height: largo }
      }
    >
      <g transform={giro}>
        {/* Estela: espuma alrededor del casco y una ola tras la popa. */}
        {c.wake > 0 && (
          <>
            <path
              d={hull}
              fill="none"
              stroke="white"
              strokeOpacity={c.wake}
              strokeWidth="1.6"
            />
            <path
              d={`M${Math.min(L * 0.15, 6)},1 Q-1.5,5 ${Math.min(L * 0.15, 6)},9`}
              fill="none"
              stroke="white"
              strokeOpacity={c.wake * 0.7}
              strokeWidth="0.6"
            />
          </>
        )}
        <path d={hull} fill={c.hull} stroke={c.edge} strokeWidth="0.4" />
        <Deck kind={kind} L={L} c={c} />
      </g>
    </svg>
  );
}
