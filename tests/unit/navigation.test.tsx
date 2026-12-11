import { test, expect, vi } from "vitest";
import { render, fireEvent, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { TreeRow } from "@/features/explorer/tree-row";
import { buildTree } from "@/features/explorer/tree";
import { createSampleVault } from "@/mocks/vault";
import { TabBar } from "@/features/workspace/components/tab-bar";
import { createTab, createPane } from "@/features/workspace/layout";

vi.mock("ues-ui", () => {
  const pass = ({children}: {children:ReactNode}) => children;
  return {cn: () => "", ContextMenu:pass, ContextMenuTrigger:pass, ContextMenuContent:() => null, ContextMenuItem:pass, ContextMenuSeparator:() => null};
});
vi.mock("@/components/common/icon-button", () => ({IconButton: () => null}));
vi.mock("@/features/explorer/tree-context-menu", () => ({TreeContextMenu: ({children}: {children:ReactNode}) => children}));

test("expands a folder from the file tree", () => {
  const {notes,folders} = createSampleVault();
  const item = buildTree(folders, notes)[0];
  render(<TreeRow item={item} active={false} tabbable onOpen={vi.fn()} onRename={vi.fn()} onDelete={vi.fn()} onKeyDown={vi.fn()} />);
  const row = screen.getByRole("treeitem");
  const before = row.getAttribute("aria-expanded");
  fireEvent.click(row);
  expect(row.getAttribute("aria-expanded")).not.toBe(before);
});
test("exposes the active document in the tab list", () => {
  HTMLElement.prototype.scrollIntoView = vi.fn();
  const pane = createPane([createTab({kind:"home"}), createTab({kind:"graph"})]);
  render(<TabBar pane={pane} focused actions={null} />);
  expect(screen.getByRole("tab", {selected:true}).textContent).toContain("Inicio");
  expect(screen.getByRole("tab", {selected:false}).tabIndex).toBe(-1);
});
