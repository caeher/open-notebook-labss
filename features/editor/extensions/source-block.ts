import { mergeAttributes, Node } from "@tiptap/core";
import { ReactNodeViewRenderer } from "@tiptap/react";
import type { LucideIcon } from "lucide-react";
import { ChartSpline, FlaskConical, Sigma, Workflow } from "lucide-react";
import type { ComponentType } from "react";
import { SourceBlockView } from "../nodes/source-block-view";
import { ChartPreview, MathPreview, MermaidPreview, SmilesPreview, type PreviewProps } from "../previews";

export interface SourceBlockOptions {
  label: string;
  icon: LucideIcon;
  placeholder: string;
  Preview: ComponentType<PreviewProps>;
}

interface SourceBlockConfig extends SourceBlockOptions {
  name: string;
  open: string;
  close: string;
}

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Crea un bloque definido por su código fuente y una vista previa.
 * Para añadir otro formato basta con una llamada más a esta función.
 */
function createSourceBlock({ name, open, close, ...options }: SourceBlockConfig) {
  const pattern = new RegExp(`^${escape(open)}[ \\t]*\\n([\\s\\S]*?)\\n?${escape(close)}[ \\t]*(?:\\n|$)`);
  return Node.create<SourceBlockOptions>({
    name,
    group: "block",
    atom: true,
    draggable: true,
    addOptions: () => options,
    addAttributes: () => ({ source: { default: "" } }),
    parseHTML: () => [{ tag: `div[data-source-block="${name}"]` }],
    renderHTML: ({ HTMLAttributes }) => ["div", mergeAttributes(HTMLAttributes, { "data-source-block": name })],
    addNodeView: () =>
      ReactNodeViewRenderer(SourceBlockView, {
        // El área de texto gestiona sus propios eventos.
        stopEvent: ({ event }) => event.target instanceof HTMLElement && !!event.target.closest("textarea, button"),
      }),
    markdownTokenName: name,
    markdownTokenizer: {
      name,
      level: "block",
      start: (src) => src.indexOf(open),
      tokenize: (src) => {
        const match = pattern.exec(src);
        return match ? { type: name, raw: match[0], text: match[1] } : undefined;
      },
    },
    parseMarkdown: (token) => ({ type: name, attrs: { source: token.text ?? "" } }),
    renderMarkdown: (node) => `${open}\n${node.attrs?.source ?? ""}\n${close}`,
  });
}

export const MathBlock = createSourceBlock({
  name: "mathBlock",
  open: "$$",
  close: "$$",
  label: "Ecuación",
  icon: Sigma,
  placeholder: "E = mc^2",
  Preview: MathPreview,
});

export const SmilesBlock = createSourceBlock({
  name: "smilesBlock",
  open: "```smiles",
  close: "```",
  label: "Estructura química (SMILES)",
  icon: FlaskConical,
  placeholder: "CN1C=NC2=C1C(=O)N(C(=O)N2C)C",
  Preview: SmilesPreview,
});

export const MermaidBlock = createSourceBlock({
  name: "mermaidBlock",
  open: "```mermaid",
  close: "```",
  label: "Diagrama Mermaid",
  icon: Workflow,
  placeholder: "flowchart LR\n  A --> B",
  Preview: MermaidPreview,
});

export const ChartBlock = createSourceBlock({
  name: "chartBlock",
  open: "```chart",
  close: "```",
  label: "Gráfica de datos",
  icon: ChartSpline,
  placeholder: '{ "type": "bar", "x": "grupo", "series": ["valor"], "data": [] }',
  Preview: ChartPreview,
});
