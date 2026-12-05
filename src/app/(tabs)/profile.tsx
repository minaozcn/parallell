import { useCallback, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { router, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useColors } from "@/hooks/use-colors";
import { Screen, Muted } from "@/components/screen";
import { ProfileHeader } from "@/components/profile-header";
import { ScreenHeader } from "@/components/screen-header";
import {MIN_TOUCH, space } from "@/constants/tokens";
import { Segmented } from "@/components/segmented";
import { Button } from "@/components/button";
import { AchievementGrid } from "@/components/achievement-grid";
import { MomentsGrid } from "@/components/moments-grid";
import { PhotoViewer } from "@/components/photo-viewer";
import { Achievement, Me, fetchAchievements, fetchMe, toggleBadge } from "@/api/account";
import { MyMoment, fetchMyMoments } from "@/api/capsules";
import { formatDate } from "@/utils/format";
import { t } from "@/i18n";

type Tab = "moments" | "achievements";

export default function Profile() {
  const colors = useColors();
  const [me, setMe] = useState<Me | null>(null);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [moments, setMoments] = useState<MyMoment[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("moments");
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);

  const load = useCallback(() => {
    Promise.all([fetchMe(), fetchAchievements(), fetchMyMoments()])
      .then(([m, list, mine]) => {
        setMe(m);
        setAchievements(list);
        setMoments(mine);
        setError(null);
      })
      .catch((e) => setError(e.message));
  }, []);

  useFocusEffect(load);

  async function onToggleBadge(a: Achievement) {
    try {
      await toggleBadge(a.key);
      load();
    } catch (e) {
      Alert.alert(t("common.changeFailed"), (e as Error).message);
    }
  }

  const earned = achievements.filter((a) => a.earnedAt).length;

  return (
    <Screen>
      <ScreenHeader
        title={t("tabs.profile")}
        right={
          <Pressable onPress={() => router.push("/settings")} style={styles.iconButton} accessibilityLabel={t("settings.title")}>
            <Ionicons name="settings-outline" size={22} color={colors.text} />
          </Pressable>
        }
      />
      <ScrollView contentContainerStyle={styles.content}>
        {error && <Muted>{t("common.loadFailed", { error })}</Muted>}

        {me && (
          <ProfileHeader
            displayName={me.displayName}
            avatarUrl={me.avatarUrl}
            bio={me.bio}
            badge={me.badge}
            frame={me.equipped.frame}
            stats={[
              { value: me.stats.total, label: t("profile.statMoments") },
              { value: me.stats.thisMonth, label: t("profile.statThisMonth") },
              { value: earned, label: t("profile.statBadges") },
              { value: me.points, label: t("profile.statDiamonds") },
            ]}
          >
            <View style={styles.actions}>
              <Button label={t("profile.edit")} variant="secondary" onPress={() => router.push("/profile-edit")} style={styles.action} />
              <Button
                label={t("profile.preview")}
                variant="secondary"
                onPress={() => router.push({ pathname: "/user/[id]", params: { id: String(me.id) } })}
                style={styles.action}
              />
            </View>
          </ProfileHeader>
        )}

        {me && (
          <>
            <Segmented
              options={[
                { key: "moments", label: t("profile.tabMoments", { n: moments.length }) },
                { key: "achievements", label: t("profile.tabBadges", { earned, total: achievements.length }) },
              ]}
              value={tab}
              onChange={setTab}
            />

            {tab === "moments" ? (
              <MomentsGrid moments={moments} onOpen={setViewerIndex} />
            ) : (
              <>
                <Muted>{t("profile.badgeHint")}</Muted>
                <AchievementGrid achievements={achievements} onToggle={onToggleBadge} />
              </>
            )}
          </>
        )}
      </ScrollView>

      <PhotoViewer
        photos={moments.map((m) => ({
          ...m,
          mine: true,
          caption: [
            `${m.prompt} · ${formatDate(m.opensAt)}`,
            m.hidden
              ? t("profile.hidden")
              : m.revealed
                ? m.reactionCount > 0
                  ? t("profile.seenBy", { n: m.reactionCount })
                  : t("profile.noReactions")
                : t("profile.notOpened"),
          ].join("\n"),
        }))}
        index={viewerIndex}
        onClose={() => setViewerIndex(null)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: space.lg, paddingBottom: space.xxxl, gap: space.lg },
  iconButton: { width: MIN_TOUCH, height: MIN_TOUCH, alignItems: "flex-end", justifyContent: "center" },
  actions: { flexDirection: "row", gap: space.sm, alignSelf: "stretch" },
  action: { flex: 1 },
});
