import { Link, useLocation } from "@tanstack/react-router";
import {
  ArrowUpRight,
  Blocks,
  Home,
  Star,
  History,
  Settings,
  Moon,
  Sun,
  ShieldCheck,
} from "lucide-react";
import type { ReactNode } from "react";
import { appConfig, sectionPaths, type Section } from "@/config/app";
import { useApp } from "@/features/app-state";
import { Button } from "@/components/ui/button";
export const sectionIcons = { home: Home, favorites: Star, history: History, settings: Settings };
export function FactoryShell({ children }: { children: ReactNode }) {
  const { t, state, update, visit } = useApp();
  const { pathname } = useLocation();
  return (
    <div className="min-h-dvh bg-background">
      <header className="border-b border-border bg-card">
        <div className="shell-width flex h-20 items-center justify-between gap-4">
          <Link
            to="/"
            onClick={() => visit("home")}
            className="flex items-center gap-3"
            aria-label={appConfig.name}
          >
            <span className="brand-mark">
              {appConfig.logo ? (
                <img src={appConfig.logo} alt="" className="size-full object-contain" />
              ) : (
                <Blocks className="size-6" strokeWidth={1.8} />
              )}
            </span>
            <span className="text-lg font-bold">
              {appConfig.name}
              <span className="mt-0.5 block text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                {t("space")}
              </span>
            </span>
          </Link>
          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-2 text-xs text-muted-foreground sm:flex">
              <span className="size-1.5 rounded-full bg-primary" />
              {t("onDevice")}
            </span>
            <span className="hidden h-5 w-px bg-border sm:block" />
            <Button
              variant="ghost"
              size="icon"
              aria-label={state.theme === "dark" ? t("light") : t("dark")}
              title={state.theme === "dark" ? t("light") : t("dark")}
              onClick={() => update({ theme: state.theme === "dark" ? "light" : "dark" })}
            >
              {state.theme === "dark" ? <Sun /> : <Moon />}
            </Button>
          </div>
        </div>
      </header>
      <main className="shell-width pb-36 pt-8 sm:pt-12">{children}</main>
      <footer className="shell-width mb-28 flex items-center justify-between gap-4 border-t border-border pt-5 text-[11px] text-muted-foreground">
        <span className="flex items-center gap-2">
          <ShieldCheck className="size-3.5" />
          {t("privacy")}
        </span>
        <span className="shrink-0">v1.0</span>
      </footer>
      <nav className="bottom-nav" aria-label={t("sections")}>
        {appConfig.sections.map((section) => {
          const Icon = sectionIcons[section];
          const active = pathname === sectionPaths[section];
          return (
            <Button
              key={section}
              asChild
              variant="ghost"
              className={`nav-item ${active ? "nav-active" : ""}`}
            >
              <Link
                to={sectionPaths[section]}
                aria-current={active ? "page" : undefined}
                onClick={() => visit(section)}
              >
                <Icon strokeWidth={active ? 2.2 : 1.7} />
                <span>{t(section)}</span>
                {active && <span className="nav-dot" />}
              </Link>
            </Button>
          );
        })}
      </nav>
    </div>
  );
}
export function SectionCard({ section }: { section: Section }) {
  const { state, t, favorite, visit } = useApp();
  const Icon = sectionIcons[section];
  const saved = state.favorites.includes(section);
  const subtitles = {
    home: "overview",
    favorites: "favoritesSubtitle",
    history: "historySubtitle",
    settings: "settingsSubtitle",
  } as const;
  return (
    <article className={`section-card section-${section}`}>
      <div className="mb-7 flex items-start justify-between">
        <span className="section-icon">
          <Icon className="size-6" strokeWidth={1.6} />
        </span>
        <Button
          variant="ghost"
          size="icon"
          aria-label={saved ? t("removeFavorite") : t("addFavorite")}
          aria-pressed={saved}
          title={saved ? t("removeFavorite") : t("addFavorite")}
          onClick={() => favorite(section)}
          className={saved ? "text-primary" : "text-muted-foreground"}
        >
          <Star className={saved ? "fill-primary" : ""} strokeWidth={1.6} />
        </Button>
      </div>
      <Link
        to={sectionPaths[section]}
        onClick={() => visit(section)}
        className="group flex items-center justify-between gap-3"
      >
        <span>
          <h3 className="text-lg font-semibold">{t(section)}</h3>
          <p className="mt-1 text-xs text-muted-foreground">{t(subtitles[section])}</p>
        </span>
        <ArrowUpRight className="size-5 shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </Link>
    </article>
  );
}
