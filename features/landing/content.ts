/**
 * Texto de la página de presentación. Lo leen la página, los datos
 * estructurados (JSON-LD) y /llms.txt, así que las tres versiones dicen
 * siempre lo mismo.
 */

export interface Fact {
  term: string;
  detail: string;
}

/** Respuestas cortas y citables: lo que un buscador o un modelo debería poder repetir. */
export const facts: Fact[] = [
  { term: "Qué es", detail: "Una bóveda de notas científicas enlazadas que funciona en el navegador." },
  { term: "Para quién", detail: "Investigadores, estudiantes de posgrado, laboratorios y docentes de ciencias." },
  { term: "Formato", detail: "Markdown compatible con Obsidian y Pandoc: las notas se exportan tal cual." },
  { term: "Dónde viven los datos", detail: "En tu navegador (localStorage). No hay cuentas ni servidores en esta fase." },
  { term: "Contenido científico", detail: "Ecuaciones KaTeX, reacciones mhchem, moléculas SMILES, diagramas Mermaid y gráficas." },
  { term: "Bibliografía", detail: "Importación por DOI o BibTeX y estilos IEEE, APA y Vancouver." },
  { term: "Inteligencia artificial", detail: "Asistente que cita tus notas y agente que propone cambios revisables. Hoy funciona con un simulador local." },
  { term: "Licencia", detail: "MIT, código abierto." },
  { term: "Idioma", detail: "Interfaz y bóveda de ejemplo en español." },
];

export interface Step {
  title: string;
  body: string;
}

export const steps: Step[] = [
  {
    title: "Crea una investigación",
    body: "Cada investigación es una bóveda independiente, con su propio árbol de carpetas, grafo, búsqueda y pestañas. Puedes tener varias y cambiar entre ellas desde el selector superior.",
  },
  {
    title: "Escribe en Markdown, con bloques científicos",
    body: "El editor entiende ecuaciones, reacciones químicas, estructuras moleculares, diagramas y gráficas de datos. Escribe `/` para insertar un bloque y ves la vista previa mientras editas la fuente.",
  },
  {
    title: "Enlaza ideas y cita fuentes",
    body: "Escribe `[[` para enlazar otra nota (o crearla si no existe) y `@` para citar una referencia. Cada nota genera su bibliografía y su lista de backlinks automáticamente.",
  },
  {
    title: "Descubre conexiones",
    body: "El panel derecho muestra quién enlaza a la nota, las menciones que aún no son enlaces y un grafo local. El grafo global revela grupos, puentes y notas huérfanas.",
  },
  {
    title: "Pregunta y revisa con IA",
    body: "Pregunta a la bóveda y recibe respuestas con citas numeradas que abren la nota de origen. El agente de edición propone resúmenes, enlaces y conclusiones como diferencias que aceptas o descartas una a una.",
  },
  {
    title: "Exporta cuando quieras",
    body: "Exporta una nota, una carpeta o toda la investigación como un único documento Markdown, con su frontmatter. Sin formatos propietarios.",
  },
];

export type ScreenshotKey =
  | "chemical"
  | "molecular"
  | "graph"
  | "references"
  | "assistant"
  | "commands"
  | "workspaceDark";

export interface Feature {
  id: string;
  eyebrow: string;
  title: string;
  summary: string;
  points: string[];
  screenshot: ScreenshotKey;
  alt: string;
}

