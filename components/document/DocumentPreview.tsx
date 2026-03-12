"use client";

import { useEffect, useRef } from "react";
import { Modal } from "@/components/ui/Modal";
import type { FileWithMeta } from "@/types/document";

interface DocumentPreviewProps {
  file: FileWithMeta | null;
  onClose: () => void;
}

export function DocumentPreview({ file, onClose }: DocumentPreviewProps) {
  const pdfContainerRef = useRef<HTMLDivElement>(null);
  const docxContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!file) return;

    if (file.type === "pdf") {
      renderPdf(file.previewUrl, pdfContainerRef.current);
    } else if (file.type === "docx") {
      renderDocx(file.file, docxContainerRef.current);
    }
  }, [file]);

  return (
    <Modal
      open={!!file}
      onClose={onClose}
      title={file?.name ?? "Preview"}
    >
      <style>{`
        [data-pdf-preview]::-webkit-scrollbar {
          width: 6px;
        }
        [data-pdf-preview]::-webkit-scrollbar-track {
          background: transparent;
        }
        [data-pdf-preview]::-webkit-scrollbar-thumb {
          background: rgb(0 0 0);
          border-radius: 3px;
        }
        [data-pdf-preview]::-webkit-scrollbar-thumb:hover {
          background: rgb(50 50 50);
        }
        .dark [data-pdf-preview]::-webkit-scrollbar-thumb {
          background: rgb(0 0 0);
        }
        .dark [data-pdf-preview]::-webkit-scrollbar-thumb:hover {
          background: rgb(50 50 50);
        }
      `}</style>
      {file?.type === "image" && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={file.previewUrl}
          alt={file.name}
          className="max-h-[75vh] object-contain w-full rounded-xl"
          draggable={false}
        />
      )}
      {file?.type === "pdf" && (
        <div
          ref={pdfContainerRef}
          data-pdf-preview
          className="w-full max-h-[75vh] overflow-y-auto rounded-xl border border-black/5 dark:border-white/10"
          style={{
            scrollbarWidth: "thin",
            scrollbarColor: "rgb(0 0 0) transparent",
          }}
        />
      )}
      {file?.type === "docx" && (
        <div
          ref={docxContainerRef}
          className="max-h-[75vh] overflow-y-auto rounded-xl border border-black/5 dark:border-white/10 dark:bg-white/5 p-2 text-sm"
        />
      )}
    </Modal>
  );
}

async function renderPdf(url: string, container: HTMLDivElement | null) {
  if (!container) return;
  try {
    const pdfjsLib = await import("pdfjs-dist");
    pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
      "pdfjs-dist/build/pdf.worker.mjs",
      import.meta.url
    ).toString();
    const pdf = await pdfjsLib.getDocument(url).promise;
    const totalPages = pdf.numPages;

    // Render all pages stacked in a single scrollable container
    container.innerHTML = "";
    for (let i = 1; i <= totalPages; i++) {
      const page = await pdf.getPage(i);
      const viewport = page.getViewport({ scale: 1.2 });
      const c = document.createElement("canvas");
      c.width = viewport.width;
      c.height = viewport.height;
      c.className = "w-full";
      const ctx = c.getContext("2d")!;
      await page.render({ canvasContext: ctx, viewport }).promise;
      container.appendChild(c);
    }
  } catch {
    // silently fail — preview is best-effort
  }
}

async function renderDocx(file: File, container: HTMLDivElement | null) {
  if (!container) return;
  try {
    const { renderAsync } = await import("docx-preview");
    await renderAsync(file, container, undefined, {
      className: "docx-preview",
    });
  } catch {
    // silently fail
  }
}
