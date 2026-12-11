/**
 * Limpia la salida del serializador: quita espacios finales y `&nbsp;`
 * del nodo final y colapsa líneas en blanco repetidas (las tablas salen con
 * tres). No toca el interior de los bloques de código.
 */
export function normalizeMarkdown(markdown: string): string {
  return markdown
    .split(/(^```[\s\S]*?^```)/m)
    .map((part, i) => (i % 2 === 1 ? part : part.replace(/\n{3,}/g, "\n\n")))
    .join("")
    .replace(/(\s|&nbsp;)+$/, "");
}
