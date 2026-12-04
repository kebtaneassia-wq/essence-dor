import { createOpenAI } from "@ai-sdk/openai";
import { streamText, type ModelMessage } from "ai";

// Server-only boundary: the API key is read from process.env by the /api/chat
// handler and passed in as an argument, so it never reaches a client bundle.
export function createChatCall(
  request: Request,
  config: { baseURL: string; apiKey: string; model: string },
  messages: ModelMessage[],
  instructions?: string,
) {
  const provider = createOpenAI({
    // A deployment-set base URL may carry a trailing slash, which the SDK would
    // double up against its own "/chat/completions" path.
    baseURL: config.baseURL.replace(/\/+$/, ""),
    apiKey: config.apiKey,
  });

  const result = streamText({
    model: provider.chat(config.model),
    // Omitting the key entirely (rather than sending system: "") keeps the
    // provider default persona for calls that only need raw conversation.
    ...(instructions ? { system: instructions } : {}),
    messages,
    // Ties the upstream completion to the incoming HTTP request: a closed tab
    // stops token spend instead of running to completion.
    abortSignal: request.signal,
  });

  // Returns the SSE "UI message stream" contract the client useChat transport
  // parses — status/finish/error parts included, so a plain JSON response here
  // would silently break every consumer.
  return result.toUIMessageStreamResponse();
}
