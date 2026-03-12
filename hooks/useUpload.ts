"use client";

import { useState } from "react";
import { validateFiles, getFileType } from "@/lib/validation";
import type { FileWithMeta } from "@/types/document";

export function useUpload() {
  const [files, setFiles] = useState<FileWithMeta[]>([]);
  const [error, setError] = useState("");

  const addFiles = (raw: File[]) => {
    const { valid, errors } = validateFiles(raw);
    if (errors.length) {
      setError(errors[0]);
      return;
    }
    const withMeta: FileWithMeta[] = valid.map((f) => ({
      id: crypto.randomUUID(),
      file: f,
      name: f.name,
      size: f.size,
      type: getFileType(f)!,
      copies: 1,
      previewUrl: URL.createObjectURL(f),
    }));
    setFiles((prev) => [...prev, ...withMeta]);
    setError("");
  };

  const updateCopies = (id: string, delta: number) =>
    setFiles((prev) =>
      prev.map((f) =>
        f.id === id
          ? { ...f, copies: Math.max(1, Math.min(99, f.copies + delta)) }
          : f
      )
    );

  const removeFile = (id: string) =>
    setFiles((prev) => {
      const target = prev.find((f) => f.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((f) => f.id !== id);
    });

  const clearFiles = () => {
    files.forEach((f) => URL.revokeObjectURL(f.previewUrl));
    setFiles([]);
  };

  return { files, error, setError, addFiles, updateCopies, removeFile, clearFiles };
}
