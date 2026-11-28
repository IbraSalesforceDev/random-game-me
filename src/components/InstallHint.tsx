"use client";

import { useEffect, useState } from "react";

/** El evento que Chrome y Android lanzan cuando la app se puede instalar. */
type InstallPrompt = Event & { prompt: () => Promise<void>; userChoice: Promise<unknown> };

const HIDE_KEY = "piques:install-hint-hidden";

/**
 * Invitación a instalar la app en la pantalla de inicio. En Android hay un
 * botón que lanza el diálogo del sistema; en iPhone no existe ese diálogo,
 * así que se explica el gesto. No sale si ya está instalada o si se cerró.
 */
export default function InstallHint() {
  const [prompt, setPrompt] = useState<InstallPrompt | null>(null);
  const [ios, setIos] = useState(false);
  const [hidden, setHidden] = useState(true);

  useEffect(() => {
    const instalada =
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    let cerrada = false;
    try {
      cerrada = localStorage.getItem(HIDE_KEY) === "1";
    } catch {
      // Navegación privada: se enseña igual, no pasa nada.
    }
    if (instalada || cerrada) return;

    // Los iPad recientes se presentan como Mac; se distinguen por el táctil.
    const esIos =
      /iPhone|iPad|iPod/.test(navigator.userAgent) ||
      (navigator.userAgent.includes("Macintosh") && navigator.maxTouchPoints > 1);
    setIos(esIos);
    setHidden(!esIos);

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setPrompt(e as InstallPrompt);
      setHidden(false);
    };
    const onInstalled = () => setHidden(true);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (hidden || (!prompt && !ios)) return null;

  const cerrar = () => {
    setHidden(true);
    try {
      localStorage.setItem(HIDE_KEY, "1");
    } catch {
      // Sin almacenamiento sólo dura hasta recargar.
    }
  };

  return (
    <div
      data-install-hint
      className="flex items-center gap-3 rounded-3xl bg-white/[0.035] px-4 py-3 text-sm ring-1 ring-inset ring-white/[0.08]"
    >
      <img src="/icons/icon-192.png" alt="" className="size-10 shrink-0 rounded-xl" />
      <div className="flex-1">
        <p className="font-semibold">Tenla en tu pantalla de inicio</p>
        {prompt ? (
          <p className="text-foam/60">Se abre a pantalla completa, como una app.</p>
        ) : (
          <p className="text-foam/60">
            Toca <ShareIcon /> <span className="font-semibold text-foam/80">Compartir</span> y luego{" "}
            <span className="font-semibold text-foam/80">«Añadir a pantalla de inicio»</span>.
          </p>
        )}
      </div>
      {prompt ? (
        <button
          type="button"
          onClick={async () => {
            await prompt.prompt();
            setPrompt(null);
            setHidden(true);
          }}
          className="shrink-0 rounded-xl bg-linear-to-b from-emerald-300 to-emerald-500 px-3 py-2 font-semibold text-emerald-950 active:scale-[0.98]"
        >
          Instalar
        </button>
      ) : null}
      <button
        type="button"
        onClick={cerrar}
        aria-label="Cerrar"
        className="shrink-0 self-start px-1 text-lg leading-none text-foam/40"
      >
        ×
      </button>
    </div>
  );
}

/** El icono de compartir de iOS, para que se reconozca de un vistazo. */
function ShareIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className="inline size-4 -translate-y-px fill-none stroke-current stroke-2 text-sky-300"
    >
      <path d="M12 3v12M8 7l4-4 4 4M5 11v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-8" />
    </svg>
  );
}
