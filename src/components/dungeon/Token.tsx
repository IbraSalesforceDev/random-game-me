import type { IconType } from "react-icons";

/**
 * Fichas redondas pintadas, como las de un juego de mesa de fantasía: aro de
 * madera tallada con remaches, fondo de pergamino envejecido y el dibujo
 * encima con relleno degradado y contorno de tinta. Los monstruos llevan aro
 * de hierro con esmalte rojo y fondo oscuro; los héroes, aro de metal del
 * color de su bando.
 *
 * Todo sale de los degradados de <TokenDefs/>, que se pintan una vez por
 * pantalla: cualquier pantalla que use Medallion, PaintedGlyph u OrnateBar
 * fuera de <Dungeon/> tiene que montar también <TokenDefs/> (y sólo una vez,
 * que los ids son globales); si no, los dibujos salen sin relleno. Los iconos son de game-icons.net (CC BY 3.0).
 */

/** Pinturas para el dibujo: luz arriba a la izquierda, sombra abajo. */
export const PAINT = {
  gold: ["#fff3b0", "#f2c14e", "#9a6514"],
  red: ["#ffb4a8", "#e0473a", "#7a1410"],
  pink: ["#ffd0e6", "#e45b9a", "#7d1f4c"],
  green: ["#d9f99d", "#7cb342", "#2f5a12"],
  emerald: ["#c8ffe6", "#34d399", "#065f46"],
  sky: ["#e0f2fe", "#7dbbe8", "#1e4d7a"],
  steel: ["#ffffff", "#cbd5e1", "#64748b"],
  violet: ["#ede9fe", "#a78bfa", "#4c1d95"],
  bone: ["#fffbeb", "#e7dcc0", "#8a7a55"],
  brown: ["#f3d2a6", "#b07a45", "#5a3416"],
  // Pelaje claro: la rata se perdía sobre el fondo oscuro de los monstruos.
  fur: ["#fbe7cf", "#d9a878", "#7a4e2a"],
  orange: ["#ffe0b0", "#f08a3c", "#7a3208"],
  moss: ["#eefbe6", "#a9d49f", "#4a7045"],
  purple: ["#f5d0fe", "#c062d8", "#5b1a6e"],
  teal: ["#ccfbf1", "#4fd1c5", "#115e59"],
} as const;
export type Paint = keyof typeof PAINT;

export type Frame = "wood" | "iron" | "you" | "rival" | "ally";

/** Aro y fondo de cada clase de ficha. */
const FRAME: Record<
  Frame,
  { rim: string; band: string; field: string; rivet: string }
> = {
  wood: {
    rim: "url(#tk-wood)",
    band: "#3b2312",
    field: "url(#tk-parch)",
    rivet: "#d9b25a",
  },
  iron: {
    rim: "url(#tk-iron)",
    band: "#b91c1c",
    field: "url(#tk-dread)",
    rivet: "#c9ccd1",
  },
  you: {
    rim: "url(#tk-brass)",
    band: "#10b981",
    field: "url(#tk-night)",
    rivet: "#fff7d6",
  },
  rival: {
    rim: "url(#tk-brass)",
    band: "#e11d48",
    field: "url(#tk-night)",
    rivet: "#fff7d6",
  },
  ally: {
    rim: "url(#tk-brass)",
    band: "#0ea5e9",
    field: "url(#tk-night)",
    rivet: "#fff7d6",
  },
};

