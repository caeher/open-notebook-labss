import { useEffect, useId, useRef, useState } from "react";
import { Skeleton } from "ues-ui";
import { useThemeTokens } from "@/lib/use-theme-tokens";
import { PreviewError } from "./preview-error";
import type { PreviewProps } from "./index";

const TOKENS = ["card", "secondary", "foreground", "border-strong", "muted-foreground"] as const;

let configuredTheme = "";

export default function MermaidPreview({ source }: PreviewProps) {
  const id = `mermaid-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const previous = useRef<{ key: string; svg: string } | null>(null);
  const tokens = useThemeTokens(TOKENS);
  const [result, setResult] = useState<{ svg?: string; error?: boolean }>({});

  useEffect(() => {
    let cancelled = false;
    // Espera a que se deje de escribir para no redibujar en cada tecla.
    const timer = setTimeout(async () => {
      try {
        const { default: mermaid } = await import("mermaid");
        if (cancelled) return;
        const theme = JSON.stringify(tokens);
        const key = JSON.stringify([theme, source]);
        if (previous.current?.key === key) {
          setResult({ svg: previous.current.svg });
          return;
        }
        if (configuredTheme !== theme) {
          mermaid.initialize({
            startOnLoad: false,
            securityLevel: "strict",
            suppressErrorRendering: true,
            theme: "base",
            themeVariables: {
              fontFamily: "Geist Variable, sans-serif",
              background: tokens.card,
              primaryColor: tokens.secondary,
              primaryTextColor: tokens.foreground,
              primaryBorderColor: tokens["border-strong"],
              lineColor: tokens["muted-foreground"],
              textColor: tokens.foreground,
            },
          });
          configuredTheme = theme;
        }
        const { svg } = await mermaid.render(id, source);
        if (!cancelled) {
          previous.current = { key, svg };
          setResult({ svg });
        }
      } catch {
        if (!cancelled) setResult({ error: true });
      }
    }, 150);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [id, source, tokens]);

  if (result.error) return <PreviewError>El diagrama tiene un error de sintaxis.</PreviewError>;
  if (!result.svg) return <Skeleton className="h-40 w-full" />;
  return (
    <div
      role="img"
      aria-label={`Diagrama Mermaid: ${source}`}
      className="flex justify-center overflow-x-auto [&_svg]:h-auto [&_svg]:max-w-full"
      // Mermaid sanea el SVG con securityLevel "strict".
      dangerouslySetInnerHTML={{ __html: result.svg }}
    />
  );
}
