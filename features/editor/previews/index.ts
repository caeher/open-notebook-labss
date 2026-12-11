import dynamic from "next/dynamic";

export interface PreviewProps {
  source: string;
  inline?: boolean;
}

/* Librerías pesadas: se descargan solo cuando una nota las necesita. */
export const MathPreview = dynamic(() => import("./math-preview"), { ssr: false });
export const SmilesPreview = dynamic(() => import("./smiles-preview"), { ssr: false });
export const MermaidPreview = dynamic(() => import("./mermaid-preview"), { ssr: false });
export const ChartPreview = dynamic(() => import("./chart-preview"), { ssr: false });
