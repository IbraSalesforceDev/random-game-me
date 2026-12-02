"use client";

import { useEffect, useRef, useState } from "react";
import type { IconType } from "react-icons";
import {
  GiBrokenPottery,
  GiBrokenSkull,
  GiCandles,
  GiCobweb,
  GiGrass,
  GiMushrooms,
  GiPlantRoots,
  GiStonePile,
  GiBroadsword,
  GiChest,
  GiCutDiamond,
  GiSpiderAlt,
  GiSwapBag,
  GiTroll,
  GiCheckedShield,
  GiGoblinHead,
  GiHealthPotion,
  GiHearts,
  GiBlackKnightHelm,
  GiLockedChest,
  GiMagicShield,
  GiOrcHead,
  GiRat,
  GiDeathSkull,
  GiCrestedHelmet,
  GiTorch,
  GiTwoCoins,
  GiVisoredHelm,
  GiWingfoot,
  GiWoodenDoor,
} from "react-icons/gi";
import FurnitureArt from "@/components/dungeon/FurnitureArt";
import Thinking from "@/components/Thinking";
import TurnBanner from "@/components/TurnBanner";
import type { DungeonView } from "@/lib/games/dungeon/module";
import {
  type Furniture,
  EXPLORE_GOAL,
  AJAR,
  defOf,
  DOOR,
  H,
  HASTE_STEPS,
  type Hero,
  levelFor,
  LEVELS,
  type Item,
  MONSTER,
  type MonsterKind,
  W,
  WALL,
  WARD_DEF,
  GEM_GOLD,
  STASH_GOLD,
  POTION_HEAL,
} from "@/lib/games/dungeon/rules";
import type { LastTurn } from "@/lib/games/dungeon/state";
import type { Side } from "@/lib/games/types";
import type { PlayerView } from "@/lib/server/games";
import { buttonClass } from "@/components/ui";

type Props = {
  view: PlayerView;
  game: DungeonView;
  onAct: (to: number) => Promise<void>;
  onWait: () => Promise<void>;
  thinking: boolean;
};

function buzz(pattern: number | number[]) {
  if (
    typeof navigator !== "undefined" &&
    typeof navigator.vibrate === "function"
  ) {
    navigator.vibrate(pattern);
  }
}

/**
 * Iconos de game-icons.net (CC BY 3.0), de aire tablero de mazmorras. Cada
 * cosa lleva su color para distinguirla de un vistazo en casillas pequeñas.
 */
type Glyph = { Icon: IconType; color: string };
/** Plural de cada monstruo, para «dos ratas te golpean». */
const PLURAL: Record<MonsterKind, string> = {
  rat: "ratas",
  spider: "arañas",
  goblin: "goblins",
  skeleton: "esqueletos",
  orc: "orcos",
  troll: "troles",
};
/** Nombre de cada cosa, para leerla en voz alta. */
const ITEM_NAME: Record<Item, string> = {
  gold: "oro",
  chest: "cofre del tesoro",
  potion: "poción",
  sword: "espada",
  shield: "escudo",
  haste: "botas",
  ward: "amuleto",
  gem: "gema",
  coffer: "cofre",
  stash: "alijo",
};
const ITEM: Record<Item, Glyph> = {
  gold: {
    Icon: GiTwoCoins,
    color: "text-amber-300 drop-shadow-[0_0_6px_rgba(252,211,77,0.55)]",
  },
  chest: { Icon: GiLockedChest, color: "text-amber-400" },
  potion: { Icon: GiHealthPotion, color: "text-pink-400" },
  sword: { Icon: GiBroadsword, color: "text-sky-300" },
  shield: { Icon: GiCheckedShield, color: "text-indigo-300" },
  haste: { Icon: GiWingfoot, color: "text-cyan-300" },
  ward: { Icon: GiMagicShield, color: "text-violet-300" },
  gem: {
    Icon: GiCutDiamond,
    color: "text-emerald-300 drop-shadow-[0_0_6px_rgba(110,231,183,0.6)]",
  },
  coffer: { Icon: GiChest, color: "text-amber-500" },
  stash: { Icon: GiSwapBag, color: "text-[#b07a45]" },
};
/**
 * Suelos: piedra clara en los pasillos y en cada sala un color y un dibujo
 * propios, como las losetas de un tablero de mazmorra. Tonos apagados para
 * que monstruos y objetos sigan mandando. Las salas simétricas comparten
 * suelo, así que los dos jugadores reconocen «la sala roja».
 */
