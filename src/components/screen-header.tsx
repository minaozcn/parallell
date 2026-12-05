import { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useColors } from "@/hooks/use-colors";
import { space, type } from "@/constants/tokens";

// Her sekme ekranının başlığı: aynı boyut, aynı yükseklik, sağda isteğe bağlı bir aksiyon
export function ScreenHeader({ title, right }: { title: string; right?: ReactNode }) {
  const colors = useColors();
  return (
    <View style={styles.row}>
      <Text style={[type.title, { color: colors.text }]}>{title}</Text>
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: space.lg,
    paddingTop: space.md,
    paddingBottom: space.xs,
    minHeight: 56,
  },
});
