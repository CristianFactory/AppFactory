import { createFileRoute } from "@tanstack/react-router";
import { HistoryScreen } from "@/screens/factory-screens";
import { appConfig } from "@/config/app";
export const Route = createFileRoute("/history")({
  head: () => ({
    meta: [
      { title: `${appConfig.name} · Historial` },
      { name: "description", content: "Tu actividad reciente guardada localmente." },
      { property: "og:title", content: `${appConfig.name} · Historial` },
      { property: "og:description", content: "Tu actividad reciente guardada localmente." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HistoryScreen,
});
