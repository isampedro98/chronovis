"use client";

interface TimelineWindowControlsProps {
  title: string;
  position: number;
  start: string;
  end: string;
  onPositionChange: (position: number) => void;
  onZoom: (factor: number) => void;
  onReset: () => void;
}

export function TimelineWindowControls({ title, position, start, end, onPositionChange, onZoom, onReset }: TimelineWindowControlsProps) {
  return (
    <div className="chronovis-block__window-panel">
      <div className="chronovis-window-toolbar">
        <span className="chronovis-window-date">{start} — {end}</span>
        <div className="chronovis-window-actions" aria-label="Controles de escala">
          <button type="button" onClick={() => onZoom(0.5)} aria-label="Acercar">+</button>
          <button type="button" onClick={() => onZoom(2)} aria-label="Alejar">−</button>
          <button type="button" onClick={onReset}>Ver todo</button>
        </div>
      </div>
      <input type="range" min={0} max={1000} step={1} value={position}
        onChange={event => onPositionChange(Number(event.target.value))}
        className="chronovis-block__window-slider" aria-label={`Desplazamiento temporal de ${title}`} />
    </div>
  );
}
