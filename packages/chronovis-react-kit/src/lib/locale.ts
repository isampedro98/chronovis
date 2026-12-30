/** UI vocabulary is independent from event titles, summaries and source content. */
const spanish = {
  timelineTab: "Visualización", bibliographyTab: "Bibliografía",
  explorerLabel: "Explorar eventos", explorerTitle: "Explorar la cronología",
  viewLabel: "Tipo de visualización", timeline: "Timeline", list: "Lista",
  search: "Buscar", searchPlaceholder: "Nombre o descripción",
  category: "Categoría", allCategories: "Todas las categorías",
  period: "Período", allPeriods: "Todos los períodos",
  event: "Evento", events: "eventos", eventSingular: "evento",
  clearFilters: "Limpiar filtros", noEvents: "No hay eventos para estos filtros.",
  denseWindow: "Demasiados eventos para dibujarlos individualmente. Acercá la escala, filtrá o consultá la lista.",
  windowEvents: "eventos en esta ventana", emptyWindow: "No hay eventos en esta ventana. Desplazá o ampliá la escala.",
  previousPage: "Anterior", nextPage: "Siguiente", pageLabel: "Página", listPagination: "Páginas de eventos",
  zoomControls: "Controles de escala", zoomIn: "Acercar", zoomOut: "Alejar",
  resetZoom: "Ver todo", pan: "Desplazamiento temporal de", canvasPan: "Desplazar gráfico",
  openDetails: "Abrir detalle", relatedCount: "relacionados", ongoing: "Actualidad",
  close: "Cerrar", summary: "Resumen", relatedEvents: "Eventos relacionados",
  sources: "Fuentes", otherSources: "Otras fuentes",
  legendTitle: "Leyenda", legendDescription: "Cada color representa una categoría; las filas separan los grupos.",
  bibliographyTitle: "Bibliografía general",
  bibliographyDescription: "Fuentes citadas en el conjunto de eventos de la visualización.",
  bibliographyCount: "fuentes citadas en el dataset", consultSource: "Consultar fuente"
};

export type TimelineMessages = typeof spanish;

const english: TimelineMessages = {
  timelineTab: "Visualization", bibliographyTab: "Bibliography",
  explorerLabel: "Explore events", explorerTitle: "Explore the timeline",
  viewLabel: "View type", timeline: "Timeline", list: "List",
  search: "Search", searchPlaceholder: "Name or description",
  category: "Category", allCategories: "All categories",
  period: "Period", allPeriods: "All periods",
  event: "Event", events: "events", eventSingular: "event",
  clearFilters: "Clear filters", noEvents: "No events match these filters.",
  denseWindow: "Too many events to draw individually. Zoom in, filter, or browse the list.",
  windowEvents: "events in this window", emptyWindow: "No events in this window. Pan or zoom out.",
  previousPage: "Previous", nextPage: "Next", pageLabel: "Page", listPagination: "Event pages",
  zoomControls: "Zoom controls", zoomIn: "Zoom in", zoomOut: "Zoom out",
  resetZoom: "Fit all", pan: "Pan timeline for", canvasPan: "Scroll chart horizontally",
  openDetails: "Open details", relatedCount: "related", ongoing: "Present",
  close: "Close", summary: "Summary", relatedEvents: "Related events",
  sources: "Sources", otherSources: "Other sources",
  legendTitle: "Legend", legendDescription: "Colors represent categories; rows separate groups.",
  bibliographyTitle: "Bibliography",
  bibliographyDescription: "Sources cited in the events included in the visualization.",
  bibliographyCount: "sources cited in the dataset", consultSource: "View source"
};

export const DEFAULT_LOCALE = "es-AR";

export function resolveTimelineLocale(locale = DEFAULT_LOCALE): string {
  try {
    return Intl.DateTimeFormat.supportedLocalesOf(locale)[0] ?? DEFAULT_LOCALE;
  } catch {
    return DEFAULT_LOCALE;
  }
}

/** Spanish and English are built in; override any string for other languages. */
export function getTimelineMessages(locale = DEFAULT_LOCALE, overrides?: Partial<TimelineMessages>): TimelineMessages {
  const language = resolveTimelineLocale(locale).split("-")[0].toLowerCase();
  return { ...(language === "es" ? spanish : english), ...overrides };
}
