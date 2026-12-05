import { Image, StyleSheet, Text, View } from "react-native";
import { CosmeticFrame, frameThickness } from "@/components/cosmetic-frame";
import { BORDERS, FRAMES, THEMES } from "@/constants/cosmetics";
import type { ShopItem } from "@/api/account";
import type { Palette } from "@/constants/theme";
import { space, radius } from "@/constants/tokens";
import { t } from "@/i18n";

const SAMPLE_PHOTO = "https://picsum.photos/seed/parallell-shop-preview/400/400";

// Mağaza kartının üst kısmı: ürünü satın almadan önce nasıl görüneceğini gösterir.
export function ShopPreview({ item, size, colors }: { item: ShopItem; size: number; colors: Palette }) {
  if (item.type === "border") {
    const look = item.style ? BORDERS[item.style] : null;
    const inner = size - 2 * frameThickness(look);
    return (
      <View style={[styles.stage, { width: size, height: size }]}>
        <CosmeticFrame look={look} radius={14}>
          <Image source={{ uri: SAMPLE_PHOTO }} style={{ width: inner, height: inner, borderRadius: 11 }} />
        </CosmeticFrame>
      </View>
    );
  }

  if (item.type === "frame") {
    // Profil çerçevesi: profildeki gibi avatarın etrafında halka
    const look = item.style ? FRAMES[item.style] : null;
    const avatar = Math.round(size * 0.42);
    return (
      <View style={[styles.stage, { width: size, height: size, backgroundColor: colors.background, borderRadius: radius.md, gap: space.xs }]}>
        <CosmeticFrame look={look} radius={avatar} width={3}>
          <View
            style={{
              width: avatar,
              height: avatar,
              borderRadius: avatar / 2,
              backgroundColor: colors.buttonBackground,
              borderWidth: 3,
              borderColor: colors.background,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text style={{ color: colors.buttonText, fontSize: avatar * 0.38, fontWeight: "600" }}>{t("shop.sampleName").charAt(0).toUpperCase()}</Text>
          </View>
        </CosmeticFrame>
        <Text style={[styles.miniName, { color: colors.text }]}>{t("shop.sampleName")}</Text>
      </View>
    );
  }

  // Tema: o temanın renkleriyle küçük bir ekran
  const theme = item.style ? THEMES[item.style] : null;
  const p = theme?.palette ?? colors;
  return (
    <View style={[styles.stage, styles.themeScreen, { width: size, height: size, backgroundColor: p.background }]}>
      <Text style={[styles.themeTitle, { color: p.text }]}>parallell</Text>
      <View style={[styles.themeCard, { backgroundColor: p.card }]}>
        <View style={[styles.line, { backgroundColor: p.muted, width: "80%" }]} />
        <View style={[styles.line, { backgroundColor: p.muted, width: "50%" }]} />
      </View>
      <View style={[styles.themeButton, { backgroundColor: p.buttonBackground }]}>
        <Text style={{ color: p.buttonText, fontSize: 11, fontWeight: "700" }}>{t("capsule.join")}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: { alignItems: "center", justifyContent: "center" },
  miniName: { fontSize: 14, fontWeight: "700" },
  line: { height: 5, borderRadius: 3, opacity: 0.5 },
  themeScreen: { borderRadius: radius.md, padding: space.sm, justifyContent: "space-between", alignItems: "stretch" },
  themeTitle: { fontSize: 15, fontWeight: "700" },
  themeCard: { borderRadius: radius.sm, padding: space.sm, gap: space.xs },
  themeButton: { borderRadius: radius.sm, paddingVertical: space.xs, alignItems: "center" },
});
