# Roadmap De Librería Pública

## Nombre

- paquete: `chronovis-react-kit`
- tagline: `React toolkit for comparative historical and editorial timelines`

## Qué Es

`chronovis-react-kit` busca ser una librería de `React` para timelines comparativas, históricas y editoriales sobre `vis-timeline`.

No apunta a roadmaps corporativos genéricos, sino a visualizaciones con:

- múltiples grupos o tracks
- bloques históricos
- labels internos y externos
- tooltip editorial
- modal de detalle
- leyenda opcional
- bibliografía opcional

## Estado Actual

Hoy el repo ya está dividido conceptualmente en:

### 1. Paquete reusable

`packages/chronovis-react-kit`

Incluye:

- tipos base
- helpers de fechas, labels y períodos
- `TimelineBlock`
- `TimelineModal`
- `TimelineLegend`
- `SourcesBibliography`
- `ComparativeTimeline`
- estilos base del kit en `styles/base.css`

### 2. App demo

`src/`

Queda principalmente para:

- dataset local (`events`, `sources`)
- copy editorial
- `ProjectIntro`
- composición demo que consume el paquete

## API Pública Objetivo

La API de v1 debería mantenerse chica.

### Componente alto nivel

```tsx
<ComparativeTimeline
  categories={categories}
  events={events}
  groups={groups}
  periods={periods}
  sources={sources}
  sourceKindLabels={sourceKindLabels}
/>
```

### Tipos base

- `TimelineEvent`
- `TimelineSource`
- `TimelineGroup`
- `TimelinePeriod`
- `TimelineCategory`

## Criterios De V1

La primera versión pública debería:

- no depender de `Next.js`
- tener defaults visuales sólidos
- encapsular bien `vis-timeline`
- permitir override progresivo
- venir con demo funcional
- incluir estilos base reutilizables

## Roadmap de publicación

- **0.1.x beta — base:** visualización comparativa, filtros, búsqueda, lista, detalle, CLI y empaquetado.
- **0.2.x beta — API y personalización (implementada en 0.2.0-beta.1):** múltiples tracks, locale y textos configurables, temas claro/oscuro, callbacks y renderizado personalizado de detalles.
- **0.3.x beta — calidad y rendimiento (en curso):** índice de búsqueda, caché de formatos, grafo de relaciones lineal, validación de dataset y benchmarks CPU implementados en 0.3.0-beta.1. En 0.3.0-beta.2: benchmark navegador inicial, ESM/CommonJS y consumidor Vite verificados. En 0.3.0-beta.4: renderizado por ventana con resumen explícito de densidad, zoom más preciso, actualización del dataset sin recrear el canvas y lista paginada. Pendientes: automatizar integración de consumidores, revisar accesibilidad, seguridad y compatibilidad, probar densidades extremas y mantener trazabilidad de los benchmarks.
- **0.4.x beta — experiencia del desarrollador (en curso):** En 0.4.0-beta.1: slider horizontal de lienzo sincronizado, controles táctiles y playground inicial con ejemplos ficticios de software/investigación y código React configurable. En 0.4.0-beta.2: editor de proyectos JSON/CSV, importación/exportación local, plantilla CSV, validación y API pública de intercambio. En demo 0.4.0-beta.3: editor visual de eventos y guardado local de datos aplicados y diseño. Pendientes antes de 1.0: documentación de API, revisión de seguridad/accesibilidad, compatibilidad, validación del CLI básico y empaquetado. Editor avanzado de relaciones/fuentes y exportación de imagen se evaluarán sin bloquear la publicación. CLI avanzado después de 1.0.
- **1.0.0 — primera publicación npm (estable):** ejecutar el checklist de publicación, revisar compatibilidad y obtener aprobación del owner.

## Licencia

Código original MIT; las dependencias y fuentes de terceros conservan sus propios derechos. Ver [licensing and attribution](LICENSING.md).

## Principio Rector

Primero una referencia de calidad que funcione bien.
Después, una extracción pequeña, estable y publicable.
