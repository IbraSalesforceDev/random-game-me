"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { LuArrowRight, LuBot, LuPlus } from "react-icons/lu";
import GameIcon, { GAME_IDS } from "@/components/GameIcon";
import InstallHint from "@/components/InstallHint";
import { Button, Eyebrow, Panel, Spinner } from "@/components/ui";
import { createGame, saveToken } from "@/lib/client/session";
import { BOT_LABEL, BOT_LEVELS, type BotLevel } from "@/lib/games/types";

/** Rayitas de dificultad bajo cada nivel del bot. */
function Bars({ n }: { n: number }) {
  return (
    <span className="flex items-end gap-0.5" aria-hidden>
      {[1, 2, 3].map((i) => (
        <span
          key={i}
          className={`w-1 rounded-full ${i <= n ? "bg-current" : "bg-current opacity-20"}`}
          style={{ height: 4 + i * 3 }}
        />
      ))}
    </span>
  );
}

export default function Home() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState<"create" | "join" | BotLevel | null>(null);
  const [error, setError] = useState<string | null>(null);

  const create = async (level?: BotLevel) => {
    setBusy(level ?? "create");
    setError(null);
    try {
      const game = await createGame(level);
      saveToken(game.code, game.token);
      router.push(`/game/${game.code}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo crear la partida");
      setBusy(null);
    }
  };

  const join = (event: React.FormEvent) => {
    event.preventDefault();
    if (code.length < 4) return;
    setBusy("join");
    router.push(`/game/${code}`);
  };

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col px-5 pt-12 pb-8">
      <header className="animate-rise flex flex-col items-center text-center">
        <span className="relative">
          <span className="absolute inset-0 -z-10 rounded-[1.6rem] bg-emerald-400/30 blur-2xl" />
          <img
            src="/icons/icon-192.png"
            alt=""
            className="size-20 rounded-[1.6rem] shadow-[0_18px_40px_-16px_rgba(0,0,0,0.9)] ring-1 ring-white/15"
          />
        </span>
        <h1 className="mt-5 text-5xl font-semibold tracking-[-0.04em]">Piques</h1>
        <p className="mt-2 text-balance text-foam/60">Juegos para dos, cada uno desde su móvil.</p>

        {/* Lo que hay dentro, de un vistazo: los juegos en fila. */}
        <div className="mt-5 flex items-center gap-1.5">
          {GAME_IDS.map((id) => (
            <GameIcon key={id} id={id} size="sm" />
          ))}
        </div>
      </header>

      {error && (
        <p className="animate-rise mt-8 rounded-2xl bg-red-500/10 px-4 py-3 text-center text-sm text-red-200 ring-1 ring-inset ring-red-400/25">
          {error}
        </p>
      )}

      <section className="mt-10 flex flex-col gap-4">
        <Button
          onClick={() => create()}
          disabled={busy !== null}
          className="animate-rise w-full py-5 text-xl [animation-delay:60ms]"
        >
          {busy === "create" ? <Spinner /> : <LuPlus className="size-6" />}
          {busy === "create" ? "Creando…" : "Crear partida"}
        </Button>

        <Panel className="animate-rise p-4 [animation-delay:120ms]">
          <Eyebrow>¿Te han pasado un código?</Eyebrow>
          <form onSubmit={join} className="mt-3 flex gap-2">
            <input
              value={code}
              onChange={(e) =>
                setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 4))
              }
              placeholder="ABCD"
              aria-label="Código de la sala"
              inputMode="text"
              autoCapitalize="characters"
              autoComplete="off"
              spellCheck={false}
              className="min-w-0 flex-1 rounded-2xl bg-ink/70 px-4 py-3 text-center font-mono text-2xl font-semibold tracking-[0.35em] uppercase ring-1 ring-inset ring-white/10 outline-none transition placeholder:text-foam/20 focus:ring-2 focus:ring-emerald-300/70"
            />
            <Button
              type="submit"
              variant="secondary"
              size="md"
              disabled={code.length < 4 || busy !== null}
              className="px-5"
            >
              {busy === "join" ? <Spinner /> : "Entrar"}
              {busy !== "join" && <LuArrowRight className="size-4" />}
            </Button>
          </form>
        </Panel>

        <Panel className="animate-rise p-4 [animation-delay:180ms]">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-sky-400/15 text-sky-300 ring-1 ring-inset ring-sky-300/25">
              <LuBot className="size-5" />
            </span>
            <div>
              <p className="font-semibold">Jugar contra el bot</p>
              <p className="text-sm text-foam/55">Sin esperar a nadie. Elige cómo de duro:</p>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2">
            {BOT_LEVELS.map((level, i) => (
              <Button
                key={level}
                variant="secondary"
                size="md"
                onClick={() => create(level)}
                disabled={busy !== null}
                className="flex-col gap-1.5 py-3"
              >
                {busy === level ? <Spinner className="size-4" /> : <Bars n={i + 1} />}
                <span className="text-sm">{BOT_LABEL[level]}</span>
              </Button>
            ))}
          </div>
        </Panel>
      </section>

      <div className="mt-6 animate-rise [animation-delay:240ms]">
        <InstallHint />
      </div>

      <p className="mt-auto pt-8 text-center text-xs text-foam/55">
        Sin registro. Crea una sala y pásale el código a quien quieras.
      </p>
    </main>
  );
}
