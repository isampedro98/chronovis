import type { TimelineEvent } from "../types/timeline";
import { DEFAULT_LOCALE, getTimelineMessages, resolveTimelineLocale } from "./locale";

export function formatTimelineDate(rawDate: string, locale = DEFAULT_LOCALE) {
  const options: Intl.DateTimeFormatOptions = { year: "numeric", timeZone: "UTC" };
  if (!/^\d{4}$/.test(rawDate)) options.month = "short";
  if (!/^\d{4}(-\d{2})?$/.test(rawDate)) options.day = "numeric";
  return new Intl.DateTimeFormat(resolveTimelineLocale(locale), options).format(new Date(rawDate));
}

export function formatTimelineEventDate(event: TimelineEvent, locale = DEFAULT_LOCALE, ongoingLabel = getTimelineMessages(locale).ongoing) {
  if (!event.end) {
    return formatTimelineDate(event.start, locale);
  }
  const endLabel = event.isOngoing ? ongoingLabel : formatTimelineDate(event.end, locale);
  return `${formatTimelineDate(event.start, locale)} - ${endLabel}`;
}