/** Degradados compartidos por todas las fichas y barras. */
export function TokenDefs() {
  const rim = (id: string, a: string, b: string, c: string) => (
    <linearGradient id={id} x1="0.2" y1="0" x2="0.8" y2="1">
      <stop offset="0" stopColor={a} />
      <stop offset="0.5" stopColor={b} />
      <stop offset="1" stopColor={c} />
    </linearGradient>
  );
  return (
    <svg width="0" height="0" className="absolute" aria-hidden>
      <defs>
        {rim("tk-wood", "#c08a52", "#7a4a22", "#3a200c")}
        {rim("tk-iron", "#8d939b", "#4a4f57", "#1f2227")}
        {rim("tk-brass", "#fff1b8", "#d4a94f", "#6b4a12")}
        <radialGradient id="tk-parch" cx="0.4" cy="0.35" r="0.75">
          <stop offset="0" stopColor="#f1e2bd" />
          <stop offset="0.6" stopColor="#dcc28c" />
          <stop offset="1" stopColor="#9c7442" />
        </radialGradient>
        <radialGradient id="tk-dread" cx="0.4" cy="0.35" r="0.75">
          <stop offset="0" stopColor="#9a5a44" />
          <stop offset="0.6" stopColor="#5c2a1e" />
          <stop offset="1" stopColor="#2a100a" />
        </radialGradient>
        <radialGradient id="tk-night" cx="0.4" cy="0.35" r="0.75">
          <stop offset="0" stopColor="#5a6f8f" />
          <stop offset="0.65" stopColor="#2c3a52" />
          <stop offset="1" stopColor="#141c2a" />
        </radialGradient>
        {/* Halo claro detrás del dibujo de los monstruos: se lee sobre el fondo oscuro. */}
        <radialGradient id="tk-halo">
          <stop offset="0" stopColor="#ffd9b0" stopOpacity="0.45" />
          <stop offset="1" stopColor="#ffd9b0" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="tk-gloss" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="white" stopOpacity="0.55" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </linearGradient>
        {(Object.keys(PAINT) as Paint[]).map((p) => (
          <linearGradient
            key={p}
            id={`tk-p-${p}`}
            x1="0.15"
            y1="0"
            x2="0.85"
            y2="1"
          >
            <stop offset="0" stopColor={PAINT[p][0]} />
            <stop offset="0.45" stopColor={PAINT[p][1]} />
            <stop offset="1" stopColor={PAINT[p][2]} />
          </linearGradient>
        ))}
      </defs>
    </svg>
  );
}

// Cuatro remaches gordos en las diagonales: ocho pequeños no se veían a 30 px.
const RIVETS = Array.from({ length: 4 }, (_, k) => {
  const a = (k * Math.PI) / 2 + Math.PI / 4;
  return { x: 50 + Math.cos(a) * 44, y: 50 + Math.sin(a) * 44 };
});

/** El dibujo con relleno pintado y contorno de tinta, sin el aro. */
export function PaintedIcon({
  Icon,
  paint,
  size = 100,
  x = 0,
  y = 0,
  ink = "#24150a",
  line = 22,
}: {
  Icon: IconType;
  paint: Paint;
  size?: number;
  x?: number;
  y?: number;
  ink?: string;
  /** Grosor del contorno, en unidades del icono (512 de lado). */
  line?: number;
}) {
  return (
    <Icon
      size={String(size)}
      x={x}
      y={y}
      style={{
        fill: `url(#tk-p-${paint})`,
        stroke: ink,
        strokeWidth: line,
        strokeLinejoin: "round",
        paintOrder: "stroke",
      }}
    />
  );
}

