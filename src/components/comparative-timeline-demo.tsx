"use client";

import { useState } from "react";

import {
  ComparativeTimeline,
  type TimelineTheme
} from "chronovis-react-kit";

import { localizedAtlas } from "@/data/localized-atlas";
import { useDemoLanguage } from "./demo-language";

export function ComparativeTimelineDemo() {
  const { locale, t } = useDemoLanguage();
  const [theme, setTheme] = useState<TimelineTheme>("light");
  return (
    <>
    <div className="mb-3 flex flex-wrap items-center justify-end gap-2 text-sm text-slate-700">
      <label htmlFor="atlas-theme" className="font-medium">{t("Tema de la visualización")}</label>
      <select id="atlas-theme" value={theme} onChange={e => setTheme(e.target.value as TimelineTheme)} className="rounded-md border border-line bg-panel px-3 py-2">
        <option value="light">{t("Claro")}</option>
        <option value="dark">{t("Oscuro")}</option>
        <option value="system">{t("Sistema")}</option>
      </select>
    </div>
    <ComparativeTimeline
      theme={theme}
      locale={locale}
      {...localizedAtlas(locale)}
    />
    </>
  );
}
