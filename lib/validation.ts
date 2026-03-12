import {
  ALLOWED_MIME_TO_TYPE,
  MAX_FILE_SIZE,
  MAX_FILES_PER_BATCH,
} from "./constants";
import type { FileType } from "@/types/document";

export function getFileType(file: File): FileType | null {
  return (
    (ALLOWED_MIME_TO_TYPE[file.type as keyof typeof ALLOWED_MIME_TO_TYPE] as
      | FileType
      | undefined) ?? null
  );
}

export function validateFiles(files: File[]): {
  valid: File[];
  errors: string[];
} {
  const errors: string[] = [];
  const valid: File[] = [];

  if (files.length > MAX_FILES_PER_BATCH) {
    errors.push(`Maximum ${MAX_FILES_PER_BATCH} files per batch.`);
    return { valid: [], errors };
  }

  for (const file of files) {
    if (!getFileType(file)) {
      errors.push(
        `"${file.name}" is not a supported type. Allowed: PDF, JPG, PNG, WEBP, DOCX.`
      );
      continue;
    }
    if (file.size > MAX_FILE_SIZE) {
      errors.push(`"${file.name}" exceeds the 50 MB size limit.`);
      continue;
    }
    valid.push(file);
  }

  return { valid, errors };
}
