import { Tabs } from "expo-router";
import { ColorValue } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useColors } from "@/hooks/use-colors";
import { t } from "@/i18n";

type IconName = React.ComponentProps<typeof Ionicons>["name"];

function tabIcon(name: IconName) {
  return ({ color, size }: { color: ColorValue; size: number }) => <Ionicons name={name} color={color as string} size={size} />;
}

export default function TabsLayout() {
  const colors = useColors();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.text,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: { backgroundColor: colors.background, borderTopColor: colors.card },
      }}
    >
      <Tabs.Screen name="index" options={{ title: t("tabs.home"), tabBarIcon: tabIcon("home-outline") }} />
      <Tabs.Screen name="archive" options={{ title: t("tabs.archive"), tabBarIcon: tabIcon("albums-outline") }} />
      <Tabs.Screen name="rewards" options={{ title: t("tabs.rewards"), tabBarIcon: tabIcon("gift-outline") }} />
      <Tabs.Screen name="messages" options={{ title: t("tabs.messages"), tabBarIcon: tabIcon("chatbubbles-outline") }} />
      <Tabs.Screen name="profile" options={{ title: t("tabs.profile"), tabBarIcon: tabIcon("person-outline") }} />
    </Tabs>
  );
}
