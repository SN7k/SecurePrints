"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Share2,
  CheckCircle2,
  Copy,
  AlertCircle,
  X,
  FileText,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useUpload } from "@/hooks/useUpload";
import { useBatch } from "@/hooks/useBatch";
import { FileCard } from "@/components/document/FileCard";
import { DocumentPreview } from "@/components/document/DocumentPreview";
import { AutoDeleteConfig } from "@/components/document/AutoDeleteConfig";
import { DEFAULT_EXPIRY_MINUTES } from "@/lib/constants";
import type { FileWithMeta } from "@/types/document";

type View = "configure" | "success";

function ConfigurePageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isLoading: authLoading } = useAuth();
  const { files, error: uploadError, setError, addFiles, updateCopies, removeFile } =
    useUpload();
  const { createBatch, isLoading: batchLoading } = useBatch();

  const [view, setView] = useState<View>("configure");
  const [expiresInMinutes, setExpiresInMinutes] = useState(DEFAULT_EXPIRY_MINUTES);
  const [autoDeleteOnPrint, setAutoDeleteOnPrint] = useState(false);
  const [shareToken, setShareToken] = useState("");
  const [isCopied, setIsCopied] = useState(false);
  const [previewFile, setPreviewFile] = useState<FileWithMeta | null>(null);
  const [confirmRemoveFileId, setConfirmRemoveFileId] = useState<string | null>(null);
  const [error, setLocalError] = useState("");

  // Pick up files passed from dashboard via window.__pendingFiles
  useEffect(() => {
    if (typeof window !== "undefined") {
      const pending = (window as Window & { __pendingFiles?: File[] }).__pendingFiles;
      if (pending?.length) {
        addFiles(pending);
        delete (window as Window & { __pendingFiles?: File[] }).__pendingFiles;
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // If arriving directly via ?share=token (from history), show success view
  useEffect(() => {
    const token = searchParams.get("share");
    if (token) {
      setShareToken(token);
      setView("success");
    }
  }, [searchParams]);

  // Auth guard
  useEffect(() => {
    if (!authLoading && !user) router.replace("/");
  }, [user, authLoading, router]);

  // If no files and no share token, redirect to dashboard
  useEffect(() => {
    if (!authLoading && files.length === 0 && view === "configure" && !searchParams.get("share")) {
      // Don't redirect immediately — give time for window.__pendingFiles to be processed
      const t = setTimeout(() => {
        if (
          typeof window !== "undefined" &&
          !(window as Window & { __pendingFiles?: File[] }).__pendingFiles
        ) {
          router.replace("/dashboard");
        }
      }, 300);
      return () => clearTimeout(t);
    }
  }, [authLoading, files, view, router, searchParams]);

  const combinedError = uploadError || error;

  const handleCreateLink = async () => {
    if (!files.length) return;
    const result = await createBatch({
      files: files.map((f) => ({ file: f.file, copies: f.copies })),
      expiresInMinutes,
      autoDeleteOnPrint,
    });
    if (result) {
      setShareToken(result.token);
      setView("success");
    }
  };

  const shareUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/p/${shareToken}`
      : `/p/${shareToken}`;

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      const el = document.createElement("textarea");
      el.value = shareUrl;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      el.remove();
    }
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  if (authLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <>
      {/* Error Toast */}
      {combinedError && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-[200] w-full max-w-[340px] px-4">
          <div className="bg-white/90 backdrop-blur-xl shadow-2xl border border-black/5 p-4 rounded-2xl flex items-center gap-3">
            <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
              <AlertCircle className="w-4 h-4 text-red-600" />
            </div>
            <p className="text-[13px] font-bold leading-snug flex-1">{combinedError}</p>
            <button
              onClick={() => {
                setError("");
                setLocalError("");
              }}
            >
              <X className="w-4 h-4 text-black/30" />
            </button>
          </div>
        </div>
      )}

      {/* ── Configure View ── */}
      {view === "configure" && (
        <div className="max-w-xl mx-auto space-y-6 animate-slide-in-from-bottom-4">
          <header className="flex items-center justify-between px-2">
            <h2 className="text-2xl font-extrabold tracking-tight">Configure Job</h2>
            <button
              onClick={() => router.replace("/dashboard")}
              className="w-8 h-8 bg-black/5 dark:bg-white/10 rounded-full flex items-center justify-center transition-colors hover:bg-black/10 dark:hover:bg-white/15"
            >
              <X className="w-4 h-4 text-black/40 dark:text-white/40" />
            </button>
          </header>

          {/* File list */}
          {files.length > 0 ? (
            <div className="bg-white dark:bg-white/5 rounded-[24px] overflow-hidden border border-black/[0.04] dark:border-white/10 shadow-sm divide-y divide-black/[0.04] dark:divide-white/10">
              {files.map((f) => (
                <FileCard
                  key={f.id}
                  file={f}
                  confirmDelete={confirmRemoveFileId === f.id}
                  onCopiesChange={(delta) => updateCopies(f.id, delta)}
                  onRemove={() => {
                    removeFile(f.id);
                    setConfirmRemoveFileId(null);
                  }}
                  onDeleteClick={() => setConfirmRemoveFileId(f.id)}
                  onCancelDelete={() => setConfirmRemoveFileId(null)}
                  onPreview={() => setPreviewFile(f)}
                />
              ))}
            </div>
          ) : (
            <div className="bg-white dark:bg-white/5 rounded-[24px] p-10 text-center border border-dashed border-black/[0.08] dark:border-white/10 flex flex-col items-center gap-3">
              <FileText className="w-8 h-8 text-black/10 dark:text-white/20" />
              <p className="text-[14px] font-bold text-[#8E8E93]">
                No files selected
              </p>
            </div>
          )}

          {/* Config options */}
          <div className="bg-white dark:bg-white/5 rounded-[24px] p-6 border border-black/[0.04] dark:border-white/10 shadow-sm space-y-6">
            <AutoDeleteConfig
              expiresInMinutes={expiresInMinutes}
              autoDeleteOnPrint={autoDeleteOnPrint}
              onExpiryChange={setExpiresInMinutes}
              onAutoDeleteChange={setAutoDeleteOnPrint}
            />

            <div className="group relative rounded-[18px] p-[2px] overflow-hidden">
              {/* Spinning partial-arc ring — visible on hover only */}
              <div
                className={`animate-spin-ring pointer-events-none ${batchLoading ? "hidden" : "opacity-0 group-hover:opacity-100 group-active:!opacity-0 transition-opacity duration-300"}`}
                style={{
                  position: "absolute",
                  width: "200%",
                  aspectRatio: "1",
                  top: "50%",
                  left: "50%",
                  background: "conic-gradient(from 0deg, transparent 0%, transparent 65%, #93c5fd 72%, #3b82f6 80%, #60a5fa 87%, transparent 95%)",
                }}
              />
              <button
              onClick={handleCreateLink}
              disabled={batchLoading || files.length === 0}
              className="relative w-full h-14 bg-black dark:bg-[#1C1C1E] text-white rounded-[16px] font-bold text-[16px] flex items-center justify-center gap-2 active:scale-95 transition-all disabled:opacity-50 disabled:pointer-events-none"
            >
              {batchLoading ? (
                <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <Share2 className="w-5 h-5" />
                  Encrypt &amp; Share
                </>
              )}
            </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Success View ── */}
      {view === "success" && (
        <div className="max-w-md mx-auto text-center space-y-8 animate-zoom-in-95 py-10">
          <div className="bg-white dark:bg-white/5 w-20 h-20 rounded-[24px] shadow-sm flex items-center justify-center mx-auto border border-black/[0.04] dark:border-white/10">
            <div className="w-12 h-12 bg-green-100 dark:bg-green-500/20 rounded-full flex items-center justify-center">
              <CheckCircle2 className="w-7 h-7 text-green-600" strokeWidth={2.5} />
            </div>
          </div>

          <div className="space-y-1">
            <h2 className="text-3xl font-extrabold tracking-tight">
              Share Securely
            </h2>
            <p className="text-[15px] text-[#8E8E93] font-medium leading-relaxed">
              This link self-destructs in {expiresInMinutes} min
              {expiresInMinutes >= 60
                ? ` (${expiresInMinutes / 60}h)`
                : ""}.
            </p>
          </div>

          <div className="bg-white dark:bg-white/5 rounded-[28px] p-6 shadow-sm border border-black/[0.04] dark:border-white/10 space-y-4">
            <div className="bg-[#F2F2F7] dark:bg-white/10 p-5 rounded-2xl flex items-center gap-3 border border-black/5 dark:border-white/10 overflow-hidden">
              <code className="text-[13px] font-bold text-blue-600 dark:text-blue-400 truncate flex-1 text-left select-all">
                {shareUrl}
              </code>
              <button
                onClick={copyToClipboard}
                className="w-10 h-10 bg-white dark:bg-white/10 rounded-full shadow-sm flex items-center justify-center text-black/30 dark:text-white/40 hover:text-blue-600 dark:hover:text-blue-400 transition-colors flex-shrink-0"
              >
                {isCopied ? (
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                ) : (
                  <Copy className="w-5 h-5" />
                )}
              </button>
            </div>

            <button
              onClick={() => router.replace("/dashboard")}
              className="w-full py-4 text-[15px] font-bold hover:bg-black/5 dark:hover:bg-white/10 rounded-2xl transition-colors"
            >
              Return to Dashboard
            </button>
          </div>
        </div>
      )}

      {/* Document Preview Modal */}
      <DocumentPreview
        file={previewFile}
        onClose={() => setPreviewFile(null)}
      />
    </>
  );
}

export default function ConfigurePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] flex items-center justify-center">
          <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <ConfigurePageInner />
    </Suspense>
  );
}