const NOISE = "url('/noise.svg')";
const FLOOR: React.CSSProperties[] = [
  // Pasillo: losas de piedra clara.
  {
    backgroundColor: "#8b929c",
    backgroundImage: `${NOISE}, linear-gradient(135deg, rgba(255,255,255,0.12), rgba(0,0,0,0.12))`,
    backgroundSize: "160px 160px, 100% 100%",
  },
  // Sala del cofre: mosaico dorado, que es la sala importante.
  {
    backgroundColor: "#8a6a2c",
    backgroundImage: `repeating-conic-gradient(from 45deg, rgba(0,0,0,0.18) 0 25%, rgba(255,236,170,0.08) 0 50%), ${NOISE}`,
    backgroundSize: "50% 50%, 160px 160px",
  },
  // Terracota en damero.
  {
    backgroundColor: "#8c4b3e",
    backgroundImage: `repeating-conic-gradient(rgba(0,0,0,0.16) 0 25%, transparent 0 50%), ${NOISE}`,
    backgroundSize: "50% 50%, 160px 160px",
  },
  // Verde agua.
  {
    backgroundColor: "#4e7b78",
    backgroundImage: `linear-gradient(rgba(0,0,0,0.18) 1px, transparent 1px), ${NOISE}`,
    backgroundSize: "100% 50%, 160px 160px",
  },
  // Musgo agrietado.
  {
    backgroundColor: "#677a3a",
    backgroundImage: `${NOISE}, ${NOISE}, radial-gradient(circle at 70% 60%, rgba(0,0,0,0.18), transparent 60%)`,
    backgroundSize: "160px 160px, 90px 90px, 100% 100%",
  },
  // Ocre en ladrillo.
  {
    backgroundColor: "#957636",
    backgroundImage: `linear-gradient(rgba(0,0,0,0.22) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.18) 1px, transparent 1px), ${NOISE}`,
    backgroundSize: "100% 33.4%, 50% 100%, 160px 160px",
  },
  // Lila pizarra en damero.
  {
    backgroundColor: "#767a96",
    backgroundImage: `repeating-conic-gradient(rgba(255,255,255,0.1) 0 25%, transparent 0 50%), ${NOISE}`,
    backgroundSize: "50% 50%, 160px 160px",
  },
  // Óxido.
  {
    backgroundColor: "#7a5741",
    backgroundImage: `${NOISE}, linear-gradient(45deg, rgba(0,0,0,0.12) 25%, transparent 25% 75%, rgba(0,0,0,0.12) 75%)`,
    backgroundSize: "160px 160px, 50% 50%",
  },
];
/**
 * Pasillo: piedra algo más oscura que las salas para que éstas resalten, y
 * losas variadas (entera, partida en dos a lo largo o a lo ancho) según la
 * casilla, para que no parezca una plaza de baldosas iguales.
 */
const CORRIDOR: React.CSSProperties[] = [
  {
    backgroundColor: "#5c626b",
    backgroundImage: `${NOISE}`,
    backgroundSize: "160px 160px",
  },
  {
    backgroundColor: "#585e67",
    backgroundImage: `linear-gradient(rgba(0,0,0,0.22) 1px, transparent 1px), ${NOISE}`,
    backgroundSize: "100% 50%, 160px 160px",
    backgroundPosition: "0 50%, 0 0",
  },
  {
    backgroundColor: "#60666f",
    backgroundImage: `linear-gradient(90deg, rgba(0,0,0,0.22) 1px, transparent 1px), ${NOISE}`,
    backgroundSize: "50% 100%, 160px 160px",
    backgroundPosition: "50% 0, 0 0",
  },
];

/** Estilo del suelo de una casilla. */
function floorStyle(i: number, floor: number): React.CSSProperties {
  if (floor >= 0) return FLOOR[floorOf(floor)];
  const h = (Math.imul(i + 7, 0x9e3779b1) >>> 0) % 7;
  return CORRIDOR[h < 4 ? 0 : h < 6 ? 1 : 2];
}

/** Índice de suelo: el 0 es pasillo; las salas van del 1 en adelante. */
const floorOf = (floor: number) =>
  floor < 0 ? 0 : 1 + (floor % (FLOOR.length - 1));

/**
 * Muebles: madera cálida o piedra, grandes (dos casillas) y con sombra, para
 * que se lean como mobiliario y no como algo que se recoge. La alfombra no
 * lleva icono: es un rectángulo de tela con su cenefa.
 */

/** Trozo de mueble que cae en una casilla de la pantalla. */
function FurnitureSlice({
  piece,
  dx,
  dy,
  girado,
  lit,
}: {
  piece: Furniture;
  dx: number;
  dy: number;
  girado: boolean;
  lit: boolean;
}) {
  // Con el mapa girado la casilla cae al otro lado del mueble y el dibujo da
  // la vuelta; el gemelo de la sala simétrica ya viene girado.
  const sx = girado ? piece.w - 1 - dx : dx;
  const sy = girado ? piece.h - 1 - dy : dy;
  const vuelta = girado !== piece.flip;
  const caja: React.CSSProperties = {
    position: "absolute",
    width: `${piece.w * 100}%`,
    height: `${piece.h * 100}%`,
    left: `${-sx * 100}%`,
    top: `${-sy * 100}%`,
    transform: vuelta ? "rotate(180deg)" : undefined,
  };
  return (
    <span
      aria-hidden
      className={`pointer-events-none absolute inset-0 overflow-hidden ${lit ? "" : "opacity-55"}`}
    >
      <FurnitureArt kind={piece.kind} style={caja} />
    </span>
  );
}

/**
 * Adornos del suelo: sólo ambientación, no se recogen ni estorban. Salen de la
 * casilla misma, así que los dos jugadores ven lo mismo sin que el servidor
 * sepa nada, y sólo en lo descubierto. El peso es cuánto se repite cada uno.
 */
const DECOR: { Icon: IconType; weight: number }[] = [
  { Icon: GiBrokenSkull, weight: 4 },
  { Icon: GiCobweb, weight: 4 },
  { Icon: GiGrass, weight: 4 },
  { Icon: GiMushrooms, weight: 3 },
  { Icon: GiPlantRoots, weight: 2 },
  { Icon: GiStonePile, weight: 3 },
  { Icon: GiBrokenPottery, weight: 2 },
  { Icon: GiCandles, weight: 2 },
];
const DECOR_TOTAL = DECOR.reduce((n, d) => n + d.weight, 0);
/** Dónde va dentro de la casilla: un poco desplazado para que no parezca rejilla. */
const DECOR_SPOT = [
  "top-[8%] left-[8%]",
  "top-[8%] right-[8%]",
  "bottom-[8%] left-[8%]",
  "bottom-[8%] right-[8%]",
];

