import { useEffect, useState } from "react";
import { Alert, ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import { Stack } from "expo-router";
import { useColors } from "@/hooks/use-colors";
import { fetchCurrentCapsule } from "@/api/capsules";
import { NotificationPrefs, ensurePermission, getPrefs, savePrefs, syncCapsuleNotifications } from "@/utils/notifications";
import { space, radius } from "@/constants/tokens";
import { t } from "@/i18n";

export default function Settings() {
  const colors = useColors();
  const [prefs, setPrefs] = useState<NotificationPrefs | null>(null);

  useEffect(() => {
    getPrefs().then(setPrefs);
  }, []);

  async function update(change: Partial<NotificationPrefs>) {
    if (!prefs) return;
    if (Object.values(change).some(Boolean) && !(await ensurePermission())) {
      Alert.alert(t("settings.permissionTitle"), t("settings.permissionBody"));
      return;
    }
    const next = { ...prefs, ...change, asked: true };
    setPrefs(next);
    await savePrefs(next);
    const capsule = await fetchCurrentCapsule().catch(() => null);
    if (capsule) {
      syncCapsuleNotifications({ prompt: capsule.prompt, opensAt: capsule.opensAt, joined: Boolean(capsule.myContribution) });
    }
  }

  const row = (label: string, hint: string, value: boolean, onChange: (v: boolean) => void) => (
    <View style={styles.row}>
      <View style={styles.rowText}>
        <Text style={[styles.rowLabel, { color: colors.text }]}>{label}</Text>
        <Text style={[styles.rowHint, { color: colors.muted }]}>{hint}</Text>
      </View>
      <Switch value={value} onValueChange={onChange} />
    </View>
  );

  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.content}>
      <Stack.Screen options={{ title: t("settings.title") }} />

      <Text style={[styles.group, { color: colors.muted }]}>{t("settings.groupNotifications")}</Text>
      <View style={[styles.card, { backgroundColor: colors.card }]}>
        {prefs && (
          <>
            {row(t("settings.reveal"), t("settings.revealHint"), prefs.reveal, (v) => update({ reveal: v }))}
            <View style={[styles.divider, { backgroundColor: colors.background }]} />
            {row(t("settings.reminder"), t("settings.reminderHint"), prefs.reminder, (v) => update({ reminder: v }))}
          </>
        )}
      </View>

      <Text style={[styles.group, { color: colors.muted }]}>{t("settings.groupAccount")}</Text>
      <View style={[styles.card, { backgroundColor: colors.card }]}>
        <Text style={[styles.rowHint, { color: colors.muted, padding: space.md }]}>
          {t("settings.accountNote")}
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: space.lg, gap: space.xs },
  group: { fontSize: 12, fontWeight: "600", letterSpacing: 0.8, marginTop: space.md, marginLeft: space.xxs },
  card: { borderRadius: radius.md, overflow: "hidden" },
  row: { flexDirection: "row", alignItems: "center", padding: space.md, gap: space.sm },
  rowText: { flex: 1, gap: 2 },
  rowLabel: { fontSize: 15, fontWeight: "500" },
  rowHint: { fontSize: 13, lineHeight: 18 },
  divider: { height: 1, marginLeft: space.md },
});
