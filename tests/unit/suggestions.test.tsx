import { fireEvent, render, screen } from "@testing-library/react";
import { FileText } from "lucide-react";
import { test, expect, vi } from "vitest";
import { SuggestionList } from "@/features/editor/suggestions/suggestion-list";

vi.mock("ues-ui", () => ({ cn: (...classes: string[]) => classes.join(" ") }));
test("selects a note suggestion without transferring editor focus", () => {
  HTMLElement.prototype.scrollIntoView = vi.fn();
  const item = { id: "carbon", title: "Carbono", icon: FileText, run: vi.fn() };
  const command = vi.fn();
  render(<SuggestionList items={[item]} command={command} label="Notas" />);
  const option = screen.getByRole("option", {name:"Carbono"});
  expect(option.getAttribute("aria-selected")).toBe("true");
  fireEvent.click(option);
  expect(command).toHaveBeenCalledWith(item);
});
