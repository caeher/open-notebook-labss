/**
 * Datos públicos del sitio, compartidos por los metadatos, el sitemap,
 * robots.txt, llms.txt y los datos estructurados.
 *
 * La URL canónica se toma de `NEXT_PUBLIC_SITE_URL` (por ejemplo,
 * `https://notebook.example.org`). En Vercel se usa el dominio de producción.
 */
function resolveSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/+$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
}

export const site = {
  name: "Open Notebook Labs",
  url: resolveSiteUrl(),
  locale: "es_ES",
  language: "es",
  repository: "https://github.com/caeher/open-notebook-labs",
  license: "https://opensource.org/license/mit",
  author: "Cristian Escalante",
  tagline: "El cuaderno de laboratorio que enlaza tus notas científicas",
  description:
    "Open Notebook Labs es una bóveda de notas científicas en Markdown, de código abierto, con wikilinks, ecuaciones, estructuras químicas, diagramas, citas bibliográficas, grafo de conocimiento y un asistente que responde citando tus propias notas.",
} as const;

export function absoluteUrl(path = "/"): string {
  return new URL(path, site.url + "/").toString();
}
