import { useEffect, useState } from "react";
import type { Reference } from "@/lib/types";
import { formatReferences, type CitationStyle } from "./lib/citations";

/** Texto formateado por id. Vacío mientras se carga citation-js. */
export function useFormattedReferences(references: Reference[], style: CitationStyle): Record<string, string> {
  const [formatted, setFormatted] = useState<Record<string, string>>({});
  // La serialización evita reformatear si cambia el array pero no su contenido.
  const key = JSON.stringify(references);
  useEffect(() => {
    let cancelled = false;
    const items = JSON.parse(key) as Reference[];
    void formatReferences(items, style).then((texts) => {
      if (!cancelled) setFormatted(Object.fromEntries(items.map((item, i) => [item.id, texts[i]])));
    });
    return () => {
      cancelled = true;
    };
  }, [key, style]);
  return formatted;
}
