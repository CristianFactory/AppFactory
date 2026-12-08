import { HomeCalcHub } from "@/components/home-calc/HomeCalcHub";
import { homeCalcLocales } from "@/features/home-calc/i18n";
import { registerTool } from "@/features/tools/registry";

registerTool({
  id: "home-calc",
  category: "utility",
  title: {
    es: homeCalcLocales.es.appName,
    en: homeCalcLocales.en.appName,
    fr: homeCalcLocales.fr.appName,
    de: homeCalcLocales.de.appName,
    pt: homeCalcLocales.pt.appName,
  },
  description: {
    es: homeCalcLocales.es.appSubtitle,
    en: homeCalcLocales.en.appSubtitle,
    fr: homeCalcLocales.fr.appSubtitle,
    de: homeCalcLocales.de.appSubtitle,
    pt: homeCalcLocales.pt.appSubtitle,
  },
  icon: "wrench",
  offlineReady: true,
  component: () => <HomeCalcHub />,
});
