// Rozet tanımları ve kazanma kuralları. Yeni rozet eklemek = bu listeye bir kayıt eklemek (iki dilde).
// icon: uygulamadaki Ionicons ikon adı.
export const ACHIEVEMENTS = [
  {
    key: "first-light", icon: "sparkles-outline",
    tr: { name: "İlk ışık", description: "İlk kapsülüne katıl.", earned: "İlk kapsülüne katıldın." },
    en: { name: "First light", description: "Join your first capsule.", earned: "You joined your first capsule." },
  },
  {
    key: "early-bird", icon: "sunny-outline",
    tr: { name: "Erken kuş", description: "Bir kapsüle ilk katılan sen ol.", earned: "Bir kapsüle ilk sen katıldın." },
    en: { name: "Early bird", description: "Be the first to join a capsule.", earned: "You were the first to join a capsule." },
  },
  {
    key: "top-ten", icon: "ribbon-outline",
    tr: { name: "İlk ondakiler", description: "Bir kapsüle ilk 10 kişi arasında katıl.", earned: "Bir kapsüle ilk 10 kişi arasında katıldın." },
    en: { name: "Top ten", description: "Join a capsule among the first 10 people.", earned: "You joined a capsule among the first 10." },
  },
  {
    key: "close-call", icon: "hourglass-outline",
    tr: { name: "Kıl payı", description: "Kapsül açılmadan önceki son 5 dakikada katıl.", earned: "Kapsül açılmadan son 5 dakikada katıldın." },
    en: { name: "Close call", description: "Join in the last 5 minutes before a capsule opens.", earned: "You joined in the last 5 minutes." },
  },
  {
    key: "night-owl", icon: "moon-outline",
    tr: { name: "Gece kuşu", description: "Gece yarısı ile sabah 5 arasında katıl.", earned: "Gece yarısından sonra katıldın." },
    en: { name: "Night owl", description: "Join between midnight and 5 am.", earned: "You joined after midnight." },
  },
  {
    key: "sunrise", icon: "partly-sunny-outline",
    tr: { name: "Gün doğumu", description: "Sabah 5 ile 8 arasında katıl.", earned: "Sabahın erken saatinde katıldın." },
    en: { name: "Sunrise", description: "Join between 5 and 8 am.", earned: "You joined in the early morning." },
  },
  {
    key: "neighbors", icon: "people-outline",
    tr: { name: "Komşular", description: "Aynı kapsüle seninle aynı şehirden biri daha katılsın.", earned: "Aynı kapsüle seninle aynı şehirden biri daha katıldı." },
    en: { name: "Neighbors", description: "Have someone from your city join the same capsule.", earned: "Someone from your city joined the same capsule." },
  },
  {
    key: "second-thought", icon: "refresh-outline",
    tr: { name: "İkinci düşünce", description: "Katkını silip yeniden gönder.", earned: "Katkını silip yeniden gönderdin." },
    en: { name: "Second thought", description: "Delete your photo and send a new one.", earned: "You swapped your photo for a new one." },
  },
  {
    key: "wanderer", icon: "map-outline",
    tr: { name: "Gezgin", description: "3 farklı şehirden katıl.", earned: "3 farklı şehirden katıldın." },
    en: { name: "Wanderer", description: "Join from 3 different cities.", earned: "You joined from 3 different cities." },
  },
  {
    key: "world-citizen", icon: "earth-outline",
    tr: { name: "Dünya vatandaşı", description: "3 farklı ülkeden katıl.", earned: "3 farklı ülkeden katıldın." },
    en: { name: "World citizen", description: "Join from 3 different countries.", earned: "You joined from 3 different countries." },
  },
  {
    key: "seven-days", icon: "calendar-outline",
    tr: { name: "Haftanın her günü", description: "Haftanın 7 farklı gününde en az birer kez katıl.", earned: "Haftanın her gününde en az bir kez katıldın." },
    en: { name: "Every day of the week", description: "Join at least once on each day of the week.", earned: "You've joined on every day of the week." },
  },
  {
    key: "full-month", icon: "albums-outline",
    tr: { name: "Dolu bir ay", description: "Bir ay içinde 10 kapsüle katıl.", earned: "Bir ayda 10 kapsüle katıldın." },
    en: { name: "Full month", description: "Join 10 capsules in one month.", earned: "You joined 10 capsules in a month." },
  },
  {
    key: "welcome-back", icon: "hand-left-outline",
    tr: { name: "Yeniden merhaba", description: "30 günlük bir aradan sonra geri dön.", earned: "30 gün aradan sonra geri döndün." },
    en: { name: "Welcome back", description: "Come back after a 30-day break.", earned: "You came back after 30 days." },
  },
  {
    key: "ten-moments", icon: "medal-outline",
    tr: { name: "On an", description: "Toplam 10 kapsüle katıl.", earned: "Toplam 10 kapsüle katıldın." },
    en: { name: "Ten moments", description: "Join 10 capsules in total.", earned: "You've joined 10 capsules." },
  },
  {
    key: "fifty-moments", icon: "trophy-outline",
    tr: { name: "Elli an", description: "Toplam 50 kapsüle katıl.", earned: "Toplam 50 kapsüle katıldın." },
    en: { name: "Fifty moments", description: "Join 50 capsules in total.", earned: "You've joined 50 capsules." },
  },
];