export const features: Feature[] = [
  {
    id: "editor",
    eyebrow: "Editor científico",
    title: "Ecuaciones y reacciones químicas que se leen como en un artículo",
    summary:
      "Escribe LaTeX en línea con `$…$` o en bloque con `$$…$$`. Las reacciones y unidades usan mhchem, así que `\\ce{CO2 + H2O <=> H2CO3}` se muestra con flechas de equilibrio y subíndices correctos.",
    points: [
      "Vista previa en vivo con KaTeX y fuente siempre editable.",
      "Barra de herramientas en español y menú `/` de bloques.",
      "Tablas, listas de tareas, resaltado, imágenes y código con resaltado Shiki.",
      "Modo lectura y modo edición por pestaña (Ctrl/Cmd + E).",
    ],
    screenshot: "chemical",
    alt: "Nota «Química del grano» con la ley de Beer-Lambert y seis reacciones químicas renderizadas: síntesis, equilibrio, redox, ácido-base, combustión y disociación.",
  },
  {
    id: "diagramas",
    eyebrow: "Moléculas, diagramas y gráficas",
    title: "Lo que antes era una captura de pantalla ahora es texto que puedes editar",
    summary:
      "Las estructuras químicas se escriben en SMILES, los diagramas en Mermaid y las gráficas en JSON. Todo queda dentro de la nota como texto plano, se puede versionar y se renderiza al momento.",
    points: [
      "Bloque de código `smiles` dibujado con smiles-drawer.",
      "Bloque de código `mermaid` para flujos, secuencias y protocolos, con plantillas.",
      "Bloque de código `chart` (Recharts) con vista de tabla accesible.",
      "Botón para copiar la fuente y aviso visible si la vista previa falla.",
    ],
    screenshot: "molecular",
    alt: "Nota «Cafeína» con la fórmula c = A / (ε l) y un diagrama de secuencia Mermaid entre «Investigadora» y «Cuaderno».",
  },
  {
    id: "grafo",
    eyebrow: "Grafo de conocimiento",
    title: "Mira cómo se conecta toda tu investigación",
    summary:
      "Cada wikilink es una arista. El grafo global coloca las notas con ForceAtlas2, las colorea por carpeta o etiqueta y les da tamaño según cuántas conexiones tienen.",
    points: [
      "Filtros por etiqueta, carpeta y notas huérfanas, con búsqueda.",
      "Vecinos resaltados al pasar el cursor; clic para abrir la nota.",
      "Lista de conexiones navegable con teclado como alternativa al lienzo.",
      "Grafo local de la nota activa en el panel derecho.",
    ],
    screenshot: "graph",
    alt: "Grafo global de 19 notas y 38 conexiones coloreado por carpeta: conceptos, experimentos, literatura, métodos y proyecto.",
  },
  {
    id: "referencias",
    eyebrow: "Gestor de referencias",
    title: "Citas y bibliografía sin salir de la nota",
    summary:
      "Importa una referencia con su DOI o pega BibTeX. Cítala con `@` o con el botón «Citar», y la bibliografía de la nota se genera en el estilo que elijas.",
    points: [
      "Estilos IEEE (por defecto), APA y Vancouver.",
      "Recuento de en cuántas notas se cita cada referencia.",
      "Exportación a BibTeX para LaTeX o Zotero.",
      "Las referencias se comparten entre todas tus investigaciones.",
    ],
    screenshot: "references",
    alt: "Gestor de referencias con estilo IEEE, botones BibTeX e Importar, y una tabla de artículos con año, número de notas que los citan y botón Citar.",
  },
  {
    id: "asistente",
    eyebrow: "Asistente con citas",
    title: "Pregunta a tus notas y comprueba de dónde sale cada respuesta",
    summary:
      "El asistente «Preguntar a la bóveda» responde en streaming y numera las fuentes; cada cita abre la nota en una pestaña. El agente de edición trabaja sobre la nota activa o el documento completo y propone cambios que tú apruebas.",
    points: [
      "Acciones rápidas: resumir nota, generar preguntas y sugerir enlaces.",
      "Dos modos de recuperación: comparar hasta cuatro fuentes o lectura rápida de una.",
      "Propuestas como diferencias: aplicar, descartar o deshacer una a una.",
      "Detrás de la interfaz AIClient: hoy un simulador local, mañana el modelo que conectes.",
    ],
    screenshot: "assistant",
    alt: "Vista «Preguntar al cuaderno» con acciones Resumir nota, Generar preguntas y Sugerir enlaces, y preguntas de ejemplo sobre fotoinhibición y Fv/Fm.",
  },
  {
    id: "teclado",
    eyebrow: "Teclado primero",
    title: "Todo a un atajo de distancia",
    summary:
      "La paleta de comandos (Ctrl/Cmd + K) reúne todas las acciones y el selector rápido (Ctrl/Cmd + O) abre o crea notas por título. Pestañas que se reordenan, paneles divididos e historial Atrás/Adelante por pestaña.",
    points: [
      "Pestañas fijadas que no se reemplazan al seguir enlaces.",
      "División horizontal y vertical del área central.",
      "Ruta de navegación «Origen › nota › nota» para volver sobre tus pasos.",
      "Atajos mostrados según tu sistema (⌘ en macOS, Ctrl en el resto).",
    ],
    screenshot: "commands",
    alt: "Paleta de comandos abierta sobre una nota, con acciones como Crear nota (Alt+N), Abrir nota (Ctrl+O) y Alternar lectura y edición (Ctrl+E).",
  },
];

