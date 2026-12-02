"use client";

import { InputGroup } from "@/components/ui/input-group";
import { cn } from "@/lib/utils";
import { nanoid } from "nanoid";
import { useCallback, useMemo, useState, type FormEventHandler } from "react";
import {
  LocalAttachmentsContext,
  LocalReferencedSourcesContext,
  useOptionalPromptInputController,
} from "./prompt-input-context";
import { convertBlobUrlToDataUrl } from "./prompt-input-helpers";
import type { PromptInputProps, ReferencedSourcesContext } from "./prompt-input-types";
import { usePromptInputAttachmentsState } from "./use-prompt-input-attachments";

export const PromptInput = ({
  className,
  accept,
  multiple,
  globalDrop,
  syncHiddenInput,
  maxFiles,
  maxFileSize,
  onError,
  onSubmit,
  children,
  ...props
}: PromptInputProps) => {
  const provider = useOptionalPromptInputController() ?? null;

  const { attachmentsContextValue, clearAttachments, files, formRef, handleChange, inputRef } =
    usePromptInputAttachmentsState({
      accept,
      globalDrop,
      maxFiles,
      maxFileSize,
      onError,
      syncHiddenInput,
    });

  const [referencedSources, setReferencedSources] = useState<ReferencedSourcesContext["sources"]>(
    [],
  );

  const clearReferencedSources = useCallback(() => setReferencedSources([]), []);

  const clear = useCallback(() => {
    clearAttachments();
    clearReferencedSources();
  }, [clearAttachments, clearReferencedSources]);

  const referencedSourcesContextValue = useMemo<ReferencedSourcesContext>(
    () => ({
      add: (incoming) => {
        const array = Array.isArray(incoming) ? incoming : [incoming];
        setReferencedSources((prev) => [
          ...prev,
          ...array.map((source) => ({ ...source, id: nanoid() })),
        ]);
      },
      clear: clearReferencedSources,
      remove: (id) => setReferencedSources((prev) => prev.filter((source) => source.id !== id)),
      sources: referencedSources,
    }),
    [clearReferencedSources, referencedSources],
  );

  const handleSubmit: FormEventHandler<HTMLFormElement> = useCallback(
    async (event) => {
      event.preventDefault();

      const form = event.currentTarget;
      const text = provider
        ? provider.textInput.value
        : (new FormData(form).get("message") as string) || "";

      // Reset form immediately after capturing text to avoid race condition
      // where user input during async blob conversion would be lost
      if (!provider) {
        form.reset();
      }

      try {
        // Convert blob URLs to data URLs asynchronously
        const convertedFiles = await Promise.all(
          files.map(async ({ id: _id, ...item }) => {
            if (item.url?.startsWith("blob:")) {
              const dataUrl = await convertBlobUrlToDataUrl(item.url);
              // If conversion failed, keep the original blob URL
              return {
                ...item,
                url: dataUrl ?? item.url,
              };
            }
            return item;
          }),
        );

        const result = onSubmit({ files: convertedFiles, text }, event);

        // Handle both sync and async onSubmit
        if (result instanceof Promise) {
          try {
            await result;
            clear();
            if (provider) {
              provider.textInput.clear();
            }
          } catch {
            // Don't clear on error - user may want to retry
          }
        } else {
          // Sync function completed without throwing, clear inputs
          clear();
          if (provider) {
            provider.textInput.clear();
          }
        }
      } catch {
        // Don't clear on error - user may want to retry
      }
    },
    [clear, files, onSubmit, provider],
  );

  const inner = (
    <>
      <input
        accept={accept}
        aria-label="Upload files"
        className="hidden"
        multiple={multiple}
        onChange={handleChange}
        ref={inputRef}
        title="Upload files"
        type="file"
      />
      <form className={cn("w-full", className)} onSubmit={handleSubmit} ref={formRef} {...props}>
        <InputGroup className="overflow-hidden">{children}</InputGroup>
      </form>
    </>
  );

  return (
    <LocalAttachmentsContext.Provider value={attachmentsContextValue}>
      <LocalReferencedSourcesContext.Provider value={referencedSourcesContextValue}>
        {inner}
      </LocalReferencedSourcesContext.Provider>
    </LocalAttachmentsContext.Provider>
  );
};
