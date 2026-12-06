"use client";

import Link from "next/link";
import { useState } from "react";
import type { IconType } from "react-icons";
import {
  GiBrokenShield,
  GiLaurelsTrophy,
  GiShakingHands,
  GiSkullCrossedBones,
} from "react-icons/gi";
import {
  LuBot,
  LuCheck,
  LuChevronLeft,
  LuCopy,
  LuLayoutGrid,
  LuRotateCcw,
  LuShare2,
  LuTriangleAlert,
  LuUser,
} from "react-icons/lu";
import Placement from "@/components/battleship/Placement";
import Play from "@/components/battleship/Play";
import Checkers from "@/components/checkers/Checkers";
import Connect4 from "@/components/connect4/Connect4";
import Domino from "@/components/domino/Domino";
import Dungeon from "@/components/dungeon/Dungeon";
import { Medallion, TokenDefs, WoodPanel } from "@/components/dungeon/Token";
import GameIcon from "@/components/GameIcon";
import GamePicker from "@/components/GamePicker";
import Scoreboard from "@/components/Scoreboard";
import TicTacToe from "@/components/tictactoe/TicTacToe";
import { ButtonLink } from "@/components/ButtonLink";
import { Button, Chip, Eyebrow, Panel, Spinner } from "@/components/ui";
import { chooseGame, requestRematch, sendMove } from "@/lib/client/session";
import { useGame } from "@/lib/client/useGame";
import type { BattleshipView } from "@/lib/games/battleship/module";
import type { Ship } from "@/lib/games/battleship/rules";
import type { CheckersView } from "@/lib/games/checkers/module";
import type { Connect4View } from "@/lib/games/connect4/module";
import type { DominoView } from "@/lib/games/domino/module";
import type { End, Tile } from "@/lib/games/domino/rules";
import type { DungeonView } from "@/lib/games/dungeon/module";
import { MONSTER } from "@/lib/games/dungeon/rules";
import type { TicTacToeView } from "@/lib/games/tictactoe/module";
import { BOT_LABEL, type Side } from "@/lib/games/types";
import type { PlayerView } from "@/lib/server/games";

