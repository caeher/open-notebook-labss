"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { AIConfig } from "@/lib/services/types";

const AIConfigContext = createContext<AIConfig>({ model: "Simulador local", reasoningEffort: "medio" });

export const AIConfigProvider = ({ value, children }: { value: AIConfig; children: ReactNode }) => (
  <AIConfigContext value={value}>{children}</AIConfigContext>
);

export const useAIConfig = () => useContext(AIConfigContext);
