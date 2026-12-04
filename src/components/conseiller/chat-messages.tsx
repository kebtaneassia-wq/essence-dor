"use client";

import { Message, MessageContent, MessageResponse } from "@/components/ai-elements/message";
import { Shimmer } from "@/components/ai-elements/shimmer";
import { ParfumCard } from "@/components/ParfumCard";
import { parfumsDansMessage } from "@/lib/chat-parfums";
import type { ChatStatus, UIMessage } from "ai";
import { ChatSuggestions } from "./chat-suggestions";

function messageText(message: UIMessage): string {
  return message.parts
    .filter((part) => part.type === "text")
    .map((part) => part.text)
    .join("\n");
}

function ChatMessage({ message }: { message: UIMessage }) {
  const recommandations =
    message.role === "assistant" ? parfumsDansMessage(messageText(message)) : [];

  return (
    <Message from={message.role}>
      <MessageContent className="group-[.is-user]:bg-primary group-[.is-user]:text-primary-foreground">
        {message.parts.map((part, index) =>
          part.type === "text" ? <MessageResponse key={index}>{part.text}</MessageResponse> : null,
        )}
      </MessageContent>
      {recommandations.length > 0 && (
        <div
          className="grid w-full min-w-0 grid-cols-1 gap-3 sm:grid-cols-2"
          aria-label="Parfums proposés par Ambre"
        >
          {recommandations.map((parfum) => (
            <ParfumCard key={parfum.id} p={parfum} compact />
          ))}
        </div>
      )}
    </Message>
  );
}

export function ChatMessages({
  error,
  messages,
  mode,
  onSend,
  status,
}: {
  error: string | null;
  messages: UIMessage[];
  mode?: "creation" | undefined;
  onSend: (text: string) => void;
  status: ChatStatus;
}) {
  const busy = status === "submitted" || status === "streaming";

  return (
    <>
      {messages.length === 0 && <ChatSuggestions busy={busy} mode={mode} onSelect={onSend} />}
      {messages.map((message) => (
        <ChatMessage key={message.id} message={message} />
      ))}
      {status === "submitted" && <Shimmer>Ambre réfléchit…</Shimmer>}
      {error && <p className="text-sm text-destructive">{error}</p>}
    </>
  );
}
