import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { Wrench } from "lucide-react-native";
import { EmptyState } from "@/components/factory/EmptyState";
import { ScreenContainer } from "@/components/factory/ScreenContainer";
import { HomeCalcContainer, useHomeCalcTheme } from "@/components/home-calc/CalcShared";
import { useApp } from "@/features/app-state";
import { getToolById } from "@/features/tools/registry";

export default function ToolDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { state, colors, t } = useApp();
  const homeCalcPalette = useHomeCalcTheme();

  const tool = id ? getToolById(id) : undefined;

  if (!tool) {
    return (
      <ScreenContainer showHeader={false}>
        <Stack.Screen options={{ title: t("space") }} />
        <EmptyState
          icon={<Wrench size={22} color={colors.primary} strokeWidth={1.6} />}
          title={t("emptyRecent")}
          body={t("privacy")}
          actionLabel={t("backHome")}
          onAction={() => router.replace("/(tabs)")}
        />
      </ScreenContainer>
    );
  }

  const ToolComponent = tool.component;

  if (tool.id === "home-calc") {
    return (
      <HomeCalcContainer>
        <Stack.Screen
          options={{
            title: tool.title[state.language],
            headerStyle: { backgroundColor: homeCalcPalette.surface },
            headerTintColor: homeCalcPalette.forest,
          }}
        />
        <ToolComponent toolId={tool.id} />
      </HomeCalcContainer>
    );
  }

  return (
    <ScreenContainer showHeader={false}>
      <Stack.Screen options={{ title: tool.title[state.language] }} />
      <ToolComponent toolId={tool.id} />
    </ScreenContainer>
  );
}
