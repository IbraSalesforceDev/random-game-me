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
  const { error } = await supabaseAdmin()
    .from("games")
    .select("code")
    .limit(1);

  if (error) return NextResponse.json({ ok: false }, { status: 503 });
  return NextResponse.json({ ok: true });
}
