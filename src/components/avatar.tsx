import { Image, StyleSheet, Text, View } from "react-native";
import { useColors } from "@/hooks/use-colors";

// Kişinin göründüğü her yerde aynı avatar: profil fotoğrafı, yoksa adın baş harfi
export function Avatar({ name, uri, size = 40 }: { name: string; uri?: string | null; size?: number }) {
  const colors = useColors();
  const shape = { width: size, height: size, borderRadius: size / 2 };

  if (uri) return <Image source={{ uri }} style={[shape, { backgroundColor: colors.card }]} />;

  return (
    <View style={[styles.circle, shape, { backgroundColor: colors.buttonBackground }]}>
      <Text style={{ color: colors.buttonText, fontSize: size * 0.4, fontWeight: "600" }}>{name.charAt(0).toUpperCase()}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  circle: { alignItems: "center", justifyContent: "center" },
});
