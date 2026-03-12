export const ALLOWED_MIME_TO_TYPE = {
  "application/pdf": "pdf",
  "image/jpeg": "image",
  "image/png": "image",
  "image/webp": "image",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
    "docx",
} as const;

export const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50 MB
export const MAX_FILES_PER_BATCH = 20;
export const SIGNED_URL_EXPIRY_SECONDS = 120; // 2 minutes
export const DEFAULT_EXPIRY_MINUTES = 15;

export const EXPIRY_OPTIONS = [
  { value: 5, label: "5 Minutes" },
  { value: 15, label: "15 Minutes" },
  { value: 60, label: "1 Hour" },
  { value: 1440, label: "24 Hours" },
] as const;

export const STORAGE_BUCKET = "documents";
