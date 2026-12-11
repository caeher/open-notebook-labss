"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { AIConfig } from "@/lib/services/types";

const AIConfigContext = createContext<AIConfig>({ model: "gpt-6-luna", reasoningEffort: "medium" });

export const AIConfigProvider = ({ value, children }: { value: AIConfig; children: ReactNode }) => (
  <AIConfigContext value={value}>{children}</AIConfigContext>
);

export const useAIConfig = () => useContext(AIConfigContext);
