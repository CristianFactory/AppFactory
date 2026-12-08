import { Stack, useRouter } from "expo-router";
import { Compass } from "lucide-react-native";
import { EmptyState } from "@/components/factory/EmptyState";
import { ScreenContainer } from "@/components/factory/ScreenContainer";
import { useApp } from "@/features/app-state";

export default function NotFoundScreen() {
  const router = useRouter();
  const { colors, t } = useApp();

  return (
    <ScreenContainer showHeader={false}>
      <Stack.Screen options={{ title: "404" }} />
      <EmptyState
        icon={<Compass size={22} color={colors.primary} strokeWidth={1.6} />}
        title={t("emptyRecent")}
        body={t("privacy")}
        actionLabel={t("backHome")}
        onAction={() => router.replace("/(tabs)")}
      />
    </ScreenContainer>
  );
}
