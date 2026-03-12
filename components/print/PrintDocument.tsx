"use client";

import { useEffect, useRef } from "react";
import type { FileType } from "@/types/document";

interface PrintDocumentProps {
  docId: string;
  name: string;
  fileType: FileType;
  copies: number;
  token: string;
  watermarkText?: string;
  onReady?: (docId: string) => void;
}

export function PrintDocument({
  docId,
  name,
  fileType,
  copies,
  token,
  watermarkText,
  onReady,
}: PrintDocumentProps) {
  const previewPdfRef = useRef<HTMLDivElement>(null);
  const printPdfRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const docxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;

    // Fetch short-lived signed URL from server, then render
    fetch(`/api/batches/${token}/preview/${docId}`)
      .then((r) => r.json())
      .then(async ({ signedUrl }: { signedUrl: string }) => {
        if (cancelled) return;

        if (fileType === "pdf") {
          // Render preview version
          await renderPdf(signedUrl, previewPdfRef.current);
          // Also render print version
          await renderPdf(signedUrl, printPdfRef.current);
          if (!cancelled) onReady?.(docId);
          return;
        }

        if (fileType === "image" && imgRef.current) {
          imgRef.current.onload = () => {
            if (!cancelled) onReady?.(docId);
          };
          imgRef.current.src = signedUrl;
          return;
        }

        if (fileType === "docx") {
          await renderDocx(signedUrl, docxRef.current);
          if (!cancelled) onReady?.(docId);
        }
      })
      .catch(console.error);

    return () => {
      cancelled = true;
    };
  }, [docId, token, fileType, onReady]);

  return (
    <>
      <style>{`
        [data-print-pdf]::-webkit-scrollbar {
          width: 6px;
        }
        [data-print-pdf]::-webkit-scrollbar-track {
          background: transparent;
        }
        [data-print-pdf]::-webkit-scrollbar-thumb {
          background: rgb(0 0 0);
          border-radius: 3px;
        }
        [data-print-pdf]::-webkit-scrollbar-thumb:hover {
          background: rgb(50 50 50);
        }
        .dark [data-print-pdf]::-webkit-scrollbar-thumb {
          background: rgb(0 0 0);
        }
        .dark [data-print-pdf]::-webkit-scrollbar-thumb:hover {
          background: rgb(50 50 50);
        }
      `}</style>
      {fileType === "image" && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          ref={imgRef}
          alt={name}
          draggable={false}
          onContextMenu={(e) => e.preventDefault()}
          className="max-h-[75vh] object-contain w-full rounded-xl"
        />
      )}
      {fileType === "pdf" && (
        <div
          ref={previewPdfRef}
          data-print-pdf
          className="w-full max-h-[75vh] overflow-y-auto rounded-xl border border-black/5 dark:border-white/10"
          style={{
            scrollbarWidth: "thin",
            scrollbarColor: "rgb(0 0 0) transparent",
          }}
          onContextMenu={(e) => e.preventDefault()}
        />
      )}
      {fileType === "docx" && (
        <div
          ref={docxRef}
          onContextMenu={(e) => e.preventDefault()}
          className="max-h-[75vh] overflow-y-auto rounded-xl border border-black/5 dark:border-white/10 dark:bg-white/5 p-2 text-sm"
        />
      )}
      {/* Hidden print-only render with watermark and full styling */}
      <div className="hidden print:block print:space-y-3">
        <div className="flex items-center justify-between px-2 print:block">
          <span className="text-[11px] font-bold text-[#8E8E93] uppercase tracking-widest truncate max-w-xs">
            {name}
          </span>
          <div className="bg-blue-600 text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase ml-2 flex-shrink-0">
            Copies: {copies}
          </div>
        </div>
        <div className="relative bg-white dark:bg-[#1C1C1E] rounded-[24px] overflow-hidden shadow-2xl border border-black/5 dark:border-white/10">
          {fileType === "pdf" && (
            <div ref={printPdfRef} className="w-full" />
          )}
          {fileType === "image" && (
            <img
              ref={imgRef}
              alt={name}
              draggable={false}
              onContextMenu={(e) => e.preventDefault()}
              className="w-full object-contain"
            />
          )}
          {fileType === "docx" && (
            <div
              ref={docxRef}
              onContextMenu={(e) => e.preventDefault()}
              className="p-4 dark:bg-white/[0.02]"
            />
          )}
          {watermarkText && (
            <div className="absolute inset-0 pointer-events-none overflow-hidden select-none opacity-[0.12] dark:opacity-[0.14] print:opacity-[0.1]">
              <div className="absolute -inset-24 grid grid-cols-2 gap-y-24 gap-x-16 rotate-[-24deg]">
                {Array.from({ length: 12 }).map((_, index) => (
                  <span
                    key={index}
                    className="text-[18px] font-black tracking-[0.24em] uppercase whitespace-nowrap text-black/60 dark:text-white/60"
                  >
                    {watermarkText}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

async function renderPdf(url: string, container: HTMLDivElement | null) {
  if (!container) return;
  const pdfjsLib = await import("pdfjs-dist");
  pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
    "pdfjs-dist/build/pdf.worker.mjs",
    import.meta.url
  ).toString();
  const pdf = await pdfjsLib.getDocument(url).promise;
  const totalPages = pdf.numPages;

  // Render all pages stacked in a single scrollable canvas set
  container.innerHTML = "";
  for (let i = 1; i <= totalPages; i++) {
    const page = await pdf.getPage(i);
    const viewport = page.getViewport({ scale: 1.5 });
    const c = document.createElement("canvas");
    c.width = viewport.width;
    c.height = viewport.height;
    c.className = "w-full";
    c.oncontextmenu = (e) => e.preventDefault();
    const ctx = c.getContext("2d")!;
    await page.render({ canvasContext: ctx, viewport }).promise;
    container.appendChild(c);
  }
}

async function renderDocx(url: string, container: HTMLDivElement | null) {
  if (!container) return;
  const res = await fetch(url);
  const blob = await res.blob();
  const { renderAsync } = await import("docx-preview");
  await renderAsync(blob, container, undefined, {
    className: "docx-preview",
  });
}
