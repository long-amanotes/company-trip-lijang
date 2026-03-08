import { useEffect } from "react";
import { useTranslation } from "react-i18next";

/**
 * Syncs document.documentElement.lang with the active i18n language
 * for accessibility and browser tooling. Renders nothing.
 */
export function DocumentLangSync() {
  const { i18n } = useTranslation();

  useEffect(() => {
    const lang = i18n.language?.split("-")[0] ?? "vi";
    document.documentElement.lang = ["vi", "en"].includes(lang) ? lang : "vi";
  }, [i18n.language]);

  return null;
}
