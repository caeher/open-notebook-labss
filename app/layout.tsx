import type { Metadata, Viewport } from "next";
import { site } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  // Base de las URL relativas de canonical, Open Graph y Twitter.
  metadataBase: new URL(site.url),
  title: "Open Notebook Labs",
  description: "Bóveda de notas enlazadas para investigación científica.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#faf9f7" },
    { media: "(prefers-color-scheme: dark)", color: "#14120f" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // next-themes cambia la clase de <html> antes de hidratar.
    <html lang="es" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
