"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useTimelineLocale } from "./TimelineLocaleProvider";

/** Physical canvas scrolling, independent of the visible date range. */
export function TimelineCanvasScroller({ title, children }: { title: string; children: ReactNode }) {
  const { messages } = useTimelineLocale();
  const viewport = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const [scroll, setScroll] = useState({ position: 0, max: 0 });

  function sync() {
    const element = viewport.current;
    if (!element) return;
    const max = Math.max(0, element.scrollWidth - element.clientWidth);
    const position = max ? Math.max(0, Math.min(1000, Math.round(element.scrollLeft / max * 1000))) : 0;
    setScroll(previous => previous.max === max && previous.position === position ? previous : { max, position });
  }

  useEffect(() => {
    sync();
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(sync) : null;
    if (viewport.current) observer?.observe(viewport.current);
    if (content.current) observer?.observe(content.current);
    window.addEventListener("resize", sync);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", sync);
    };
  }, []);

  return <>
    <div ref={viewport} className="chronovis-block__canvas-scroll" onScroll={sync}>
      <div ref={content} className="chronovis-block__canvas-content">{children}</div>
    </div>
    {scroll.max > 1 && <label className="chronovis-canvas-pan">
      <span>{messages.canvasPan}</span>
      <input type="range" min={0} max={1000} step={1} value={scroll.position}
        aria-label={`${messages.canvasPan}: ${title}`}
        aria-valuetext={`${Math.round(scroll.position / 10)}%`}
        onChange={event => {
          const element = viewport.current;
          if (!element) return;
          element.scrollLeft = Number(event.target.value) / 1000 * (element.scrollWidth - element.clientWidth);
          sync();
        }} />
    </label>}
  </>;
}
