import { useCallback, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { ShopPreview } from "@/components/shop-preview";
import { ScreenHeader } from "@/components/screen-header";
import { Segmented } from "@/components/segmented";
import { Points } from "@/components/points";
import { useFocusEffect } from "expo-router";
import { useColors } from "@/hooks/use-colors";
import { Screen, Muted } from "@/components/screen";
import { ShopItem, equipItem, fetchMe, fetchShopItems, purchaseItem } from "@/api/account";
import { useAppTheme } from "@/hooks/app-theme";
import { space, radius } from "@/constants/tokens";
import { t } from "@/i18n";

type Tab = "border" | "frame" | "theme";
const TABS: { key: Tab; label: string }[] = [
  { key: "border", label: t("rewards.tabBorders") },
  { key: "frame", label: t("rewards.tabFrames") },
  { key: "theme", label: t("rewards.tabThemes") },
];

export default function Rewards() {
  const colors = useColors();
  const { setThemeStyle } = useAppTheme();
  const { width } = useWindowDimensions();
  const [tab, setTab] = useState<Tab>("border");
  const [points, setPoints] = useState<number | null>(null);
  const [items, setItems] = useState<ShopItem[]>([]);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const [me, shop] = await Promise.all([fetchMe(), fetchShopItems()]);
      setPoints(me.points);
      setItems(shop);
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  async function toggleEquip(item: ShopItem) {
    try {
      const { equipped } = await equipItem(item.id);
      setThemeStyle(equipped.theme); // tema değiştiyse tüm uygulama anında yeni renklere geçer
      await load();
    } catch (e) {
      Alert.alert(t("common.changeFailed"), (e as Error).message);
    }
  }

  function buy(item: ShopItem) {
    Alert.alert(item.name, item.price === 0 ? t("rewards.freeItem") : t("rewards.willSpend", { n: item.price }), [
      { text: t("common.cancel"), style: "cancel" },
      {
        text: t("rewards.buy"),
        onPress: async () => {
          try {
            await purchaseItem(item.id);
            await load();
          } catch (e) {
            Alert.alert(t("rewards.buyFailed"), (e as Error).message);
          }
        },
      },
    ]);
  }

  const visible = items.filter((i) => i.type === tab);
  const tileWidth = (width - 40 - 12) / 2;

  return (
    <Screen>
      <ScreenHeader title={t("tabs.rewards")} />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={[styles.balance, { backgroundColor: colors.card }]}>
          <Text style={{ color: colors.muted }}>{t("rewards.balance")}</Text>
          <Points value={points} size={30} />
        </View>
        {error && <Muted>{t("common.loadFailed", { error })}</Muted>}

        <Segmented options={TABS} value={tab} onChange={setTab} />

        <View style={styles.grid}>
          {visible.map((item) => {
            const affordable = points !== null && points >= item.price;
            return (
              <View key={item.id} style={[styles.tile, { width: tileWidth, backgroundColor: colors.card }]}>
                <ShopPreview item={item} size={tileWidth - 16} colors={colors} />
                <Text style={[styles.itemName, { color: colors.text }]} numberOfLines={1}>{item.name}</Text>
                {item.owned ? (
                  <Pressable
                    onPress={() => toggleEquip(item)}
                    style={[
                      styles.action,
                      item.equipped ? { borderWidth: 1, borderColor: colors.muted } : { backgroundColor: colors.buttonBackground },
                    ]}
                  >
                    <Text style={{ color: item.equipped ? colors.text : colors.buttonText, fontWeight: "600" }}>
                      {item.equipped ? t("rewards.unequip") : t("rewards.equip")}
                    </Text>
                  </Pressable>
                ) : (
                  <Pressable
                    disabled={!affordable}
                    onPress={() => buy(item)}
                    style={[styles.action, { backgroundColor: colors.buttonBackground }, !affordable && { opacity: 0.4 }]}
                  >
                    <Text style={{ color: colors.buttonText, fontWeight: "600" }}>
                      {item.price === 0 ? t("rewards.getFree") : t("common.diamonds", { n: item.price })}
                    </Text>
                  </Pressable>
                )}
              </View>
            );
          })}
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: space.lg, paddingBottom: space.xxl, gap: space.sm },
  balance: { padding: space.lg, borderRadius: radius.lg, gap: space.xxs },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: space.sm },
  tile: { padding: space.xs, borderRadius: radius.lg, gap: space.xs, alignItems: "center" },
  itemName: { fontSize: 14, fontWeight: "600", alignSelf: "stretch", textAlign: "center" },
  action: { alignSelf: "stretch", paddingVertical: space.xs, borderRadius: radius.md, alignItems: "center" },
});
