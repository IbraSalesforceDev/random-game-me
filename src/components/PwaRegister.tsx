"use client";

import { useEffect } from "react";

/** Registra el service worker. Sólo en producción: en desarrollo estorba. */
export default function PwaRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {
      // Sin service worker la app funciona igual; sólo arranca algo más lenta.
    });
  }, []);
  return null;
}
