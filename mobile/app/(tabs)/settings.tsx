import { Check, Globe2, Laptop, Moon, ShieldCheck, Sun } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { ScreenContainer } from "@/components/factory/ScreenContainer";
import { appConfig, type Theme } from "@/config/app";
import { radius, spacing } from "@/constants/theme";
import { useApp } from "@/features/app-state";

const themeModes: { id: Theme; icon: typeof Sun }[] = [
  { id: "light", icon: Sun },
  { id: "dark", icon: Moon },
  { id: "system", icon: Laptop },
];

export default function SettingsScreen() {
  const { state, colors, t, update } = useApp();

  return (
    <ScreenContainer>
      <View>
        <Text style={[styles.eyebrow, { color: colors.primary }]}>{t("space")}</Text>
        <Text style={[styles.title, { color: colors.foreground }]}>
          {t("settings")}
        </Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
          {t("settingsSubtitle")}
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionHeading, { color: colors.foreground }]}>
          {t("personalization")}
        </Text>

        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>
            {t("appearance")}
          </Text>
          <Text style={[styles.cardSub, { color: colors.mutedForeground }]}>
            {t("preferences")}
          </Text>

          <View style={styles.themeRow}>
            {themeModes.map(({ id, icon: Icon }) => {
              const selected = state.theme === id;
              return (
                <Pressable
                  key={id}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  onPress={() => update({ theme: id })}
                  style={[
                    styles.themeOption,
                    {
                      backgroundColor: selected ? colors.accent : colors.surfaceMuted,
                      borderColor: selected ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Icon
                    size={16}
                    color={selected ? colors.primary : colors.mutedForeground}
                    strokeWidth={1.8}
                  />
                  <Text
                    style={[
                      styles.themeText,
                      { color: selected ? colors.primary : colors.foreground },
                    ]}
                  >
                    {t(id)}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={styles.languageHeader}>
            <Globe2 size={18} color={colors.primary} strokeWidth={1.8} />
            <View>
              <Text style={[styles.cardTitle, { color: colors.foreground }]}>
                {t("language")}
              </Text>
              <Text style={[styles.cardSub, { color: colors.mutedForeground }]}>
                {t("selectLanguage")}
              </Text>
            </View>
          </View>

          <View style={styles.languageList}>
            {appConfig.supportedLanguages.map((lang) => {
              const selected = state.language === lang.id;
              return (
                <Pressable
                  key={lang.id}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  onPress={() => update({ language: lang.id })}
                  style={[
                    styles.languageRow,
                    {
                      backgroundColor: selected ? colors.accent : colors.surfaceMuted,
                      borderColor: selected ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.languageName,
                      { color: selected ? colors.primary : colors.foreground },
                    ]}
                  >
                    {lang.name}
                  </Text>
                  {selected && <Check size={16} color={colors.primary} strokeWidth={2.2} />}
                </Pressable>
              );
            })}
          </View>
        </View>
      </View>

      <View style={styles.autosavedRow}>
        <Check size={14} color={colors.primary} strokeWidth={2.2} />
        <Text style={[styles.autosavedText, { color: colors.mutedForeground }]}>
          {t("autosaved")}
        </Text>
      </View>

      <View
        style={[
          styles.privacyCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <ShieldCheck size={20} color={colors.primary} strokeWidth={1.8} />
        <View style={styles.privacyTextGroup}>
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>
            {t("localData")}
          </Text>
          <Text style={[styles.cardSub, { color: colors.mutedForeground }]}>
            {t("privacy")}
          </Text>
        </View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  eyebrow: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.4,
    textTransform: "uppercase",
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    marginTop: spacing.sm,
  },
  subtitle: {
    fontSize: 14,
    marginTop: spacing.xs,
  },
  section: {
    gap: spacing.md,
  },
  sectionHeading: {
    fontSize: 17,
    fontWeight: "600",
  },
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.lg,
    gap: spacing.md,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: "600",
  },
  cardSub: {
    fontSize: 12,
    marginTop: 2,
  },
  themeRow: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  themeOption: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  themeText: {
    fontSize: 13,
    fontWeight: "600",
  },
  languageHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  languageList: {
    gap: spacing.sm,
  },
  languageRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  languageName: {
    fontSize: 14,
    fontWeight: "500",
  },
  autosavedRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  autosavedText: {
    fontSize: 12,
  },
  privacyCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.lg,
  },
  privacyTextGroup: {
    flex: 1,
  },
});
