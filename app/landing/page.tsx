import type { Metadata } from "next";
import { ThemeProvider } from "next-themes";
import { LandingPage } from "@/features/landing/landing-page";
import { landingJsonLd, serializeJsonLd } from "@/features/landing/structured-data";
import { site } from "@/lib/site";
import "./landing.css";

const path = "/landing";
const title = `${site.name}: ${site.tagline.toLowerCase()}`;

export const metadata: Metadata = {
  title: { absolute: title },
  description: site.description,
  applicationName: site.name,
  authors: [{ name: site.author, url: site.repository }],
  creator: site.author,
  category: "science",
  keywords: [
    "cuaderno de laboratorio electrónico",
    "notas científicas",
    "bóveda de notas",
    "Markdown",
    "wikilinks",
    "grafo de conocimiento",
    "LaTeX",
    "KaTeX",
    "ecuaciones químicas",
    "mhchem",
    "SMILES",
    "Mermaid",
    "gestor de referencias",
    "BibTeX",
    "DOI",
    "Zettelkasten",
    "alternativa a Obsidian para ciencia",
    "asistente de investigación con IA",
    "código abierto",
  ],
  alternates: { canonical: path },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  },
  openGraph: {
    type: "website",
    url: path,
    siteName: site.name,
    locale: site.locale,
    title,
    description: site.description,
  },
  twitter: {
    card: "summary_large_image",
    title,
    description: site.description,
  },
};

export default function Landing() {
  return (
    // Mismo almacenamiento de tema que el cuaderno: si allí eliges oscuro, aquí también.
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(landingJsonLd(path)) }}
      />
      <LandingPage />
    </ThemeProvider>
  );
}
