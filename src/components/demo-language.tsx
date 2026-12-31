"use client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { DEMO_LOCALE_KEY, resolveDemoLocale, translate, translateDiagnostic, type DemoLocale, type DemoMessage } from "@/lib/demo-i18n";

const DemoLanguageContext = createContext({ locale: "en" as DemoLocale, setLocale: (_locale: DemoLocale) => {} });
export function DemoLanguageProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<DemoLocale>("en");
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let stored: string | null = null;
    try { stored = localStorage.getItem(DEMO_LOCALE_KEY); } catch {}
    setLocale(resolveDemoLocale(stored === "en" || stored === "es-AR" ? stored : navigator.language));
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    document.documentElement.lang = locale;
    document.title = locale === "en" ? "Chronovis — Interactive comparative timelines" : "Chronovis — Líneas temporales comparativas";
    try { localStorage.setItem(DEMO_LOCALE_KEY, locale); } catch {}
  }, [locale, ready]);
  return <DemoLanguageContext.Provider value={{ locale, setLocale }}>{children}</DemoLanguageContext.Provider>;
}
export function useDemoLanguage() {
  const { locale, setLocale } = useContext(DemoLanguageContext);
  return { locale, setLocale, t: (message: DemoMessage) => translate(locale, message),
    diagnostic: (message: string) => translateDiagnostic(locale, message) };
}
export function LanguageSelector() {
  const { locale, setLocale, t } = useDemoLanguage();
  return <label className="demo-language"><span>{t("Idioma del sitio")}</span>
    <select value={locale} onChange={e => setLocale(e.target.value as DemoLocale)}>
      <option value="en">English</option><option value="es-AR">Español</option>
    </select>
  </label>;
}
