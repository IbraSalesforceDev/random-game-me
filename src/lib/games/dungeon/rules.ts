import type { Side } from "@/lib/games/types";

export const W = 19;
export const H = 21;
export const CELLS = W * H;
/** Casilla central: es su propia simétrica y guarda el cofre. */
export const CENTER = (CELLS - 1) / 2;

/** Pasos que da un héroe por turno. Atacar gasta uno. */
export const REACH = 4;
/** Hasta dónde llega la luz de la antorcha, en pasos. No atraviesa muros ni puertas cerradas. */
export const SIGHT = 3;
export const TURNS = 55;
/** En exploración no hay límite: esto sólo evita partidas eternas por error. */
export const TURNS_EXPLORE = 999;
/** Parte del mapa que hay que descubrir para ganar la exploración. */
export const EXPLORE_GOAL = 0.8;

export const HERO_HP = 12;
export const HERO_ATK = 2;
export const POTION_HEAL = 4;
export const CHEST_GOLD = 5;
export const GEM_GOLD = 3;
export const STASH_GOLD = 2;

/** Los potenciadores duran estos turnos propios, sin contar el de cogerlos. */
export const BUFF_TURNS = 3;
export const HASTE_STEPS = 2;
export const WARD_DEF = 2;

export type MonsterKind =
  | "rat"
  | "spider"
  | "goblin"
  | "skeleton"
  | "orc"
  | "troll";
/**
 * `awake` sólo cuenta en cooperativo: un monstruo que os ha visto ya no se
 * queda quieto. `hidden` es una emboscada: no se ve ni actúa hasta que alguien
 * entra en su sala.
 */
export type Monster = {
  kind: MonsterKind;
  hp: number;
  awake?: boolean;
  hidden?: boolean;
  /** Acaba de salir de una emboscada: aún no golpea esta ronda. */
  fresh?: boolean;
};
/** `haste` y `ward` son potenciadores temporales; el resto, permanente o botín. */
export type Item =
  | "gold"
  | "potion"
  | "sword"
  | "shield"
  | "chest"
  | "haste"
  | "ward"
  | "gem"
  | "coffer"
  | "stash";

export const MONSTER: Record<
  MonsterKind,
  {
    hp: number;
    atk: number;
    gold: number;
    name: string;
    speed: number;
    xp: number;
  }
> = {
  // `speed` son los pasos que da al perseguir, en cooperativo: lo pequeño corre.
  // `xp` es la experiencia que deja al caer: cuanto más duro, más enseña.
  rat: { hp: 2, atk: 1, gold: 1, name: "la rata", speed: 2, xp: 1 },
  // La araña corre como la rata, pero muerde como un goblin.
  spider: { hp: 3, atk: 2, gold: 1, name: "la araña", speed: 2, xp: 2 },
  goblin: { hp: 3, atk: 2, gold: 2, name: "el goblin", speed: 2, xp: 2 },
  skeleton: { hp: 5, atk: 2, gold: 2, name: "el esqueleto", speed: 1, xp: 3 },
  // El orco es el único que duele de verdad: sin escudo o sin espada, mejor rodearlo.
  orc: { hp: 6, atk: 3, gold: 3, name: "el orco", speed: 1, xp: 4 },
  // El jefe de las salas: lento y durísimo. Se le gana con nivel o con ayuda.
  troll: { hp: 9, atk: 4, gold: 4, name: "el trol", speed: 1, xp: 6 },
};

/**
 * Niveles. `xp` es la experiencia acumulada que hace falta para llegar a cada
 * uno, y la mejora se aplica sola al subir: sin menús en mitad de la partida.
 * Entre los dos jugadores hay unos 34 puntos en el mapa, así que el nivel 4
 * es para quien de verdad se ha dedicado a pelear.
 */
export const LEVELS: {
  xp: number;
  perk: string;
  atk?: number;
  def?: number;
  hp?: number;
}[] = [
  { xp: 0, perk: "" },
  { xp: 3, perk: "+1 de ataque", atk: 1 },
  { xp: 7, perk: "+3 de vida máxima", hp: 3 },
  { xp: 12, perk: "+1 de defensa", def: 1 },
  { xp: 18, perk: "+1 de ataque", atk: 1 },
  { xp: 26, perk: "+4 de vida máxima", hp: 4 },
  { xp: 36, perk: "+1 de defensa", def: 1 },
];

/**
 * Monstruos que guardan su sala y no salen de ella a perseguir: un trol que
 * te siguiera por toda la mazmorra era una muerte segura a nivel bajo. Así
 * siempre se puede huir… y volver cuando se tenga nivel.
 */
