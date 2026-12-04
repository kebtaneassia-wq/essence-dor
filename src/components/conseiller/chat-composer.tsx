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
          <PromptInputSubmit status={status} onStop={onStop} disabled={!input.trim() && !busy} />
        </PromptInputFooter>
      </PromptInput>
    </div>
  );
}
