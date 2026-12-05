import { getLocales } from "expo-localization";
import { tr } from "./tr";
import { en } from "./en";

// Uygulama dili telefonun diline göre seçilir: Türkçe telefonda Türkçe, diğerlerinde İngilizce.
export type Lang = "tr" | "en";
export const lang: Lang = getLocales()[0]?.languageCode === "tr" ? "tr" : "en";

// Tarih/saat biçimleri için (ör. "27 Eki" / "Oct 27")
export const locale = lang === "tr" ? "tr-TR" : "en-US";

export type TranslationKey = keyof typeof tr;
const dict: Record<TranslationKey, string> = lang === "tr" ? tr : en;

// t("capsule.countdown", { time: "54 dk" }) → "54 dk sonra açılıyor"
export function t(key: TranslationKey, params?: Record<string, string | number>): string {
  let text: string = dict[key];
  if (params) {
    for (const [name, value] of Object.entries(params)) text = text.split(`{${name}}`).join(String(value));
  }
  return text;
}
