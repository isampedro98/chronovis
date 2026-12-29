import type { TimelineEvent } from "../types/timeline";
import { DEFAULT_LOCALE, getTimelineMessages, resolveTimelineLocale } from "./locale";

type Precision = "year" | "month" | "day";
const MAX_FORMATTERS = 96;
// Bounded cache: at most 96 locale/precision pairs (including invalid locale aliases).
const formatters = new Map<string, Intl.DateTimeFormat>();

function getFormatter(locale: string, precision: Precision) {
  const key = JSON.stringify([locale, precision]);
  const existing = formatters.get(key);
  if (existing) return existing;
  const options: Intl.DateTimeFormatOptions = { year: "numeric", timeZone: "UTC" };
  if (precision !== "year") options.month = "short";
  if (precision === "day") options.day = "numeric";
  const formatter = new Intl.DateTimeFormat(resolveTimelineLocale(locale), options);
  if (formatters.size >= MAX_FORMATTERS) {
    const oldest = formatters.keys().next().value;
    if (oldest !== undefined) formatters.delete(oldest);
  }
  formatters.set(key, formatter);
  return formatter;
}

export function formatTimelineDate(rawDate: string, locale = DEFAULT_LOCALE) {
  const precision: Precision = /^\d{4}$/.test(rawDate) ? "year" : /^\d{4}-\d{2}$/.test(rawDate) ? "month" : "day";
  return getFormatter(locale, precision).format(new Date(rawDate));
}

export function formatTimelineEventDate(event: TimelineEvent, locale = DEFAULT_LOCALE, ongoingLabel?: string) {
  if (!event.end) return formatTimelineDate(event.start, locale);
  const endLabel = event.isOngoing ? ongoingLabel ?? getTimelineMessages(locale).ongoing : formatTimelineDate(event.end, locale);
  return `${formatTimelineDate(event.start, locale)} - ${endLabel}`;
}
