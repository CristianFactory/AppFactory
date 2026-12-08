import { createFileRoute } from "@tanstack/react-router";
import { HomeScreen } from "@/screens/factory-screens";
import { appConfig } from "@/config/app";
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: `${appConfig.name} · Inicio` },
      {
        name: "description",
        content: "Tu espacio personal con favoritos, actividad y preferencias.",
      },
      { property: "og:title", content: `${appConfig.name} · Inicio` },
      {
        property: "og:description",
        content: "Tu espacio personal con favoritos, actividad y preferencias.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomeScreen,
});
