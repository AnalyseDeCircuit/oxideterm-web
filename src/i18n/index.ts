import en from "./en.json";
import zhHans from "./zh-hans.json";
import zhHant from "./zh-hant.json";
import ja from "./ja.json";
import ko from "./ko.json";
import fr from "./fr.json";
import de from "./de.json";
import es from "./es.json";
import it from "./it.json";
import ptBr from "./pt-br.json";
import vi from "./vi.json";
import ru from "./ru.json";
import uk from "./uk.json";
import pl from "./pl.json";
import tr from "./tr.json";
import id from "./id.json";

export type LangKey =
  | "en"
  | "zh-hans"
  | "zh-hant"
  | "ja"
  | "ko"
  | "fr"
  | "de"
  | "es"
  | "it"
  | "pt-br"
  | "vi"
  | "ru"
  | "uk"
  | "pl"
  | "tr"
  | "id";

export const translations: Record<LangKey, typeof en> = {
  en,
  "zh-hans": zhHans,
  "zh-hant": zhHant,
  ja,
  ko,
  fr,
  de,
  es,
  it,
  "pt-br": ptBr,
  vi,
  ru,
  uk,
  pl,
  tr,
  id,
};

export const languages: { key: LangKey; label: string }[] = [
  { key: "en", label: "English" },
  { key: "zh-hans", label: "简体中文" },
  { key: "zh-hant", label: "繁體中文" },
  { key: "ja", label: "日本語" },
  { key: "ko", label: "한국어" },
  { key: "fr", label: "Français" },
  { key: "de", label: "Deutsch" },
  { key: "es", label: "Español" },
  { key: "it", label: "Italiano" },
  { key: "pt-br", label: "Português" },
  { key: "vi", label: "Tiếng Việt" },
  { key: "ru", label: "Русский" },
  { key: "uk", label: "Українська" },
  { key: "pl", label: "Polski" },
  { key: "tr", label: "Türkçe" },
  { key: "id", label: "Bahasa Indonesia" },
];

export function t(lang: LangKey) {
  return translations[lang] ?? translations.en;
}

export function langPath(lang: LangKey): string {
  return lang === "en" ? "/" : `/${lang}/`;
}

export function docsPath(lang: LangKey): string {
  if (lang === "zh-hans") return `/${lang}/docs/`;
  return "/docs/";
}

export function legalPath(lang: LangKey): string {
  if (lang === "zh-hans") return `/${lang}/legal/`;
  return "/legal/";
}

export function pluginsPath(lang: LangKey): string {
  return lang === "en" ? "/plugins/" : `/${lang}/plugins/`;
}

export function changelogPath(lang: LangKey): string {
  if (lang === "zh-hans" || lang === "zh-hant") return "/zh-hans/changelog/";
  return "/changelog/";
}

export type PageRoute = "home" | "plugins" | "changelog" | "legal";

export function routePath(route: PageRoute, lang: LangKey): string {
  switch (route) {
    case "plugins":
      return pluginsPath(lang);
    case "changelog":
      return changelogPath(lang);
    case "legal":
      return legalPath(lang);
    default:
      return langPath(lang);
  }
}
