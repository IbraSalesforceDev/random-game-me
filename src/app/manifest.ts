import type { MetadataRoute } from "next";

/**
 * Manifiesto de la app instalable. Con esto Android ofrece «Instalar» y, una
 * vez en la pantalla de inicio, se abre a pantalla completa como una app.
 * iOS no lo usa para el icono —tira de `apple-touch-icon`, en el layout—,
 * pero sí para el nombre y el color.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Piques",
    short_name: "Piques",
    description: "Juegos para dos, cada uno desde su móvil.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#04121f",
    theme_color: "#04121f",
    lang: "es",
    categories: ["games"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
