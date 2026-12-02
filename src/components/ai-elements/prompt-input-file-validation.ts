"use client";

type PromptInputFileError = (err: {
  code: "max_files" | "max_file_size" | "accept";
  message: string;
}) => void;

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
      return file.type.startsWith(pattern.slice(0, -1));
    }
    return file.type === pattern;
  });
};

export const withinSize = (file: File, maxFileSize?: number) =>
  maxFileSize ? file.size <= maxFileSize : true;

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