/** Adorno de una casilla, o nada (casi nueve de cada diez van limpias). */
function decorFor(i: number) {
  // Mezcla de enteros barata y estable: el mismo índice da siempre lo mismo.
  let h = Math.imul(i + 0x9e37, 0x85ebca6b) >>> 0;
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35) >>> 0;
  // `>>> 0` otra vez: el XOR devuelve con signo y un negativo colaba siempre.
  h = (h ^ (h >>> 16)) >>> 0;
  if (h % 100 >= 12) return null;
  let pick = (h >>> 8) % DECOR_TOTAL;
  const d = DECOR.find((x) => (pick -= x.weight) < 0)!;
  return {
    Icon: d.Icon,
    spot: DECOR_SPOT[(h >>> 4) % 4],
    flip: (h >>> 6) % 2 === 1,
  };
}

const BEAST: Record<MonsterKind, Glyph> = {
  rat: { Icon: GiRat, color: "text-amber-600" },
  spider: { Icon: GiSpiderAlt, color: "text-fuchsia-400" },
  goblin: { Icon: GiGoblinHead, color: "text-lime-400" },
  skeleton: { Icon: GiDeathSkull, color: "text-slate-200" },
  orc: { Icon: GiOrcHead, color: "text-orange-400" },
  troll: { Icon: GiTroll, color: "text-[#8fb3a3]" },
};
const YOU: Glyph = { Icon: GiVisoredHelm, color: "text-emerald-300" };
const RIVAL: Glyph = { Icon: GiBlackKnightHelm, color: "text-rose-300" };
const ALLY: Glyph = { Icon: GiCrestedHelmet, color: "text-sky-300" };
/** Aro del color de cada héroe: la ficha se reconoce aunque el icono sea pequeño. */
const TOKEN_RING: Record<"you" | "rival" | "ally", string> = {
  you: "ring-emerald-300 shadow-[0_0_10px_rgba(110,231,183,0.55)]",
  rival: "ring-rose-400 shadow-[0_0_10px_rgba(251,113,133,0.5)]",
  ally: "ring-sky-300 shadow-[0_0_10px_rgba(125,211,252,0.5)]",
};

/** Cuenta en una frase lo último que pasó, desde el punto de vista de quien mira. */
function relato(last: LastTurn, you: Side, coop: boolean): string {
  const mine = last.side === you;
  const partes: string[] = [];

  if (!mine && !coop) {
    if (last.hit?.what === "hero")
      return `El rival te ataca: −${last.hit.dmg} de vida`;
    return last.opened
      ? "Oyes abrirse una puerta: el rival anda cerca"
      : "Ves moverse al rival";
  }

  if (mine) {
    if (last.trap?.length)
      partes.push(
        `¡emboscada! salen ${last.trap.map((k) => MONSTER[k].name).join(" y ")}`,
      );
    else if (last.ambush)
      partes.push(`abres la puerta y te espera ${MONSTER[last.ambush].name}`);
    else if (last.opened) partes.push("abres una puerta");
    if (last.bumped) partes.push("te topas con el rival a oscuras");
    if (last.hit) {
      const quien =
        last.hit.what === "hero" ? "el rival" : MONSTER[last.hit.what].name;
      partes.push(
        last.hit.killed
          ? `acabas con ${quien}`
          : `golpeas a ${quien} (−${last.hit.dmg})`.replace("a el ", "al "),
      );
    }
    if (last.levelUp) {
      partes.push(
        `¡subes a nivel ${last.levelUp}! ${LEVELS[last.levelUp - 1].perk}`,
      );
    }
    if (last.drop)
      partes.push(
        last.drop === "potion"
          ? "suelta una poción"
          : last.drop === "gem"
            ? "suelta una gema"
            : "deja un cofre",
      );
    if (last.found === "gem") partes.push("¡una gema!");
    if (last.found === "stash") partes.push("encuentras un alijo");
    if (last.found === "coffer") partes.push("abres un cofre");
    if (last.gold) partes.push(`+${last.gold} de oro`);
    if (last.healed) partes.push(`+${last.healed} de vida`);
    if (last.sword) partes.push("espada: +1 de ataque");
    if (last.shield) partes.push("escudo: +1 de defensa");
    if (last.haste)
      partes.push(`botas: +${HASTE_STEPS} pasos durante 3 turnos`);
    if (last.ward)
      partes.push(`amuleto: +${WARD_DEF} de defensa durante 3 turnos`);
  } else {
    // El turno de tu compañero, contado en corto.
    if (last.trap?.length) {
      partes.push(
        `¡emboscada! a tu compañero le salen ${last.trap.map((k) => MONSTER[k].name).join(" y ")}`,
      );
    } else if (last.hit?.killed && last.hit.what !== "hero") {
      partes.push(`tu compañero acaba con ${MONSTER[last.hit.what].name}`);
    } else if (last.gold)
      partes.push(`tu compañero recoge ${last.gold} de oro`);
    else if (last.opened) partes.push("tu compañero abre una puerta");
  }

  if (coop) {
    // Los monstruos mueven al cerrar la ronda: quién ha pegado a quién,
    // con nombre, que «los monstruos te golpean» no decía de quién huir.
    const golpes = (who: Side) => {
      const de = (last.bites ?? []).filter((b) => b.who === who);
      const dmg = de.reduce((n, b) => n + b.dmg, 0);
      // «dos ratas», no «la rata», si pegan dos del mismo tipo.
      const cuenta = new Map<string, number>();
      for (const b of de) cuenta.set(b.kind, (cuenta.get(b.kind) ?? 0) + 1);
      const quienes = [...cuenta].map(([k, n]) =>
        n === 1
          ? MONSTER[k as MonsterKind].name
          : `${n} ${PLURAL[k as MonsterKind]}`,
      );
      return { dmg, quienes };
    };
    const ami = golpes(you);
    const alOtro = golpes(you === "host" ? "guest" : "host");
    if (ami.dmg) {
      const varios = ami.quienes.length > 1;
      const nombres = ami.quienes.join(" y ");
      partes.push(
        `${nombres} ${varios || /^\d/.test(nombres) ? "te golpean" : "te golpea"}: −${ami.dmg} de vida`,
      );
    }
    if (alOtro.dmg) {
      const varios = alOtro.quienes.length > 1;
      partes.push(
        `${alOtro.quienes.join(" y ")} ${varios || /^\d/.test(alOtro.quienes[0]) ? "golpean" : "golpea"} a tu compañero: −${alOtro.dmg}`,
      );
    }
  } else if (last.hurt) {
    partes.push(`te muerden: −${last.hurt} de vida`);
  }

  if (partes.length === 0) return "";
  const frase = partes.join(" · ");
  return frase[0].toUpperCase() + frase.slice(1);
}

