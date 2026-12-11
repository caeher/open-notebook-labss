"use client";

import { ThemeProvider, useTheme } from "next-themes";
import type { ReactNode } from "react";
import { Toaster, TooltipProvider } from "ues-ui";
import type { AIConfig } from "@/lib/services/types";
import { AIConfigProvider } from "./ai-config";

/** El Toaster de ues-ui no conoce next-themes: se le pasa el tema resuelto. */
function ThemedToaster() {
  const { resolvedTheme } = useTheme();
  return <Toaster theme={resolvedTheme === "dark" ? "dark" : "light"} position="bottom-right" closeButton />;
}

export function AppProviders({ aiConfig, children }: { aiConfig: AIConfig; children: ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      <AIConfigProvider value={aiConfig}>
        <TooltipProvider delayDuration={400}>
          {children}
          <ThemedToaster />
        </TooltipProvider>
      </AIConfigProvider>
    </ThemeProvider>
  );
}
