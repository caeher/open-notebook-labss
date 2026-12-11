import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, BookOpenText, Check, Database, FileText, FlaskConical, GitBranch, Lock, Network, Sparkles } from "lucide-react";
import { Badge, Button, Kbd, KbdGroup } from "ues-ui";
import { site } from "@/lib/site";
import assistantShot from "@/docs/screenshots/assistant.png";
import chemicalShot from "@/docs/screenshots/chemical-equations.png";
import commandsShot from "@/docs/screenshots/commands.png";
import graphShot from "@/docs/screenshots/graph.png";
import molecularShot from "@/docs/screenshots/molecular-diagram.png";
import referencesShot from "@/docs/screenshots/references.png";
import workspaceDarkShot from "@/docs/screenshots/workspace-dark.png";
import {
  audiences,
  facts,
  faqs,
  features,
  shortcuts,
  status,
  steps,
  syntax,
  type ScreenshotKey,
  type StatusItem,
} from "./content";
import { LandingHeader, type NavItem } from "./landing-header";

const screenshots: Record<ScreenshotKey, StaticImageData> = {
  chemical: chemicalShot,
  molecular: molecularShot,
  graph: graphShot,
  references: referencesShot,
  assistant: assistantShot,
  commands: commandsShot,
  workspaceDark: workspaceDarkShot,
};

const nav: NavItem[] = [
  { id: "como-funciona", label: "Cómo funciona" },
  { id: "funciones", label: "Funciones" },
  { id: "markdown", label: "Markdown" },
  { id: "tus-datos", label: "Tus datos" },
  { id: "estado", label: "Estado" },
  { id: "faq", label: "Preguntas" },
];

const exampleNote = String.raw`---
tags: [experimento, café]
---
# Química del grano

Medimos la [[Cafeína]] y el [[Ácido clorogénico]]
según el [[Diseño experimental]] [@damatta2004].

Ley de Beer-Lambert: $A = \varepsilon\, c\, l$

Equilibrio: $\ce{CO2 + H2O <=> H2CO3}$ a $\pu{25 °C}$

` + "```smiles\nCN1C=NC2=C1C(=O)N(C(=O)N2C)C\n```";

