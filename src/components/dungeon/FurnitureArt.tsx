import type { CSSProperties } from "react";
import type { FurnitureKind } from "@/lib/games/dungeon/rules";

/**
 * Muebles dibujados a mano, todos vistos desde arriba y con la misma paleta,
 * para que se lean como mobiliario de la mazmorra y no como iconos sueltos.
 * Cada uno ocupa 2×2 casillas (20×20 unidades). Los que van contra la pared
 * tienen la pared arriba (y = 0); el gemelo de la sala simétrica se gira.
 */

const WOOD_D = "#4a2f1b";
const WOOD = "#6e4a2c";
const WOOD_L = "#8d6239";
const STONE_D = "#55595f";
const STONE = "#7d8289";
const STONE_L = "#a6abb2";
const CLOTH = "#7b2335";
const GOLD = "#c9a24a";
const LINE = "#1c140d";

function Table() {
  return (
    <g>
      {[
        [10, 2.4],
        [10, 17.6],
        [2, 10],
        [18, 10],
      ].map(([x, y]) => (
        <circle
          key={`${x}-${y}`}
          cx={x}
          cy={y}
          r="1.5"
          fill={WOOD_D}
          stroke={LINE}
          strokeWidth="0.3"
        />
      ))}
      <rect
        x="3.6"
        y="5"
        width="12.8"
        height="10"
        rx="0.8"
        fill={WOOD}
        stroke={LINE}
        strokeWidth="0.4"
      />
      {[7.5, 10, 12.5].map((y) => (
        <line
          key={y}
          x1="3.8"
          y1={y}
          x2="16.2"
          y2={y}
          stroke={WOOD_D}
          strokeWidth="0.3"
        />
      ))}
      {/* Lo que hay encima: un plato y una vela. */}
      <circle
        cx="8"
        cy="9"
        r="1.6"
        fill="#cfc9bd"
        stroke={LINE}
        strokeWidth="0.2"
      />
      <circle cx="12.6" cy="11.2" r="0.8" fill="#f3e6b0" />
      <circle cx="12.6" cy="11.2" r="2.2" fill="#fbbf24" opacity="0.18" />
    </g>
  );
}

function Bookshelf() {
  const books = [
    [1.6, 1.3, "#7b2335"],
    [3, 1.1, "#2f4f7a"],
    [4.2, 1.5, "#4d6b2f"],
    [5.8, 1, GOLD],
    [7, 1.4, "#5b3a6e"],
    [8.6, 1.2, "#7b2335"],
    [10, 1.6, "#2f4f7a"],
    [11.8, 1, "#8a5a2b"],
    [13, 1.3, "#4d6b2f"],
    [14.5, 1.5, "#5b3a6e"],
    [16.2, 1.1, GOLD],
  ] as const;
  return (
    <g>
      <rect
        x="0.8"
        y="0.6"
        width="18.4"
        height="5.6"
        rx="0.4"
        fill={WOOD_D}
        stroke={LINE}
        strokeWidth="0.4"
      />
      {books.map(([x, w, c]) => (
        <rect
          key={x}
          x={x}
          y="1.3"
          width={w}
          height="4.2"
          fill={c}
          stroke={LINE}
          strokeWidth="0.15"
        />
      ))}
      {/* Un taburete para leer y libros por el suelo. */}
      <circle
        cx="10"
        cy="11.5"
        r="1.8"
        fill={WOOD}
        stroke={LINE}
        strokeWidth="0.3"
      />
      <rect
        x="13.5"
        y="13.5"
        width="2.6"
        height="1.8"
        rx="0.2"
        fill="#2f4f7a"
        stroke={LINE}
        strokeWidth="0.15"
        transform="rotate(-18 14.8 14.4)"
      />
    </g>
  );
}

function Coffin() {
  return (
    <g>
      <path
        d="M10,1.2 L14.6,4.4 L13.4,18.8 L6.6,18.8 L5.4,4.4 Z"
        fill={WOOD_D}
        stroke={LINE}
        strokeWidth="0.45"
      />
      <path d="M10,2.4 L13.5,4.9 L12.5,17.8 L7.5,17.8 L6.5,4.9 Z" fill={WOOD} />
      <line x1="10" y1="6" x2="10" y2="14" stroke={GOLD} strokeWidth="0.7" />
      <line x1="8" y1="8.4" x2="12" y2="8.4" stroke={GOLD} strokeWidth="0.7" />
    </g>
  );
}

