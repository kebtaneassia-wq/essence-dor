"use client";

import type { FileUIPart } from "ai";
import { nanoid } from "nanoid";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type ChangeEventHandler,
} from "react";
import { useOptionalPromptInputController } from "./prompt-input-context";
import { filterValidFiles } from "./prompt-input-file-validation";
import type { AttachmentsContext } from "./prompt-input-types";

type PromptInputError = (err: {
  code: "max_files" | "max_file_size" | "accept";
  message: string;
}) => void;

type UsePromptInputAttachmentsOptions = {
  accept?: string | undefined;
  globalDrop?: boolean | undefined;
  maxFiles?: number | undefined;
  maxFileSize?: number | undefined;
  onError?: PromptInputError | undefined;
  syncHiddenInput?: boolean | undefined;
};

// Attachment state machine for <PromptInput>. Owns the dual source of truth: local `items`
// when no PromptInputProvider is present, otherwise the provider's list (this hook then only
// adds validation on top). Also owns every upload entry point except paste.
export const usePromptInputAttachmentsState = ({
  accept,
  globalDrop,
  maxFiles,
  maxFileSize,
  onError,
  syncHiddenInput,
}: UsePromptInputAttachmentsOptions) => {
  const controller = useOptionalPromptInputController() ?? null;

  const inputRef = useRef<HTMLInputElement | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);

  const [items, setItems] = useState<(FileUIPart & { id: string })[]>([]);
  const files = controller ? controller.attachments.files : items;
  // Ref mirror so the unmount cleanup sees the latest list without re-running per change.
  const filesRef = useRef(files);

  useEffect(() => {
    filesRef.current = files;
  }, [files]);

  const openFileDialogLocal = useCallback(() => {
    inputRef.current?.click();
  }, []);

  const filterFiles = useCallback(
    (fileList: File[] | FileList) => filterValidFiles({ accept, fileList, maxFileSize, onError }),
    [accept, maxFileSize, onError],
  );

  // Local path: capacity is computed inside the updater so it stays correct when several batches
  // land in one tick. Blob URLs are minted here and revoked in remove/clear.
  const addLocal = useCallback(
    (fileList: File[] | FileList) => {
      const sized = filterFiles(fileList);
      if (!sized) {
        return;
      }

      setItems((prev) => {
        const capacity =
          typeof maxFiles === "number" ? Math.max(0, maxFiles - prev.length) : undefined;
        const capped = typeof capacity === "number" ? sized.slice(0, capacity) : sized;

        if (typeof capacity === "number" && sized.length > capacity) {
          onError?.({
            code: "max_files",
            message: "Too many files. Some were not added.",
          });
        }

        const next: (FileUIPart & { id: string })[] = [];
        for (const file of capped) {
          next.push({
            filename: file.name,
            id: nanoid(),
            mediaType: file.type,
            type: "file",
            url: URL.createObjectURL(file),
          });
        }

        return [...prev, ...next];
      });
    },
    [filterFiles, maxFiles, onError],
  );

  // Provider path: the provider mints object URLs, so this hook cannot cap inside a state updater
  // and uses the rendered `files.length`. Validation is duplicated on purpose — the provider's own
  // `add` is unconstrained.
  const addWithProviderValidation = useCallback(
    (fileList: File[] | FileList) => {
      const sized = filterFiles(fileList);
      if (!sized) {
        return;
      }

      const capacity =
        typeof maxFiles === "number" ? Math.max(0, maxFiles - files.length) : undefined;
      const capped = typeof capacity === "number" ? sized.slice(0, capacity) : sized;

      if (typeof capacity === "number" && sized.length > capacity) {
        onError?.({
          code: "max_files",
          message: "Too many files. Some were not added.",
        });
      }

      if (capped.length > 0) {
        controller?.attachments.add(capped);
      }
    },
    [controller, files.length, filterFiles, maxFiles, onError],
  );

  const removeLocal = useCallback(
    (id: string) =>
      setItems((prev) => {
        const found = prev.find((file) => file.id === id);
        if (found?.url) {
          URL.revokeObjectURL(found.url);
        }
        return prev.filter((file) => file.id !== id);
      }),
    [],
  );

  const clearAttachments = useCallback(
    () =>
      controller
        ? controller.attachments.clear()
        : setItems((prev) => {
            for (const file of prev) {
              if (file.url) {
                URL.revokeObjectURL(file.url);
              }
            }
            return [];
          }),
    [controller],
  );

  const add = controller ? addWithProviderValidation : addLocal;
  const remove = controller ? controller.attachments.remove : removeLocal;
  const openFileDialog = controller ? controller.attachments.openFileDialog : openFileDialogLocal;

  // Register this instance's hidden input + open handler with the provider, so a global
  // openFileDialog() triggers the picker rendered by this form.
  useEffect(() => {
    if (!controller) {
      return;
    }
    controller.__registerFileInput(inputRef, () => inputRef.current?.click());
  }, [controller]);

  // A file input's value cannot be reset from React state; clear it once the list empties so
  // native form posts do not submit stale picked files.
  useEffect(() => {
    if (syncHiddenInput && inputRef.current && files.length === 0) {
      inputRef.current.value = "";
    }
  }, [files, syncHiddenInput]);

  // Scoped drop handling (default): listeners on the form only. preventDefault on dragover is
  // required or the browser navigates to the dropped file instead of firing our drop handler.
  useEffect(() => {
    const form = formRef.current;
    if (!form || globalDrop) {
      return;
    }

    const onDragOver = (event: DragEvent) => {
      if (event.dataTransfer?.types?.includes("Files")) {
        event.preventDefault();
      }
    };
    const onDrop = (event: DragEvent) => {
      if (event.dataTransfer?.types?.includes("Files")) {
        event.preventDefault();
      }
      if (event.dataTransfer?.files && event.dataTransfer.files.length > 0) {
        add(event.dataTransfer.files);
      }
    };

    form.addEventListener("dragover", onDragOver);
    form.addEventListener("drop", onDrop);

    return () => {
      form.removeEventListener("dragover", onDragOver);
      form.removeEventListener("drop", onDrop);
    };
  }, [add, globalDrop]);

  // Opt-in document-wide drop (globalDrop). Mutually exclusive with the form-scoped effect above,
  // so a drop can never be added twice.
  useEffect(() => {
    if (!globalDrop) {
      return;
    }

    const onDragOver = (event: DragEvent) => {
      if (event.dataTransfer?.types?.includes("Files")) {
        event.preventDefault();
      }
    };
    const onDrop = (event: DragEvent) => {
      if (event.dataTransfer?.types?.includes("Files")) {
        event.preventDefault();
      }
      if (event.dataTransfer?.files && event.dataTransfer.files.length > 0) {
        add(event.dataTransfer.files);
      }
    };

    document.addEventListener("dragover", onDragOver);
    document.addEventListener("drop", onDrop);

    return () => {
      document.removeEventListener("dragover", onDragOver);
      document.removeEventListener("drop", onDrop);
    };
  }, [add, globalDrop]);

  // Unmount-only cleanup, local files only: under a provider the blob URLs outlive this form and
  // PromptInputProvider revokes them.
  useEffect(
    () => () => {
      if (!controller) {
        for (const file of filesRef.current) {
          if (file.url) {
            URL.revokeObjectURL(file.url);
          }
        }
      }
    },
    [controller],
  );

  const handleChange: ChangeEventHandler<HTMLInputElement> = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      if (event.currentTarget.files) {
        add(event.currentTarget.files);
      }
      // Reset input value to allow selecting files that were previously removed
      event.currentTarget.value = "";
    },
    [add],
  );

  const attachmentsContextValue = useMemo<AttachmentsContext>(
    () => ({
      add,
      clear: clearAttachments,
      fileInputRef: inputRef,
      files: files.map((item) => ({ ...item, id: item.id })),
      openFileDialog,
      remove,
    }),
    [add, clearAttachments, files, openFileDialog, remove],
  );

  return {
    attachmentsContextValue,
    clearAttachments,
    files,
    formRef,
    handleChange,
    inputRef,
  };
};
