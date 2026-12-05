import { ActivityIndicator, Text, View, StyleSheet, Image, Pressable } from "react-native";
import { useColors } from "@/hooks/use-colors";
import { useNow } from "@/hooks/use-now";
import { formatCountdown } from "@/utils/format";
import { space, radius } from "@/constants/tokens";
import { t } from "@/i18n";

export type ContributionStatus = "idle" | "uploading" | "failed" | "submitted";

type Props = {
  prompt: string;
  participantCount: number;
  opensAt: string; // "20:00" gibi gösterim
  opensAtIso: string; // geri sayım için
  imageUrl: string;
  myPhotoUrl: string | null;
  status: ContributionStatus;
  error: string | null;
  onJoin: () => void;
  onRetry: () => void;
  onDelete: () => void;
  onOpenGallery: () => void;
};

export function CapsuleCard(p: Props) {
  const colors = useColors();
  const remaining = new Date(p.opensAtIso).getTime() - useNow();
  const revealed = remaining <= 0;

  const primary = (label: string, onPress: () => void) => (
    <Pressable
      style={({ pressed }) => [styles.button, { backgroundColor: colors.buttonBackground }, pressed && styles.pressed]}
      onPress={onPress}
    >
      <Text style={[styles.buttonText, { color: colors.buttonText }]}>{label}</Text>
    </Pressable>
  );

  const secondary = (label: string, onPress: () => void) => (
    <Pressable
      style={({ pressed }) => [styles.button, { borderColor: colors.muted, borderWidth: 1 }, pressed && styles.pressed]}
      onPress={onPress}
    >
      <Text style={[styles.buttonText, { color: colors.text }]}>{label}</Text>
    </Pressable>
  );

  return (
    <View style={[styles.card, { backgroundColor: colors.card }]}>
      <Image source={{ uri: p.myPhotoUrl ?? p.imageUrl }} style={styles.image} />
      <View style={styles.body}>
        <Text style={[styles.prompt, { color: colors.text }]}>{p.prompt}</Text>
        <Text style={[styles.meta, { color: colors.muted }]}>
          {t("capsule.meta", {
            n: p.participantCount,
            when: revealed ? t("capsule.opened") : t("capsule.opensAt", { time: p.opensAt }),
          })}
        </Text>
        {!revealed && (
          <Text style={[styles.countdown, { color: colors.text }]}>{t("capsule.countdown", { time: formatCountdown(remaining) })}</Text>
        )}

        {revealed && primary(t("capsule.openGallery"), p.onOpenGallery)}

        {!revealed && p.status === "idle" && primary(t("capsule.join"), p.onJoin)}

        {!revealed && p.status === "uploading" && (
          <View style={styles.row}>
            <ActivityIndicator color={colors.text} />
            <Text style={[styles.meta, { color: colors.text }]}>{t("capsule.sending")}</Text>
          </View>
        )}

        {!revealed && p.status === "failed" && (
          <>
            <Text style={[styles.status, { color: colors.text }]}>{t("capsule.sendFailed", { error: p.error ?? "" })}</Text>
            {primary(t("capsule.retry"), p.onRetry)}
            {secondary(t("capsule.pickAnother"), p.onJoin)}
          </>
        )}

        {!revealed && p.status === "submitted" && (
          <>
            <Text style={[styles.status, { color: colors.text }]}>
              {t("capsule.submitted", { time: p.opensAt })}
            </Text>
            {secondary(t("capsule.deleteMine"), p.onDelete)}
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { marginTop: space.md, borderRadius: radius.lg, overflow: "hidden" },
  image: { width: "100%", height: 220 },
  body: { padding: space.md, gap: space.xs },
  prompt: { fontSize: 22, fontWeight: "600" },
  meta: { fontSize: 14 },
  countdown: { fontSize: 15, fontWeight: "500", fontVariant: ["tabular-nums"] },
  status: { marginTop: space.xs, fontSize: 14 },
  row: { flexDirection: "row", alignItems: "center", gap: space.xs, marginTop: space.xs },
  button: { marginTop: space.xs, paddingVertical: space.md, borderRadius: radius.md, alignItems: "center" },
  pressed: { opacity: 0.7 },
  buttonText: { fontSize: 16, fontWeight: "600" },
});
