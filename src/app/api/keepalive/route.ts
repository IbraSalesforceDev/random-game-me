import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/server/supabase";

export const dynamic = "force-dynamic";

/**
 * Mantiene despierta la base de datos. El plan gratuito de Supabase pausa el
 * proyecto tras unos días sin actividad, y con la base dormida no se puede ni
 * crear una sala. Un cron de Vercel (ver `vercel.json`) llama aquí cada día.
 *
 * Antes era cada tres días y con una consulta `HEAD` que sólo contaba filas,
 * y aun así el proyecto se pausó: ahora es diario (el máximo del plan Hobby)
 * y lee una fila de verdad, que es actividad sin ninguna duda.
 *
 * Es pública a propósito: no devuelve nada de las partidas, sólo si la base
 * ha contestado.
 */
export async function GET() {
  try {
    const { error } = await supabaseAdmin().from("games").select("code").limit(1);
    // El motivo ayuda a saber qué pasa sin entrar a los registros: es el
    // código y el mensaje de Supabase («Invalid API key», «fetch failed»…),
    // nunca datos de partidas ni claves.
    if (error) {
      console.error("keepalive:", error);
      return NextResponse.json(
        { ok: false, code: error.code ?? null, reason: error.message, ...(await probe()) },
        { status: 503 },
      );
    }
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("keepalive:", e);
    return NextResponse.json(
      { ok: false, reason: e instanceof Error ? e.message : "error desconocido" },
      { status: 503 },
    );
  }
}

/**
 * Si ni siquiera hay conexión, `supabase-js` sólo dice «fetch failed». Aquí se
 * repite la llamada a mano para sacar la causa de red (ENOTFOUND: el host no
 * existe o el proyecto está parado; ECONNREFUSED; tiempo agotado) y el host al
 * que se llama, que ya es público: va en el JavaScript del navegador.
 */
async function probe(): Promise<{ host?: string; network?: string }> {
  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url) return {};
  let host: string | undefined;
  try {
    host = new URL(url).host;
    const res = await fetch(`${url}/rest/v1/`, { signal: AbortSignal.timeout(8000) });
    return { host, network: `HTTP ${res.status}` };
  } catch (e) {
    const cause = (e as { cause?: { code?: string; message?: string } }).cause;
    return {
      host,
      network: cause?.code ?? cause?.message ?? (e instanceof Error ? e.message : "desconocido"),
    };
  }
}
