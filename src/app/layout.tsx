import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import { Cinzel } from "next/font/google";
import PwaRegister from "@/components/PwaRegister";
import "./globals.css";

/** Letra de inscripción para la mazmorra: títulos y rótulos, no texto corrido. */
const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["700"],
  variable: "--font-cinzel",
  display: "swap",
  // Sólo la usa la mazmorra: que no la precargue cada página.
  preload: false,
});

export const metadata: Metadata = {
  title: "Piques",
  description:
    "Juegos para dos, cada uno desde su móvil. Sin registro ni instalación.",
  applicationName: "Piques",
  // Para iPhone, que no lee el manifiesto: el icono de la pantalla de inicio
  // y que se abra a pantalla completa. La barra de estado negra evita que el
  // contenido quede debajo de la muesca.
  appleWebApp: { capable: true, title: "Piques", statusBarStyle: "black" },
  icons: { apple: "/icons/apple-touch-icon.png" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#050913",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="es"
      className={`${GeistSans.variable} ${GeistMono.variable} ${cinzel.variable}`}
    >
      <body className="min-h-dvh">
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
