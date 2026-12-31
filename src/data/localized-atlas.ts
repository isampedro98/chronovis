import { events, categoryMeta } from "./events";
import { sources, sourceKindLabels } from "./sources";
import { demoTimelineGroups, demoTimelinePeriods } from "./timeline-config";
import { englishEvents, englishCategories, englishGroups, englishPeriods, englishSourceKinds } from "./atlas-english";
import type { DemoLocale } from "../lib/demo-i18n";
const spanish = { events, categories: categoryMeta, sources, sourceKindLabels, groups: demoTimelineGroups, periods: demoTimelinePeriods };
const english = {
  events: events.map(event => {
    const [title, shortTitle, summary] = englishEvents[event.id];
    return { ...event, title, shortTitle: shortTitle ?? undefined, summary };
  }),
  categories: categoryMeta.map(category => ({ ...category, label: englishCategories[category.id] })),
  sources: sources.map(source => ({ ...source, title: source.fullTitle ?? source.title })),
  sourceKindLabels: englishSourceKinds,
  groups: demoTimelineGroups.map(group => ({ ...group, content: englishGroups[group.id] })),
  periods: demoTimelinePeriods.map(period => ({ ...period, ...englishPeriods[period.id] }))
};
export function localizedAtlas(locale: DemoLocale) { return locale === "en" ? english : spanish; }
