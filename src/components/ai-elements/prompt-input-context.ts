"use client";

import { createContext, useContext } from "react";
import type {
  AttachmentsContext,
  PromptInputControllerProps,
  ReferencedSourcesContext,
} from "./prompt-input-types";

// Contexts live in their own module so provider, root form and leaf controls share them without
// circular imports. Four contexts instead of one: a controller bridge (text + upload), provider
// attachments, and two instance-local ones — the split lets an optional global provider coexist
// with self-managed state.
export const PromptInputControllerContext = createContext<PromptInputControllerProps | null>(null);
export const ProviderAttachmentsContext = createContext<AttachmentsContext | null>(null);
export const LocalAttachmentsContext = createContext<AttachmentsContext | null>(null);
export const LocalReferencedSourcesContext = createContext<ReferencedSourcesContext | null>(null);

export const usePromptInputController = () => {
  const ctx = useContext(PromptInputControllerContext);
  if (!ctx) {
    throw new Error(
      "Wrap your component inside <PromptInputProvider> to use usePromptInputController().",
    );
  }
  return ctx;
};

// Null-tolerant read: <PromptInput> itself must render without a provider, and uses this to
// decide between controlled (provider) and self-managed state.
export const useOptionalPromptInputController = () => useContext(PromptInputControllerContext);

export const useProviderAttachments = () => {
  const ctx = useContext(ProviderAttachmentsContext);
  if (!ctx) {
    throw new Error(
      "Wrap your component inside <PromptInputProvider> to use useProviderAttachments().",
    );
  }
  return ctx;
};

export const useOptionalProviderAttachments = () => useContext(ProviderAttachmentsContext);

// Local-first: the <PromptInput> context applies accept/size/maxFiles validation, so it must win
// over the raw provider list; the fallback keeps attachment UI outside a form working.
export const usePromptInputAttachments = () => {
  // Prefer local context (inside PromptInput) as it has validation, fall back to provider
  const provider = useOptionalProviderAttachments();
  const local = useContext(LocalAttachmentsContext);
  const context = local ?? provider;
  if (!context) {
    throw new Error(
      "usePromptInputAttachments must be used within a PromptInput or PromptInputProvider",
    );
  }
  return context;
};

export const usePromptInputReferencedSources = () => {
  const ctx = useContext(LocalReferencedSourcesContext);
  if (!ctx) {
    throw new Error(
      "usePromptInputReferencedSources must be used within a LocalReferencedSourcesContext.Provider",
    );
  }
  return ctx;
};