export const TERRITORIAL = new Set<MonsterKind>(["troll", "orc", "skeleton"]);

/**
 * Lo que deja caer un monstruo al morir, en su casilla: lo coge quien llegue
 * antes, así que en duelo hay que pelear también por eso.
 */
export const DROP: Partial<Record<MonsterKind, Item>> = {
  skeleton: "potion",
  orc: "gem",
  troll: "coffer",
};

/**
 * Lo que hay en un cofre pequeño. Sale de la casilla (la menor de ella y su
 * simétrica), así que los dos cofres gemelos de un duelo dan lo mismo.
 */
export function cofre(i: number): {
  gold: number;
  heal: number;
  ward: boolean;
} {
  const k = (Math.min(i, CELLS - 1 - i) * 7) % 3;
  if (k === 0) return { gold: 4, heal: 0, ward: false };
  if (k === 1) return { gold: 1, heal: POTION_HEAL, ward: false };
  return { gold: 2, heal: 0, ward: true };
}

/** Nivel (empezando en 1) que corresponde a una experiencia. */
export const levelFor = (xp: number) => LEVELS.filter((l) => xp >= l.xp).length;

/** Oro que tiene que reunir el equipo en cooperativo. */
export const TEAM_GOAL = 44;
/** Hasta dónde sigue un monstruo despierto a un héroe, en pasos. */
export const CHASE = 9;

/**
 * Daño de un golpe. El escudo resta, pero un golpe que entra siempre hace al
 * menos uno: si no, dos escudos volverían a un héroe intocable.
 */
export const damage = (atk: number, def: number) => Math.max(1, atk - def);

export type Hero = {
  pos: number;
  hp: number;
  atk: number;
  def: number;
  gold: number;
  /** Turnos que le quedan de botas (+pasos) y de amuleto (+defensa). */
  haste: number;
  ward: number;
  /** Experiencia ganada matando monstruos, y el tope de vida, que sube con el nivel. */
  xp: number;
  maxHp: number;
  /** Le golpeó algún monstruo en la última ronda (sólo cuenta para descansar en exploración). */
  bitten?: boolean;
};

export const stepsOf = (h: Pick<Hero, "haste">) =>
  REACH + (h.haste > 0 ? HASTE_STEPS : 0);
export const defOf = (h: Pick<Hero, "def" | "ward">) =>
  h.def + (h.ward > 0 ? WARD_DEF : 0);

/** Lo que hay en el borde entre dos casillas. */
export const OPEN = 0;
export const WALL = 1;
export const DOOR = 2;
/** Puerta ya abierta: se queda así para los dos. */
export const AJAR = 3;

/**
 * Los muros no ocupan casilla: van en los bordes, como en un tablero de
 * mazmorras. `east[i]` es el borde entre `i` y la de su derecha; `south[i]`,
 * entre `i` y la de debajo.
 */
export type Edges = { east: number[]; south: number[] };

export type Board = Edges & {
  items: (Item | null)[];
  monsters: (Monster | null)[];
  /**
   * Sala de cada casilla (−1 es pasillo), sólo para pintar el suelo de cada
   * una distinto. Las salas simétricas comparten número módulo 100. Opcional:
   * las partidas empezadas antes no lo tienen y se ven todo pasillo.
   */
  room?: number[];
  /** Muebles de adorno; no estorban. Opcional por las partidas viejas. */
  furniture?: Furniture[];
};

export type FurnitureKind =
  | "table"
  | "bookshelf"
  | "coffin"
  | "fireplace"
  | "throne"
  | "bed"
  | "desk"
  | "anvil"
  | "tomb"
  | "fountain"
  | "rug";

/**
 * Un mueble: ocupa un rectángulo de casillas a partir de `cell` (arriba a la
 * izquierda). `flip` es el gemelo de la sala simétrica, que va girado. Sólo
 * se pinta: se puede pasar por encima y dejar cosas en él.
 */
export type Furniture = {
  cell: number;
  kind: FurnitureKind;
  w: number;
  h: number;
  flip: boolean;
};

const MUEBLES: FurnitureKind[] = [
  "table",
  "bookshelf",
  "coffin",
  "fireplace",
  "throne",
  "bed",
  "desk",
  "anvil",
  "tomb",
  "fountain",
];
/** Los que van contra la pared de arriba de la sala. */
const CONTRA_LA_PARED = new Set<FurnitureKind>([
  "bookshelf",
  "fireplace",
  "throne",
  "bed",
]);

export const START: Record<Side, number> = {
  host: (H - 1) * W,
  guest: W - 1,
};