/** Ficha completa: llena la caja que la contiene. */
export function Medallion({
  Icon,
  paint,
  frame,
  dim = false,
  className = "",
}: {
  Icon: IconType;
  paint: Paint;
  frame: Frame;
  dim?: boolean;
  className?: string;
}) {
  const f = FRAME[frame];
  const ink = frame === "wood" ? "#2b1608" : "#05070b";
  return (
    <svg
      viewBox="0 0 100 100"
      aria-hidden
      className={`pointer-events-none overflow-visible ${className}`}
    >
      {/* Sombra arrojada sobre el suelo. */}
      <ellipse cx="51" cy="56" rx="48" ry="46" fill="rgba(0,0,0,0.55)" />
      {/* Aro tallado con su filo claro y su filo oscuro. */}
      <circle
        cx="50"
        cy="50"
        r="48"
        fill={f.rim}
        stroke="#120a04"
        strokeWidth="3.5"
      />
      {/* Veta de la madera, o marcas del martillo en el metal. */}
      <circle
        cx="50"
        cy="50"
        r="42.5"
        fill="none"
        stroke="#2a1608"
        strokeOpacity="0.7"
        strokeWidth="3.2"
        strokeDasharray="7 3 2 4"
      />
      {/* Muescas talladas por el filo. */}
      <circle
        cx="50"
        cy="50"
        r="46"
        fill="none"
        stroke="#2a1608"
        strokeOpacity="0.55"
        strokeWidth="4"
        strokeDasharray="1.2 4.6"
      />
      {/* Luz sólo arriba a la izquierda: un aro blanco entero parecía metal. */}
      <path
        d="M9 38 A43 43 0 0 1 62 8.5"
        fill="none"
        stroke="white"
        strokeOpacity="0.3"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {RIVETS.map((r, k) => (
        <circle
          key={k}
          cx={r.x}
          cy={r.y}
          r="3.8"
          fill={f.rivet}
          stroke="#120a04"
          strokeWidth="1"
        />
      ))}
      {RIVETS.map((r, k) => (
        <circle
          key={`b${k}`}
          cx={r.x - 1}
          cy={r.y - 1}
          r="1.2"
          fill="white"
          opacity="0.6"
        />
      ))}
      {/* Filete de color entre el aro y el fondo. */}
      <circle
        cx="50"
        cy="50"
        r="37"
        fill={f.band}
        stroke="#120a04"
        strokeWidth="1.5"
      />
      <circle cx="50" cy="50" r="33" fill={f.field} />
      {/* Bisel: el fondo queda hundido bajo el filete. */}
      <circle
        cx="50"
        cy="50"
        r="38.5"
        fill="none"
        stroke="black"
        strokeOpacity="0.5"
        strokeWidth="2"
      />
      {frame === "iron" && (
        <circle cx="50" cy="50" r="26" fill="url(#tk-halo)" />
      )}
      {/* Sombra interior: el fondo queda hundido bajo el aro. */}
      <circle
        cx="50"
        cy="50"
        r="31.5"
        fill="none"
        stroke="black"
        strokeOpacity="0.28"
        strokeWidth="3"
      />
      <PaintedIcon
        Icon={Icon}
        paint={paint}
        size={58}
        x={21}
        y={21}
        ink={ink}
        line={44}
      />
      {/* Brillo de barniz arriba. */}
      <ellipse
        cx="46"
        cy="22"
        rx="20"
        ry="7"
        fill="url(#tk-gloss)"
        opacity="0.3"
      />
      {/* Fuera de la luz: un velo oscuro, más barato que un filtro CSS. Los
          monstruos se apagan menos, que hay que verlos venir. */}
      {dim && (
        <circle
          cx="50"
          cy="50"
          r="49.5"
          fill="black"
          opacity={frame === "iron" ? 0.15 : 0.3}
        />
      )}
    </svg>
  );
}

/**
 * Barra con remate de metal a los lados y brillo de cristal, para vida,
 * experiencia y metas.
 */
export function OrnateBar({
  value,
  tone,
  className = "",
  label,
}: {
  /** De 0 a 1. */
  value: number;
  tone: "xp" | "gold" | "hp";
  className?: string;
  label?: string;
}) {
  const fill = {
    xp: "from-[#fde68a] via-[#f59e0b] to-[#92400e]",
    gold: "from-[#fef08a] via-[#eab308] to-[#854d0e]",
    hp: "from-[#fca5a5] via-[#dc2626] to-[#7f1d1d]",
  }[tone];
  return (
    <span
      role={label ? "meter" : undefined}
      aria-label={label}
      aria-valuenow={
        label ? Math.round(Math.min(1, Math.max(0, value)) * 100) : undefined
      }
      aria-valuemin={label ? 0 : undefined}
      aria-valuemax={label ? 100 : undefined}
      className={`relative flex h-3 items-center ${className}`}
    >
      {/* Remates: rombos de latón a cada lado. */}
      <span className="absolute -left-1.5 z-10 size-3 rotate-45 rounded-[2px] bg-linear-to-br from-[#f7e3a1] to-[#8a6a2a] ring-1 ring-black/70" />
      <span className="absolute -right-1.5 z-10 size-3 rotate-45 rounded-[2px] bg-linear-to-br from-[#f7e3a1] to-[#8a6a2a] ring-1 ring-black/70" />
      <span className="relative mx-1 h-full flex-1 overflow-hidden rounded-[3px] bg-[#1a120b] shadow-[inset_0_1px_3px_rgba(0,0,0,0.9)] ring-1 ring-[#8a6a2a]/80">
        {/* Muescas cada cuarto: es un medidor, no un control para arrastrar. */}
        <span className="pointer-events-none absolute inset-0 z-[1] bg-[repeating-linear-gradient(90deg,transparent_0_calc(25%-1px),rgba(247,227,161,0.28)_calc(25%-1px)_25%)]" />
        <span
          className={`block h-full rounded-r-[2px] bg-linear-to-b ${fill} shadow-[2px_0_4px_rgba(255,236,170,0.6)] transition-all duration-500`}
          style={{ width: `${Math.max(0, Math.min(1, value)) * 100}%` }}
        />
        <span className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-white/20" />
      </span>
    </span>
  );
}

