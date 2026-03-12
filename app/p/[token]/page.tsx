"use client";

import { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import { Printer, AlertCircle, Eye, FileText } from "lucide-react";
import { PrintDocument } from "@/components/print/PrintDocument";
import { Loader } from "@/components/ui/Loader";
import { Modal } from "@/components/ui/Modal";
import type { BatchDetailsResponse } from "@/types/api";

export default function PrintPage() {
  const { token } = useParams<{ token: string }>();
  const [data, setData] = useState<BatchDetailsResponse | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [printing, setPrinting] = useState(false);
  const [printMode, setPrintMode] = useState(false);
  const [readyDocIds, setReadyDocIds] = useState<string[]>([]);
  const [previewDocId, setPreviewDocId] = useState<string | null>(null);
  const [protectedHidden, setProtectedHidden] = useState(false);
  const printed = useRef(false);

  useEffect(() => {
    if (!token) return;
    fetch(`/api/batches/${token}`)
      .then(async (r) => {
        const json = await r.json();
        if (!r.ok) throw new Error(json.error ?? "Failed to load documents");
        return json as BatchDetailsResponse;
      })
      .then(setData)
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, [token]);

  useEffect(() => {
    let restoreTimeout: ReturnType<typeof setTimeout> | null = null;

    const showProtectionOverlay = () => {
      setProtectedHidden(true);
      if (restoreTimeout) clearTimeout(restoreTimeout);
      restoreTimeout = setTimeout(() => {
        if (document.visibilityState === "visible" && document.hasFocus()) {
          setProtectedHidden(false);
        }
      }, 1600);
    };

    const handleVisibility = () => {
      if (document.visibilityState !== "visible") {
        setProtectedHidden(true);
        return;
      }
      setProtectedHidden(false);
    };

    const handleBlur = () => setProtectedHidden(true);
    const handleFocus = () => setProtectedHidden(false);
    const handleKeyDown = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      const isScreenshotAttempt =
        key === "printscreen"
        || ((event.ctrlKey || event.metaKey) && event.shiftKey && ["s", "3", "4", "5"].includes(key));

      if (!isScreenshotAttempt) return;

      event.preventDefault();
      showProtectionOverlay();
    };

    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("blur", handleBlur);
    window.addEventListener("focus", handleFocus);
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("blur", handleBlur);
      window.removeEventListener("focus", handleFocus);
      window.removeEventListener("keydown", handleKeyDown);
      if (restoreTimeout) clearTimeout(restoreTimeout);
    };
  }, []);

  const handlePrint = async () => {
    if (printed.current || !data) return;
    printed.current = true;
    setPrinting(true);
    setReadyDocIds([]);
    setPrintMode(true);
  };

  useEffect(() => {
    if (!printMode) return;

    const handleAfterPrint = () => {
      setPrintMode(false);
      setPrinting(false);
    };

    window.addEventListener("afterprint", handleAfterPrint);
    return () => window.removeEventListener("afterprint", handleAfterPrint);
  }, [printMode]);

  useEffect(() => {
    if (!printMode || !data || readyDocIds.length !== data.documents.length) return;

    const printAll = async () => {
      await new Promise((resolve) => setTimeout(resolve, 150));
      window.print();
      await fetch(`/api/batches/${token}/print`, { method: "POST" }).catch(() => {});
    };

    void printAll();
  }, [data, printMode, readyDocIds, token]);

  const handleDocumentReady = (docId: string) => {
    setReadyDocIds((prev) => (prev.includes(docId) ? prev : [...prev, docId]));
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader text="Establishing Secure Session…" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-md mx-auto flex flex-col items-center text-center gap-6 py-24">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center">
          <AlertCircle className="w-8 h-8 text-red-600" />
        </div>
        <div>
          <h2 className="text-xl font-extrabold">Link Unavailable</h2>
          <p className="text-[14px] text-[#8E8E93] mt-2">{error}</p>
        </div>
      </div>
    );
  }

  if (!data) return null;

  const previewDoc = data.documents.find((doc) => doc.id === previewDocId) ?? null;
  const protectionLabel = `SecurePrints ${token.slice(-6).toUpperCase()}`;

  return (
    <div
      className="max-w-4xl mx-auto space-y-8 print-page relative"
      onContextMenu={(e) => e.preventDefault()}
      onCopy={(e) => e.preventDefault()}
      onCut={(e) => e.preventDefault()}
      onDragStart={(e) => e.preventDefault()}
      style={{ WebkitUserSelect: "none", userSelect: "none" }}
    >
      {protectedHidden && (
        <div className="fixed inset-0 z-[350] bg-black flex flex-col items-center justify-center gap-3 px-6 text-center print:hidden">
          <div className="w-14 h-14 rounded-full border border-white/10 bg-white/5 flex items-center justify-center">
            <AlertCircle className="w-7 h-7 text-white/90" />
          </div>
          <div className="space-y-1">
            <p className="text-white text-[18px] font-extrabold">Protected View Hidden</p>
            <p className="text-white/60 text-[13px] font-medium">Screen capture deterrents are active for this document.</p>
          </div>
        </div>
      )}

      {/* Print toolbar */}
      <div className="bg-white/80 dark:bg-white/5 backdrop-blur-2xl p-6 rounded-[24px] border border-black/[0.04] dark:border-white/10 shadow-sm print:hidden flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <h2 className="text-xl font-extrabold">Remote Print Protocol</h2>
          <p className="text-[13px] text-[#8E8E93] font-medium">
            {data.documents.length} Secure Document
            {data.documents.length !== 1 ? "s" : ""}
          </p>
        </div>
        <button
          onClick={handlePrint}
          disabled={printing}
          className="h-12 bg-black dark:bg-white text-white dark:text-black px-8 rounded-[12px] font-bold text-[14px] flex items-center justify-center gap-2 active:scale-95 transition-all shadow-xl disabled:opacity-60"
        >
          {printing ? (
            <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
          ) : (
            <Printer className="w-5 h-5" />
          )}
          Print All Pages
        </button>
      </div>

      {/* Document cards */}
      <div className="space-y-12 pb-20">
        {data.documents.map((doc) => (
          <div
            key={doc.id}
            className="rounded-[28px] border border-black/[0.05] dark:border-white/10 bg-white dark:bg-white/5 shadow-sm p-5 flex flex-col md:flex-row md:items-center justify-between gap-5"
          >
            <div className="flex items-center gap-4 min-w-0">
              <div className="w-12 h-12 rounded-2xl bg-[#F2F2F7] dark:bg-white/10 flex items-center justify-center text-blue-600 flex-shrink-0">
                <FileText className="w-6 h-6" />
              </div>
              <div className="min-w-0">
                <p className="text-[16px] font-bold truncate">{doc.original_name}</p>
                <p className="text-[12px] font-bold uppercase tracking-wider text-[#8E8E93] mt-0.5">
                  {doc.file_type} • Copies: {doc.copies}
                </p>
              </div>
            </div>

            <button
              onClick={() => setPreviewDocId(doc.id)}
              className="h-11 px-5 rounded-[14px] border border-black/[0.06] dark:border-white/10 bg-[#F7F7F8] dark:bg-white/10 hover:bg-[#EFEFF1] dark:hover:bg-white/15 transition-colors flex items-center justify-center gap-2 font-bold text-[14px]"
            >
              <Eye className="w-4 h-4" />
              View
            </button>
          </div>
        ))}
      </div>

      {previewDoc && (
        <Modal
          open={!!previewDoc}
          onClose={() => setPreviewDocId(null)}
          title={
            <span className="flex items-center gap-2 min-w-0">
              <span className="truncate">{previewDoc.original_name}</span>
              <span className="flex-shrink-0 bg-blue-600 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase">
                Copies: {previewDoc.copies}
              </span>
            </span>
          }
        >
          <PrintDocument
            docId={previewDoc.id}
            name={previewDoc.original_name}
            fileType={previewDoc.file_type}
            copies={previewDoc.copies}
            token={token}
            watermarkText={protectionLabel}
          />
        </Modal>
      )}

      {printMode && (
        <div className="hidden print:block print:space-y-12">
          {data.documents.map((doc) => (
            <PrintDocument
              key={`print-${doc.id}`}
              docId={doc.id}
              name={doc.original_name}
              fileType={doc.file_type}
              copies={doc.copies}
              token={token}
              watermarkText={protectionLabel}
              onReady={handleDocumentReady}
            />
          ))}
        </div>
      )}
    </div>
  );
}