/** En equipo los dos salen juntos, de la misma esquina. */
export const START_COOP: Record<Side, number> = {
  host: START.host,
  guest: START.host + 1,
};

const xy = (i: number) => [i % W, Math.floor(i / W)] as const;

/** Vecinas en cruz, sin mirar si hay muro por medio. */
export function neighbors(i: number): number[] {
  const [x, y] = xy(i);
  const out: number[] = [];
  if (x > 0) out.push(i - 1);
  if (x < W - 1) out.push(i + 1);
  if (y > 0) out.push(i - W);
  if (y < H - 1) out.push(i + W);
  return out;
}

/** Qué hay en el borde entre dos casillas vecinas. */
export function edgeOf(e: Edges, a: number, b: number): number {
  if (b === a + 1) return e.east[a];
  if (b === a - 1) return e.east[b];
  if (b === a + W) return e.south[a];
  return e.south[b];
}

export function setEdge(e: Edges, a: number, b: number, v: number) {
  if (b === a + 1) e.east[a] = v;
  else if (b === a - 1) e.east[b] = v;
  else if (b === a + W) e.south[a] = v;
  else e.south[b] = v;
}

/** Se puede pasar, pegar y ver a través: hueco libre o puerta abierta. */
export const passable = (v: number) => v === OPEN || v === AJAR;

export const manhattan = (a: number, b: number) => {
  const [ax, ay] = xy(a);
  const [bx, by] = xy(b);
  return Math.abs(ax - bx) + Math.abs(ay - by);
};

export type Reach = Record<number, { d: number; prev: number }>;

/** Búsqueda en anchura desde `from`; `step` decide si se puede pasar de una casilla a su vecina. */
export function flood(
  from: number,
  step: (cur: number, next: number) => boolean,
  max = Infinity,
): Reach {
  const out: Reach = { [from]: { d: 0, prev: -1 } };
  const queue = [from];
  for (let q = 0; q < queue.length; q++) {
    const cur = queue[q];
    const d = out[cur].d;
    if (d >= max) continue;
    for (const n of neighbors(cur)) {
      if (n in out || !step(cur, n)) continue;
      out[n] = { d: d + 1, prev: cur };
      queue.push(n);
    }
  }
  return out;
}

/** Casillas que alumbra la antorcha: la luz dobla esquinas, pero no cruza muros ni puertas cerradas. */
export function lit(e: Edges, from: number): number[] {
  return Object.keys(
    flood(from, (a, b) => passable(edgeOf(e, a, b)), SIGHT),
  ).map(Number);
}

/** Camino hasta `to`, sin incluir la casilla de salida. */
export function pathTo(reach: Reach, to: number): number[] {
  const path: number[] = [];
  for (
    let cur = to;
    reach[cur] && reach[cur].prev !== -1;
    cur = reach[cur].prev
  )
    path.unshift(cur);
  return path;
}

