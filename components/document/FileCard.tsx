"use client";

import { Eye, FileText, FileImage, Trash2, X } from "lucide-react";
import { CopyCounter } from "./CopyCounter";
import type { FileWithMeta } from "@/types/document";

interface FileCardProps {
  file: FileWithMeta;
  confirmDelete: boolean;
  onCopiesChange: (delta: number) => void;
  onRemove: () => void;
  onDeleteClick: () => void;
  onCancelDelete: () => void;
  onPreview: () => void;
}

const iconMap = {
  pdf: FileText,
  image: FileImage,
  docx: FileText,
};

export function FileCard({
  file,
  confirmDelete,
  onCopiesChange,
  onRemove,
  onDeleteClick,
  onCancelDelete,
  onPreview,
}: FileCardProps) {
  const Icon = iconMap[file.type];

  return (
    <div className="p-4 flex items-center gap-4 group">
      <div className="w-11 h-11 bg-[#F2F2F7] dark:bg-white/10 rounded-[10px] flex items-center justify-center text-blue-600 flex-shrink-0">
        <Icon className="w-6 h-6" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[15px] font-bold truncate">{file.name}</p>
        <p className="text-[11px] text-[#8E8E93] font-medium">
          {(file.size / 1024 / 1024).toFixed(2)} MB •{" "}
          {file.type.toUpperCase()}
        </p>
      </div>
      <button
        onClick={onPreview}
        aria-label="Preview"
        className="w-8 h-8 text-black/20 dark:text-white/30 hover:text-blue-600 transition-colors flex items-center justify-center"
      >
        <Eye className="w-4 h-4" />
      </button>
      <CopyCounter value={file.copies} onChange={onCopiesChange} />
      {confirmDelete ? (
        <div className="flex items-center gap-1 flex-shrink-0">
          <button
            onClick={onRemove}
            aria-label="Confirm remove file"
            className="h-8 px-3 rounded-full text-[11px] font-bold text-red-500 hover:bg-red-500/10 transition-colors"
          >
            Sure?
          </button>
          <button
            onClick={onCancelDelete}
            aria-label="Cancel remove file"
            className="w-8 h-8 rounded-full flex items-center justify-center text-black/20 dark:text-white/30 hover:bg-black/5 dark:hover:bg-white/5 transition-all active:scale-90"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <button
          onClick={onDeleteClick}
          aria-label="Remove file"
          className="w-8 h-8 text-red-200 hover:text-red-500 transition-colors flex items-center justify-center"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