function Stats({ title, hero }: { title: string; hero: Omit<Hero, "pos"> }) {
  const dato = "flex items-center gap-1";
  const nivel = levelFor(hero.xp);
  const siguiente = LEVELS[nivel];
  const base = LEVELS[nivel - 1].xp;
  return (
    <div className="flex flex-1 flex-col gap-0.5 rounded-2xl bg-white/[0.04] ring-1 ring-inset ring-white/[0.08] px-2.5 py-2">
      <span className="flex items-center justify-between text-[0.7rem] font-semibold uppercase tracking-wide text-foam/50">
        <span>
          {title}{" "}
          <span className="text-amber-300 normal-case">· nv {nivel}</span>
        </span>
        {/* Potenciadores activos, con los turnos que les quedan. */}
        <span className="flex gap-1.5 normal-case tabular-nums">
          {hero.haste > 0 && (
            <span className="flex items-center gap-0.5 text-cyan-300">
              <GiWingfoot /> {hero.haste}
            </span>
          )}
          {hero.ward > 0 && (
            <span className="flex items-center gap-0.5 text-violet-300">
              <GiMagicShield /> {hero.ward}
            </span>
          )}
        </span>
      </span>
      <span className="flex items-center justify-between text-sm font-bold tabular-nums">
        <span className={`${dato} ${hero.hp <= 4 ? "text-hit" : ""}`}>
          <GiHearts className="text-hit" /> {Math.max(0, hero.hp)}
        </span>
        <span className={dato}>
          <GiBroadsword className="text-sky-300" /> {hero.atk}
        </span>
        <span className={`${dato} ${hero.ward > 0 ? "text-violet-300" : ""}`}>
          <GiCheckedShield className="text-indigo-300" /> {defOf(hero)}
        </span>
        <span className={dato}>
          <GiTwoCoins className="text-yellow-400" /> {hero.gold}
        </span>
      </span>
      {/* Experiencia hacia el siguiente nivel; llena del todo en el último. */}
      <span className="mt-1 h-1 overflow-hidden rounded-full bg-white/10">
        <span
          className="block h-full rounded-full bg-amber-300 transition-all duration-500"
          style={{
            width: siguiente
              ? `${((hero.xp - base) * 100) / (siguiente.xp - base)}%`
              : "100%",
          }}
        />
      </span>
    </div>
  );
}

/**
 * Casillas que se ven a la vez. El mapa es más grande que la pantalla: se
 * enseña una ventana que sigue a tu héroe y se puede arrastrar para mirar.
 * Así las casillas tienen un tamaño cómodo para el dedo por grande que sea
 * la mazmorra.
 */
const VIEW_W = 11;
const VIEW_H = 10;

/** Colores de un borde: muro de piedra, puerta de madera, puerta ya abierta. */
/**
 * Cómo se pinta cada borde. `vertical` es un borde entre dos casillas de la
 * misma fila (el muro va de arriba abajo).
 *  - Muro: sillares con su junta de mortero, con luz en una cara y sombra.
 *  - Puerta: tablones de madera entre dos jambas de piedra.
 *  - Puerta abierta: sólo queda el quicio de madera.
 */