function Fireplace() {
  return (
    <g>
      {/* Resplandor del fuego sobre el suelo. */}
      <ellipse cx="10" cy="8" rx="8" ry="6" fill="#f97316" opacity="0.16" />
      <rect
        x="1.6"
        y="0.5"
        width="16.8"
        height="6.4"
        rx="0.4"
        fill={STONE}
        stroke={LINE}
        strokeWidth="0.4"
      />
      {[5.2, 9.4, 13.6].map((x) => (
        <line
          key={x}
          x1={x}
          y1="0.6"
          x2={x}
          y2="6.8"
          stroke={STONE_D}
          strokeWidth="0.3"
        />
      ))}
      <rect x="5.6" y="2.6" width="8.8" height="4.6" rx="0.6" fill="#1c1917" />
      <rect
        x="6.6"
        y="5.4"
        width="6.8"
        height="0.9"
        rx="0.4"
        fill={WOOD_D}
        transform="rotate(8 10 5.8)"
      />
      <ellipse cx="10" cy="4.9" rx="2.8" ry="1.6" fill="#f97316" />
      <ellipse cx="10" cy="5.1" rx="1.4" ry="0.9" fill="#fde68a" />
    </g>
  );
}

function Throne() {
  return (
    <g>
      {/* Tarima de piedra, alfombra hacia la puerta y el trono encima. */}
      <rect
        x="2.6"
        y="0.8"
        width="14.8"
        height="11.6"
        rx="0.6"
        fill={STONE_L}
        stroke={LINE}
        strokeWidth="0.35"
      />
      <rect
        x="3.4"
        y="1.6"
        width="13.2"
        height="10"
        rx="0.4"
        fill="none"
        stroke={STONE}
        strokeWidth="0.35"
      />
      <rect
        x="8"
        y="11.6"
        width="4"
        height="7.8"
        fill={CLOTH}
        stroke={LINE}
        strokeWidth="0.25"
      />
      <rect
        x="6"
        y="1.4"
        width="8"
        height="2.8"
        rx="0.4"
        fill={GOLD}
        stroke={LINE}
        strokeWidth="0.3"
      />
      <rect
        x="5.4"
        y="4.2"
        width="1.3"
        height="5.4"
        rx="0.3"
        fill={GOLD}
        stroke={LINE}
        strokeWidth="0.25"
      />
      <rect
        x="13.3"
        y="4.2"
        width="1.3"
        height="5.4"
        rx="0.3"
        fill={GOLD}
        stroke={LINE}
        strokeWidth="0.25"
      />
      <rect
        x="6.7"
        y="4.2"
        width="6.6"
        height="5.4"
        rx="0.5"
        fill={CLOTH}
        stroke={LINE}
        strokeWidth="0.3"
      />
    </g>
  );
}

function Bed() {
  return (
    <g>
      <rect
        x="4.2"
        y="0.8"
        width="11.6"
        height="16.4"
        rx="0.8"
        fill={WOOD_D}
        stroke={LINE}
        strokeWidth="0.4"
      />
      <rect x="5" y="1.6" width="10" height="14.8" rx="0.5" fill="#d8d2c4" />
      <rect
        x="6.4"
        y="2.3"
        width="7.2"
        height="3"
        rx="1.2"
        fill="#f2efe8"
        stroke="#b9b2a4"
        strokeWidth="0.2"
      />
      <rect x="5" y="7.6" width="10" height="8.8" rx="0.5" fill="#2f4f7a" />
      <line x1="5" y1="9" x2="15" y2="9" stroke="#4a6c99" strokeWidth="0.5" />
      {/* Mesilla con vela. */}
      <rect
        x="16.4"
        y="1.6"
        width="3"
        height="3"
        rx="0.3"
        fill={WOOD}
        stroke={LINE}
        strokeWidth="0.25"
      />
      <circle cx="17.9" cy="3.1" r="0.6" fill="#f3e6b0" />
    </g>
  );
}

function Desk() {
  return (
    <g>
      <circle
        cx="10"
        cy="15.4"
        r="2.1"
        fill={WOOD_D}
        stroke={LINE}
        strokeWidth="0.3"
      />
      <rect
        x="2"
        y="3.6"
        width="16"
        height="8"
        rx="0.6"
        fill={WOOD}
        stroke={LINE}
        strokeWidth="0.4"
      />
      <line
        x1="2.2"
        y1="7.6"
        x2="17.8"
        y2="7.6"
        stroke={WOOD_D}
        strokeWidth="0.3"
      />
      <rect
        x="5"
        y="5"
        width="3.2"
        height="4.2"
        fill="#ece4cf"
        stroke="#b9ae92"
        strokeWidth="0.15"
        transform="rotate(-8 6.6 7.1)"
      />
      <rect
        x="9.6"
        y="5.2"
        width="3.6"
        height="2.6"
        fill="#5b3a6e"
        stroke={LINE}
        strokeWidth="0.15"
      />
      <circle cx="15.4" cy="6" r="0.7" fill="#f3e6b0" />
      <circle cx="15.4" cy="6" r="2" fill="#fbbf24" opacity="0.18" />
    </g>
  );
}