function shuffled<T>(xs: T[]): T[] {
  const out = [...xs];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const rand = (a: number, b: number) =>
  a + Math.floor(Math.random() * (b - a + 1));
const mirror = (i: number) => CELLS - 1 - i;

/**
 * Genera una mazmorra de habitaciones y pasillos, simétrica respecto al
 * centro: lo que un jugador tiene a tres pasos, el otro lo tiene a tres pasos
 * en su lado. Sin eso, el azar del mapa decidiría la partida antes de empezar.
 *
 * Las habitaciones se colocan en la mitad de arriba y se copian giradas
 * abajo; la del cofre va en el centro. Lo jugoso —y lo peligroso— se guarda
 * tras las puertas.
 */
export function generate(): Board {
  const cx = (W - 1) / 2;
  const cy = (H - 1) / 2;

  for (let intento = 0; intento < 500; intento++) {
    const east = new Array<number>(CELLS).fill(OPEN);
    const south = new Array<number>(CELLS).fill(OPEN);
    const edges = { east, south };
    const room = new Array<number>(CELLS).fill(-1);

    // Sala del cofre: 5×3 en el centro.
    for (let y = cy - 1; y <= cy + 1; y++) {
      for (let x = cx - 2; x <= cx + 2; x++) room[y * W + x] = 0;
    }

    let salas = 0;
    const rects: { x0: number; y0: number; w: number; h: number }[] = [];
    for (let k = 0; k < 600 && salas < 10; k++) {
      const w = rand(3, 5);
      const h = rand(3, 4);
      const x0 = rand(0, W - w);
      // En la mitad de arriba, o a los lados de la sala central: su gemela
      // cae en la otra mitad. Más salas y menos pasillo.
      const y0 = rand(0, cy + 1 - h);
      if (y0 + h - 1 === cy && x0 + w - 1 >= cx) continue;
      let cabe = true;
      // Las salas pueden compartir pared, como en un tablero de mazmorra:
      // entre dos salas distintas se levanta muro y se abren puertas.
      for (let y = y0; y < y0 + h && cabe; y++) {
        for (let x = x0; x < x0 + w && cabe; x++) {
          const i = y * W + x;
          // Ni encima de otra sala (ni de su gemela) ni de la salida.
          if (room[i] !== -1 || room[mirror(i)] !== -1) cabe = false;
          if (manhattan(i, START.guest) <= 2 || manhattan(i, START.host) <= 2)
            cabe = false;
        }
      }
      if (!cabe) continue;
      salas++;
      rects.push({ x0, y0, w, h });
      for (let y = y0; y < y0 + h; y++) {
        for (let x = x0; x < x0 + w; x++) {
          room[y * W + x] = salas;
          room[mirror(y * W + x)] = salas + 100;
        }
      }
    }
    if (salas < 8) continue;

    // Un mueble por sala, y una alfombra en las grandes. La sala gemela lleva
    // el mismo, girado, para que la simetría también se vea.
    const furniture: Furniture[] = [];
    const tipos = shuffled(MUEBLES);
    const pon = (cell: number, kind: FurnitureKind, w: number, h: number) => {
      furniture.push({ cell, kind, w, h, flip: false });
      // Arriba a la izquierda del gemelo: el simétrico de la última casilla.
      furniture.push({
        cell: mirror(cell + (h - 1) * W + (w - 1)),
        kind,
        w,
        h,
        flip: true,
      });
    };
    rects.forEach((r, k) => {
      const kind = tipos[k % tipos.length];
      // Muebles de 2×2: a esa medida el dibujo se lee como mueble.
      const fila = CONTRA_LA_PARED.has(kind) ? r.y0 : r.y0 + rand(0, r.h - 2);
      const izquierda = rand(0, 1) === 0;
      pon(fila * W + (izquierda ? r.x0 : r.x0 + r.w - 2), kind, 2, 2);
      // En las salas anchas, una alfombra al otro lado.
      if (r.w >= 5) {
        const ay = r.y0 + rand(0, r.h - 2);
        pon(ay * W + (izquierda ? r.x0 + r.w - 2 : r.x0), "rug", 2, 2);
      }
    });

    // Muro en todo borde que separe una sala de lo que no es esa sala.
    const perimetro = new Map<number, [number, number][]>();
    for (let a = 0; a < CELLS; a++) {
      if (room[a] === -1) continue;
      for (const b of neighbors(a)) {
        if (room[b] === room[a]) continue;
        setEdge(edges, a, b, WALL);
        if (!perimetro.has(room[a])) perimetro.set(room[a], []);
        perimetro.get(room[a])!.push([a, b]);
      }
    }

    // Una o dos puertas por sala, y sus gemelas en la sala simétrica.
    for (const [id, bordes] of perimetro) {
      if (id >= 100) continue;
      // La central es su propia simétrica: basta abrirle una y su gemela.
      const candidatos = id === 0 ? bordes.filter(([a]) => a < CENTER) : bordes;
      const cuantas = id !== 0 && Math.random() < 0.5 ? 2 : 1;
      for (const [a, b] of shuffled(candidatos).slice(0, cuantas)) {
        setEdge(edges, a, b, DOOR);
        setEdge(edges, mirror(a), mirror(b), DOOR);
      }
    }

    // Todo tiene que poder alcanzarse abriendo puertas.
    const alcanzable = flood(
      START.host,
      (a, b) => edgeOf(edges, a, b) !== WALL,
    );
    if (Object.keys(alcanzable).length !== CELLS) continue;

    const items = new Array<Item | null>(CELLS).fill(null);
    const monsters = new Array<Monster | null>(CELLS).fill(null);
    const mitad = Array.from({ length: CENTER }, (_, i) => i);
    // Nada encima de los muebles (la alfombra sí vale): un objeto sobre una
    // mesa dibujada costaba de ver y parecía parte del mueble.
    const bajoMueble = new Set<number>();
    for (const f of furniture) {
      if (f.kind === "rug") continue;
      for (let dy = 0; dy < f.h; dy++)
        for (let dx = 0; dx < f.w; dx++) bajoMueble.add(f.cell + dy * W + dx);
    }
    const enSala = shuffled(
      mitad.filter((i) => room[i] > 0 && !bajoMueble.has(i)),
    );
    const enPasillo = shuffled(
      mitad.filter(
        (i) =>
          room[i] === -1 &&
          manhattan(i, START.host) > 3 &&
          manhattan(i, START.guest) > 3,
      ),
    );

    let falta = false;
    /** Coge un hueco, de sala o de pasillo según se prefiera, y lo usa junto con su simétrico. */
    const poner = (n: number, dentro: boolean, fn: (i: number) => void) => {
      for (let k = 0; k < n; k++) {
        const i = dentro
          ? (enSala.pop() ?? enPasillo.pop())
          : (enPasillo.pop() ?? enSala.pop());
        if (i === undefined) {
          falta = true;
          return;
        }
        fn(i);
        fn(mirror(i));
      }
    };
    const bicho = (kind: MonsterKind) => (i: number) =>
      (monsters[i] = { kind, hp: MONSTER[kind].hp });
    const cosa = (item: Item) => (i: number) => (items[i] = item);

    // Emboscada: una sala que parece vacía (y su gemela) esconden monstruos que salen
    // cuando alguien entra. Van primero, para que su sala quede sólo para ellos.
    // Lo peligroso, lejos de las salidas: a nivel 1 un trol o una emboscada
    // al lado de la puerta era una muerte segura. Se mide desde la salida del
    // invitado (arriba a la derecha); la gemela queda igual de lejos del
    // anfitrión, y en equipo los dos salen de abajo a la izquierda.
    const LEJOS = 12;
    const lejosDeSalida = (i: number) => manhattan(i, START.guest) >= LEJOS;
    const salasLibres = shuffled(
      [...new Set(enSala.map((i) => room[i]))].filter(
        (r) =>
          r > 0 &&
          r < 100 &&
          enSala.filter((i) => room[i] === r).every(lejosDeSalida),
      ),
    ).slice(0, 1);
    for (const r of salasLibres) {
      const sitio = shuffled(enSala.filter((i) => room[i] === r)).slice(0, 2);
      const tipos: MonsterKind[] = ["goblin", "spider"];
      sitio.forEach((i, k) => {
        for (const c of [i, mirror(i)])
          monsters[c] = {
            kind: tipos[k],
            hp: MONSTER[tipos[k]].hp,
            hidden: true,
          };
      });
      // Un cebo a la vista: una sala vacía delataba la emboscada.
      const cebo = enSala.find((i) => room[i] === r && !sitio.includes(i));
      // Variable, para que «una sala con una moneda sola» no sea la pista.
      const ceboItem = (["gold", "potion", "gem"] as const)[rand(0, 2)];
      if (cebo !== undefined)
        for (const c of [cebo, mirror(cebo)]) items[c] = ceboItem;
      // El resto de esa sala no se usa: así la emboscada no comparte sala
      // con un tesoro a la vista que la delate.
      for (let k = enSala.length - 1; k >= 0; k--)
        if (room[enSala[k]] === r) enSala.splice(k, 1);
    }

    // Tras las puertas, lo que más vale y lo que más muerde.
    /** Como `poner`, pero sólo en una sala lejos de las salidas. */
    const ponerLejos = (fn: (i: number) => void) => {
      const k = enSala.findLastIndex(lejosDeSalida);
      if (k === -1) {
        falta = true;
        return;
      }
      const [i] = enSala.splice(k, 1);
      fn(i);
      fn(mirror(i));
    };
    ponerLejos(bicho("troll"));
    ponerLejos(bicho("orc"));
    poner(2, true, bicho("goblin"));
    poner(1, true, cosa("sword"));
    poner(1, true, cosa("shield"));
    poner(1, true, cosa("haste"));
    poner(1, true, cosa("ward"));
    poner(2, true, cosa("coffer"));
    poner(2, true, cosa("gem"));
    poner(5, true, cosa("gold"));
    // Por los pasillos, lo menudo, y algún alijo escondido.
    poner(3, false, bicho("rat"));
    poner(1, false, bicho("spider"));
    poner(4, false, cosa("potion"));
    poner(3, false, cosa("gold"));
    poner(3, false, cosa("stash"));
    if (falta) continue;

    // El cofre va en el centro, con un esqueleto a cada lado.
    items[CENTER] = "chest";
    monsters[CENTER - 1] = { kind: "skeleton", hp: MONSTER.skeleton.hp };
    monsters[CENTER + 1] = { kind: "skeleton", hp: MONSTER.skeleton.hp };

    return { east, south, items, monsters, room, furniture };
  }
  throw new Error("No se pudo generar la mazmorra");
}
