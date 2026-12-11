import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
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