function Anvil() {
  return (
    <g>
      {/* Tocón con sus anillos y el yunque encima; un barril al lado. */}
      <circle
        cx="8"
        cy="10"
        r="5.6"
        fill={WOOD}
        stroke={LINE}
        strokeWidth="0.4"
      />
      <circle
        cx="8"
        cy="10"
        r="3.8"
        fill="none"
        stroke={WOOD_D}
        strokeWidth="0.3"
      />
      <path
        d="M3.6,8.6 L12.4,8.6 L13.8,9.6 L12.4,11.4 L3.6,11.4 L4.6,10 Z"
        fill={STONE_D}
        stroke={LINE}
        strokeWidth="0.35"
      />
      <circle
        cx="15.6"
        cy="15.6"
        r="3"
        fill={WOOD_L}
        stroke={LINE}
        strokeWidth="0.35"
      />
      <circle
        cx="15.6"
        cy="15.6"
        r="2.2"
        fill="none"
        stroke={STONE_D}
        strokeWidth="0.4"
      />
    </g>
  );
}

function Tomb() {
  return (
    <g>
      <rect
        x="4.6"
        y="1.4"
        width="10.8"
        height="17.2"
        rx="0.8"
        fill={STONE}
        stroke={LINE}
        strokeWidth="0.45"
      />
      <rect x="5.6" y="2.4" width="8.8" height="15.2" rx="0.5" fill={STONE_L} />
      <line x1="10" y1="5" x2="10" y2="14" stroke={STONE_D} strokeWidth="0.8" />
      <line
        x1="7.4"
        y1="8"
        x2="12.6"
        y2="8"
        stroke={STONE_D}
        strokeWidth="0.8"
      />
    </g>
  );
}

function Fountain() {
  return (
    <g>
      <circle
        cx="10"
        cy="10"
        r="8.6"
        fill={STONE}
        stroke={LINE}
        strokeWidth="0.45"
      />
      <circle cx="10" cy="10" r="7" fill="#2f6f9e" />
      <circle
        cx="10"
        cy="10"
        r="5"
        fill="none"
        stroke="#7fb6dd"
        strokeWidth="0.3"
        opacity="0.7"
      />
      <circle
        cx="10"
        cy="10"
        r="3.4"
        fill="none"
        stroke="#7fb6dd"
        strokeWidth="0.3"
        opacity="0.5"
      />
      <circle
        cx="10"
        cy="10"
        r="1.8"
        fill={STONE_L}
        stroke={LINE}
        strokeWidth="0.3"
      />
    </g>
  );
}

function Rug() {
  return (
    <g>
      <rect x="1" y="1" width="18" height="18" rx="0.8" fill={CLOTH} />
      <rect
        x="2.2"
        y="2.2"
        width="15.6"
        height="15.6"
        fill="none"
        stroke={GOLD}
        strokeWidth="0.5"
        opacity="0.8"
      />
      <path
        d="M10,4.5 L15.5,10 L10,15.5 L4.5,10 Z"
        fill="none"
        stroke={GOLD}
        strokeWidth="0.45"
        opacity="0.7"
      />
      <path
        d="M10,7.5 L12.5,10 L10,12.5 L7.5,10 Z"
        fill={GOLD}
        opacity="0.35"
      />
    </g>
  );
}

const ART: Record<FurnitureKind, () => React.ReactElement> = {
  table: Table,
  bookshelf: Bookshelf,
  coffin: Coffin,
  fireplace: Fireplace,
  throne: Throne,
  bed: Bed,
  desk: Desk,
  anvil: Anvil,
  tomb: Tomb,
  fountain: Fountain,
  rug: Rug,
};

export default function FurnitureArt({
  kind,
  style,
}: {
  kind: FurnitureKind;
  style: CSSProperties;
}) {
  const Art = ART[kind];
  return (
    <svg
      viewBox="0 0 20 20"
      aria-hidden
      style={style}
      className={
        kind === "rug"
          ? "opacity-80"
          : "drop-shadow-[0_3px_3px_rgba(0,0,0,0.6)]"
      }
    >
      <Art />
    </svg>
  );
}
