import { useCallback, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Stack, router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useColors } from "@/hooks/use-colors";
import { Muted } from "@/components/screen";
import { CapsuleMap } from "@/components/capsule-map";
import { MomentsGrid } from "@/components/moments-grid";
import { PhotoViewer } from "@/components/photo-viewer";
import { ProfileHeader } from "@/components/profile-header";
import { Button } from "@/components/button";
import { Profile, UserReportReason, blockUser, fetchProfile, reportUser } from "@/api/social";
import { formatDate } from "@/utils/format";
import { space, radius } from "@/constants/tokens";
import { t } from "@/i18n";

// "An pasaportu": takipçi ya da beğeni sayısı yok; kişinin açılmış anları, yerleri ve rozetleri var.
export default function UserProfile() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);

  useFocusEffect(
    useCallback(() => {
      fetchProfile(Number(id))
        .then((p) => { setProfile(p); setError(null); })
        .catch((e) => setError(e.message));
    }, [id]),
  );

  function openMenu() {
    if (!profile) return;
    const report = (reason: UserReportReason) =>
      reportUser(profile.id, reason)
        .then(() => Alert.alert(t("common.thanks"), t("user.reportReceived")))
        .catch((e) => Alert.alert(t("common.reportFailed"), e.message));

    Alert.alert(profile.displayName, undefined, [
      {
        text: t("common.report"),
        onPress: () =>
          Alert.alert(t("user.reportUser"), t("user.why"), [
            { text: t("user.reasonHarassment"), onPress: () => report("harassment") },
            { text: "Spam", onPress: () => report("spam") },
            { text: t("common.reasonInappropriate"), onPress: () => report("inappropriate") },
            { text: t("common.reasonOther"), onPress: () => report("other") },
            { text: t("common.cancel"), style: "cancel" },
          ]),
      },
      {
        text: t("user.block"),
        style: "destructive",
        onPress: () =>
          Alert.alert(t("user.blockTitle"), t("user.blockBody"), [
            { text: t("common.cancel"), style: "cancel" },
            {
              text: t("user.block"),
              style: "destructive",
              onPress: () => blockUser(profile.id).then(() => router.back()).catch((e) => Alert.alert(t("common.oops"), e.message)),
            },
          ]),
      },
      { text: t("common.cancel"), style: "cancel" },
    ]);
  }

  const located = profile?.moments.filter((m) => m.lat !== null && m.lng !== null) ?? [];

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Stack.Screen
        options={{
          title: profile?.displayName ?? "",
          headerRight: () =>
            profile && !profile.isMe ? (
              <Pressable onPress={openMenu} hitSlop={12}>
                <Ionicons name="ellipsis-horizontal" size={22} color={colors.text} />
              </Pressable>
            ) : null,
        }}
      />
      <ScrollView contentContainerStyle={styles.content}>
        {error && <Muted>{t("common.loadFailed", { error })}</Muted>}
        {profile && (
          <>
            <ProfileHeader
              displayName={profile.displayName}
              avatarUrl={profile.avatarUrl}
              bio={profile.bio}
              badge={profile.badge}
              frame={profile.frame}
              stats={[
                { value: profile.stats.moments, label: t("profile.statMoments") },
                { value: profile.stats.cities, label: t("profile.statCities") },
                { value: profile.stats.countries, label: t("profile.statCountries") },
                { value: profile.stats.achievements, label: t("profile.statBadges") },
              ]}
            >
              {!profile.isMe &&
                (profile.connected ? (
                  <Button
                    label={t("common.sendMessage")}
                    onPress={() =>
                      router.push({ pathname: "/chat/[id]", params: { id: String(profile.id), name: profile.displayName } })
                    }
                    style={styles.fullWidth}
                  />
                ) : (
                  <View style={[styles.hint, { backgroundColor: colors.card }]}>
                    <Text style={{ color: colors.muted, textAlign: "center", fontSize: 13, lineHeight: 18 }}>
                      {t("user.connectHint")}
                    </Text>
                  </View>
                ))}
            </ProfileHeader>

            {located.length > 0 && (
              <>
                <Text style={[styles.section, { color: colors.text }]}>{t("user.places")}</Text>
                <View style={styles.map}>
                  <CapsuleMap contributions={located} onSelect={(i) => setViewerIndex(profile.moments.indexOf(located[i]))} />
                </View>
              </>
            )}

            <Text style={[styles.section, { color: colors.text }]}>{t("user.moments")}</Text>
            <MomentsGrid
              moments={profile.moments.map((m) => ({ ...m, revealed: true, hidden: false, reactionCount: 0 }))}
              onOpen={setViewerIndex}
            />
          </>
        )}
      </ScrollView>

      <PhotoViewer
        photos={(profile?.moments ?? []).map((m) => ({ ...m, mine: true, caption: `${m.prompt} · ${formatDate(m.opensAt)}` }))}
        index={viewerIndex}
        onClose={() => setViewerIndex(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: space.lg, gap: space.md, paddingBottom: space.xxxl },
  fullWidth: { alignSelf: "stretch" },
  hint: { alignSelf: "stretch", padding: space.md, borderRadius: radius.md },
  section: { marginTop: space.sm, fontSize: 17, fontWeight: "600" },
  map: { height: 220, borderRadius: radius.lg, overflow: "hidden" },
});
