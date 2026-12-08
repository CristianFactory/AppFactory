import { createFileRoute } from "@tanstack/react-router";
import { SettingsScreen } from "@/screens/factory-screens";
import { appConfig } from "@/config/app";
export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: `${appConfig.name} · Ajustes` },
      { name: "description", content: "Personaliza el idioma y la apariencia de tu aplicación." },
      { property: "og:title", content: `${appConfig.name} · Ajustes` },
      {
        property: "og:description",
        content: "Personaliza el idioma y la apariencia de tu aplicación.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SettingsScreen,
});
