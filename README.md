# Open Notebook Labs

Bóveda de notas científicas al estilo Obsidian: editor Markdown con wikilinks, ecuaciones, estructuras químicas, diagramas y citas; grafo de conocimiento; búsqueda de texto y semántica, y un asistente que responde citando tus notas.

Esta fase es **solo frontend**: los datos son de ejemplo y se guardan en `localStorage`. La capa de datos y la de IA están detrás de interfaces para conectar después Supabase (con pgvector) y OpenAI sin tocar la interfaz.

La bóveda de ejemplo trata sobre ecofisiología del café bajo sombra (19 notas en español). Los valores experimentales están marcados como **datos ilustrativos**; las 8 referencias bibliográficas son reales.

![Editor de Open Notebook Labs con la nota Química del grano](docs/screenshots/workspace-light.png)

Las [ocho capturas](docs/screenshots/) muestran el espacio de trabajo, el editor científico, la paleta, el grafo, las referencias y el asistente.

## Instalación

La aplicación requiere Node.js 22.15 o posterior. Para la suite de pruebas, jsdom 31 requiere Node.js 22.22.2+, 24.15+ o 26+.

```bash
npm install
npm run dev                  # http://localhost:3000
```

| Script | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo (Turbopack) |
| `npm run build` | Compilación de producción |
| `npm start` | Sirve la compilación |
| `npm run lint` | ESLint (reglas de Next y de React Hooks) |
| `npm run typecheck` | Genera los tipos de rutas y ejecuta `tsc --noEmit` |

Pruebas: `npm test` ejecuta Vitest. Tras `npm run build`, `npm run test:e2e` ejecuta Playwright con Chromium (`npx playwright install chromium`) y axe.

Para regenerar las capturas, define `UPDATE_SCREENSHOTS=1` al ejecutar Playwright. Puedes seleccionar Chrome instalado con `PLAYWRIGHT_CHANNEL=chrome`.

Para volver a la bóveda de ejemplo: **Ajustes → Bóveda → Restaurar**.

## Qué incluye

