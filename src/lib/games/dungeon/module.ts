import { dungeonBot } from "@/lib/games/dungeon/bot";
import {
  AJAR,
  BUFF_TURNS,
  CELLS,
  CHASE,
  CHEST_GOLD,
  cofre,
  DROP,
  EXPLORE_GOAL,
  GEM_GOLD,
  STASH_GOLD,
  TERRITORIAL,
  TURNS_EXPLORE,
  damage,
  defOf,
  DOOR,
  edgeOf,
  type Edges,
  flood,
  generate,
  HERO_ATK,
  HERO_HP,
  levelFor,
  LEVELS,
  lit,
  manhattan,
  MONSTER,
  type MonsterKind,
  neighbors,
  passable,
  pathTo,
  POTION_HEAL,
  setEdge,
  START,
  START_COOP,
  TEAM_GOAL,
  TURNS,
} from "@/lib/games/dungeon/rules";
import {
  type DungeonMove,
  type DungeonState,
  type DungeonView,
  type LastTurn,
  optionsFor,
  viewFor,
} from "@/lib/games/dungeon/state";
import {
  defineGame,
  type MoveResult,
  other,
  type Side,
} from "@/lib/games/types";

export type { DungeonMove, DungeonState, DungeonView };

function reveal(seen: number[], edges: Edges, from: number) {
  for (const i of lit(edges, from)) seen[i] = 1;
}

/** Quedan monedas, cofre o monstruos: todavía hay botín por el que pelear. */
const hayBotin = (s: DungeonState) =>
  s.items.some(
    (it) =>
      it === "gold" ||
      it === "chest" ||
      it === "gem" ||
      it === "coffer" ||
      it === "stash",
  ) || s.monsters.some(Boolean);

/** Parte del mapa que el equipo ha descubierto. */
const descubierto = (s: DungeonState) =>
  s.seen.host.reduce((n, v, i) => n + (v || s.seen.guest[i] ? 1 : 0), 0) /
  CELLS;

/**
 * Turno de los monstruos, sólo en cooperativo. El que haya quedado a la luz
 * de un héroe se despierta, y despierto persigue al más cercano y le pega si
 * lo alcanza. No abren puertas: cerrar el paso tras una es una defensa válida.
 */
function monstruosActuan(s: DungeonState, last: LastTurn) {
  const lados: Side[] = ["host", "guest"];
  const luz = new Set(lados.flatMap((l) => lit(s, s.heroes[l].pos)));
  const heroeEn = (c: number) => lados.find((l) => s.heroes[l].pos === c);
  last.bites = [];

  const turno = s.monsters.flatMap((m, i) => (m ? [i] : []));
  for (const desde of turno) {
    const m = s.monsters[desde];
    if (!m || m.hidden) continue;
    // Recién salido de una emboscada: da tiempo a reaccionar.
    if (m.fresh) {
      m.fresh = false;
      continue;
    }
    // Al veros por primera vez se despierta, y esa ronda la gasta en eso: ni
    // se mueve ni pega. Si no, abrir una puerta a una sala llena era recibir
    // todos los golpes de golpe, sin margen para reaccionar.
    if (!m.awake) {
      if (luz.has(desde)) m.awake = true;
      continue;
    }

    // Los territoriales no salen de su sala. Si alguno viviera en el pasillo
    // (hoy no pasa), sólo se alejaría tres pasos de donde está.
    const sala = s.room?.[desde];
    const suyo = (c: number) =>
      !TERRITORIAL.has(m.kind) ||
      sala === undefined ||
      (sala === -1 ? manhattan(c, desde) <= 3 : s.room?.[c] === sala);
    const alcance = flood(
      desde,
      (a, b) =>
        passable(edgeOf(s, a, b)) && !s.monsters[b] && !heroeEn(b) && suyo(b),
      CHASE,
    );
    // La casilla más cercana desde la que pegar a alguien.
    let meta = -1;
    for (const l of lados) {
      for (const n of neighbors(s.heroes[l].pos)) {
        if (!(n in alcance) || !passable(edgeOf(s, n, s.heroes[l].pos)))
          continue;
        if (meta === -1 || alcance[n].d < alcance[meta].d) meta = n;
      }
    }
    if (meta === -1) continue;

    const camino = pathTo(alcance, meta).slice(0, MONSTER[m.kind].speed);
    const pos = camino.length ? camino[camino.length - 1] : desde;
    if (pos !== desde) {
      s.monsters[pos] = m;
      s.monsters[desde] = null;
    }

    // Pega a quien tenga al lado; si son los dos, al que esté peor.
    const aTiro = lados
      .filter(
        (l) =>
          neighbors(pos).includes(s.heroes[l].pos) &&
          passable(edgeOf(s, pos, s.heroes[l].pos)),
      )
      .sort((a, b) => s.heroes[a].hp - s.heroes[b].hp);
    if (aTiro.length) {
      const who = aTiro[0];
      const dmg = damage(MONSTER[m.kind].atk, defOf(s.heroes[who]));
      s.heroes[who].hp -= dmg;
      s.heroes[who].bitten = true;
      last.bites.push({ kind: m.kind, dmg, who });
      if (who === last.side) last.hurt += dmg;
    }
  }
}

