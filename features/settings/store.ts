import { create } from "zustand";
import { persist } from "zustand/middleware";

export type EditorFont = "sans" | "serif" | "mono";
export type ReadingWidth = "narrow" | "medium" | "wide" | "full";

export const FONT_OPTIONS: { value: EditorFont; label: string }[] = [
  { value: "sans", label: "Geist (sans)" },
  { value: "serif", label: "Source Serif (serif)" },
  { value: "mono", label: "Geist Mono (monoespaciada)" },
];

export const WIDTH_OPTIONS: { value: ReadingWidth; label: string; size: string }[] = [
  { value: "narrow", label: "Estrecho", size: "38rem" },
  { value: "medium", label: "Medio", size: "46rem" },
  { value: "wide", label: "Amplio", size: "58rem" },
  { value: "full", label: "Completo", size: "100%" },
];

interface SettingsState {
  font: EditorFont;
  width: ReadingWidth;
  fontSize: number;
  set: (patch: Partial<Pick<SettingsState, "font" | "width" | "fontSize">>) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({ font: "sans", width: "medium", fontSize: 16, set: (patch) => set(patch) }),
    { name: "open-notebook-labs:settings" },
  ),
);
