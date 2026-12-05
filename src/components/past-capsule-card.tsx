import { Text, StyleSheet, Image, Pressable } from "react-native";
import { useColors } from "@/hooks/use-colors";
import { space, radius } from "@/constants/tokens";

type Props = {
  prompt: string;
  date: string;
  imageUrl: string;
  onPress: () => void;
};

export function PastCapsuleCard({ prompt, date, imageUrl, onPress }: Props) {
  const colors = useColors();

  return (
    <Pressable style={({ pressed }) => [styles.card, pressed && { opacity: 0.7 }]} onPress={onPress}>
      <Image source={{ uri: imageUrl }} style={styles.image} />
      <Text style={[styles.prompt, { color: colors.text }]} numberOfLines={1}>{prompt}</Text>
      <Text style={[styles.date, { color: colors.muted }]}>{date}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { width: 140, gap: space.xxs },
  image: { width: 140, height: 140, borderRadius: radius.md },
  prompt: { fontSize: 14, fontWeight: "500" },
  date: { fontSize: 14 },
});
