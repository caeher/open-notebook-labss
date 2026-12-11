import katex from "katex";
import "katex/contrib/mhchem";
import "katex/dist/katex.min.css";
import { useMemo } from "react";
import type { PreviewProps } from "./index";

export default function MathPreview({ source, inline = false }: PreviewProps) {
  const html = useMemo(
    () => katex.renderToString(source, { trust: false, displayMode: !inline, throwOnError: false, errorColor: "var(--destructive)" }),
    [source, inline],
  );
  // KaTeX genera el HTML y escapa la entrada (`trust` está desactivado).
  const invalid = html.includes('class="katex-error"');
  return <><span className={inline ? undefined : "block overflow-x-auto py-1"} dangerouslySetInnerHTML={{ __html: html }} />{invalid && <span role="alert" className="text-destructive">Revisa la sintaxis de la ecuación.</span>}</>;
}
