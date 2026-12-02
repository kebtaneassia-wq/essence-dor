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

  useEffect(() => {
    if (!controller) {
      return;
    }
    controller.__registerFileInput(inputRef, () => inputRef.current?.click());
  }, [controller]);

  useEffect(() => {
    if (syncHiddenInput && inputRef.current && files.length === 0) {
      inputRef.current.value = "";
    }
  }, [files, syncHiddenInput]);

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