// Uygulamaya gönderilecek hâli: istenen dilde ad, nasıl kazanılır ve kazanıldıktan sonraki açıklama
export function localizeAchievement(a, lang) {
  if (!a) return null;
  const text = a[lang] ?? a.tr;
  return { key: a.key, icon: a.icon, name: text.name, description: text.description, earnedDescription: text.earned };
}

const ACTIVE = "user_id = ? AND deleted_at IS NULL";
const istanbulHour = (date) => (date.getUTCHours() + 3) % 24;

// Yeni bir katkıdan sonra kazanılan rozetleri hesaplar ve kaydeder. Yeni kazanılanları döndürür.
export async function awardAchievements(conn, { userId, contribution, capsule, rank, startOfMonth }) {
  const now = new Date(contribution.created_at);
  const one = async (sql, params) => Number(Object.values((await conn.query(sql, params))[0][0])[0]);

  const total = await one(`SELECT COUNT(*) FROM contributions WHERE ${ACTIVE}`, [userId]);
  const checks = {
    "first-light": total >= 1,
    "early-bird": rank === 1,
    "top-ten": rank <= 10,
    "close-call": new Date(capsule.opens_at) - now <= 5 * 60_000,
    "night-owl": istanbulHour(now) < 5,
    sunrise: istanbulHour(now) >= 5 && istanbulHour(now) < 8,
    neighbors:
      contribution.city !== null &&
      (await one(
        "SELECT COUNT(*) FROM contributions WHERE capsule_id = ? AND city = ? AND user_id <> ? AND deleted_at IS NULL",
        [capsule.id, contribution.city, userId],
      )) > 0,
    "second-thought":
      (await one("SELECT COUNT(*) FROM contributions WHERE capsule_id = ? AND user_id = ? AND deleted_at IS NOT NULL", [
        capsule.id,
        userId,
      ])) > 0,
    wanderer: (await one(`SELECT COUNT(DISTINCT city) FROM contributions WHERE ${ACTIVE}`, [userId])) >= 3,
    "world-citizen": (await one(`SELECT COUNT(DISTINCT country) FROM contributions WHERE ${ACTIVE}`, [userId])) >= 3,
    "seven-days":
      (await one(
        `SELECT COUNT(DISTINCT DAYOFWEEK(created_at + INTERVAL 3 HOUR)) FROM contributions WHERE ${ACTIVE}`,
        [userId],
      )) === 7,
    "full-month": (await one(`SELECT COUNT(*) FROM contributions WHERE ${ACTIVE} AND created_at >= ?`, [userId, startOfMonth])) >= 10,
    "welcome-back":
      (await one(
        `SELECT COUNT(*) FROM contributions WHERE ${ACTIVE} AND id <> ? AND created_at > ? - INTERVAL 30 DAY`,
        [userId, contribution.id, now],
      )) === 0 && total > 1,
    "ten-moments": total >= 10,
    "fifty-moments": total >= 50,
  };

  const earned = [];
  for (const a of ACHIEVEMENTS) {
    if (!checks[a.key]) continue;
    const [result] = await conn.query(
      "INSERT IGNORE INTO user_achievements (user_id, achievement_key, contribution_id) VALUES (?, ?, ?)",
      [userId, a.key, contribution.id],
    );
    if (result.affectedRows === 1) earned.push(a); // daha önce kazanılmamışsa "yeni"
  }
  return earned;
}

// Silinen katkının kazandırdığı rozetleri geri alır (puanlarda olduğu gibi).
export async function revokeAchievements(conn, userId, contributionId) {
  await conn.query("DELETE FROM user_achievements WHERE contribution_id = ?", [contributionId]);
  await conn.query(
    `UPDATE users SET equipped_badge = NULL WHERE id = ? AND equipped_badge IS NOT NULL
     AND equipped_badge NOT IN (SELECT achievement_key FROM user_achievements WHERE user_id = ?)`,
    [userId, userId],
  );
}

export const findAchievement = (key) => ACHIEVEMENTS.find((a) => a.key === key) ?? null;
