import { Tabs } from "expo-router";
import { History, Home, Settings, Star } from "lucide-react-native";
import { Platform, StyleSheet } from "react-native";
import { useApp } from "@/features/app-state";

export default function TabLayout() {
  const { colors, t, visit } = useApp();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.mutedForeground,
        tabBarHideOnKeyboard: true,
        tabBarStyle: {
          backgroundColor: colors.tabBar,
          borderTopColor: colors.tabBarBorder,
          borderTopWidth: StyleSheet.hairlineWidth,
          height: Platform.OS === "android" ? 64 : 84,
          paddingTop: 6,
          paddingBottom: Platform.OS === "android" ? 10 : 24,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "600",
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t("home"),
          tabBarIcon: ({ color, focused }) => (
            <Home size={21} color={color} strokeWidth={focused ? 2.2 : 1.7} />
          ),
        }}
        listeners={{ tabPress: () => visit("home") }}
      />
      <Tabs.Screen
        name="favorites"
        options={{
          title: t("favorites"),
          tabBarIcon: ({ color, focused }) => (
            <Star size={21} color={color} strokeWidth={focused ? 2.2 : 1.7} />
          ),
        }}
        listeners={{ tabPress: () => visit("favorites") }}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: t("history"),
          tabBarIcon: ({ color, focused }) => (
            <History size={21} color={color} strokeWidth={focused ? 2.2 : 1.7} />
          ),
        }}
        listeners={{ tabPress: () => visit("history") }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: t("settings"),
          tabBarIcon: ({ color, focused }) => (
            <Settings size={21} color={color} strokeWidth={focused ? 2.2 : 1.7} />
          ),
        }}
        listeners={{ tabPress: () => visit("settings") }}
      />
    </Tabs>
  );
}
