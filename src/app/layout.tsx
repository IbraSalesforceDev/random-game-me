import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import PwaRegister from "@/components/PwaRegister";
import "./globals.css";

export const metadata: Metadata = {
  title: "Piques",
  description: "Juegos para dos, cada uno desde su móvil. Sin registro ni instalación.",
  applicationName: "Piques",
  // Para iPhone, que no lee el manifiesto: el icono de la pantalla de inicio
  // y que se abra a pantalla completa. La barra de estado negra evita que el
  // contenido quede debajo de la muesca.
  appleWebApp: { capable: true, title: "Piques", statusBarStyle: "black" },
  icons: { apple: "/icons/apple-touch-icon.png" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#04121f",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className="min-h-dvh antialiased">
        {children}
        <PwaRegister />
        {/* Analítica de Vercel. La versión `/next` agrupa sola las rutas
            dinámicas, así que las salas se cuentan juntas como /game/[code]
            en vez de una entrada por código. Sólo emite en producción. */}
        <Analytics />
      </body>
    </html>
  );
}
