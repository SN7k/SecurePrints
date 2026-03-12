"use client";

import { useRef } from "react";
import { FileUp, ArrowUpRight } from "lucide-react";

interface UploadZoneProps {
  onFiles: (files: File[]) => void;
  accept?: string;
  multiple?: boolean;
}

export function UploadZone({
  onFiles,
  accept = ".pdf,.jpg,.jpeg,.png,.webp,.docx",
  multiple = true,
}: UploadZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.length) {
      onFiles(Array.from(e.target.files));
      e.target.value = "";
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files.length) {
      onFiles(Array.from(e.dataTransfer.files));
    }
  };

  return (
    <div
      onClick={() => inputRef.current?.click()}
      onDrop={handleDrop}
      onDragOver={(e) => e.preventDefault()}
      className="group relative bg-white rounded-[28px] p-8 border border-black/[0.04] shadow-sm flex flex-col justify-between items-start transition-all hover:scale-[1.01] hover:shadow-xl active:scale-[0.98] cursor-pointer min-h-[220px] overflow-hidden select-none"
    >
      <div className="w-12 h-12 bg-blue-600 rounded-[14px] flex items-center justify-center text-white shadow-lg shadow-blue-200">
        <FileUp className="w-6 h-6" />
      </div>
      <div>
        <h3 className="text-xl font-bold tracking-tight">New Print Job</h3>
        <p className="text-[14px] text-[#8E8E93] font-medium mt-1">
          PDF, JPG, PNG, DOCX — up to 50 MB
        </p>
      </div>
      <input
        ref={inputRef}
        type="file"
        multiple={multiple}
        accept={accept}
        className="hidden"
        onChange={handleChange}
      />
      <div className="absolute top-4 right-4 bg-black/5 px-3 py-1 rounded-full text-[11px] font-bold flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
        Drop / Click <ArrowUpRight className="w-3 h-3" />
      </div>
      {/* decorative circle */}
      <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-blue-50 rounded-full opacity-40 pointer-events-none" />
    </div>
  );
}
