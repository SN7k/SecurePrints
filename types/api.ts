import type { Batch } from "./batch";
import type { Document, FileType } from "./document";

export interface ApiError {
  error: string;
}

export interface CreateBatchResponse {
  batchId: string;
  token: string;
  expiresAt: string | null;
}

export interface BatchDetailsResponse {
  batch: Batch;
  documents: Array<{
    id: string;
    original_name: string;
    file_type: FileType;
    copies: number;
  }>;
}

export interface HistoryItem {
  id: string;
  batch_id: string;
  secure_token: string;
  expires_at: string | null;
  auto_delete_on_print: boolean;
  created_at: string;
  is_deleted: boolean;
  doc_count: number;
  doc_names: string[];
}

export interface PreviewResponse {
  signedUrl: string;
}
