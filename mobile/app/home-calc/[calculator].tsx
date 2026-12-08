import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { Hammer } from "lucide-react-native";
import { EmptyState } from "@/components/factory/EmptyState";
import { HomeCalcContainer, useHomeCalcTheme } from "@/components/home-calc/CalcShared";
import {
  CalculatorHeaderBanner,
  renderCalculatorScreen,
} from "@/components/home-calc/CalculatorScreens";
import { useApp } from "@/features/app-state";
import type { CalculatorId } from "@/features/home-calc/calculators";
import { homeCalcLocales } from "@/features/home-calc/i18n";

const validCalculators: readonly CalculatorId[] = [
  "paint",
  "flooring",
  "concrete",
  "wood",
  "fence",
  "renovation",
];

function isCalculatorId(value: string | undefined): value is CalculatorId {
  return Boolean(value && (validCalculators as readonly string[]).includes(value));
}

export default function HomeCalcCalculatorRoute() {
  const { calculator } = useLocalSearchParams<{ calculator: string }>();
  const router = useRouter();
  const { state, t } = useApp();
  const palette = useHomeCalcTheme();
  const loc = homeCalcLocales[state.language];

  if (!isCalculatorId(calculator)) {
    return (
      <HomeCalcContainer>
        <Stack.Screen
          options={{
            title: loc.appName,
            headerStyle: { backgroundColor: palette.surface },
            headerTintColor: palette.forest,
          }}
        />
        <EmptyState
          icon={<Hammer size={22} color={palette.forest} />}
          title={t("emptyRecent")}
          body={loc.appSubtitle}
          actionLabel={t("backHome")}
          onAction={() => router.replace("/(tabs)")}
        />
      </HomeCalcContainer>
    );
  }

  return (
    <HomeCalcContainer>
      <Stack.Screen
        options={{
          title: loc.calculators[calculator].title,
          headerStyle: { backgroundColor: palette.surface },
          headerTintColor: palette.forest,
        }}
      />
      <CalculatorHeaderBanner id={calculator} />
      {renderCalculatorScreen(calculator)}
    </HomeCalcContainer>
  );
}
