import es from "./es.json";
import en from "./en.json";
import fr from "./fr.json";
import de from "./de.json";
import pt from "./pt.json";
import type { Language } from "@/config/app";

export const translations: Record<Language, typeof es> = {
  es,
  en,
  fr,
  de,
  pt,
};

export type TranslationKey = keyof typeof es;
