export type FileType = "pdf" | "image" | "docx";

export interface Document {
  id: string;
  batch_id: string;
  user_id: string | null;
  original_name: string;
  file_path: string;
  file_type: FileType;
  file_size: number;
  copies: number;
  print_count: number;
  created_at: string;
  is_deleted: boolean;
  deleted_at: string | null;
}

/** In-browser representation (before upload) */
export interface FileWithMeta {
  id: string;
  file: File;
  name: string;
  size: number;
  type: FileType;
  copies: number;
  previewUrl: string;
}
