import type { ChainedCommands, Editor } from "@tiptap/core";
import {
  ChartSpline,
  Code,
  FlaskConical,
  Heading1,
  Heading2,
  Heading3,
  ImageIcon,
  Quote,
  List,
  ListOrdered,
  ListTodo,
  Minus,
  Sigma,
  Table,
  TextQuote,
  Workflow,
  type LucideIcon,
} from "lucide-react";

export interface BlockCommand {
  id: string;
  title: string;
  keywords?: string;
  icon: LucideIcon;
  apply: (chain: ChainedCommands) => ChainedCommands;
  isActive?: (editor: Editor) => boolean;
}

const insert = (type: string, source: string) => (chain: ChainedCommands) =>
  chain.insertContent({ type, attrs: { source } });

const CHART_TEMPLATE = JSON.stringify(
  {
    type: "bar",
    title: "Título de la gráfica",
    x: "grupo",
    series: ["valor"],
    data: [
      { grupo: "A", valor: 4 },
      { grupo: "B", valor: 7 },
    ],
  },
  null,
  2,
);

/** Catálogo único de bloques: alimenta el menú slash y la barra de herramientas. */
export const BLOCKS: BlockCommand[] = [
  { id: "h1", title: "Título 1", icon: Heading1, apply: (c) => c.toggleHeading({ level: 1 }), isActive: (e) => e.isActive("heading", { level: 1 }) },
  { id: "h2", title: "Título 2", icon: Heading2, apply: (c) => c.toggleHeading({ level: 2 }), isActive: (e) => e.isActive("heading", { level: 2 }) },
  { id: "h3", title: "Título 3", icon: Heading3, apply: (c) => c.toggleHeading({ level: 3 }), isActive: (e) => e.isActive("heading", { level: 3 }) },
  { id: "bullet", title: "Lista", icon: List, apply: (c) => c.toggleBulletList(), isActive: (e) => e.isActive("bulletList") },
  { id: "ordered", title: "Lista numerada", icon: ListOrdered, apply: (c) => c.toggleOrderedList(), isActive: (e) => e.isActive("orderedList") },
  { id: "tasks", title: "Lista de tareas", keywords: "pendientes checklist", icon: ListTodo, apply: (c) => c.toggleTaskList(), isActive: (e) => e.isActive("taskList") },
  { id: "quote", title: "Cita en bloque", icon: TextQuote, apply: (c) => c.toggleBlockquote(), isActive: (e) => e.isActive("blockquote") },
  { id: "code", title: "Bloque de código", keywords: "python r script", icon: Code, apply: (c) => c.toggleCodeBlock({ language: "python" }), isActive: (e) => e.isActive("codeBlock") },
  { id: "table", title: "Tabla", icon: Table, apply: (c) => c.insertTable({ rows: 3, cols: 3, withHeaderRow: true }) },
  { id: "math", title: "Ecuación", keywords: "latex katex formula", icon: Sigma, apply: insert("mathBlock", "") },
  { id: "inline-math", title: "Ecuación en línea", icon: Sigma, apply: insert("inlineMath", "E = mc^2") },
  { id: "synthesis", title: "Ecuación química · Síntesis", icon: FlaskConical, apply: insert("mathBlock", "\\ce{2H2 + O2 -> 2H2O}") },
  { id: "equilibrium", title: "Ecuación química · Equilibrio", icon: FlaskConical, apply: insert("mathBlock", "\\ce{CO2 + H2O <=> H2CO3}") },
  { id: "redox", title: "Ecuación química · Redox", icon: FlaskConical, apply: insert("mathBlock", "\\ce{Fe^2+ -> Fe^3+ + e-}") },
  { id: "acid-base", title: "Ecuación química · Ácido-base", icon: FlaskConical, apply: insert("mathBlock", "\\ce{H3O+ + OH- -> 2H2O}") },
  { id: "combustion", title: "Ecuación química · Combustión", icon: FlaskConical, apply: insert("mathBlock", "\\ce{CH4 + 2O2 -> CO2 + 2H2O}") },
  { id: "sequence", title: "Diagrama de secuencia", icon: Workflow, apply: insert("mermaidBlock", "sequenceDiagram\n  Sensor->>Cuaderno: Registrar lectura") },
  { id: "classes", title: "Diagrama de clases", icon: Workflow, apply: insert("mermaidBlock", "classDiagram\n  Muestra --> Lectura") },
  { id: "states", title: "Diagrama de estados", icon: Workflow, apply: insert("mermaidBlock", "stateDiagram-v2\n  [*] --> Pendiente\n  Pendiente --> Revisada") },
  { id: "smiles", title: "Estructura química", keywords: "smiles molecula", icon: FlaskConical, apply: insert("smilesBlock", "") },
  { id: "mermaid", title: "Diagrama", keywords: "mermaid flujo", icon: Workflow, apply: insert("mermaidBlock", "flowchart LR\n  A[Inicio] --> B[Fin]") },
  { id: "chart", title: "Gráfica de datos", keywords: "recharts barras lineas", icon: ChartSpline, apply: insert("chartBlock", CHART_TEMPLATE) },
  { id: "rule", title: "Separador", icon: Minus, apply: (c) => c.setHorizontalRule() },
];

const SLASH_BLOCKS: BlockCommand[] = [
  ...BLOCKS,
  { id: "image", title: "Imagen", icon: ImageIcon, apply: (chain) => chain.setImage({src: ""}) },
  { id: "citation", title: "Cita bibliográfica", icon: Quote, apply: (chain) => chain.insertContent(" @") },
];

const fold = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

export const filterBlocks = (query: string) =>
  SLASH_BLOCKS.filter((block) => fold(`${block.title} ${block.keywords ?? ""}`).includes(fold(query)));
