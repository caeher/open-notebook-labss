import { Fragment } from "react";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "ues-ui";
import type { LayoutNode } from "../layout";
import { PaneView } from "./pane-view";

/** Dibuja el árbol de divisiones con paneles redimensionables anidados. */
export function LayoutView({ node }: { node: LayoutNode }) {
  if (node.type === "pane") return <PaneView paneId={node.id} />;
  return (
    <ResizablePanelGroup orientation={node.direction} id={node.id}>
      {node.children.map((child, i) => (
        <Fragment key={child.id}>
          {i > 0 && <ResizableHandle />}
          <ResizablePanel id={child.id} minSize="15%">
            <LayoutView node={child} />
          </ResizablePanel>
        </Fragment>
      ))}
    </ResizablePanelGroup>
  );
}
