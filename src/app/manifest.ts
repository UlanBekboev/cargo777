import { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "КАРГО 777 — Доставка из Китая",
    short_name: "КАРГО 777",
    description: "Карго-доставка из Китая, Турции, США и Европы в Кыргызстан",
    start_url: "/",
    display: "standalone",
    background_color: "#0f172a",
    theme_color: "#f59e0b",
    orientation: "portrait",
    categories: ["shopping", "business", "logistics"],
    lang: "ru",
    icons: [
      {
        src: "/icons/192",
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/icons/512",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
    ],
    screenshots: [],
  };
}