export interface SyntaxRow {
  element: string;
  syntax: string;
}

export const syntax: SyntaxRow[] = [
  { element: "Wikilink", syntax: "[[Título]] · [[Título|alias]]" },
  { element: "Cita", syntax: "[@clave]" },
  { element: "Ecuación", syntax: "$E = mc^2$ · $$ … $$" },
  { element: "Reacción química", syntax: "$\\ce{2H2 + O2 -> 2H2O}$" },
  { element: "Unidades", syntax: "$\\pu{25 °C}$" },
  { element: "Estructura química", syntax: "```smiles" },
  { element: "Diagrama", syntax: "```mermaid" },
  { element: "Gráfica", syntax: "```chart  (JSON: type, x, series, data)" },
  { element: "Etiqueta", syntax: "#experimento" },
];

export interface Shortcut {
  action: string;
  keys: string[];
}

export const shortcuts: Shortcut[] = [
  { action: "Paleta de comandos", keys: ["Ctrl/⌘", "K"] },
  { action: "Abrir nota", keys: ["Ctrl/⌘", "O"] },
  { action: "Nueva nota", keys: ["Alt", "N"] },
  { action: "Lectura / edición", keys: ["Ctrl/⌘", "E"] },
  { action: "Grafo global", keys: ["Ctrl/⌘", "G"] },
  { action: "Asistente", keys: ["Ctrl/⌘", "J"] },
];

export interface Audience {
  title: string;
  body: string;
}

export const audiences: Audience[] = [
  {
    title: "Tesistas y estudiantes de posgrado",
    body: "Reúne lecturas, hipótesis, métodos y resultados en un mismo lugar y exporta capítulos como un solo documento Markdown.",
  },
  {
    title: "Laboratorios y grupos de investigación",
    body: "Documenta protocolos, reacciones y diseños experimentales con fórmulas y diagramas que se leen bien y se pueden versionar.",
  },
  {
    title: "Docentes de ciencias",
    body: "Prepara apuntes con ecuaciones, moléculas y gráficas que los estudiantes pueden abrir en cualquier editor Markdown.",
  },
  {
    title: "Quien ya usa Obsidian o Zettelkasten",
    body: "La sintaxis de enlaces, etiquetas y frontmatter es la misma, con bloques científicos y gestor de referencias añadidos.",
  },
];

export interface StatusItem {
  label: string;
  state: "listo" | "simulado" | "próximo";
  detail: string;
}

/** Estado real del proyecto: la página no promete lo que aún no existe. */
export const status: StatusItem[] = [
  { label: "Editor, bloques científicos, grafo, referencias y exportación", state: "listo", detail: "Funcionan completos en el navegador." },
  { label: "Almacenamiento", state: "listo", detail: "localStorage, con recuperación visible si los datos se dañan." },
  { label: "Asistente y agente de edición", state: "simulado", detail: "Simulador local tras la interfaz AIClient." },
  { label: "Búsqueda semántica", state: "simulado", detail: "Puntuación de similitud simulada tras la interfaz SemanticSearch." },
  { label: "Sincronización y búsqueda vectorial", state: "próximo", detail: "Supabase con pgvector, sin cambiar la interfaz." },
  { label: "Modelo de lenguaje real", state: "próximo", detail: "Proveedor conectado en lib/services, sin tocar los componentes." },
];

