import type { Editor, Range } from "@tiptap/core";
import { ReactRenderer } from "@tiptap/react";
import type { SuggestionKeyDownProps, SuggestionOptions, SuggestionProps } from "@tiptap/suggestion";
import type { LucideIcon } from "lucide-react";
import { SuggestionList, type SuggestionListHandle } from "./suggestion-list";

export interface SuggestionItem {
  id: string;
  title: string;
  hint?: string;
  icon: LucideIcon;
  run: (editor: Editor, range: Range) => void;
}

type Props = SuggestionProps<SuggestionItem, SuggestionItem>;

/** Menú flotante compartido por wikilinks, citas y comandos slash. */
export const suggestionRenderer =
  (label: string): NonNullable<SuggestionOptions<SuggestionItem, SuggestionItem>["render"]> =>
  () => {
    let list: ReactRenderer<SuggestionListHandle> | undefined;
    let unmount: (() => void) | undefined;
    const propsFor = ({ items, command }: Props) => ({ items, command, label });
    return {
      onStart: (props: Props) => {
        list = new ReactRenderer(SuggestionList, { editor: props.editor, props: propsFor(props) });
        (list.element as HTMLElement).style.zIndex = "50";
        unmount = props.mount(list.element as HTMLElement);
      },
      onUpdate: (props: Props) => list?.updateProps(propsFor(props)),
      onKeyDown: ({ event }: SuggestionKeyDownProps) => list?.ref?.onKeyDown(event) ?? false,
      onExit: () => {
        unmount?.();
        list?.destroy();
      },
    };
  };
