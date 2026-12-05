// Tasarım token'ları: uygulamadaki bütün ölçüler buradan gelir.
// Kural: kodda doğrudan sayı (gap: 14) yazmak yerine token kullan (gap: space.md).

// Boşluk ölçeği: 4'ün katları
export const space = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20, // ekran kenar boşluğu
  xl: 24,
  xxl: 32,
  xxxl: 40,
} as const;

// Köşe yuvarlaklığı: üç seviye
export const radius = {
  sm: 8, // çip, küçük etiket
  md: 14, // buton, küçük kart, fotoğraf
  lg: 20, // büyük kart, panel
} as const;

// Yazı ölçeği
export const type = {
  display: { fontSize: 32, fontWeight: "700" },
  title: { fontSize: 28, fontWeight: "700" }, // ekran başlığı
  heading: { fontSize: 18, fontWeight: "600" }, // bölüm başlığı
  bodyStrong: { fontSize: 16, fontWeight: "600" },
  body: { fontSize: 15, fontWeight: "400" },
  caption: { fontSize: 13, fontWeight: "400" },
  micro: { fontSize: 11, fontWeight: "600" },
} as const;

// Dokunma alanı: iOS'un önerdiği en küçük boyut
export const MIN_TOUCH = 44;