export interface Faq {
  question: string;
  answer: string;
}

export const faqs: Faq[] = [
  {
    question: "¿Qué es Open Notebook Labs?",
    answer:
      "Es una bóveda de notas científicas de código abierto que funciona en el navegador. Combina un editor Markdown con wikilinks, ecuaciones, estructuras químicas, diagramas y citas; un grafo de conocimiento; búsqueda de texto y semántica, y un asistente que responde citando tus notas.",
  },
  {
    question: "¿En qué se parece y en qué se diferencia de Obsidian?",
    answer:
      "Comparte la idea de notas enlazadas en Markdown, con [[wikilinks]], etiquetas, backlinks y grafo, y su sintaxis es compatible. Se diferencia en que trae de serie lo que la investigación científica necesita: ecuaciones y reacciones químicas, moléculas SMILES, diagramas Mermaid, gráficas de datos, gestor de referencias con DOI y BibTeX, y un asistente que cita las notas de origen.",
  },
  {
    question: "¿Dónde se guardan mis notas? ¿Alguien más puede leerlas?",
    answer:
      "En esta fase todo se guarda en el localStorage de tu navegador. No hay cuentas, ni servidores, ni envío de notas a terceros. Puedes exportar cualquier nota, carpeta o investigación completa a Markdown en cualquier momento.",
  },
  {
    question: "¿Puedo escribir ecuaciones y reacciones químicas?",
    answer:
      "Sí. Las ecuaciones usan LaTeX con KaTeX ($…$ en línea y $$…$$ en bloque). Las reacciones y unidades usan mhchem, por ejemplo \\ce{CO2 + H2O <=> H2CO3} o \\pu{25 °C}. Las estructuras moleculares se escriben en SMILES dentro de un bloque ```smiles.",
  },
  {
    question: "¿Cómo gestiona la bibliografía?",
    answer:
      "El gestor de referencias importa por DOI o BibTeX, formatea en IEEE, APA o Vancouver y exporta a BibTeX. Citas con @ o con el botón «Citar», y cada nota genera su propia bibliografía y cuenta en cuántas notas aparece cada referencia.",
  },
  {
    question: "¿El asistente de IA usa un modelo real?",
    answer:
      "Todavía no. El asistente y el agente de edición funcionan con un simulador local para mostrar el flujo completo: respuestas en streaming, citas numeradas que abren la nota y propuestas de cambio revisables. Están detrás de la interfaz AIClient, de modo que conectar un proveedor real no requiere cambiar la interfaz de usuario.",
  },
  {
    question: "¿Puedo importar mis notas de Obsidian u otro editor Markdown?",
    answer:
      "Sí. Puedes importar archivos Markdown y se conserva su frontmatter. Los wikilinks, etiquetas y bloques de código siguen la misma sintaxis, y al exportar obtienes Markdown estándar.",
  },
  {
    question: "¿Funciona en el móvil?",
    answer:
      "Sí. Por debajo de 900 px de ancho la interfaz cambia a una barra superior con menú y navegación, una barra inferior con Archivos, Buscar, Inicio, Grafo y Más, y paneles laterales en cajones. Las filas son más altas en pantallas táctiles.",
  },
  {
    question: "¿Es gratis? ¿Qué licencia tiene?",
    answer:
      "Sí. Es software libre bajo licencia MIT. Puedes usarlo, modificarlo y desplegarlo por tu cuenta; requiere Node.js 22.15 o posterior para ejecutarlo localmente.",
  },
  {
    question: "¿Qué tecnologías usa?",
    answer:
      "Next.js 16 con App Router, React 19, TypeScript estricto y Tailwind CSS 4. El editor es Tiptap 3; el contenido científico usa KaTeX, smiles-drawer, Mermaid, Recharts y citation-js; el grafo usa Sigma.js con graphology y ForceAtlas2.",
  },
];
