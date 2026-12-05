import { useCallback, useEffect, useState } from "react";
import { Alert, FlatList, Image, Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Stack, router, useLocalSearchParams } from "expo-router";
import { useColors } from "@/hooks/use-colors";
import { Muted } from "@/components/screen";
import { PhotoViewer, ViewerPhoto } from "@/components/photo-viewer";
import { Segmented } from "@/components/segmented";
import { CapsuleMap } from "@/components/capsule-map";
import { Gallery, ReportReason, fetchGallery, reactToContribution, reportContribution } from "@/api/capsules";
import { BORDERS } from "@/constants/cosmetics";
import { CosmeticFrame, frameThickness } from "@/components/cosmetic-frame";
import { formatDate } from "@/utils/format";
import { formatPlace } from "@/utils/location";
import { space } from "@/constants/tokens";
import { t } from "@/i18n";

const PADDING = 20;
const GAP = 8;

export default function CapsuleGallery() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const { width } = useWindowDimensions();
  const size = (width - PADDING * 2 - GAP) / 2;

  const [gallery, setGallery] = useState<Gallery | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const [mode, setMode] = useState<"grid" | "map">("grid");

  const load = useCallback(() => {
    fetchGallery(Number(id)).then(setGallery).catch((e) => setError(e.message));
  }, [id]);

  useEffect(load, [load]);

  // Tepki: ekranı hemen güncelle (iyimser), sunucu hata verirse geri al
  async function react(photo: ViewerPhoto) {
    const flip = (reacted: boolean) =>
      setGallery((g) =>
        g ? { ...g, contributions: g.contributions.map((c) => (c.id === photo.id ? { ...c, reacted } : c)) } : g,
      );
    flip(!photo.reacted);
    try {
      const { reacted, newConnection } = await reactToContribution(photo.id);
      flip(reacted);
      if (newConnection) {
        Alert.alert(
          t("gallery.newConnectionTitle"),
          t("gallery.newConnectionBody", { name: newConnection.displayName }),
          [
            { text: t("common.later"), style: "cancel" },
            {
              text: t("common.sendMessage"),
              onPress: () => {
                setViewerIndex(null);
                router.push({ pathname: "/chat/[id]", params: { id: String(newConnection.userId), name: newConnection.displayName } });
              },
            },
          ],
        );
      }
    } catch (e) {
      flip(Boolean(photo.reacted));
      Alert.alert(t("common.oops"), (e as Error).message);
    }
  }

  function report(photo: ViewerPhoto) {
    const send = async (reason: ReportReason) => {
      try {
        const { hidden } = await reportContribution(photo.id, reason);
        Alert.alert(t("common.thanks"), t("gallery.reportThanks"));
        if (hidden) {
          setViewerIndex(null);
          load(); // fotoğraf gizlendi: galeriyi tazele
        }
      } catch (e) {
        Alert.alert(t("common.reportFailed"), (e as Error).message);
      }
    };
    Alert.alert(t("gallery.reportTitle"), t("gallery.reportQuestion"), [
      { text: t("common.reasonInappropriate"), onPress: () => send("inappropriate") },
      { text: t("gallery.reasonSpam"), onPress: () => send("spam") },
      { text: t("common.reasonOther"), onPress: () => send("other") },
      { text: t("common.cancel"), style: "cancel" },
    ]);
  }

  const contributions = gallery?.contributions ?? [];
  const places = new Set(contributions.map((c) => formatPlace(c.city, c.country)).filter(Boolean)).size;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Stack.Screen options={{ title: gallery?.capsule.prompt ?? "" }} />

      <View style={styles.top}>
        {gallery && (
          <Text style={{ color: colors.muted }}>
            {t("gallery.summary", { date: formatDate(gallery.capsule.opensAt), n: contributions.length })}
            {places > 0 ? t("gallery.places", { n: places }) : ""}
          </Text>
        )}
        <Segmented
          options={[
            { key: "grid", label: t("gallery.grid") },
            { key: "map", label: t("gallery.map") },
          ]}
          value={mode}
          onChange={setMode}
        />
      </View>

      {mode === "map" && contributions.length > 0 ? (
        <View style={{ flex: 1 }}>
          <CapsuleMap contributions={contributions} onSelect={setViewerIndex} />
        </View>
      ) : (
        <FlatList
          contentContainerStyle={styles.content}
          columnWrapperStyle={{ gap: GAP }}
          numColumns={2}
          data={contributions}
          keyExtractor={(c) => String(c.id)}
          ListEmptyComponent={
            <Muted>{error ? t("common.loadFailed", { error }) : gallery ? t("gallery.empty") : t("common.loading")}</Muted>
          }
          renderItem={({ item, index }) => (
            // Açılış animasyonu: fotoğraflar sırayla, aşağıdan yumuşakça belirir
            <Animated.View entering={FadeInDown.delay(Math.min(index, 12) * 80).duration(450)}>
              <Pressable onPress={() => setViewerIndex(index)} style={{ width: size, gap: space.xxs }}>
                {(() => {
                  // Kenarlık fotoğrafın dışına eklenir; ızgara bozulmasın diye fotoğrafı o kadar küçült
                  const look = item.borderStyle ? BORDERS[item.borderStyle] : null;
                  const inner = size - 2 * frameThickness(look);
                  return (
                    <CosmeticFrame look={look} radius={14}>
                      <Image source={{ uri: item.photoUrl }} style={{ width: inner, height: inner, borderRadius: look ? 11 : 14 }} />
                    </CosmeticFrame>
                  );
                })()}
                {item.city || item.country ? (
                  <Text style={{ color: colors.muted, fontSize: 13 }} numberOfLines={1}>
                    {formatPlace(item.city, item.country)}
                  </Text>
                ) : null}
              </Pressable>
            </Animated.View>
          )}
        />
      )}

      <PhotoViewer
        photos={contributions.map((c) => ({ ...c, ownerName: c.displayName }))}
        index={viewerIndex}
        onClose={() => setViewerIndex(null)}
        onReport={report}
        onReact={react}
        onOpenOwner={(photo) => {
          const owner = contributions.find((c) => c.id === photo.id);
          if (!owner) return;
          setViewerIndex(null);
          router.push({ pathname: "/user/[id]", params: { id: String(owner.userId) } });
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  top: { paddingHorizontal: PADDING, paddingTop: space.sm, gap: space.sm },
  content: { padding: PADDING, gap: GAP },
});