/** Convierte `código` en <code> dentro de textos cortos. */
function Rich({ text }: { text: string }) {
  return text.split(/(`[^`]+`)/g).map((part, index) =>
    part.startsWith("`") && part.endsWith("`") && part.length > 1 ? (
      <code key={index} className="rounded bg-secondary px-1.5 py-0.5 font-mono text-[0.85em] text-foreground">
        {part.slice(1, -1)}
      </code>
    ) : (
      part
    ),
  );
}

function SectionHeading({ eyebrow, title, children, id }: { eyebrow: string; title: string; children?: ReactNode; id: string }) {
  return (
    <div className="max-w-2xl">
      <p className="text-xs font-semibold tracking-[0.14em] text-brand-foreground uppercase">{eyebrow}</p>
      <h2 id={id} className="mt-3 font-serif text-3xl leading-tight font-semibold tracking-tight text-balance sm:text-4xl">
        {title}
      </h2>
      {children ? <div className="mt-4 text-lg leading-relaxed text-pretty text-muted-foreground">{children}</div> : null}
    </div>
  );
}

function Screenshot({ image, alt, eager = false, className }: { image: StaticImageData; alt: string; eager?: boolean; className?: string }) {
  return (
    <figure className={className}>
      <div className="overflow-hidden rounded-xl border border-border-strong bg-card shadow-ues-lg">
        <div aria-hidden className="flex h-7 items-center gap-1.5 border-b border-border bg-secondary px-3">
          <span className="size-2.5 rounded-full bg-border-strong" />
          <span className="size-2.5 rounded-full bg-border-strong" />
          <span className="size-2.5 rounded-full bg-border-strong" />
        </div>
        <Image
          src={image}
          alt={alt}
          placeholder="blur"
          loading={eager ? "eager" : "lazy"}
          fetchPriority={eager ? "high" : undefined}
          sizes="(min-width: 1152px) 640px, (min-width: 768px) 55vw, 100vw"
          className="block h-auto w-full"
        />
      </div>
    </figure>
  );
}

const statusStyles: Record<StatusItem["state"], { variant: "success" | "warning" | "info"; label: string }> = {
  listo: { variant: "success", label: "Listo" },
  simulado: { variant: "warning", label: "Simulado" },
  próximo: { variant: "info", label: "Próximo" },
};

export function LandingPage() {
  return (
    <div className="landing min-h-dvh bg-background font-sans text-foreground antialiased">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-foreground focus:px-3 focus:py-2 focus:text-background"
      >
        Saltar al contenido
      </a>
      <LandingHeader items={nav} />

      <main id="contenido">
        {/* ——— Portada ——— */}
        <section aria-labelledby="titulo" className="landing-hero relative overflow-hidden">
          <div className="mx-auto grid max-w-6xl gap-12 px-5 pt-16 pb-20 sm:pt-24 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-center lg:gap-14">
            <div>
              <div className="flex flex-wrap gap-2">
                <Badge variant="brand">Código abierto · MIT</Badge>
                <Badge variant="outline">En español</Badge>
                <Badge variant="outline">Sin registro</Badge>
              </div>
              <h1 id="titulo" className="mt-6 font-serif text-4xl leading-[1.08] font-semibold tracking-tight text-balance sm:text-5xl lg:text-[3.4rem]">
                El cuaderno de laboratorio que enlaza tus notas científicas
              </h1>
              <p id="resumen" className="mt-6 text-lg leading-relaxed text-pretty text-muted-foreground">
                <strong className="font-semibold text-foreground">{site.name}</strong> es una bóveda de notas en Markdown para
                investigar: escribes ecuaciones, reacciones químicas, moléculas y diagramas; enlazas ideas con{" "}
                <code className="font-mono text-foreground">[[wikilinks]]</code>; citas con DOI o BibTeX, y ves cómo se conecta todo
                en un grafo. Un asistente responde citando tus propias notas.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Button asChild size="lg">
                  <Link href="/">
                    Abrir el cuaderno
                    <ArrowRight aria-hidden />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <a href="#como-funciona">Ver cómo funciona</a>
                </Button>
              </div>
              <p className="mt-5 flex items-center gap-2 text-sm text-muted-foreground">
                <Lock aria-hidden className="size-4" />
                Tus notas se quedan en tu navegador. Incluye una investigación de ejemplo para explorar.
              </p>
            </div>
            <div className="relative">
              <Screenshot image={chemicalShot} alt={features[0].alt} eager className="dark:hidden" />
              <Screenshot
                image={workspaceDarkShot}
                alt="La misma nota «Química del grano» en el tema oscuro, con el árbol de archivos a la izquierda y los backlinks a la derecha."
                className="hidden dark:block"
              />
            </div>
          </div>
          <div className="border-y border-border bg-secondary/60">
            <ul aria-label="Formatos y estándares compatibles" className="mx-auto flex max-w-6xl flex-wrap justify-center gap-x-6 gap-y-2 px-5 py-4 font-mono text-sm text-muted-foreground">
              {["Markdown", "LaTeX · KaTeX", "mhchem", "SMILES", "Mermaid", "BibTeX", "DOI", "IEEE · APA · Vancouver"].map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </section>

        {/* ——— En pocas palabras ——— */}
        <section aria-labelledby="en-pocas-palabras" className="mx-auto max-w-6xl px-5 py-24">
          <SectionHeading id="en-pocas-palabras" eyebrow="En pocas palabras" title="Qué es Open Notebook Labs">
            Una herramienta para pensar por escrito con rigor científico: cada idea es una nota, cada nota puede enlazar a otras,
            y las fórmulas, moléculas y fuentes viven dentro del texto en lugar de en capturas o archivos sueltos.
          </SectionHeading>
          <dl className="landing-reveal mt-12 grid gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
            {facts.map((fact) => (
              <div key={fact.term} className="bg-card p-6">
                <dt className="text-sm font-medium text-brand-foreground">{fact.term}</dt>
                <dd className="mt-2 leading-relaxed text-pretty">{fact.detail}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* ——— El problema ——— */}
        <section aria-labelledby="problema" className="bg-secondary/50 py-24">
          <div className="mx-auto max-w-6xl px-5">
            <SectionHeading id="problema" eyebrow="El problema" title="La investigación se dispersa entre demasiados sitios">
              Las lecturas en un gestor, las fórmulas en capturas, los protocolos en un procesador de texto y las ideas en
              cuadernos. Nada se conecta y, meses después, nadie sabe de dónde salió una conclusión.
            </SectionHeading>
            <div className="mt-12 grid gap-5 md:grid-cols-3">
              {[
                { icon: FlaskConical, before: "Fórmulas como imágenes que no se pueden editar ni buscar.", after: "Ecuaciones, reacciones y moléculas como texto que se renderiza al instante." },
                { icon: BookOpenText, before: "Citas copiadas a mano y bibliografías que se desincronizan.", after: "Citas con @ y bibliografía generada por nota en IEEE, APA o Vancouver." },
                { icon: Network, before: "Notas aisladas: no sabes qué depende de qué.", after: "Wikilinks, backlinks y un grafo que muestra cada conexión." },
              ].map(({ icon: Icon, before, after }) => (
                <div key={before} className="landing-reveal rounded-xl border border-border bg-card p-6">
                  <Icon aria-hidden className="size-6 text-brand-foreground" />
                  <p className="mt-4 text-sm text-muted-foreground line-through decoration-border-strong">{before}</p>
                  <p className="mt-3 flex gap-2 font-medium text-pretty">
                    <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-success" />
                    {after}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ——— Cómo funciona ——— */}
        <section aria-labelledby="como-funciona-titulo" id="como-funciona" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-24">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <SectionHeading id="como-funciona-titulo" eyebrow="Cómo funciona" title="De la primera idea al documento final, en seis pasos">
                El flujo de trabajo completo, tal como lo recorre una investigación real. La bóveda de ejemplo trata sobre la
                ecofisiología del café bajo sombra: 19 notas en español y 8 referencias bibliográficas reales.
              </SectionHeading>
            </div>
            <ol className="relative space-y-4 border-l border-border pl-8">
              {steps.map((step, index) => (
                <li key={step.title} id={`paso-${index + 1}`} className="landing-reveal relative scroll-mt-24 rounded-xl border border-border bg-card p-6">
                  <span
                    aria-hidden
                    className="absolute top-6 -left-[2.95rem] grid size-8 place-items-center rounded-full border border-border-strong bg-background font-mono text-sm font-semibold text-brand-foreground"
                  >
                    {index + 1}
                  </span>
                  <h3 className="text-lg font-semibold">
                    <span className="sr-only">Paso {index + 1}: </span>
                    {step.title}
                  </h3>
                  <p className="mt-2 leading-relaxed text-pretty text-muted-foreground">
                    <Rich text={step.body} />
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ——— Funciones ——— */}
        <section aria-labelledby="funciones-titulo" id="funciones" className="scroll-mt-20 border-t border-border py-24">
          <div className="mx-auto max-w-6xl px-5">
            <SectionHeading id="funciones-titulo" eyebrow="Funciones" title="Todo lo que hace, explicado con la aplicación real">
              Cada captura es de la aplicación funcionando con la investigación de ejemplo.
            </SectionHeading>
            <div className="mt-16 space-y-28">
              {features.map((feature, index) => (
                <article
                  key={feature.id}
                  id={feature.id}
                  aria-labelledby={`${feature.id}-titulo`}
                  className="grid scroll-mt-24 gap-10 lg:grid-cols-2 lg:items-center lg:gap-14"
                >
                  <div className={index % 2 === 1 ? "lg:order-2" : undefined}>
                    <p className="text-xs font-semibold tracking-[0.14em] text-brand-foreground uppercase">{feature.eyebrow}</p>
                    <h3 id={`${feature.id}-titulo`} className="mt-3 font-serif text-2xl leading-snug font-semibold text-balance sm:text-3xl">
                      {feature.title}
                    </h3>
                    <p className="mt-4 leading-relaxed text-pretty text-muted-foreground">
                      <Rich text={feature.summary} />
                    </p>
                    <ul className="mt-6 space-y-2.5">
                      {feature.points.map((point) => (
                        <li key={point} className="flex gap-2.5 text-pretty">
                          <Check aria-hidden className="mt-1 size-4 shrink-0 text-success" />
                          <span>
                            <Rich text={point} />
                          </span>
                        </li>
                      ))}
                    </ul>
                    {feature.id === "teclado" ? (
                      <table className="mt-6 w-full text-sm">
                        <caption className="sr-only">Atajos de teclado principales</caption>
                        <tbody>
                          {shortcuts.map((shortcut) => (
                            <tr key={shortcut.action} className="border-b border-border last:border-0">
                              <th scope="row" className="py-2 pr-4 text-left font-normal text-muted-foreground">
                                {shortcut.action}
                              </th>
                              <td className="py-2 text-right">
                                <KbdGroup className="justify-end">
                                  {shortcut.keys.map((key) => (
                                    <Kbd key={key}>{key}</Kbd>
                                  ))}
                                </KbdGroup>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    ) : null}
                  </div>
                  <Screenshot image={screenshots[feature.screenshot]} alt={feature.alt} className="landing-reveal" />
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ——— Markdown ——— */}
        <section aria-labelledby="markdown-titulo" id="markdown" className="scroll-mt-20 bg-secondary/50 py-24">
          <div className="mx-auto grid max-w-6xl gap-12 px-5 lg:grid-cols-2">
            <div className="min-w-0">
              <SectionHeading id="markdown-titulo" eyebrow="Formato abierto" title="Markdown como única fuente de verdad">
                Cada nota se guarda como Markdown y el editor lo lee y lo escribe sin conversiones. La sintaxis sigue la de
                Obsidian y Pandoc, así que tus notas se abren en cualquier editor y se pueden versionar con Git.
              </SectionHeading>
              <table className="mt-8 w-full overflow-hidden rounded-xl border border-border bg-card text-sm">
                <caption className="sr-only">Sintaxis propia de las notas</caption>
                <thead className="bg-secondary text-left text-muted-foreground">
                  <tr>
                    <th scope="col" className="px-4 py-2.5 font-medium">Elemento</th>
                    <th scope="col" className="px-4 py-2.5 font-medium">Sintaxis</th>
                  </tr>
                </thead>
                <tbody>
                  {syntax.map((row) => (
                    <tr key={row.element} className="border-t border-border">
                      <th scope="row" className="px-4 py-2.5 text-left font-medium">{row.element}</th>
                      <td className="px-4 py-2.5 font-mono text-[0.82rem] break-all">{row.syntax}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <figure className="landing-reveal min-w-0 lg:pt-14">
              <div className="overflow-hidden rounded-xl border border-surface-editor-border bg-surface-editor shadow-ues-lg">
                <div className="flex items-center gap-2 border-b border-surface-editor-border bg-surface-editor-bar px-4 py-2.5 font-mono text-xs text-surface-editor-muted">
                  <FileText aria-hidden className="size-3.5" />
                  experimentos/quimica-del-grano.md
                </div>
                <pre className="overflow-x-auto p-5 font-mono text-[0.82rem] leading-relaxed text-surface-editor-foreground">
                  <code>{exampleNote}</code>
                </pre>
              </div>
              <figcaption className="mt-3 text-sm text-muted-foreground">
                Una nota basada en la investigación de ejemplo. El texto Markdown es exactamente lo que se guarda y se exporta.
              </figcaption>
            </figure>
          </div>
        </section>

        {/* ——— Tus datos ——— */}
        <section aria-labelledby="tus-datos-titulo" id="tus-datos" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-24">
          <SectionHeading id="tus-datos-titulo" eyebrow="Privacidad y arquitectura" title="Tus datos, en tu navegador y en tu formato">
            No hay cuentas ni servidores en esta fase: la aplicación guarda todo en el almacenamiento local de tu navegador y
            puedes exportarlo en cualquier momento. La capa de datos y la de IA están detrás de interfaces, listas para conectarse
            a un backend sin cambiar nada de lo que ves.
          </SectionHeading>
          <div className="landing-reveal mt-12 grid items-stretch gap-4 lg:grid-cols-[1fr_auto_1fr_auto_1fr]">
            <ArchitectureBox icon={Sparkles} title="Interfaz" lines={["Editor, grafo, referencias, asistente", "Next.js 16 · React 19 · Tiptap 3"]} />
            <ArchitectureArrow />
            <ArchitectureBox
              icon={Database}
              title="Servicios (un solo punto de conexión)"
              lines={["VaultRepository · ReferenceRepository", "SemanticSearch · AIClient"]}
              highlight
            />
            <ArchitectureArrow />
            <div className="grid gap-4">
              <ArchitectureBox icon={Lock} title="Hoy" lines={["localStorage en tu navegador", "Simulador local de IA"]} />
              <ArchitectureBox icon={Network} title="Próximamente" lines={["Supabase con pgvector", "Modelo de lenguaje conectado"]} muted />
            </div>
          </div>
        </section>

        {/* ——— Para quién ——— */}
        <section aria-labelledby="para-quien" className="border-t border-border bg-secondary/50 py-24">
          <div className="mx-auto max-w-6xl px-5">
            <SectionHeading id="para-quien" eyebrow="Para quién" title="Pensado para quien investiga y escribe" />
            <ul className="mt-12 grid gap-5 sm:grid-cols-2">
              {audiences.map((audience) => (
                <li key={audience.title} className="landing-reveal rounded-xl border border-border bg-card p-6">
                  <h3 className="font-semibold">{audience.title}</h3>
                  <p className="mt-2 leading-relaxed text-pretty text-muted-foreground">{audience.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ——— Estado ——— */}
        <section aria-labelledby="estado-titulo" id="estado" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-24">
          <SectionHeading id="estado-titulo" eyebrow="Estado del proyecto" title="Qué funciona hoy y qué viene después">
            La aplicación está en su fase de interfaz. Preferimos decir exactamente qué es real y qué es una simulación.
          </SectionHeading>
          <div className="landing-reveal mt-10 overflow-x-auto rounded-xl border border-border">
            <table className="w-full min-w-[36rem] bg-card text-left">
              <caption className="sr-only">Estado de cada parte de la aplicación</caption>
              <thead className="bg-secondary text-sm text-muted-foreground">
                <tr>
                  <th scope="col" className="px-5 py-3 font-medium">Parte</th>
                  <th scope="col" className="px-5 py-3 font-medium">Estado</th>
                  <th scope="col" className="px-5 py-3 font-medium">Detalle</th>
                </tr>
              </thead>
              <tbody>
                {status.map((item) => (
                  <tr key={item.label} className="border-t border-border">
                    <th scope="row" className="px-5 py-3.5 font-medium">{item.label}</th>
                    <td className="px-5 py-3.5">
                      <Badge variant={statusStyles[item.state].variant}>{statusStyles[item.state].label}</Badge>
                    </td>
                    <td className="px-5 py-3.5 text-muted-foreground">{item.detail}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* ——— Preguntas frecuentes ——— */}
        <section aria-labelledby="faq-titulo" id="faq" className="scroll-mt-20 border-t border-border py-24">
          <div className="mx-auto grid max-w-6xl gap-12 px-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
            <SectionHeading id="faq-titulo" eyebrow="Preguntas frecuentes" title="Lo que suele preguntarse antes de empezar" />
            <div className="divide-y divide-border border-y border-border">
              {faqs.map((faq) => (
                <details key={faq.question} className="group py-1">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-medium [&::-webkit-details-marker]:hidden">
                    <h3>{faq.question}</h3>
                    <span aria-hidden className="text-xl leading-none text-muted-foreground transition-transform group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="pb-5 leading-relaxed text-pretty text-muted-foreground">{faq.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ——— Llamada final ——— */}
        <section aria-labelledby="empieza" className="px-5 pb-24">
          <div className="landing-cta mx-auto max-w-6xl rounded-2xl bg-sidebar px-6 py-16 text-center text-white sm:px-12">
            <h2 id="empieza" className="mx-auto max-w-2xl font-serif text-3xl leading-tight font-semibold text-balance sm:text-4xl">
              Abre la investigación de ejemplo y recórrela en dos minutos
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-pretty text-white/75">
              Sin registro ni instalación. Sigue un enlace, abre el grafo, pregunta al asistente y exporta el documento completo.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Button asChild size="lg">
                <Link href="/">
                  Abrir el cuaderno
                  <ArrowRight aria-hidden />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="border-white/30 bg-transparent text-white hover:bg-white/10 hover:text-white">
                <a href={site.repository} rel="noopener">
                  <GitBranch aria-hidden />
                  Ver el código
                </a>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>
            {site.name} · Software libre bajo licencia MIT · © 2026 {site.author}
          </p>
          <nav aria-label="Pie de página">
            <ul className="flex flex-wrap gap-x-5 gap-y-2">
              <li><Link href="/" className="hover:text-foreground">Aplicación</Link></li>
              <li><a href={site.repository} rel="noopener" className="hover:text-foreground">GitHub</a></li>
              <li><a href="/llms.txt" className="hover:text-foreground">llms.txt</a></li>
              <li><a href="/sitemap.xml" className="hover:text-foreground">Mapa del sitio</a></li>
            </ul>
          </nav>
        </div>
      </footer>
    </div>
  );
}

function ArchitectureBox({
  icon: Icon,
  title,
  lines,
  highlight = false,
  muted = false,
}: {
  icon: typeof Database;
  title: string;
  lines: string[];
  highlight?: boolean;
  muted?: boolean;
}) {
  return (
    <div
      className={
        highlight
          ? "flex flex-col justify-center rounded-xl border border-primary/40 bg-brand-subtle p-5"
          : muted
            ? "flex flex-col justify-center rounded-xl border border-dashed border-border-strong bg-background p-5"
            : "flex flex-col justify-center rounded-xl border border-border bg-card p-5"
      }
    >
      <p className="flex items-center gap-2 font-semibold">
        <Icon aria-hidden className="size-4 text-brand-foreground" />
        {title}
      </p>
      {lines.map((line) => (
        <p key={line} className="mt-1.5 text-sm text-muted-foreground">
          {line}
        </p>
      ))}
    </div>
  );
}

function ArchitectureArrow() {
  return (
    <div aria-hidden className="flex items-center justify-center text-muted-foreground">
      <ArrowRight className="size-5 rotate-90 lg:rotate-0" />
    </div>
  );
}
