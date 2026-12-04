"use client";

import {
  PromptInput,
  PromptInputBody,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
} from "@/components/ai-elements/prompt-input";
import type { ChatStatus } from "ai";
import { useState } from "react";

export function ChatComposer({
  busy,
  onSubmit,
  onStop,
  status,
}: {
  busy: boolean;
  onSubmit: (text: string) => void;
  onStop: () => void;
  status: ChatStatus;
}) {
  // Local draft state lives here (not in useChat) so switching threads discards the
  // unsubmitted text while the persisted conversation stays untouched.
  const [input, setInput] = useState("");

  return (
    <div className="p-3">
      <PromptInput
        onSubmit={(message) => {
          const text = message.text?.trim();
          if (!text || busy) return;
          onSubmit(text);
          setInput("");
        }}
      >
        <PromptInputBody>
          <PromptInputTextarea
            autoFocus
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Ex : je cherche un parfum boisé pour l'hiver…"
          />
        </PromptInputBody>
        <PromptInputFooter className="justify-end">
          {/* Submit doubles as the stop control while streaming, hence !busy keeps it enabled. */}
          <PromptInputSubmit status={status} onStop={onStop} disabled={!input.trim() && !busy} />
        </PromptInputFooter>
      </PromptInput>
    </div>
  );
}
