import { NodeViewWrapper, type ReactNodeViewProps } from "@tiptap/react";
import { useState } from "react";
import { Button, Input } from "ues-ui";

export function ImageView({node, editor, updateAttributes}: ReactNodeViewProps) {
  const [approved, setApproved] = useState("");
  const source = String(node.attrs.src ?? "");
  const alt = String(node.attrs.alt || "Imagen de la nota");
  const valid = /^https?:\/\//i.test(source);
  if (!source && editor.isEditable) return <NodeViewWrapper contentEditable={false}>
    <form className="flex items-center gap-2" onSubmit={(event) => {
      event.preventDefault();
      const fields = new FormData(event.currentTarget);
      updateAttributes({src: String(fields.get("url")), alt: String(fields.get("description"))});
    }}>
      <Input required name="url" type="url" pattern="https?://.+" placeholder="https://…" aria-label="Dirección de la imagen" />
      <Input name="description" placeholder="Descripción" aria-label="Descripción de la imagen" />
      <Button type="submit">Insertar</Button>
    </form>
  </NodeViewWrapper>;
  return <NodeViewWrapper contentEditable={false}>
    {!valid ? <span role="alert">La imagen requiere una dirección HTTP o HTTPS.</span>
      : approved === source
        // eslint-disable-next-line @next/next/no-img-element -- La imagen externa se solicita al pulsar el botón.
        ? <img src={source} alt={alt} referrerPolicy="no-referrer" />
        : <Button variant="outline" onClick={() => setApproved(source)}>Cargar imagen externa · {alt}</Button>}
  </NodeViewWrapper>;
}