/** Panel de madera oscura con esquinas de latón. */
export function WoodPanel({
  className = "",
  inner = "",
  big = false,
  children,
}: {
  className?: string;
  /** Clases del hueco interior. */
  inner?: string;
  /** Marco grueso con esquinas grandes, para el tablero. */
  big?: boolean;
  children: React.ReactNode;
}) {
  const esquina = `pointer-events-none absolute z-20 drop-shadow-[0_1px_0_rgba(0,0,0,0.8)] ${big ? "size-5" : "size-4"}`;
  return (
    <div
      className={[
        big ? "relative rounded-2xl p-[5px]" : "relative rounded-xl p-[3px]",
        "bg-linear-to-b from-[#8a5a2e] via-[#5a3517] to-[#2e1a0a]",
        "shadow-[0_10px_24px_-12px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.25)]",
        className,
      ].join(" ")}
    >
      <div
        className={`relative h-full ${big ? "rounded-[12px]" : "rounded-[9px]"} bg-[#1d140d] shadow-[inset_0_2px_8px_rgba(0,0,0,0.8)] ring-1 ring-black/60 ${inner}`}
        style={{
          backgroundImage:
            "url('/noise.svg'), radial-gradient(ellipse at 30% 0%, rgba(214,169,79,0.14), transparent 70%)",
          backgroundSize: "160px 160px, 100% 100%",
        }}
      >
        {children}
      </div>
      {(
        [
          ["top-0 left-0", ""],
          ["top-0 right-0", "scale(-1,1)"],
          ["bottom-0 left-0", "scale(1,-1)"],
          ["right-0 bottom-0", "scale(-1,-1)"],
        ] as const
      ).map(([sitio, giro]) => (
        <Esquina key={sitio} className={`${esquina} ${sitio}`} giro={giro} />
      ))}
    </div>
  );
}

/** Icono suelto con la misma pintura, para usar en línea con el texto. */
export function PaintedGlyph({
  Icon,
  paint,
  className = "size-[1.1em]",
}: {
  Icon: IconType;
  paint: Paint;
  className?: string;
}) {
  return (
    <svg
      viewBox="-4 -4 108 108"
      aria-hidden
      className={`inline-block shrink-0 overflow-visible drop-shadow-[0_1px_1px_rgba(0,0,0,0.7)] ${className}`}
    >
      <PaintedIcon Icon={Icon} paint={paint} ink="#140a04" line={30} />
    </svg>
  );
}

/** Cantonera de latón: escuadra con voluta y un remache. */
function Esquina({ className, giro }: { className: string; giro: string }) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden className={className}>
      <g
        transform={
          giro ? `translate(10 10) ${giro} translate(-10 -10)` : undefined
        }
      >
        <path
          d="M2 19 V7 Q2 2 7 2 H19"
          fill="none"
          stroke="#d4a94f"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <path
          d="M6.5 15 Q6.5 6.5 15 6.5"
          fill="none"
          stroke="#b8893a"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
        <path
          d="M15 6.5 q2 0 2 2"
          fill="none"
          stroke="#b8893a"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
        <circle
          cx="5.6"
          cy="5.6"
          r="2"
          fill="#f7e3a1"
          stroke="#3a2610"
          strokeWidth="0.8"
        />
      </g>
    </svg>
  );
}
