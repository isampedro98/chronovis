"use client";
import { createContext, useContext, useMemo, type ReactNode } from "react";
import { DEFAULT_LOCALE, getTimelineMessages, resolveTimelineLocale, type TimelineMessages } from "../lib/locale";

const TimelineLocaleContext = createContext({ locale: DEFAULT_LOCALE, messages: getTimelineMessages() });

/** Also supports separately mounted kit components outside ComparativeTimeline. */
export function TimelineLocaleProvider({ locale = DEFAULT_LOCALE, messages, children }: {
  locale?: string; messages?: Partial<TimelineMessages>; children: ReactNode;
}) {
  const value = useMemo(() => ({
    locale: resolveTimelineLocale(locale), messages: getTimelineMessages(locale, messages)
  }), [locale, messages]);
  return <TimelineLocaleContext.Provider value={value}>{children}</TimelineLocaleContext.Provider>;
}

export function useTimelineLocale() { return useContext(TimelineLocaleContext); }
