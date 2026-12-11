import { useCallback, useRef, useState } from "react";
import { useAIConfig } from "@/components/providers/ai-config";
import { services } from "@/lib/services";
import type { AIAction, ChatMessage } from "@/lib/services/types";
import type { SearchHit } from "@/lib/types";

export interface Turn extends ChatMessage {
  id: string;
  sources: SearchHit[];
  error?: boolean;
}

export type AssistantStatus = "idle" | "submitted" | "streaming";

/** Estado de la conversación sobre la interfaz AIClient. */
export function useAssistant() {
  const config = useAIConfig();
  const [turns, setTurns] = useState<Turn[]>([]);
  const [status, setStatus] = useState<AssistantStatus>("idle");
  const controller = useRef<AbortController | null>(null);
  const history = useRef<Turn[]>([]);

  const update = (id: string, change: (turn: Turn) => Turn) =>
    setTurns((all) => (history.current = all.map((turn) => (turn.id === id ? change(turn) : turn))));

  const send = useCallback(
    async (prompt: string, action: AIAction = "ask", noteId?: string) => {
      controller.current?.abort();
      const abort = (controller.current = new AbortController());
      const user: Turn = { id: crypto.randomUUID(), role: "user", content: prompt, sources: [] };
      const reply: Turn = { id: crypto.randomUUID(), role: "assistant", content: "", sources: [] };
      const messages = [...history.current, user].map(({ role, content }) => ({ role, content }));
      setTurns((history.current = [...history.current, user, reply]));
      setStatus("submitted");
      try {
        for await (const event of services.ai.stream({ messages, action, noteId, config, signal: abort.signal })) {
          if (event.type === "sources") update(reply.id, (turn) => ({ ...turn, sources: event.sources }));
          else {
            setStatus("streaming");
            update(reply.id, (turn) => ({ ...turn, content: turn.content + event.delta }));
          }
        }
      } catch {
        if (!abort.signal.aborted) update(reply.id, (turn) => ({ ...turn, error: true }));
      } finally {
        if (controller.current === abort) setStatus("idle");
      }
    },
    [config],
  );

  const stop = () => {
    controller.current?.abort();
    setStatus("idle");
  };

  const reset = () => {
    stop();
    setTurns((history.current = []));
  };

  return { turns, status, send, stop, reset };
}
