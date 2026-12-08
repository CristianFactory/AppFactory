import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Check,
  Globe2,
  History,
  Laptop,
  Moon,
  ShieldCheck,
  Star,
  Sun,
  Trash2,
} from "lucide-react";
import { appConfig, sectionPaths, type Language, type Section, type Theme } from "@/config/app";
import { useApp } from "@/features/app-state";
import { SectionCard, sectionIcons } from "@/components/factory/shell";
import { Button } from "@/components/ui/button";
function RecentList({ limit }: { limit?: number }) {
  const { state, t, visit } = useApp();
  const history = state.history.filter((item) => appConfig.sections.includes(item.section));
  const items = limit ? history.slice(0, limit) : history;
  if (!items.length)
    return (
      <div className="empty-state">
        <span className="empty-icon">
          <History strokeWidth={1.4} />
        </span>
        <h3 className="font-medium">{t("emptyHistory")}</h3>
        <p className="mt-2 text-sm text-muted-foreground">{t("emptyHistoryBody")}</p>
      </div>
    );
  return (
    <div className="divide-y divide-border">
      {items.map((item, i) => {
        const Icon = sectionIcons[item.section];
        return (
          <Link
            key={`${item.timestamp}-${i}`}
            to={sectionPaths[item.section]}
            onClick={() => visit(item.section)}
            className="activity-row"
          >
            <span className="activity-icon">
              <Icon className="size-4" strokeWidth={1.7} />
            </span>
            <span className="flex-1 text-sm font-medium">{t(item.section)}</span>
            <time
              className="text-xs text-muted-foreground"
              dateTime={new Date(item.timestamp).toISOString()}
            >
              {new Intl.DateTimeFormat(state.language, {
                day: "numeric",
                month: "short",
                hour: "2-digit",
                minute: "2-digit",
              }).format(item.timestamp)}
            </time>
            <ArrowRight className="ml-3 size-4 text-muted-foreground" />
          </Link>
        );
      })}
    </div>
  );
}
export function HomeScreen() {
  const { state, t, visit } = useApp();
  const visible = appConfig.sections.filter((s) => s !== "home");
  return (
    <>
      <section className="welcome-band">
        <div>
          <p className="eyebrow">{t("eyebrow")}</p>
          <p className="mt-5 text-lg text-muted-foreground">{t("hello")}</p>
          <h1 className="mt-2 text-4xl font-semibold leading-tight sm:text-5xl">{t("headline")}</h1>
          <p className="mt-4 text-sm text-muted-foreground">{t("subtitle")}</p>
        </div>
        <div className="factory-art" aria-hidden="true">
          <div className="art-grid" />
          <div className="art-tile art-back">
            <span />
            <span />
            <span />
          </div>
          <div className="art-tile art-front">
            <span className="art-symbol">
              <span />
              <span />
              <span />
              <span />
            </span>
          </div>
          <span className="art-spark">+</span>
        </div>
      </section>
      <div className="stats-strip">
        <div>
          <span className="stat-icon">
            <Star className="size-4" />
          </span>
          <span>
            <strong>
              {state.favorites
                .filter((s) => appConfig.sections.includes(s))
                .length.toString()
                .padStart(2, "0")}
            </strong>
            <span>{t("saved")}</span>
          </span>
        </div>
        <div>
          <span className="stat-icon">
            <History className="size-4" />
          </span>
          <span>
            <strong>{state.history.length.toString().padStart(2, "0")}</strong>
            <span>{t("visits")}</span>
          </span>
        </div>
        <div>
          <span className="stat-icon">
            <Globe2 className="size-4" />
          </span>
          <span>
            <strong className="stat-language">{t("languageName")}</strong>
            <span>{t("language")}</span>
          </span>
        </div>
        <span className="local-badge">
          <ShieldCheck className="size-3.5" />
          {t("localData")}
        </span>
      </div>
      <section className="mt-10">
        <div className="section-heading">
          <h2>{t("space")}</h2>
          <span className="text-xs text-muted-foreground">
            {visible.length.toString().padStart(2, "0")} {t("sections").toLowerCase()}
          </span>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {visible.map((section) => (
            <SectionCard key={section} section={section} />
          ))}
        </div>
      </section>
      {appConfig.sections.includes("history") && (
        <section className="mt-10">
          <div className="section-heading">
            <h2>{t("recent")}</h2>
            <Button asChild variant="link" className="h-auto p-0 text-xs">
              <Link to="/history" onClick={() => visit("history")}>
                {t("viewAll")}
                <ArrowRight />
              </Link>
            </Button>
          </div>
          <RecentList limit={3} />
        </section>
      )}
    </>
  );
}
function PageHeading({ section }: { section: Section }) {
  const { t } = useApp();
  const subtitles = {
    home: "overview",
    favorites: "favoritesSubtitle",
    history: "historySubtitle",
    settings: "settingsSubtitle",
  } as const;
  return (
    <div className="mb-10">
      <p className="eyebrow">{t("space")}</p>
      <h1 className="mt-4 text-3xl font-semibold sm:text-4xl">{t(section)}</h1>
      <p className="mt-3 text-sm text-muted-foreground">{t(subtitles[section])}</p>
    </div>
  );
}
export function FavoritesScreen() {
  const { state, t, visit } = useApp();
  const items = state.favorites.filter((s) => appConfig.sections.includes(s));
  return (
    <>
      <PageHeading section="favorites" />
      {items.length ? (
        <div className="grid gap-4 sm:grid-cols-3">
          {items.map((s) => (
            <SectionCard key={s} section={s} />
          ))}
        </div>
      ) : (
        <div className="empty-state large">
          <span className="empty-icon">
            <Star strokeWidth={1.4} />
          </span>
          <h2 className="font-semibold">{t("emptyFavorites")}</h2>
          <p className="mt-2 max-w-sm text-sm text-muted-foreground">{t("emptyFavoritesBody")}</p>
          <Button asChild variant="outline" className="mt-6">
            <Link to="/" onClick={() => visit("home")}>
              {t("backHome")}
              <ArrowRight />
            </Link>
          </Button>
        </div>
      )}
    </>
  );
}
export function HistoryScreen() {
  const { state, t, update } = useApp();
  return (
    <>
      <PageHeading section="history" />
      <div className="section-heading">
        <h2>{t("recent")}</h2>
        <Button
          variant="ghost"
          size="sm"
          disabled={!state.history.length}
          onClick={() => {
            if (window.confirm(t("confirmClear"))) update({ history: [] });
          }}
        >
          <Trash2 />
          {t("clearHistory")}
        </Button>
      </div>
      <RecentList />
    </>
  );
}
export function SettingsScreen() {
  const { state, t, update } = useApp();
  const modes: { id: Theme; icon: typeof Sun }[] = [
    { id: "light", icon: Sun },
    { id: "dark", icon: Moon },
    { id: "system", icon: Laptop },
  ];
  const languages: { id: Language; name: string }[] = [
    { id: "es", name: "Español" },
    { id: "en", name: "English" },
    { id: "fr", name: "Français" },
    { id: "de", name: "Deutsch" },
    { id: "pt", name: "Português" },
  ];
  return (
    <>
      <PageHeading section="settings" />
      <section className="settings-section">
        <h2 className="section-heading">{t("personalization")}</h2>
        <div className="settings-row">
          <div>
            <h3 className="text-sm font-medium">{t("appearance")}</h3>
            <p className="mt-1 text-xs text-muted-foreground">{t("preferences")}</p>
          </div>
          <div className="theme-switch">
            {modes.map(({ id, icon: Icon }) => (
              <Button
                key={id}
                variant="ghost"
                aria-pressed={state.theme === id}
                onClick={() => update({ theme: id })}
                className={state.theme === id ? "theme-selected" : ""}
              >
                <Icon />
                <span>{t(id)}</span>
              </Button>
            ))}
          </div>
        </div>
        <div className="settings-row">
          <label htmlFor="language" className="flex items-center gap-3 text-sm font-medium">
            <Globe2 className="size-4 text-muted-foreground" />
            {t("language")}
          </label>
          <select
            id="language"
            aria-label={t("selectLanguage")}
            value={state.language}
            onChange={(e) => update({ language: e.target.value as Language })}
            className="language-select"
          >
            {languages.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name}
              </option>
            ))}
          </select>
        </div>
      </section>
      <div className="mt-6 flex items-center gap-2 text-xs text-muted-foreground">
        <Check className="size-3.5 text-primary" />
        {t("autosaved")}
      </div>
      <section className="mt-12 border-t border-border pt-6">
        <div className="flex items-center gap-3">
          <ShieldCheck className="size-5 text-primary" />
          <div>
            <h2 className="text-sm font-medium">{t("localData")}</h2>
            <p className="mt-1 text-xs text-muted-foreground">{t("privacy")}</p>
          </div>
        </div>
      </section>
    </>
  );
}
