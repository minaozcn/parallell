// Sunucunun ürettiği metinlerin İngilizce karşılıkları.
// Uygulama her istekte "Accept-Language" başlığıyla dilini bildirir.

export const reqLang = (req) => ((req.get("Accept-Language") ?? "").toLowerCase().startsWith("tr") ? "tr" : "en");

// Hata mesajları: Türkçe metin → İngilizce
const ERRORS_EN = {
  "Ad 2-24 karakter olmalı; harf, rakam, boşluk, . _ - kullanılabilir": "Name must be 2–24 characters: letters, numbers, spaces, . _ -",
  "Fotoğraf gerekli": "A photo is required",
  "Geçersiz bildirim sebebi": "Invalid report reason",
  "Geçersiz sebep": "Invalid reason",
  "Kendi fotoğrafına tepki veremezsin": "You can't react to your own photo",
  "Kendi fotoğrafını bildiremezsin": "You can't report your own photo",
  "Kendini engelleyemezsin": "You can't block yourself",
  "Mesaj 1-1000 karakter olmalı": "Message must be 1–1000 characters",
  "Geçersiz kullanıcı": "Invalid user",
  "Bu kişiyle henüz paralel bağlantın yok": "You're not a parallel connection with this person yet",
  "Kapsül henüz açılmadı": "This capsule hasn't opened yet",
  "Bu eşyaya sahip değilsin": "You don't own this item",
  "Bu rozeti henüz kazanmadın": "You haven't earned this badge yet",
  "Fotoğraf bulunamadı": "Photo not found",
  "Kapsül bulunamadı": "Capsule not found",
  "Katkı bulunamadı": "Photo not found",
  "Profil bulunamadı": "Profile not found",
  "Ürün bulunamadı": "Item not found",
  "Bu fotoğrafı zaten bildirdin": "You've already reported this photo",
  "Bu kapsüle zaten katıldın": "You've already joined this capsule",
  "Bu ürüne zaten sahipsin": "You already own this item",
  "Kapsül açıldıktan sonra katkı silinemez": "Photos can't be deleted after the capsule opens",
  "Katılım süresi doldu": "This capsule is closed",
  "Yeterli elmasın yok": "You don't have enough diamonds",
  "Biraz yavaşla: dakikada en fazla 20 mesaj": "Slow down: at most 20 messages per minute",
  "Sunucu hatası": "Server error",
};

export const translateError = (message, lang) => (lang === "en" ? ERRORS_EN[message] ?? message : message);

// Kapsül soruları veritabanında İngilizce saklanır; Türkçe karşılıkları:
const PROMPTS_TR = {
  "Show us your sky.": "Bize gökyüzünü göster.",
  "The view from your window.": "Pencerenden görünen manzara.",
  "Your coffee or tea today.": "Bugünkü kahven ya da çayın.",
  "Something blue near you.": "Yakınındaki mavi bir şey.",
  "Your shoes right now.": "Şu an ayağındaki ayakkabılar.",
  "The light where you are.": "Bulunduğun yerin ışığı.",
  "What's on your table?": "Masanda ne var?",
  "Your street, right now.": "Şu an sokağın.",
  "Something green.": "Yeşil bir şey.",
  "Where you're sitting.": "Oturduğun yer.",
};

export const localizePrompt = (prompt, lang) => (lang === "tr" ? PROMPTS_TR[prompt] ?? prompt : prompt);
