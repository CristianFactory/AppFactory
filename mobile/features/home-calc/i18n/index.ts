import type { Language } from "@/config/app";
import { de } from "./de";
import { en } from "./en";
import { es } from "./es";
import { fr } from "./fr";
import { pt } from "./pt";

export const homeCalcLocales: Record<Language, typeof es> = {
  es,
  en,
  fr,
  de,
  pt,
};
