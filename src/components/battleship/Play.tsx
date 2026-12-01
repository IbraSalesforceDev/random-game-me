"use client";

import { useEffect, useRef, useState } from "react";
import { LuCrosshair } from "react-icons/lu";
import Board, { type CellMark } from "@/components/battleship/Board";
import Thinking from "@/components/Thinking";
import { buttonClass } from "@/components/ui";
import TurnBanner from "@/components/TurnBanner";
import {
  cellKey,
  coordLabel,
  FLEET,
  type Ship,
  shipCells,
  shipKind,
} from "@/lib/games/battleship/rules";
import type { BattleshipView } from "@/lib/games/battleship/module";
import type { PlayerView } from "@/lib/server/games";

type Props = {
  /** Estado de la sala: de quién es el turno, si acabó la partida. */
  view: PlayerView;
  /** Estado del juego filtrado para este jugador. */
  game: BattleshipView;
  onFire: (x: number, y: number) => Promise<void>;
  thinking: boolean;
};

/** Vibra si el móvil lo permite. En iPhone no existe y no pasa nada. */
function buzz(pattern: number | number[]) {
  if (
    typeof navigator !== "undefined" &&
    typeof navigator.vibrate === "function"
  ) {
    navigator.vibrate(pattern);
  }
}

function shipAt(ships: Ship[], x: number, y: number): Ship | undefined {
  const key = cellKey(x, y);
  return ships.find((s) => shipCells(s).some((c) => cellKey(c.x, c.y) === key));
}

function opponentMarks(game: BattleshipView): Record<string, CellMark> {
  const marks: Record<string, CellMark> = {};
  for (const shot of game.yourShots) {
    marks[cellKey(shot.x, shot.y)] = shot.hit ? "hit" : "miss";
  }
  // Al hundir un barco se revela entero.
  for (const ship of game.opponentSunk) {
    for (const c of shipCells(ship)) marks[cellKey(c.x, c.y)] = "sunk";
  }
  return marks;
}

function ownMarks(game: BattleshipView): Record<string, CellMark> {
  const marks: Record<string, CellMark> = {};
  for (const ship of game.yourShips) {
    for (const c of shipCells(ship)) marks[cellKey(c.x, c.y)] = "ship";
  }
  for (const shot of game.shotsAgainstYou) {
    marks[cellKey(shot.x, shot.y)] = shot.hit ? "hit" : "miss";
  }
  for (const ship of game.yourShips.filter((s) =>
    game.yourSunk.includes(s.id),
  )) {
    for (const c of shipCells(ship)) marks[cellKey(c.x, c.y)] = "sunk";
  }
  return marks;
}

function FleetStatus({ sunkIds, title }: { sunkIds: string[]; title: string }) {
  return (
    <div className="flex flex-col gap-1 text-[0.65rem]">
      <span className="text-xs font-semibold tracking-wider text-foam/60 uppercase">
        {title}
      </span>
      <div className="flex justify-between gap-1">
        {FLEET.map((kind) => {
          const sunk = sunkIds.includes(kind.id);
          return (
            <span
              key={kind.id}
              className={[
                "rounded-full px-1.5 py-0.5 whitespace-nowrap ring-1 ring-inset",
                sunk
                  ? "bg-sunk/60 text-foam/50 line-through ring-sunk"
                  : "bg-white/[0.05] text-foam/80 ring-white/10",
              ].join(" ")}
            >
              {kind.name}
            </span>
          );
        })}
      </div>
    </div>
  );
}

