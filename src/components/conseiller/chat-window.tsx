"use client";

import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import { DefaultChatTransport, type UIMessage } from "ai";
import { useChat } from "@ai-sdk/react";
import { useCallback, useEffect, useState } from "react";
import { updateThread } from "@/lib/threads";
import { ChatComposer } from "./chat-composer";
import { chatErrorMessage } from "./chat-error";
import { ChatMessages } from "./chat-messages";

export function ChatWindow({
  initial,
  mode,
  onSaved,
  threadId,
}: {
  initial: UIMessage[];
  mode?: "creation" | undefined;
  onSaved: () => void;
  threadId: string;
}) {
  const [error, setError] = useState<string | null>(null);
  // `initial` is only read on mount: the route keys this component by threadId so a
  // thread switch remounts and rebinds useChat instead of diffing stale messages.
  const { messages, sendMessage, status, stop } = useChat({
    id: threadId,
    messages: initial,
    // threadId/mode travel in the request body so the adviser server sees the same
    // creation intent that the validated search params carry.
    transport: new DefaultChatTransport({ api: "/api/chat", body: { threadId, mode } }),
    onError: (event) => setError(chatErrorMessage(event.message)),
  });

  // Persist only after streaming settles so partial responses do not repeatedly
  // rewrite the conversation stored in the browser.
  useEffect(() => {
    if (status === "ready" && messages.length) {
      updateThread(threadId, messages);
      onSaved();
    }
  }, [status, messages, threadId, onSaved]);

  const handleSubmit = useCallback(
    (text: string) => {
      setError(null);
      void sendMessage({ text });
    },
    [sendMessage],
  );

  return (
    <div className="flex h-[75vh] flex-col border border-border bg-card">
      <div className="border-b border-border px-5 py-3">
        <p className="font-display text-xl text-gold">Ambre · conseillère parfum</p>
      </div>
      <Conversation className="flex-1">
        <ConversationContent>
          <ChatMessages
            error={error}
            messages={messages}
            mode={mode}
            onSend={handleSubmit}
            status={status}
          />
        </ConversationContent>
        <ConversationScrollButton />
      </Conversation>
      <ChatComposer
        busy={status === "submitted" || status === "streaming"}
        onSubmit={handleSubmit}
        onStop={stop}
        status={status}
      />
    </div>
  );
}