- **Investigaciones**: varias bóvedas independientes (cada una con su árbol, grafo, búsqueda y pestañas) que se crean, renombran, eliminan y cambian desde el selector de la parte superior del panel izquierdo o la paleta de comandos. Las referencias bibliográficas se comparten.
- **Historial por pestaña**: botones Atrás y Adelante y una ruta de navegación («Origen › nota › nota») que muestra de dónde vienes al seguir enlaces o backlinks; un clic vuelve a cualquier punto. Las pestañas **fijadas** no se reemplazan: los enlaces se abren al lado. Las tarjetas de backlinks tienen un botón para abrir en una pestaña nueva.
- **Cinta lateral** con archivos, búsqueda, etiquetas, inicio, grafo, referencias, asistente, panel derecho, tema y ajustes.
- **Explorador de archivos**: árbol con crear, renombrar (F2), eliminar, mover arrastrando y menú contextual; navegable con teclado. Al superar 300 filas visibles, monta solo las que caben en el panel y un margen para el desplazamiento.
- **Pestañas centrales** que se reordenan y se mueven entre paneles arrastrándolas, división horizontal y vertical, y modo lectura o edición por pestaña.
- **Editor (Tiptap)** con barra de herramientas en español, menú `/` de bloques, `[[` para enlazar notas (con «Crear nota» si no existe), `@` para citar, `$…$` para ecuaciones en línea, tablas, listas de tareas, resaltado, imágenes y bloques de código con Shiki.
- **Bloques científicos** con vista previa en vivo y fuente editable: ecuación (KaTeX), estructura química (smiles-drawer), diagrama (Mermaid) y gráfica de datos (Recharts, con vista de tabla).
- **Panel derecho**: backlinks, menciones sin enlazar (con botón «Enlazar»), esquema, grafo local, etiquetas y propiedades del frontmatter.
- **Grafo global** (Sigma.js + ForceAtlas2): color por carpeta o etiqueta, tamaño por grado, búsqueda, filtros por etiqueta, carpeta y huérfanas, vecinos resaltados al pasar el cursor, clic para abrir y pantalla completa.
- **Búsqueda** de texto completo (`#etiqueta` filtra) y pestaña **semántica** con puntuación de similitud (simulada).
- **Documento completo**: la raíz del explorador abre toda la investigación como un único documento, en el orden del árbol, con índice, lectura o edición en línea (cada cambio se guarda en su nota) y exportación a Markdown. Desde el menú contextual de una carpeta, «Ver como documento» hace lo mismo con esa carpeta.
- **Agente de edición** (panel derecho, pestaña ✨): trabaja sobre la nota activa o sobre el documento completo; propone cambios (resumen, enlaces a otras notas, conclusiones, preguntas abiertas, próximos pasos, formato) como diferencias que se aplican, descartan o deshacen una a una. En el documento completo puede proponer notas nuevas. Está simulado en `mocks/services/ai-agent.ts` tras la interfaz `AIClient.edit`.
- **Asistente «Preguntar a la bóveda»**: respuesta en streaming con Streamdown, citas numeradas que abren la nota, y acciones para resumir, generar preguntas y sugerir enlaces.
- **Gestor de referencias**: tabla con filtro, importación por DOI o BibTeX, estilos IEEE (por defecto), APA y Vancouver, exportación BibTeX, «Citar» en la nota activa y recuento de uso. Cada nota genera su bibliografía.
- **Ajustes**: tema, fuente del editor, ancho de lectura, tamaño de letra y tabla de atajos.
- **Barra de estado**: palabras, caracteres, backlinks y estado de sincronización.
- **Móvil** (menos de 900 px, también en horizontal): barra superior con menú, Atrás/Adelante, selector de pestañas abiertas y detalles; barra inferior con Archivos, Buscar, Inicio, Grafo y Más. Los paneles laterales son cajones, el árbol revela la nota activa, las filas son más altas en pantallas táctiles y arrastrar desplaza en lugar de mover elementos.

### Atajos

