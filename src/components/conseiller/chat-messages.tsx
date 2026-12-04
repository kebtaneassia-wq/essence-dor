"use client";

import { Message, MessageContent, MessageResponse } from "@/components/ai-elements/message";
import { Shimmer } from "@/components/ai-elements/shimmer";
import { ParfumCard } from "@/components/ParfumCard";
import { parfumsDansMessage } from "@/lib/chat-parfums";
import type { ChatStatus, UIMessage } from "ai";
import { ChatSuggestions } from "./chat-suggestions";

// Assistant parts can interleave text with tool chunks, so only text parts feed the name
// lookup.
function messageText(message: UIMessage): string {
  return message.parts
    .filter((part) => part.type === "text")
    .map((part) => part.text)
    .join("\n");
}

function ChatMessage({ message }: { message: UIMessage }) {
  // Catalog names are resolved from the prose here (browser-safe helper), never on
  // the server, so saved transcripts from before cards existed also render bottles.
  const recommandations =
    message.role === "assistant" ? parfumsDansMessage(messageText(message)) : [];

  return (
    <Message from={message.role}>
      <MessageContent className="group-[.is-user]:bg-primary group-[.is-user]:text-primary-foreground">
        {message.parts.map((part, index) =>
          part.type === "text" ? <MessageResponse key={index}>{part.text}</MessageResponse> : null,
        )}
      </MessageContent>
      {/* Cards sit outside the bubble: the compact shared card keeps the same detail
          dialog as collection and quiz results while prose stays readable. */}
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
      {/* Suggestions only seed an empty thread; once a message exists they would
          duplicate the composer and stay visible after the first turn. */}
      {messages.length === 0 && <ChatSuggestions busy={busy} mode={mode} onSelect={onSend} />}
      {messages.map((message) => (
        <ChatMessage key={message.id} message={message} />
      ))}
      {status === "submitted" && <Shimmer>Ambre réfléchit…</Shimmer>}
      {error && <p className="text-sm text-destructive">{error}</p>}
    </>
  );
}
