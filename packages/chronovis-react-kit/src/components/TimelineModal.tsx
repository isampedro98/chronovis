"use client";

import { useTimelineLocale } from "./TimelineLocaleProvider";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { safeSourceUrl } from "../lib/source-url";
import { formatTimelineEventDate } from "../lib/date";
import type { TimelineCategory, TimelineEvent, TimelineSource } from "../types/timeline";

export interface TimelineModalSource extends TimelineSource {
  kindLabel?: string;
}

export interface TimelineDetailContext {
  event: TimelineEvent;
  category: TimelineCategory | null;
  relatedEvents: TimelineEvent[];
  sources: TimelineModalSource[];
  onClose: () => void;
  onSelectEvent: (eventId: string) => void;
}
export interface TimelineModalProps {
  event: TimelineEvent | null;
  category?: TimelineCategory | null;
  relatedEvents?: TimelineEvent[];
  sources?: TimelineModalSource[];
  onClose: () => void;
  onSelectEvent: (eventId: string) => void;
  renderEventDetails?: (context: TimelineDetailContext) => ReactNode;
}

export function TimelineModal({
  event,
  category,
  relatedEvents = [],
  sources = [],
  onClose,
  onSelectEvent,
  renderEventDetails
}: TimelineModalProps) {
  const { locale, messages: m } = useTimelineLocale();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const titleRef = useRef<HTMLHeadingElement>(null);
  const isOpen = event !== null;
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!isOpen || !dialog) return;
    const previous = document.activeElement;
    if (!dialog.open) dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus();
    };
  }, [isOpen]);

  useEffect(() => {
    if (event?.id) titleRef.current?.focus();
  }, [event?.id]);

  if (!event) {
    return null;
  }

  return (
    <dialog ref={dialogRef} className="chronovis-modal-panel" aria-labelledby={titleId}
      onCancel={e => { e.preventDefault(); onClose(); }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="chronovis-modal-content" onClick={e => e.stopPropagation()}>
        <div className="chronovis-modal-header">
          <div>

            <h2 ref={titleRef} tabIndex={-1} id={titleId} className="chronovis-modal-title">{event.title}</h2>
            <p className="chronovis-modal-date">{formatTimelineEventDate(event, locale, m.ongoing)}</p>
          </div>

          <div className="chronovis-modal-actions">
            {category ? (
              <span
                className="chronovis-modal-category"
                style={{
                  backgroundColor: category.color,
                  color: category.textColor
                }}
              >
                {category.label}
              </span>
            ) : null}
            <button
              type="button"
              onClick={onClose}
              className="chronovis-modal-close"
            >
              {m.close}
            </button>
          </div>
        </div>

        {renderEventDetails ? <div className="chronovis-modal-sections">{renderEventDetails({
          event, category: category ?? null, relatedEvents, sources, onClose, onSelectEvent
        })}</div> : <div className="chronovis-modal-sections">
          <section>
            <p className="chronovis-modal-section-label">{m.summary}</p>
            <p className="chronovis-modal-summary">{event.summary}</p>
          </section>

          {relatedEvents.length > 0 && <section>
            <p className="chronovis-modal-section-label">{m.relatedEvents}</p>
            <div className="chronovis-modal-related-list">
              {relatedEvents.map((relatedEvent) => (
                <button
                  key={relatedEvent.id}
                  type="button"
                  onClick={() => onSelectEvent(relatedEvent.id)}
                  className="chronovis-modal-related-button"
                >
                  {relatedEvent.title}
                </button>
              ))}
            </div>
          </section>}

          {sources.length > 0 && <section>
            <p className="chronovis-modal-section-label">{m.sources}</p>
            <div className="chronovis-modal-sources">
              {sources.map((source) => {
                const href = safeSourceUrl(source.url);
                const Tag = href ? "a" : "div";
                return <Tag
                  key={source.id}
                  href={href}
                  target={href ? "_blank" : undefined}
                  rel={href ? "noopener noreferrer" : undefined}
                  title={source.fullTitle ?? source.title}
                  className="chronovis-modal-source"
                >
                  <p className="chronovis-modal-source-title">{source.title}</p>
                  <div className="chronovis-modal-source-meta">
                    {source.kindLabel ? (
                      <span className="chronovis-modal-source-kind">
                        {source.kindLabel}
                      </span>
                    ) : null}
                    <p className="chronovis-modal-source-publisher">{source.publisher}</p>
                  </div>
                </Tag>;
              })}
            </div>
          </section>}
        </div>}
      </div>
    </dialog>
  );
}
