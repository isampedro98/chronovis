"use client";

import { useState } from "react";

import {
  ComparativeTimeline,
  type TimelineTheme
} from "chronovis-react-kit";

import { categoryMeta, events } from "@/data/events";
import { sourceKindLabels, sources } from "@/data/sources";
import { demoTimelineGroups, demoTimelinePeriods } from "@/data/timeline-config";

export function ComparativeTimelineDemo() {
  const [theme, setTheme] = useState<TimelineTheme>("light");
  return (
    <>
    <div className="mb-3 flex flex-wrap items-center justify-end gap-2 text-sm text-slate-700">
      <label htmlFor="atlas-theme" className="font-medium">Tema de la visualización</label>
      <select id="atlas-theme" value={theme} onChange={e => setTheme(e.target.value as TimelineTheme)} className="rounded-md border border-line bg-panel px-3 py-2">
        <option value="light">Claro</option>
        <option value="dark">Oscuro</option>
        <option value="system">Sistema</option>
      </select>
    </div>
    <ComparativeTimeline
      theme={theme}
      locale="es-AR"
      categories={categoryMeta}
      events={events}
      groups={demoTimelineGroups}
      periods={demoTimelinePeriods}
      sources={sources}
      sourceKindLabels={sourceKindLabels}
    />
    </>
  );
}
