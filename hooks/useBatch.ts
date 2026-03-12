"use client";

import { useState } from "react";
import type { CreateBatchResponse } from "@/types/api";

interface CreateBatchOptions {
  files: Array<{ file: File; copies: number }>;
  expiresInMinutes?: number;
  autoDeleteOnPrint?: boolean;
}

export function useBatch() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const createBatch = async ({
    files,
    expiresInMinutes,
    autoDeleteOnPrint = false,
  }: CreateBatchOptions): Promise<CreateBatchResponse | null> => {
    setIsLoading(true);
    setError("");
    try {
      const formData = new FormData();
      files.forEach(({ file, copies }) => {
        formData.append("files", file);
        formData.append("copies", String(copies));
      });
      if (expiresInMinutes !== undefined) {
        formData.append("expiresInMinutes", String(expiresInMinutes));
      }
      formData.append("autoDeleteOnPrint", String(autoDeleteOnPrint));

      const res = await fetch("/api/batches", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to create batch");
      return data as CreateBatchResponse;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  const deleteBatch = async (batchId: string): Promise<boolean> => {
    const res = await fetch(`/api/batches/${batchId}`, { method: "DELETE" });
    return res.ok;
  };

  return { createBatch, deleteBatch, isLoading, error };
}
