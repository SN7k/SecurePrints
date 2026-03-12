export type BatchStatus = "active" | "expired" | "deleted" | "printed";

export interface Batch {
  id: string;
  user_id: string | null;
  secure_token: string;
  expires_at: string | null;
  auto_delete_on_print: boolean;
  created_at: string;
  is_deleted: boolean;
  deleted_at: string | null;
}

export interface BatchWithDocuments extends Batch {
  documents: import("./document").Document[];
}