function edgeStyle(kind: number, vertical: boolean): React.CSSProperties {
  const largo = vertical ? "180deg" : "90deg";
  const ancho = vertical ? "90deg" : "180deg";
  const piedra = `repeating-linear-gradient(${largo}, #a8a29e 0 46%, #57534e 46% 50%), linear-gradient(${ancho}, rgba(255,255,255,0.28), rgba(0,0,0,0.3))`;
  if (kind === WALL)
    return {
      background: piedra,
      backgroundBlendMode: "multiply",
      boxShadow: "0 3px 5px rgba(0,0,0,0.6)",
    };
  if (kind === DOOR)
    return {
      background: `linear-gradient(${largo}, #a8a29e 0 14%, transparent 14% 86%, #a8a29e 86%), repeating-linear-gradient(${ancho}, #a8743a 0 2px, #6e4a2c 2px 3px)`,
      boxShadow: "0 0 0 1px rgba(28,20,13,0.85), 0 3px 5px rgba(0,0,0,0.6)",
    };
  return { background: "#6e4a2c", boxShadow: "0 0 0 1px rgba(28,20,13,0.85)" };
}

export default function Dungeon({
  view,
  game,
  onAct,
  onWait,
  thinking,
}: Props) {
  const [sending, setSending] = useState(false);
  const playable = view.yourTurn && view.status === "playing" && !sending;
  // En duelo cada uno ve su esquina abajo a la izquierda, así que el invitado
  // mira el mapa girado. En equipo salen juntos y lo ven igual.
  const girado = view.you === "guest" && !game.coop;

  const viewRef = useRef<HTMLDivElement>(null);
  const [cell, setCell] = useState(32);
  useEffect(() => {
    const el = viewRef.current;
    if (!el) return;
    const medir = () =>
      setCell(Math.max(20, Math.floor(el.clientWidth / VIEW_W)));
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // La cámara se centra en tu héroe cuando se mueve y al empezar tu turno.
  // Dependencias sueltas a propósito: con el objeto de la vista saltaría en
  // cada sondeo y no dejaría arrastrar el mapa para mirar.
  const yo = game.you.pos;
  const primera = useRef(true);
  useEffect(() => {
    const el = viewRef.current;
    if (!el) return;
    // La primera vez, de golpe: animada, durante un segundo se veía el
    // rincón opuesto del mapa, todo negro.
    const salto = primera.current ? "instant" : "smooth";
    primera.current = false;
    const x = girado ? W - 1 - (yo % W) : yo % W;
    const y = girado ? H - 1 - Math.floor(yo / W) : Math.floor(yo / W);
    el.scrollTo({
      left: x * cell - (el.clientWidth - cell) / 2,
      top: y * cell - (el.clientHeight - cell) / 2,
      behavior: salto,
    });
  }, [yo, cell, girado, view.yourTurn]);

  const hadTurn = useRef(view.yourTurn);
  useEffect(() => {
    if (view.yourTurn && !hadTurn.current) buzz(45);
    hadTurn.current = view.yourTurn;
  }, [view.yourTurn]);

  // Un golpe recibido se nota en la mano aunque estés mirando otra cosa.
  const hpRef = useRef(game.you.hp);
  useEffect(() => {
    if (game.you.hp < hpRef.current) buzz([70, 50, 70]);
    hpRef.current = game.you.hp;
  }, [game.you.hp]);

  const send = async (fn: () => Promise<void>) => {
    setSending(true);
    try {
      await fn();
    } finally {
      setSending(false);
    }
  };

  const orden = game.cells.map((_, i) => i);
  if (girado) orden.reverse();

  /** Dónde cae una casilla en pantalla, en porcentaje del tablero. */
  const lugar = (i: number) => {
    const x = girado ? W - 1 - (i % W) : i % W;
    const y = girado ? H - 1 - Math.floor(i / W) : Math.floor(i / W);
    return { left: `${(x * 100) / W}%`, top: `${(y * 100) / H}%` };
  };
  const tam = { width: `${100 / W}%`, height: `${100 / H}%` };

  // Qué trozo de qué mueble cae en cada casilla.
  const muebles = new Map<
    number,
    { piece: Furniture; dx: number; dy: number }
  >();
  for (const piece of game.furniture ?? []) {
    for (let dy = 0; dy < piece.h; dy++)
      for (let dx = 0; dx < piece.w; dx++)
        muebles.set(piece.cell + dy * W + dx, { piece, dx, dy });
  }

  const last = game.last;
  const coop = game.coop;
  const texto = last ? relato(last, view.you, coop) : "";
  const malo = Boolean(
    last &&
    (last.trap?.length ||
      (coop
        ? last.bites?.some((b) => b.who === view.you)
        : last.side !== view.you
          ? last.hit?.what === "hero"
          : last.hurt > 0)),
  );
  // Los dos mensajes anteriores al actual, para no perderse lo que pasó.
  const claveTexto = `${last?.side}-${game.turnsLeft}-${game.you.hp}-${game.you.gold}-${game.rival.hp}`;
  const [historial, setHistorial] = useState<{ k: string; t: string }[]>([]);
  const previo = useRef<{ k: string; t: string } | null>(null);
  useEffect(() => {
    if (!texto) return;
    const antes = previo.current;
    if (antes && antes.k !== claveTexto) {
      // Sin repetir: «te muerden −1» dos veces seguidas parecía un fallo.
      setHistorial((h) =>
        antes.t === texto || h[0]?.t === antes.t
          ? h
          : [antes, ...h].slice(0, 2),
      );
    }
    previo.current = { k: claveTexto, t: texto };
    // `claveTexto` cambia con cada turno: es la señal de mensaje nuevo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [claveTexto]);
  const OTRO = coop ? ALLY : RIVAL;
  const oroEquipo = game.you.gold + game.rival.gold;

  return (
    <div className="flex flex-col gap-3">
      <TurnBanner yourTurn={view.yourTurn}>
        {view.yourTurn ? (
          <>
            <YOU.Icon className={`size-5 shrink-0 ${YOU.color}`} aria-hidden />
            {game.explore
              ? `Tu turno · ${Math.floor(game.explored * 100)} % descubierto`
              : `Tu turno · te quedan ${game.turnsLeft}`}
          </>
        ) : (
          <>
            {coop ? "Turno de tu compañero" : "Turno del rival"}
            <Thinking active={thinking} />
          </>
        )}
      </TurnBanner>

      <div className="flex gap-2">
        <Stats title="Tú" hero={game.you} />
        <Stats title={coop ? "Compañero" : "Rival"} hero={game.rival} />
      </div>

      {game.explore && (
        <div className="-mt-1 flex items-center gap-2.5 px-1">
          <GiTorch className="shrink-0 text-base text-amber-300" />
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full min-w-1.5 rounded-full bg-amber-300 transition-all duration-500"
              style={{
                width: `${Math.min(100, (game.explored * 100) / EXPLORE_GOAL)}%`,
              }}
            />
          </div>
          <span className="shrink-0 text-sm font-bold tabular-nums">
            {Math.floor(game.explored * 100)} %
            <span className="font-medium text-foam/50">
              {" "}
              · meta {Math.round(EXPLORE_GOAL * 100)} %
            </span>
          </span>
        </div>
      )}

      {coop && !game.explore && (
        <div className="-mt-1 flex items-center gap-2.5 px-1">
          <GiTwoCoins className="shrink-0 text-base text-yellow-400" />
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-yellow-400 transition-all duration-500"
              style={{
                width: `${Math.min(100, (oroEquipo * 100) / game.goal)}%`,
              }}
            />
          </div>
          <span className="shrink-0 text-sm font-bold tabular-nums">
            {oroEquipo}/{game.goal}
          </span>
        </div>
      )}

      {texto && (
        <p
          key={claveTexto}
          className={[
            "flex items-center justify-center gap-2 rounded-2xl px-3 py-2.5 text-center text-sm font-medium",
            // Mismo lenguaje que el resto de avisos: tintado con borde. El
            // golpe además se sacude, que es lo que lo hace notar.
            malo
              ? "animate-alert-hit bg-hit/15 text-red-100 ring-1 ring-inset ring-hit/60"
              : "animate-alert bg-water/[0.18] text-foam ring-1 ring-inset ring-water/70",
          ].join(" ")}
        >
          {malo && <GiHearts className="shrink-0 text-hit" aria-hidden />}
          {texto}
        </p>
      )}
      {/* Lo anterior, en pequeño: el turno del compañero tapaba al instante
          lo que te acababa de pasar a ti. */}
      {/* Alto fijo de dos líneas, haya historial o no: si no, el tablero
          saltaba arriba y abajo en cada turno. */}
      <div className="-mt-1 flex h-9 flex-col justify-start gap-0.5 overflow-hidden px-2 text-center text-xs leading-tight text-foam/45">
        {historial.map((h) => (
          <p key={h.k} className="truncate">
            {h.t}
          </p>
        ))}
      </div>

      {/* La viñeta va encima de la cámara y no se desplaza con el mapa: oscurece
          los bordes como si la antorcha no llegara hasta allí. */}
      <div className="relative -mx-2.5">
        <div
          ref={viewRef}
          data-camara
          className="overflow-auto overscroll-contain rounded-2xl border border-white/15 bg-ink shadow-[0_24px_48px_-24px_rgba(0,0,0,0.9)] select-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          style={{ height: cell * (coop ? VIEW_H - 1 : VIEW_H) + 6 }}
        >
          {/* Recortado: el resplandor de la antorcha se sale del tablero y, si no,
           alarga la zona desplazable más allá del mapa. */}
          <div
            // Grano de roca sobre todo el mapa: lo no descubierto se lee como
            // piedra a oscuras, sin la rejilla que lo hacía parecer una tabla.
            className="relative overflow-hidden"
            style={{
              backgroundImage:
                "url('/noise.svg'), linear-gradient(rgba(255,255,255,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.055) 1px, transparent 1px)",
              backgroundSize: `160px 160px, ${cell * 2}px ${Math.round(cell * 1.5)}px, ${cell * 3}px ${Math.round(cell * 1.5)}px`,
              width: W * cell,
              height: H * cell,
            }}
          >
            <div
              className="grid"
              style={{ gridTemplateColumns: `repeat(${W}, ${cell}px)` }}
            >
              {orden.map((i) => {
                const cell = game.cells[i];
                const paso = playable && i in game.reach && i !== game.you.pos;
                const blanco = playable && i in game.targets;
                // Una casilla sin ver a la que sí se llega es lo de detrás de una puerta.
                const umbral = paso && !cell.known;
                const dibujo: Glyph | null = cell.monster
                  ? BEAST[cell.monster.kind]
                  : cell.item
                    ? ITEM[cell.item]
                    : null;

                // Cada casilla pinta su borde derecho y el de abajo. Con el mapa
                // girado, esos mismos bordes caen a la izquierda y arriba.
                const este = i % W < W - 1 ? game.east[i] : 0;
                const sur = i + W < game.cells.length ? game.south[i] : 0;

                return (
                  <button
                    key={i}
                    type="button"
                    disabled={!paso && !blanco}
                    onClick={() => send(() => onAct(i))}
                    aria-label={`Casilla ${i}${
                      cell.monster
                        ? `: ${MONSTER[cell.monster.kind].name}`
                        : cell.item
                          ? `: ${ITEM_NAME[cell.item]}`
                          : ""
                    }`}
                    data-k={cell.known ? "floor" : "unknown"}
                    className={[
                      "relative grid aspect-square place-items-center transition-colors duration-300",
                      // Juntas de baldosa, sólo en lo que se conoce.
                      cell.known
                        ? "shadow-[inset_0_0_0_0.5px_rgba(0,0,0,0.5)]"
                        : "",
                    ].join(" ")}
                    style={cell.known ? floorStyle(i, cell.floor) : undefined}
                  >
                    {/* Fuera de tu luz el suelo se apaga, sea de la sala que sea. */}
                    {cell.known && !cell.lit && (
                      <span className="pointer-events-none absolute inset-0 bg-ink/45" />
                    )}
                    {cell.known && muebles.has(i) && (
                      <FurnitureSlice
                        {...muebles.get(i)!}
                        girado={girado}
                        lit={cell.lit}
                      />
                    )}
                    {/* Adorno: pequeño, sin color y medio transparente, para
                        que nunca se confunda con algo que se puede coger. */}
                    {cell.known &&
                      !dibujo &&
                      !muebles.has(i) &&
                      i !== game.you.pos &&
                      i !== game.rival.pos &&
                      (() => {
                        const deco = decorFor(i);
                        return (
                          deco && (
                            <deco.Icon
                              aria-hidden
                              className={[
                                "pointer-events-none absolute size-[40%] text-stone-300",
                                deco.spot,
                                deco.flip ? "-scale-x-100" : "",
                                cell.lit ? "opacity-[0.16]" : "opacity-[0.08]",
                              ].join(" ")}
                            />
                          )
                        );
                      })()}
                    {/* Peana: un disco oscuro con sombra separa la ficha del
                        suelo dibujado, sea del color que sea. */}
                    {dibujo && (
                      <span
                        className={[
                          "pointer-events-none absolute inset-[9%] rounded-full bg-black/40 shadow-[0_2px_4px_rgba(0,0,0,0.5)]",
                          // Los monstruos llevan aro rojo: peligro a la vista.
                          cell.monster ? "ring-1 ring-red-400/70" : "",
                        ].join(" ")}
                      />
                    )}
                    {dibujo && (
                      <dibujo.Icon
                        className={[
                          "relative size-[72%] drop-shadow-[0_1px_1px_rgba(0,0,0,0.8)]",
                          dibujo.color,
                          cell.lit ? "" : "opacity-70",
                        ].join(" ")}
                      />
                    )}
                    {cell.monster && (
                      <span className="absolute right-[3px] bottom-[3px] rounded-[3px] bg-stone-950/90 px-[2px] text-[0.5rem] leading-tight font-bold text-foam tabular-nums">
                        {cell.monster.hp}
                      </span>
                    )}
                    {umbral && (
                      <GiWoodenDoor className="size-[70%] text-amber-400" />
                    )}
                    {/* Un solo marcador: el blanco manda sobre el paso. */}
                    {(blanco || paso) && (
                      <span
                        className={[
                          "pointer-events-none absolute inset-[1px] rounded-[2px] border",
                          blanco
                            ? "border-2 border-hit"
                            : umbral
                              ? "border-amber-400/80"
                              : "border-emerald-300/45 bg-emerald-300/10",
                        ].join(" ")}
                      />
                    )}
                    {este > 0 && (
                      <span
                        data-edge={este}
                        className={[
                          "pointer-events-none absolute top-0 z-10 w-[7px]",
                          girado ? "-left-[3.5px]" : "-right-[3.5px]",
                          // Una puerta abierta deja sólo el quicio. Una única clase
                          // de alto: dos se pisarían según el orden del CSS.
                          este === AJAR ? "h-1/4" : "h-full",
                        ].join(" ")}
                        style={edgeStyle(este, true)}
                      />
                    )}
                    {sur > 0 && (
                      <span
                        data-edge={sur}
                        className={[
                          "pointer-events-none absolute left-0 z-10 h-[7px]",
                          girado ? "-top-[3.5px]" : "-bottom-[3.5px]",
                          sur === AJAR ? "w-1/4" : "w-full",
                        ].join(" ")}
                        style={edgeStyle(sur, false)}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Los héroes van en una capa aparte para que se deslicen de una
            casilla a otra en vez de saltar. La luz de tu antorcha va con el tuyo. */}
            <div className="pointer-events-none absolute inset-0">
              <div
                className="absolute transition-all duration-500 ease-out"
                style={{ ...lugar(game.you.pos), ...tam }}
              >
                <div className="absolute top-1/2 left-1/2 size-[700%] -translate-1/2 rounded-full bg-[radial-gradient(circle,rgba(251,191,36,0.34)_0%,rgba(251,146,60,0.12)_42%,transparent_68%)]" />
                <span
                  aria-label="tú"
                  className={`absolute inset-[6%] grid place-items-center rounded-full bg-ink/85 ring-2 ${TOKEN_RING.you}`}
                >
                  <YOU.Icon
                    className={`size-[78%] drop-shadow-[0_1px_1px_rgba(0,0,0,0.8)] ${YOU.color}`}
                  />
                </span>
                {last?.side === view.you && (
                  <span
                    key={game.turnsLeft}
                    className="animate-last-move absolute inset-0 rounded-[2px] border-2 border-foam"
                  />
                )}
              </div>
              {game.rival.pos !== null && (
                <div
                  className="absolute transition-all duration-500 ease-out"
                  style={{ ...lugar(game.rival.pos), ...tam }}
                >
                  <span
                    aria-label={coop ? "compañero" : "rival"}
                    className={`absolute inset-[6%] grid place-items-center rounded-full bg-ink/85 ring-2 ${TOKEN_RING[coop ? "ally" : "rival"]}`}
                  >
                    <OTRO.Icon
                      className={`size-[78%] drop-shadow-[0_1px_1px_rgba(0,0,0,0.8)] ${OTRO.color}`}
                    />
                  </span>
                  {last && last.side !== view.you && (
                    <span
                      key={`r-${game.turnsLeft}-${game.rival.pos}`}
                      className="animate-last-move absolute inset-0 rounded-[2px] border-2 border-foam"
                    />
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="pointer-events-none absolute inset-0 rounded-2xl shadow-[inset_0_0_36px_rgba(5,9,19,0.75)]" />
      </div>

      {playable && (
        <div className="flex items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-foam/70">
            <span className="flex items-center gap-1.5">
              <span className="size-3 rounded-[3px] border border-emerald-300/70 bg-emerald-300/15" />{" "}
              Ir
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-3 rounded-[3px] border border-amber-400/90" />{" "}
              Puerta
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-3 rounded-[3px] border-2 border-hit" />{" "}
              Cargar
            </span>
          </div>
          <button
            type="button"
            onClick={() => send(onWait)}
            className={buttonClass("secondary", "sm", "shrink-0")}
          >
            Esperar
          </button>
        </div>
      )}

      {/* Bestiario: con cuatro monstruos ya no se recuerdan de memoria. */}
      <div className="grid grid-cols-3 gap-1.5 text-[0.7rem] text-foam/60">
        {(Object.keys(BEAST) as MonsterKind[]).map((kind) => {
          const { Icon, color } = BEAST[kind];
          return (
            <span
              key={kind}
              className="flex flex-col items-center gap-0.5 rounded-xl bg-white/[0.04] px-1 py-1.5 tabular-nums ring-1 ring-inset ring-white/[0.06]"
            >
              <span className="flex items-center gap-1">
                <Icon className={`size-5 ${color}`} />
                {/* El nombre sin artículo: «el goblin» → «Goblin». */}
                <span className="font-semibold text-foam/80 capitalize">
                  {MONSTER[kind].name.split(" ").pop()}
                </span>
              </span>
              <span className="flex items-center gap-1">
                <GiHearts className="text-hit/80" />
                {MONSTER[kind].hp}
                <GiBroadsword className="text-sky-300/80" />
                {MONSTER[kind].atk}
              </span>
            </span>
          );
        })}
      </div>

      <details className="group rounded-2xl bg-white/[0.04] px-4 py-3 ring-1 ring-inset ring-white/[0.08]">
        <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-semibold text-foam/80 [&::-webkit-details-marker]:hidden">
          Cómo se juega
          <span className="text-foam/50 transition group-open:rotate-180">
            ▾
          </span>
        </summary>
        <p className="mt-2 text-xs leading-relaxed text-foam/65">
          Arrastra el mapa para mirar.{" "}
          <GiWingfoot className="inline text-cyan-300" /> botas: +{HASTE_STEPS}{" "}
          pasos · <GiMagicShield className="inline text-violet-300" /> amuleto:
          +{WARD_DEF} defensa (3 turnos cada uno). Matar da experiencia
          {game.explore ? " (y aquí también el oro: 1 por cada 3)" : ""}:{" "}
          {LEVELS.slice(1)
            .map((l, k) => `nivel ${k + 2}, ${l.perk}`)
            .join("; ")}
          . Tesoros: <GiTwoCoins className="inline text-amber-300" /> moneda 1
          de oro, <GiCutDiamond className="inline text-emerald-300" /> gema{" "}
          {GEM_GOLD}, <GiSwapBag className="inline text-[#b07a45]" /> alijo{" "}
          {STASH_GOLD}, <GiChest className="inline text-amber-500" /> cofre
          (oro, curación o amuleto),{" "}
          <GiHealthPotion className="inline text-pink-400" /> poción +
          {POTION_HEAL} de vida. Algunas salas esconden una emboscada, y
          esqueletos, orcos y troles sueltan botín al caer.
          {coop
            ? " Estos tres guardan su sala y no salen de ella: siempre se puede huir. Un monstruo que os ve por primera vez gasta esa ronda en despertarse."
            : ""}{" "}
          {game.explore
            ? `Sin límite de turnos: descubrid el ${Math.round(EXPLORE_GOAL * 100)} % de la mazmorra sin que caiga ninguno. Los monstruos que os ven os persiguen. Si una ronda no os golpean, recuperáis 1 de vida; esperando, 2.`
            : coop
              ? `Los monstruos que os ven os persiguen y pegan al acabar cada ronda; no abren puertas. Reunid ${game.goal} de oro entre los dos sin que caiga ninguno.`
              : "Los monstruos golpean si acabas el turno a su lado sin un muro por medio. Gana quien más oro tenga (a igualdad, más experiencia)… o quien quede en pie."}
          <span className="mt-2 block text-foam/40">
            Iconos: game-icons.net (CC BY 3.0)
          </span>
        </p>
      </details>
    </div>
  );
}
