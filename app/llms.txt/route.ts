import { audiences, facts, faqs, features, status, steps, syntax } from "@/features/landing/content";
import { absoluteUrl, site } from "@/lib/site";

/**
 * /llms.txt (https://llmstxt.org): resumen en Markdown para modelos de
 * lenguaje y motores generativos. Se genera con el mismo texto que la
 * página de presentación.
 */
export const dynamic = "force-static";

const plain = (text: string) => text.replace(/`/g, "");

function render(): string {
  const landing = absoluteUrl("/landing");
  return [
    `# ${site.name}`,
    "",
    `> ${site.description}`,
    "",
    "Interfaz en español. Software libre bajo licencia MIT. Funciona en el navegador y guarda los datos en localStorage; no hay cuentas ni servidores en esta fase.",
    "",
    "## Datos clave",
    "",
    ...facts.map((fact) => `- **${fact.term}:** ${fact.detail}`),
    "",
    "## Cómo se usa",
    "",
    ...steps.map((step, index) => `${index + 1}. **${step.title}.** ${plain(step.body)}`),
    "",
    "## Funciones",
    "",
    ...features.flatMap((feature) => [
      `### ${feature.eyebrow}`,
      "",
      plain(feature.summary),
      "",
      ...feature.points.map((point) => `- ${plain(point)}`),
      "",
    ]),
    "## Sintaxis Markdown",
    "",
    "| Elemento | Sintaxis |",
    "|---|---|",
    ...syntax.map((row) => `| ${row.element} | \`${row.syntax.replace(/\|/g, "\\|")}\` |`),
    "",
    "## Para quién",
    "",
    ...audiences.map((audience) => `- **${audience.title}:** ${audience.body}`),
    "",
    "## Estado del proyecto",
    "",
    ...status.map((item) => `- **${item.label}** (${item.state}): ${item.detail}`),
    "",
    "## Preguntas frecuentes",
    "",
    ...faqs.flatMap((faq) => [`### ${faq.question}`, "", faq.answer, ""]),
    "## Enlaces",
    "",
    `- [Página de presentación](${landing}): explicación completa con capturas.`,
    `- [Aplicación](${absoluteUrl("/")}): el cuaderno con una investigación de ejemplo.`,
    `- [Código fuente](${site.repository}): repositorio en GitHub (MIT).`,
    "",
  ].join("\n");
}

export function GET() {
  return new Response(render(), {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
}
