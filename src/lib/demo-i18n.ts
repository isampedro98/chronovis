export type DemoLocale = "en" | "es-AR";
export const DEMO_LOCALE_KEY = "chronovis.demo.locale.v1";
export function resolveDemoLocale(language: string | null | undefined): DemoLocale {
  return language?.toLowerCase().startsWith("es") ? "es-AR" : "en";
}

// Only presentation strings; never translate IDs, imported project data or source URLs.
const english = {
  "Idioma del sitio": "Site language",
  "ATLAS / HISTORIA DE LA TECNOLOGÍA": "ATLAS / HISTORY OF TECHNOLOGY",
  "Proyecto en GitHub ↗": "Project on GitHub ↗",
  "Guerra y": "War and", "tecnología": "technology",
  "Dos líneas temporales, un siglo de transformaciones. Explorá la relación entre conflictos geopolíticos y avances científicos sobre un mismo eje cronológico.": "Two timelines, a century of change. Explore the relationship between geopolitical conflicts and scientific advances along a shared timeline.",
  "Explorar los eventos ↓": "Explore events ↓", "Eventos históricos": "Historical events", "Categorías temáticas": "Thematic categories", "Fuentes consultadas": "Sources consulted",
  "Contexto y metodología": "Context and methodology",
  "El siglo XX estuvo marcado por una relación estrecha entre conflicto geopolítico, capacidad industrial y aceleración tecnológica. La visualización compara coincidencias, ritmos y momentos de intensificación.": "The twentieth century was marked by a close relationship between geopolitical conflict, industrial capacity and technological acceleration. The visualization compares overlaps, rates of change and periods of intensification.",
  "La coincidencia temporal no demuestra causalidad.": "Temporal coincidence does not establish causation.",
  " Algunos avances fueron impulsados por contextos bélicos; otros surgieron de procesos industriales, científicos o políticos más amplios y luego se adaptaron a usos militares.": " Some advances were driven by wartime contexts; others emerged from broader industrial, scientific or political processes and were later adapted to military uses.",
  "Tema de la visualización": "Visualization theme", "Claro": "Light", "Oscuro": "Dark", "Sistema": "System",
  "← Atlas histórico": "← Historical atlas", "Construí tu timeline.": "Build your timeline.",
  "Creá tu propia timeline: importá o editá JSON y CSV, ajustá el diseño, visualizá los eventos y descargá el proyecto o su código React.": "Create your own timeline: import or edit JSON and CSV, customize the design, visualize events and download the project or its React code.",
  "Configuración": "Settings", "Proyecto": "Project", "Desarrollo de software": "Software development", "Investigación": "Research", "Proyecto vacío": "Empty project", "Proyecto personalizado": "Custom project",
  "Tema": "Theme", "Idioma de la timeline": "Timeline language", "Barras": "Bars", "Ovaladas": "Pill-shaped", "Redondeadas": "Rounded", "Rectas": "Square", "Mostrar leyenda": "Show legend",
  "Los cambios aplicados y el diseño se guardan en este navegador. No hay sincronización entre dispositivos; descargá copias JSON.": "Applied changes and appearance are saved in this browser. There is no cross-device sync; download JSON backups.",
  "Cargando proyecto local…": "Loading local project…", "Hay una copia local inválida. No se sobrescribirá automáticamente.": "The local copy is invalid. It will not be overwritten automatically.",
  "Almacenamiento local no disponible.": "Local storage unavailable.", "Proyecto guardado en este navegador.": "Project saved in this browser.", "No se pudo guardar localmente. Descargá una copia JSON.": "Unable to save locally. Download a JSON backup.",
  "¿Descartar los cambios sin aplicar?": "Discard unapplied changes?", "¿Reemplazar los datos del editor? Exportá los cambios que quieras conservar.": "Replace the editor data? Export any changes you want to keep.",
  "Código copiado.": "Code copied.", "No se pudo copiar automáticamente. Seleccioná el código manualmente.": "Unable to copy automatically. Select the code manually.",
  "¿Reemplazar la copia local con el proyecto actual?": "Replace the local copy with the current project?", "Reactivar guardado local": "Re-enable local saving", "Modo de edición": "Editing mode", "Editor visual": "Visual editor",
  "Vista previa": "Preview", "eventos": "events", "grupos": "groups", "Tu código React": "Your React code", "Copiar código": "Copy code",
  "Aplicá o descartá los cambios antes de cambiar de formato.": "Apply or discard changes before switching format.", "Elegí un archivo .json o .csv.": "Choose a .json or .csv file.", "El archivo supera el límite de 3 MB.": "The file exceeds the 3 MB limit.",
  "No se pudo leer el archivo.": "Unable to read the file.", "No se aplicaron los cambios. La vista anterior se conserva.": "Changes were not applied. The previous preview is preserved.",
  "Datos de la timeline": "Timeline data", "Formato de edición": "Editing format", "Editá el contenido o cargá un archivo local. Los cambios se aplican sólo después de validarlos.": "Edit the content or load a local file. Changes are applied only after validation.",
  "¿Reemplazar los cambios sin aplicar?": "Replace unapplied changes?", "Importar archivo": "Import file", "Plantilla CSV": "CSV template", "Contenido": "Content", "Aplicar datos": "Apply data", "Cambios descartados.": "Changes discarded.", "Descartar cambios": "Discard changes", "Cambios sin aplicar": "Unapplied changes", "Datos sincronizados": "Data synchronized", "Errores de validación": "Validation errors", "Exportar datos aplicados": "Export applied data", "Descargar JSON": "Download JSON", "Descargar CSV": "Download CSV",
  "Primer evento": "First event", "General": "General", "Descripción": "Description",
  "¿Descartar los cambios sin guardar del evento?": "Discard unsaved event changes?", "Evento actualizado.": "Event updated.", "Evento agregado.": "Event added.", "Evento eliminado.": "Event deleted.",
  "Editar evento": "Edit event", "Nuevo evento": "New event", "Crear otro evento": "Create another event", "Título": "Title", "Tipo": "Type", "Hito puntual": "Point milestone", "Período / duración": "Period / duration", "Inicio": "Start", "Fin": "End", "AAAA-MM-DD": "YYYY-MM-DD", "Grupo": "Group", "+ Nuevo grupo": "+ New group", "Nombre del grupo": "Group name", "Categoría": "Category", "+ Nueva categoría": "+ New category", "Nombre de categoría": "Category name", "Color de categoría": "Category color", "Guardar evento": "Save event", "Agregar evento": "Add event", "Cancelar": "Cancel",
  "Si el evento no entra en los períodos actuales, se crea o amplía un período automático. Las relaciones y fuentes existentes se conservan al editar; su edición avanzada sigue disponible en JSON.": "If the event falls outside current periods, an automatic period is created or extended. Existing relationships and sources are preserved when editing; advanced editing remains available in JSON.",
  "Eventos del proyecto": "Project events", "Buscar eventos": "Search events", "No hay eventos para mostrar.": "No events to display.", "Editar": "Edit", "Eliminar": "Delete", "¿Descartar los cambios sin guardar?": "Discard unsaved changes?", "Anterior": "Previous", "Siguiente": "Next", "Página": "Page", "de": "of",
  "El evento ya no existe.": "The event no longer exists.", "Ingresá un título.": "Enter a title.", "Usá fechas válidas: AAAA, AAAA-MM o AAAA-MM-DD.": "Use valid dates: YYYY, YYYY-MM or YYYY-MM-DD.", "La fecha final no puede ser anterior al inicio.": "The end date cannot precede the start.", "El evento es una banda contextual. Cambiá el tipo desde JSON si querés quitar esa configuración.": "The event is a context band. Change the type in JSON to remove that setting.",
  "Ingresá un nombre de grupo.": "Enter a group name.", "Seleccioná un grupo válido.": "Select a valid group.", "Ingresá una categoría.": "Enter a category.", "Seleccioná un color válido.": "Select a valid color.", "Seleccioná una categoría del grupo.": "Select a category in the group.",
  "Página no encontrada": "Page not found", "La ruta solicitada no existe dentro de esta visualización. Volvé a la página principal para seguir explorando la línea de tiempo.": "This route does not exist. Return to the home page to continue exploring the timeline.",
  "Volver al inicio": "Return home"
} as const;
export type DemoMessage = keyof typeof english;
export function translate(locale: DemoLocale, text: DemoMessage): string { return locale === "en" ? english[text] : text; }
export function translateDiagnostic(locale: DemoLocale, text: string): string { return Object.prototype.hasOwnProperty.call(english, text) ? translate(locale, text as DemoMessage) : text; }
