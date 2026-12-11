import { absoluteUrl, site } from "@/lib/site";
import { faqs, features, steps } from "./content";

/**
 * Datos estructurados de schema.org para la página de presentación.
 * Un único grafo con @id enlazados: la aplicación, la página, el sitio,
 * las preguntas frecuentes y los pasos de uso.
 */
export function landingJsonLd(path: string) {
  const pageUrl = absoluteUrl(path);
  const appId = `${site.url}/#software`;
  const siteId = `${site.url}/#website`;
  const authorId = `${site.url}/#author`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": siteId,
        url: site.url,
        name: site.name,
        inLanguage: site.language,
        publisher: { "@id": authorId },
      },
      {
        "@type": "Person",
        "@id": authorId,
        name: site.author,
        url: site.repository.replace(/\/[^/]+$/, ""),
      },
      {
        "@type": "SoftwareApplication",
        "@id": appId,
        name: site.name,
        url: absoluteUrl("/"),
        description: site.description,
        applicationCategory: "EducationalApplication",
        applicationSubCategory: "Cuaderno de investigación científica",
        operatingSystem: "Navegador web (Chrome, Edge, Firefox, Safari)",
        inLanguage: site.language,
        isAccessibleForFree: true,
        license: site.license,
        codeRepository: site.repository,
        author: { "@id": authorId },
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        screenshot: absoluteUrl(`${path}/opengraph-image`),
        featureList: features.map((feature) => `${feature.eyebrow}: ${feature.summary.replace(/`/g, "")}`),
        keywords:
          "notas científicas, cuaderno de laboratorio electrónico, Markdown, wikilinks, LaTeX, KaTeX, mhchem, SMILES, Mermaid, gestor de referencias, BibTeX, DOI, grafo de conocimiento, Zettelkasten, asistente de investigación",
      },
      {
        "@type": "WebPage",
        "@id": `${pageUrl}#webpage`,
        url: pageUrl,
        name: `${site.name}: ${site.tagline.toLowerCase()}`,
        description: site.description,
        inLanguage: site.language,
        isPartOf: { "@id": siteId },
        about: { "@id": appId },
        mainEntity: { "@id": appId },
        primaryImageOfPage: absoluteUrl(`${path}/opengraph-image`),
        breadcrumb: {
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: site.name, item: absoluteUrl("/") },
            { "@type": "ListItem", position: 2, name: "Presentación", item: pageUrl },
          ],
        },
        speakable: { "@type": "SpeakableSpecification", cssSelector: ["#resumen", "#faq"] },
      },
      {
        "@type": "HowTo",
        "@id": `${pageUrl}#como-funciona`,
        name: `Cómo se usa ${site.name}`,
        inLanguage: site.language,
        step: steps.map((step, index) => ({
          "@type": "HowToStep",
          position: index + 1,
          name: step.title,
          text: step.body.replace(/`/g, ""),
          url: `${pageUrl}#paso-${index + 1}`,
        })),
      },
      {
        "@type": "FAQPage",
        "@id": `${pageUrl}#faq`,
        inLanguage: site.language,
        mainEntity: faqs.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: { "@type": "Answer", text: faq.answer },
        })),
      },
    ],
  };
}

/** Serializa para un <script type="application/ld+json"> sin permitir cerrar la etiqueta. */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