export default function Play({ view, game, onFire, thinking }: Props) {
  const [target, setTarget] = useState<{ x: number; y: number } | null>(null);
  const [firing, setFiring] = useState(false);

  const marks = opponentMarks(game);
  const alreadyShot = (x: number, y: number) => cellKey(x, y) in marks;

  const shoot = async () => {
    if (!target) return;
    setFiring(true);
    try {
      await onFire(target.x, target.y);
      setTarget(null);
    } finally {
      setFiring(false);
    }
  };

  const lastShot = game.yourShots.at(-1);

  // Último ataque recibido. El tablero propio queda fuera de pantalla en el
  // móvil, así que el aviso sube aquí arriba en vez de quedarse abajo.
  const lastAgainstYou = game.shotsAgainstYou.at(-1);
  const shipStruck = lastAgainstYou?.hit
    ? shipAt(game.yourShips, lastAgainstYou.x, lastAgainstYou.y)
    : undefined;
  // Si el barco alcanzado ya está hundido, fue este disparo el que lo remató.
  const sankYourShip = shipStruck
    ? game.yourSunk.includes(shipStruck.id)
    : false;

  const receivedCount = game.shotsAgainstYou.length;
  const isFirstRender = useRef(true);

  // Los dos tableros no caben a la vez sin hacer scroll: van en pestañas.
  // La tuya se marca con un punto si te han disparado desde la última vez que
  // la miraste; no se cambia sola, que te quitaría el tablero mientras apuntas.
  const [tab, setTab] = useState<"rival" | "mine">("rival");
  const [seenCount, setSeenCount] = useState(receivedCount);
  useEffect(() => {
    if (tab === "mine") setSeenCount(receivedCount);
  }, [tab, receivedCount]);
  const unseen = tab === "rival" && receivedCount > seenCount;

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (lastAgainstYou?.hit) buzz(sankYourShip ? [90, 60, 90, 60, 160] : [70]);
    // `receivedCount` es la señal de «ha llegado un disparo nuevo».
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [receivedCount]);

  // Aviso corto al recuperar el turno, por si dejaste el móvil en la mesa.
  const hadTurn = useRef(view.yourTurn);
  useEffect(() => {
    if (view.yourTurn && !hadTurn.current) buzz(45);
    hadTurn.current = view.yourTurn;
  }, [view.yourTurn]);

  return (
    <div className="flex flex-col gap-3">
      <TurnBanner yourTurn={view.yourTurn}>
        {view.yourTurn ? (
          <>
            <LuCrosshair
              className="size-5 shrink-0 text-emerald-300"
              aria-hidden
            />
            Tu turno — ¡dispara!
          </>
        ) : (
          <>
            Turno del rival
            <Thinking active={thinking} />
          </>
        )}
      </TurnBanner>

      {lastAgainstYou && (
        // La `key` cambia con cada disparo recibido, lo que reinicia la animación.
        <div
          key={receivedCount}
          className={[
            "rounded-xl px-4 py-3 text-center",
            // El fallo llevaba el mismo `bg-sea-800` del que arranca el fondo
            // de la página: una caja invisible sobre su propio color. Ahora es
            // azul de gota y late entre dos tonos, porque quieto seguía siendo
            // agua sobre agua y la vista no subía hasta aquí.
            lastAgainstYou.hit
              ? `animate-alert-hit ${sankYourShip ? "bg-sunk" : "bg-hit/85"} text-white`
              : "animate-alert-miss bg-water/[0.18] text-foam ring-1 ring-water/70",
          ].join(" ")}
        >
          <p className="font-bold">
            {sankYourShip
              ? `☠️ ¡Te han hundido el ${shipStruck && shipKind(shipStruck.id)?.name}!`
              : lastAgainstYou.hit
                ? `💥 ¡Tocado tu ${shipStruck && shipKind(shipStruck.id)?.name}!`
                : "💧 El rival ha fallado"}
          </p>
          <p className="text-sm opacity-80">
            Te dispararon a{" "}
            <span className="font-mono font-bold tracking-wider">
              {coordLabel(lastAgainstYou.x, lastAgainstYou.y)}
            </span>
            {tab === "mine" ? ", marcado abajo" : ", míralo en «Mi flota»"}
          </p>
        </div>
      )}

      <div
        role="tablist"
        aria-label="Tablero"
        className="grid grid-cols-2 gap-1 rounded-2xl bg-white/[0.04] p-1 ring-1 ring-inset ring-white/[0.08]"
      >
        {(
          [
            ["rival", "Tablero rival"],
            ["mine", "Mi flota"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={[
              "relative flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold transition",
              tab === id
                ? "bg-white/[0.1] text-foam shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
                : "text-foam/60 hover:text-foam/85",
            ].join(" ")}
          >
            {label}
            {id === "mine" && unseen && (
              <span
                aria-label="disparos nuevos"
                className={`size-2 rounded-full ${lastAgainstYou?.hit ? "bg-hit" : "bg-water"}`}
              />
            )}
          </button>
        ))}
      </div>

      {tab === "rival" ? (
        <section className="flex flex-col gap-2">
          <Board
            marks={marks}
            // Del rival sólo se conoce la forma de lo ya hundido.
            ships={game.opponentSunk.map((ship) => ({ ship, tone: "sunk" }))}
            selected={target}
            disabled={!view.yourTurn || firing}
            onCell={(x, y) => !alreadyShot(x, y) && setTarget({ x, y })}
          />
          <FleetStatus
            sunkIds={game.opponentSunk.map((s) => s.id)}
            title="Su flota"
          />
          {target ? (
            <button
              type="button"
              onClick={shoot}
              disabled={!view.yourTurn || firing}
              className={buttonClass("danger", "lg")}
            >
              <LuCrosshair className="size-5" aria-hidden />
              ¡Fuego a {coordLabel(target.x, target.y)}!
            </button>
          ) : (
            // Sin objetivo no hay botón que pulsar: una pista del mismo alto,
            // para que el tablero no salte al elegir casilla.
            <p className="flex min-h-[3.75rem] items-center justify-center gap-2 rounded-2xl border border-dashed border-white/15 px-4 text-center text-sm font-medium text-foam/60">
              <LuCrosshair className="size-4 shrink-0" aria-hidden />
              {view.yourTurn
                ? "Toca una casilla del tablero rival para apuntar"
                : "Espera tu turno"}
            </p>
          )}
          {lastShot && (
            <p className="text-center text-xs text-foam/60">
              Tu último disparo: {coordLabel(lastShot.x, lastShot.y)} →{" "}
              {!lastShot.hit
                ? "agua"
                : game.opponentSunk.some((s) =>
                      shipCells(s).some(
                        (c) => c.x === lastShot.x && c.y === lastShot.y,
                      ),
                    )
                  ? "¡hundido!"
                  : "¡tocado!"}
            </p>
          )}
        </section>
      ) : (
        <section className="flex flex-col gap-2">
          <Board
            marks={ownMarks(game)}
            ships={game.yourShips.map((ship) => ({
              ship,
              tone: game.yourSunk.includes(ship.id) ? "sunk" : "normal",
            }))}
            highlight={
              lastAgainstYou
                ? { x: lastAgainstYou.x, y: lastAgainstYou.y }
                : null
            }
          />
          <FleetStatus sunkIds={game.yourSunk} title="Tus barcos" />
        </section>
      )}
    </div>
  );
}
