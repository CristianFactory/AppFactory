import { createFileRoute } from "@tanstack/react-router";
import { FavoritesScreen } from "@/screens/factory-screens";
import { appConfig } from "@/config/app";
export const Route = createFileRoute("/favorites")({
  head: () => ({
    meta: [
      { title: `${appConfig.name} · Favoritos` },
      { name: "description", content: "Accesos guardados en tu dispositivo." },
      { property: "og:title", content: `${appConfig.name} · Favoritos` },
      { property: "og:description", content: "Accesos guardados en tu dispositivo." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: FavoritesScreen,
});
