export const locales = ["fa", "en"] as const;
export type Locale = (typeof locales)[number];
export function direction(locale: Locale) {
  return locale === "fa" ? "rtl" : "ltr";
}
