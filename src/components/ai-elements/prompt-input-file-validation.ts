"use client";

// Pure validation helpers shared by every attachment entry point (file dialog, paste, drop) so
// all of them reject the same way and report one error code.

type PromptInputFileError = (err: {
  code: "max_files" | "max_file_size" | "accept";
  message: string;
}) => void;

// Mirrors the browser's `accept` semantics: MIME wildcard (`image/*`), exact type, or extension
// shorthand such as ".pdf". Empty accept means "anything".
export const matchesAccept = (file: File, accept?: string) => {
  if (!accept || accept.trim() === "") {
    return true;
  }

  const patterns = accept
    .split(",")
    .map((pattern) => pattern.trim())
    .filter(Boolean);

  return patterns.some((pattern) => {
    if (pattern.endsWith("/*")) {
      // Slice off the "*" only, so "image/*" becomes the prefix "image/" to test against.
      return file.type.startsWith(pattern.slice(0, -1));
    }
    return file.type === pattern;
  });
};

// Per-file size gate; maxFiles is a separate count cap applied by the caller, since remaining
// capacity depends on attachments already added.
export const withinSize = (file: File, maxFileSize?: number) =>
  maxFileSize ? file.size <= maxFileSize : true;

// Returns surviving files, or `null` when nothing passed. Callers treat null as "abort this batch
// and report", so an empty array never reaches them.
export const filterValidFiles = ({
  accept,
  fileList,
  maxFileSize,
  onError,
}: {
  accept?: string | undefined;
  fileList: File[] | FileList;
  maxFileSize?: number | undefined;
  onError?: PromptInputFileError | undefined;
}) => {
  const incoming = [...fileList];
  const accepted = incoming.filter((file) => matchesAccept(file, accept));

  if (incoming.length && accepted.length === 0) {
    onError?.({
      code: "accept",
      message: "No files match the accepted types.",
    });
    return null;
  }

  const sized = accepted.filter((file) => withinSize(file, maxFileSize));
  if (accepted.length > 0 && sized.length === 0) {
    onError?.({
      code: "max_file_size",
      message: "All files exceed the maximum size.",
    });
    return null;
  }

  return sized;
};