/** Sala de espera: el código bien grande y dos formas de pasarlo. */
function ShareCode({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async (what: string) => {
    try {
      await navigator.clipboard.writeText(what);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Sin permiso de portapapeles: el código sigue a la vista.
    }
  };

  const share = async () => {
    const url = window.location.href;
    const text = `¡Échame un pique! Código: ${code}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: "Piques", text, url });
        return;
      } catch {
        // El usuario canceló el diálogo: caemos al portapapeles.
      }
    }
    await copy(url);
  };

  return (
    // Centrado en la pantalla: es lo único que hay mientras esperas.
    <div className="flex flex-1 flex-col justify-center gap-6 pb-12">
      <Duel />
      <Panel className="animate-rise flex flex-col items-center px-5 pt-7 pb-5 text-center [animation-delay:60ms]">
        <span className="flex items-center gap-2 text-sm font-medium text-foam/70">
          <span className="relative flex size-2.5" aria-hidden>
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-amber-300/70" />
            <span className="relative inline-flex size-2.5 rounded-full bg-amber-300" />
          </span>
          Esperando a tu rival
        </span>

        <Eyebrow className="mt-6">Código de la sala</Eyebrow>
        <div className="mt-3 flex gap-2" aria-label={`Código ${code}`}>
          {code.split("").map((ch, i) => (
            <span
              key={i}
              className="grid h-[4.5rem] w-14 place-items-center rounded-2xl bg-ink/80 font-mono text-4xl font-semibold ring-1 ring-inset ring-white/10 shadow-[inset_0_-10px_20px_rgba(255,255,255,0.03)]"
            >
              {ch}
            </span>
          ))}
        </div>

        <div className="mt-7 grid w-full grid-cols-2 gap-2">
          <Button size="md" onClick={share}>
            <LuShare2 className="size-4" /> Compartir
          </Button>
          <Button size="md" variant="secondary" onClick={() => copy(code)}>
            {copied ? (
              <LuCheck className="size-4 text-emerald-300" />
            ) : (
              <LuCopy className="size-4" />
            )}
            {copied ? "¡Copiado!" : "Copiar"}
          </Button>
        </div>
      </Panel>
      <p className="animate-rise px-6 text-center text-sm text-foam/60 [animation-delay:80ms]">
        En cuanto abra el enlace o meta el código, la partida empieza para los
        dos.
      </p>
    </div>
  );
}

/**
 * Tú contra un hueco que late: se entiende de un vistazo que falta alguien.
 * Los puntos del medio son los mismos de «está pensando».
 */
function Duel() {
  return (
    <div
      className="animate-rise flex items-center justify-center gap-4"
      aria-hidden
    >
      <div className="flex flex-col items-center gap-2">
        <span className="grid size-16 place-items-center rounded-full bg-linear-to-b from-emerald-300 to-emerald-500 text-emerald-950 shadow-[0_12px_32px_-12px_rgba(16,185,129,0.8)]">
          <LuUser className="size-7" />
        </span>
        <span className="text-xs font-semibold text-foam/70">Tú</span>
      </div>
      <span className="animate-think mb-6 flex gap-1.5">
        <span className="size-1.5 rounded-full bg-foam/70" />
        <span className="size-1.5 rounded-full bg-foam/70" />
        <span className="size-1.5 rounded-full bg-foam/70" />
      </span>
      <div className="flex flex-col items-center gap-2">
        <span className="relative grid size-16 place-items-center">
          <span className="absolute inset-0 animate-ping rounded-full bg-amber-300/15 [animation-duration:2s]" />
          <span className="relative grid size-16 place-items-center rounded-full border-2 border-dashed border-amber-300/60 font-mono text-2xl font-semibold text-amber-200/80">
            ?
          </span>
        </span>
        <span className="text-xs font-semibold text-foam/70">Rival</span>
      </div>
    </div>
  );
}

function Waiting({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center gap-4 py-10 text-center text-foam/60">
      <Spinner className="size-7 text-emerald-300" />
      <p>{message}</p>
    </div>
  );
}

/**
 * Por qué acabó una partida de mazmorra: quién cayó y ante qué, y lo que
 * llevaba cada uno. «La mazmorra os ha vencido» a secas no explicaba nada.
 */
function DungeonSummary({ game, you }: { game: DungeonView; you: Side }) {
  const last = game.last;
  const yo = game.you.hp <= 0;
  const otro = game.rival.hp <= 0;
  // El monstruo que dio el último golpe a ese lado en la ronda final.
  const verdugo = (lado: Side) => {
    const b = [...(last?.bites ?? [])].reverse().find((x) => x.who === lado);
    return b ? MONSTER[b.kind].name : null;
  };
  const yoLado = you;
  const otroLado: Side = you === "host" ? "guest" : "host";
  let causa = "";
  if (yo) {
    const m = game.coop ? verdugo(yoLado) : null;
    causa = m
      ? `Caíste ante ${m}.`
      : game.coop
        ? "Caíste."
        : last?.hit?.what === "hero"
          ? "El rival acabó contigo."
          : "Caíste ante los monstruos.";
  } else if (otro) {
    const m = game.coop ? verdugo(otroLado) : null;
    causa = game.coop
      ? m
        ? `Tu compañero cayó ante ${m}.`
        : "Tu compañero cayó."
      : "Acabaste con el rival.";
  } else if (game.explore) {
    causa = `Descubristeis el ${Math.floor(game.explored * 100)} % de la mazmorra.`;
  } else if (game.coop) {
    causa =
      game.you.gold + game.rival.gold >= game.goal
        ? `Reunisteis ${game.you.gold + game.rival.gold} de oro.`
        : game.turnsLeft <= 0
          ? "Se acabaron los turnos antes de llegar a la meta."
          : "No quedaba botín para llegar a la meta.";
  } else {
    const porque =
      game.turnsLeft <= 0 ? "Se acabaron los turnos" : "No quedaba botín";
    causa =
      game.you.gold !== game.rival.gold
        ? `${porque}: gana quien más oro tiene.`
        : game.you.xp !== game.rival.xp
          ? `${porque} y empatasteis a oro: decide la experiencia (tú ${game.you.xp} · rival ${game.rival.xp}).`
          : game.you.hp !== game.rival.hp
            ? `${porque} y empatasteis a oro y experiencia: decide la vida.`
            : `${porque} y quedasteis iguales en oro, experiencia y vida: empate.`;
  }
  const dato = game.coop
    ? game.explore
      ? `Descubierto ${Math.floor(game.explored * 100)} % · oro ${game.you.gold + game.rival.gold}`
      : `Oro del equipo ${game.you.gold + game.rival.gold} · meta ${game.goal}`
    : `Oro: tú ${game.you.gold} · rival ${game.rival.gold}`;
  return (
    <div className="relative mt-3 flex flex-col gap-0.5 text-sm">
      <p className="font-display text-[0.8rem] text-balance text-[#e8d5a8]/80">
        {causa}
      </p>
      <p className="font-display text-[#d4a94f] tabular-nums">{dato}</p>
    </div>
  );
}

/** Reparte la partida en curso al componente del juego elegido. */
function ActiveGame({
  view,
  move,
  thinking,
}: {
  view: PlayerView;
  move: (m: unknown) => Promise<void>;
  /** El bot está a media tanda: lo avisan los carteles de turno. */
  thinking: boolean;
}) {
  if (view.game === "battleship") {
    const game = view.gameView as BattleshipView;
    if (game.phase === "placing") {
      return game.yourFleetReady ? (
        <Waiting message="Flota lista. Esperando a que el rival coloque la suya…" />
      ) : (
        <Placement
          onConfirm={(ships: Ship[]) => move({ type: "ships", ships })}
        />
      );
    }
    return (
      <Play
        view={view}
        game={game}
        thinking={thinking}
        onFire={(x, y) => move({ type: "fire", x, y })}
      />
    );
  }

  if (view.game === "connect4") {
    return (
      <Connect4
        view={view}
        game={view.gameView as Connect4View}
        thinking={thinking}
        onDrop={(col) => move({ type: "drop", col })}
      />
    );
  }

  if (view.game === "domino") {
    return (
      <Domino
        view={view}
        game={view.gameView as DominoView}
        thinking={thinking}
        onPlay={(tile: Tile, end: End) => move({ type: "play", tile, end })}
        onDraw={() => move({ type: "draw" })}
        onPass={() => move({ type: "pass" })}
      />
    );
  }

  if (
    view.game === "dungeon" ||
    view.game === "dungeon_coop" ||
    view.game === "dungeon_explore"
  ) {
    return (
      <Dungeon
        view={view}
        game={view.gameView as DungeonView}
        thinking={thinking}
        onAct={(to) => move({ type: "act", to })}
        onWait={() => move({ type: "wait" })}
      />
    );
  }

  if (view.game === "checkers") {
    return (
      <Checkers
        view={view}
        game={view.gameView as CheckersView}
        thinking={thinking}
        onMove={(from, to) => move({ type: "move", from, to })}
      />
    );
  }

  if (view.game === "tictactoe") {
    return (
      <TicTacToe
        view={view}
        game={view.gameView as TicTacToeView}
        thinking={thinking}
        onMark={(cell) => move({ type: "mark", cell })}
      />
    );
  }

  return <Waiting message="Preparando la partida…" />;
}

/**
 * Lo que el bot «tarda en pensar» su primera jugada. Va aparte de la pausa
 * entre encadenadas: cuando sólo contesta una vez —el tres en raya, el conecta
 * 4— no hay nada que seguir con la vista, y una respuesta demasiado pegada a
 * la tuya no llega a leerse como el turno del rival.
 */
const THINK_MS: Record<string, number> = {
  // En el dominó su jugada es una ficha que aparece en un extremo de la
  // cadena mientras tú miras tu mano, y encima hay un aviso que leer: necesita
  // algo más de aire que un tablero donde el cambio te salta a la vista.
  domino: 1300,
};
const DEFAULT_THINK_MS = 1000;
/**
 * Pausa entre jugadas encadenadas. En las damas una cadena de capturas es un
 * mismo movimiento seguido y ese ritmo va bien, pero en el hundir la flota
 * cada disparo extra es una decisión aparte: encadenados así parecían una
 * ráfaga y no un rival apuntando otra vez.
 */
const CHAIN_MS: Record<string, number> = { battleship: 1000, domino: 1000 };
const DEFAULT_CHAIN_MS = 620;
const sleep = (ms: number) => new Promise((r) => window.setTimeout(r, ms));

type Outcome = { Icon: IconType; title: string; tone: string; glow: string };

/**
 * Botones de la pantalla final en la mazmorra. Se aplican sobre la variante
 * «ghost», que no trae fondo propio con el que pelearse.
 */
const MADERA_BTN =
  "bg-linear-to-b from-[#7a4a22] to-[#3a200c] text-[#f7e3a1]! font-display tracking-wide ring-1 ring-[#d4a94f]/70 shadow-[0_10px_24px_-10px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.2)]";
const MADERA_BTN_OSCURA =
  "bg-linear-to-b from-[#2e1d10] to-[#1a100a] text-[#e8d5a8]! font-display tracking-wide ring-1 ring-inset ring-[#d4a94f]/45 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]";

const OUTCOME: Record<"won" | "lost" | "draw", Outcome> = {
  won: {
    Icon: GiLaurelsTrophy,
    title: "¡Has ganado!",
    tone: "bg-emerald-400/15 text-emerald-300 ring-emerald-300/40",
    glow: "rgba(52,211,153,0.35)",
  },
  lost: {
    Icon: GiBrokenShield,
    title: "Has perdido",
    tone: "bg-rose-400/15 text-rose-300 ring-rose-300/40",
    glow: "rgba(251,113,133,0.28)",
  },
  draw: {
    Icon: GiShakingHands,
    title: "Empate",
    tone: "bg-sky-400/15 text-sky-300 ring-sky-300/40",
    glow: "rgba(56,189,248,0.25)",
  },
};

/** En equipo el resultado es de los dos, así que se cuenta en plural. */
const TEAM_OUTCOME: Record<"won" | "lost" | "draw", Outcome> = {
  won: { ...OUTCOME.won, title: "¡Lo habéis conseguido!" },
  lost: {
    ...OUTCOME.lost,
    Icon: GiSkullCrossedBones,
    title: "La mazmorra os ha vencido",
  },
  draw: OUTCOME.draw,
};

export default function GameClient({ code }: { code: string }) {
  const { view, setView, error, setError, ready, refresh, freeze } =
    useGame(code);
  const [notice, setNotice] = useState<string | null>(null);
  const [thinking, setThinking] = useState(false);

  const guard = async (action: () => Promise<void>) => {
    try {
      await action();
      setNotice(null);
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "Algo ha fallado");
      // El servidor manda: recargamos el estado real tras un rechazo.
      void refresh();
    }
  };

  if (error) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-5 p-6 text-center">
        <span className="animate-pop grid size-16 place-items-center rounded-full bg-amber-400/15 text-amber-300 ring-1 ring-inset ring-amber-300/40">
          <LuTriangleAlert className="size-7" />
        </span>
        <h1 className="text-2xl font-semibold tracking-tight">Vaya…</h1>
        <p className="text-foam/65">{error}</p>
        <ButtonLink href="/" size="md" onClick={() => setError(null)}>
          Volver al inicio
        </ButtonLink>
      </main>
    );
  }

  if (!ready || !view) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-md items-center justify-center p-6">
        <Waiting message="Entrando en la sala…" />
      </main>
    );
  }

  // El bot juega toda su tanda dentro de una petición, así que el servidor
  // devuelve el camino recorrido. Se enseña paso a paso: si no, una cadena de
  // capturas aparecería resuelta de golpe y no se vería lo que ha pasado.
  const move = (m: unknown) =>
    guard(async () => {
      const { view: final, replay } = await sendMove(code, m);

      if (replay.length <= 1) {
        setView(final);
        return;
      }

      const juego = view.game ?? "";
      const thinkMs = THINK_MS[juego] ?? DEFAULT_THINK_MS;
      const chainMs = CHAIN_MS[juego] ?? DEFAULT_CHAIN_MS;

      freeze(true);
      setThinking(true);
      try {
        for (const [i, step] of replay.entries()) {
          setView(step);
          // La pausa va entre jugadas, no después de la última: tu propia
          // jugada tiene que pintarse al momento.
          if (i < replay.length - 1) await sleep(i === 0 ? thinkMs : chainMs);
        }
      } finally {
        setThinking(false);
        freeze(false);
      }
      setView(final);
    });
  const outcome = view.outcome
    ? (view.cooperative ? TEAM_OUTCOME : OUTCOME)[view.outcome]
    : null;

  // La mazmorra viste toda la pantalla de madera y latón mientras se juega.
  const mazmorra =
    view.status !== "choosing" && Boolean(view.game?.startsWith("dungeon"));

  // Lo de dentro de la tarjeta final: igual en todos los juegos, sólo cambia
  // el marco (madera en la mazmorra, cristal en el resto).
  const resultado = outcome && (
    <>
      {/* Resplandor del color del resultado detrás del icono. */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-0 -top-24 h-64"
        style={{
          background: `radial-gradient(closest-side, ${mazmorra ? "rgba(214,169,79,0.3)" : outcome.glow}, transparent)`,
        }}
      />
      {mazmorra ? (
        // La misma ficha pintada del tablero, en grande.
        <span className="animate-pop relative mx-auto block size-24">
          <TokenDefs />
          <Medallion
            Icon={outcome.Icon}
            paint={
              view.outcome === "won"
                ? "gold"
                : view.outcome === "lost"
                  ? "red"
                  : "steel"
            }
            frame={view.outcome === "lost" ? "iron" : "wood"}
            className="size-full drop-shadow-[0_6px_14px_rgba(0,0,0,0.7)]"
          />
        </span>
      ) : (
        <span
          className={`animate-pop relative mx-auto grid size-24 place-items-center rounded-full ring-1 ring-inset ${outcome.tone}`}
        >
          <outcome.Icon className="size-12" />
        </span>
      )}
      <h1
        className={
          mazmorra
            ? "relative mt-5 font-display text-3xl font-bold text-[#f3dfae]"
            : "relative mt-5 text-3xl font-semibold tracking-tight"
        }
      >
        {outcome.title}
      </h1>
      <p
        className={`relative mt-1.5 flex items-center justify-center gap-2 ${mazmorra ? "font-display text-sm text-[#e8d5a8]/70" : "text-foam/60"}`}
      >
        {view.game && !mazmorra && <GameIcon id={view.game} size="sm" />}
        {view.gameName}
      </p>
      {view.game?.startsWith("dungeon") && view.gameView ? (
        <DungeonSummary game={view.gameView as DungeonView} you={view.you} />
      ) : null}
      <div className="relative mt-6">
        <Scoreboard
          tally={view.game ? view.scores[view.game] : undefined}
          team={view.cooperative}
          theme={mazmorra ? "dungeon" : "app"}
        />
      </div>
    </>
  );

  return (
    <main
      data-theme={mazmorra ? "dungeon" : undefined}
      className="mx-auto flex min-h-dvh max-w-md flex-col gap-4 px-4 pt-4 pb-8"
    >
      <header className="flex items-center gap-3">
        <Link
          href="/"
          aria-label="Salir"
          className={`grid size-10 shrink-0 place-items-center rounded-full ring-1 ring-inset transition active:scale-95 ${
            mazmorra
              ? "bg-[#1d140d] text-[#e8d5a8] ring-[#8a6a2a]/60 hover:text-[#f7e3a1]"
              : "bg-white/[0.05] text-foam/70 ring-white/10 hover:text-foam"
          }`}
        >
          <LuChevronLeft className="size-5" />
        </Link>
        <div className="flex min-w-0 flex-1 items-center gap-2">
          {view.game &&
            view.status !== "choosing" &&
            (mazmorra ? (
              // Engastado en un aro de latón, a juego con las fichas.
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-linear-to-br from-[#fff1b8] via-[#d4a94f] to-[#6b4a12] p-[2px] shadow-[0_2px_6px_rgba(0,0,0,0.7)]">
                <GameIcon
                  id={view.game}
                  size="sm"
                  className="size-full! rounded-full! from-[#7a4a22]! to-[#2e1a0a]! text-[#f7d77a]! ring-1 ring-black/60"
                />
              </span>
            ) : (
              <GameIcon id={view.game} size="sm" />
            ))}
          {mazmorra && view.gameName ? (
            // Dos líneas: «Mazmorra» de rótulo y el modo debajo, que en una
            // sola con letra de inscripción no cabía.
            <span className="flex min-w-0 flex-col leading-none">
              <span className="font-display text-[0.6rem] font-bold tracking-[0.18em] text-[#d4a94f] uppercase">
                Mazmorra
              </span>
              <span className="truncate font-display text-[1.05rem] font-bold text-[#f3dfae]">
                {view.gameName.split(" · ").pop()}
              </span>
            </span>
          ) : (
            <span className="truncate font-semibold tracking-tight">
              {view.status === "choosing" || !view.gameName
                ? "Piques"
                : view.gameName}
            </span>
          )}
        </div>
        {mazmorra ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1d140d] px-2.5 py-1 font-display text-xs font-bold text-[#e8d5a8] ring-1 ring-inset ring-[#8a6a2a]/60">
            {view.botLevel ? (
              <>
                <LuBot className="size-3.5 text-[#d4a94f]" aria-label="Bot" />{" "}
                {BOT_LABEL[view.botLevel]}
              </>
            ) : (
              <>
                <span className="text-[#e8d5a8]/55">Sala</span>
                <span className="font-mono font-semibold tracking-wider">
                  {view.code}
                </span>
              </>
            )}
          </span>
        ) : view.botLevel ? (
          <Chip>
            <LuBot className="size-3.5 text-sky-300" aria-label="Bot" />{" "}
            {BOT_LABEL[view.botLevel]}
          </Chip>
        ) : (
          <Chip>
            <span className="text-foam/45">Sala</span>
            <span className="font-mono font-semibold tracking-wider text-foam">
              {view.code}
            </span>
          </Chip>
        )}
      </header>

      {notice && (
        <p className="animate-rise flex items-center justify-center gap-2 rounded-2xl bg-amber-400/10 px-4 py-2.5 text-center text-sm text-amber-100 ring-1 ring-inset ring-amber-300/25">
          <LuTriangleAlert className="size-4 shrink-0 text-amber-300" />
          {notice}
        </p>
      )}

      {view.status === "waiting" && <ShareCode code={view.code} />}

      {view.status === "choosing" && (
        <GamePicker
          scores={view.scores}
          soloOnly={view.botLevel !== null}
          onChoose={(id) =>
            guard(async () => setView(await chooseGame(code, id)))
          }
        />
      )}

      {view.status === "playing" && (
        // Anclado arriba en todos los juegos: centrado, el cartel de turno
        // cambiaba de altura de un juego a otro.
        <div className="flex flex-1 flex-col pb-6">
          <ActiveGame view={view} move={move} thinking={thinking} />
        </div>
      )}

      {view.status === "finished" && outcome && (
        <div className="flex flex-col gap-3">
          {mazmorra ? (
            <WoodPanel
              big
              className="animate-rise"
              inner="relative overflow-hidden px-6 pt-9 pb-6 text-center"
            >
              {resultado}
            </WoodPanel>
          ) : (
            <Panel className="animate-rise relative overflow-hidden px-6 pt-9 pb-6 text-center">
              {resultado}
            </Panel>
          )}

          {/* Las dos primeras se quedan en la sala; salir se separa y se avisa. */}
          <Button
            variant={mazmorra ? "ghost" : "primary"}
            onClick={() =>
              guard(async () => setView(await requestRematch(code, true)))
            }
            className={`animate-rise w-full justify-start px-5 text-left [animation-delay:80ms] ${mazmorra ? MADERA_BTN : ""}`}
          >
            <LuRotateCcw className="size-5 shrink-0" />
            <span className="flex flex-col">
              Revancha
              <span className="text-sm font-medium opacity-70">
                Otra de {view.gameName?.toLowerCase()}
              </span>
            </span>
          </Button>
          <Button
            variant={mazmorra ? "ghost" : "secondary"}
            onClick={() =>
              guard(async () => setView(await requestRematch(code)))
            }
            className={`animate-rise w-full justify-start px-5 text-left [animation-delay:130ms] ${mazmorra ? MADERA_BTN_OSCURA : ""}`}
          >
            <LuLayoutGrid
              className={`size-5 shrink-0 ${mazmorra ? "text-[#d4a94f]" : "text-foam/70"}`}
            />
            <span className="flex flex-col">
              Cambiar de juego
              <span
                className={`text-sm font-medium ${mazmorra ? "text-[#e8d5a8]/55" : "text-foam/55"}`}
              >
                Volvéis a elegir
              </span>
            </span>
          </Button>

          <Link
            href="/"
            className={`mt-1 py-3 text-center text-sm underline underline-offset-4 transition ${mazmorra ? "font-display text-[#e8d5a8]/60 decoration-[#8a6a2a]/50 hover:text-[#e8d5a8]/80" : "text-foam/60 decoration-foam/20 hover:text-foam/70"}`}
          >
            {view.botLevel
              ? "Volver al inicio"
              : `Salir de la sala ${view.code}`}
          </Link>
        </div>
      )}
    </main>
  );
}
