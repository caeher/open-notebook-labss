import { NodeViewWrapper, type ReactNodeViewProps } from "@tiptap/react";
import { useState } from "react";
import { Button } from "ues-ui";

export function ImageView({node}: ReactNodeViewProps) {
  const [approved, setApproved] = useState("");
  const source = String(node.attrs.src ?? "");
  const alt = String(node.attrs.alt || "Imagen de la nota");
  const valid = /^https?:\/\//i.test(source);
  return <NodeViewWrapper contentEditable={false}>
    {!valid ? <span role="alert">La imagen requiere una dirección HTTP o HTTPS.</span>
      : approved === source
        // eslint-disable-next-line @next/next/no-img-element -- La imagen externa se solicita al pulsar el botón.
        ? <img src={source} alt={alt} referrerPolicy="no-referrer" />
        : <Button variant="outline" onClick={() => setApproved(source)}>Cargar imagen externa · {alt}</Button>}
  </NodeViewWrapper>;
}
