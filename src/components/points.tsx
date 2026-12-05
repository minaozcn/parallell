import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useColors } from "@/hooks/use-colors";
import { space } from "@/constants/tokens";

// Elmas (uygulamanın puan birimi) gösterimi. ✦ sadece "tepki" anlamında kullanılır.
export function Points({ value, size = 16 }: { value: number | null; size?: number }) {
  const colors = useColors();
  return (
    <View style={styles.row} accessibilityLabel={`${value ?? 0} elmas`}>
      <Ionicons name="diamond-outline" size={size} color={colors.text} />
      <Text style={{ color: colors.text, fontSize: size, fontWeight: "600" }}>{value ?? "—"}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: space.xxs },
});