type Mode = "duel" | "coop" | "explore";

const makeDungeon = (mode: Mode) => {
  // La exploración se juega como el modo en equipo, sin reloj ni meta de oro.
  const coop = mode !== "duel";
  const explore = mode === "explore";
  return defineGame<DungeonState, DungeonMove>({
    id:
      mode === "duel"
        ? "dungeon"
        : mode === "coop"
          ? "dungeon_coop"
          : "dungeon_explore",
    name:
      mode === "duel"
        ? "Mazmorra · Duelo"
        : mode === "coop"
          ? "Mazmorra · En equipo"
          : "Mazmorra · Exploración",
    emoji: mode === "duel" ? "🗝️" : mode === "coop" ? "🛡️" : "🔦",
    tagline:
      mode === "coop"
        ? `Juntos contra la mazmorra: reunid ${TEAM_GOAL} de oro sin que caiga ninguno.`
        : mode === "explore"
          ? "Sin prisa y en equipo: descubrid la mazmorra entera y subid de nivel."
          : "Duelo a oscuras: saquea más que tu rival… o acaba con él.",
    cooperative: coop,
    ...(coop
      ? { teamOutcome: (state: DungeonState) => state.result ?? null }
      : {}),

    createState(): DungeonState {
      const board = generate();
      const seen: Record<Side, number[]> = {
        host: new Array<number>(CELLS).fill(0),
        guest: new Array<number>(CELLS).fill(0),
      };
      // En equipo salen juntos y comparten lo que ven desde el principio.
      const salida = coop ? START_COOP : START;
      reveal(seen.host, board, salida.host);
      reveal(seen.guest, board, salida.guest);
      if (coop) {
        reveal(seen.host, board, salida.guest);
        reveal(seen.guest, board, salida.host);
      }
      const hero = (pos: number) => ({
        pos,
        hp: HERO_HP,
        atk: HERO_ATK,
        def: 0,
        gold: 0,
        haste: 0,
        ward: 0,
        xp: 0,
        maxHp: HERO_HP,
      });
      return {
        ...board,
        heroes: { host: hero(salida.host), guest: hero(salida.guest) },
        seen,
        turnsLeft: explore
          ? { host: TURNS_EXPLORE, guest: TURNS_EXPLORE }
          : { host: TURNS, guest: TURNS },
        last: null,
        ...(coop ? { coop: true } : {}),
        ...(explore ? { explore: true } : {}),
      };
    },

    initialTurn: () => "host",

    toView: viewFor,

    bot: dungeonBot,

    applyMove(state, side, move): MoveResult<DungeonState> {
      const rivalSide = other(side);
      // Copia de trabajo: el estado que llega no se toca.
      const s: DungeonState = {
        ...state,
        east: [...state.east],
        south: [...state.south],
        items: [...state.items],
        monsters: state.monsters.map((m) => (m ? { ...m } : null)),
        heroes: {
          host: { ...state.heroes.host },
          guest: { ...state.heroes.guest },
        },
        seen: { host: [...state.seen.host], guest: [...state.seen.guest] },
        turnsLeft: { ...state.turnsLeft },
      };
      const me = s.heroes[side];
      const rival = s.heroes[rivalSide];
      // Lo que alumbra uno lo ven los dos cuando van en equipo.
      const alumbrar = (from: number) => {
        reveal(s.seen[side], s, from);
        if (s.coop) reveal(s.seen[rivalSide], s, from);
      };
      /** Suma experiencia y aplica en el acto las mejoras de cada nivel que cruce. */
      const ganarXp = (n: number) => {
        const antes = levelFor(me.xp);
        me.xp += n;
        for (let k = antes; k < levelFor(me.xp); k++) {
          const mejora = LEVELS[k];
          me.atk += mejora.atk ?? 0;
          me.def += mejora.def ?? 0;
          me.maxHp += mejora.hp ?? 0;
          me.hp += mejora.hp ?? 0;
          last.levelUp = k + 1;
        }
      };
      /**
       * Si la casilla es de una sala con emboscada, salen sus monstruos: se
       * dejan ver y, en equipo, ya vienen despiertos. Devuelve si saltó.
       */
      const emboscada = (cell: number): boolean => {
        const sala = s.room?.[cell] ?? -1;
        if (sala < 0) return false;
        const salen: MonsterKind[] = [];
        s.monsters.forEach((m, i) => {
          if (m?.hidden && s.room?.[i] === sala) {
            m.hidden = false;
            m.awake = true;
            m.fresh = true;
            salen.push(m.kind);
          }
        });
        if (salen.length) last.trap = salen;
        return salen.length > 0;
      };
      const last: LastTurn = {
        side,
        at: me.pos,
        gold: 0,
        healed: 0,
        sword: false,
        shield: false,
        haste: false,
        ward: false,
        levelUp: null,
        opened: false,
        bumped: false,
        ambush: null,
        hit: null,
        hurt: 0,
      };

      if (move?.type === "act") {
        const to = move.to;
        if (
          typeof to !== "number" ||
          !Number.isInteger(to) ||
          to < 0 ||
          to >= CELLS
        ) {
          return { ok: false, error: "Casilla no válida" };
        }
        const { reach, targets } = optionsFor(state, side);
        const objetivo = to in targets;
        if (!objetivo && (!(to in reach) || to === me.pos)) {
          return { ok: false, error: "No llegas hasta ahí" };
        }

        for (const paso of pathTo(reach, objetivo ? targets[to] : to)) {
          // Una puerta cerrada se abre al cruzarla, y abierta se queda.
          if (edgeOf(s, me.pos, paso) === DOOR) {
            setEdge(s, me.pos, paso, AJAR);
            last.opened = true;
            alumbrar(me.pos);
          }
          // El rival estaba a oscuras en mitad del camino: te topas con él.
          if (paso === rival.pos) {
            last.bumped = true;
            break;
          }
          // O había algo esperando justo detrás de la puerta.
          const acecha = s.monsters[paso];
          if (acecha) {
            last.ambush = acecha.kind;
            // El que espera tras la puerta tampoco golpea en su primera ronda.
            if (s.coop) {
              acecha.awake = true;
              acecha.fresh = true;
            }
            emboscada(paso);
            break;
          }
          me.pos = paso;
          alumbrar(paso);
          // Entrar en una sala con emboscada la hace saltar, y el paso se corta.
          if (emboscada(paso)) break;
          const item = s.items[paso];
          if (item === "gold") {
            me.gold += 1;
            last.gold += 1;
          } else if (item === "chest") {
            me.gold += CHEST_GOLD;
            last.gold += CHEST_GOLD;
          } else if (item === "potion") {
            const cura = Math.min(POTION_HEAL, me.maxHp - me.hp);
            me.hp += cura;
            last.healed += cura;
          } else if (item === "sword") {
            me.atk += 1;
            last.sword = true;
          } else if (item === "shield") {
            me.def += 1;
            last.shield = true;
          } else if (item === "haste") {
            last.haste = true;
          } else if (item === "ward") {
            last.ward = true;
          } else if (item === "gem") {
            me.gold += GEM_GOLD;
            last.gold += GEM_GOLD;
            last.found = "gem";
          } else if (item === "stash") {
            me.gold += STASH_GOLD;
            last.gold += STASH_GOLD;
            last.found = "stash";
          } else if (item === "coffer") {
            const dentro = cofre(paso);
            me.gold += dentro.gold;
            last.gold += dentro.gold;
            const cura = Math.min(dentro.heal, me.maxHp - me.hp);
            me.hp += cura;
            last.healed += cura;
            if (dentro.ward) last.ward = true;
            last.found = "coffer";
          }
          s.items[paso] = null;
        }

        // Si un tropiezo le dejó lejos del objetivo, el golpe se pierde.
        const aTiro =
          neighbors(me.pos).includes(to) && passable(edgeOf(s, me.pos, to));
        if (objetivo && !last.bumped && !last.ambush && aTiro) {
          const monstruo = s.monsters[to];
          if (monstruo) {
            const golpe = me.atk;
            monstruo.hp -= golpe;
            const muerto = monstruo.hp <= 0;
            if (muerto) {
              s.monsters[to] = null;
              // Los grandes dejan algo en el suelo, para quien llegue antes.
              const suelta = DROP[monstruo.kind];
              if (suelta) {
                // Si ya había algo en su casilla, cae en una libre de al lado.
                const donde = [to, ...neighbors(to)].find(
                  (c) =>
                    !s.items[c] &&
                    !s.monsters[c] &&
                    // Ni bajo un héroe: sólo se recoge al entrar en la casilla.
                    (c === to ||
                      (c !== s.heroes.host.pos && c !== s.heroes.guest.pos)) &&
                    (c === to || passable(edgeOf(s, to, c))),
                );
                if (donde !== undefined) {
                  s.items[donde] = suelta;
                  last.drop = suelta;
                }
              }
              me.gold += MONSTER[monstruo.kind].gold;
              last.gold += MONSTER[monstruo.kind].gold;
              // La experiencia es de quien da el golpe final. Si con ella se
              // cruza un nivel, la mejora entra en el acto.
              ganarXp(MONSTER[monstruo.kind].xp);
            }
            last.hit = {
              what: monstruo.kind,
              dmg: golpe,
              killed: muerto,
              at: to,
            };
          } else if (to === rival.pos) {
            const dmg = damage(me.atk, defOf(rival));
            rival.hp -= dmg;
            last.hit = { what: "hero", dmg, killed: rival.hp <= 0, at: to };
          }
        }
      } else if (move?.type !== "wait") {
        return { ok: false, error: "Movimiento desconocido" };
      }

      // Los potenciadores gastan un turno, salvo el recién cogido: ése empieza
      // a contar en el siguiente, y el amuleto ya protege desde ahora.
      if (me.haste > 0) me.haste -= 1;
      if (me.ward > 0) me.ward -= 1;
      if (last.haste) me.haste = BUFF_TURNS;
      if (last.ward) me.ward = BUFF_TURNS;

      // En exploración no hay prisa: quien no recibió ningún golpe en la ronda
      // anterior recupera un punto de vida. Esperar sirve para descansar. Los
      // monstruos pegan al cerrar la ronda, así que eso se apunta en el héroe
      // y se mira en su siguiente turno.
      if (s.explore) {
        // Esperar es descansar de verdad: cura el doble.
        const cura = move?.type === "wait" ? 2 : 1;
        if (!me.bitten && me.hp > 0) me.hp = Math.min(me.maxHp, me.hp + cura);
        me.bitten = false;
      }

      if (s.coop) {
        // Los monstruos actúan una vez por ronda, cuando ya han movido los
        // dos: si lo hicieran tras cada héroe pegarían el doble y no habría
        // quien aguantase.
        if (side === "guest") monstruosActuan(s, last);
      } else {
        // En duelo los monstruos no se mueven, pero muerden a quien acabe el
        // turno pegado y sin un muro o una puerta cerrada de por medio.
        for (const n of neighbors(me.pos)) {
          const m = s.monsters[n];
          if (m && !m.hidden && !m.fresh && passable(edgeOf(s, me.pos, n)))
            last.hurt += damage(MONSTER[m.kind].atk, defOf(me));
        }
        me.hp -= last.hurt;
        // Los de la emboscada ya han tenido su respiro.
        for (const x of s.monsters) if (x?.fresh) x.fresh = false;
      }
      // En exploración el tesoro también enseña: cada 2 de oro, 1 de
      // experiencia. Si no, el oro se acumulaba sin servir para nada.
      if (s.explore && last.gold > 0) {
        // Se cuenta sobre el total, para que las monedas sueltas también sumen.
        const xp =
          Math.floor(me.gold / 3) - Math.floor((me.gold - last.gold) / 3);
        if (xp > 0) ganarXp(xp);
      }

      last.at = me.pos;
      s.last = last;
      s.turnsLeft[side] -= 1;

      const fin = (winner: Side | null): MoveResult<DungeonState> => ({
        ok: true,
        state: s,
        turn: null,
        winner,
        finished: true,
      });

      if (s.coop) {
        // Se gana y se pierde juntos: basta que caiga uno, o quedarse sin
        // turnos antes de reunir el oro.
        const agotados = s.turnsLeft.host <= 0 && s.turnsLeft.guest <= 0;
        if (me.hp <= 0 || rival.hp <= 0) s.result = "lost";
        else if (s.explore) {
          // Sin reloj: se gana al descubrir casi todo el mapa.
          if (descubierto(s) >= EXPLORE_GOAL) s.result = "won";
          else if (agotados) s.result = "lost";
        } else if (me.gold + rival.gold >= TEAM_GOAL) s.result = "won";
        else if (agotados || !hayBotin(s)) s.result = "lost";
        if (s.result) return fin(null);
        return {
          ok: true,
          state: s,
          turn: rivalSide,
          winner: null,
          finished: false,
        };
      }

      if (rival.hp <= 0) return fin(side);
      if (me.hp <= 0) return fin(rivalSide);

      // Sin turnos o sin botín, gana quien más oro lleve encima.
      const agotado = s.turnsLeft.host <= 0 && s.turnsLeft.guest <= 0;
      if (agotado || !hayBotin(s)) {
        // Gana quien más oro tenga; a igualdad, quien más experiencia, y
        // luego quien más vida conserve. Con el mapa en espejo los empates a
        // oro eran frecuentes.
        const diff =
          me.gold - rival.gold || me.xp - rival.xp || me.hp - rival.hp;
        return fin(diff === 0 ? null : diff > 0 ? side : rivalSide);
      }

      return {
        ok: true,
        state: s,
        turn: rivalSide,
        winner: null,
        finished: false,
      };
    },
  });
};

export const dungeon = makeDungeon("duel");
export const dungeonCoop = makeDungeon("coop");
export const dungeonExplore = makeDungeon("explore");