| Acción | Atajo |
|---|---|
| Paleta de comandos | Ctrl/Cmd + K |
| Abrir nota (selector rápido) | Ctrl/Cmd + O |
| Nueva nota | Alt + N |
| Alternar lectura y edición | Ctrl/Cmd + E |
| Cerrar pestaña · siguiente · anterior | Alt + W · Alt + ] · Alt + [ |
| Atrás · Adelante en el historial | Ctrl/Cmd + Alt + ← · Ctrl/Cmd + Alt + → |
| Dividir a la derecha · abajo | Ctrl/Cmd + \\ · Ctrl/Cmd + Shift + \\ |
| Grafo global · Asistente | Ctrl/Cmd + G · Ctrl/Cmd + J |
| Archivos · Búsqueda | Ctrl/Cmd + Shift + E · Ctrl/Cmd + Shift + F |
| Panel izquierdo · derecho | Ctrl/Cmd + Shift + B · Ctrl/Cmd + Alt + B |
| Ajustes | Ctrl/Cmd + , |

Ctrl+N y Ctrl+W los reserva el navegador, por eso nueva nota y cerrar pestaña usan Alt. Los atajos se capturan antes que los del editor.

## Bibliotecas

| Área | Bibliotecas |
|---|---|
| Base | Next.js 16 (App Router, Turbopack), React 19, TypeScript estricto, Tailwind CSS 4 |
| Componentes y tema | **ues-ui** (componentes y tokens), next-themes, lucide-react, sonner |
| Editor | Tiptap 3 (`starter-kit`, `markdown`, `suggestion`, placeholder, image, table, list, highlight, typography, character-count, code-block), prosemirror-highlight + Shiki |
| Contenido científico | KaTeX, smiles-drawer, Mermaid, citation-js (bibtex, doi, csl) |
| Respuestas de IA | Streamdown con `@streamdown/code` y `@streamdown/math` |
| Grafo | Sigma.js 4, @react-sigma/core, graphology, graphology-layout-forceatlas2 |
| Interacción | cmdk (vía ues-ui), react-resizable-panels (vía ues-ui), @dnd-kit, zustand, date-fns (`es`), Recharts |

Sigma, Mermaid, smiles-drawer, KaTeX, Streamdown y citation-js se cargan bajo demanda con `next/dynamic` y `ssr: false`, y el espacio de trabajo entero se renderiza solo en el cliente porque su estado vive en `localStorage`.

## Arquitectura

```
app/                 layout, página y estilos globales (tokens de ues-ui → variables CSS)
components/          piezas compartidas (IconButton, EmptyState, NoteLinkCard…) y proveedores
features/
  workspace/         diseño de paneles, pestañas, cinta, barra de estado y arrastrar y soltar
  editor/            extensiones de Tiptap, vistas de nodos, vistas previas y barra de herramientas
  explorer/          árbol de archivos
  inspector/         panel derecho
  graph/             construcción del grafo y componente Sigma reutilizable (global y local)
  search/            texto completo, búsqueda semántica y etiquetas
  references/        gestor de referencias y motor de citas
  assistant/         asistente de IA
  commands/          registro de comandos, atajos, paleta y selector rápido
  dashboard/         inicio
  settings/          ajustes
  vault/             estado de la bóveda (zustand)
lib/
  services/          interfaces VaultRepository, ReferenceRepository, SemanticSearch y AIClient
  vault/links.ts     wikilinks, backlinks, menciones y renombrado
mocks/               bóveda de ejemplo en Markdown e implementaciones simuladas de los servicios
```

**Markdown como única fuente de verdad.** Cada nota se guarda como Markdown y el editor lo lee y lo escribe con `@tiptap/markdown`. La sintaxis propia sigue la de Obsidian y Pandoc, así que las notas se pueden exportar tal cual:

| Elemento | Sintaxis |
|---|---|
| Wikilink | `[[Título]]` o `[[Título\|alias]]` |
| Cita | `[@clave]` |
| Ecuación | `$…$` en línea, `$$ … $$` en bloque |
| Reacciones y unidades | `$\ce{2H2 + O2 -> 2H2O}$`, `$\pu{25 °C}$` (mhchem) |
| Estructura química | bloque ` ```smiles ` |
| Diagrama | bloque ` ```mermaid ` |
| Gráfica | bloque ` ```chart ` con JSON (`type`, `x`, `series`, `data`) |



**Un solo punto de conexión.** Toda la interfaz habla con `services` (`lib/services/index.ts`). Para pasar a Supabase u OpenAI basta con sustituir ahí cada mock por otra implementación de la misma interfaz.

## Limitaciones de ues-ui y cómo se resolvieron

| Limitación | Solución |
|---|---|
| `Toaster` usa siempre el tema claro y no sigue a next-themes. | `ThemedToaster` le pasa `resolvedTheme` (`components/providers/app-providers.tsx`). |
| No hay componente de árbol. | Árbol propio con `role="tree"`, `treeitem`, `aria-expanded`, tabulación itinerante y navegación con flechas, Inicio, Fin, F2 y Supr (`features/explorer`). |
| No hay pestañas de documento que se cierren y se reordenen. | `TabBar` propia con `role="tablist"` y @dnd-kit, también para mover pestañas entre paneles. |
| `AiCitation` y `AiSources` son enlaces externos (`target="_blank"`). | La cita intercepta el clic para abrir la nota en una pestaña, y la lista de fuentes es propia (`features/assistant`). |
| `AiSuggestions` pone `role="listitem"` en el `<button>`, y los lectores de pantalla dejan de anunciarlo como botón. | Lista propia `ul`/`li` con `Button`. |
| `AiCodeBlock` resalta la sintaxis de forma muy básica. | Las respuestas se renderizan con Streamdown y Shiki (`@streamdown/code`). |
| La paleta `--chart-1…5` no pasa la validación de daltonismo ni la banda de luminosidad. | Se sustituye en `app/globals.css` por una paleta validada, con pasos propios para el tema oscuro. |
| Los tokens `sidebar` son siempre oscuros. Streamdown usa `bg-sidebar` en tablas y bloques de código, y aparecían negros en el tema claro. | La cinta lateral los usa a propósito; en el asistente se redefinen `--sidebar` y `--color-sidebar` localmente con el color del panel. |
| `AiConversation` fija un ancho máximo de 680 px, y su botón «Ir al final» flota sobre el contenido del hueco `input`. | Se acepta el ancho. Las acciones van encima del campo de texto y el botón solo aparece al desplazarse hacia arriba. |
| `StatGrid` usa puntos de corte de la ventana, pero el panel central cambia de ancho sin que cambie la ventana. | Consultas de contenedor (`@container`, `@xl:grid-cols-4`). |
| El botón de cerrar de `SheetContent` se superpone a la cabecera de los paneles en móvil. | Margen derecho reservado en la cabecera y en la lista de pestañas dentro del cajón. |
| No hay utilidad para mostrar atajos según la plataforma. | `formatShortcut` en `features/commands/registry.ts` (⌘ en macOS, Ctrl en el resto) junto con `Kbd`. |
| `Command` (cmdk) necesita su propio campo de texto con el foco, así que no sirve para menús dentro del editor. | `SuggestionList` propia con `role="listbox"` para `[[`, `@` y `/`. |
| `index.d.ts` importa un CSS que no existe en `dist`, y el barril de exportaciones lleva `"use client"`. | `skipLibCheck`; los estilos entran por `ues-ui/theme.css` y `@source` de Tailwind sobre `dist`. Todos los componentes de ues-ui se usan desde componentes de cliente. |

### Otras notas técnicas

- Sigma 4 mide por defecto los tamaños en unidades del grafo (`itemSizesReference: "positions"`) y solo escucha el `resize` de la ventana. El componente `KnowledgeGraph` usa tamaños en píxeles y un `ResizeObserver`. El encuadre que incluye etiquetas colapsa en contenedores pequeños, así que el grafo local usa encuadre por posiciones con etiquetas bajo el nodo.
- Sigma resuelve el *hover* leyendo píxeles de la GPU de forma asíncrona. Con herramientas de automatización que superponen una capa sobre la página, el *hover* no se dispara; con un ratón real funciona.

## Compatibilidad de dependencias

ESLint 9 satisface los rangos de pares de eslint-plugin-import y eslint-plugin-react incluidos por eslint-config-next 16.5.1.

## Compilación y carga

La ruta pública `/` se prerenderiza. En la compilación de verificación, su HTML referencia 11 archivos JavaScript (699 KiB sin compresión). El espacio de trabajo y las vistas científicas añaden descargas al abrirse. Los cuatro fragmentos JS más grandes miden aproximadamente 1451, 772, 768 y 605 KiB sin compresión.

## Verificación del cuaderno

Con Node.js 24.22.1 se ejecutaron `npm ls --all`, `npm run lint`, `npm run typecheck` y `npm run build`. La ruta del cuaderno se genera como contenido estático. Vitest cubre 29 casos, incluida la igualdad del cuerpo Markdown de las 19 notas tras cargarlas y serializarlas con Tiptap.

Playwright recorre el cuaderno de tres maneras:

- Abre las vistas de escritorio y móvil, cambia el tema y comprueba con axe el editor oscuro, el grafo, el asistente, las referencias y el cajón móvil.
- Crea un wikilink, escribe una reacción, recarga, descarga el Markdown y comprueba la fuente exacta. Inserta un diagrama de secuencia, cambia el tema y comprueba el mensaje de error al introducir sintaxis inválida.
- Carga un árbol de 600 notas y comprueba que Inicio y Fin mueven el foco a los extremos con una ventana acotada de filas montadas.

Las carpetas y el cuaderno se exportan como un documento Markdown desde la vista de documento completo. El explorador permite importar varios archivos y descargar la nota activa con su frontmatter.
