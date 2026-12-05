import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Stack, router } from "expo-router";
import { useColors } from "@/hooks/use-colors";
import { Button } from "@/components/button";
import { Muted } from "@/components/screen";
import { fetchMe, removeAvatar, updateBio, updateDisplayName, uploadAvatar } from "@/api/account";
import { Avatar } from "@/components/avatar";
import { space, radius } from "@/constants/tokens";
import { t } from "@/i18n";

// Profil fotoğrafı, ad ve "hakkında" yazısı tek ekranda.
// Hiçbir değişiklik "Kaydet"e basılana kadar sunucuya gitmez; çıkarsan değişiklikler kaybolur.
export default function ProfileEdit() {
  const colors = useColors();
  const [initial, setInitial] = useState<{ name: string; bio: string } | null>(null);
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [saving, setSaving] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  // Kaydedilmeyi bekleyen fotoğraf değişikliği: yeni fotoğraf ya da kaldırma
  const [pendingAvatar, setPendingAvatar] = useState<{ kind: "set"; uri: string } | { kind: "remove" } | null>(null);
  // Kırpılan fotoğraf yüklenmeden önce dairesel önizlemede gösterilir
  const [previewUri, setPreviewUri] = useState<string | null>(null);

  useEffect(() => {
    fetchMe()
      .then((m) => {
        setInitial({ name: m.displayName, bio: m.bio ?? "" });
        setName(m.displayName);
        setBio(m.bio ?? "");
        setAvatarUrl(m.avatarUrl);
      })
      .catch((e) => Alert.alert(t("common.loadFailed", { error: e.message })));
  }, []);

  const changed =
    initial !== null && (name.trim() !== initial.name || bio.trim() !== initial.bio || pendingAvatar !== null);

  // Ekranda görünen fotoğraf: bekleyen değişiklik varsa o, yoksa kayıtlı olan
  const shownAvatar =
    pendingAvatar?.kind === "set" ? pendingAvatar.uri : pendingAvatar?.kind === "remove" ? null : avatarUrl;

  async function pickAvatar() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1], // avatar kare kırpılır, daire içinde gösterilir
      quality: 0.7,
    });
    if (result.canceled) return;
    setPreviewUri(result.assets[0].uri); // önce önizleme: kullanıcı daire içinde nasıl duracağını görsün
  }

  function confirmAvatar() {
    if (!previewUri) return;
    setPendingAvatar({ kind: "set", uri: previewUri }); // henüz yüklenmedi, Kaydet'i bekliyor
    setPreviewUri(null);
  }

  function deleteAvatar() {
    // Kayıtlı bir fotoğraf varsa kaldırılmak üzere işaretle; sadece seçilmiş olan varsa onu geri al
    setPendingAvatar(avatarUrl ? { kind: "remove" } : null);
  }

  async function save() {
    if (!initial) return;
    setSaving(true);
    try {
      if (pendingAvatar?.kind === "set") await uploadAvatar(pendingAvatar.uri);
      if (pendingAvatar?.kind === "remove") await removeAvatar();
      if (name.trim() !== initial.name) await updateDisplayName(name);
      if (bio.trim() !== initial.bio) await updateBio(bio);
      router.back();
    } catch (e) {
      Alert.alert(t("common.saveFailed"), (e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  const input = [styles.input, { color: colors.text, backgroundColor: colors.card }];

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.background }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <Stack.Screen options={{ title: t("edit.title") }} />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.avatarBlock}>
          <Pressable onPress={pickAvatar} disabled={saving} accessibilityLabel={t("edit.changePhoto")}>
            <Avatar name={name || "?"} uri={shownAvatar} size={96} />
            {saving && pendingAvatar && (
              <View style={styles.avatarBusy}>
                <ActivityIndicator color="#fff" />
              </View>
            )}
          </Pressable>
          <View style={styles.avatarActions}>
            <Pressable onPress={pickAvatar} disabled={saving} hitSlop={8}>
              <Text style={[styles.link, { color: colors.text }]}>{shownAvatar ? t("edit.changePhoto") : t("edit.addPhoto")}</Text>
            </Pressable>
            {shownAvatar && (
              <Pressable onPress={deleteAvatar} disabled={saving} hitSlop={8}>
                <Text style={[styles.link, { color: colors.muted }]}>{t("common.remove")}</Text>
              </Pressable>
            )}
          </View>
          {pendingAvatar && <Muted>{t("edit.photoPending")}</Muted>}
        </View>

        <Text style={[styles.label, { color: colors.text }]}>{t("edit.name")}</Text>
        <TextInput value={name} onChangeText={setName} maxLength={24} autoCorrect={false} style={input} />
        <Muted>{t("edit.nameRule")}</Muted>

        <Text style={[styles.label, { color: colors.text }]}>{t("edit.about")}</Text>
        <TextInput
          value={bio}
          onChangeText={setBio}
          maxLength={160}
          multiline
          placeholder={t("edit.aboutPlaceholder")}
          placeholderTextColor={colors.muted}
          style={[input, styles.bio]}
        />
        <Text style={[styles.counter, { color: colors.muted }]}>{bio.length}/160</Text>

        <Modal visible={previewUri !== null} transparent animationType="fade" onRequestClose={() => setPreviewUri(null)}>
          <View style={styles.previewBackdrop}>
            <View style={[styles.previewCard, { backgroundColor: colors.background }]}>
              <Text style={[styles.previewTitle, { color: colors.text }]}>{t("edit.previewTitle")}</Text>
              <Avatar name={name || "?"} uri={previewUri} size={160} />
              <View style={styles.previewSmall}>
                <Avatar name={name || "?"} uri={previewUri} size={44} />
                <Text style={{ color: colors.muted, fontSize: 13 }}>{t("edit.previewSmall")}</Text>
              </View>
              <Button label={t("edit.use")} onPress={confirmAvatar} style={styles.previewButton} />
              <Button
                label={t("capsule.pickAnother")}
                variant="secondary"
                onPress={() => {
                  setPreviewUri(null);
                  pickAvatar();
                }}
                style={styles.previewButton}
              />
              <Pressable onPress={() => setPreviewUri(null)} hitSlop={8}>
                <Text style={{ color: colors.muted, fontWeight: "600" }}>{t("common.cancel")}</Text>
              </Pressable>
            </View>
          </View>
        </Modal>

        <Button label={saving ? t("common.saving") : t("common.save")} onPress={save} disabled={!changed || saving} style={styles.save} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  avatarBlock: { alignItems: "center", gap: space.sm, marginBottom: space.xs },
  avatarBusy: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, borderRadius: 48, backgroundColor: "rgba(0,0,0,0.35)", alignItems: "center", justifyContent: "center" },
  avatarActions: { flexDirection: "row", gap: space.lg },
  link: { fontSize: 15, fontWeight: "600" },
  previewBackdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "center", padding: space.xl },
  previewCard: { borderRadius: radius.lg, padding: space.xl, alignItems: "center", gap: space.md },
  previewTitle: { fontSize: 18, fontWeight: "600" },
  previewSmall: { flexDirection: "row", alignItems: "center", gap: space.xs },
  previewButton: { alignSelf: "stretch" },
  content: { padding: space.lg, gap: space.xs },
  label: { fontSize: 15, fontWeight: "600", marginTop: space.sm },
  input: { paddingHorizontal: space.md, paddingVertical: space.sm, borderRadius: radius.md, fontSize: 16 },
  bio: { minHeight: 96, textAlignVertical: "top" },
  counter: { fontSize: 12, alignSelf: "flex-end" },
  save: { marginTop: space.lg },
});
